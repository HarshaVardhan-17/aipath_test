"""
Learning path API routes: courses, modules, lessons, enrollment.
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session, joinedload
from typing import List, Optional, Dict, Any
from pydantic import BaseModel
import json
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models import User, Course, Module, Lesson, Enrollment, LearningEvent
from app.schemas.schemas import (
    CourseBrief, CourseDetail, LessonDetail, EnrollmentPublic, MessageResponse
)
from datetime import datetime, timezone

router = APIRouter(prefix="/learning", tags=["Learning"])


@router.get("/roadmap", response_model=List[CourseBrief])
def get_roadmap(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Get the full learning path roadmap."""
    courses = (
        db.query(Course)
        .filter(Course.is_published == True)
        .order_by(Course.sequence_order)
        .options(joinedload(Course.modules).joinedload(Module.lessons))
        .all()
    )
    result = []
    for c in courses:
        brief = CourseBrief.model_validate(c)
        brief.module_count = len(c.modules)
        brief.lesson_count = sum(len(m.lessons) for m in c.modules)
        result.append(brief)
    return result


@router.get("/courses", response_model=List[CourseBrief])
def list_courses(
    difficulty: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List published courses, optionally filtered by difficulty."""
    q = db.query(Course).filter(Course.is_published == True)
    if difficulty:
        q = q.filter(Course.difficulty == difficulty)
    courses = q.order_by(Course.sequence_order).all()
    result = []
    for c in courses:
        brief = CourseBrief.model_validate(c)
        brief.module_count = len(c.modules)
        result.append(brief)
    return result


@router.get("/courses/{course_id}", response_model=CourseDetail)
def get_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get detailed course structure including modules and lessons."""
    course = (
        db.query(Course)
        .filter(Course.id == course_id, Course.is_published == True)
        .options(joinedload(Course.modules).joinedload(Module.lessons))
        .first()
    )
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return CourseDetail.model_validate(course)


@router.get("/lessons/{lesson_id}", response_model=LessonDetail)
def get_lesson(
    lesson_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific lesson content."""
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id, Lesson.is_published == True).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    # Log learning event
    event = LearningEvent(
        student_id=current_user.id,
        event_type="lesson_viewed",
        entity_type="lesson",
        entity_id=lesson_id,
    )
    db.add(event)
    db.commit()

    return LessonDetail.model_validate(lesson)


@router.post("/courses/{course_id}/enroll", response_model=EnrollmentPublic)
def enroll_in_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Enroll the current student in a course."""
    course = db.query(Course).filter(Course.id == course_id, Course.is_published == True).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    existing = db.query(Enrollment).filter(
        Enrollment.student_id == current_user.id,
        Enrollment.course_id == course_id
    ).first()
    if existing:
        return _enrollment_public(existing, course.title)

    enrollment = Enrollment(
        student_id=current_user.id,
        course_id=course_id,
        status="active",
        progress_percent=0.0,
        last_accessed=datetime.now(timezone.utc),
    )
    db.add(enrollment)
    db.commit()
    db.refresh(enrollment)
    return _enrollment_public(enrollment, course.title)


@router.get("/enrollments", response_model=List[EnrollmentPublic])
def get_my_enrollments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all enrollments for the current student."""
    enrollments = (
        db.query(Enrollment)
        .filter(Enrollment.student_id == current_user.id)
        .options(joinedload(Enrollment.course))
        .all()
    )
    return [_enrollment_public(e, e.course.title if e.course else None) for e in enrollments]


@router.get("/recommendations")
def get_recommendations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get adaptive learning recommendations for the current student."""
    from app.services.adaptive import generate_recommendations
    return generate_recommendations(current_user, db)


@router.get("/mastery")
def get_mastery(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get topic mastery scores for the current student."""
    from app.models import SkillMastery
    masteries = (
        db.query(SkillMastery)
        .filter(SkillMastery.student_profile_id == (current_user.profile.id if current_user.profile else 0))
        .all()
    )
    return [{"skill": m.skill_name, "score": m.mastery_score, "attempts": m.attempts} for m in masteries]


@router.post("/lessons/{lesson_id}/complete", response_model=Dict[str, Any])
def complete_lesson(
    lesson_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Mark a lesson as completed, calculate course progress, and award XP."""
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    course = lesson.module.course if lesson.module else None
    if not course:
        raise HTTPException(status_code=400, detail="Lesson is not associated with a valid course")

    # Get or create enrollment
    enrollment = db.query(Enrollment).filter(
        Enrollment.student_id == current_user.id,
        Enrollment.course_id == course.id,
    ).first()
    if not enrollment:
        enrollment = Enrollment(
            student_id=current_user.id,
            course_id=course.id,
            status="active",
            progress_percent=0.0,
            last_accessed=datetime.now(timezone.utc),
        )
        db.add(enrollment)
        db.flush()

    # Log lesson completion event
    event = LearningEvent(
        student_id=current_user.id,
        event_type="lesson_completed",
        entity_type="lesson",
        entity_id=lesson_id,
    )
    db.add(event)

    # Award XP
    xp_earned = lesson.xp_reward or 15
    if current_user.profile:
        current_user.profile.total_xp += xp_earned
        current_user.profile.last_active = datetime.now(timezone.utc)

    # Calculate course progress: lessons provide up to 80%; the final 15-question quiz unlocks 100%
    all_lessons = [les for mod in course.modules for les in mod.lessons]
    total_lessons = len(all_lessons)

    completed_events = db.query(LearningEvent.entity_id).filter(
        LearningEvent.student_id == current_user.id,
        LearningEvent.event_type == "lesson_completed",
        LearningEvent.entity_id.in_([l.id for l in all_lessons])
    ).distinct().all()
    completed_count = min(total_lessons, len(completed_events) + 1)

    has_passed_quiz = db.query(LearningEvent).filter(
        LearningEvent.student_id == current_user.id,
        LearningEvent.event_type == "course_quiz_passed",
        LearningEvent.entity_id == course.id,
    ).first() is not None

    if has_passed_quiz:
        pct = 100.0
        enrollment.status = "completed"
        enrollment.completed_at = datetime.now(timezone.utc)
    else:
        # Scale lesson completion to max 80%
        lesson_fraction = (completed_count / total_lessons) if total_lessons > 0 else 1.0
        pct = round(lesson_fraction * 80.0, 1)

    enrollment.progress_percent = pct
    enrollment.current_lesson_id = lesson_id
    enrollment.last_accessed = datetime.now(timezone.utc)

    db.commit()

    return {
        "lesson_id": lesson_id,
        "xp_earned": xp_earned,
        "progress_percent": pct,
        "course_completed": pct >= 100.0,
        "total_xp": current_user.profile.total_xp if current_user.profile else 0,
    }


class CourseQuizSubmit(BaseModel):
    score_percent: float
    total_questions: int = 15
    correct_count: int


@router.post("/courses/{course_id}/complete-quiz", response_model=Dict[str, Any])
def complete_course_quiz(
    course_id: int,
    body: CourseQuizSubmit,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Submit final 15-question course assessment.
    Passing score (>= 70%) completes the course with 100% progress and awards bonus XP.
    """
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    enrollment = db.query(Enrollment).filter(
        Enrollment.student_id == current_user.id,
        Enrollment.course_id == course_id,
    ).first()
    if not enrollment:
        enrollment = Enrollment(
            student_id=current_user.id,
            course_id=course_id,
            status="active",
            progress_percent=0.0,
            last_accessed=datetime.now(timezone.utc),
        )
        db.add(enrollment)
        db.flush()

    passed = body.score_percent >= 70.0
    xp_bonus = 0

    if passed:
        event = LearningEvent(
            student_id=current_user.id,
            event_type="course_quiz_passed",
            entity_type="course",
            entity_id=course_id,
            metadata_json=json.dumps({
                "score_percent": body.score_percent,
                "correct_count": body.correct_count,
                "total_questions": body.total_questions,
            }),
        )
        db.add(event)

        enrollment.progress_percent = 100.0
        enrollment.status = "completed"
        enrollment.completed_at = datetime.now(timezone.utc)

        xp_bonus = 100
        if current_user.profile:
            current_user.profile.total_xp += xp_bonus
            current_user.profile.last_active = datetime.now(timezone.utc)

    db.commit()

    return {
        "course_id": course_id,
        "passed": passed,
        "score_percent": body.score_percent,
        "progress_percent": enrollment.progress_percent,
        "status": enrollment.status,
        "xp_earned": xp_bonus,
        "total_xp": current_user.profile.total_xp if current_user.profile else 0,
    }


def _enrollment_public(enrollment: Enrollment, course_title: Optional[str] = None) -> EnrollmentPublic:
    e = EnrollmentPublic.model_validate(enrollment)
    e.course_title = course_title
    return e
