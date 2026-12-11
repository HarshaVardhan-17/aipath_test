"""
Adaptive learning engine — rule-based recommendation system.
Generates evidence-based recommendations from actual student performance data.

This is intentionally transparent and rule-based for the initial version.
The engine is modular: replace or extend the rules with Bayesian Knowledge Tracing
or other adaptive methods in future research iterations.

Evidence sources used:
- Quiz/assessment scores (actual DB records)
- Experiment run outcomes
- Coding sandbox attempts & error history
- Learning events
- Enrollment progress & course prerequisites

IMPORTANT: The LLM never independently invents mastery scores.
All scores are computed from actual student activity records.
"""
from __future__ import annotations
import json
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from app.models import (
    User, Enrollment, AssessmentAttempt, Experiment, ExperimentRun,
    LearningEvent, Recommendation, RecommendationType, Course, CodeRun, CoursePrerequisite
)
from datetime import datetime, timezone


def generate_recommendations(user: User, db: Session) -> List[Dict[str, Any]]:
    """
    Generate evidence-based learning recommendations for a student.
    Returns a list of recommendation dicts with explicit pedagogical reasoning and empirical evidence.
    """
    recommendations = []
    profile = user.profile
    if not profile:
        return []

    enrollments = (
        db.query(Enrollment)
        .filter(Enrollment.student_id == user.id)
        .all()
    )
    attempts = (
        db.query(AssessmentAttempt)
        .filter(AssessmentAttempt.student_id == user.id)
        .all()
    )
    experiments = (
        db.query(Experiment)
        .filter(Experiment.student_id == user.id)
        .all()
    )
    code_runs = (
        db.query(CodeRun)
        .filter(CodeRun.student_id == user.id)
        .order_by(CodeRun.created_at.desc())
        .limit(10)
        .all()
    )

    # --- Rule 1: No enrollments → suggest starting the foundational course ---
    if not enrollments:
        first_course = db.query(Course).filter(Course.is_published == True).order_by(Course.sequence_order).first()
        if first_course:
            recommendations.append({
                "type": RecommendationType.next_topic,
                "title": f"Start Your AI Journey: {first_course.title}",
                "description": f"Begin with {first_course.title} to establish the fundamental mental models of AI.",
                "reason": "You haven't enrolled in any courses yet. This is the optimal prerequisite starting point.",
                "evidence": {"enrollment_count": 0},
                "entity_type": "course",
                "entity_id": first_course.id,
            })

    # --- Rule 2: Low assessment scores (<60%) → recommend concept revision ---
    for attempt in attempts:
        if attempt.score is not None and attempt.max_score and attempt.max_score > 0:
            pct = attempt.score / attempt.max_score
            if pct < 0.6:
                assessment_title = attempt.assessment.title if attempt.assessment else "Assessment"
                recommendations.append({
                    "type": RecommendationType.revise_concept,
                    "title": f"Revise: {assessment_title}",
                    "description": "Your recent assessment score indicates key conceptual gaps. Review the lesson material and try again.",
                    "reason": f"Assessment score of {pct*100:.0f}% is below the 60% mastery threshold.",
                    "evidence": {"score": attempt.score, "max_score": attempt.max_score, "pct": round(pct, 2)},
                    "entity_type": "assessment",
                    "entity_id": attempt.assessment_id,
                })

    # --- Rule 3: Strong theory (>75%) but no practical experiments → recommend Experiment Studio ---
    high_theory = any(
        a.score and a.max_score and (a.score / a.max_score) >= 0.75
        for a in attempts
    )
    if high_theory and len(experiments) == 0:
        recommendations.append({
            "type": RecommendationType.practice_experiment,
            "title": "Hands-On AI Experimentation",
            "description": "You have a solid conceptual understanding. Validate your mental models in the Experiment Studio.",
            "reason": "Theoretical assessment score ≥75%, but no hands-on experiments completed yet.",
            "evidence": {"high_theory_verified": True, "experiments_run": 0},
            "entity_type": "experiment_studio",
            "entity_id": None,
        })

    # --- Rule 4: Repeated coding sandbox errors → recommend beginner Python exercises ---
    failed_code_runs = [r for r in code_runs if not r.passed or r.status != "success"]
    if len(failed_code_runs) >= 2:
        recommendations.append({
            "type": RecommendationType.coding_exercise,
            "title": "Strengthen Python Fundamentals",
            "description": "You've encountered syntax or runtime exceptions in recent code submissions. Review guided Python templates.",
            "reason": f"Detected {len(failed_code_runs)} non-passing coding sandbox runs in your recent history.",
            "evidence": {"failed_runs_count": len(failed_code_runs), "latest_status": failed_code_runs[0].status},
            "entity_type": "coding_lab",
            "entity_id": None,
        })

    # --- Rule 5: Stalled active enrollment (<20% progress) → nudge to continue ---
    for enrollment in enrollments:
        if enrollment.status == "active" and enrollment.progress_percent < 20:
            course = db.query(Course).filter(Course.id == enrollment.course_id).first()
            if course:
                recommendations.append({
                    "type": RecommendationType.next_topic,
                    "title": f"Continue: {course.title}",
                    "description": f"You're currently {enrollment.progress_percent:.0f}% through {course.title}. Complete the next lesson today!",
                    "reason": f"Active course enrollment with low current progress ({enrollment.progress_percent:.0f}%).",
                    "evidence": {"course_id": course.id, "progress_percent": enrollment.progress_percent},
                    "entity_type": "course",
                    "entity_id": course.id,
                })

    # --- Rule 6: Completed a course → recommend next sequential course ---
    for enrollment in enrollments:
        if enrollment.status == "completed" or enrollment.progress_percent >= 100:
            current_course = db.query(Course).filter(Course.id == enrollment.course_id).first()
            if current_course:
                next_course = db.query(Course).filter(
                    Course.sequence_order > current_course.sequence_order,
                    Course.is_published == True
                ).order_by(Course.sequence_order).first()
                if next_course:
                    is_enrolled = any(e.course_id == next_course.id for e in enrollments)
                    if not is_enrolled:
                        recommendations.append({
                            "type": RecommendationType.next_topic,
                            "title": f"Next Course: {next_course.title}",
                            "description": f"You've mastered {current_course.title}! Advance to {next_course.title}.",
                            "reason": f"Successfully completed {current_course.title}. Ready for sequential advancement.",
                            "evidence": {"completed_course_id": current_course.id},
                            "entity_type": "course",
                            "entity_id": next_course.id,
                        })

    # Persist new recommendations
    _persist_recommendations(user, recommendations, db)

    return recommendations


def _persist_recommendations(user: User, recs: list, db: Session):
    """Save new recommendations to the database with evidence metadata."""
    for rec in recs:
        exists = db.query(Recommendation).filter(
            Recommendation.student_id == user.id,
            Recommendation.recommendation_type == rec["type"],
            Recommendation.entity_id == rec.get("entity_id"),
            Recommendation.is_acted_upon == False,
        ).first()
        if not exists:
            obj = Recommendation(
                student_id=user.id,
                recommendation_type=rec["type"],
                title=rec["title"],
                description=rec["description"],
                reason=rec["reason"],
                evidence_json=json.dumps(rec.get("evidence", {})),
                entity_type=rec.get("entity_type"),
                entity_id=rec.get("entity_id"),
            )
            db.add(obj)
    try:
        db.commit()
    except Exception:
        db.rollback()
