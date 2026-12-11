# AIPath — Development Progress & Milestone Verification

This document provides a comprehensive tracking log of all development milestones completed for the **AIPath** platform.

---

## 1. Milestone Tracking Summary

| Milestone | Scope & Deliverable | Status | Verification Mechanism |
|---|---|:---:|---|
| **M1: Architecture & Design** | *The Learning Atelier* visual design language, DB schema, FastAPI structure, React + Vite skeleton | **COMPLETE** | Frontend Vite compilation, SQLAlchemy schema initialization |
| **M2: Auth & Student Profile** | Registration, direct bcrypt hashing (72-byte safe), JWT token issuance, protected routes, roles | **COMPLETE** | `test_01_student_registration_and_login` passing |
| **M3: Curriculum & Dashboard** | 12 core courses seeded, module/lesson navigation, real XP & progress metrics (0 mock data) | **COMPLETE** | `test_02_curriculum_roadmap_and_lessons` passing |
| **M4: Evaluation & Diagnostics** | 5-question baseline assessment, quiz attempts, skill mastery tracking, adaptive engine | **COMPLETE** | `test_03_diagnostic_and_assessment_evaluation`, `test_08` passing |
| **M5: Experiment Studio** | Multimodal Experiment Engine: No-Code & Coding modes for ML, CV, Deep Learning, NLP, Agents | **COMPLETE** | `test_04_experiment_studio_ml_engine` passing |
| **M6: Coding Sandbox & RAG** | Isolated Python subprocess execution (timeout, blocked modules), PDF/TXT RAG vector pipeline | **COMPLETE** | `test_05_isolated_coding_sandbox`, `test_06` passing |
| **M7: AI Tutor, Projects & Research** | Socratic tutor (6 modes, speech STT/TTS), 6 capstones, research telemetry & anonymized export | **COMPLETE** | `test_07`, `test_09`, `test_10` passing |

---

## 2. Core Module Verification Matrix

### Module A: Authentication & Student Profile
- [x] Secure password hashing with direct `bcrypt.hashpw` and per-password salt.
- [x] Automatic 72-byte truncation prevents bcrypt buffer wrap issues on Python 3.14.
- [x] Stateless JSON Web Token generation with configurable expiration (`ACCESS_TOKEN_EXPIRE_MINUTES`).
- [x] Dynamic student learning profile (learning goal, prior experience, weekly hours).
- [x] Role-based authorization (`student`, `instructor`, `admin`).

### Module B: Student Dashboard
- [x] Calculated statistics: total XP, current streak, enrolled courses, completed courses.
- [x] **Zero mock data policy enforced:** all progress values derived from real database records.
- [x] Continue learning cards showing actual lesson completion percentages.
- [x] Recent experiments table with model accuracy and run timestamp.
- [x] Recent capstone projects list with status badges (`in_progress`, `submitted`).
- [x] Adaptive recommendations based on diagnostic and quiz performance.

### Module C: Structured Learning Path
- [x] Seeded with all 12 sequential courses:
  1. `ai-foundations`
  2. `mathematics-for-ai`
  3. `python-for-ai`
  4. `machine-learning`
  5. `computer-vision`
  6. `deep-learning`
  7. `natural-language-processing`
  8. `large-language-models`
  9. `generative-ai`
  10. `retrieval-augmented-generation`
  11. `ai-agents`
  12. `ai-deployment`
  + `capstone-projects`
- [x] **Strict Constraint:** Quantum Computing is entirely excluded from curriculum, code, and documentation.
- [x] Interactive lesson viewer with Markdown formatting, key takeaways, and reflection prompts.
- [x] Lesson completion endpoint awarding real XP (+15 XP per lesson) and updating enrollment progress.

### Module D: Explore AI
- [x] Non-linear concept discovery map.
- [x] Category filtering across AI subfields.
- [x] Direct links to launch matching Experiment Studio models.

