"""
Dashboard API: returns real personalized data for the student's dashboard.
No fabricated progress values — only actual DB records.
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models import User, Enrollment, LearningEvent, Experiment, Recommendation
from app.schemas.schemas import UserPublic, StudentProfilePublic, EnrollmentPublic, DashboardResponse
from datetime import datetime, timezone, timedelta

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("", response_model=DashboardResponse)
def get_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Return personalized dashboard data for the authenticated student."""
    # Enrollments
    enrollments = (
        db.query(Enrollment)
        .filter(Enrollment.student_id == current_user.id)
        .options(joinedload(Enrollment.course))
        .order_by(Enrollment.last_accessed.desc())
        .limit(5)
        .all()
    )
    enrollment_data = []
    for e in enrollments:
        ep = EnrollmentPublic.model_validate(e)
        ep.course_title = e.course.title if e.course else None
        enrollment_data.append(ep)

    # Recent activity — last 10 learning events
    recent_events = (
        db.query(LearningEvent)
        .filter(LearningEvent.student_id == current_user.id)
        .order_by(LearningEvent.created_at.desc())
        .limit(10)
        .all()
    )
    activity_data = [
        {
            "event_type": e.event_type,
            "entity_type": e.entity_type,
            "entity_id": e.entity_id,
            "created_at": e.created_at.isoformat(),
        }
        for e in recent_events
    ]

    # Recommendations
    recommendations = (
        db.query(Recommendation)
        .filter(
            Recommendation.student_id == current_user.id,
            Recommendation.is_acted_upon == False
        )
        .order_by(Recommendation.created_at.desc())
        .limit(5)
        .all()
    )
    rec_data = [
        {
            "id": r.id,
            "type": r.recommendation_type,
            "title": r.title,
            "description": r.description,
            "reason": r.reason,
        }
        for r in recommendations
    ]

    # Stats — real computed values
    total_experiments = db.query(Experiment).filter(Experiment.student_id == current_user.id).count()
    total_enrollments = db.query(Enrollment).filter(Enrollment.student_id == current_user.id).count()
    completed_enrollments = db.query(Enrollment).filter(
        Enrollment.student_id == current_user.id,
        Enrollment.status == "completed"
    ).count()

    # Recent experiments
    recent_exps = (
        db.query(Experiment)
        .filter(Experiment.student_id == current_user.id)
        .order_by(Experiment.created_at.desc())
        .limit(5)
        .all()
    )
    exp_data = [
        {
            "id": exp.id,
            "name": exp.name,
            "experiment_type": exp.experiment_type,
            "mode": exp.mode,
            "created_at": exp.created_at.isoformat(),
        }
        for exp in recent_exps
    ]

    # Recent projects
    from app.models import Project
    recent_projs = (
        db.query(Project)
        .filter(Project.student_id == current_user.id)
        .order_by(Project.created_at.desc())
        .limit(5)
        .all()
    )
    proj_data = [
        {
            "id": p.id,
            "title": p.title,
            "project_type": p.project_type,
            "status": p.status,
            "created_at": p.created_at.isoformat(),
        }
        for p in recent_projs
    ]

    stats = {
        "total_xp": current_user.profile.total_xp if current_user.profile else 0,
        "streak_days": current_user.profile.streak_days if current_user.profile else 0,
        "courses_enrolled": total_enrollments,
        "courses_completed": completed_enrollments,
        "experiments_run": total_experiments,
    }

    return DashboardResponse(
        user=UserPublic.model_validate(current_user),
        profile=StudentProfilePublic.model_validate(current_user.profile) if current_user.profile else None,
        enrollments=enrollment_data,
        recent_activity=activity_data,
        recommendations=rec_data,
        recent_experiments=exp_data,
        recent_projects=proj_data,
        stats=stats,
    )


@router.get("/progress")
def get_progress(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get detailed progress data for all enrolled courses."""
    enrollments = (
        db.query(Enrollment)
        .filter(Enrollment.student_id == current_user.id)
        .options(joinedload(Enrollment.course).joinedload(lambda c: c.modules))
        .all()
    )
    return [
        {
            "course_id": e.course_id,
            "course_title": e.course.title if e.course else "Unknown",
            "course_icon": e.course.icon if e.course else None,
            "course_color": e.course.color if e.course else None,
            "status": e.status,
            "progress_percent": e.progress_percent,
            "enrolled_at": e.enrolled_at.isoformat(),
            "last_accessed": e.last_accessed.isoformat() if e.last_accessed else None,
        }
        for e in enrollments
    ]
