# AIPath — System Architecture & Design Specification

## 1. Architectural Philosophy
AIPath is engineered as a **Modular Monolith** designed for high cohesion, low coupling, and predictable deployment. The platform balances theoretical learning with practical, empirical experimentation without imposing heavy infrastructure requirements on student hardware.

```mermaid
flowchart TD
    Client["Client Browser (React 19 + TypeScript + Vite)"]
    
    subgraph Frontend ["The Learning Atelier Frontend"]
        Nav["Navigation & Auth Guard"]
        LP["Learning Path & Lessons"]
        ES["Experiment Studio (No-Code & Coding)"]
        Tutor["AI Tutor (Voice + Text + RAG)"]
        Lab["Coding Lab (Python Sandbox)"]
        Proj["Capstone Projects"]
        Dash["Personalized Adaptive Dashboard"]
    end

    subgraph Backend ["FastAPI Application Services"]
        AuthSvc["Auth & Security Engine (JWT + Bcrypt)"]
        CurricSvc["Curriculum & Progress Service"]
        ExpEngine["Experiment Engine (Scikit-Learn, PyTorch, CV)"]
        TutorSvc["AI Tutor Service (Gemini API / Adapter)"]
        RAGSvc["RAG Retrieval Engine (Vector Search)"]
        CodeSvc["Isolated Sandbox Execution Engine"]
        AdaptSvc["Adaptive Recommendation Engine"]
        ResSvc["Research Telemetry & Anonymization Engine"]
    end

    subgraph Storage ["Persistence & Retrieval Layer"]
        DB[("Relational Database (SQLite / PostgreSQL)")]
        Vectors[("Vector Storage (pgvector / Cosine Embeddings)")]
        FileStore["Document & Artifact File Storage"]
    end

    Client --> Frontend
    Frontend --> Backend
    Backend --> Storage
```

---

## 2. Frontend Layer (The Learning Atelier)
- **Framework:** React 19 with TypeScript in strict type mode (`verbatimModuleSyntax: true`, `erasableSyntaxOnly: true`).
- **Build Tool:** Vite 8.3 with Rolldown-optimized chunk bundling.
- **Styling Architecture:** Custom CSS variables adhering to *The Learning Atelier* palette:
  - Canvas background: `#F3EFE5` (Parchment)
  - Surface elevations: `#FFFCF5` (Ivory)
  - Deep Ink text: `#172A2A`
  - Forest Green brand: `#28594C`
  - Accent Action: `#E87545` (Burnt Orange)
  - Highlight: `#D8DFA6` (Muted Chartreuse)
- **State Management:** Zustand lightweight store (`useAuthStore`) managing user credentials, session tokens, and localStorage persistence.
- **Rendering & Visualization:** Pure CSS / SVG responsive charts, confusion matrix heatmaps, Markdown rendering via `react-markdown` and `remark-gfm`.

---

## 3. Backend Layer (FastAPI & Modular Services)
- **Framework:** FastAPI with asynchronous lifespan management.
- **Data Validation & Serialization:** Pydantic v2 schemas validating request payloads and enforcing strict password security (minimum 8 characters, alphanumeric enforcement).
- **Security:**
  - Password hashing using `passlib[bcrypt]` with salted rounds.
  - Stateless JSON Web Tokens (JWT) signed with HMAC-SHA256 (`HS256`).
  - Role-based authorization dependencies (`require_student`, `require_instructor`, `require_admin`).
- **Core Engine Modules:**
  1. `app.api.auth`: Registration, session login, profile management.
  2. `app.api.learning`: Curriculum roadmap, course modules, lesson viewing, and lesson completion progress calculation.
  3. `app.api.experiments`: Multimodal Experiment Engine running Scikit-Learn pipelines, Computer Vision filters, Deep Learning activation and training curves, NLP tokenization, Generative AI sampling, and Agent ReAct simulations.
  4. `app.api.tutor`: Socratic conversational tutor with 6 modes (*Explain*, *Teach*, *Practice*, *Review*, *Experiment Assistant*, *Coding Assistant*), RAG context grounding, and offline educational fallback.
  5. `app.api.documents`: RAG knowledge pipeline with PDF parsing (`PyPDF2`), text chunking, dense vector embeddings, and cosine similarity retrieval.
  6. `app.api.coding`: Isolated Python subprocess execution with execution timers, memory/cpu constraints, and safety static analysis.
  7. `app.api.assessments`: Diagnostic baseline testing, topic quizzes, attempt logging, and skill mastery matrix updates.
  8. `app.api.dashboard`: Real-time computed analytics (no fabricated values).
  9. `app.api.projects`: Capstone portfolio workspaces, milestones tracking, and verification submissions.
  10. `app.api.research`: Anonymized telemetry export with SHA-256 student ID hashing for academic educational research.

---

## 4. Sandboxed Code Execution Architecture
To guarantee security, student code submissions are **never** executed inside the main FastAPI application thread:
1. **Static Analysis Layer:** Code is inspected for prohibited system-level imports (`os.system`, `subprocess.Popen`, `socket`, `shutil.rmtree`, `ctypes`).
2. **Subprocess Isolation:** Code is saved to a restricted temporary file and spawned via `python -I` (isolated environment ignoring environment modifications).
3. **Resource & Timeout Guard:** Execution is terminated forcefully if duration exceeds 5.0 seconds.
4. **Output Capture & Cleaning:** Standard output and standard error are captured, sanitized, truncated to 2,000 characters, and benchmarked to millisecond precision.

---

## 5. RAG Pipeline Architecture
```mermaid
sequenceDiagram
    participant Student
    participant API as Documents API
    participant Extractor as Text Extractor
    participant Chunker as Text Chunker
    participant Embedder as Embedding Model
    participant DB as Vector Store
    participant LLM as Gemini API

    Student->>API: Upload Notes (PDF/TXT)
    API->>Extractor: Extract raw text (PyPDF2)
    Extractor-->>API: Extracted document string
    API->>Chunker: Sliding window chunking (600 chars, 100 overlap)
    Chunker-->>API: Text chunks [C1, C2, ...]
    API->>Embedder: Generate dense vectors
    Embedder-->>API: Vector embeddings
    API->>DB: Store Document & DocumentChunks
    
    Note over Student, LLM: Later: Querying Knowledge Base
    Student->>API: Submit Question
    API->>Embedder: Embed Query
    Embedder-->>API: Query Vector
    API->>DB: Cosine Similarity Nearest Neighbor Search
    DB-->>API: Top-K Matching Chunks
    API->>LLM: Synthesize Grounded Answer with Citations
    LLM-->>API: Grounded Answer
    API-->>Student: Grounded Response + Source References
```
