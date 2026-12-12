import pytest

from smarthire_api.db import normalize_database_url


@pytest.mark.parametrize(
    ("configured_url", "expected"),
    [
        (
            "postgresql://user:password@host.neon.tech/database?sslmode=require",
            "postgresql+psycopg://user:password@host.neon.tech/database?sslmode=require",
        ),
        (
            "postgres://user:password@host.neon.tech/database?sslmode=require",
            "postgresql+psycopg://user:password@host.neon.tech/database?sslmode=require",
        ),
        (
            "  psql 'postgresql://user:password@host.neon.tech/database?sslmode=require'  ",
            "postgresql+psycopg://user:password@host.neon.tech/database?sslmode=require",
        ),
    ],
)
def test_normalize_database_url(configured_url, expected):
    assert normalize_database_url(configured_url) == expected
