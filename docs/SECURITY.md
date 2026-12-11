# AIPath — Security Architecture & Threat Model

AIPath implements defense-in-depth principles across authentication, session management, user-supplied document processing, and code execution.

---

## 1. Authentication & Session Security

- **Direct Bcrypt Password Hashing:** User passwords are encrypted using `bcrypt.hashpw` with per-user salt generation. Plaintext strings are automatically truncated to 72 bytes in compliance with the bcrypt specification.
- **Signed JSON Web Tokens (JWT):** Authentication sessions are stateless and authenticated through HMAC-SHA256 tokens (`HS256`).
- **No Secret Leakage:** The `SECRET_KEY` and API keys (such as `GEMINI_API_KEY`) are stored strictly in environment variables and never exposed to the client application.
- **Role-Based Authorization:** Endpoints differentiate between `student`, `instructor`, and `admin` roles, restricting data access to authorized owners.

---

## 2. Isolated Python Execution Sandbox

Student code execution is a high-risk vector in educational software. AIPath implements a 3-layer protection model:

1. **Static Pre-Execution Analysis:**
   - Blocks dangerous standard library calls and imports: `os.system`, `os.popen`, `os.remove`, `os.rmdir`, `subprocess`, `shutil`, `socket`, `urllib`, `requests`, `ctypes`, and `importlib`.
   - Prevents file system tampering, network socket opening, or process spawning.
2. **Subprocess Isolation (`-I` flag):**
   - Student code executes in a separate Python process using `subprocess.run([sys.executable, "-I", temp_file])`.
   - The `-I` flag enforces isolated mode, ignoring Python environment variables, user site-packages, and script directory paths.
3. **Hard Execution Timeouts:**
   - A strict 5.0-second timeout halts infinite loops or compute exhaustion (`subprocess.TimeoutExpired`).
4. **Immediate Cleanup:**
   - Temporary execution files are deleted in a `finally` block immediately after completion.

---

## 3. RAG Document Ingestion & Storage Security

- **Strict File Type Whitelist:** Only `.pdf`, `.txt`, `.md`, and `.csv` files are accepted. Executables, scripts, and archives are rejected with `400 Bad Request`.
- **File Size Enforcements:** Hard limit of 10 MB per file prevents denial-of-service via resource exhaustion.
- **Owner Scoping:** All document uploads and vector queries are strictly partitioned by `owner_id`. A student cannot access, query, or delete another student's documents.
- **Safe Text Extraction:** Text parsing uses `PyPDF2` in binary mode with error handling, preventing buffer overflow or shell escape exploits.

---

## 4. Database Security & Injection Prevention

- **SQLAlchemy ORM Parameterization:** All SQL queries are constructed using SQLAlchemy ORM statements with parameterized inputs. Raw string concatenation is prohibited, eliminating SQL injection risks.
- **SQLite Single-Connection Thread Safety:** Thread concurrency in SQLite is managed via `check_same_thread=False` and connection pool isolation.

---

## 5. Research Data Privacy & Anonymization

The academic research layer is designed to comply with institutional ethical research standards (IRB / FERPA):
- **PII Scrubbing:** Full names, email addresses, and IP logs are completely removed from exported datasets.
- **Cryptographic Identifier Salt Hashing:** Student IDs are replaced with salted SHA-256 hashes:
  ```python
  salt = "aipath_academic_salt_2026"
  hashed_id = hashlib.sha256(f"{salt}_{user_id}".encode()).hexdigest()[:16]
  ```
- **Aggregation Thresholds:** Telemetry queries aggregate student cohorts to prevent re-identification through unique behavioral traces.
