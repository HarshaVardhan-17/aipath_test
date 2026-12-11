"""
Pydantic schemas for AIPath API request/response validation.
"""
from __future__ import annotations
from datetime import datetime
from typing import Optional, List, Any
from pydantic import BaseModel, EmailStr, Field, field_validator
import re


# ─── Auth Schemas ─────────────────────────────────────────────────────────────

class UserRegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    full_name: str = Field(..., min_length=1, max_length=255)
    learning_goal: Optional[str] = None
    prior_experience: Optional[str] = None  # "none", "some_programming", "some_ml"

    @field_validator("password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        if not re.search(r"[A-Za-z]", v):
            raise ValueError("Password must contain at least one letter")
        if not re.search(r"[0-9]", v):
            raise ValueError("Password must contain at least one digit")
        return v

    @field_validator("full_name")
    @classmethod
    def name_valid(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Name cannot be blank")
        return v.strip()


class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserPublic"


class UserPublic(BaseModel):
    id: int
    email: str
    full_name: str
    role: str
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class UserWithProfile(UserPublic):
    profile: Optional["StudentProfilePublic"] = None


# ─── Profile Schemas ──────────────────────────────────────────────────────────

class StudentProfilePublic(BaseModel):
    id: int
    bio: Optional[str]
    avatar_url: Optional[str]
    learning_goal: Optional[str]
    preferred_difficulty: str
    weekly_hours_goal: int
    total_xp: int
    streak_days: int
    last_active: Optional[datetime]
    diagnostic_completed: bool

    model_config = {"from_attributes": True}


class ProfileUpdateRequest(BaseModel):
    bio: Optional[str] = None
    learning_goal: Optional[str] = None
    preferred_difficulty: Optional[str] = None
    weekly_hours_goal: Optional[int] = Field(None, ge=1, le=168)


# ─── Course / Learning Schemas ────────────────────────────────────────────────

class LessonBrief(BaseModel):
    id: int
    title: str
    lesson_type: str
    sequence_order: int
    estimated_minutes: Optional[int]
    xp_reward: int
    is_published: bool

    model_config = {"from_attributes": True}


class ModuleBrief(BaseModel):
    id: int
    title: str
    description: Optional[str]
    sequence_order: int
    is_published: bool
    lessons: List[LessonBrief] = []

    model_config = {"from_attributes": True}


class CourseBrief(BaseModel):
    id: int
    slug: str
    title: str
    description: str
    tagline: Optional[str]
    icon: Optional[str]
    color: Optional[str]
    difficulty: str
    sequence_order: int
    estimated_hours: Optional[int]
    is_published: bool
    module_count: Optional[int] = None
    lesson_count: Optional[int] = None

    model_config = {"from_attributes": True}


class CourseDetail(CourseBrief):
    modules: List[ModuleBrief] = []


class LessonDetail(BaseModel):
    id: int
    module_id: int
    title: str
    content: Optional[str]
    lesson_type: str
    sequence_order: int
    estimated_minutes: Optional[int]
    xp_reward: int

    model_config = {"from_attributes": True}


# ─── Enrollment / Progress ────────────────────────────────────────────────────

class EnrollmentPublic(BaseModel):
    id: int
    course_id: int
    course_title: Optional[str] = None
    status: str
    progress_percent: float
    enrolled_at: datetime
    completed_at: Optional[datetime]
    last_accessed: Optional[datetime]

    model_config = {"from_attributes": True}


class DashboardResponse(BaseModel):
    user: UserPublic
    profile: Optional[StudentProfilePublic]
    enrollments: List[EnrollmentPublic]
    recent_activity: List[dict]
    recommendations: List[dict]
    recent_experiments: List[dict] = []
    recent_projects: List[dict] = []
    stats: dict


# ─── Assessment Schemas ───────────────────────────────────────────────────────

class AssessmentQuestionPublic(BaseModel):
    id: int
    question_text: str
    question_type: str
    options_json: Optional[str]
    points: int
    sequence_order: int
    # correct_answer deliberately excluded from public schema

    model_config = {"from_attributes": True}


class AssessmentPublic(BaseModel):
    id: int
    title: str
    description: Optional[str]
    assessment_type: str
    time_limit_minutes: Optional[int]
    pass_score: float
    max_attempts: int
    questions: List[AssessmentQuestionPublic] = []

    model_config = {"from_attributes": True}


class AssessmentSubmitRequest(BaseModel):
    answers: dict  # {question_id: answer_text}


class AssessmentResult(BaseModel):
    attempt_id: int
    score: float
    max_score: float
    percentage: float
    passed: bool
    feedback: List[dict]  # per-question feedback


# ─── Experiment Schemas ───────────────────────────────────────────────────────

class ExperimentCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    experiment_type: str
    mode: str = "no_code"
    config: Optional[dict] = None


class ExperimentPublic(BaseModel):
    id: int
    name: str
    description: Optional[str]
    experiment_type: str
    mode: str
    is_saved: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class ExperimentRunResult(BaseModel):
    run_id: int
    status: str
    result: Optional[dict]
    error_message: Optional[str]
    duration_seconds: Optional[float]


# ─── Tutor Schemas ────────────────────────────────────────────────────────────

class TutorMessageRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    conversation_id: Optional[int] = None
    mode: Optional[str] = "explain"
    context: Optional[dict] = None


class TutorMessageResponse(BaseModel):
    conversation_id: int
    message_id: int
    response: str
    sources: List[dict] = []
    mode: str


class ConversationPublic(BaseModel):
    id: int
    title: str
    mode: str
    created_at: datetime
    updated_at: datetime
    message_count: Optional[int] = None

    model_config = {"from_attributes": True}


class MessagePublic(BaseModel):
    id: int
    role: str
    content: str
    sources_json: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


# ─── Document Schemas ─────────────────────────────────────────────────────────

class DocumentPublic(BaseModel):
    id: int
    filename: str
    original_name: str
    file_size_bytes: int
    mime_type: str
    status: str
    chunk_count: int
    created_at: datetime

    model_config = {"from_attributes": True}


# ─── Generic Response ─────────────────────────────────────────────────────────

# ─── Code Execution Schemas ──────────────────────────────────────────────────

class CodeExecuteRequest(BaseModel):
    code: str = Field(..., max_length=10000)
    exercise_id: Optional[str] = None
    expected_output: Optional[str] = None
    test_cases: Optional[List[dict]] = None


class CodeExecuteResponse(BaseModel):
    stdout: str
    stderr: str
    status: str  # success, error, timeout
    passed: bool
    execution_time_ms: float
    output: str
    error_analysis: Optional[str] = None
    hints: List[str] = []


# ─── Document / RAG Schemas ──────────────────────────────────────────────────

class DocumentQueryRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=1000)
    document_id: Optional[int] = None
    top_k: int = 3


class DocumentChunkReference(BaseModel):
    document_id: int
    document_name: str
    chunk_index: int
    content: str
    similarity_score: float


class DocumentQueryResponse(BaseModel):
    question: str
    answer: str
    sources: List[DocumentChunkReference] = []
    grounded: bool = True


# ─── Research & Analytics Schemas ───────────────────────────────────────────

class ResearchStudentExport(BaseModel):
    student_id_hash: str
    created_at: str
    total_xp: int
    streak_days: int
    diagnostic_score: Optional[float]
    pre_test_score: Optional[float]
    post_test_score: Optional[float]
    learning_gain: Optional[float]
    courses_enrolled: int
    lessons_completed: int
    experiments_run: int
    quizzes_attempted: int
    avg_quiz_score: float
    code_submissions: int
    tutor_messages_count: int


class MessageResponse(BaseModel):
    message: str
    success: bool = True


class PaginatedResponse(BaseModel):
    items: List[Any]
    total: int
    page: int
    page_size: int
    has_next: bool
