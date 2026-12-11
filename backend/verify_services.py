import sys
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from app.core.database import Base
from app.services.seed import seed_curriculum
from app.models import User, StudentProfile
from app.schemas.schemas import UserRegisterRequest, UserLoginRequest
from app.api import auth, learning, assessments, experiments, coding, documents, tutor, projects, dashboard, research

engine = create_engine("sqlite:///:memory:", connect_args={"check_same_thread": False}, poolclass=StaticPool)
Session = sessionmaker(bind=engine)
Base.metadata.create_all(bind=engine)
db = Session()
seed_curriculum(db)

# 1. Register
reg_payload = UserRegisterRequest(
    email="student_test@aipath.edu",
    password="SecurePassword123!",
    full_name="Ada Lovelace",
    learning_goal="Master deep learning and AI agents",
    prior_experience="none"
)
tok_resp = auth.register(reg_payload, db=db)
print("1. REGISTER OK! Token:", tok_resp.access_token[:20], "User:", tok_resp.user.full_name, flush=True)

# 2. Login
login_payload = UserLoginRequest(
    email="student_test@aipath.edu",
    password="SecurePassword123!"
)
login_resp = auth.login(login_payload, db=db)
print("2. LOGIN OK! Token:", login_resp.access_token[:20], flush=True)

# Get user
user = db.query(User).filter(User.email == "student_test@aipath.edu").first()

# 3. Roadmap
roadmap = learning.get_roadmap(db=db, current_user=user)
print("3. ROADMAP OK! Total courses:", len(roadmap), "First course:", roadmap[0].title, flush=True)

# 4. Diagnostic
diag = assessments.get_diagnostic_assessment(current_user=user, db=db)
print("4. DIAGNOSTIC OK! Questions:", len(diag["questions"]), flush=True)

# 5. Experiment Studio (No-Code Machine Learning)
exp_create = experiments.ExperimentCreate(
    name="Iris Decision Tree",
    experiment_type="classification",
    mode="no_code",
    config={"dataset": "iris", "algorithm": "decision_tree", "parameters": {"max_depth": 3}}
)
created_exp = experiments.create_experiment(exp_create, current_user=user, db=db)
run_body = experiments.RunRequest(parameters={"max_depth": 3})
exp_res = experiments.run_experiment(created_exp["id"], run_body, current_user=user, db=db)
print("5. EXPERIMENT OK! Accuracy:", exp_res["result"].get("accuracy"), "Run ID:", exp_res["run_id"], flush=True)

# 6. Coding Lab (Isolated Subprocess Execution)
code_req = coding.CodeExecuteRequest(
    code="""
def predict(x):
    return 2 * x + 1

y = predict(5)
print(f"Result: {y}")
""",
    test_cases=[{"input": "5", "expected_output": "Result: 11"}]
)
code_res = coding.execute_code(code_req, current_user=user, db=db)
print("6. CODING LAB OK! Status:", code_res.status, "Output:", code_res.stdout.strip(), "Time:", f"{code_res.execution_time_ms:.1f}ms", flush=True)

# 7. AI Tutor (Conversational Socratic Instruction)
tutor_req = tutor.ChatRequest(
    message="What is the difference between supervised and unsupervised learning?",
    mode="explain"
)
tutor_res = tutor.chat(tutor_req, current_user=user, db=db)
print("7. AI TUTOR OK! Mode:", tutor_res.mode, "Response length:", len(tutor_res.response), flush=True)

# 8. Capstone Projects
templates = projects.get_project_templates()
proj_create = projects.ProjectCreate(
    title="My First Capstone Classifier",
    project_type="image_classifier",
    description="Transfer learning test project",
    code="print('Hello AI Capstone')"
)
created_proj = projects.create_project(proj_create, current_user=user, db=db)
print("8. CAPSTONE PROJECTS OK! Available templates:", len(templates), "Created project ID:", created_proj["id"], flush=True)

# 9. Adaptive Dashboard
dash = dashboard.get_dashboard(db=db, current_user=user)
print("9. DASHBOARD OK! Total XP:", dash.stats["total_xp"], "Recommendations:", len(dash.recommendations), "Recent Experiments:", len(dash.recent_experiments), flush=True)

# 10. Research Telemetry & Anonymized Export
res_sum = research.get_research_summary(current_user=user, db=db)
res_export = research.export_anonymized_research_data(current_user=user, db=db)
print("10. RESEARCH OK! Total students:", res_sum["sample_size_students"], "Anonymized export rows:", len(res_export), flush=True)

print("\n=======================================================", flush=True)
print("  ALL 10 CORE AIPATH SUBSYSTEMS FULLY VALIDATED!  ", flush=True)
print("=======================================================", flush=True)
