/**
 * Coding Lab — Guided Python exercises with starter code and AI assistance.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { codeApi } from '../lib/api';

const EXERCISES = [
  {
    id: 'hello-python',
    title: 'Hello Python',
    category: 'Python Basics',
    difficulty: 'beginner',
    description: 'Write your first Python program and explore variables and basic output.',
    starter: `# Your first Python program
# Modify the variables below and run the code

name = "AIPath"
year = 2024
message = f"Hello from {name}, started in {year}!"

print(message)
print("Python version check:", type(name), type(year))

# Try: change the values and add more print statements
`,
    expected: 'Hello from AIPath',
    hints: ['Use the print() function to display output', 'f-strings let you embed variables: f"Hello {name}"'],
  },
  {
    id: 'list-operations',
    title: 'Working with Lists',
    category: 'Python Basics',
    difficulty: 'beginner',
    description: 'Learn to create, access, and manipulate Python lists — the foundation of data science.',
    starter: `# Lists are ordered collections of values
scores = [85, 92, 78, 95, 88, 72, 90]

# Basic operations
print("All scores:", scores)
print("Number of scores:", len(scores))
print("Highest score:", max(scores))
print("Lowest score:", min(scores))
print("Average score:", sum(scores) / len(scores))

# Filtering — find scores above 85
high_scores = [s for s in scores if s > 85]
print("Scores above 85:", high_scores)

# Try: add more scores and find the median
`,
    expected: 'All scores:',
    hints: ['len() gives the length', 'max() and min() work on lists', 'List comprehensions: [x for x in list if condition]'],
  },
  {
    id: 'numpy-basics',
    title: 'NumPy Arrays',
    category: 'NumPy',
    difficulty: 'beginner',
    description: 'NumPy is the foundation of numerical computing in Python. Learn array operations.',
    starter: `import numpy as np

# Creating arrays
arr = np.array([1, 2, 3, 4, 5])
matrix = np.array([[1, 2, 3], [4, 5, 6], [7, 8, 9]])

print("1D array:", arr)
print("Shape:", arr.shape)
print("Mean:", arr.mean())
print("Standard deviation:", arr.std())

print("\\n2D matrix:")
print(matrix)
print("Matrix shape:", matrix.shape)
print("Column means:", matrix.mean(axis=0))

# Element-wise operations (no loop needed!)
print("\\nAll values doubled:", arr * 2)
print("Squared:", arr ** 2)
`,
    expected: '1D array:',
    hints: ['np.array() creates a NumPy array', '.shape gives (rows, cols)', '.mean() and .std() work on arrays', 'Mathematical operations apply to all elements at once'],
  },
  {
    id: 'pandas-dataframe',
    title: 'Pandas DataFrames',
    category: 'Pandas',
    difficulty: 'intermediate',
    description: 'Pandas is used for data manipulation. Learn to create and analyse DataFrames.',
    starter: `import pandas as pd
import numpy as np

# Create a dataset
data = {
    'student': ['Alice', 'Bob', 'Carol', 'David', 'Eve'],
    'quiz_score': [85, 72, 94, 68, 90],
    'experiment_score': [88, 70, 92, 75, 85],
    'hours_studied': [5, 3, 8, 2, 7],
}

df = pd.DataFrame(data)
print("Dataset:")
print(df)
print("\\nSummary statistics:")
print(df.describe())

# Filter students who scored above 80 on both
high_performers = df[(df['quiz_score'] > 80) & (df['experiment_score'] > 80)]
print("\\nHigh performers:")
print(high_performers[['student', 'quiz_score', 'experiment_score']])

# Correlation
print("\\nCorrelation - hours studied vs quiz score:", 
      df['hours_studied'].corr(df['quiz_score']).round(3))
`,
    expected: 'Dataset:',
    hints: ['pd.DataFrame() creates a DataFrame from a dict', '.describe() gives summary statistics', 'Filter with boolean conditions: df[df[col] > value]', '.corr() computes correlation between columns'],
  },
  {
    id: 'sklearn-first-model',
    title: 'Your First ML Model',
    category: 'Machine Learning',
    difficulty: 'intermediate',
    description: 'Train a decision tree on the iris dataset — your first real ML model in code.',
    starter: `from sklearn.datasets import load_iris
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report

# Load data
iris = load_iris()
X, y = iris.data, iris.target
print("Dataset shape:", X.shape)
print("Classes:", iris.target_names)

# Split into training and test sets
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)
print(f"Training samples: {len(X_train)}, Test samples: {len(X_test)}")

# Train the model
clf = DecisionTreeClassifier(max_depth=3, random_state=42)
clf.fit(X_train, y_train)

# Evaluate
y_pred = clf.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)
print(f"\\nAccuracy: {accuracy:.2%}")

print("\\nDetailed report:")
print(classification_report(y_test, y_pred, target_names=iris.target_names))

# Make a prediction
sample = [[5.1, 3.5, 1.4, 0.2]]
prediction = clf.predict(sample)
print(f"\\nPrediction for {sample[0]}: {iris.target_names[prediction[0]]}")
`,
    expected: 'Dataset shape:',
    hints: ['train_test_split() divides data for fair evaluation', '.fit() trains the model', '.predict() makes predictions on new data', 'accuracy_score() measures classification performance'],
  },
];

export function CodingLabPage() {
  const [selected, setSelected] = useState<typeof EXERCISES[0] | null>(null);
  const [code, setCode] = useState('');
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState('');
  const [runDetails, setRunDetails] = useState<{ passed?: boolean; time?: number; errorAnalysis?: string; hints?: string[] } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [hintIndex, setHintIndex] = useState(0);
  const [categoryFilter, setCategoryFilter] = useState('All');

  const categories = ['All', ...Array.from(new Set(EXERCISES.map(e => e.category)))];

  const selectExercise = (ex: typeof EXERCISES[0]) => {
    setSelected(ex);
    setCode(ex.starter);
    setOutput('');
    setRunDetails(null);
    setShowHint(false);
    setHintIndex(0);
  };

  const runCode = async () => {
    if (!code.trim() || running) return;
    setRunning(true);
    setOutput('');
    setRunDetails(null);

    try {
      const res = await codeApi.execute({
        code,
        exercise_id: selected?.id,
        expected_output: selected?.expected,
      });
      setOutput(res.output || res.stdout || res.stderr || 'Code executed with no output.');
      setRunDetails({
        passed: res.passed,
        time: res.execution_time_ms,
        errorAnalysis: res.error_analysis || undefined,
        hints: res.hints || [],
      });
    } catch {
      setOutput('Execution sandbox error: Failed to connect to the backend code sandbox.');
    } finally {
      setRunning(false);
    }
  };

  const filtered = categoryFilter === 'All' ? EXERCISES : EXERCISES.filter(e => e.category === categoryFilter);

  return (
    <div style={{ background: 'var(--bg)', minHeight: 'calc(100vh - var(--nav-height))' }}>
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border-light)', padding: 'var(--space-10) 0 var(--space-8)' }}>
        <div className="container">
          <div className="section-label">Hands-On Coding</div>
          <h1 className="page-title">AI Coding Lab</h1>
          <p className="page-subtitle">Learn Python for AI through guided exercises. Each exercise has starter code, hints, and an AI assistant.</p>
          <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-6)', flexWrap: 'wrap' }}>
            {categories.map(c => (
              <button key={c} onClick={() => setCategoryFilter(c)} className={`btn btn-sm ${categoryFilter === c ? 'btn-green' : 'btn-secondary'}`}>{c}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: 'var(--space-8) var(--space-6)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: selected ? '280px 1fr' : '1fr', gap: 'var(--space-8)', alignItems: 'start' }}>
          {/* Exercise list */}
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: '700', color: 'var(--text-primary)', marginBottom: 'var(--space-5)' }}>
              Exercises
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {filtered.map(ex => (
                <div
                  key={ex.id}
                  onClick={() => selectExercise(ex)}
                  style={{
                    padding: 'var(--space-4)',
                    borderRadius: 'var(--radius-lg)',
                    border: `1.5px solid ${selected?.id === ex.id ? 'var(--accent)' : 'var(--border-light)'}`,
                    background: selected?.id === ex.id ? 'var(--accent-pale)' : 'var(--surface)',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                  }}
                >
                  <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                    <span className={`badge badge-${ex.difficulty}`}>{ex.difficulty}</span>
                    <span className="badge badge-muted" style={{ fontSize: '0.65rem' }}>{ex.category}</span>
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: '600', fontSize: 'var(--text-sm)', color: 'var(--text-primary)', marginBottom: 'var(--space-1)' }}>
                    {ex.title}
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', lineHeight: '1.4' }}>{ex.description}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Editor */}
          {selected ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)', animation: 'fadeIn 0.2s ease' }}>
              <div className="card" style={{ padding: 'var(--space-6)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-5)' }}>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: '700', color: 'var(--text-primary)' }}>
                    {selected.title}
                  </h2>
                  <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                    <span className={`badge badge-${selected.difficulty}`}>{selected.difficulty}</span>
                  </div>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-5)', lineHeight: '1.6' }}>{selected.description}</p>

                {/* Code editor */}
                <div style={{ position: 'relative' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--text-primary)', padding: 'var(--space-3) var(--space-4)', borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'rgba(243,239,229,0.6)' }}>Python</span>
                    <button
                      onClick={() => setCode(selected.starter)}
                      style={{ background: 'none', border: 'none', color: 'rgba(243,239,229,0.6)', fontSize: 'var(--text-xs)', cursor: 'pointer' }}
                    >
                      Reset code
                    </button>
                  </div>
                  <textarea
                    value={code}
                    onChange={e => setCode(e.target.value)}
                    id="code-editor"
                    style={{
                      width: '100%',
                      minHeight: '300px',
                      background: '#1a2a2a',
                      color: '#e8f4f4',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 'var(--text-sm)',
                      lineHeight: '1.6',
                      padding: 'var(--space-5)',
                      border: 'none',
                      outline: 'none',
                      resize: 'vertical',
                      borderRadius: '0 0 var(--radius-lg) var(--radius-lg)',
                      tabSize: 4,
                    }}
                    spellCheck={false}
                    onKeyDown={e => {
                      if (e.key === 'Tab') {
                        e.preventDefault();
                        const start = e.currentTarget.selectionStart;
                        const end = e.currentTarget.selectionEnd;
                        setCode(c => c.substring(0, start) + '    ' + c.substring(end));
                        setTimeout(() => { e.currentTarget.selectionStart = e.currentTarget.selectionEnd = start + 4; }, 0);
                      }
                    }}
                  />
                </div>

                <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-5)' }}>
                  <button
                    onClick={runCode}
                    disabled={running}
                    className="btn btn-primary btn-md"
                    id="run-code-btn"
                  >
                    {running ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                        <span className="spinner" style={{ width: '14px', height: '14px', borderTopColor: 'white' }} /> Running…
                      </span>
                    ) : '▶ Run Code'}
                  </button>
                  <button
                    onClick={() => { setShowHint(true); if (hintIndex < selected.hints.length - 1) setHintIndex(i => i + 1); }}
                    className="btn btn-secondary btn-md"
                  >
                    💡 Hint ({hintIndex + 1}/{selected.hints.length})
                  </button>
                  <Link to="/tutor" className="btn btn-ghost btn-md">🤖 Ask Tutor</Link>
                </div>

                {showHint && (
                  <div className="alert alert-info" style={{ marginTop: 'var(--space-4)', animation: 'fadeIn 0.2s ease' }}>
                    <span>💡</span>
                    <span>{selected.hints[hintIndex]}</span>
                  </div>
                )}
              </div>

              {/* Output */}
              {output && (
                <div className="card" style={{ padding: '0', overflow: 'hidden', animation: 'fadeInUp 0.3s ease' }}>
                  <div style={{ background: 'var(--text-primary)', padding: 'var(--space-3) var(--space-5)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'rgba(243,239,229,0.8)', fontSize: 'var(--text-xs)', fontFamily: 'var(--font-mono)' }}>Execution Console</span>
                    <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
                      {runDetails?.time && (
                        <span style={{ fontSize: '10px', color: 'rgba(243,239,229,0.6)', fontFamily: 'var(--font-mono)' }}>
                          ⏱ {runDetails.time} ms
                        </span>
                      )}
                      {runDetails?.passed !== undefined && (
                        <span className={`badge ${runDetails.passed ? 'badge-success' : 'badge-orange'}`} style={{ fontSize: '10px' }}>
                          {runDetails.passed ? '✓ Test Passed (+15 XP)' : 'Output Generated'}
                        </span>
                      )}
                    </div>
                  </div>
                  <pre style={{ background: '#0f1f1f', color: '#b8f0d8', margin: 0, padding: 'var(--space-5)', fontSize: 'var(--text-sm)', lineHeight: '1.6', overflowX: 'auto', whiteSpace: 'pre-wrap' }}>
                    {output}
                  </pre>
                  {runDetails?.errorAnalysis && (
                    <div style={{ background: 'var(--accent-pale)', padding: 'var(--space-4)', borderTop: '1px solid var(--border-light)' }}>
                      <div style={{ fontSize: 'var(--text-xs)', fontWeight: '700', color: 'var(--accent-dark)', marginBottom: 'var(--space-1)' }}>
                        🤖 AI Diagnostic Suggestion:
                      </div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-primary)' }}>
                        {runDetails.errorAnalysis}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">👈</div>
              <div className="empty-state-title">Select an exercise</div>
              <div className="empty-state-desc">Choose a coding exercise from the list to get started with hands-on Python for AI.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
