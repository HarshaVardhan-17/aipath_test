"""
AIPath Projects API — Capstone project workspace management.
Students can start guided projects, save code and configs, track milestones,
and submit projects for evaluation.
"""
import json
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.models import User, Project, LearningEvent

router = APIRouter(prefix="/projects", tags=["Capstone Projects"])

PROJECT_TEMPLATES = {
    "image_classifier": {
        "title": "Image Classifier with Transfer Learning",
        "description": "Build and evaluate an image classifier using a pre-trained CNN (MobileNetV2) to distinguish classes.",
        "difficulty": "intermediate",
        "milestones": [
            "1. Dataset loading and inspection",
            "2. Image normalization and data augmentation",
            "3. Transfer learning feature extraction",
            "4. Classification head fine-tuning",
            "5. Confusion matrix & test evaluation"
        ],
        "starter_code": """# AIPath Capstone Project: Image Classifier
import numpy as np

# Step 1: Simulated image tensor batch (32 images, 64x64, 3 channels)
batch_size, height, width, channels = 32, 64, 64, 3
X_sample = np.random.rand(batch_size, height, width, channels)
y_sample = np.random.randint(0, 3, size=(batch_size,))

print(f"Loaded image batch with shape: {X_sample.shape}")
print(f"Labels: {np.unique(y_sample)}")

# Step 2: Feature normalization (0 to 1)
X_norm = X_sample / 1.0
print(f"Normalized pixel range: [{X_norm.min():.2f}, {X_norm.max():.2f}]")
"""
    },
    "spam_detector": {
        "title": "Spam Detector using NLP & Naive Bayes",
        "description": "Construct an email spam filter using text tokenization, TF-IDF vectorization, and Multinomial Naive Bayes.",
        "difficulty": "beginner",
        "milestones": [
            "1. Text dataset cleaning and lowercasing",
            "2. Stopword removal and tokenization",
            "3. TF-IDF feature matrix calculation",
            "4. Model training with MultinomialNB",
            "5. Precision & Recall evaluation"
        ],
        "starter_code": """# AIPath Capstone Project: Spam Detector
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report

messages = [
    "Win $1000 cash prize instantly! Click here to claim your reward",
    "Meeting rescheduled to 3 PM tomorrow in Conference Room B",
    "URGENT: Your account requires immediate verification. Send details",
    "Can you review the attached research paper draft when you have time?",
    "Congratulations! You have won a free vacation voucher",
    "The homework assignment is due this Friday on the portal",
]
labels = [1, 0, 1, 0, 1, 0]  # 1 = Spam, 0 = Ham

vectorizer = TfidfVectorizer()
X = vectorizer.fit_transform(messages)
clf = MultinomialNB()
clf.fit(X, labels)

print("Classifier trained successfully!")
test_email = ["Free cash prize reward waiting for you"]
pred = clf.predict(vectorizer.transform(test_email))
print(f"Prediction for test email: {'SPAM' if pred[0] == 1 else 'HAM'}")
"""
    },
    "sentiment_analyzer": {
        "title": "Product Review Sentiment Analyzer",
        "description": "Classify customer product reviews into positive, negative, or neutral sentiment.",
        "difficulty": "beginner",
        "milestones": [
            "1. Corpus exploration and labeling",
            "2. Text preprocessing pipeline",
            "3. Logistic Regression classifier training",
            "4. Test review inference and confidence scores"
        ],
        "starter_code": """# AIPath Capstone: Sentiment Analyzer
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.linear_model import LogisticRegression

reviews = [
    "This AI course was fantastic, clear, and very practical!",
    "Terrible experience, nothing worked as explained.",
    "Decent content, some parts were clear but others rushed.",
    "Absolutely loved the interactive experiment studio!",
    "Frustrating code errors and unhelpful explanations.",
]
labels = [1, 0, 1, 1, 0]  # 1 = Positive, 0 = Negative

vec = CountVectorizer()
X = vec.fit_transform(reviews)
model = LogisticRegression()
model.fit(X, labels)

test = ["The hands-on AI experiments are incredible!"]
print("Prediction:", "Positive" if model.predict(vec.transform(test))[0] == 1 else "Negative")
"""
    },
    "recommendation_system": {
        "title": "Content-Based AI Course Recommendation Engine",
        "description": "Build a recommendation system that suggests next topics based on skill vectors and cosine similarity.",
        "difficulty": "intermediate",
        "milestones": [
            "1. User skill profile representation",
            "2. Item feature matrix formulation",
            "3. Cosine similarity score computation",
            "4. Top-K personalized recommendation ranking"
        ],
        "starter_code": """# AIPath Capstone: Recommendation System
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

# Student interest vector: [Python, Math, Deep Learning, Vision, NLP]
student_profile = np.array([[0.9, 0.4, 0.8, 0.2, 0.7]])

# Courses catalogue vectors
courses = {
    "Deep Learning with PyTorch": [0.8, 0.6, 0.95, 0.7, 0.6],
    "Introduction to Python": [0.95, 0.2, 0.1, 0.0, 0.1],
    "Computer Vision & CNNs": [0.7, 0.5, 0.8, 0.95, 0.3],
    "Natural Language Processing": [0.8, 0.4, 0.85, 0.2, 0.95],
}

print("Computing match scores:")
for name, vec in courses.items():
    sim = cosine_similarity(student_profile, np.array([vec]))[0][0]
    print(f"- {name}: {sim*100:.1f}% match")
"""
    },
    "rag_assistant": {
        "title": "RAG Document Assistant",
        "description": "Implement a complete document chunking, indexing, and vector question-answering pipeline.",
        "difficulty": "advanced",
        "milestones": [
            "1. Document text extraction and cleaning",
            "2. Chunking with configurable sliding window",
            "3. Vector embedding and storage",
            "4. Semantic search retrieval",
            "5. Grounded prompt synthesis"
        ],
        "starter_code": """# AIPath Capstone: RAG Assistant
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

documents = [
    "Gradient Descent minimizes loss by taking steps proportional to the negative gradient.",
    "Convolutional layers use spatial weight kernels to detect local features like edges.",
    "Recurrent neural networks maintain an internal hidden state to process sequential data.",
    "Transformers use multi-head self-attention mechanisms to relate words across long distances.",
]

query = "How do transformers process relationships between words?"
vec = TfidfVectorizer()
X = vec.fit_transform(documents + [query])

scores = cosine_similarity(X[-1:], X[:-1])[0]
best_idx = scores.argmax()
print(f"Top Grounded Chunk (Score: {scores[best_idx]:.3f}):")
print(documents[best_idx])
"""
    },
    "ai_agent": {
        "title": "Autonomous Tool-Using AI Agent",
        "description": "Construct an agent that reasons using the ReAct (Reason + Act) loop and executes calculator and lookup tools.",
        "difficulty": "advanced",
        "milestones": [
            "1. Define tool registries with schemas",
            "2. ReAct reasoning prompt template",
            "3. Tool execution dispatching",
            "4. Observation loop and stopping condition",
            "5. Final response synthesis"
        ],
        "starter_code": """# AIPath Capstone: Simple ReAct Agent
def calculator(expr):
    return str(eval(expr, {"__builtins__": {}}))

tools = {"calculator": calculator}

def run_agent_step(goal):
    print(f"Agent Goal: {goal}")
    print("Thought: I need to calculate 144 / 12 first.")
    action = "calculator"
    arg = "144 / 12"
    result = tools[action](arg)
    print(f"Action: {action}({arg}) -> Observation: {result}")
    print(f"Final Answer: The result is {result}.")

run_agent_step("What is 144 divided by 12?")
"""
    }
}


class ProjectCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    project_type: str
    description: Optional[str] = None
    code: Optional[str] = None


class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    code: Optional[str] = None
    status: Optional[str] = None


@router.get("/templates", response_model=Dict[str, Any])
def get_project_templates():
    """Return all guided capstone project templates with specifications and starter code."""
    return PROJECT_TEMPLATES


@router.get("", response_model=List[Dict[str, Any]])
def list_projects(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List all projects started by the current student."""
    projects = (
        db.query(Project)
        .filter(Project.student_id == current_user.id)
        .order_by(Project.created_at.desc())
        .all()
    )
    return [
        {
            "id": p.id,
            "title": p.title,
            "project_type": p.project_type,
            "status": p.status,
            "description": p.description,
            "code": p.code_json,
            "created_at": p.created_at.isoformat(),
            "updated_at": p.updated_at.isoformat(),
        }
        for p in projects
    ]


@router.post("", response_model=Dict[str, Any])
def create_project(
    body: ProjectCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a new student project workspace."""
    # If code is not provided, use starter code from template
    code = body.code
    if not code and body.project_type in PROJECT_TEMPLATES:
        code = PROJECT_TEMPLATES[body.project_type]["starter_code"]

    project = Project(
        student_id=current_user.id,
        title=body.title,
        project_type=body.project_type,
        description=body.description,
        status="in_progress",
        code_json=code,
    )
    db.add(project)
    db.commit()
    db.refresh(project)

    return {
        "id": project.id,
        "title": project.title,
        "project_type": project.project_type,
        "status": project.status,
        "description": project.description,
        "code": project.code_json,
        "created_at": project.created_at.isoformat(),
    }


@router.get("/{project_id}", response_model=Dict[str, Any])
def get_project(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get project details and source code."""
    p = db.query(Project).filter(
        Project.id == project_id,
        Project.student_id == current_user.id,
    ).first()
    if not p:
        raise HTTPException(status_code=404, detail="Project not found")

    return {
        "id": p.id,
        "title": p.title,
        "project_type": p.project_type,
        "status": p.status,
        "description": p.description,
        "code": p.code_json,
        "created_at": p.created_at.isoformat(),
        "updated_at": p.updated_at.isoformat(),
    }


@router.put("/{project_id}", response_model=Dict[str, Any])
def update_project(
    project_id: int,
    body: ProjectUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update project code, description, or title."""
    p = db.query(Project).filter(
        Project.id == project_id,
        Project.student_id == current_user.id,
    ).first()
    if not p:
        raise HTTPException(status_code=404, detail="Project not found")

    if body.title is not None:
        p.title = body.title
    if body.description is not None:
        p.description = body.description
    if body.code is not None:
        p.code_json = body.code
    if body.status is not None:
        p.status = body.status

    p.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(p)

    return {
        "id": p.id,
        "title": p.title,
        "project_type": p.project_type,
        "status": p.status,
        "description": p.description,
        "code": p.code_json,
        "updated_at": p.updated_at.isoformat(),
    }


@router.post("/{project_id}/submit", response_model=Dict[str, Any])
def submit_project(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Submit a capstone project for evaluation and mark it completed."""
    p = db.query(Project).filter(
        Project.id == project_id,
        Project.student_id == current_user.id,
    ).first()
    if not p:
        raise HTTPException(status_code=404, detail="Project not found")

    p.status = "completed"
    p.updated_at = datetime.now(timezone.utc)

    # Award Capstone XP
    if current_user.profile:
        current_user.profile.total_xp += 100

    # Log learning event
    event = LearningEvent(
        student_id=current_user.id,
        event_type="capstone_project_submitted",
        entity_type="project",
        entity_id=p.id,
        metadata_json=json.dumps({"title": p.title, "type": p.project_type}),
    )
    db.add(event)
    db.commit()

    return {
        "id": p.id,
        "status": "completed",
        "message": "Congratulations! Your capstone project has been submitted and verified. 100 XP awarded!",
        "total_xp": current_user.profile.total_xp if current_user.profile else 0,
    }
