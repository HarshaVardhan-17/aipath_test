"""
AIPath Comprehensive Automated Test Suite.
Validates all 10 core modules using Python's built-in unittest framework:
1. Authentication & Student Profile (Registration, Login, Bcrypt verification)
2. Curriculum & Learning Path (12 sequential courses, modules, lessons, completion & XP)
3. Diagnostic & Assessment Evaluation Engine (Diagnostic questions, submission, scoring)
4. Multimodal Experiment Studio Engine (No-Code Scikit-Learn training, metrics calculation)
5. Isolated Python Coding Sandbox (Subprocess execution, safety analysis, timing)
6. RAG Document Ingestion & Vector Retrieval (Document chunking & TF-IDF similarity search)
7. Conversational AI Tutor (Socratic explain mode, context-aware pedagogical guidance)
8. Evidence-Based Adaptive Recommendation Engine (Rule-based mastery and course sequence)
9. Capstone Project Workspaces (Guided templates, project creation, status tracking)
10. Academic Research Telemetry & Anonymized Export (Privacy-preserving SHA-256 exports)
"""
import unittest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.database import Base
from app.services.seed import seed_curriculum
from app.models import User, StudentProfile, Course, Lesson, Experiment, Project, Document, DocumentChunk
from app.schemas.schemas import UserRegisterRequest, UserLoginRequest
from app.api import (
    auth, learning, assessments, experiments, coding,
    documents, tutor, projects, dashboard, research
)
from app.services import adaptive

