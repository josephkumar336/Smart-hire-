from datetime import datetime, timezone
from enum import Enum
from typing import Optional
from uuid import UUID, uuid4

from sqlmodel import Field, SQLModel


class MemberRole(str, Enum):
    admin = "admin"
    recruiter = "recruiter"


class Organization(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    name: str = Field(min_length=2, max_length=120, index=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class User(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    email: str = Field(index=True, unique=True)
    full_name: str = Field(min_length=2, max_length=120)
    password_hash: str = Field(exclude=True)
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class OrganizationMember(SQLModel, table=True):
    __tablename__ = "organization_members"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    organization_id: UUID = Field(foreign_key="organization.id", index=True)
    user_id: UUID = Field(foreign_key="user.id", index=True)
    role: MemberRole
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class JobStatus(str, Enum):
    draft = "draft"
    active = "active"
    paused = "paused"
    closed = "closed"


class CandidateStage(str, Enum):
    applied = "applied"
    screening = "screening"
    assessment = "assessment"
    interview = "interview"
    shortlist = "shortlist"
    offer = "offer"
    hired = "hired"
    rejected = "rejected"


class Job(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    organization_id: UUID = Field(foreign_key="organization.id", index=True)
    title: str = Field(min_length=2, max_length=160)
    department: str = Field(min_length=2, max_length=80)
    location: str = Field(default="Remote", max_length=120)
    description: str = Field(default="", max_length=10000)
    required_skills: str = Field(default="", max_length=2000)
    status: JobStatus = JobStatus.active
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Candidate(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    organization_id: UUID = Field(foreign_key="organization.id", index=True)
    full_name: str = Field(min_length=2, max_length=120)
    email: str = Field(index=True)
    phone: str = Field(default="", max_length=40)
    location: str = Field(default="", max_length=120)
    resume_text: str = Field(default="", max_length=50000)
    skills: str = Field(default="", max_length=2000)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Application(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    organization_id: UUID = Field(foreign_key="organization.id", index=True)
    job_id: UUID = Field(foreign_key="job.id", index=True)
    candidate_id: UUID = Field(foreign_key="candidate.id", index=True)
    stage: CandidateStage = CandidateStage.applied
    ai_score: int = Field(default=0, ge=0, le=100)
    ai_summary: str = Field(default="", max_length=1000)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Interview(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    organization_id: UUID = Field(foreign_key="organization.id", index=True)
    application_id: UUID = Field(foreign_key="application.id", index=True)
    scheduled_at: datetime
    duration_minutes: int = Field(default=45, ge=15, le=480)
    interview_type: str = Field(default="Video call", max_length=80)
    interviewer_name: str = Field(default="", max_length=120)
    meeting_url: str = Field(default="", max_length=500)
    notes: str = Field(default="", max_length=5000)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

