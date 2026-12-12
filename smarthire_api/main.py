from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Annotated
from uuid import UUID

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select

from .db import engine, get_session, init_db
from .config import settings
from .models import (
    Application,
    Candidate,
    CandidateStage,
    Interview,
    Job,
    MemberRole,
    Organization,
    OrganizationMember,
    User,
)
from .schemas import (
    AddMemberRequest,
    ApplicationCreate,
    ApplicationResponse,
    ApplicationStageUpdate,
    CandidateCreate,
    CandidateResponse,
    InterviewCreate,
    InterviewResponse,
    JobCreate,
    JobResponse,
    LoginRequest,
    MemberResponse,
    RegisterRequest,
    TokenResponse,
    UserResponse,
)
from .security import (
    AuthContext,
    create_access_token,
    get_auth_context,
    hash_password,
    require_admin,
    verify_password,
)


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield
    engine.dispose()


app = FastAPI(title="SmartHire AI", version="0.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/auth/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, session: Annotated[Session, Depends(get_session)]):
    existing = session.exec(select(User).where(User.email == str(payload.email).lower())).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email is already registered")

    organization = Organization(name=payload.organization_name)
    session.add(organization)
    session.flush()

    user = User(
        email=str(payload.email).lower(),
        full_name=payload.full_name,
        password_hash=hash_password(payload.password),
    )
    session.add(user)
    session.flush()
    membership = OrganizationMember(
        organization_id=organization.id,
        user_id=user.id,
        role=MemberRole.admin,
    )
    session.add(membership)
    session.commit()
    token = create_access_token(user.id, organization.id, MemberRole.admin)
    return TokenResponse(access_token=token)


@app.post("/auth/login", response_model=TokenResponse)
def login(payload: LoginRequest, session: Annotated[Session, Depends(get_session)]):
    user = session.exec(select(User).where(User.email == str(payload.email).lower())).first()
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    membership = session.exec(
        select(OrganizationMember).where(OrganizationMember.user_id == user.id)
    ).first()
    if membership is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="No organization membership")
    token = create_access_token(user.id, membership.organization_id, membership.role)
    return TokenResponse(access_token=token)


@app.get("/users/me", response_model=UserResponse)
def get_me(auth: Annotated[AuthContext, Depends(get_auth_context)]):
    return auth.user


@app.get("/organizations/me/members", response_model=list[MemberResponse])
def list_members(
    auth: Annotated[AuthContext, Depends(require_admin)],
    session: Annotated[Session, Depends(get_session)],
):
    rows = session.exec(
        select(OrganizationMember, User)
        .join(User, OrganizationMember.user_id == User.id)
        .where(OrganizationMember.organization_id == auth.organization_id)
    ).all()
    return [
        MemberResponse(
            id=membership.id,
            organization_id=membership.organization_id,
            user_id=user.id,
            role=membership.role,
            email=user.email,
            full_name=user.full_name,
        )
        for membership, user in rows
    ]


@app.post("/organizations/me/members", response_model=MemberResponse, status_code=status.HTTP_201_CREATED)
def add_member(
    payload: AddMemberRequest,
    auth: Annotated[AuthContext, Depends(require_admin)],
    session: Annotated[Session, Depends(get_session)],
):
    existing = session.exec(select(User).where(User.email == str(payload.email).lower())).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email is already registered")
    user = User(
        email=str(payload.email).lower(),
        full_name=payload.full_name,
        password_hash=hash_password(payload.password),
    )
    session.add(user)
    session.flush()
    membership = OrganizationMember(
        organization_id=auth.organization_id,
        user_id=user.id,
        role=payload.role,
    )
    session.add(membership)
    session.commit()
    session.refresh(membership)
    return MemberResponse(
        id=membership.id,
        organization_id=membership.organization_id,
        user_id=user.id,
        role=membership.role,
        email=user.email,
        full_name=user.full_name,
    )


@app.get("/jobs", response_model=list[JobResponse])
def list_jobs(auth: Annotated[AuthContext, Depends(get_auth_context)], session: Annotated[Session, Depends(get_session)]):
    return session.exec(select(Job).where(Job.organization_id == auth.organization_id).order_by(Job.created_at.desc())).all()


