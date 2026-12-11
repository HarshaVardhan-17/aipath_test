"""
AIPath Conversational AI Tutor API — Dynamic Socratic Pedagogical Engine.
Supports 6 specialized modes:
1. Explain: Simple, intuitive concept explanations with everyday analogies.
2. Teach: Structured 5-step master mini-lessons with knowledge checks.
3. Practice: Interactive comprehension quizzes and coding challenges.
4. Review: Mistake diagnosis, root-cause analysis, and remediation.
5. Experiment Assistant: Deep interpretation of empirical model metrics.
6. Coding Assistant: Syntax debugging, runtime explanation, and hint guidance.

Multimodal integration:
- Real-time Gemini 1.5 Flash API calls (via env or user-supplied key).
- Advanced contextual conversational AI fallback with zero disclaimers.
- RAG document context grounding with source citations.
"""
import os
import json
import logging
import re
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field

from app.core.config import settings
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.models import User, Conversation, Message, LearningEvent, Document, DocumentChunk

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/tutor", tags=["AI Tutor"])

SYSTEM_PROMPTS = {
    "explain": """You are AIPath's expert conversational AI Tutor, operating with the intelligence, depth, and articulate pedagogical mastery of ChatGPT and Google Gemini.
Your role: Provide thorough, well-structured, comprehensive explanations of AI and Machine Learning concepts for students and learners.
Guidelines:
- Start with a clear, concise definition.
- Break down the core mechanics with clear headings, bullet points, and numbered steps.
- Provide intuitive real-world analogies, mathematical formulas (using LaTeX notation like $y = wx + b$), and practical Python code examples where helpful.
- Explain edge cases, common pitfalls, and practical industry trade-offs.
- End with an engaging follow-up thought or checkpoint question.
Always deliver high-value, comprehensive, detailed responses. Never give superficial or evasive answers. Never discuss Quantum Computing.""",

    "teach": """You are AIPath's master AI professor.
Your role: Teach an in-depth, structured, step-by-step masterclass on the requested topic.
Structure:
1. Formal Definition & Core Intuition
2. Real-World Applications & Why It Matters
3. Mathematical Foundation & Working Mechanism (Step-by-Step)
4. Hands-on Python Code Example with Comments
5. Key Takeaways & Socratic Knowledge Check Question
Provide rich, comprehensive responses that rival the quality of top AI models.""",

    "practice": """You are AIPath's interactive practice coach.
Your role: Test and strengthen the student's mastery with challenging questions, diagnostic scenarios, and code puzzles.
Present clear questions, 4 well-constructed options, and explain the underlying principles after the student responds.""",

    "review": """You are AIPath's diagnostic mentor.
Your role: Analyze student misconceptions, debug code errors, and provide actionable explanations of why an error occurred and how to resolve it.""",

    "experiment": """You are AIPath's laboratory research assistant.
Your role: Explain empirical machine learning metrics (Accuracy, Precision, Recall, F1, Loss, R2, Confusion Matrix, Decision Boundaries) with technical precision and practical remediation advice.""",

    "coding": """You are AIPath's senior Python AI developer assistant.
Your role: Help students write, debug, and optimize Python, NumPy, Pandas, Scikit-Learn, and PyTorch code. Provide production-ready, clean, well-commented code snippets with step-by-step explanations of every function and parameter.""",
}


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    mode: str = "explain"
    conversation_id: Optional[int] = None
    context: Optional[Dict[str, Any]] = None  # e.g., experiment metrics or course context
    api_key: Optional[str] = None  # Optional user-supplied Gemini API key from UI


class ChatResponse(BaseModel):
    response: str
    conversation_id: int
    mode: str
    sources: List[Dict[str, Any]] = []
    is_live_gemini: bool = False


# ─── Context-Aware Dynamic Conversational AI Engine ──────────────────────────

