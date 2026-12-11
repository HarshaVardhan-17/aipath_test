"""
User profile management routes.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models import User, StudentProfile
from app.schemas.schemas import UserWithProfile, StudentProfilePublic, ProfileUpdateRequest, MessageResponse

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=UserWithProfile)
def get_my_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get current user profile."""
    db.refresh(current_user)
    result = UserWithProfile.model_validate(current_user)
    if current_user.profile:
        result.profile = StudentProfilePublic.model_validate(current_user.profile)
    return result


@router.patch("/me/profile", response_model=StudentProfilePublic)
def update_profile(
    payload: ProfileUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update the current student's profile."""
    profile = current_user.profile
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    if payload.bio is not None:
        profile.bio = payload.bio
    if payload.learning_goal is not None:
        profile.learning_goal = payload.learning_goal
    if payload.preferred_difficulty is not None:
        profile.preferred_difficulty = payload.preferred_difficulty
    if payload.weekly_hours_goal is not None:
        profile.weekly_hours_goal = payload.weekly_hours_goal

    db.commit()
    db.refresh(profile)
    return StudentProfilePublic.model_validate(profile)
