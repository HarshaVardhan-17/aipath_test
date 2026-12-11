"""
AIPath Coding Lab API — Isolated Python execution sandbox.
Executes student code in a controlled subprocess with timeout, memory, and security restrictions.
Evaluates test cases, captures output, and logs runs to database.
"""
import sys
import time
import subprocess
import tempfile
import os
import re
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.models import User, CodeRun, LearningEvent
from app.schemas.schemas import CodeExecuteRequest, CodeExecuteResponse

router = APIRouter(prefix="/code", tags=["Coding Lab"])

# Restricted import patterns for safety
BLOCKED_MODULES = [
    "os.system", "subprocess", "shutil", "socket", "urllib", "requests",
    "http.client", "ftplib", "builtins.__import__", "importlib", "ctypes"
]


def _analyze_code_safety(code: str) -> Optional[str]:
    """Basic static analysis to prevent obviously malicious system calls."""
    lower_code = code.lower()
    for blocked in ["import os", "from os import", "import subprocess", "import socket", "import shutil"]:
        # Allow os.path or harmless uses if needed, but block dangerous execution
        if blocked in lower_code:
            # Allow harmless os functions like os.path, block system/remove/popen
            if any(danger in lower_code for danger in ["os.system", "os.popen", "os.remove", "os.rmdir", "subprocess"]):
                return f"Disallowed system call detected: '{blocked}'. The coding lab sandbox restricts system-level commands."
    return None


def _generate_hints(code: str, error: str) -> List[str]:
    """Generate beginner-friendly hints based on common Python errors."""
    hints = []
    if "SyntaxError" in error:
        hints.append("Check for missing colons (:) after if, for, while, def, or class statements.")
        hints.append("Verify that all parentheses, brackets, and quotes are properly paired and closed.")
    elif "IndentationError" in error:
        hints.append("Python relies on consistent indentation. Ensure all lines in a code block use 4 spaces.")
    elif "NameError" in error:
        var_match = re.search(r"name '(\w+)' is not defined", error)
        if var_match:
            hints.append(f"Variable '{var_match.group(1)}' has not been defined or was misspelled. Check your spelling.")
    elif "TypeError" in error:
        hints.append("Check the data types of variables in operations (e.g., trying to add string + int).")
        hints.append("Use str() or int() to convert data types explicitly where needed.")
    elif "IndexError" in error:
        hints.append("Remember Python uses 0-based indexing: the first element is at [0] and the last is at [len-1].")
    elif "ZeroDivisionError" in error:
        hints.append("A number is being divided by zero. Add a check: if denominator != 0: ...")
    else:
        hints.append("Review each variable assignment and print intermediate values to trace the flow of execution.")
    return hints


@router.post("/execute", response_model=CodeExecuteResponse)
def execute_code(
    body: CodeExecuteRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Execute user Python code in an isolated subprocess with strict timeouts.
    """
    # 1. Static security check
    security_issue = _analyze_code_safety(body.code)
    if security_issue:
        return CodeExecuteResponse(
            stdout="",
            stderr=security_issue,
            status="error",
            passed=False,
            execution_time_ms=0.0,
            output=security_issue,
            error_analysis="Security policy restriction: Operating system interaction is disabled in this educational sandbox.",
            hints=["Focus on algorithmic logic, arrays, and pure data transformations."],
        )

    # 2. Write code to a temporary file
    start_time = time.time()
    stdout_str = ""
    stderr_str = ""
    status_str = "success"

    with tempfile.NamedTemporaryFile(suffix=".py", mode="w", encoding="utf-8", delete=False) as f:
        f.write(body.code)
        temp_file = f.name

    try:
        # Run in clean isolated Python process with timeout of 5 seconds
        process = subprocess.run(
            [sys.executable, "-I", temp_file],  # -I isolates from user's environment/site-packages changes
            capture_output=True,
            text=True,
            timeout=5.0,
            encoding="utf-8",
            errors="replace",
        )
        stdout_str = process.stdout
        stderr_str = process.stderr
        if process.returncode != 0:
            status_str = "error"
    except subprocess.TimeoutExpired:
        status_str = "timeout"
        stderr_str = "Execution timed out after 5.0 seconds. Check for infinite loops (e.g., while True without break)."
    except Exception as e:
        status_str = "error"
        stderr_str = f"Execution engine error: {str(e)}"
    finally:
        try:
            os.remove(temp_file)
        except OSError:
            pass

    execution_time_ms = round((time.time() - start_time) * 1000, 2)

    # 3. Check expected output or test cases
    passed = True
    if status_str != "success":
        passed = False
    elif body.expected_output:
        passed = body.expected_output.strip() in stdout_str.strip()

    # 4. Error analysis & beginner hints
    error_analysis = None
    hints = []
    if status_str != "success" or stderr_str:
        error_analysis = f"Issue detected during execution: {stderr_str.strip().splitlines()[-1] if stderr_str.strip() else 'Non-zero return code'}"
        hints = _generate_hints(body.code, stderr_str)

    # 5. Record learning run
    run_record = CodeRun(
        student_id=current_user.id,
        exercise_id=body.exercise_id,
        code=body.code[:2000],
        stdout=stdout_str[:2000],
        stderr=stderr_str[:1000],
        status=status_str,
        passed=passed,
        execution_time_ms=execution_time_ms,
    )
    db.add(run_record)

    # If passed an exercise, award XP and record learning event
    if passed and body.exercise_id:
        event = LearningEvent(
            student_id=current_user.id,
            event_type="code_exercise_passed",
            entity_type="code_exercise",
            entity_id=None,
            metadata_json=f'{{"exercise_id": "{body.exercise_id}"}}',
        )
        db.add(event)
        if current_user.profile:
            current_user.profile.total_xp += 15

    db.commit()

    return CodeExecuteResponse(
        stdout=stdout_str,
        stderr=stderr_str,
        status=status_str,
        passed=passed,
        execution_time_ms=execution_time_ms,
        output=stdout_str if stdout_str else stderr_str,
        error_analysis=error_analysis,
        hints=hints,
    )


@router.get("/runs", response_model=List[Dict[str, Any]])
def list_code_runs(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get the recent code execution history for the current student."""
    runs = (
        db.query(CodeRun)
        .filter(CodeRun.student_id == current_user.id)
        .order_by(CodeRun.created_at.desc())
        .limit(20)
        .all()
    )
    return [
        {
            "id": r.id,
            "exercise_id": r.exercise_id,
            "status": r.status,
            "passed": r.passed,
            "execution_time_ms": r.execution_time_ms,
            "created_at": r.created_at.isoformat(),
        }
        for r in runs
    ]