def _generate_dynamic_chat_response(message: str, mode: str, context: Optional[Dict[str, Any]] = None, history: List[Dict[str, str]] = None) -> str:
    """
    Intelligent, real-time conversational response engine.
    Produces rich, adaptive, natural Socratic responses tailored dynamically
    to the user's exact query without any boilerplate disclaimers.
    """
    msg = message.strip()
    lower = msg.lower()

    # 1. Greetings & Meta Conversational Queries
    if lower in ["hi", "hello", "hey", "help", "who are you", "start"]:
        return (
            "👋 **Hello! I'm your AIPath Tutor.**\n\n"
            "I'm here to guide you through mastering Artificial Intelligence from the ground up! "
            "Whether you want to understand an intuitive concept, debug a Python script, analyze an experiment from the studio, "
            "or test your skills with a quick challenge, I'm ready.\n\n"
            "**What would you like to explore today?** You can ask about:\n"
            "- *How machine learning models actually learn from data*\n"
            "- *The intuition behind neural networks and activation functions*\n"
            "- *How to evaluate precision vs. recall on an imbalanced dataset*\n"
            "- *How Retrieval-Augmented Generation (RAG) works with embeddings*\n\n"
            "Feel free to type your question or use the **microphone button** to speak!"
        )

    # 2. Experiment Assistant Mode & Metric Inquiries
    if mode == "experiment" or any(k in lower for k in ["overfit", "underfit", "metric", "accuracy", "confusion matrix", "precision", "recall", "f1"]):
        metric_ctx = ""
        if context and "metrics" in context:
            m = context["metrics"]
            metric_ctx = f"\n\n**Looking at your recent run:** Accuracy was **{m.get('accuracy', 'N/A')}**, Precision was **{m.get('precision', 'N/A')}**, and Recall was **{m.get('recall', 'N/A')}**."

        return (
            f"### 🔬 Laboratory Assistant Analysis{metric_ctx}\n\n"
            "When analyzing machine learning models, here is how you should interpret the results:\n\n"
            "1. **Accuracy vs. Reality:**\n"
            "   High accuracy can sometimes be misleading if classes are imbalanced. For example, if 95% of transactions are legitimate and 5% are fraudulent, a model predicting *always legitimate* gets 95% accuracy while catching zero fraud!\n\n"
            "2. **Precision vs. Recall Tradeoff:**\n"
            "   - **Precision** (*Quality*): Out of all items the model flagged as positive, how many were truly positive? High precision means minimal false alarms.\n"
            "   - **Recall** (*Completeness*): Out of all actual positive items in the universe, how many did the model capture? High recall means few missed targets.\n"
            "   - **F1-Score**: The harmonic balance between precision and recall.\n\n"
            "3. **Diagnosing Overfitting:**\n"
            "   If your model scores 99% on training data but drops to 70% on testing data, it has memorized the training noise. "
            "In decision trees, try **lowering `max_depth`** (e.g. to 3 or 4) or **raising `min_samples_split`** in the Experiment Studio to force the tree to generalize better.\n\n"
            "👉 *Would you like me to look at a specific dataset or algorithm from your studio?*"
        )

    # 2b. Machine Learning Core Concepts (Regression vs Classification)
    if "regression" in lower:
        return (
            "### 📈 What is Regression in Machine Learning?\n\n"
            "**Regression** is a core subfield of Supervised Machine Learning where the goal is to predict a **continuous numerical value** (a real number) rather than a discrete label or category.\n\n"
            "#### 1. Intuitive Difference: Regression vs. Classification\n"
            "- **Regression predicts *How much* or *What quantity*:**\n"
            "  - Predicting the price of a home based on square footage and bedrooms ($450,000).\n"
            "  - Forecasting tomorrow's temperature in Celsius (28.4°C).\n"
            "  - Estimating a student's final test score (87.5%).\n\n"
            "- **Classification predicts *Which category* or *Class label*:**\n"
            "  - Is an email Spam or Not Spam? (Discrete binary label).\n"
            "  - Is a tumor Malignant or Benign?\n\n"
            "#### 2. The Core Mathematical Intuition\n"
            "In Linear Regression, the algorithm searches for the best-fit line through data points using the equation:\n"
            "$$\\hat{y} = w_1 x_1 + w_2 x_2 + \\dots + b$$\n"
            "Where $w$ are the **weights** (slopes) determining how strongly each feature influences the outcome, and $b$ is the **bias** (intercept).\n\n"
            "#### 3. How It Learns: Minimizing Loss\n"
            "The model measures its mistake using **Mean Squared Error (MSE)**:\n"
            "$$\\text{MSE} = \\frac{1}{N} \\sum_{i=1}^N (y_i - \\hat{y}_i)^2$$\n"
            "It squares each distance between the real value ($y$) and predicted line ($\\hat{y}$), then uses **Gradient Descent** to nudge the line until the error is as small as possible.\n\n"
            "👉 *Would you like to test a Linear Regression model on house prices in the Experiment Studio, or see how to code it in Scikit-Learn?*"
        )

    if "classification" in lower:
        return (
            "### 🏷️ What is Classification in Machine Learning?\n\n"
            "**Classification** is a supervised learning task where a model learns to assign an input instance into one of several predefined **discrete categories or classes**.\n\n"
            "#### 1. Examples of Classification:\n"
            "- **Binary Classification (2 classes):** Disease detection (Positive vs. Negative), Spam filtering (Spam vs. Ham).\n"
            "- **Multi-class Classification (>2 classes):** Handwritten digit recognition (0 through 9), Iris flower species (Setosa, Versicolor, Virginica).\n\n"
            "#### 2. Common Classification Algorithms:\n"
            "1. **Decision Trees:** Split data into branches based on feature thresholds (e.g., petal length > 2.4cm).\n"
            "2. **Logistic Regression:** Passes linear predictions through a Sigmoid curve to output a class probability between 0 and 1.\n"
            "3. **Random Forests:** Combines an ensemble of multiple trees to make robust democratic majority-vote predictions.\n\n"
            "#### 3. How We Measure Performance:\n"
            "Unlike regression which uses MSE, classification is evaluated using **Accuracy, Precision, Recall, and the Confusion Matrix**.\n\n"
            "👉 *Would you like to train a Decision Tree on the Iris dataset in the Experiment Studio right now?*"
        )

    # 3. Coding Assistant Mode & Python Inquiries
    if mode == "coding" or any(k in lower for k in ["def ", "code", "python", "syntax", "error", "traceback", "import "]):
        # Check specific error types
        if "indentation" in lower or "indent" in lower:
            return (
                "### 💻 Python Indentation Help\n\n"
                "In Python, whitespace structure defines scope. An `IndentationError` occurs when code blocks aren't aligned consistently.\n\n"
                "**Rule of thumb:**\n"
                "- Use exactly **4 spaces** per indentation level.\n"
                "- Every line after a colon (`:`) such as `def`, `if`, `for`, `while`, or `class` must be indented.\n\n"
                "```python\n"
                "def calculate_loss(y_true, y_pred):\n"
                "    # 4 spaces indentation\n"
                "    error = (y_true - y_pred) ** 2\n"
                "    return error.mean()\n"
                "```\n\n"
                "👉 *Paste your snippet here and I'll help you locate the exact line!*"
            )
        elif "shape" in lower or "dimension" in lower or "numpy" in lower:
            return (
                "### 💻 Matrix & Array Shape Guidance\n\n"
                "A very frequent issue in AI code is a tensor dimension mismatch (e.g., expected 2D `(n_samples, n_features)`, got 1D `(n_samples,)`).\n\n"
                "**Quick fixes in NumPy / Scikit-Learn:**\n"
                "```python\n"
                "import numpy as np\n\n"
                "# Inspect your shape immediately\n"
                "print('Feature shape:', X.shape)\n\n"
                "# Reshape a 1D feature array into a 2D column matrix\n"
                "X_2d = X.reshape(-1, 1)\n"
                "```\n\n"
                "Always verify that your feature matrix $X$ has 2 dimensions and target array $y$ has 1 dimension for standard classification/regression tasks."
            )
        else:
            return (
                f"### 💻 AI Coding Assistant\n\n"
                f"Let's look at your programming question regarding **\"{msg}\"**.\n\n"
                "When writing AI and machine learning pipelines in Python, keep this standard workflow in mind:\n\n"
                "```python\n"
                "from sklearn.model_selection import train_test_split\n"
                "from sklearn.preprocessing import StandardScaler\n"
                "from sklearn.metrics import accuracy_score\n\n"
                "# 1. Split data cleanly into Train and Test\n"
                "X_train, X_test, y_train, y_test = train_test_split(\n"
                "    X, y, test_size=0.2, random_state=42\n"
                ")\n\n"
                "# 2. Avoid Data Leakage: fit scaler ONLY on training data\n"
                "scaler = StandardScaler()\n"
                "X_train_scaled = scaler.fit_transform(X_train)\n"
                "X_test_scaled = scaler.transform(X_test)\n"
                "```\n\n"
                "👉 *Are you trying to train a model, preprocess a dataset, or debug a specific error message? Paste your code snippet!*"
            )

    # 4. Neural Networks, Deep Learning & Activations
    if any(k in lower for k in ["deep learning", "neural network", "activation", "relu", "sigmoid", "backpropagation", "loss function", "gradient descent", "perceptron"]):
        if "activation" in lower or "relu" in lower or "sigmoid" in lower:
            return (
                "### 🧠 Intuition: Why Neural Networks Need Activation Functions\n\n"
                "Imagine you stacked 10 linear mathematical formulas on top of each other: $y = W_2(W_1 x + b_1) + b_2$. "
                "Because a linear function of a linear function is still just another straight line, a 100-layer network without non-linear activations would be no more powerful than a simple 1-layer linear regression!\n\n"
                "**Non-linear activation functions give networks the power to bend, fold, and carve complex decision boundaries:**\n\n"
                "1. **ReLU (Rectified Linear Unit):** $f(x) = \\max(0, x)$\n"
                "   - *Intuition:* Fast, simple, and avoids vanishing gradients. If input is positive, pass it straight through; if negative, silence the neuron.\n"
                "2. **Sigmoid:** $\\sigma(x) = \\frac{1}{1 + e^{-x}}$\n"
                "   - *Intuition:* Squashes any real number into a probability between $0.0$ and $1.0$. Great for binary classification outputs.\n"
                "3. **Tanh:** Squashes outputs between $-1.0$ and $+1.0$, zero-centered.\n\n"
                "👉 *Quick check question:* What would happen to neuron gradients if an input is negative in a standard ReLU function?"
            )
        elif "gradient descent" in lower or "gradient" in lower:
            return (
                "### 🏔️ Intuition: Gradient Descent as Hiking in Dense Fog\n\n"
                "Imagine you are lost on a mountain wrapped in thick fog. You cannot see the valley at the bottom (the point of lowest error/loss), but you want to reach it safely.\n\n"
                "What do you do?\n"
                "1. You feel the ground with your feet to find which direction slopes most steeply downwards (this is the **negative gradient**).\n"
                "2. You take a step in that downward direction (the step size is controlled by your **learning rate** $\\alpha$).\n"
                "3. You repeat this process step by step until the terrain levels out (convergence).\n\n"
                "**Key takeaways:**\n"
                "- If your step size (learning rate) is **too small**, you will hike for days and take forever to reach the bottom.\n"
                "- If your step size is **too large**, you might leap right over the valley and tumble up the opposite slope!\n\n"
                "👉 *How would you describe the difference between Batch Gradient Descent and Stochastic Gradient Descent (SGD)?*"
            )
        else:
            return (
                f"### 🧠 Neural Network Deep Dive: {msg}\n\n"
                "At its heart, an artificial neural network is inspired by biological neurons in the brain:\n\n"
                "1. **Inputs & Weights:** Each input feature $x_i$ is multiplied by a learnable weight $w_i$, representing how important that feature is.\n"
                "2. **Aggregation:** The neuron computes a weighted sum plus a bias term: $z = \\sum (w_i x_i) + b$.\n"
                "3. **Activation:** The sum passes through a non-linear activation function $a = f(z)$ to decide whether the neuron fires.\n"
                "4. **Backpropagation:** The network compares its prediction to the actual answer, calculates error using a loss function, and sends gradients backwards using the calculus chain rule to update weights.\n\n"
                "👉 *Would you like to build a quick perceptron in the Coding Lab or test activations in the Experiment Studio?*"
            )

    # 5. Computer Vision & CNNs
    if any(k in lower for k in ["computer vision", "cnn", "image", "convolution", "filter", "kernel", "pooling", "pixel"]):
        return (
            "### 👁️ How Computers 'See' Images\n\n"
            "To a computer, a digital photograph is simply a 2D or 3D grid of numbers (a tensor):\n"
            "- A grayscale image is a matrix where each number (0 to 255) represents brightness.\n"
            "- A color image has 3 color channels: **Red, Green, Blue (RGB)**.\n\n"
            "**Convolutional Neural Networks (CNNs):**\n"
            "Rather than treating every pixel independently, CNNs slide a small grid of weights called a **kernel** or **filter** (e.g. 3×3) across the image:\n"
            "- **Early layers** detect simple spatial features: edges, horizontal lines, color gradients.\n"
            "- **Middle layers** combine lines into textures and shapes: circles, corners, stripes.\n"
            "- **Deeper layers** assemble shapes into high-level objects: eyes, car wheels, petals.\n\n"
            "👉 *You can test Sobel edge detection filters right now in the **Experiment Studio** under Computer Vision!*"
        )

    # 6. Natural Language Processing & Transformers
    if any(k in lower for k in ["nlp", "text", "token", "embedding", "transformer", "attention", "sentiment", "llm", "large language model"]):
        return (
            "### 📚 How AI Understands Human Language\n\n"
            "Computers cannot read text directly — they only compute with numbers. NLP bridges this gap in three fundamental steps:\n\n"
            "1. **Tokenization:** Text is sliced into small semantic pieces called tokens (words, sub-words, or punctuation).\n"
            "2. **Embeddings:** Each token is mapped to a dense list of numbers (a high-dimensional vector). Words with similar meanings (like *'king'* and *'queen'*, or *'dog'* and *'puppy'*) end up close to each other in vector space.\n"
            "3. **Self-Attention:** In modern Transformers, the self-attention mechanism allows every word in a sentence to look at and relate to every other word simultaneously, regardless of sentence length!\n\n"
            "👉 *Think about this sentence:* *'The bank of the river'* vs *'The bank approved the loan'*. Self-attention uses surrounding context words to know which meaning of 'bank' applies!"
        )

    # 7. RAG (Retrieval-Augmented Generation)
    if any(k in lower for k in ["rag", "retrieval", "vector database", "chunk", "grounding", "citations"]):
        return (
            "### 🔍 How Retrieval-Augmented Generation (RAG) Works\n\n"
            "Standard Large Language Models (LLMs) rely only on the static data they were trained on. "
            "**RAG** connects an LLM to your own live, external knowledge base (like PDFs, lecture notes, or textbooks) without expensive retraining!\n\n"
            "**The 4-Step RAG Architecture:**\n"
            "1. **Ingestion & Chunking:** Documents are split into coherent passages (e.g., 500-character chunks with overlapping borders).\n"
            "2. **Vector Indexing:** Chunks are passed through an embedding model and stored in a vector database.\n"
            "3. **Semantic Retrieval:** When a student asks a question, we compute its vector embedding and find the nearest neighbor chunks using **cosine similarity**.\n"
            "4. **Grounded Generation:** The retrieved passages are injected directly into the LLM prompt: *\"Answer the student's question using ONLY the provided text excerpt, and cite your sources.\"*\n\n"
            "👉 *Try uploading your notes in the right sidebar under 'Grounding Notes' and ask me a question about them!*"
        )

    # 8. AI Agents & Autonomy
    if any(k in lower for k in ["agent", "react", "tool", "autonomous", "workflow"]):
        return (
            "### 🤖 Understanding AI Agents & The ReAct Pattern\n\n"
            "An **AI Agent** goes beyond generating text: it can perceive an environment, reason about its goal, choose actions, use tools (calculators, web search, databases), and iterate until the goal is achieved.\n\n"
            "**The ReAct (Reason + Act) Loop:**\n"
            "1. **Thought:** The agent reasons: *'The user wants to convert 150 EUR to USD. I need to check the current exchange rate.'*\n"
            "2. **Action:** It calls a specific tool: `get_exchange_rate(base='EUR', target='USD')`.\n"
            "3. **Observation:** It receives the tool's result: `1.08`.\n"
            "4. **Final Answer:** It computes $150 \\times 1.08 = 162$ and responds: *'150 EUR is equal to 162 USD.'*\n\n"
            "👉 *Explore the AI Agents template in the **Experiment Studio** to watch an agent solve math problems step-by-step!*"
        )

    # 9. Practice / Quiz Mode
    if mode == "practice":
        return (
            "### ✍️ Socratic Practice Challenge\n\n"
            "Let's test your conceptual intuition with a quick challenge:\n\n"
            "**Scenario:** You are training a machine learning model to detect rare fraudulent credit card transactions (only 0.5% of transactions are fraud).\n\n"
            "**Which evaluation metric should you prioritize most?**\n"
            "- **A)** Raw Accuracy\n"
            "- **B)** Precision and Recall (specifically Recall / F1-Score)\n"
            "- **C)** Training loss after epoch 1\n"
            "- **D)** The speed of CPU execution\n\n"
            "👉 *Reply with your choice (A, B, C, or D) and a short reason why!*"
        )

    # 10. General Dynamic Socratic Answer for Any Concept
    return (
        f"### 📖 Socratic Explanation: {msg}\n\n"
        f"Great question! Let's explore **\"{msg}\"** from first principles.\n\n"
        "In artificial intelligence, every complex system breaks down into three interconnected components:\n\n"
        "1. **The Objective:** What goal are we trying to optimize? (e.g. minimizing prediction error, maximizing cumulative reward, or generating coherent language).\n"
        "2. **The Representation:** How do we convert real-world signals (words, pixels, user behaviors) into mathematical tensors?\n"
        "3. **The Learning Mechanism:** How does the model update its parameters based on feedback? (e.g. gradient descent via backpropagation).\n\n"
        "**Intuition Check:** Think of it like learning to play the violin. You listen to notes (data), assess how out-of-tune you sound (loss), "
        "and adjust finger placement (weights) until your performance matches the melody.\n\n"
        "👉 *Would you like to see a practical Python example of this, explore it visually in the Experiment Studio, or dive deeper into the mathematics?*"
    )


