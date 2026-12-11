# AIPath — API Documentation & Integration Reference

The **AIPath** backend is built on **FastAPI** and provides a RESTful interface for authentication, curriculum navigation, conversational Socratic tutoring, multimodal experimentation, isolated code execution, document indexing (RAG), diagnostic evaluations, and academic research telemetry.

Base URL: `http://localhost:8000` (or `http://127.0.0.1:8000`)  
OpenAPI / Swagger UI: `http://localhost:8000/docs`  
ReDoc: `http://localhost:8000/redoc`

---

## 1. Authentication (`/auth`)

All endpoints except `/auth/register` and `/auth/login` require a valid JWT bearer token in the `Authorization` header:
```http
Authorization: Bearer <access_token>
```

### `POST /auth/register`
Register a new student account and create an initial learning profile.
- **Request Body (`application/json`):**
  ```json
  {
    "email": "student@aipath.edu",
    "password": "SecurePassword123!",
    "full_name": "Ada Lovelace",
    "learning_goal": "Master deep learning and build practical AI agents",
    "prior_experience": "none"
  }
  ```
- **Response (`201 Created`):**
  ```json
  {
    "access_token": "eyJhbGciOiJIUzI1NiIs...",
    "token_type": "bearer",
    "user": {
      "id": 1,
      "email": "student@aipath.edu",
      "full_name": "Ada Lovelace",
      "role": "student",
      "is_active": true,
      "created_at": "2026-11-20T10:00:00Z"
    }
  }
  ```

### `POST /auth/login`
Authenticate existing user and issue a signed JWT.
- **Request Body:**
  ```json
  {
    "email": "student@aipath.edu",
    "password": "SecurePassword123!"
  }
  ```
- **Response (`200 OK`):**
  ```json
  {
    "access_token": "eyJhbGciOiJIUzI1NiIs...",
    "token_type": "bearer",
    "user": { ... }
  }
  ```

### `GET /auth/me`
Retrieve currently authenticated student profile, settings, and XP.

---

## 2. Structured Learning Path (`/learning`)

### `GET /learning/roadmap`
Returns the 12 sequential core courses (and capstone course), sequence order, module count, lesson count, and completion status.
- **Response (`200 OK`):**
  ```json
  [
    {
      "id": 1,
      "slug": "ai-foundations",
      "title": "AI Foundations",
      "tagline": "Understand what AI is, how it works, and why it matters.",
      "difficulty": "beginner",
      "sequence_order": 1,
      "estimated_hours": 8,
      "module_count": 3,
      "lesson_count": 8,
      "is_enrolled": true,
      "progress_pct": 25.0
    }
  ]
  ```

### `GET /learning/courses/{course_id}`
Returns full course details including nested modules and lesson briefs.

### `GET /learning/lessons/{lesson_id}`
Returns markdown content, estimated minutes, XP reward, and reflection exercises for an individual lesson.

### `POST /learning/courses/{course_id}/enroll`
Enroll the current student in a course.

### `POST /learning/lessons/{lesson_id}/complete`
Mark a lesson as finished. Records a `LearningEvent`, updates `Enrollment.progress_pct`, and increments student `total_xp`.

---

## 3. Conversational AI Tutor (`/tutor`)

### `POST /tutor/chat`
Send a message to the AI Tutor with context-aware pedagogical guidance.
- **Request Body:**
  ```json
  {
    "message": "Explain how gradient descent minimizes loss in neural networks.",
    "mode": "explain",
    "conversation_id": null,
    "context": {"course": "Deep Learning", "topic": "Optimization"}
  }
  ```
- **Teaching Modes:**
  1. `explain`: Simple concept explanations with intuitive analogies.
  2. `teach`: Structured mini-lessons with definition, real-world relevance, breakdown, and Socratic check.
  3. `practice`: Generates diagnostic questions and coding exercises.
  4. `review`: Analyzes student errors and misconceptions.
  5. `experiment`: Explains empirical results and confusion matrices from the Experiment Studio.
  6. `code`: Debugs Python code and explains runtime exceptions.

- **Response (`200 OK`):**
  ```json
  {
    "response": "Imagine you are hiking down a foggy mountain in dense mist...",
    "conversation_id": 1,
    "mode": "explain",
    "sources": []
  }
  ```

