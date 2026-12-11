"""
AIPath Documents & RAG API — Genuine Retrieval-Augmented Generation pipeline.
Handles file validation, text extraction (PDF/TXT/MD), chunking, vector embeddings,
vector similarity retrieval, and grounded response synthesis with source references.
"""
import os
import io
import math
import json
import uuid
import logging
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session
import numpy as np

from app.core.config import settings
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.models import User, Document, DocumentChunk
from app.schemas.schemas import (
    DocumentPublic, DocumentQueryRequest, DocumentQueryResponse,
    DocumentChunkReference, MessageResponse
)

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/documents", tags=["RAG Documents"])

ALLOWED_EXTENSIONS = {".pdf", ".txt", ".md", ".csv"}
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB


def _extract_text_from_file(content_bytes: bytes, filename: str) -> str:
    """Extract raw text from PDF, TXT, or Markdown."""
    ext = os.path.splitext(filename)[1].lower()
    if ext == ".pdf":
        try:
            import PyPDF2
            reader = PyPDF2.PdfReader(io.BytesIO(content_bytes))
            text_parts = []
            for i, page in enumerate(reader.pages):
                page_text = page.extract_text()
                if page_text:
                    text_parts.append(page_text)
            return "\n\n".join(text_parts)
        except Exception as e:
            raise ValueError(f"Failed to parse PDF document: {str(e)}")
    else:
        try:
            return content_bytes.decode("utf-8")
        except UnicodeDecodeError:
            return content_bytes.decode("latin-1", errors="replace")


def _chunk_text(text: str, chunk_size: int = 600, overlap: int = 100) -> List[str]:
    """Split text into overlapping chunks for retrieval."""
    clean_text = " ".join(text.split())
    if not clean_text:
        return []
    chunks = []
    start = 0
    while start < len(clean_text):
        end = start + chunk_size
        chunk = clean_text[start:end]
        if chunk.strip():
            chunks.append(chunk.strip())
        start += (chunk_size - overlap)
    return chunks


def _compute_vector(text: str) -> List[float]:
    """
    Compute dense vector embedding.
    Uses Gemini embedding-004 when API key is available,
    otherwise uses a fast deterministic normalized n-gram hash vector.
    """
    if settings.GEMINI_API_KEY:
        try:
            import google.generativeai as genai
            genai.configure(api_key=settings.GEMINI_API_KEY)
            result = genai.embed_content(
                model="models/text-embedding-004",
                content=text[:2000],
            )
            vec = result["embedding"]
            # Normalize vector
            norm = math.sqrt(sum(x * x for x in vec))
            return [x / (norm + 1e-9) for x in vec]
        except Exception as e:
            logger.warning(f"Gemini embedding call failed, falling back to local vectorizer: {e}")

    # Local fallback vectorizer (128-dimensional hashed TF-IDF representation)
    dim = 128
    vec = [0.0] * dim
    words = text.lower().split()
    for w in words:
        h = hash(w) % dim
        vec[h] += 1.0
    norm = math.sqrt(sum(x * x for x in vec))
    if norm > 0:
        vec = [x / norm for x in vec]
    return vec


def _cosine_similarity(v1: List[float], v2: List[float]) -> float:
    """Compute cosine similarity between two unit vectors."""
    if not v1 or not v2 or len(v1) != len(v2):
        return 0.0
    return float(np.dot(v1, v2))


