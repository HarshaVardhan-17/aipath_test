"""
AIPath FastAPI Backend — Main Application Entry Point
"""
import logging
import os
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.core.database import engine, Base, SessionLocal
from app.api import auth, learning, dashboard, users, experiments, tutor, projects, coding, documents, assessments, research

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown lifecycle."""
    logger.info(f"Starting AIPath {settings.APP_VERSION} in {settings.ENVIRONMENT} mode")

    # Create all tables
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables verified/created")

    # Seed sample curriculum if needed
    db = SessionLocal()
    try:
        from app.services.seed import seed_curriculum
        seed_curriculum(db)
    except Exception as e:
        logger.error(f"Seed error: {e}")
    finally:
        db.close()

    # Create uploads directory
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

    yield

    logger.info("AIPath shutting down")


app = FastAPI(
    title="AIPath API",
    description="Adaptive AI Learning Platform — Backend API",
    version=settings.APP_VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# CORS — allow React frontend from local and ngrok tunnels
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_origin_regex=r"^https?://.*$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register route modules
app.include_router(auth.router)
app.include_router(learning.router)
app.include_router(dashboard.router)
app.include_router(users.router)
app.include_router(experiments.router)
app.include_router(tutor.router)
app.include_router(projects.router)
app.include_router(coding.router)
app.include_router(documents.router)
app.include_router(assessments.router)
app.include_router(research.router)


@app.get("/health")
def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
    }


@app.get("/")
def root():
    index_file = FRONTEND_DIST / "index.html"
    if index_file.is_file():
        return FileResponse(index_file)
    return {"message": f"Welcome to {settings.APP_NAME} API. Visit /docs for documentation."}


FRONTEND_DIST = Path(__file__).resolve().parent.parent / "frontend" / "dist"
API_RESERVED_PREFIXES = ("/docs", "/redoc", "/openapi.json", "/health", "/assets")


def _safe_dist_file(rel_path: str) -> Path | None:
    """Return a resolved file inside FRONTEND_DIST, preventing directory traversal."""
    if not rel_path:
        return None
    dist_root = FRONTEND_DIST.resolve()
    candidate = (dist_root / rel_path.lstrip("/")).resolve()
    if candidate.is_relative_to(dist_root) and candidate.is_file():
        return candidate
    return None


@app.middleware("http")
async def spa_navigation_fallback(request: Request, call_next):
    """Serve React SPA index.html for browser HTML navigations on shared API/SPA routes."""
    index_file = FRONTEND_DIST / "index.html"
    if (
        request.method == "GET"
        and index_file.is_file()
        and "text/html" in request.headers.get("accept", "")
        and not request.url.path.startswith(API_RESERVED_PREFIXES)
    ):
        static_file = _safe_dist_file(request.url.path)
        return FileResponse(static_file or index_file)
    return await call_next(request)


if (FRONTEND_DIST / "assets").is_dir():
    app.mount("/assets", StaticFiles(directory=str(FRONTEND_DIST / "assets")), name="frontend-assets")


@app.get("/{full_path:path}")
def spa_catch_all(full_path: str):
    """Serve static root files (e.g. favicon) or index.html for unknown client routes."""
    static_file = _safe_dist_file(full_path)
    if static_file is not None:
        return FileResponse(static_file)
    index_file = FRONTEND_DIST / "index.html"
    if index_file.is_file():
        return FileResponse(index_file)
    return {"detail": "Not Found"}