### Module E: Conversational AI Tutor
- [x] 6 specialized Socratic teaching modes: `explain`, `teach`, `practice`, `review`, `experiment`, `code`.
- [x] Configurable Google Gemini 1.5 Flash API integration via `GEMINI_API_KEY`.
- [x] Built-in high-quality pedagogical fallback when API key is unconfigured.
- [x] Multimodal voice interaction:
  - Speech-to-Text input via Web Speech API (`SpeechRecognition`).
  - Text-to-Speech playback via Web Speech Synthesis API (`SpeechSynthesis`).
- [x] Grounded document question-answering with citation references.

### Module F: RAG Knowledge System
- [x] Document upload supporting PDF (via `PyPDF2`), Plaintext (`.txt`), and Markdown (`.md`).
- [x] File size validation (<= 10MB) and extension whitelist.
- [x] Text chunking with configurable sliding window (600 characters, 100 character overlap).
- [x] Vector embedding generation and cosine similarity nearest-neighbor search.
- [x] Grounded responses with document name and chunk citation index.

### Module G: Experiment Studio
- [x] Dual-mode architecture: No-Code visual controls & Python Coding mode.
- [x] Real model training using `scikit-learn`:
  - Classification (Decision Tree, Random Forest, KNN, SVM, Logistic Regression)
  - Regression (Linear Regression, Ridge Regression)
  - Clustering (K-Means with Silhouette Score)
- [x] Real-time metrics calculation: Accuracy, Precision, Recall, F1 score, Confusion Matrix.
- [x] "Ask AI Tutor to Explain" button to immediately interpret empirical results.

### Module H: AI Coding Lab
- [x] In-browser Python editor with starter templates.
- [x] Isolated subprocess execution (`sys.executable -I`) with 5-second hard timeout.
- [x] Static security analysis blocking `os.system`, `subprocess`, `shutil`, `socket`, and `ctypes`.
- [x] Automated test runner comparing stdout against expected outputs.
- [x] Socratic error diagnostic hints for common beginner Python exceptions (`SyntaxError`, `IndentationError`, `NameError`, `TypeError`, `ZeroDivisionError`).

### Module I: Evaluation & Diagnostic Engine
- [x] 5-question baseline diagnostic assessment covering AI foundations, math, vision, and RAG.
- [x] Objective answer scoring against ground truth.
- [x] Automatic update of `SkillMastery` table.

### Module J: Adaptive Recommendation Engine
- [x] Rule-based recommendation algorithm analyzing actual assessment scores, experiment runs, and coding errors.
- [x] Enforces prerequisite completion before recommending advanced modules.
- [x] Recommends remediation for low-scoring topics.

### Module K: Multimodal Interaction
- [x] Text prompt interface with Socratic tone.
- [x] Web Speech API microphone voice dictation.
- [x] Web Speech Synthesis audio read-aloud.
- [x] File drag-and-drop document ingestion for RAG notes.

### Module L: Capstone Projects
- [x] 6 comprehensive portfolio capstone project templates.
- [x] Milestone progress checklist for each project.
- [x] Code workspace with syntax highlighting and sandbox execution.
- [x] Project submission endpoint awarding +100 XP.

### Academic Research Layer (Section 11)
- [x] Empirical study design & M.Tech research proposal.
- [x] Normalized learning gain (\(g\)) formulation and statistical testing plan.
- [x] Telemetry event logging in `learning_events`.
- [x] Privacy-preserving research export endpoint (`/research/export`) with salted SHA-256 student hashes.

---

## 3. Test & Verification Status

- **Automated Unittest Suite (`tests/test_aipath.py`):** 10/10 test suites passing (100% pass rate).
- **Frontend TypeScript Build (`npm run build`):** 0 errors, compiled in 1.31s.
- **Database Engine:** Validated on SQLite with `StaticPool`; ready for PostgreSQL with `pgvector`.
