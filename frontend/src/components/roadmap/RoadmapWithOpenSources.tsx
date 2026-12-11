import { useState } from 'react';

export interface StageResource {
  name: string;
  url: string;
  tag: string;
  annotation: string;
}

export interface RoadmapStage {
  id: string;
  number: number;
  stageTitle: string;
  subtitle: string;
  tagline?: string;
  icon: string;
  color: string;
  resources: StageResource[];
  focus: string;
  goal: string;
  milestones: string[];
}

export const ROADMAP_STAGES: RoadmapStage[] = [
  {
    id: 'stage-1',
    number: 1,
    stageTitle: 'Stage 1: Machine Learning Foundations',
    subtitle: 'Supervised & Unsupervised Learning Intuition and Baseline Algorithms',
    icon: '📊',
    color: '#28594C',
    resources: [
      {
        name: 'ML For Beginners (Microsoft)',
        url: 'https://microsoft.github.io/ML-For-Beginners/',
        tag: 'Microsoft Open Curriculum',
        annotation: '26 structured lessons with visual notes, scikit-learn notebooks, and hands-on projects.',
      },
    ],
    focus: 'Core supervised and unsupervised algorithms (regression, classification, clustering, decision trees) with structured lessons and hands-on exercises.',
    goal: 'Build intuition for data preparation, model training, evaluation metrics, and classical baselines before moving to neural networks.',
    milestones: [
      'Data preparation & feature scaling',
      'Ordinary least squares & logistic classification',
      'Decision trees & random forest baselines',
      'Evaluation metrics: Precision, Recall, F1, ROC-AUC',
    ],
  },
  {
    id: 'stage-2',
    number: 2,
    stageTitle: 'Stage 2: Deep Learning Core & Architecture Math',
    tagline: 'Automatic differentiation, backprop & tensor calculus',
    subtitle: 'From Multilayer Perceptrons to Convolutions and Attention Mechanisms',
    icon: '🧠',
    color: '#1C3D34',
    resources: [
      {
        name: 'Dive into Deep Learning (d2l.ai)',
        url: 'https://d2l.ai/index.html',
        tag: 'Interactive Multi-Engine Textbook',
        annotation: 'Complete textbook with runnable PyTorch code, mathematical proofs, and loss surfaces.',
      },
      {
        name: 'Understanding Deep Learning',
        url: 'https://udlbook.github.io/udlbook/',
        tag: 'MIT Press Visual Reference',
        annotation: 'Simon J.D. Prince’s renowned visual textbook emphasizing tensor calculus and architecture intuition.',
      },
    ],
    focus: 'Tensors, automatic differentiation, multilayer perceptrons, optimization, convolutional networks, sequence models, and attention mechanisms paired with interactive code and notebooks.',
    goal: 'Implement neural network building blocks from scratch, trace gradient flow, and connect mathematical formulations to working code.',
    milestones: [
      'Tensors & computational autograd graphs',
      'Gradient descent, AdamW, and backpropagation math',
      'Convolutional neural networks & residual skip connections',
      'Multi-head self-attention formulation from scratch',
    ],
  },
  {
    id: 'stage-3',
    number: 3,
    stageTitle: 'Stage 3: NLP & Transformer Pipelines',
    subtitle: 'Pretrained Encoders, Decoders, Tokenizers & Model Fine-Tuning',
    icon: '⚡',
    color: '#3D7A6A',
    resources: [
      {
        name: 'Hugging Face NLP Course',
        url: 'https://huggingface.co/learn/llm-course/chapter1/1',
        tag: 'Official Hugging Face Curriculum',
        annotation: 'Industry-standard curriculum for tokenizers, Transformers library, and parameter-efficient tuning.',
      },
    ],
    focus: 'Tokenization, pretrained Transformer architectures, datasets, fine-tuning workflows, and model evaluation.',
    goal: 'Move from classical text processing to adapting pretrained Transformer models on domain tasks.',
    milestones: [
      'Byte-Pair Encoding (BPE) & WordPiece tokenization',
      'Encoder vs Decoder Transformer architectures',
      'Hugging Face Datasets & Trainer API fine-tuning',
      'Domain task adaptation & perplexity evaluation',
    ],
  },
  {
    id: 'stage-4',
    number: 4,
    stageTitle: 'Stage 4: LLMs & Retrieval-Augmented Generation (RAG)',
    subtitle: 'Vector Databases, Dense Embeddings, Grounded Generation & AI Agents',
    icon: '🔍',
    color: '#E87545',
    resources: [
      {
        name: 'RAG Crash Course',
        url: 'https://github.com/iam-veeramalla/RAG-crash-course',
        tag: 'Hands-On GitHub Repository',
        annotation: 'End-to-end repository with practical pipelines, vector databases, and evaluation scripts.',
      },
      {
        name: 'RAG Zero to Hero Guide',
        url: 'https://github.com/KalyanKS-NLP/rag-zero-to-hero-guide',
        tag: 'Complete Architectural Guide',
        annotation: 'Comprehensive breakdown from basic naive RAG to advanced chunking and agentic workflows.',
      },
    ],
    focus: 'Document chunking, embeddings, vector retrieval, end-to-end RAG pipelines, advanced retrieval/evaluation patterns, and agentic workflows.',
    goal: 'Build, inspect, and debug grounded LLM applications that retrieve external context reliably instead of relying solely on parametric memory.',
    milestones: [
      'Semantic & recursive character document chunking',
      'Dense vector indexing & hybrid keyword retrieval',
      'Reranking models & prompt context synthesis',
      'RAG evaluation (Faithfulness, Answer Relevance, Context Recall)',
    ],
  },
  {
    id: 'stage-5',
    number: 5,
    stageTitle: 'Stage 5: Supplementary Study & Reference',
    subtitle: 'Advanced Computer Science Foundations, Systems & Specialized AI Research',
    icon: '📚',
    color: '#7C3AED',
    resources: [
      {
        name: 'Open Learning Resources (Ocademy)',
        url: 'https://github.com/ocademy-ai/open-learning-resources',
        tag: 'Curated Open Knowledge Hub',
        annotation: 'Open-source directory of computer science, linear algebra, probability, and advanced AI tracks.',
      },
    ],
    focus: 'Additional open-source computer science and AI study references when you want deeper theory or extra practice alongside the core tracks.',
    goal: 'Broaden foundational CS intuition, delve into distributed systems / GPU kernels, and reference specialized research tracks.',
    milestones: [
      'Linear algebra, vector spaces & matrix decompositions',
      'Multivariate calculus & Bayesian probability theory',
      'Distributed systems & GPU acceleration principles',
      'Open-source AI research reproducibility',
    ],
  },
];

