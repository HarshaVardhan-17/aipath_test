# AIPath — Adaptive Multimodal AI Learning Platform

> **Tagline:** Learn AI. Experiment with AI. Build AI.  
> **Aesthetic Direction:** *The Learning Atelier* — Scientific Field Journal meets Interactive AI Laboratory.

AIPath is an adaptive, multimodal, experiment-driven artificial intelligence learning platform designed for beginners. It combines structured learning paths, free exploration, conversational AI tutoring, interactive no-code experiments, coding-based AI laboratories, diagnostic assessments, and evidence-based adaptive recommendations.

---

## 🌟 Key Features

1. **12-Course Structured Learning Path**
   - AI Foundations
   - Mathematics for AI
   - Python for AI
   - Machine Learning
   - Deep Learning
   - Computer Vision
   - Natural Language Processing
   - Generative AI
   - Large Language Models
   - Retrieval-Augmented Generation (RAG)
   - AI Agents
   - Capstone Projects
   *(Strictly zero quantum computing).*

2. **Multimodal Experiment Studio (Core Differentiator)**
   - **No-Code Mode:** Select datasets (Iris, Wine, Breast Cancer, California Housing, Diabetes), adjust hyperparameters (tree depth, estimators, learning rate, kernel, clusters) via visual sliders, train models, inspect real confusion matrices, regression MSE/R², clustering silhouette scores, convolutional filter kernels, and neural activation function derivatives.
   - **Coding Mode:** Integrated Python workspace with pre-loaded starter code, executing in an isolated backend sandbox.
   - **AI Tutor Explanation:** Direct integration allowing students to ask the AI Tutor to diagnose experiment metrics and explain overfitting or underfitting.

3. **Conversational AI Tutor**
   - Configurable Google Gemini 1.5 Flash server-side integration.
   - 6 pedagogical modes: *Explain*, *Teach*, *Practice*, *Review*, *Experiment Assistant*, *Coding Assistant*.
   - Multimodal Web Speech API voice input (Speech-to-Text) and voice output (Speech Synthesis / TTS).
   - Document Grounding (RAG integration) citing student notes.
   - Robust pedagogical fallback adapter when an API key is not yet configured.

4. **RAG Knowledge System**
   - Document upload (PDF, TXT, Markdown, CSV) with size and extension validation.
   - Automatic text extraction, sliding window chunking, vector embedding, and cosine similarity retrieval.
   - Grounded Q&A responses citing exact source documents and chunk excerpts.

5. **AI Coding Lab**
   - Guided beginner Python and AI programming lessons.
   - Subprocess sandbox execution with timeout limits (5 seconds) and static security filtering of disallowed system calls.
   - Automatic validation against expected test cases, execution timing in milliseconds, and Socratic hints.

6. **Adaptive Learning Engine**
   - Transparent, rule-based recommendation system evaluating diagnostic scores, test attempts, practical experiment history, coding error patterns, and course prerequisites.
   - Computes genuine student mastery without LLM hallucination.

7. **Capstone Projects Workspace**
   - Guided portfolio projects: Image Classifier, Spam Detector, Sentiment Analyzer, Recommendation Engine, RAG Assistant, and ReAct AI Agent.
   - Milestones tracking, in-browser code editor, sandbox execution, and verified project submission (+100 XP).

8. **M.Tech Academic Research Telemetry**
   - Diagnostic knowledge assessment, pre/post-test tracking, and normalized learning gain calculation.
   - Privacy-preserving anonymized research dataset export (JSON) with hashed student IDs for statistical evaluation.

---

## 🏗️ Architecture Overview

- **Frontend:** React 19, TypeScript, Vite, React Router v7, Zustand, Tailwind / Atelier Design System, React-Markdown.
- **Backend:** FastAPI, Python 3.12+, SQLAlchemy 2.0, Pydantic v2, Scikit-Learn, NumPy, Pandas, PyPDF2, Passlib/Bcrypt, Python-Jose.
- **Database:** SQLite (default zero-config local dev) or PostgreSQL with pgvector.
- **AI Services:** Google Gemini API (`gemini-1.5-flash`), text embeddings.

---

## 🚀 Quick Start Guide

### Prerequisites
- Python 3.10+ (tested on Python 3.14)
- Node.js 18+ and npm

### 1. Backend Setup
```bash
cd backend

# (Optional) Create virtual environment
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/macOS:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the backend API server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```
Backend API will be running at: `http://localhost:8000`  
Interactive Swagger documentation: `http://localhost:8000/docs`

### 2. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```
Frontend will be available at: `http://localhost:5173`

### 3. Running Automated Tests
```bash
cd backend
python -m unittest tests.test_aipath -v
```

---

## 🎨 Design System: "The Learning Atelier"

| Token | Color | Purpose |
|---|---|---|
| Parchment | `#F3EFE5` | Background canvas |
| Deep Ink | `#172A2A` | Primary typography & code containers |
| Forest Green | `#28594C` | Brand anchor, navigation, & primary indicators |
| Burnt Orange | `#E87545` | Action callouts & primary interactive buttons |
| Muted Chartreuse | `#D8DFA6` | Code highlight & secondary accents |
| Ivory Surface | `#FFFCF5` | Editorial cards and elevated panels |

---

## 📚 Technical Documentation Index

Detailed engineering and research specifications are located in [`docs/`](file:///c:/Users/HP/OneDrive/Documents/internships/New%20folder/aipath/docs/):
- [`SYSTEM_ARCHITECTURE.md`](file:///c:/Users/HP/OneDrive/Documents/internships/New%20folder/aipath/docs/SYSTEM_ARCHITECTURE.md)
- [`DATABASE_SCHEMA.md`](file:///c:/Users/HP/OneDrive/Documents/internships/New%20folder/aipath/docs/DATABASE_SCHEMA.md)
- [`API_DOCUMENTATION.md`](file:///c:/Users/HP/OneDrive/Documents/internships/New%20folder/aipath/docs/API_DOCUMENTATION.md)
- [`INSTALLATION_GUIDE.md`](file:///c:/Users/HP/OneDrive/Documents/internships/New%20folder/aipath/docs/INSTALLATION_GUIDE.md)
- [`USER_GUIDE.md`](file:///c:/Users/HP/OneDrive/Documents/internships/New%20folder/aipath/docs/USER_GUIDE.md)
- [`SECURITY.md`](file:///c:/Users/HP/OneDrive/Documents/internships/New%20folder/aipath/docs/SECURITY.md)
- [`TESTING_REPORT.md`](file:///c:/Users/HP/OneDrive/Documents/internships/New%20folder/aipath/docs/TESTING_REPORT.md)
- [`RESEARCH_METHODOLOGY.md`](file:///c:/Users/HP/OneDrive/Documents/internships/New%20folder/aipath/docs/RESEARCH_METHODOLOGY.md)
- [`DEVELOPMENT_PROGRESS.md`](file:///c:/Users/HP/OneDrive/Documents/internships/New%20folder/aipath/docs/DEVELOPMENT_PROGRESS.md)
