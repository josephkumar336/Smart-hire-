from pathlib import Path

from fastapi.testclient import TestClient
from sqlmodel import SQLModel, Session, create_engine

from smarthire_api.db import get_session
from smarthire_api.main import app


TEST_DB = Path(__file__).resolve().parent / "test_smarthire.db"
TEST_DB.unlink(missing_ok=True)
engine = create_engine(f"sqlite:///{TEST_DB}", connect_args={"check_same_thread": False})


def override_session():
    with Session(engine) as session:
        yield session


app.dependency_overrides[get_session] = override_session


def setup_module():
    SQLModel.metadata.create_all(engine)


def teardown_module():
    engine.dispose()
    TEST_DB.unlink(missing_ok=True)


def client():
    return TestClient(app)


def register(client, organization="Test Agency", name="Admin User", email="admin@test.com"):
    return client.post(
        "/auth/register",
        json={
            "organization_name": organization,
            "full_name": name,
            "email": email,
            "password": "SecurePass!123",
        },
    )


def auth_headers(token):
    return {"Authorization": f"Bearer {token}"}


def test_registration_login_and_me():
    with client() as test_client:
        registered = register(test_client)
        assert registered.status_code == 201
        token = registered.json()["access_token"]

        login = test_client.post(
            "/auth/login",
            json={"email": "admin@test.com", "password": "SecurePass!123"},
        )
        assert login.status_code == 200

        me = test_client.get("/users/me", headers=auth_headers(token))
        assert me.status_code == 200
        assert me.json()["email"] == "admin@test.com"


def test_duplicate_email_is_rejected():
    with client() as test_client:
        assert register(test_client).status_code in (201, 409)
        duplicate = register(test_client)
        assert duplicate.status_code == 409


def test_admin_can_add_recruiter_to_own_tenant():
    with client() as test_client:
        registered = register(test_client, email="owner@test.com")
        token = registered.json()["access_token"]
        member = test_client.post(
            "/organizations/me/members",
            headers=auth_headers(token),
            json={
                "full_name": "Recruiter One",
                "email": "recruiter@test.com",
                "password": "Recruiter!123",
                "role": "recruiter",
            },
        )
        assert member.status_code == 201
        assert member.json()["role"] == "recruiter"

        members = test_client.get(
            "/organizations/me/members",
            headers=auth_headers(token),
        )
        assert members.status_code == 200
        assert len(members.json()) == 2


def test_recruiter_cannot_manage_team():
    with client() as test_client:
        registered = register(test_client, organization="Recruiter Agency", email="agency@test.com")
        token = registered.json()["access_token"]

        added = test_client.post(
            "/organizations/me/members",
            headers=auth_headers(token),
            json={
                "full_name": "Other Recruiter",
                "email": "other@test.com",
                "password": "Recruiter!123",
                "role": "recruiter",
            },
        )
        assert added.status_code == 201

        login = test_client.post(
            "/auth/login",
            json={"email": "other@test.com", "password": "Recruiter!123"},
        )
        assert login.status_code == 200

        forbidden = test_client.get(
            "/organizations/me/members",
            headers=auth_headers(login.json()["access_token"]),
        )
        assert forbidden.status_code == 403