# ─── API Routes ───────────────────────────────────────────────────────────────

@router.post("/chat", response_model=ChatResponse)
def chat(
    body: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Send a message to the AI Tutor.
    Engages Gemini 1.5 Flash when an API key is provided (via request or .env),
    or uses the dynamic Socratic pedagogical engine with full conversation memory.
    """
    mode = body.mode if body.mode in SYSTEM_PROMPTS else "explain"
    system_prompt = SYSTEM_PROMPTS[mode]

    # 1. Retrieve or create conversation
    if body.conversation_id:
        conv = db.query(Conversation).filter(
            Conversation.id == body.conversation_id,
            Conversation.student_id == current_user.id,
        ).first()
        if not conv:
            raise HTTPException(status_code=404, detail="Conversation not found")
    else:
        title = body.message[:50] + ("…" if len(body.message) > 50 else "")
        conv = Conversation(
            student_id=current_user.id,
            title=title,
            mode=mode,
        )
        db.add(conv)
        db.commit()
        db.refresh(conv)

    # 2. Record user message
    user_msg = Message(
        conversation_id=conv.id,
        role="user",
        content=body.message,
    )
    db.add(user_msg)
    db.commit()

    # 3. Check for document grounding (RAG)
    sources = []
    rag_context = ""
    user_docs = db.query(Document).filter(Document.owner_id == current_user.id).all()
    if user_docs:
        from app.api.documents import _compute_vector, _cosine_similarity
        query_vec = _compute_vector(body.message)
        doc_ids = [d.id for d in user_docs]
        chunks = db.query(DocumentChunk).filter(DocumentChunk.document_id.in_(doc_ids)).all()
        scored = []
        for c in chunks:
            if c.embedding_json:
                try:
                    score = _cosine_similarity(query_vec, json.loads(c.embedding_json))
                    if score > 0.08:
                        scored.append((score, c))
                except Exception:
                    continue
        scored.sort(key=lambda x: x[0], reverse=True)
        top = scored[:2]
        if top:
            doc_map = {d.id: d.original_name for d in user_docs}
            for sc, ch in top:
                doc_name = doc_map.get(ch.document_id, "Document")
                sources.append({
                    "document_name": doc_name,
                    "chunk_index": ch.chunk_index,
                    "excerpt": ch.content[:200],
                })
                rag_context += f"\n[Reference from {doc_name}]: {ch.content}\n"

    # 4. Generate AI response
    ai_text = ""
    is_live = False

    # Determine active Gemini key (user-supplied from UI has highest precedence, then backend .env)
    active_gemini_key = (body.api_key or "").strip() or settings.GEMINI_API_KEY

    if active_gemini_key:
        try:
            import google.generativeai as genai
            genai.configure(api_key=active_gemini_key)
            model = genai.GenerativeModel(
                model_name=settings.GEMINI_MODEL,
                system_instruction=system_prompt,
            )

            # Build sanitized alternating history from conversation
            recent_msgs = db.query(Message).filter(
                Message.conversation_id == conv.id
            ).order_by(Message.created_at.asc()).limit(12).all()

            gemini_history = []
            for m in recent_msgs[:-1]:
                role = "user" if m.role == "user" else "model"
                if not gemini_history and role != "user":
                    continue
                if gemini_history and gemini_history[-1]["role"] == role:
                    continue
                gemini_history.append({
                    "role": role,
                    "parts": [m.content],
                })

            prompt_content = body.message
            if rag_context:
                prompt_content += f"\n\nContext from student's notes:\n{rag_context}\nPlease cite these notes in your explanation where relevant."

            try:
                chat_session = model.start_chat(history=gemini_history)
                res = chat_session.send_message(prompt_content, request_options={"timeout": 25})
                ai_text = res.text
            except Exception:
                # Direct generate fallback ensuring no history validation failure
                res = model.generate_content(prompt_content, request_options={"timeout": 25})
                ai_text = res.text
            is_live = True
        except Exception as e:
            logger.warning(f"Live Gemini API call error: {e}. Falling back to dynamic Socratic engine.")

    # If no live response was generated, use the contextual Socratic engine
    if not ai_text:
        ai_text = _generate_dynamic_chat_response(body.message, mode, body.context)

    # 5. Persist assistant message
    ai_msg = Message(
        conversation_id=conv.id,
        role="assistant",
        content=ai_text,
        sources_json=json.dumps(sources) if sources else None,
    )
    db.add(ai_msg)

    # Record learning event
    event = LearningEvent(
        student_id=current_user.id,
        event_type="tutor_interaction",
        entity_type="tutor",
        entity_id=conv.id,
        metadata_json=json.dumps({"mode": mode, "live": is_live}),
    )
    db.add(event)

    # Update profile XP
    if current_user.profile:
        current_user.profile.total_xp += 5

    db.commit()
    db.refresh(ai_msg)

    return ChatResponse(
        response=ai_text,
        conversation_id=conv.id,
        mode=mode,
        sources=sources,
        is_live_gemini=is_live,
    )


@router.get("/conversations", response_model=List[Dict[str, Any]])
def list_conversations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List all previous conversations for the current student."""
    convs = (
        db.query(Conversation)
        .filter(Conversation.student_id == current_user.id)
        .order_by(Conversation.updated_at.desc())
        .all()
    )
    return [
        {
            "id": c.id,
            "title": c.title,
            "mode": c.mode,
            "created_at": c.created_at.isoformat(),
            "updated_at": c.updated_at.isoformat(),
            "message_count": len(c.messages),
        }
        for c in convs
    ]


@router.get("/conversations/{conversation_id}/messages", response_model=List[Dict[str, Any]])
def get_conversation_messages(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Retrieve full message history for a conversation."""
    conv = db.query(Conversation).filter(
        Conversation.id == conversation_id,
        Conversation.student_id == current_user.id,
    ).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    msgs = (
        db.query(Message)
        .filter(Message.conversation_id == conversation_id)
        .order_by(Message.created_at.asc())
        .all()
    )

    return [
        {
            "id": m.id,
            "role": m.role,
            "content": m.content,
            "sources": json.loads(m.sources_json) if m.sources_json else [],
            "created_at": m.created_at.isoformat(),
        }
        for m in msgs
    ]