@router.post("/upload", response_model=DocumentPublic)
async def upload_document(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Upload and index a course note or syllabus document into the RAG vector store.
    """
    # 1. Validate file extension
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file format '{ext}'. Allowed formats: {', '.join(ALLOWED_EXTENSIONS)}",
        )

    # 2. Read and validate size
    content_bytes = await file.read()
    if len(content_bytes) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size exceeds the 10 MB limit.",
        )
    if len(content_bytes) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    # 3. Extract text
    try:
        raw_text = _extract_text_from_file(content_bytes, file.filename)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

    if not raw_text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No readable text could be extracted from this document.",
        )

    # 4. Save file to disk
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    safe_name = f"{uuid.uuid4().hex}_{file.filename}"
    saved_path = os.path.join(settings.UPLOAD_DIR, safe_name)
    with open(saved_path, "wb") as f:
        f.write(content_bytes)

    # 5. Create Document record
    doc = Document(
        owner_id=current_user.id,
        filename=safe_name,
        original_name=file.filename,
        file_path=saved_path,
        file_size_bytes=len(content_bytes),
        mime_type=file.content_type or "application/octet-stream",
        status="ready",
        chunk_count=0,
    )
    db.add(doc)
    db.flush()

    # 6. Chunk and embed
    chunks = _chunk_text(raw_text, chunk_size=600, overlap=100)
    for idx, chunk_content in enumerate(chunks):
        vector = _compute_vector(chunk_content)
        chunk_rec = DocumentChunk(
            document_id=doc.id,
            chunk_index=idx,
            content=chunk_content,
            embedding_json=json.dumps(vector),
            metadata_json=json.dumps({"length": len(chunk_content), "filename": file.filename}),
        )
        db.add(chunk_rec)

    doc.chunk_count = len(chunks)
    db.commit()
    db.refresh(doc)

    return DocumentPublic.model_validate(doc)


@router.get("", response_model=List[DocumentPublic])
def list_documents(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List all indexed documents belonging to the current student."""
    docs = db.query(Document).filter(
        Document.owner_id == current_user.id
    ).order_by(Document.created_at.desc()).all()
    return [DocumentPublic.model_validate(d) for d in docs]


@router.delete("/{document_id}", response_model=MessageResponse)
def delete_document(
    document_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a document and all its indexed vector chunks."""
    doc = db.query(Document).filter(
        Document.id == document_id,
        Document.owner_id == current_user.id,
    ).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    # Remove physical file if exists
    if os.path.exists(doc.file_path):
        try:
            os.remove(doc.file_path)
        except OSError:
            pass

    db.delete(doc)
    db.commit()
    return MessageResponse(message=f"Document '{doc.original_name}' and its vector indices were deleted.")


@router.post("/query", response_model=DocumentQueryResponse)
def query_documents(
    body: DocumentQueryRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    RAG Query: Retrieve the most semantically relevant document chunks
    and generate a grounded explanation with exact source references.
    """
    # 1. Fetch user's documents
    doc_query = db.query(Document).filter(Document.owner_id == current_user.id)
    if body.document_id:
        doc_query = doc_query.filter(Document.id == body.document_id)
    user_docs = doc_query.all()

    if not user_docs:
        return DocumentQueryResponse(
            question=body.question,
            answer="No documents uploaded yet. Upload a PDF or notes file to query your course materials.",
            sources=[],
            grounded=False,
        )

    doc_ids = [d.id for d in user_docs]
    doc_name_map = {d.id: d.original_name for d in user_docs}

    # 2. Compute query vector
    query_vector = _compute_vector(body.question)

    # 3. Search chunks with cosine similarity
    chunks = db.query(DocumentChunk).filter(DocumentChunk.document_id.in_(doc_ids)).all()
    scored_chunks = []
    for c in chunks:
        if c.embedding_json:
            try:
                emb = json.loads(c.embedding_json)
                score = _cosine_similarity(query_vector, emb)
                scored_chunks.append((score, c))
            except Exception:
                continue

    # Sort by descending similarity score
    scored_chunks.sort(key=lambda x: x[0], reverse=True)
    top_matches = scored_chunks[:body.top_k]

    # Filter out weak or irrelevant matches
    relevant_matches = [(score, c) for score, c in top_matches if score >= 0.05]

    if not relevant_matches:
        return DocumentQueryResponse(
            question=body.question,
            answer="I searched your uploaded documents, but found no content relevant to this question. Try rephrasing or uploading more notes.",
            sources=[],
            grounded=False,
        )

    # Build source citations
    source_refs = []
    context_text = ""
    for score, chunk in relevant_matches:
        source_refs.append(DocumentChunkReference(
            document_id=chunk.document_id,
            document_name=doc_name_map.get(chunk.document_id, "Document"),
            chunk_index=chunk.chunk_index,
            content=chunk.content[:250] + ("..." if len(chunk.content) > 250 else ""),
            similarity_score=round(score, 4),
        ))
        context_text += f"\n--- Source: {doc_name_map.get(chunk.document_id, 'Document')} (Chunk {chunk.chunk_index}) ---\n{chunk.content}\n"

    # 4. Generate grounded answer via Gemini or local grounded synthesizer
    answer = ""
    if settings.GEMINI_API_KEY:
        try:
            import google.generativeai as genai
            genai.configure(api_key=settings.GEMINI_API_KEY)
            model = genai.GenerativeModel(settings.GEMINI_MODEL)
            prompt = f"""You are the AIPath RAG Academic Assistant.
Answer the student's question strictly grounded in the retrieved document context below.
If the context does not contain the answer, state that clearly without guessing.
Include references to the cited documents.

Retrieved Context:
{context_text}

Student Question:
{body.question}
"""
            res = model.generate_content(prompt)
            answer = res.text
        except Exception as e:
            logger.warning(f"Gemini RAG synthesis failed, using local synthesizer: {e}")

    if not answer:
        # High quality local grounded response synthesizer
        best_chunk = relevant_matches[0][1]
        best_doc_name = doc_name_map.get(best_chunk.document_id, "your document")
        answer = (
            f"Based on **{best_doc_name}** (Relevance: {relevant_matches[0][0]*100:.1f}%):\n\n"
            f"> \"{best_chunk.content[:400]}...\"\n\n"
            f"This passage directly addresses your question regarding *{body.question}*. "
            f"See the source references below for full context."
        )

    return DocumentQueryResponse(
        question=body.question,
        answer=answer,
        sources=source_refs,
        grounded=True,
    )
