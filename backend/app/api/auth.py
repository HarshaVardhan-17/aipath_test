"""
Authentication routes: register, login, logout, current user.
"""
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import hash_password, verify_password, create_access_token
from app.core.dependencies import get_current_user
from app.models import User, StudentProfile
from app.schemas.schemas import (
    UserRegisterRequest, UserLoginRequest, TokenResponse,
    UserPublic, UserWithProfile, StudentProfilePublic, MessageResponse
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: UserRegisterRequest, db: Session = Depends(get_db)):
    """Register a new student account."""
    # Check for duplicate email
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        )

    # Create user
    user = User(
        email=payload.email,
        hashed_password=hash_password(payload.password),
        full_name=payload.full_name,
        role="student",
        is_active=True,
        is_verified=True,  # Email verification can be added later
    )
    db.add(user)
    db.flush()  # Get the user ID before creating profile

    # Create student profile
    profile = StudentProfile(
        user_id=user.id,
        learning_goal=payload.learning_goal,
        prior_experience=payload.prior_experience or "none",
        preferred_difficulty="beginner",
        weekly_hours_goal=5,
    )
    db.add(profile)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id)
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=UserPublic.model_validate(user),
    )


@router.post("/login", response_model=TokenResponse)
def login(payload: UserLoginRequest, db: Session = Depends(get_db)):
    """Authenticate and get an access token."""
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive. Contact support.",
        )

    # Update last active
    if user.profile:
        user.profile.last_active = datetime.now(timezone.utc)
        db.commit()

    token = create_access_token(user.id)
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=UserPublic.model_validate(user),
    )


@router.post("/logout", response_model=MessageResponse)
def logout(current_user: User = Depends(get_current_user)):
    """Logout — client should discard the token."""
    # JWT tokens are stateless; actual invalidation requires a blocklist.
    # For now, the client discards the token. A Redis blocklist can be added later.
    return MessageResponse(message="Logged out successfully")


@router.get("/me", response_model=UserWithProfile)
def get_me(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get the current authenticated user with profile."""
    db.refresh(current_user)
    result = UserWithProfile.model_validate(current_user)
    if current_user.profile:
        result.profile = StudentProfilePublic.model_validate(current_user.profile)
    return result
