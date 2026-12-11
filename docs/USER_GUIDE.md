# AIPath — Student User Guide & Walkthrough

Welcome to **AIPath** (*"Learn AI. Experiment with AI. Build AI."*), an adaptive educational platform designed to take you from a complete beginner with no programming background to building state-of-the-art AI applications.

---

## 1. Getting Started & Onboarding

### Step 1: Account Creation
1. Navigate to `http://localhost:5173`.
2. Click **Register** on the top navigation bar.
3. Enter your full name, email, secure password (minimum 8 characters, at least one letter and digit), learning goals, and prior programming experience level.
4. Click **Create Account**. You will be logged in automatically.

### Step 2: The Initial Knowledge Diagnostic
- Upon first login, a **Baseline Knowledge Assessment** banner appears on your Dashboard.
- Take the 5-question multiple choice diagnostic. It surveys your intuitive grasp of:
  1. Supervised vs. Unsupervised Learning
  2. Derivatives and Rate of Change
  3. Digital Images as Numeric Matrices
  4. Non-Linear Activation Functions (ReLU)
  5. Vector Retrieval in RAG systems
- Click **Submit Diagnostic**. AIPath immediately updates your skill mastery profile and recommends tailored starting courses.

---

## 2. Navigating The Learning Atelier

The user interface follows *The Learning Atelier* aesthetic: warm parchment backgrounds (`#F3EFE5`), deep ink text (`#172A2A`), forest green accents (`#28594C`), and terracotta/burnt orange action highlights (`#E87545`).

### A. Student Dashboard
- **Welcome & Profile Header:** Displays your name, current streak, and real accumulated XP.
- **Continue Learning:** Visual progress bars for your enrolled courses.
- **Recent Experiments:** Clickable history of model runs and evaluated metrics.
- **Recommended Next Steps:** Rule-based adaptive suggestions driven by your quiz scores and coding lab milestones.
- **Research Telemetry:** Export your anonymized learning trajectory for educational science.

### B. Structured Learning Path
- 12 sequential courses covering foundations to autonomous agents:
  1. AI Foundations
  2. Mathematics for AI
  3. Python Programming for AI
  4. Machine Learning
  5. Deep Learning
  6. Computer Vision
  7. Natural Language Processing
  8. Generative AI
  9. Large Language Models
  10. Retrieval-Augmented Generation (RAG)
  11. AI Agents
  12. AI Deployment & Production
- Click on any course to open its modular breakdown, read theoretical field notes, explore visual diagrams, and click **Mark Lesson as Completed** (+15 XP).

### C. Explore AI (Discovery Map)
- Free exploration map without strict prerequisites.
- Filter by topic domain (Machine Learning, Vision, NLP, Agents).
- Launch experiments directly from concept cards or bookmark them for later.

### D. Conversational AI Tutor
- Six Socratic teaching modes:
  - **Explain:** Beginner-friendly analogies and concept walkthroughs.
  - **Teach:** Structured 5-step master mini-lessons with check questions.
  - **Practice:** Interactive quizzes and practice coding challenges.
  - **Review:** Mistake analysis and root-cause remediation.
  - **Experiment Assistant:** Detailed interpretation of your empirical experiment results.
  - **Coding Assistant:** Debugging syntax errors, exception explanation, and hint guidance.
- **Voice Interactions:**
  - Click the **Microphone** icon to dictate your question using speech-to-text.
  - Click the **Speaker** icon on any tutor reply to listen to the explanation read aloud via speech synthesis.
- **Grounding Notes (RAG):** Upload syllabus PDFs or personal lecture notes in the right sidebar. The tutor references your specific notes with clickable citations.

### E. Experiment Studio (Core Hands-On Engine)
Experience hands-on model training without writing boilerplate:
- **No-Code Mode:**
  1. Select an experiment domain (Classification, Regression, Clustering).
  2. Choose a dataset (Iris, Wine, Breast Cancer, California Housing).
  3. Pick an algorithm (Decision Tree, Random Forest, KNN, SVM, Logistic Regression).
  4. Adjust visual sliders (e.g., `max_depth`, `n_estimators`, `C`).
  5. Click **Train & Run Experiment**.
  6. Inspect real computed metrics: Accuracy, Precision, Recall, F1 score, Confusion Matrix, and training duration.
  7. Click **Ask AI Tutor to Explain** to understand what the numbers mean for this dataset.
- **Coding Mode:**
  1. Toggle to **Coding Mode** to view the underlying Python code.
  2. Modify hyperparameters directly in code and execute.

### F. Coding Lab
- Guided programming exercises with an embedded code editor.
- Click **Run Code** to execute in an isolated subprocess sandbox.
- Automated unit test verification: displays status badge, elapsed milliseconds, stdout, and error hints.

### G. Capstone Projects
- Six end-to-end guided portfolio projects:
  - Image Classifier with Transfer Learning
  - Customer Sentiment Analysis
  - Tabular Prediction Pipeline
  - Personalized Course Recommender
  - Document RAG Knowledge Assistant
  - Autonomous ReAct AI Agent
- Track milestone checklists, write implementation code, run test predictions, and click **Submit Capstone Project** (+100 XP).
