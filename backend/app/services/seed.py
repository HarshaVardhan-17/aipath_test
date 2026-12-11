"""
Sample curriculum seed data for AIPath.
IMPORTANT: This is sample educational content, clearly labeled as such.
Do not present this as a comprehensive or authoritative curriculum.
"""
from sqlalchemy.orm import Session
from app.models import Course, Module, Lesson, DifficultyLevel, LessonType
import logging
import json

logger = logging.getLogger(__name__)

SAMPLE_CURRICULUM = [
    {
        "slug": "ai-foundations",
        "title": "AI Foundations",
        "tagline": "Understand what AI is, how it works, and why it matters.",
        "description": (
            "Begin your journey by understanding the core concepts of artificial intelligence, "
            "its history, real-world applications, and the ethical considerations that surround it. "
            "No prior programming or mathematics experience required."
        ),
        "icon": "🧠",
        "color": "#28594C",
        "difficulty": DifficultyLevel.beginner,
        "sequence_order": 1,
        "estimated_hours": 8,
        "modules": [
            {
                "title": "What is Artificial Intelligence?",
                "description": "Define AI, explore its types, and understand what makes it different from traditional programming.",
                "sequence_order": 1,
                "lessons": [
                    {
                        "title": "Welcome to AI — What We Mean by Intelligence",
                        "lesson_type": LessonType.theory,
                        "sequence_order": 1,
                        "estimated_minutes": 20,
                        "xp_reward": 15,
                        "content": """# Welcome to AI — What We Mean by Intelligence

Artificial Intelligence (AI) is the science and engineering of building systems that can perform tasks that typically require human-like reasoning.

## What can AI do today?
- Recognize faces in a photograph
- Translate languages in real time  
- Generate realistic images from text descriptions
- Recommend the next video you might enjoy
- Help doctors detect diseases from medical scans

## Three broad types of AI

| Type | What it means | Example |
|------|--------------|---------|
| Narrow AI | Designed for one specific task | Chess engine, spam filter |
| General AI | Performs any intellectual task a human can | Still theoretical |
| Super AI | Surpasses all human intelligence | Hypothetical |

Today, every real AI system in use is **narrow AI** — it excels at a specific task but cannot generalize.

## AI is not magic — it is pattern recognition

At its core, most AI learns by finding patterns in data:
1. You show it thousands of labelled examples (e.g., cat photos vs. dog photos)
2. The system learns the patterns that distinguish cats from dogs
3. It applies those patterns to new unseen photos

This is called **Machine Learning**, and it is the foundation of modern AI.

> **Key Insight:** AI does not "understand" the world the way humans do. It finds statistical regularities in data.

## Reflection question
*Can you think of three places you've interacted with an AI today without realizing it?*
""",
                    },
                    {
                        "title": "A Brief History of AI",
                        "lesson_type": LessonType.theory,
                        "sequence_order": 2,
                        "estimated_minutes": 15,
                        "xp_reward": 10,
                        "content": """# A Brief History of AI

Understanding where AI came from helps you appreciate where it is today.

## Key milestones

**1950 — The Turing Test**  
Alan Turing proposed a test of machine intelligence: can a machine convince a human it is also human?

**1956 — The Dartmouth Conference**  
The term "artificial intelligence" was coined. Researchers predicted human-level AI within 20 years.

**1960s–70s — First AI Winter**  
Progress was slower than expected. Funding dried up. Optimism faded.

**1980s — Expert Systems**  
AI returned with rule-based systems that encoded human expert knowledge. Used in medicine, finance.

**1990s–2000s — Machine Learning rises**  
Instead of hand-crafting rules, researchers trained systems on data.

**2012 — Deep Learning breakthrough**  
A neural network called AlexNet dramatically outperformed all previous image recognition systems, launching the modern AI era.

**2017 — Transformers**  
A new neural architecture revolutionized language understanding and enabled large language models.

**2022–present — Generative AI era**  
ChatGPT, Gemini, Stable Diffusion and similar systems brought AI into everyday life.

## The pattern
AI history is marked by cycles of optimism, limitation, and breakthrough. Each breakthrough came from new data, new compute, or new algorithmic ideas.
""",
                    },
                ],
            },
            {
                "title": "How AI Learns",
                "description": "Understand the core learning paradigms: supervised, unsupervised, and reinforcement learning.",
                "sequence_order": 2,
                "lessons": [
                    {
                        "title": "Supervised Learning — Learning from Examples",
                        "lesson_type": LessonType.theory,
                        "sequence_order": 1,
                        "estimated_minutes": 25,
                        "xp_reward": 20,
                        "content": """# Supervised Learning — Learning from Examples

Supervised learning is the most widely used form of machine learning.

## The core idea
You provide the system with **labelled examples** — inputs paired with correct outputs. The system learns to predict the output for new inputs.

## Analogy: Learning with a teacher
Imagine a teacher showing a child many pictures:
- "This is a cat." 🐱
- "This is a dog." 🐶
- "This is a cat." 🐱

After enough examples, the child learns to recognize cats and dogs independently.

Supervised learning works exactly the same way, but with mathematical functions instead of a child's brain.

## Two types of supervised problems

**Classification** — predicting a category  
- Is this email spam or not spam?
- Is this tumor malignant or benign?
- What digit (0–9) is in this image?

**Regression** — predicting a number  
- What will the house price be?
- How many units will we sell next month?
- What temperature will it be tomorrow?

## The training process
1. Collect labelled data (input → correct output)
2. Choose a model architecture
3. Train: the model makes predictions, compares to true labels, and adjusts
4. Evaluate on unseen data
5. Deploy

## Important vocabulary
- **Feature**: an input variable (e.g., email word count)
- **Label**: the correct output (e.g., spam/not-spam)
- **Training set**: data used for learning
- **Test set**: held-out data used to measure real-world performance
""",
                    },
                    {
                        "title": "Unsupervised Learning — Finding Hidden Patterns",
                        "lesson_type": LessonType.theory,
                        "sequence_order": 2,
                        "estimated_minutes": 20,
                        "xp_reward": 15,
                        "content": """# Unsupervised Learning — Finding Hidden Patterns

In unsupervised learning, the system receives data **without labels** and must discover structure on its own.

## Why unsupervised?
Labelling data is expensive and time-consuming. The internet has vast amounts of unlabelled text, images, and signals. Unsupervised methods extract knowledge without human annotation.

## Key techniques

### Clustering
Group similar data points together.
- **K-Means**: divide data into K groups by proximity
- **DBSCAN**: find dense clusters of arbitrary shape
- **Applications**: customer segmentation, document grouping, anomaly detection

### Dimensionality Reduction
Compress high-dimensional data while preserving structure.
- **PCA** (Principal Component Analysis): find the directions of maximum variance
- **t-SNE** / **UMAP**: visualize high-dimensional data in 2D

### Generative Models
Learn the underlying distribution of data to generate new samples.
- **GANs**: generate realistic images
- **VAEs**: learn compact latent representations

## Real-world example
A streaming service uses clustering to group listeners by music taste — without anyone manually categorizing users. This powers the recommendation engine.
""",
                    },
                ],
            },
            {
                "title": "AI Ethics and Responsibility",
                "description": "Understand bias, fairness, transparency, and the responsible use of AI systems.",
                "sequence_order": 3,
                "lessons": [
                    {
                        "title": "Bias and Fairness in AI",
                        "lesson_type": LessonType.theory,
                        "sequence_order": 1,
                        "estimated_minutes": 20,
                        "xp_reward": 15,
                        "content": """# Bias and Fairness in AI

AI systems can amplify existing inequalities if not carefully designed, evaluated, and monitored.

## Where bias comes from

**Data bias**: Training data reflects historical human decisions, which may themselves be biased.  
Example: A hiring algorithm trained on historical hiring data may learn to prefer certain demographic groups if past hiring was biased.

**Measurement bias**: The way we measure things may be unequal across groups.  
Example: Facial recognition systems trained mostly on lighter-skinned faces perform worse on darker-skinned faces.

**Feedback loops**: An AI system's outputs influence future data, reinforcing existing patterns.

## Why this matters
Biased AI systems deployed in high-stakes domains (criminal justice, hiring, medicine, lending) can cause real harm to real people.

## Responsible AI practices
- **Diverse training data**: Represent all relevant groups
- **Bias auditing**: Measure performance across demographic groups
- **Explainability**: Understand why the model made a decision
- **Human oversight**: Keep humans accountable for consequential decisions
- **Ongoing monitoring**: Monitor deployed systems for performance degradation

## The researcher's responsibility
As an AI practitioner, you are responsible for the systems you build. Technical skill alone is not sufficient — you must also think carefully about the social impact of your work.
""",
                    },
                ],
            },
        ],
    },
    {
        "slug": "mathematics-for-ai",
        "title": "Mathematics for AI",
        "tagline": "Build the mathematical intuition that powers every AI algorithm.",
        "description": (
            "Develop the essential mathematical understanding for AI: linear algebra for data representation, "
            "calculus for optimization, probability for uncertainty, and statistics for data analysis. "
            "Concepts are explained with visual intuition before formal notation."
        ),
        "icon": "📐",
        "color": "#5B4B8A",
        "difficulty": DifficultyLevel.beginner,
        "sequence_order": 2,
        "estimated_hours": 15,
        "modules": [
            {
                "title": "Linear Algebra for AI",
                "description": "Vectors, matrices, and the operations that transform data.",
                "sequence_order": 1,
                "lessons": [
                    {
                        "title": "Vectors — Representing Data as Arrows",
                        "lesson_type": LessonType.theory,
                        "sequence_order": 1,
                        "estimated_minutes": 25,
                        "xp_reward": 20,
                        "content": """# Vectors — Representing Data as Arrows

In AI, almost everything is a vector. Understanding vectors is essential.

## What is a vector?
A vector is an ordered list of numbers. It has both magnitude (size) and direction.

```
v = [3, 4]       ← 2-dimensional vector
w = [1, 2, 3]    ← 3-dimensional vector
x = [0.2, 0.8, 0.0, 0.5]  ← 4-dimensional vector
```

## Why do we use vectors in AI?
Every data point can be represented as a vector:
- An image: each pixel value becomes a number in a vector
- A text word: a position in a vocabulary list becomes a vector dimension
- A house: bedrooms, bathrooms, square footage become vector dimensions

## Key vector operations

**Addition**: `[1, 2] + [3, 4] = [4, 6]`  
Add corresponding elements. Represents combining two data signals.

**Scalar multiplication**: `2 × [1, 2] = [2, 4]`  
Scale every element. Represents amplifying or dampening a signal.

**Dot product**: `[1, 2] · [3, 4] = (1×3) + (2×4) = 11`  
Measures how much two vectors point in the same direction. Used in every neural network layer.

## Vector length (norm)
The length of vector `v = [a, b]` is: `||v|| = √(a² + b²)`

This is the Euclidean distance from the origin.

## Cosine similarity
Two vectors are similar if they point in the same direction:
```
similarity = (v · w) / (||v|| × ||w||)
```
This is fundamental to text similarity and recommendation systems.
""",
                    },
                ],
            },
            {
                "title": "Probability for AI",
                "description": "Handle uncertainty with probability — the language of AI reasoning.",
                "sequence_order": 2,
                "lessons": [
                    {
                        "title": "Probability Basics — Reasoning Under Uncertainty",
                        "lesson_type": LessonType.theory,
                        "sequence_order": 1,
                        "estimated_minutes": 20,
                        "xp_reward": 15,
                        "content": """# Probability Basics — Reasoning Under Uncertainty

AI systems don't deal in certainties — they deal in probabilities. Understanding probability is essential.

## What is probability?
Probability is a number between 0 and 1 that measures how likely an event is:
- P = 0: impossible
- P = 0.5: equally likely either way
- P = 1: certain

## Why AI needs probability
- A spam filter says "this email is 93% likely to be spam"
- A medical AI says "this scan is 71% likely to show a tumor"
- An image classifier says "this is 88% a cat, 10% a fox, 2% other"

These are probability distributions over possible outcomes.

## Conditional probability
P(A | B) = "the probability of A given that B is already true"

Example: P(email is spam | email contains "lottery") is high.

This is the basis of Bayes' theorem, which underlies many AI algorithms:

```
P(A|B) = P(B|A) × P(A) / P(B)
```

## The normal distribution
Most real-world measurements cluster around a mean and spread out symmetrically. This bell curve appears constantly in statistics and AI.

## Key insight
When an AI makes a prediction, it is really outputting a probability distribution. Understanding this helps you interpret AI outputs correctly.
""",
                    },
                ],
            },
        ],
    },
    {
        "slug": "python-for-ai",
        "title": "Python for AI",
        "tagline": "Learn the programming language of modern AI and data science.",
        "description": (
            "Learn Python from scratch with a focus on AI and data science applications. "
            "Cover Python syntax, NumPy, Pandas, and Matplotlib through hands-on coding exercises. "
            "No prior programming experience required."
        ),
        "icon": "🐍",
        "color": "#2D6A4F",
        "difficulty": DifficultyLevel.beginner,
        "sequence_order": 3,
        "estimated_hours": 20,
        "modules": [
            {
                "title": "Python Fundamentals",
                "description": "Variables, data types, control flow, functions.",
                "sequence_order": 1,
                "lessons": [
                    {
                        "title": "Your First Python Program",
                        "lesson_type": LessonType.coding,
                        "sequence_order": 1,
                        "estimated_minutes": 20,
                        "xp_reward": 20,
                        "content": """# Your First Python Program

Python is the most widely used language for AI and data science.

## Why Python for AI?
- Clean, readable syntax designed for humans
- Huge ecosystem of AI libraries (NumPy, Pandas, scikit-learn, TensorFlow, PyTorch)
- Massive community and resources
- Used by researchers and industry professionals

## Writing your first program

```python
# This is a comment — Python ignores it
print("Hello, AI World!")
```

The `print()` function outputs text to the screen.

## Variables — storing information

```python
name = "AIPath"           # a string (text)
version = 1.0             # a float (decimal number)
lessons_completed = 0     # an integer (whole number)
is_learning = True        # a boolean (True or False)

print(name)               # → AIPath
print(version)            # → 1.0
print(lessons_completed)  # → 0
```

## Arithmetic

```python
x = 10
y = 3

print(x + y)   # → 13 (addition)
print(x - y)   # → 7  (subtraction)
print(x * y)   # → 30 (multiplication)
print(x / y)   # → 3.333... (division)
print(x // y)  # → 3  (floor division)
print(x % y)   # → 1  (remainder / modulo)
print(x ** y)  # → 1000 (exponentiation)
```

## Lists — storing multiple values

```python
scores = [85, 92, 78, 95, 88]
print(scores[0])        # → 85 (first element)
print(scores[-1])       # → 88 (last element)
print(len(scores))      # → 5 (length)
print(sum(scores))      # → 438
print(sum(scores) / len(scores))  # → 87.6 (average)
```

## Your exercise
Try writing a program that:
1. Stores your name in a variable
2. Stores your age in a variable  
3. Prints: "My name is [name] and I am [age] years old."
""",
                    },
                ],
            },
        ],
    },
    {
        "slug": "machine-learning",
        "title": "Machine Learning",
        "tagline": "Build models that learn from data to make predictions.",
        "description": (
            "Learn the core machine learning algorithms, model training workflows, and evaluation techniques. "
            "Implement classification, regression, and clustering using scikit-learn with hands-on experiments. "
            "Understand when to use each algorithm and how to evaluate your results."
        ),
        "icon": "⚙️",
        "color": "#E87545",
        "difficulty": DifficultyLevel.intermediate,
        "sequence_order": 4,
        "estimated_hours": 25,
        "modules": [
            {
                "title": "The Machine Learning Workflow",
                "description": "Understand the end-to-end process of building an ML model.",
                "sequence_order": 1,
                "lessons": [
                    {
                        "title": "From Raw Data to Predictions — The ML Pipeline",
                        "lesson_type": LessonType.theory,
                        "sequence_order": 1,
                        "estimated_minutes": 30,
                        "xp_reward": 25,
                        "content": """# From Raw Data to Predictions — The ML Pipeline

Every machine learning project follows a similar pipeline. Understanding this process is essential before writing a single line of code.

## The ML Pipeline

```
Problem Definition
      ↓
Data Collection
      ↓
Exploratory Data Analysis (EDA)
      ↓
Data Preprocessing
      ↓
Feature Engineering
      ↓
Model Selection
      ↓
Training
      ↓
Evaluation
      ↓
Deployment
      ↓
Monitoring
```

## Step 1 — Problem Definition
Before touching data, ask:
- What decision are we trying to make?
- Is this a classification or regression problem?
- What does success look like (metric)?
- Is ML the right tool for this problem?

## Step 2 — Data Collection
Data quality determines model quality. Sources:
- Internal databases
- Public datasets (UCI ML Repository, Kaggle, Hugging Face)
- APIs
- Web scraping (with appropriate permissions)
- Surveys and experiments

## Step 3 — Exploratory Data Analysis (EDA)
Before modeling, understand your data:
```python
import pandas as pd

df = pd.read_csv("data.csv")
print(df.shape)         # (rows, columns)
print(df.dtypes)        # column data types
print(df.describe())    # statistics: mean, std, min, max
print(df.isnull().sum())# missing values per column
```

## Step 4 — Preprocessing
Real data is messy. Common steps:
- Handle missing values (impute or drop)
- Encode categorical variables (one-hot encoding)
- Scale numerical features (standardization or normalization)
- Split into train/validation/test sets

## Steps 5–10 (covered in later lessons)
Feature engineering, model selection, training, evaluation, deployment, and monitoring each deserve their own lesson.

## The most important rule
**Always evaluate on data the model has never seen.** Measuring performance on training data tells you nothing about how the model will perform in the real world.
""",
                    },
                ],
            },
            {
                "title": "Classification",
                "description": "Build models that predict categories from data.",
                "sequence_order": 2,
                "lessons": [
                    {
                        "title": "Decision Trees — Learning Decision Rules",
                        "lesson_type": LessonType.theory,
                        "sequence_order": 1,
                        "estimated_minutes": 25,
                        "xp_reward": 20,
                        "content": """# Decision Trees — Learning Decision Rules

Decision trees are one of the most intuitive and interpretable machine learning models.

## The idea
A decision tree makes predictions by asking a series of yes/no questions about the input features, following a tree structure to reach a decision.

## Example: Will it rain today?
```
Is humidity > 80%?
├── Yes → Is it cloudy?
│         ├── Yes → RAIN (prediction)
│         └── No → NO RAIN
└── No → NO RAIN
```

## How the tree is built
The algorithm chooses which feature to split on at each node by maximizing **information gain** — the reduction in uncertainty about the target class.

## Strengths
- Highly interpretable — you can explain every prediction
- Works with both numerical and categorical data
- Requires little preprocessing
- Handles non-linear relationships

## Weaknesses
- Prone to overfitting (learning the training data too specifically)
- Sensitive to small data changes
- Not the best raw accuracy vs. ensemble methods

## Overfitting and solutions
If a tree grows too deep, it memorizes training examples rather than generalizing.

Solutions:
- **Max depth**: limit how deep the tree can grow
- **Min samples per leaf**: require a minimum number of examples at leaf nodes
- **Pruning**: remove branches that don't improve validation performance

## In scikit-learn

```python
from sklearn.tree import DecisionTreeClassifier
from sklearn.datasets import load_iris

X, y = load_iris(return_X_y=True)
clf = DecisionTreeClassifier(max_depth=3)
clf.fit(X_train, y_train)
accuracy = clf.score(X_test, y_test)
```

The Experiment Studio lets you configure and train a decision tree interactively without writing code.
""",
                    },
                ],
            },
        ],
    },
    {
        "slug": "deep-learning",
        "title": "Deep Learning",
        "tagline": "Understand and build neural networks that power modern AI.",
        "description": (
            "Explore artificial neural networks from perceptrons to deep convolutional and transformer architectures. "
            "Understand backpropagation, activation functions, training dynamics, and regularization. "
            "Implement networks using TensorFlow/Keras."
        ),
        "icon": "🔗",
        "color": "#1B4F72",
        "difficulty": DifficultyLevel.intermediate,
        "sequence_order": 5,
        "estimated_hours": 30,
        "modules": [
            {
                "title": "Neural Network Fundamentals",
                "description": "Perceptrons, layers, activation functions, and forward propagation.",
                "sequence_order": 1,
                "lessons": [
                    {
                        "title": "The Perceptron — The Simplest Neural Unit",
                        "lesson_type": LessonType.theory,
                        "sequence_order": 1,
                        "estimated_minutes": 25,
                        "xp_reward": 20,
                        "content": """# The Perceptron — The Simplest Neural Unit

The perceptron is the building block of every neural network.

## Biological inspiration
Neurons in the brain receive signals from other neurons, process them, and fire (or not) based on the total incoming signal. The perceptron is a simplified mathematical model of this.

## The perceptron formula

```
output = activation(w₁x₁ + w₂x₂ + ... + wₙxₙ + bias)
```

Where:
- **x₁, x₂, ..., xₙ** are the input features
- **w₁, w₂, ..., wₙ** are the learned weights
- **bias** is a learned offset term
- **activation** is a non-linear function

## What the weights mean
Larger weight → that input is more important for the prediction.
Negative weight → that input works against the prediction.

## Activation functions
Without activation functions, stacking layers just produces a linear function — no matter how deep the network.

| Function | Formula | Use |
|----------|---------|-----|
| ReLU | max(0, x) | Hidden layers (most common) |
| Sigmoid | 1/(1+e⁻ˣ) | Binary classification output |
| Softmax | exp(xᵢ)/Σexp(xⱼ) | Multi-class output |
| Tanh | (eˣ-e⁻ˣ)/(eˣ+e⁻ˣ) | Hidden layers (some models) |

## From one neuron to a network
Stack many perceptrons in layers:
- **Input layer**: receives the raw features
- **Hidden layers**: learn intermediate representations
- **Output layer**: produces the prediction

The depth (number of hidden layers) is what makes "deep" learning deep.
""",
                    },
                ],
            },
        ],
    },
    {
        "slug": "natural-language-processing",
        "title": "Natural Language Processing",
        "tagline": "Teach machines to understand, generate, and reason with text.",
        "description": (
            "Understand how computers process human language. Cover text preprocessing, classical NLP, "
            "word embeddings, sequence models, and transformer-based language understanding. "
            "Build practical text classification and sentiment analysis systems."
        ),
        "icon": "💬",
        "color": "#6C3483",
        "difficulty": DifficultyLevel.intermediate,
        "sequence_order": 6,
        "estimated_hours": 20,
        "modules": [
            {
                "title": "Text Preprocessing",
                "description": "Prepare raw text for machine learning.",
                "sequence_order": 1,
                "lessons": [
                    {
                        "title": "From Raw Text to Features",
                        "lesson_type": LessonType.theory,
                        "sequence_order": 1,
                        "estimated_minutes": 20,
                        "xp_reward": 15,
                        "content": """# From Raw Text to Features

Text is unstructured data. Before machine learning can process it, we must convert it into numerical features.

## The challenge
Computers don't understand words — they understand numbers. We must bridge this gap.

## Common preprocessing steps

**1. Tokenization** — split text into individual tokens (words or subwords)
```python
text = "Machine learning is fascinating!"
tokens = text.split()
# → ['Machine', 'learning', 'is', 'fascinating!']
```

**2. Lowercasing**
```python
tokens = [t.lower() for t in tokens]
# → ['machine', 'learning', 'is', 'fascinating!']
```

**3. Punctuation removal**
```python
import string
tokens = [t.translate(str.maketrans('', '', string.punctuation)) for t in tokens]
# → ['machine', 'learning', 'is', 'fascinating']
```

**4. Stop word removal** — remove common words that carry little meaning
```python
stop_words = {'is', 'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at'}
tokens = [t for t in tokens if t not in stop_words]
# → ['machine', 'learning', 'fascinating']
```

**5. Stemming / Lemmatization** — reduce words to their base form
- "running" → "run", "studies" → "study"

## Bag of Words (BoW)
Represent a document as a count of each word:
```
"I love AI. AI is great." 
→ {'i': 1, 'love': 1, 'ai': 2, 'is': 1, 'great': 1}
→ [1, 1, 2, 1, 1]  (as a vector over the vocabulary)
```

Simple but loses word order and context.

## TF-IDF
Weight words by their importance: common across all documents (like "the") get low weight; rare but meaningful words get high weight.

```
TF-IDF(word, doc) = TF(word, doc) × IDF(word)
```

## Beyond BoW — word embeddings (covered in a later lesson)
Modern NLP uses embeddings that capture semantic meaning, not just counts.
""",
                    },
                ],
            },
        ],
    },
    {
        "slug": "generative-ai",
        "title": "Generative AI",
        "tagline": "Understand and work with AI that creates text, images, and more.",
        "description": (
            "Explore generative models including large language models, image generation, and multimodal AI. "
            "Understand prompting, fine-tuning concepts, evaluation, and responsible use of generative systems."
        ),
        "icon": "✨",
        "color": "#C0392B",
        "difficulty": DifficultyLevel.intermediate,
        "sequence_order": 7,
        "estimated_hours": 18,
        "modules": [
            {
                "title": "Large Language Models",
                "description": "How LLMs work and how to use them effectively.",
                "sequence_order": 1,
                "lessons": [
                    {
                        "title": "What is a Large Language Model?",
                        "lesson_type": LessonType.theory,
                        "sequence_order": 1,
                        "estimated_minutes": 25,
                        "xp_reward": 20,
                        "content": """# What is a Large Language Model?

Large Language Models (LLMs) are the foundation of modern AI assistants like ChatGPT and Gemini.

## The core task: next token prediction
LLMs are trained on a deceptively simple task:
> Given the words so far, predict the next word.

Trained on billions of documents from the internet, books, and code, the model learns an extraordinary amount about language, facts, reasoning, and style.

## Architecture: The Transformer
LLMs are built on the **Transformer architecture** (2017), which uses a mechanism called **self-attention** to understand relationships between all words in a sequence simultaneously.

Unlike previous sequential models (RNNs), Transformers can be highly parallelized and trained on massive datasets.

## Scale is the key
"Large" in LLM refers to:
- **Parameters**: modern LLMs have billions of learned numerical values
- **Training data**: trillions of tokens
- **Compute**: thousands of GPUs for weeks or months

Scaling these three dimensions together leads to emergent capabilities not seen in smaller models.

## What LLMs can do
- Summarize documents
- Answer questions
- Translate languages
- Write and explain code
- Generate creative writing
- Reason through multi-step problems

## What LLMs cannot do (reliably)
- Access real-time information (without tools)
- Always produce factually accurate outputs
- Consistently perform precise arithmetic
- Understand their own limitations

## The hallucination problem
LLMs generate plausible-sounding text, but they can confidently produce incorrect information. This is called **hallucination**.

Responsible use requires:
- Verifying important factual claims
- Not relying on LLMs for high-stakes decisions without human oversight
- Understanding the model's known limitations
""",
                    },
                ],
            },
        ],
    },
    {
        "slug": "retrieval-augmented-generation",
        "title": "Retrieval-Augmented Generation",
        "tagline": "Ground AI responses in real knowledge with RAG.",
        "description": (
            "Learn to build systems that retrieve relevant documents and use them to ground LLM responses. "
            "Implement vector databases, embedding models, retrieval pipelines, and grounded question answering."
        ),
        "icon": "🔍",
        "color": "#117A65",
        "difficulty": DifficultyLevel.advanced,
        "sequence_order": 8,
        "estimated_hours": 15,
        "modules": [
            {
                "title": "RAG Fundamentals",
                "description": "Understand why RAG exists and how it works.",
                "sequence_order": 1,
                "lessons": [
                    {
                        "title": "Why RAG? — The Problem with LLM Memory",
                        "lesson_type": LessonType.theory,
                        "sequence_order": 1,
                        "estimated_minutes": 20,
                        "xp_reward": 20,
                        "content": """# Why RAG? — The Problem with LLM Memory

LLMs are powerful, but they have a fundamental limitation: they only know what was in their training data.

## The core problems with vanilla LLMs

**1. Knowledge cutoff**
LLMs stop learning after training. They know nothing about events after their cutoff date.

**2. Hallucination**
When asked about specific facts they don't know, LLMs often generate plausible-sounding but incorrect answers.

**3. No access to private documents**
An LLM trained on public data has no access to your organization's internal documents, your personal notes, or proprietary research.

## The RAG solution

Retrieval-Augmented Generation (RAG) gives LLMs access to an external knowledge base at inference time.

## How RAG works

```
User question
      ↓
Embed the question (convert to vector)
      ↓
Search vector database for similar document chunks
      ↓
Retrieve top-k relevant chunks
      ↓
Construct prompt: [Retrieved Context] + [User Question]
      ↓
LLM generates answer grounded in retrieved context
      ↓
Return answer + source references
```

## Why this works
Instead of relying on the model's parametric memory (trained weights), we provide the relevant information directly in the prompt. The model's job becomes summarization and reasoning, not recall.

## Key components
- **Document store**: your knowledge base (PDFs, markdown files, database records)
- **Embedding model**: converts text chunks to dense vectors
- **Vector database**: stores and indexes embeddings for fast similarity search
- **LLM**: generates grounded responses from retrieved context

## AIPath uses RAG
The AI Tutor in AIPath uses a RAG pipeline with your uploaded documents. When you upload course notes, the tutor can answer questions specifically about your materials.
""",
                    },
                ],
            },
        ],
    },
    {
        "slug": "ai-agents",
        "title": "AI Agents",
        "tagline": "Build AI systems that reason, plan, and use tools autonomously.",
        "description": (
            "Understand agentic AI — systems that use reasoning, planning, memory, and tool use to complete "
            "complex multi-step tasks. Build simple agents, understand tool calling, and explore multi-agent systems."
        ),
        "icon": "🤖",
        "color": "#A93226",
        "difficulty": DifficultyLevel.advanced,
        "sequence_order": 9,
        "estimated_hours": 15,
        "modules": [
            {
                "title": "What is an AI Agent?",
                "description": "Understand the components and capabilities of agentic AI systems.",
                "sequence_order": 1,
                "lessons": [
                    {
                        "title": "From Chatbots to Agents — A Fundamental Shift",
                        "lesson_type": LessonType.theory,
                        "sequence_order": 1,
                        "estimated_minutes": 20,
                        "xp_reward": 20,
                        "content": """# From Chatbots to Agents — A Fundamental Shift

Traditional chatbots respond to a single message with a single reply. AI agents are fundamentally different.

## The key distinction

**Chatbot**: User asks → Model responds → Done.

**Agent**: User gives a goal → Agent plans → Agent takes actions → Agent observes results → Agent continues until goal is achieved.

## The four core capabilities of an agent

**1. Reasoning**
Agents use an LLM to reason about the current state and decide what to do next.

**2. Planning**
Agents break complex goals into sequences of subtasks.

**3. Memory**
- **Short-term**: the conversation / scratchpad
- **Long-term**: external databases, vector stores

**4. Tool use**
Agents can call external tools: web search, calculators, code interpreters, APIs, databases.

## The ReAct pattern
A common agent reasoning pattern:
```
Thought: What do I need to do next?
Action: [call a tool]
Observation: [tool result]
Thought: What does this mean?
Action: [next tool call or final answer]
```

## Example: Research agent
Task: "Summarize recent research on transformer efficiency."

```
Thought: I need to find recent papers on this topic.
Action: web_search("transformer efficiency 2024 research")
Observation: [search results]
Thought: I found 5 relevant papers. Let me read the most cited ones.
Action: fetch_url("https://arxiv.org/abs/...")
Observation: [paper content]
Thought: I have enough context to write a summary.
Answer: "Recent research on transformer efficiency focuses on..."
```

## Challenges with agents
- Agents can make mistakes and compound them over multiple steps
- Tool failures can derail the agent
- Agents require clear task specifications
- Safety and sandboxing are critical (especially for code-executing agents)
""",
                    },
                ],
            },
        ],
    },
    {
        "slug": "ai-deployment",
        "title": "AI Deployment",
        "tagline": "Take AI models from notebooks to production systems.",
        "description": (
            "Learn to deploy, serve, monitor, and maintain ML models in production. "
            "Cover model serialization, REST API serving, containerization, monitoring, and MLOps principles."
        ),
        "icon": "🚀",
        "color": "#2E4057",
        "difficulty": DifficultyLevel.advanced,
        "sequence_order": 10,
        "estimated_hours": 15,
        "modules": [
            {
                "title": "Serving ML Models",
                "description": "Make your trained models available to users through APIs.",
                "sequence_order": 1,
                "lessons": [
                    {
                        "title": "From Notebook to API — Serving a Model with FastAPI",
                        "lesson_type": LessonType.coding,
                        "sequence_order": 1,
                        "estimated_minutes": 35,
                        "xp_reward": 30,
                        "content": """# From Notebook to API — Serving a Model with FastAPI

Training a model is only half the job. Making it useful requires serving it as an API.

## The deployment gap
Most ML tutorials end when the model achieves good accuracy. But a model sitting in a Jupyter notebook helps nobody. Deployment is what creates value.

## Step 1: Save your trained model

```python
import joblib
from sklearn.ensemble import RandomForestClassifier

# After training...
clf = RandomForestClassifier()
clf.fit(X_train, y_train)

# Save to disk
joblib.dump(clf, "model.joblib")
```

## Step 2: Create a FastAPI service

```python
from fastapi import FastAPI
from pydantic import BaseModel
import joblib
import numpy as np

app = FastAPI(title="My ML Model API")
model = joblib.load("model.joblib")

class PredictionRequest(BaseModel):
    features: list[float]

class PredictionResponse(BaseModel):
    prediction: int
    probability: float

@app.post("/predict", response_model=PredictionResponse)
def predict(request: PredictionRequest):
    X = np.array(request.features).reshape(1, -1)
    prediction = model.predict(X)[0]
    probability = model.predict_proba(X).max()
    return PredictionResponse(prediction=int(prediction), probability=float(probability))
```

## Step 3: Run the API

```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

Visit http://localhost:8000/docs to see the interactive API documentation.

## Step 4: Test your API

```bash
curl -X POST "http://localhost:8000/predict" \\
     -H "Content-Type: application/json" \\
     -d '{"features": [5.1, 3.5, 1.4, 0.2]}'
```

## Production considerations
- Input validation (what happens if the input is wrong shape?)
- Error handling (what if the model fails?)
- Authentication (who can call this API?)
- Monitoring (is the model performing well over time?)
- Scaling (what if 10,000 requests per second come in?)

Each of these is a major topic in MLOps.
""",
                    },
                ],
            },
        ],
    },
    {
        "slug": "computer-vision",
        "title": "Computer Vision",
        "tagline": "Teach machines to see, analyze, and understand the visual world.",
        "description": (
            "Explore digital images as matrices, convolution kernels, edge detection, "
            "Convolutional Neural Networks (CNNs), feature maps, and transfer learning with modern vision models."
        ),
        "icon": "👁️",
        "color": "#1F4E5B",
        "difficulty": DifficultyLevel.intermediate,
        "sequence_order": 5,
        "estimated_hours": 12,
        "modules": [
            {
                "title": "Images as Data & Convolutions",
                "description": "Understand digital pixels, color channels, spatial filters, and edge detection.",
                "sequence_order": 1,
                "lessons": [
                    {
                        "title": "Pixels, Channels, and Spatial Filters",
                        "lesson_type": LessonType.theory,
                        "sequence_order": 1,
                        "estimated_minutes": 25,
                        "xp_reward": 20,
                        "content": """# Pixels, Channels, and Spatial Filters

To a computer, an image is simply a multidimensional grid of numbers.

## 1. The Structure of an Image
- **Grayscale image:** A 2D matrix of shape `(Height, Width)`, where each value represents brightness from 0 (black) to 255 (white).
- **RGB image:** A 3D tensor of shape `(Height, Width, 3)`, with channels for Red, Green, and Blue.

## 2. Convolution: The Core Operation of Vision AI
A **kernel** (or filter) is a small matrix (e.g., 3x3) that slides across the image. At each location, it computes the dot product between the kernel weights and the image patch:

$$S(i, j) = (I * K)(i, j) = \\sum_m \\sum_n I(i - m, j - n) K(m, n)$$

### What Kernels Do:
- **Blurring (Gaussian):** Averages neighboring pixels to remove high-frequency noise.
- **Edge Detection (Sobel):** Computes spatial derivatives to highlight vertical and horizontal boundaries.
- **Sharpening:** Enhances local contrast across transitions.

## 3. Hands-on in the Experiment Studio
You can interactively change kernel weights and observe how feature maps respond in the **Experiment Studio (Computer Vision mode)**!
""",
                    },
                    {
                        "title": "Convolutional Neural Networks (CNNs) Explained",
                        "lesson_type": LessonType.theory,
                        "sequence_order": 2,
                        "estimated_minutes": 30,
                        "xp_reward": 25,
                        "content": """# Convolutional Neural Networks (CNNs) Explained

Why don't we use standard dense neural networks for images?

## The Parameter Explosion
A tiny 256x256 color image has $256 \\times 256 \\times 3 = 196,608$ values!
If the first hidden layer has 1,000 neurons, a dense layer would require nearly **200 million parameters**. Dense networks also fail to respect spatial invariance: a cat in the top-left corner should be recognized the same as a cat in the bottom-right.

## The CNN Architecture:
1. **Convolutional Layers:** Learn local feature detectors that share weights across the entire image.
2. **Activation (ReLU):** Introduces non-linear decision boundaries.
3. **Pooling Layers (MaxPool):** Downsamples spatial dimensions while preserving the strongest detected features.
4. **Dense Classification Head:** Maps high-level visual features to class probabilities.

```
Input Image -> [Conv + ReLU] -> [MaxPool] -> [Conv + ReLU] -> [MaxPool] -> [Flatten] -> [Dense] -> Predictions
```

Modern architectures like ResNet, EfficientNet, and MobileNet build on these core principles.
""",
                    },
                ],
            },
        ],
    },
    {
        "slug": "large-language-models",
        "title": "Large Language Models",
        "tagline": "Architecture, pre-training, instruction-tuning, and prompt engineering.",
        "description": (
            "Dive deep into the mechanics of Large Language Models (LLMs). "
            "Master self-attention, next-token prediction, tokenization (BPE), RLHF, and effective prompt engineering techniques."
        ),
        "icon": "💬",
        "color": "#D35400",
        "difficulty": DifficultyLevel.intermediate,
        "sequence_order": 8,
        "estimated_hours": 14,
        "modules": [
            {
                "title": "How LLMs Work",
                "description": "Next-token prediction, the transformer self-attention mechanism, and training stages.",
                "sequence_order": 1,
                "lessons": [
                    {
                        "title": "Next-Token Prediction & The Transformer Architecture",
                        "lesson_type": LessonType.theory,
                        "sequence_order": 1,
                        "estimated_minutes": 30,
                        "xp_reward": 25,
                        "content": """# Next-Token Prediction & The Transformer Architecture

At the most fundamental level, modern Large Language Models (LLMs) are trained on one objective:

$$\\max_\\theta \\sum_{t=1}^T \\log P_\\theta(w_t \\mid w_1, w_2, \\dots, w_{t-1})$$

Given all previous tokens, predict probability distribution over the entire vocabulary for the next token.

## The Self-Attention Revolution
Before Transformers (Vaswani et al., 2017), recurrent networks (RNNs) processed text word-by-word sequentially.
Transformers process all tokens simultaneously using **Scaled Dot-Product Attention**:

$$\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right) V$$

- **Queries ($Q$):** What this token is looking for.
- **Keys ($K$):** What this token contains or advertises.
- **Values ($V$):** The actual informational content passed forward.

## The Three Training Stages:
1. **Pre-training:** Unsupervised learning on trillions of tokens of web text, code, and books to build world knowledge and grammar.
2. **Instruction Fine-Tuning (SFT):** Supervised training on curated question-answer demonstrations.
3. **Alignment (RLHF / DPO):** Reinforcement Learning from Human Feedback to make responses helpful, harmless, and accurate.
""",
                    },
                    {
                        "title": "Prompt Engineering & Temperature Controls",
                        "lesson_type": LessonType.experiment,
                        "sequence_order": 2,
                        "estimated_minutes": 25,
                        "xp_reward": 20,
                        "content": """# Prompt Engineering & Temperature Controls

How you talk to an LLM directly influences the quality and structure of its output.

## Key Hyperparameters:
- **Temperature ($T$):** Controls the randomness of the softmax distribution:
  $$P(w_i) = \\frac{\\exp(z_i / T)}{\\sum_j \\exp(z_j / T)}$$
  - Low temperature ($0.0 - 0.2$): Deterministic, repeatable, ideal for code generation and mathematical reasoning.
  - High temperature ($0.7 - 1.2$): Creative, varied vocabulary, ideal for brainstorming and storytelling.
- **Top-P (Nucleus Sampling):** Samples only from the smallest set of tokens whose cumulative probability exceeds $P$.

## Core Prompt Techniques:
1. **Few-Shot Prompting:** Providing 2-3 examples before asking the target question.
2. **Chain of Thought (CoT):** Asking the model to "Think step-by-step before answering".
3. **Role Specification:** Framing the agent persona (e.g. "You are an expert Python data scientist...").

Try testing temperature variations directly in the **AI Tutor** and **Experiment Studio**!
""",
                    },
                ],
            },
        ],
    },
    {
        "slug": "capstone-projects",
        "title": "Capstone Projects",
        "tagline": "Apply your knowledge by building end-to-end practical AI systems.",
        "description": (
            "Complete guided, portfolio-grade capstone projects spanning computer vision, "
            "natural language processing, recommendation systems, and autonomous agent workflows."
        ),
        "icon": "🏆",
        "color": "#8E44AD",
        "difficulty": DifficultyLevel.advanced,
        "sequence_order": 12,
        "estimated_hours": 20,
        "modules": [
            {
                "title": "Portfolio Capstones",
                "description": "Guided milestone-driven implementation projects with starter code and verification.",
                "sequence_order": 1,
                "lessons": [
                    {
                        "title": "Architecting End-to-End AI Systems",
                        "lesson_type": LessonType.theory,
                        "sequence_order": 1,
                        "estimated_minutes": 25,
                        "xp_reward": 25,
                        "content": """# Architecting End-to-End AI Systems

A real-world AI product involves far more than fitting a model in memory.

## The Production AI Stack:
1. **Data Ingestion & Quality Layer:** Cleaning, validating schemas, handling missing values.
2. **Feature Engineering / Representation:** Vectorizing, normalizing, or generating embeddings.
3. **Model Training & Validation:** Tracking metrics across train/validation/test splits.
4. **Inference Serving:** Fast REST or streaming endpoints (e.g., FastAPI).
5. **Monitoring & Drift Detection:** Tracking data drift, concept drift, and latency.

## Available Capstone Projects in AIPath:
- **Image Classifier:** MobileNetV2 transfer learning with data augmentation.
- **Spam Detector:** Multinomial Naive Bayes with TF-IDF text features.
- **Sentiment Analyzer:** Logistic regression classifier on consumer reviews.
- **Recommendation Engine:** Content-based similarity engine using cosine distance.
- **RAG Document Assistant:** Multi-document retrieval with citation references.
- **Simple ReAct AI Agent:** Autonomous tool-calling workflow.

Navigate to the **Projects** tab in the navigation bar to start your capstone workspace!
""",
                    },
                ],
            },
        ],
    },
]