export function RoadmapWithOpenSources() {
  const [selectedStage, setSelectedStage] = useState<number | 'all'>('all');
  const [completedStages, setCompletedStages] = useState<Record<number, boolean>>(() => {
    try {
      const saved = localStorage.getItem('aipath_roadmap_completed');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const toggleComplete = (stageNum: number) => {
    setCompletedStages(prev => {
      const updated = { ...prev, [stageNum]: !prev[stageNum] };
      try {
        localStorage.setItem('aipath_roadmap_completed', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const filteredStages = selectedStage === 'all' 
    ? ROADMAP_STAGES 
    : ROADMAP_STAGES.filter(s => s.number === selectedStage);

  const completedCount = Object.values(completedStages).filter(Boolean).length;
  const progressPercent = Math.round((completedCount / ROADMAP_STAGES.length) * 100);

  return (
    <div className="roadmap-container" style={{ maxWidth: '1100px', margin: '0 auto' }}>
      {/* Intro Header Card */}
      <div
        className="card"
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-6) var(--space-8)',
          marginBottom: 'var(--space-6)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          <div style={{ flex: '1 1 540px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 'var(--space-2)' }}>
              <span className="badge badge-green" style={{ fontSize: '11px', fontWeight: 600 }}>
                100% Free & Open Source
              </span>
              <span className="badge badge-muted" style={{ fontSize: '11px' }}>
                English Language Resources
              </span>
              <span className="badge badge-accent" style={{ fontSize: '11px' }}>
                5 Progressive Stages
              </span>
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-2xl)',
                color: 'var(--text-primary)',
                margin: 'var(--space-1) 0 var(--space-2)',
                lineHeight: 1.25,
              }}
            >
              Roadmap with Open Sources
            </h2>
            <p
              style={{
                fontSize: 'var(--text-sm)',
                color: 'var(--text-secondary)',
                lineHeight: 1.6,
                margin: 0,
                fontWeight: 500,
              }}
            >
              Here is a structured study roadmap covering AI, ML, Deep Learning, NLP, LLMs, and RAG, using only free, English-language resources:
            </p>
          </div>

          {/* Progress Tracker Card */}
          <div
            style={{
              background: 'var(--bg)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-3) var(--space-5)',
              border: '1px solid var(--border)',
              minWidth: '220px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', fontSize: '11px' }}>
              <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Your Study Progress</span>
              <strong style={{ color: 'var(--green-dark)' }}>{completedCount} / 5 Stages ({progressPercent}%)</strong>
            </div>
            <div style={{ height: '7px', background: 'var(--border-light)', borderRadius: '4px', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${progressPercent}%`,
                  height: '100%',
                  background: 'var(--green)',
                  transition: 'width 0.4s ease',
                }}
              />
            </div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '4px', textAlign: 'center' }}>
              Click stage checkboxes to track your mastery
            </div>
          </div>
        </div>

        {/* Quick Filter Bar */}
        <div style={{ marginTop: 'var(--space-5)', borderTop: '1px solid var(--border-light)', paddingTop: 'var(--space-4)', display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginRight: '4px' }}>
            Filter Stages:
          </span>
          <button
            type="button"
            onClick={() => setSelectedStage('all')}
            className={`btn btn-sm ${selectedStage === 'all' ? 'btn-green' : 'btn-secondary'}`}
            style={{ fontSize: '11px', padding: '3px 10px' }}
          >
            All 5 Stages
          </button>
          {ROADMAP_STAGES.map(s => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedStage(s.number)}
              className={`btn btn-sm ${selectedStage === s.number ? 'btn-green' : 'btn-secondary'}`}
              style={{ fontSize: '11px', padding: '3px 10px', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <span>{s.icon}</span>
              <span>Stage {s.number}</span>
              {completedStages[s.number] && <span style={{ color: '#10B981' }}>✓</span>}
            </button>
          ))}
        </div>
      </div>

      {/* 5-Stage Roadmap List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
        {filteredStages.map((stage) => {
          const isDone = Boolean(completedStages[stage.number]);

          return (
            <article
              key={stage.id}
              className="card roadmap-stage-card"
              style={{
                background: 'var(--surface)',
                border: isDone ? '1px solid var(--green)' : '1px solid var(--border-light)',
                borderRadius: 'var(--radius-xl)',
                padding: 'var(--space-6)',
                boxShadow: isDone ? '0 4px 12px rgba(40, 89, 76, 0.08)' : 'var(--shadow-sm)',
                transition: 'all var(--transition-base)',
                position: 'relative',
              }}
            >
              {/* Stage Top Bar */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: 'var(--radius-lg)',
                      background: stage.color,
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '20px',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                      flexShrink: 0,
                    }}
                  >
                    {stage.icon}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.08em',
                          color: stage.color,
                        }}
                      >
                        Core Curriculum Phase
                      </span>
                      {isDone && (
                        <span className="badge badge-green" style={{ fontSize: '9px', padding: '1px 6px' }}>
                          ✓ Completed
                        </span>
                      )}
                    </div>
                    <h3
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 'var(--text-xl)',
                        color: 'var(--text-primary)',
                        margin: '2px 0 0',
                      }}
                    >
                      {stage.stageTitle}
                    </h3>
                  </div>
                </div>

                {/* Mark as Completed Toggle */}
                <button
                  type="button"
                  onClick={() => toggleComplete(stage.number)}
                  className={`btn btn-sm ${isDone ? 'btn-green' : 'btn-secondary'}`}
                  style={{
                    fontSize: '11px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 12px',
                  }}
                  title="Toggle completed state"
                >
                  <input
                    type="checkbox"
                    checked={isDone}
                    onChange={() => {}} // handled by button
                    style={{ cursor: 'pointer', pointerEvents: 'none' }}
                  />
                  <span>{isDone ? 'Completed' : 'Mark as Done'}</span>
                </button>
              </div>

              {/* Resources Section with Clickable Hyperlinks */}
              <div
                style={{
                  background: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-lg)',
                  padding: 'var(--space-4)',
                  marginBottom: 'var(--space-4)',
                  border: '1px solid var(--border)',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 'var(--space-2)' }}>
                  📖 Free Open-Source Resource{stage.resources.length > 1 ? 's' : ''} (Click to Study):
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {stage.resources.map((res, rIdx) => (
                    <div
                      key={rIdx}
                      style={{
                        background: 'var(--surface)',
                        borderRadius: 'var(--radius-md)',
                        padding: '10px 14px',
                        border: '1px solid var(--border-light)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '8px',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <a
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="roadmap-resource-link"
                            style={{
                              color: 'var(--green-dark)',
                              fontWeight: 700,
                              fontSize: 'var(--text-sm)',
                              textDecoration: 'none',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              borderBottom: '2px solid var(--green-light)',
                              paddingBottom: '1px',
                              transition: 'all var(--transition-fast)',
                            }}
                          >
                            <span>{res.name}</span>
                            <span style={{ fontSize: '13px', transform: 'translateY(-1px)' }}>↗</span>
                          </a>
                          <span
                            className="badge badge-muted"
                            style={{ fontSize: '9px', background: 'var(--bg-secondary)', color: 'var(--text-muted)' }}
                          >
                            {res.tag}
                          </span>
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                          {res.annotation}
                        </div>
                      </div>

                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary btn-sm"
                        style={{
                          fontSize: '11px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '4px 10px',
                          color: 'var(--green-dark)',
                          fontWeight: 600,
                        }}
                      >
                        <span>Open Resource</span>
                        <span>↗</span>
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              {/* Focus and Goal Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                  gap: 'var(--space-4)',
                }}
              >
                {/* Focus Box */}
                <div
                  style={{
                    background: 'rgba(40, 89, 76, 0.04)',
                    border: '1px solid rgba(40, 89, 76, 0.15)',
                    borderRadius: 'var(--radius-lg)',
                    padding: 'var(--space-4)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                    <span style={{ fontSize: '14px' }}>🎯</span>
                    <strong style={{ fontSize: '12px', color: 'var(--green-dark)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Focus:
                    </strong>
                  </div>
                  <p
                    style={{
                      fontSize: 'var(--text-xs)',
                      color: 'var(--text-primary)',
                      lineHeight: 1.6,
                      margin: 0,
                    }}
                  >
                    {stage.focus}
                  </p>
                </div>

                {/* Goal Box */}
                <div
                  style={{
                    background: 'rgba(232, 117, 69, 0.05)',
                    border: '1px solid rgba(232, 117, 69, 0.2)',
                    borderRadius: 'var(--radius-lg)',
                    padding: 'var(--space-4)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                    <span style={{ fontSize: '14px' }}>🏆</span>
                    <strong style={{ fontSize: '12px', color: 'var(--accent-dark)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Goal:
                    </strong>
                  </div>
                  <p
                    style={{
                      fontSize: 'var(--text-xs)',
                      color: 'var(--text-primary)',
                      lineHeight: 1.6,
                      margin: 0,
                    }}
                  >
                    {stage.goal}
                  </p>
                </div>
              </div>

              {/* Key Milestones Pill Row */}
              <div style={{ marginTop: 'var(--space-4)', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Target Skills:
                </span>
                {stage.milestones.map((m, mIdx) => (
                  <span
                    key={mIdx}
                    style={{
                      fontSize: '10px',
                      background: 'var(--bg)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-full)',
                      padding: '2px 8px',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    • {m}
                  </span>
                ))}
              </div>
            </article>
          );
        })}
      </div>

      {/* Bottom Summary & Guidance Card */}
      <div
        className="card"
        style={{
          marginTop: 'var(--space-8)',
          background: 'var(--green-dark)',
          color: '#ffffff',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-6) var(--space-8)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 'var(--space-4)',
        }}
      >
        <div>
          <h4 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', margin: '0 0 4px', color: '#ffffff' }}>
            Ready to test your knowledge with interactive experiments?
          </h4>
          <p style={{ fontSize: 'var(--text-xs)', color: 'rgba(255,255,255,0.85)', margin: 0, maxWidth: '640px' }}>
            Jump into our zero-code Teachable Machine experiments across Decision Trees, Random Forests, Linear Regression, Neural Activations, CNNs, and ReAct Agents to see these exact concepts in real-time action!
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <a
            href="https://github.com/microsoft/ML-For-Beginners"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary btn-sm"
            style={{ fontSize: '11px', background: 'rgba(255,255,255,0.15)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.3)' }}
          >
            Start with Stage 1 ↗
          </a>
        </div>
      </div>

      <style>{`
        .roadmap-resource-link:hover {
          color: var(--accent-dark) !important;
          border-bottom-color: var(--accent) !important;
        }
        .roadmap-stage-card:hover {
          border-color: var(--green-light);
          box-shadow: var(--shadow-md);
        }
      `}</style>
    </div>
  );
}
