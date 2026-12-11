"""
AIPath Evaluation Engine API — Diagnostic assessments, pre/post-tests, and topic quizzes.
Scores answers against ground truth, records detailed attempts, updates student skill mastery,
and drives the adaptive recommendation system.
"""
import json
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.models import (
    User, Assessment, AssessmentQuestion, AssessmentAttempt,
    SkillMastery, LearningEvent, StudentProfile
)
from app.schemas.schemas import (
    AssessmentPublic, AssessmentQuestionPublic, AssessmentSubmitRequest,
    AssessmentResult, MessageResponse
)

router = APIRouter(prefix="/assessments", tags=["Assessments"])


# Built-in Diagnostic Assessment questions if none in DB
DEFAULT_DIAGNOSTIC_QUESTIONS = [
    {
        "question_text": "What is the primary difference between supervised learning and unsupervised learning?",
        "options": [
            "Supervised learning requires labelled training data; unsupervised learning finds patterns in unlabelled data.",
            "Supervised learning uses neural networks; unsupervised learning only uses decision trees.",
            "Supervised learning is always faster to compute than unsupervised learning.",
            "There is no difference; they are synonymous terms."
        ],
        "correct_answer": "Supervised learning requires labelled training data; unsupervised learning finds patterns in unlabelled data.",
        "explanation": "Supervised learning algorithms learn a mapping from input features to known target labels. Unsupervised algorithms discover latent groupings or structures without ground-truth labels.",
        "skill": "Machine Learning Foundations"
    },
    {
        "question_text": "In Python, which list method appends a new item to the end of a list?",
        "options": ["list.append(x)", "list.add(x)", "list.push(x)", "list.insert_end(x)"],
        "correct_answer": "list.append(x)",
        "explanation": "Python lists use the .append() method to add an element to the end in O(1) amortized time.",
        "skill": "Python Programming"
    },
    {
        "question_text": "What does a gradient represent in gradient descent optimization?",
        "options": [
            "The vector of partial derivatives pointing in the direction of steepest ascent of the loss function.",
            "The total number of training samples.",
            "The learning rate multiplier for each epoch.",
            "The accuracy of the model on the validation split."
        ],
        "correct_answer": "The vector of partial derivatives pointing in the direction of steepest ascent of the loss function.",
        "explanation": "The gradient is the vector of partial derivatives with respect to model weights. In gradient descent, we step in the opposite direction (steepest descent) to minimize loss.",
        "skill": "Mathematics for AI"
    },
    {
        "question_text": "Why do deep neural networks use non-linear activation functions like ReLU rather than only linear transformations?",
        "options": [
            "Without non-linear activations, stacking multiple linear layers is mathematically equivalent to a single linear layer.",
            "Non-linear activations make training require zero memory.",
            "Linear functions cannot be computed on modern GPUs.",
            "To prevent the input data from having negative values."
        ],
        "correct_answer": "Without non-linear activations, stacking multiple linear layers is mathematically equivalent to a single linear layer.",
        "explanation": "A composition of linear functions is itself just a linear function (W2 * (W1 * x) = (W2 * W1) * x). Non-linear activations enable networks to approximate arbitrary non-linear functions.",
        "skill": "Deep Learning"
    },
    {
        "question_text": "In Retrieval-Augmented Generation (RAG), what is the role of the vector database?",
        "options": [
            "To store document chunk embeddings and retrieve semantically relevant context for user queries.",
            "To fine-tune the weights of the foundation model on every request.",
            "To generate images from text prompts.",
            "To encrypt student passwords before saving."
        ],
        "correct_answer": "To store document chunk embeddings and retrieve semantically relevant context for user queries.",
        "explanation": "In RAG, external knowledge is indexed into dense vectors. When a question arrives, the vector database performs nearest-neighbor search to supply grounded context to the LLM.",
        "skill": "RAG & Generative AI"
    }
]


