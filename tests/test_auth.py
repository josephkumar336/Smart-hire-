from pathlib import Path
from uuid import uuid4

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


def test_recruitment_workflow_persists_matches_and_enforces_tenant_boundaries():
    suffix = uuid4().hex[:8]
    with client() as test_client:
        owner = register(test_client, organization=f"Agency {suffix}", email=f"owner-{suffix}@test.com")
        owner_headers = auth_headers(owner.json()["access_token"])
        other = register(test_client, organization=f"Other {suffix}", email=f"other-{suffix}@test.com")
        other_headers = auth_headers(other.json()["access_token"])

        job_response = test_client.post(
            "/jobs",
            headers=owner_headers,
            json={
                "title": "Backend Engineer",
                "department": "Engineering",
                "required_skills": "Python, SQL",
            },
        )
        assert job_response.status_code == 201
        job = job_response.json()

        candidate_response = test_client.post(
            "/candidates",
            headers=owner_headers,
            json={
                "full_name": "Taylor Candidate",
                "email": f"candidate-{suffix}@test.com",
                "skills": "Python",
                "resume_text": "Experienced with SQL and databases",
            },
        )
        assert candidate_response.status_code == 201
        candidate = candidate_response.json()

        application_response = test_client.post(
            "/applications",
            headers=owner_headers,
            json={"job_id": job["id"], "candidate_id": candidate["id"]},
        )
        assert application_response.status_code == 201
        application = application_response.json()
        assert application["ai_score"] == 100
        assert application["stage"] == "applied"

        duplicate = test_client.post(
            "/applications",
            headers=owner_headers,
            json={"job_id": job["id"], "candidate_id": candidate["id"]},
        )
        assert duplicate.status_code == 409

        cross_tenant = test_client.post(
            "/applications",
            headers=other_headers,
            json={"job_id": job["id"], "candidate_id": candidate["id"]},
        )
        assert cross_tenant.status_code == 403

        updated = test_client.patch(
            f"/applications/{application['id']}",
            headers=owner_headers,
            json={"stage": "interview"},
        )
        assert updated.status_code == 200
        assert updated.json()["stage"] == "interview"

        interview = test_client.post(
            "/interviews",
            headers=owner_headers,
            json={
                "application_id": application["id"],
                "scheduled_at": "2027-01-15T10:00:00Z",
                "interviewer_name": "Hiring Manager",
            },
        )
        assert interview.status_code == 201
        assert interview.json()["interviewer_name"] == "Hiring Manager"

        dashboard = test_client.get("/dashboard", headers=owner_headers)
        assert dashboard.status_code == 200
        assert dashboard.json()["open_positions"] == 1
        assert dashboard.json()["total_candidates"] == 1
        assert dashboard.json()["active_applications"] == 1
        assert dashboard.json()["scheduled_interviews"] == 1
        assert dashboard.json()["stage_counts"]["interview"] == 1