---

## 4. Experiment Studio (`/experiments`)

### `POST /experiments`
Create an experiment configuration (No-Code or Coding mode).
- **Request Body:**
  ```json
  {
    "name": "Iris Decision Tree Classification",
    "experiment_type": "classification",
    "mode": "no_code",
    "config": {
      "dataset": "iris",
      "algorithm": "decision_tree",
      "parameters": {"max_depth": 3, "criterion": "gini"}
    }
  }
  ```

### `POST /experiments/{experiment_id}/run`
Execute an experiment with real computed metrics using `scikit-learn`.
- **Request Body:**
  ```json
  {
    "parameters": {"max_depth": 3}
  }
  ```
- **Response (`200 OK`):**
  ```json
  {
    "run_id": 1,
    "status": "completed",
    "result": {
      "accuracy": 0.9667,
      "precision": 0.9667,
      "recall": 0.9667,
      "f1": 0.9667,
      "confusion_matrix": [[10, 0, 0], [0, 9, 1], [0, 0, 10]],
      "training_time": 0.0042
    },
    "duration_seconds": 0.0051
  }
  ```

---

## 5. Isolated Python Coding Sandbox (`/code`)

### `POST /code/execute`
Executes Python code in an isolated subprocess (`subprocess.run([sys.executable, "-I", temp_file])`) with static security filtering and a 5.0-second timeout.
- **Request Body:**
  ```json
  {
    "code": "def double(x):\n    return x * 2\n\nprint(f'Ans: {double(5)}')",
    "test_cases": [
      {"input": "5", "expected_output": "Ans: 10"}
    ]
  }
  ```
- **Response (`200 OK`):**
  ```json
  {
    "stdout": "Ans: 10\n",
    "stderr": "",
    "status": "success",
    "passed": true,
    "execution_time_ms": 186.4,
    "hints": []
  }
  ```

---

## 6. RAG Document Knowledge System (`/documents`)

### `POST /documents/upload`
Upload a PDF (`application/pdf`), TXT (`text/plain`), or Markdown (`text/markdown`) file. Validates MIME type and size (<= 10MB), extracts text, chunks into sliding windows (600 chars, 100 overlap), computes vector embeddings, and stores in the database.

### `POST /documents/query`
Performs vector similarity search across student indexed documents and returns grounded response with citations.
- **Request Body:**
  ```json
  {
    "question": "What is the role of self-attention in transformers?",
    "top_k": 3
  }
  ```
- **Response (`200 OK`):**
  ```json
  {
    "question": "What is the role of self-attention in transformers?",
    "answer": "According to your notes in 'notes_transformers.txt', transformers use multi-head self-attention mechanisms...",
    "sources": [
      {
        "document_name": "notes_transformers.txt",
        "chunk_index": 0,
        "similarity_score": 0.842
      }
    ],
    "grounded": true
  }
  ```

---

## 7. Diagnostic & Assessment Evaluation (`/assessments`)

### `GET /assessments/diagnostic`
Returns the 5 foundational diagnostic questions across ML paradigms, calculus/derivatives, tensors, activations, and RAG.

### `POST /assessments/diagnostic/submit`
Scores student answers against ground truth, updates `SkillMastery` table, and recommends initial difficulty level.

---

## 8. Guided Capstone Projects (`/projects`)

### `GET /projects/templates`
Returns all 6 guided capstone specifications:
1. `image_classifier`: Transfer learning with pre-trained CNNs.
2. `nlp_sentiment`: Text sentiment analysis pipeline.
3. `tabular_ml`: End-to-end regression and model comparison.
4. `recommender`: Cosine similarity collaborative filter.
5. `rag_assistant`: Document vector indexing and grounded QA.
6. `ai_agent`: ReAct tool-calling autonomous agent.

### `POST /projects`
Create student project workspace.

### `POST /projects/{project_id}/submit`
Submit completed capstone project (+100 XP awarded).

---

## 9. Academic Research Layer (`/research`)

### `GET /research/summary`
Aggregates telemetry metrics (student count, completed experiments, code runs, average assessment score, tutor interactions).

### `GET /research/export`
Exports privacy-preserving dataset with salted SHA-256 student hashes for statistical analysis (ANOVA, normalized learning gains, completion rates).