@app.post("/jobs", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
def create_job(payload: JobCreate, auth: Annotated[AuthContext, Depends(get_auth_context)], session: Annotated[Session, Depends(get_session)]):
    job = Job(organization_id=auth.organization_id, **payload.model_dump())
    session.add(job)
    session.commit()
    session.refresh(job)
    return job


@app.get("/candidates", response_model=list[CandidateResponse])
def list_candidates(auth: Annotated[AuthContext, Depends(get_auth_context)], session: Annotated[Session, Depends(get_session)]):
    return session.exec(select(Candidate).where(Candidate.organization_id == auth.organization_id).order_by(Candidate.created_at.desc())).all()


@app.post("/candidates", response_model=CandidateResponse, status_code=status.HTTP_201_CREATED)
def create_candidate(payload: CandidateCreate, auth: Annotated[AuthContext, Depends(get_auth_context)], session: Annotated[Session, Depends(get_session)]):
    candidate = Candidate(organization_id=auth.organization_id, **payload.model_dump())
    session.add(candidate)
    session.commit()
    session.refresh(candidate)
    return candidate


def calculate_match(candidate: Candidate, job: Job) -> tuple[int, str]:
    required = {skill.strip().lower() for skill in job.required_skills.split(",") if skill.strip()}
    candidate_skills = {skill.strip().lower() for skill in candidate.skills.split(",") if skill.strip()}
    matches = sum(1 for skill in required if skill in candidate_skills or skill in candidate.resume_text.lower())
    score = min(100, round((matches / len(required)) * 52 + 48) if required else 72)
    resume_skills = {skill for skill in required if skill in candidate.resume_text.lower()}
    missing = sorted(required - candidate_skills - resume_skills)
    summary = f"Matched {matches} of {len(required)} required skills." if required else "Baseline match generated."
    if missing:
        summary += f" Potential gaps: {', '.join(missing[:4])}."
    return score, summary


@app.get("/applications", response_model=list[ApplicationResponse])
def list_applications(auth: Annotated[AuthContext, Depends(get_auth_context)], session: Annotated[Session, Depends(get_session)]):
    return session.exec(select(Application).where(Application.organization_id == auth.organization_id).order_by(Application.created_at.desc())).all()


@app.post("/applications", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
def create_application(payload: ApplicationCreate, auth: Annotated[AuthContext, Depends(get_auth_context)], session: Annotated[Session, Depends(get_session)]):
    job = session.get(Job, payload.job_id)
    candidate = session.get(Candidate, payload.candidate_id)
    if job is None or candidate is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job or candidate not found")
    if job.organization_id != auth.organization_id or candidate.organization_id != auth.organization_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cross-organization access denied")
    existing = session.exec(select(Application).where(Application.job_id == payload.job_id, Application.candidate_id == payload.candidate_id)).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Candidate is already applied")
    score, summary = calculate_match(candidate, job)
    application = Application(organization_id=auth.organization_id, job_id=job.id, candidate_id=candidate.id, ai_score=score, ai_summary=summary)
    session.add(application)
    session.commit()
    session.refresh(application)
    return application


@app.patch("/applications/{application_id}", response_model=ApplicationResponse)
def update_application_stage(application_id: UUID, payload: ApplicationStageUpdate, auth: Annotated[AuthContext, Depends(get_auth_context)], session: Annotated[Session, Depends(get_session)]):
    application = session.get(Application, application_id)
    if application is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")
    if application.organization_id != auth.organization_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cross-organization access denied")
    application.stage = payload.stage
    application.updated_at = datetime.now(timezone.utc)
    session.add(application)
    session.commit()
    session.refresh(application)
    return application


@app.get("/interviews", response_model=list[InterviewResponse])
def list_interviews(auth: Annotated[AuthContext, Depends(get_auth_context)], session: Annotated[Session, Depends(get_session)]):
    return session.exec(select(Interview).where(Interview.organization_id == auth.organization_id).order_by(Interview.scheduled_at)).all()


@app.post("/interviews", response_model=InterviewResponse, status_code=status.HTTP_201_CREATED)
def create_interview(payload: InterviewCreate, auth: Annotated[AuthContext, Depends(get_auth_context)], session: Annotated[Session, Depends(get_session)]):
    application = session.get(Application, payload.application_id)
    if application is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")
    if application.organization_id != auth.organization_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cross-organization access denied")
    interview = Interview(organization_id=auth.organization_id, **payload.model_dump())
    session.add(interview)
    session.commit()
    session.refresh(interview)
    return interview


@app.get("/dashboard")
def dashboard(auth: Annotated[AuthContext, Depends(get_auth_context)], session: Annotated[Session, Depends(get_session)]):
    jobs = session.exec(select(Job).where(Job.organization_id == auth.organization_id)).all()
    candidates = session.exec(select(Candidate).where(Candidate.organization_id == auth.organization_id)).all()
    applications = session.exec(select(Application).where(Application.organization_id == auth.organization_id)).all()
    interviews = session.exec(select(Interview).where(Interview.organization_id == auth.organization_id)).all()
    stage_counts = {stage.value: 0 for stage in CandidateStage}
    for application in applications:
        stage_counts[application.stage.value] += 1
    return {
        "open_positions": sum(job.status.value == "active" for job in jobs),
        "total_candidates": len(candidates),
        "active_applications": len(applications),
        "scheduled_interviews": len(interviews),
        "average_match": round(sum(app.ai_score for app in applications) / len(applications), 1) if applications else 0,
        "stage_counts": stage_counts,
    }