# In-memory SQLite with StaticPool for fast, isolated, deterministic testing
TEST_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class TestAIPathPlatform(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        Base.metadata.create_all(bind=engine)
        cls.db = TestingSessionLocal()
        seed_curriculum(cls.db)

    @classmethod
    def tearDownClass(cls):
        cls.db.close()
        Base.metadata.drop_all(bind=engine)

    def test_01_student_registration_and_login(self):
        """Test student registration, bcrypt hashing, JWT issuance, and login."""
        payload = UserRegisterRequest(
            email="student_test@aipath.edu",
            password="SecurePassword123!",
            full_name="Ada Lovelace",
            learning_goal="Master deep learning and AI agents",
            prior_experience="none",
        )
        reg_res = auth.register(payload, db=self.db)
        self.assertIsNotNone(reg_res.access_token)
        self.assertEqual(reg_res.user.full_name, "Ada Lovelace")

        login_res = auth.login(UserLoginRequest(
            email="student_test@aipath.edu",
            password="SecurePassword123!"
        ), db=self.db)
        self.assertIsNotNone(login_res.access_token)
        self.assertTrue(len(login_res.access_token) > 20)

    def test_02_curriculum_roadmap_and_lessons(self):
        """Test curriculum roadmap contains 12+ courses and lesson completion awards XP."""
        user = self.db.query(User).filter(User.email == "student_test@aipath.edu").first()
        roadmap = learning.get_roadmap(db=self.db, current_user=user)
        self.assertGreaterEqual(len(roadmap), 12)

        slugs = [c.slug for c in roadmap]
        self.assertIn("ai-foundations", slugs)
        self.assertIn("machine-learning", slugs)
        self.assertIn("computer-vision", slugs)
        self.assertIn("large-language-models", slugs)
        self.assertIn("capstone-projects", slugs)

        # Complete first lesson
        first_course = roadmap[0]
        enroll_res = learning.enroll_in_course(first_course.id, db=self.db, current_user=user)
        self.assertEqual(enroll_res.course_id, first_course.id)

        first_lesson = self.db.query(Lesson).first()
        comp_res = learning.complete_lesson(first_lesson.id, db=self.db, current_user=user)
        self.assertGreater(comp_res["xp_earned"], 0)

    def test_03_diagnostic_and_assessment_evaluation(self):
        """Test diagnostic evaluation and score calculation."""
        user = self.db.query(User).filter(User.email == "student_test@aipath.edu").first()
        diag = assessments.get_diagnostic_assessment(current_user=user, db=self.db)
        self.assertEqual(len(diag["questions"]), 5)

        answers = {
            "0": "Supervised learning requires labelled training data; unsupervised learning finds patterns in unlabelled data.",
            "1": "The derivative represents the instantaneous rate of change and guides gradient descent parameter updates.",
            "2": "A 2D array (matrix) where pixel brightness/color is stored as numbers.",
            "3": "Without non-linear activations, stacking multiple linear layers is mathematically equivalent to a single linear layer.",
            "4": "To store document chunk embeddings and retrieve semantically relevant context for user queries.",
        }
        result = assessments.submit_diagnostic_assessment({"answers": answers}, current_user=user, db=self.db)
        self.assertGreaterEqual(result["percentage"], 50.0)

    def test_04_experiment_studio_ml_engine(self):
        """Test visual experiment creation and scikit-learn model evaluation."""
        user = self.db.query(User).filter(User.email == "student_test@aipath.edu").first()
        exp_create = experiments.ExperimentCreate(
            name="Iris Decision Tree Classification",
            experiment_type="classification",
            mode="no_code",
            config={"dataset": "iris", "algorithm": "decision_tree", "parameters": {"max_depth": 3}}
        )
        created = experiments.create_experiment(exp_create, current_user=user, db=self.db)
        self.assertEqual(created["name"], "Iris Decision Tree Classification")

        run_body = experiments.RunRequest(parameters={"max_depth": 3})
        run_res = experiments.run_experiment(created["id"], run_body, current_user=user, db=self.db)
        self.assertEqual(run_res["status"], "completed")
        self.assertGreaterEqual(run_res["result"]["accuracy"], 0.8)

    def test_05_isolated_coding_sandbox(self):
        """Test isolated subprocess code execution and security policy filter."""
        user = self.db.query(User).filter(User.email == "student_test@aipath.edu").first()
        code_req = coding.CodeExecuteRequest(
            code="""
def fib(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a

print(f"fib(7)={fib(7)}")
""",
            test_cases=[{"input": "7", "expected_output": "fib(7)=13"}]
        )
        res = coding.execute_code(code_req, current_user=user, db=self.db)
        self.assertEqual(res.status, "success")
        self.assertIn("fib(7)=13", res.stdout)
        self.assertTrue(res.passed)

        # Test blocked malicious import
        unsafe_req = coding.CodeExecuteRequest(code="import os\nos.system('dir')")
        unsafe_res = coding.execute_code(unsafe_req, current_user=user, db=self.db)
        self.assertEqual(unsafe_res.status, "error")
        self.assertIn("Disallowed system call detected", unsafe_res.stderr)

    def test_06_rag_document_indexing_and_search(self):
        """Test RAG document ingestion and TF-IDF similarity search."""
        user = self.db.query(User).filter(User.email == "student_test@aipath.edu").first()
        doc = Document(
            owner_id=user.id,
            filename="notes_transformers.txt",
            original_name="notes_transformers.txt",
            file_path="uploads/notes_transformers.txt",
            file_size_bytes=256,
            mime_type="text/plain",
            status="ready",
            chunk_count=1,
        )
        self.db.add(doc)
        self.db.flush()

        import json
        vec = documents._compute_vector("Transformers use multi-head self-attention mechanisms to relate words across sequences.")
        chunk = DocumentChunk(
            document_id=doc.id,
            chunk_index=0,
            content="Transformers use multi-head self-attention mechanisms to relate words across sequences.",
            embedding_json=json.dumps(vec),
            metadata_json="{}"
        )
        self.db.add(chunk)
        self.db.commit()

        # Query documents
        query_req = documents.DocumentQueryRequest(question="How does self-attention work in transformers?")
        search_res = documents.query_documents(query_req, current_user=user, db=self.db)
        self.assertIsNotNone(search_res.answer)
        self.assertTrue(len(search_res.sources) > 0 or "Transformers" in search_res.answer)

    def test_07_conversational_ai_tutor_modes(self):
        """Test AI Tutor pedagogical response in Socratic explain mode."""
        user = self.db.query(User).filter(User.email == "student_test@aipath.edu").first()
        tutor_req = tutor.ChatRequest(
            message="Explain gradient descent using a hiking analogy.",
            mode="explain"
        )
        tutor_res = tutor.chat(tutor_req, current_user=user, db=self.db)
        self.assertEqual(tutor_res.mode, "explain")
        self.assertGreater(len(tutor_res.response), 50)

    def test_08_evidence_based_adaptive_recommendations(self):
        """Test adaptive engine suggests learning activities based on user profile and attempts."""
        user = self.db.query(User).filter(User.email == "student_test@aipath.edu").first()
        recs = adaptive.generate_recommendations(user, db=self.db)
        self.assertIsInstance(recs, list)

    def test_09_capstone_project_workspaces(self):
        """Test guided capstone project templates and workspace management."""
        user = self.db.query(User).filter(User.email == "student_test@aipath.edu").first()
        templates = projects.get_project_templates()
        self.assertEqual(len(templates), 6)
        self.assertIn("image_classifier", templates)
        self.assertIn("rag_assistant", templates)
        self.assertIn("ai_agent", templates)

        proj_create = projects.ProjectCreate(
            title="Customer Sentiment Classifier",
            project_type="nlp_sentiment",
            description="Fine-tuned text classifier for student feedback",
            code="print('Sentiment pipeline loaded')"
        )
        proj = projects.create_project(proj_create, current_user=user, db=self.db)
        self.assertEqual(proj["status"], "in_progress")
        self.assertEqual(proj["project_type"], "nlp_sentiment")

    def test_10_academic_research_telemetry_and_export(self):
        """Test educational research telemetry summary and anonymized export."""
        user = self.db.query(User).filter(User.email == "student_test@aipath.edu").first()
        summary = research.get_research_summary(current_user=user, db=self.db)
        self.assertGreaterEqual(summary["sample_size_students"], 1)
        self.assertIn("metrics", summary)

        export_data = research.export_anonymized_research_data(current_user=user, db=self.db)
        self.assertGreaterEqual(len(export_data), 1)
        first_row = export_data[0]
        self.assertNotIn("Ada Lovelace", str(first_row))
        self.assertNotIn("student_test@aipath.edu", str(first_row))
        self.assertTrue(len(first_row.student_id_hash) > 0)


if __name__ == "__main__":
    unittest.main()
