/**
 * Capstone Projects Workspace — Guided milestone-driven AI project implementation.
 * Supports starting templates, editing code, testing in sandbox, saving, and submission.
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { projectApi, codeApi } from '../lib/api';

interface CapstoneTemplate {
  id: string;
  icon: string;
  title: string;
  desc: string;
  difficulty: string;
  tags: string[];
  milestones: string[];
  starter_code: string;
}

const PROJECT_TEMPLATES: CapstoneTemplate[] = [
  {
    id: 'image_classifier',
    icon: '🖼️',
    title: 'Image Classifier with Transfer Learning',
    desc: 'Build an image classification model using pre-trained convolutional feature extractors and fine-tune for custom visual categories.',
    difficulty: 'intermediate',
    tags: ['Computer Vision', 'Deep Learning', 'CNN'],
    milestones: [
      '1. Load and inspect image tensor dimensions',
      '2. Apply normalization and spatial data augmentation',
      '3. Extract feature representations using CNN backbone',
      '4. Train dense classification head',
      '5. Evaluate accuracy & confusion matrix on held-out test batch',
    ],
    starter_code: `# AIPath Capstone Project: Image Classifier
import numpy as np
from sklearn.metrics import accuracy_score

# Step 1: Simulate image batch (32 samples, 64x64, 3 channels)
X = np.random.rand(32, 64, 64, 3)
y = np.random.randint(0, 3, size=(32,))

print(f"Loaded {len(X)} image tensors with shape {X[0].shape}")
print(f"Ground truth classes: {np.unique(y)}")

# Step 2: Global average pooling feature extraction
features = X.mean(axis=(1, 2))
print(f"Extracted feature matrix shape: {features.shape}")

# Step 3: Mock linear classification head
weights = np.random.randn(3, 3)
logits = np.dot(features, weights)
preds = np.argmax(logits, axis=1)

print(f"Validation Accuracy: {accuracy_score(y, preds):.2%}")
print("Image classification pipeline milestone complete!")
`,
  },
  {
    id: 'spam_detector',
    icon: '📧',
    title: 'Spam Detector with Naive Bayes',
    desc: 'Classify incoming text messages as spam or legitimate communication using tokenization, TF-IDF vectorization, and probabilistic modeling.',
    difficulty: 'beginner',
    tags: ['NLP', 'Classification', 'Naive Bayes'],
    milestones: [
      '1. Text corpus lowercasing & punctuation removal',
      '2. Vocabulary building & stopword filtering',
      '3. TF-IDF feature matrix transformation',
      '4. Multinomial Naive Bayes model training',
      '5. False-positive rate & precision evaluation',
    ],
    starter_code: `# AIPath Capstone Project: Spam Detector
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import classification_report

emails = [
    "Exclusive lottery winner! Claim your $5000 prize right now!",
    "Quarterly department review scheduled for Thursday 2 PM.",
    "URGENT: Verify your bank credentials immediately via this link.",
    "Could you review the draft of the AIPath research methodology?",
    "Earn easy cash working from home without any experience required!",
    "The assignment submission portal closes tonight at midnight.",
]
labels = [1, 0, 1, 0, 1, 0]  # 1 = Spam, 0 = Legitimate

vec = TfidfVectorizer()
X = vec.fit_transform(emails)

clf = MultinomialNB()
clf.fit(X, labels)

# Test against unseen email
test = ["Win free cash bonus by clicking here"]
pred = clf.predict(vec.transform(test))
print(f"Incoming: '{test[0]}'")
print(f"Classification: {'🚨 SPAM' if pred[0] == 1 else '✅ LEGITIMATE'}")
`,
  },
  {
    id: 'sentiment_analyzer',
    icon: '😊',
    title: 'Product Review Sentiment Analyzer',
    desc: 'Train a machine learning pipeline to classify customer feedback into positive, negative, or neutral sentiment.',
    difficulty: 'beginner',
    tags: ['NLP', 'Classification', 'Sentiment'],
    milestones: [
      '1. Corpus ingestion and exploratory sentiment distribution',
      '2. Text normalization and n-gram extraction',
      '3. Logistic regression classifier training',
      '4. Confidence score threshold calibration',
    ],
    starter_code: `# AIPath Capstone: Sentiment Analyzer
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.linear_model import LogisticRegression

reviews = [
    "AIPath provides clear, engaging, and hands-on AI education!",
    "Terrible customer service and broken code examples.",
    "Helpful lessons, especially the interactive Experiment Studio.",
    "Confusing explanations and missing documentation.",
]
y = [1, 0, 1, 0]  # 1 = Positive, 0 = Negative

vec = CountVectorizer()
X = vec.fit_transform(reviews)

model = LogisticRegression()
model.fit(X, y)

new_review = ["The AI tutor makes difficult concepts very intuitive!"]
prob = model.predict_proba(vec.transform(new_review))[0][1]
print(f"Review: '{new_review[0]}'")
print(f"Positive Sentiment Probability: {prob:.1%}")
`,
  },
  {
    id: 'recommendation_system',
    icon: '🎯',
    title: 'Content-Based AI Course Recommender',
    desc: 'Construct a vector-based recommendation system that calculates student knowledge vectors and matches suitable future curriculum units.',
    difficulty: 'intermediate',
    tags: ['Recommendation', 'Vectors', 'Cosine Similarity'],
    milestones: [
      '1. Formulate multidimensional student skill profiles',
      '2. Build course topic prerequisite and concept vectors',
      '3. Compute pairwise cosine distance matrix',
      '4. Rank and explain Top-K recommendations',
    ],
    starter_code: `# AIPath Capstone: Course Recommendation Engine
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

# Student proficiency: [Foundations, Math, Python, Deep Learning, Vision, NLP]
student = np.array([[0.9, 0.4, 0.8, 0.3, 0.2, 0.7]])

courses = {
    "Deep Learning & CNNs": [0.8, 0.7, 0.85, 0.95, 0.8, 0.4],
    "Python for AI Beginners": [0.95, 0.2, 0.4, 0.1, 0.0, 0.1],
    "Natural Language Processing": [0.8, 0.5, 0.85, 0.3, 0.2, 0.95],
}

print("Computing Personalized Learning Match Scores:")
for name, vec in courses.items():
    sim = cosine_similarity(student, np.array([vec]))[0][0]
    print(f"- {name}: {sim*100:.1f}% Match")
`,
  },
  {
    id: 'rag_assistant',
    icon: '📚',
    title: 'RAG Document Assistant',
    desc: 'Implement a complete retrieval-augmented question answering engine that segments text into vectors and provides grounded citations.',
    difficulty: 'advanced',
    tags: ['RAG', 'LLMs', 'Vector Search'],
    milestones: [
      '1. Raw document text parsing and sanitization',
      '2. Chunk segmentation with sliding overlap',
      '3. Vector embedding and cosine similarity indexing',
      '4. Query-context retrieval matching',
      '5. Grounded synthesis prompt formulation',
    ],
    starter_code: `# AIPath Capstone: RAG Document Assistant
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

knowledge_chunks = [
    "Gradient Descent minimizes loss by taking proportional steps along the negative gradient vector.",
    "Convolutional layers apply spatial filters with shared weights across image patches.",
    "Attention mechanisms compute dot-product alignment between query, key, and value matrices.",
]

query = "How do transformers align words?"
vec = TfidfVectorizer()
X = vec.fit_transform(knowledge_chunks + [query])

scores = cosine_similarity(X[-1:], X[:-1])[0]
best_idx = scores.argmax()

print(f"User Query: '{query}'")
print(f"Top Retrieved Grounded Source (Similarity: {scores[best_idx]:.3f}):")
print(f"Excerpt: '{knowledge_chunks[best_idx]}'")
`,
  },
  {
    id: 'ai_agent',
    icon: '🤖',
    title: 'Autonomous Tool-Using AI Agent',
    desc: 'Develop an agent that executes the ReAct (Reasoning + Acting) loop to decompose multi-step goals and invoke computation tools.',
    difficulty: 'advanced',
    tags: ['Agents', 'ReAct', 'Tool Use'],
    milestones: [
      '1. Define tool schemas and execution dispatchers',
      '2. Formulate step-by-step reasoning prompts',
      '3. Parse thought, action, and observation cycles',
      '4. Halt on goal completion and synthesize response',
    ],
    starter_code: `# AIPath Capstone: ReAct Agent
def calculator(expr):
    return str(eval(expr, {"__builtins__": {}}))

tools = {"calculator": calculator}

goal = "Find the area of a circle with radius 5 (pi * r^2)"
print(f"Goal: {goal}")
print("Step 1 Thought: I need to compute 3.14159 * 5 * 5")
action = "calculator"
result = tools[action]("3.14159 * 25")
print(f"Step 1 Action: {action} -> Observation: {result}")
print(f"Final Output: The circle area is approximately {result} square units.")
`,
  },
];

export function ProjectsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [activeProject, setActiveProject] = useState<any | null>(null);
  const [activeTemplate, setActiveTemplate] = useState<CapstoneTemplate | null>(null);
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  useEffect(() => {
    projectApi.list().then(data => {
      if (Array.isArray(data)) {
        setProjects(data);
        if (data.length > 0) {
          openProject(data[0]);
        }
      }
    }).catch(() => {});
  }, []);

  const openProject = (proj: any) => {
    setActiveProject(proj);
    setCode(proj.code || '');
    setOutput('');
    setSubmitSuccess(null);
    const tpl = PROJECT_TEMPLATES.find(t => t.id === proj.project_type);
    setActiveTemplate(tpl || null);
  };

  const handleStartProject = async (tpl: CapstoneTemplate) => {
    try {
      const created = await projectApi.create({
        title: tpl.title,
        project_type: tpl.id,
        description: tpl.desc,
        code: tpl.starter_code,
      });
      setProjects(prev => [created, ...prev]);
      openProject(created);
    } catch {
      alert('Could not start project.');
    }
  };

  const handleSaveCode = async () => {
    if (!activeProject) return;
    setSaving(true);
    try {
      await projectApi.update(activeProject.id, { code });
      setActiveProject((prev: any) => ({ ...prev, code }));
      alert('✓ Project code saved successfully!');
    } catch {
      alert('Could not save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleRunCode = async () => {
    setRunning(true);
    setOutput('');
    try {
      const res = await codeApi.execute({ code, exercise_id: activeProject?.project_type });
      setOutput(res.output || res.stdout || res.stderr || 'Executed with no output.');
    } catch {
      setOutput('Execution failed. Backend sandbox unreachable.');
    } finally {
      setRunning(false);
    }
  };

  const handleSubmitProject = async () => {
    if (!activeProject) return;
    setSubmitting(true);
    try {
      const res = await projectApi.submit(activeProject.id);
      setActiveProject((prev: any) => ({ ...prev, status: 'completed' }));
      setProjects(prev => prev.map(p => p.id === activeProject.id ? { ...p, status: 'completed' } : p));
      setSubmitSuccess(res.message);
    } catch {
      alert('Failed to submit project.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ background: 'var(--bg)', minHeight: 'calc(100vh - var(--nav-height))' }}>
      {/* Header */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border-light)', padding: 'var(--space-8) 0' }}>
        <div className="container">
          <div className="section-label">Practical Capstone Systems</div>
          <h1 className="page-title">Capstone Project Workspace</h1>
          <p className="page-subtitle" style={{ maxWidth: '640px' }}>
            Build and verify end-to-end practical AI systems. Complete milestones, write Python code, evaluate in the sandbox, and submit for 100 XP.
          </p>
        </div>
      </div>

      <div className="container" style={{ padding: 'var(--space-8) var(--space-6)' }}>
        
        {/* Project Selector Tabs */}
        {projects.length > 0 && (
          <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-6)', overflowX: 'auto', paddingBottom: 'var(--space-2)', alignItems: 'center' }}>
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: '700', marginRight: 'var(--space-2)', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
              Your Projects:
            </span>
            {projects.map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => openProject(p)}
                className={`btn btn-sm ${activeProject?.id === p.id ? 'btn-green' : 'btn-secondary'}`}
                style={{ whiteSpace: 'nowrap' }}
              >
                {p.title}
              </button>
            ))}
          </div>
        )}

        {/* Active Project Workspace */}
        {activeProject ? (
          <div style={{ marginBottom: 'var(--space-12)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
              <div>
                <span className={`badge ${activeProject.status === 'completed' ? 'badge-success' : 'badge-green'}`} style={{ marginBottom: 'var(--space-2)' }}>
                  {activeProject.status === 'completed' ? '✓ Completed' : 'In Progress'}
                </span>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: '700', color: 'var(--text-primary)', margin: 0 }}>
                  {activeProject.title}
                </h2>
              </div>
              <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
                <button onClick={handleSaveCode} disabled={saving} className="btn btn-secondary btn-sm">
                  {saving ? 'Saving...' : '💾 Save Code'}
                </button>
                <button
                  onClick={handleSubmitProject}
                  disabled={submitting || activeProject.status === 'completed'}
                  className="btn btn-primary btn-sm"
                >
                  {activeProject.status === 'completed' ? '✓ Capstone Verified' : submitting ? 'Submitting...' : '🏆 Submit Capstone (+100 XP)'}
                </button>
              </div>
            </div>

            {submitSuccess && (
              <div className="alert alert-success" style={{ marginBottom: 'var(--space-6)' }}>
                🎉 {submitSuccess}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 'var(--space-6)', alignItems: 'start' }}>
              
              {/* Left Column: Milestones */}
              <div className="card" style={{ padding: 'var(--space-5)' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-base)', fontWeight: '700', marginBottom: 'var(--space-3)' }}>
                  Project Milestones
                </h3>
                {activeTemplate?.milestones ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                    {activeTemplate.milestones.map((m, i) => (
                      <div key={i} style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'flex-start' }}>
                        <input type="checkbox" defaultChecked={i === 0 || activeProject.status === 'completed'} style={{ marginTop: '3px' }} />
                        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{m}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Follow the guided starter code comments to complete each section.</p>
                )}

                <div style={{ marginTop: 'var(--space-6)', borderTop: '1px solid var(--border-light)', paddingTop: 'var(--space-4)' }}>
                  <Link to="/tutor" className="btn btn-secondary btn-sm" style={{ width: '100%', textAlign: 'center' }}>
                    🤖 Ask AI Tutor for Guidance
                  </Link>
                </div>
              </div>

              {/* Right Column: Code Editor & Execution */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                  <div style={{ background: 'var(--text-primary)', padding: 'var(--space-3) var(--space-4)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'rgba(243,239,229,0.8)', fontSize: 'var(--text-xs)', fontFamily: 'var(--font-mono)' }}>capstone_pipeline.py</span>
                    <button onClick={handleRunCode} disabled={running} className="btn btn-primary btn-sm" style={{ padding: '4px 12px', fontSize: '11px' }}>
                      {running ? 'Running...' : '▶ Run in Sandbox'}
                    </button>
                  </div>
                  <textarea
                    value={code}
                    onChange={e => setCode(e.target.value)}
                    rows={14}
                    style={{ width: '100%', background: '#172A2A', color: '#D8DFA6', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', padding: 'var(--space-5)', border: 'none', outline: 'none', lineHeight: '1.6' }}
                    spellCheck={false}
                  />
                </div>

                {/* Console Output */}
                {output && (
                  <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div style={{ background: '#101E1E', padding: 'var(--space-2) var(--space-4)', color: 'rgba(243,239,229,0.6)', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                      Execution Output
                    </div>
                    <pre style={{ background: '#0D1717', color: '#B8F0D8', margin: 0, padding: 'var(--space-4)', fontSize: 'var(--text-xs)', fontFamily: 'var(--font-mono)', overflowX: 'auto', whiteSpace: 'pre-wrap' }}>
                      {output}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : null}

        {/* Capstone Project Catalogue */}
        <section>
          <div style={{ marginBottom: 'var(--space-6)' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: '700', color: 'var(--text-primary)', marginBottom: 'var(--space-2)' }}>
              Capstone Templates Catalogue
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', margin: 0 }}>
              Select a project to instantiate a dedicated workspace with milestones and starter code.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--space-6)' }}>
            {PROJECT_TEMPLATES.map(tpl => (
              <div key={tpl.id} className="card card-hover" style={{ padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-3)' }}>{tpl.icon}</div>
                  <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-2)', flexWrap: 'wrap' }}>
                    <span className={`badge badge-${tpl.difficulty}`}>{tpl.difficulty}</span>
                    {tpl.tags.map(t => <span key={t} className="badge badge-muted" style={{ fontSize: '10px' }}>{t}</span>)}
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: '700', color: 'var(--text-primary)', marginBottom: 'var(--space-2)' }}>
                    {tpl.title}
                  </h3>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: 'var(--space-4)' }}>
                    {tpl.desc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleStartProject(tpl)}
                  className="btn btn-green btn-sm"
                  style={{ width: '100%' }}
                >
                  🚀 Open Project Workspace
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
