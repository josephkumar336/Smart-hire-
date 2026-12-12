# SmartHire AI Architecture

## System overview

```text
React dashboard
      |
      | REST / JSON
      v
FastAPI application
      |
      +-- Authentication and authorization
      +-- Candidate and resume services
      +-- Job and requirement services
      +-- Matching and skill-gap services
      +-- Interview and ATS services
      |
      v
PostgreSQL in production / SQLite for local development
```

## Current MVP

- FastAPI endpoints provide organization-scoped jobs, candidates, applications, interviews, and
  dashboard summaries alongside JWT authentication.
- SQLModel uses SQLite locally and PostgreSQL in deployed environments.
- Candidate match scores currently use required-skill overlap against entered skills and resume text.
  The score is a transparent prototype, not an AI model or an automated hiring decision.
- The React dashboard supports creating jobs and candidates, creating applications, updating
  application stages, and scheduling interviews.
- Resume upload/parsing, semantic embeddings, messaging, and calendar-provider integrations remain
  future work.

## Development order

1. Project setup and authentication
2. Candidate and resume processing
3. Job description analysis
4. Candidate matching and skill gaps
5. Applicant tracking system
6. Interview intelligence
7. Analytics and conversational assistant
8. Testing, security hardening, containers, and deployment

## Core data ownership

Every organization owns its users, jobs, candidates, resumes, applications,
interviews, and reports. Cross-organization access must be blocked at the API
and data-query levels.

## Main domain modules

- `auth`: registration, login, JWTs, roles, and organization membership
- `candidates`: candidate profiles and resume versions
- `jobs`: job descriptions and extracted requirements
- `matching`: explainable candidate-job relevance
- `ats`: application pipeline and activity history
- `interviews`: questions, assessments, feedback, and summaries
- `analytics`: pipeline and recruitment metrics
- `assistant`: authorized retrieval and recruiter chat

## Responsible AI

Protected or irrelevant personal characteristics must never be used in matching.
Scores remain recommendations with evidence and recruiter override. Missing
candidate information must never be treated as proof of a missing skill.