@router.get("/diagnostic", response_model=Dict[str, Any])
def get_diagnostic_assessment(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Get the initial diagnostic knowledge assessment questions.
    """
    return {
        "title": "AIPath Diagnostic Assessment",
        "description": "Assess your starting knowledge across AI, Python, math, and machine learning to personalize your curriculum recommendations.",
        "questions": [
            {
                "id": i,
                "question_text": q["question_text"],
                "options": q["options"],
                "skill": q["skill"],
            }
            for i, q in enumerate(DEFAULT_DIAGNOSTIC_QUESTIONS)
        ],
        "already_completed": current_user.profile.diagnostic_completed if current_user.profile else False,
    }


@router.post("/diagnostic/submit", response_model=Dict[str, Any])
def submit_diagnostic_assessment(
    payload: Dict[str, Any],
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Submit diagnostic answers, score performance, and update the student's profile.
    """
    answers = payload.get("answers", {})  # { "0": "option text", ... }
    correct_count = 0
    feedback = []

    for i, q in enumerate(DEFAULT_DIAGNOSTIC_QUESTIONS):
        student_ans = answers.get(str(i), "").strip()
        is_correct = student_ans == q["correct_answer"]
        if is_correct:
            correct_count += 1

        feedback.append({
            "question_id": i,
            "skill": q["skill"],
            "correct": is_correct,
            "student_answer": student_ans,
            "correct_answer": q["correct_answer"],
            "explanation": q["explanation"],
        })

        # Update SkillMastery
        mastery_val = 0.8 if is_correct else 0.2
        if current_user.profile:
            skill_rec = db.query(SkillMastery).filter(
                SkillMastery.student_profile_id == current_user.profile.id,
                SkillMastery.skill_name == q["skill"],
            ).first()
            if skill_rec:
                skill_rec.mastery_score = (skill_rec.mastery_score + mastery_val) / 2
                skill_rec.attempts += 1
                skill_rec.last_assessed = datetime.now(timezone.utc)
            else:
                db.add(SkillMastery(
                    student_profile_id=current_user.profile.id,
                    skill_name=q["skill"],
                    mastery_score=mastery_val,
                    attempts=1,
                    last_assessed=datetime.now(timezone.utc),
                ))

    total = len(DEFAULT_DIAGNOSTIC_QUESTIONS)
    percentage = round((correct_count / total) * 100, 1)

    # Determine recommended starting level
    if percentage >= 80:
        recommended_level = "intermediate"
        message = "Excellent baseline knowledge! We recommend diving straight into Machine Learning and Deep Learning."
    elif percentage >= 40:
        recommended_level = "beginner"
        message = "Good foundation! We recommend starting with Python for AI and AI Foundations to solidify the basics."
    else:
        recommended_level = "beginner"
        message = "Welcome! Starting from AI Foundations will give you a gentle, structured step-by-step introduction."

    if current_user.profile:
        current_user.profile.diagnostic_completed = True
        current_user.profile.preferred_difficulty = recommended_level
        current_user.profile.total_xp += (correct_count * 10) + 25

    # Record event
    event = LearningEvent(
        student_id=current_user.id,
        event_type="diagnostic_completed",
        entity_type="diagnostic",
        entity_id=None,
        metadata_json=json.dumps({"score": correct_count, "max": total, "pct": percentage}),
    )
    db.add(event)
    db.commit()

    return {
        "score": correct_count,
        "max_score": total,
        "percentage": percentage,
        "recommended_level": recommended_level,
        "message": message,
        "feedback": feedback,
    }


@router.get("/{assessment_id}", response_model=AssessmentPublic)
def get_assessment(
    assessment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get assessment questions by ID."""
    assessment = db.query(Assessment).filter(Assessment.id == assessment_id).first()
    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")
    return AssessmentPublic.model_validate(assessment)


@router.post("/{assessment_id}/submit", response_model=AssessmentResult)
def submit_assessment(
    assessment_id: int,
    payload: AssessmentSubmitRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Grade student assessment submission, record attempt, and update mastery records.
    """
    assessment = db.query(Assessment).filter(Assessment.id == assessment_id).first()
    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")

    questions = assessment.questions
    if not questions:
        raise HTTPException(status_code=400, detail="Assessment has no questions configured.")

    total_points = sum(q.points for q in questions)
    earned_points = 0.0
    feedback = []

    for q in questions:
        student_ans = payload.answers.get(str(q.id), payload.answers.get(q.id, ""))
        is_correct = str(student_ans).strip().lower() == str(q.correct_answer).strip().lower()
        if is_correct:
            earned_points += q.points

        feedback.append({
            "question_id": q.id,
            "question_text": q.question_text,
            "correct": is_correct,
            "student_answer": student_ans,
            "correct_answer": q.correct_answer,
            "explanation": q.explanation,
        })

    pct = round(earned_points / total_points, 4) if total_points > 0 else 0.0
    passed = pct >= assessment.pass_score

    # Record attempt
    attempt = AssessmentAttempt(
        student_id=current_user.id,
        assessment_id=assessment.id,
        score=earned_points,
        max_score=float(total_points),
        passed=passed,
        answers_json=json.dumps(payload.answers),
        completed_at=datetime.now(timezone.utc),
    )
    db.add(attempt)

    # Award XP if passed
    if passed and current_user.profile:
        current_user.profile.total_xp += int(total_points * 10)

    # Record learning event
    event = LearningEvent(
        student_id=current_user.id,
        event_type="assessment_completed",
        entity_type="assessment",
        entity_id=assessment.id,
        metadata_json=json.dumps({"score": earned_points, "max": total_points, "passed": passed}),
    )
    db.add(event)
    db.commit()
    db.refresh(attempt)

    return AssessmentResult(
        attempt_id=attempt.id,
        score=earned_points,
        max_score=float(total_points),
        percentage=round(pct * 100, 1),
        passed=passed,
        feedback=feedback,
    )


@router.get("/history/list", response_model=List[Dict[str, Any]])
def get_assessment_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get the assessment attempt history for the current student."""
    attempts = (
        db.query(AssessmentAttempt)
        .filter(AssessmentAttempt.student_id == current_user.id)
        .order_by(AssessmentAttempt.started_at.desc())
        .limit(20)
        .all()
    )
    return [
        {
            "id": a.id,
            "assessment_id": a.assessment_id,
            "assessment_title": a.assessment.title if a.assessment else "Assessment",
            "score": a.score,
            "max_score": a.max_score,
            "passed": a.passed,
            "completed_at": a.completed_at.isoformat() if a.completed_at else None,
        }
        for a in attempts
    ]
