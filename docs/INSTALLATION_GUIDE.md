# AIPath — Installation and Deployment Guide

This guide outlines prerequisites, environment configuration, database setup, and running the **AIPath** platform locally or in containerized environments.

---

## 1. System Requirements

- **Operating System:** Windows 10/11, macOS 12+, or Ubuntu 20.04+
- **Python:** Python 3.10 – 3.14
- **Node.js:** Node.js 18+ and npm / pnpm
- **Disk Space:** Minimum 2 GB free disk space
- **Memory (RAM):** 4 GB minimum (8 GB recommended for training experiments)

---

## 2. Repository Layout

```
aipath/
├── backend/                  # FastAPI Application
│   ├── app/
│   │   ├── api/              # API Route Handlers
│   │   ├── core/             # Database, Config, Security (Bcrypt, JWT)
│   │   ├── models/           # SQLAlchemy Data Models
│   │   ├── schemas/          # Pydantic Schemas
│   │   └── services/         # Curriculum Seed, Adaptive Engine, Subprocess Sandbox
│   ├── tests/                # Automated Unittest Suite
│   ├── main.py               # Application Entry Point
│   ├── requirements.txt      # Python Dependencies
│   └── .env.example          # Environment Variables Template
├── frontend/                 # React 19 + TypeScript + Vite + Tailwind CSS
│   ├── src/
│   │   ├── components/       # UI Components, Navigation, Atelier Design
│   │   ├── pages/            # Dashboard, LearningPath, Tutor, Experiments, CodingLab, Projects
│   │   ├── lib/              # API Client (Axios)
│   │   └── store/            # State Management (Zustand)
│   ├── package.json
│   └── vite.config.ts
├── docs/                     # Full Technical Architecture & Research Specifications
└── README.md
```

---

## 3. Backend Setup

### Step 3.1: Create Virtual Environment
Open PowerShell or your preferred terminal in the project root:
```bash
cd backend
python -m venv venv
```
Activate the virtual environment:
- **Windows (PowerShell):**
  ```powershell
  .\venv\Scripts\Activate.ps1
  ```
- **Linux/macOS:**
  ```bash
  source venv/bin/activate
  ```

### Step 3.2: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 3.3: Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Key settings in `.env`:
```env
# Application Settings
APP_NAME=AIPath
APP_VERSION=1.0.0
DEBUG=True
ENVIRONMENT=development

# Security
SECRET_KEY=generate_a_long_random_secret_key_here_for_jwt_signing
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
BCRYPT_ROUNDS=6

# Database
# Default: Zero-configuration local SQLite
DATABASE_URL=sqlite:///./aipath.db
# For PostgreSQL with pgvector (Optional production):
# DATABASE_URL=postgresql://postgres:password@localhost:5432/aipath

# Gemini AI (Optional — system runs with built-in pedagogical fallbacks if omitted)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-1.5-flash

# Storage
UPLOAD_DIR=./uploads
MAX_UPLOAD_SIZE_MB=10
```

### Step 3.4: Seed Curriculum and Start Server
```bash
uvicorn main:app --reload --port 8000
```
Upon startup, AIPath automatically creates database tables and seeds all 12 core curriculum courses.
Test the server health:
```bash
curl http://localhost:8000/health
# Returns: {"status": "ok", "app": "AIPath", "version": "1.0.0"}
```

---

## 4. Frontend Setup

### Step 4.1: Install Dependencies
Open a second terminal window:
```bash
cd frontend
npm install
```

### Step 4.2: Start Vite Development Server
```bash
npm run dev
```
The application will launch at `http://localhost:5173`.

### Step 4.3: Build for Production
To generate optimized production assets:
```bash
npm run build
```
The compiled files are generated in `frontend/dist/`.

---

## 5. Running Automated Tests

Run the comprehensive 10-module unittest suite:
```bash
cd backend
python -m unittest tests.test_aipath -v
```
All 10 test suites validate in memory within ~10 seconds.
