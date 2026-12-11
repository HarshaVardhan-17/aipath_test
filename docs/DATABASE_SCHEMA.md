# AIPath — Relational Database Schema Specification

This document details the complete relational database architecture for AIPath. All tables implement audit timestamps (`created_at`, `updated_at`), strict foreign key constraints with cascade behaviors, unique constraints, and optimized indexes.

```mermaid
erDiagram
    users ||--o| student_profiles : has
    users ||--o{ enrollments : creates
    users ||--o{ learning_events : generates
    users ||--o{ experiments : authors
    users ||--o{ code_runs : executes
    users ||--o{ conversations : initiates
    users ||--o{ documents : owns
    users ||--o{ projects : creates
    users ||--o{ assessment_attempts : attempts
    users ||--o{ recommendations : receives

    courses ||--o{ modules : contains
    courses ||--o{ enrollments : has
    courses ||--o{ course_prerequisites : requires
    modules ||--o{ lessons : contains
    
    experiments ||--o{ experiment_runs : spawns
    conversations ||--o{ messages : contains
    documents ||--o{ document_chunks : splits_into
    assessments ||--o{ assessment_questions : contains
    assessments ||--o{ assessment_attempts : records
    student_profiles ||--o{ skill_mastery : tracks
```

---

## 1. User & Authentication Tables

### `users`
Core identity table supporting role-based access control.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INTEGER | PK, Auto | Unique student identifier |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL, Index | Student email address |
| `hashed_password` | VARCHAR(255) | NOT NULL | Direct salted bcrypt hash |
| `full_name` | VARCHAR(255) | NOT NULL | Full name of the user |
| `role` | ENUM | NOT NULL, Default: `student` | Role (`student`, `instructor`, `admin`) |
| `is_active` | BOOLEAN | NOT NULL, Default: `True` | Account activity flag |
| `is_verified` | BOOLEAN | NOT NULL, Default: `False` | Email verification flag |
| `created_at` | TIMESTAMP | NOT NULL, UTC | Registration timestamp |
| `updated_at` | TIMESTAMP | NOT NULL, UTC | Last modification timestamp |

### `student_profiles`
Personalization and gamified progress metrics.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INTEGER | PK, Auto | Profile primary key |
| `user_id` | INTEGER | FK (`users.id`, CASCADE), UNIQUE | Associated user |
| `bio` | TEXT | Nullable | Biography |
| `avatar_url` | VARCHAR(500) | Nullable | Avatar image reference |
| `learning_goal` | TEXT | Nullable | Target learning outcome |
| `preferred_difficulty` | ENUM | Default: `beginner` | `beginner`, `intermediate`, `advanced` |
| `prior_experience` | TEXT | Nullable | Self-reported programming / ML baseline |
| `weekly_hours_goal` | INTEGER | Default: `5` | Target weekly study commitment |
| `total_xp` | INTEGER | Default: `0` | Cumulative learning experience points |
| `streak_days` | INTEGER | Default: `0` | Daily continuous learning streak |
| `last_active` | TIMESTAMP | Nullable | Timestamp of last user event |
| `diagnostic_completed`| BOOLEAN | Default: `False` | Baseline diagnostic quiz flag |

---

## 2. Curriculum & Learning Tables

### `courses`
Curriculum units covering the 12 primary domains of modern AI.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INTEGER | PK, Auto | Course identifier |
| `slug` | VARCHAR(100) | UNIQUE, NOT NULL | URL-safe slug |
| `title` | VARCHAR(255) | NOT NULL | Course title |
| `tagline` | VARCHAR(300) | Nullable | High-level summary tagline |
| `description` | TEXT | NOT NULL | Comprehensive overview |
| `icon` | VARCHAR(50) | Nullable | Distinctive Unicode icon |
| `color` | VARCHAR(20) | Nullable | Atelier accent hex code |
| `difficulty` | ENUM | Default: `beginner` | Difficulty level |
| `sequence_order` | INTEGER | NOT NULL | Curriculum position (1-12) |
| `estimated_hours` | INTEGER | Nullable | Estimated completion time |
| `is_published` | BOOLEAN | Default: `False` | Visibility flag |

### `modules` & `lessons`
Sequential sub-units containing structured explanations and code snippets.
- `lessons.lesson_type`: `theory`, `example`, `exercise`, `quiz`, `experiment`, `coding`.
- `lessons.xp_reward`: XP awarded upon completion.

### `enrollments`
Tracks student enrollment and computed course completion percentage.
- `progress_percent`: Real computed percentage of completed lessons.
- `status`: `active`, `completed`, `paused`.

---

## 3. Multimodal Experiment Studio Tables

### `experiments`
Student-configured interactive ML, CV, Deep Learning, NLP, and Agent experiments.
- `mode`: `no_code` or `coding`.
- `config_json`: Hyperparameters, selected dataset, algorithm, and visual parameters.

### `experiment_runs`
Execution records with genuine computed metrics.
- `config_snapshot_json`: Exact hyperparameters evaluated.
- `result_json`: Output metrics (`accuracy`, `precision`, `recall`, `f1`, `confusion_matrix`, `mse`, `r2`, `silhouette_score`, `kernel_weights`).
- `duration_seconds`: Actual training execution time in seconds.

---

## 4. Coding Sandbox Tables

### `code_runs`
Tracks all Python submissions executed in the isolated backend sandbox.
- `code`: Executed script snippet.
- `stdout`, `stderr`: Captured output streams.
- `status`: `success`, `error`, `timeout`.
- `passed`: Boolean validation against expected outputs.
- `execution_time_ms`: Benchmark execution duration.

---

## 5. RAG & Knowledge Base Tables

### `documents`
Uploaded course syllabi, lecture notes, and papers.
- `file_path`: Disk location under `uploads/`.
- `mime_type`: Document MIME type (`application/pdf`, `text/plain`).
- `chunk_count`: Number of extracted vector chunks.

### `document_chunks`
Segmented text chunks with dense vector embeddings.
- `chunk_index`: Position within original document.
- `content`: Chunk text excerpt (approx 600 characters).
- `embedding_json`: Normalized dense vector embedding (supports SQLite fallback and pgvector).

---

## 6. AI Tutor & Communication Tables

### `conversations` & `messages`
- `conversations.mode`: Active pedagogical mode (`explain`, `teach`, `practice`, `review`, `experiment`, `coding`).
- `messages.role`: `user` or `assistant`.
- `messages.sources_json`: RAG grounding references citing document chunk IDs and similarity scores.

---

## 7. Adaptive Recommendations & Research Tables

### `recommendations`
Evidence-based pedagogical recommendations generated by the rule-based engine.
- `recommendation_type`: `revise_concept`, `practice_experiment`, `coding_exercise`, `next_topic`, `prerequisite`.
- `reason`: Pedagogical explanation provided to the student.
- `evidence_json`: Empirical metric triggering the recommendation (e.g. test score, failed runs count).

### `skill_mastery`
Topic mastery tracking per student.
- `skill_name`: Subject area (e.g. "Python Programming", "Machine Learning Foundations").
- `mastery_score`: Continuous value between 0.0 and 1.0.
- `attempts`: Total assessment attempts logged.