def seed_curriculum(db: Session) -> None:
    """
    Seed the database with the sample curriculum.
    Idempotent — skips courses that already exist.
    """
    logger.info("Starting curriculum seed...")
    for course_data in SAMPLE_CURRICULUM:
        # Check if course already exists
        existing = db.query(Course).filter(Course.slug == course_data["slug"]).first()
        if existing:
            logger.info(f"Course '{course_data['slug']}' already exists, skipping.")
            continue

        modules_data = course_data.pop("modules", [])
        course = Course(
            **course_data,
            is_published=True,
        )
        db.add(course)
        db.flush()

        for module_data in modules_data:
            lessons_data = module_data.pop("lessons", [])
            module = Module(
                course_id=course.id,
                **module_data,
                is_published=True,
            )
            db.add(module)
            db.flush()

            for lesson_data in lessons_data:
                lesson = Lesson(
                    module_id=module.id,
                    **lesson_data,
                    is_published=True,
                )
                db.add(lesson)

        logger.info(f"Seeded course: {course.title}")

    # Seed assessments if none exist
    from app.models import Assessment, AssessmentQuestion
    if db.query(Assessment).count() == 0:
        logger.info("Seeding sample assessments...")
        ai_foundations_course = db.query(Course).filter(Course.slug == "ai-foundations").first()
        ml_course = db.query(Course).filter(Course.slug == "machine-learning").first()

        assessments_to_seed = [
            {
                "title": "AI Foundations Comprehension Quiz",
                "description": "Test your grasp of core artificial intelligence paradigms, narrow vs general AI, and learning mechanisms.",
                "course_id": ai_foundations_course.id if ai_foundations_course else None,
                "assessment_type": "quiz",
                "pass_score": 0.6,
                "time_limit_minutes": 15,
                "is_published": True,
                "questions": [
                    {
                        "question_text": "Which of the following is an example of Narrow AI?",
                        "options_json": json.dumps(["A chess engine like Stockfish", "A sentient robot capable of human consciousness", "A system that can perform any human job with zero training", "A general intelligence that understands philosophy"]),
                        "correct_answer": "A chess engine like Stockfish",
                        "explanation": "Narrow AI is designed and trained for one specific domain or task, such as playing chess or classifying emails.",
                        "points": 1,
                        "sequence_order": 1,
                    },
                    {
                        "question_text": "What is the primary role of the training data in machine learning?",
                        "options_json": json.dumps(["It provides examples from which the algorithm learns underlying statistical patterns.", "It supplies the electricity to run the CPU.", "It replaces the need for any algorithmic code.", "It encrypts the database records."]),
                        "correct_answer": "It provides examples from which the algorithm learns underlying statistical patterns.",
                        "explanation": "Machine learning systems discover statistical correlations and mappings directly from historical training data.",
                        "points": 1,
                        "sequence_order": 2,
                    },
                    {
                        "question_text": "Which learning paradigm uses reward signals and penalties rather than explicit input-output pairs?",
                        "options_json": json.dumps(["Reinforcement Learning", "Supervised Learning", "Unsupervised Clustering", "Manual Rule Writing"]),
                        "correct_answer": "Reinforcement Learning",
                        "explanation": "In reinforcement learning, an agent takes actions within an environment to maximize cumulative reward.",
                        "points": 1,
                        "sequence_order": 3,
                    },
                ]
            },
            {
                "title": "Machine Learning Diagnostic & Evaluation Quiz",
                "description": "Assess your understanding of classification metrics, overfitting, and train/test splits.",
                "course_id": ml_course.id if ml_course else None,
                "assessment_type": "quiz",
                "pass_score": 0.6,
                "time_limit_minutes": 20,
                "is_published": True,
                "questions": [
                    {
                        "question_text": "If a cancer detection model has very high precision but low recall, what does that mean?",
                        "options_json": json.dumps([
                            "When it diagnoses cancer it is almost always right, but it fails to detect many real cancer cases.",
                            "It catches all cancer cases, but produces many false alarms.",
                            "The model is completely broken and random.",
                            "It requires double the training time."
                        ]),
                        "correct_answer": "When it diagnoses cancer it is almost always right, but it fails to detect many real cancer cases.",
                        "explanation": "Precision measures positive predictive value (few false positives). Low recall means high false negatives (missing actual cases).",
                        "points": 1,
                        "sequence_order": 1,
                    },
                    {
                        "question_text": "What is overfitting in machine learning?",
                        "options_json": json.dumps([
                            "When a model memorizes noise in the training set and performs poorly on unseen test data.",
                            "When the model's loss function reaches zero instantly without training.",
                            "When the model has too few parameters to learn the underlying trend.",
                            "When the dataset has more columns than rows."
                        ]),
                        "correct_answer": "When a model memorizes noise in the training set and performs poorly on unseen test data.",
                        "explanation": "Overfitting occurs when a high-capacity model fits specific idiosyncrasies or noise of the training data, losing generalization power.",
                        "points": 1,
                        "sequence_order": 2,
                    },
                ]
            }
        ]

        for ass_data in assessments_to_seed:
            questions = ass_data.pop("questions", [])
            ass = Assessment(**ass_data)
            db.add(ass)
            db.flush()
            for q_data in questions:
                q = AssessmentQuestion(assessment_id=ass.id, **q_data)
                db.add(q)
        logger.info("Sample assessments seeded.")

    db.commit()
    logger.info("Curriculum seed complete.")
