from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field

from .models import MemberRole
from .models import CandidateStage, JobStatus


class RegisterRequest(BaseModel):
    organization_name: str = Field(min_length=2, max_length=120)
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: Literal["bearer"] = "bearer"


class UserResponse(BaseModel):
    id: UUID
    email: str
    full_name: str
    is_active: bool


class MemberResponse(BaseModel):
    id: UUID
    organization_id: UUID
    user_id: UUID
    role: MemberRole
    email: str
    full_name: str


class AddMemberRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)
    role: MemberRole = MemberRole.recruiter


class JobCreate(BaseModel):
    title: str = Field(min_length=2, max_length=160)
    department: str = Field(min_length=2, max_length=80)
    location: str = "Remote"
    description: str = ""
    required_skills: str = ""
    status: JobStatus = JobStatus.active


class JobResponse(JobCreate):
    id: UUID
    organization_id: UUID
    created_at: datetime


class CandidateCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str = ""
    location: str = ""
    resume_text: str = ""
    skills: str = ""


class CandidateResponse(CandidateCreate):
    id: UUID
    organization_id: UUID
    created_at: datetime


class ApplicationCreate(BaseModel):
    job_id: UUID
    candidate_id: UUID


class ApplicationResponse(BaseModel):
    id: UUID
    organization_id: UUID
    job_id: UUID
    candidate_id: UUID
    stage: CandidateStage
    ai_score: int
    ai_summary: str
    created_at: datetime
    updated_at: datetime


class ApplicationStageUpdate(BaseModel):
    stage: CandidateStage


class InterviewCreate(BaseModel):
    application_id: UUID
    scheduled_at: datetime
    duration_minutes: int = 45
    interview_type: str = "Video call"
    interviewer_name: str = ""
    meeting_url: str = ""
    notes: str = ""


class InterviewResponse(InterviewCreate):
    id: UUID
    organization_id: UUID
    created_at: datetime

