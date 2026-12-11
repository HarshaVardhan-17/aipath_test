/**
 * Explore AI — Free exploration of AI concepts without a fixed sequence.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';

const TOPICS = [
  { id: 'supervised-learning', title: 'Supervised Learning', category: 'Machine Learning', icon: '🎯', desc: 'Learning from labelled examples to make predictions.', difficulty: 'beginner', related: ['decision-trees', 'neural-networks'] },
  { id: 'neural-networks', title: 'Neural Networks', category: 'Deep Learning', icon: '🧠', desc: 'Layered networks of perceptrons that learn representations.', difficulty: 'intermediate', related: ['backpropagation', 'activation-functions'] },
  { id: 'transformers', title: 'Transformers', category: 'Deep Learning', icon: '⚡', desc: 'The attention-based architecture powering modern LLMs.', difficulty: 'advanced', related: ['attention-mechanism', 'llms'] },
  { id: 'decision-trees', title: 'Decision Trees', category: 'Machine Learning', icon: '🌳', desc: 'Tree-structured models that learn interpretable decision rules.', difficulty: 'beginner', related: ['random-forests', 'supervised-learning'] },
  { id: 'random-forests', title: 'Random Forests', category: 'Machine Learning', icon: '🌲', desc: 'Ensemble of decision trees for robust predictions.', difficulty: 'intermediate', related: ['decision-trees', 'ensemble-methods'] },
  { id: 'llms', title: 'Large Language Models', category: 'Generative AI', icon: '💬', desc: 'Massive neural networks trained to predict and generate text.', difficulty: 'intermediate', related: ['transformers', 'rag'] },
  { id: 'rag', title: 'RAG', category: 'Applied AI', icon: '🔍', desc: 'Ground LLM responses in retrieved documents for accuracy.', difficulty: 'advanced', related: ['llms', 'embeddings'] },
  { id: 'embeddings', title: 'Word Embeddings', category: 'NLP', icon: '📐', desc: 'Dense vector representations that capture semantic meaning.', difficulty: 'intermediate', related: ['nlp', 'rag'] },
  { id: 'backpropagation', title: 'Backpropagation', category: 'Deep Learning', icon: '↩', desc: 'The algorithm that trains neural networks via gradient descent.', difficulty: 'intermediate', related: ['neural-networks', 'gradient-descent'] },
  { id: 'activation-functions', title: 'Activation Functions', category: 'Deep Learning', icon: '📈', desc: 'Non-linear functions (ReLU, sigmoid) that enable deep learning.', difficulty: 'beginner', related: ['neural-networks'] },
  { id: 'gradient-descent', title: 'Gradient Descent', category: 'Mathematics', icon: '⛰️', desc: 'Optimization algorithm that minimizes loss by following the gradient.', difficulty: 'intermediate', related: ['backpropagation', 'loss-functions'] },
  { id: 'loss-functions', title: 'Loss Functions', category: 'Machine Learning', icon: '📉', desc: 'Measure the error between predictions and true values.', difficulty: 'beginner', related: ['gradient-descent', 'supervised-learning'] },
  { id: 'cnn', title: 'Convolutional Neural Networks', category: 'Computer Vision', icon: '🖼️', desc: 'Neural networks designed for processing grid-like data like images.', difficulty: 'intermediate', related: ['neural-networks', 'computer-vision'] },
  { id: 'computer-vision', title: 'Computer Vision', category: 'Computer Vision', icon: '👁️', desc: 'Teaching machines to understand and analyse images.', difficulty: 'intermediate', related: ['cnn', 'transfer-learning'] },
  { id: 'transfer-learning', title: 'Transfer Learning', category: 'Deep Learning', icon: '🔄', desc: 'Reuse pre-trained models for new tasks with less data.', difficulty: 'intermediate', related: ['cnn', 'computer-vision'] },
  { id: 'nlp', title: 'Natural Language Processing', category: 'NLP', icon: '📝', desc: 'Processing and understanding human language with computers.', difficulty: 'beginner', related: ['embeddings', 'transformers'] },
  { id: 'ai-ethics', title: 'AI Ethics & Fairness', category: 'Responsible AI', icon: '⚖️', desc: 'Bias, fairness, transparency, and responsible AI deployment.', difficulty: 'beginner', related: [] },
  { id: 'reinforcement-learning', title: 'Reinforcement Learning', category: 'Machine Learning', icon: '🎮', desc: 'Learning by trial and error through rewards and penalties.', difficulty: 'advanced', related: ['supervised-learning'] },
];

const CATEGORIES_EXPLORE = ['All', 'Machine Learning', 'Deep Learning', 'NLP', 'Computer Vision', 'Generative AI', 'Applied AI', 'Mathematics', 'Responsible AI'];

export function ExplorePage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [bookmarked, setBookmarked] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<typeof TOPICS[0] | null>(null);

  const filtered = TOPICS.filter(t => {
    const matchesSearch = !search || t.title.toLowerCase().includes(search.toLowerCase()) || t.desc.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'All' || t.category === category;
    return matchesSearch && matchesCategory;
  });

  const toggleBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setBookmarked(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div style={{ background: 'var(--bg)', minHeight: 'calc(100vh - var(--nav-height))' }}>
      {/* Header */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border-light)', padding: 'var(--space-10) 0 var(--space-8)' }}>
        <div className="container">
          <div className="section-label">Free Exploration</div>
          <h1 className="page-title">Explore AI</h1>
          <p className="page-subtitle">Browse AI concepts freely. No fixed sequence — follow your curiosity.</p>

          <div style={{ display: 'flex', gap: 'var(--space-4)', marginTop: 'var(--space-6)', flexWrap: 'wrap' }}>
            <input
              type="search"
              className="form-input"
              placeholder="Search concepts…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ maxWidth: '320px' }}
              id="explore-search"
            />
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-4)', flexWrap: 'wrap' }}>
            {CATEGORIES_EXPLORE.map(c => (
              <button key={c} onClick={() => setCategory(c)} className={`btn btn-sm ${category === c ? 'btn-green' : 'btn-secondary'}`}>{c}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: 'var(--space-8) var(--space-6)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 380px' : '1fr', gap: 'var(--space-8)' }}>
          {/* Topic grid */}
          <div>
            {filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🔍</div>
                <div className="empty-state-title">No results found</div>
                <div className="empty-state-desc">Try a different search term or category.</div>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 'var(--space-4)' }}>
                {filtered.map((topic, i) => (
                  <div
                    key={topic.id}
                    onClick={() => setSelected(selected?.id === topic.id ? null : topic)}
                    className="card card-hover animate-fadeInUp"
                    style={{
                      cursor: 'pointer',
                      animationDelay: `${i * 30}ms`,
                      borderColor: selected?.id === topic.id ? 'var(--accent)' : 'var(--border-light)',
                      outline: selected?.id === topic.id ? '2px solid var(--accent)' : 'none',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-3)' }}>
                      <span style={{ fontSize: '1.75rem' }}>{topic.icon}</span>
                      <button
                        onClick={e => toggleBookmark(topic.id, e)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', opacity: bookmarked.has(topic.id) ? 1 : 0.4, transition: 'opacity var(--transition-fast)' }}
                        title={bookmarked.has(topic.id) ? 'Remove bookmark' : 'Bookmark'}
                      >
                        {bookmarked.has(topic.id) ? '🔖' : '🏷️'}
                      </button>
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                      <span className={`badge badge-${topic.difficulty}`}>{topic.difficulty}</span>
                      <span className="badge badge-muted" style={{ fontSize: '0.65rem' }}>{topic.category}</span>
                    </div>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: '600', fontSize: 'var(--text-base)', color: 'var(--text-primary)', marginBottom: 'var(--space-2)' }}>
                      {topic.title}
                    </h3>
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', lineHeight: '1.5', margin: 0 }}>{topic.desc}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Detail panel */}
          {selected && (
            <div style={{ position: 'sticky', top: 'calc(var(--nav-height) + var(--space-4))', animation: 'slideInRight 0.3s ease' }}>
              <div className="card" style={{ padding: 'var(--space-8)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-5)' }}>
                  <span style={{ fontSize: '2.5rem' }}>{selected.icon}</span>
                  <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '1.25rem' }}>✕</button>
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
                  <span className={`badge badge-${selected.difficulty}`}>{selected.difficulty}</span>
                  <span className="badge badge-muted">{selected.category}</span>
                </div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: '700', color: 'var(--text-primary)', marginBottom: 'var(--space-4)' }}>
                  {selected.title}
                </h2>
                <p style={{ color: 'var(--text-secondary)', lineHeight: '1.65', marginBottom: 'var(--space-6)' }}>
                  {selected.desc}
                </p>

                {selected.related.length > 0 && (
                  <div style={{ marginBottom: 'var(--space-6)' }}>
                    <div className="editorial-label" style={{ marginBottom: 'var(--space-3)' }}>Related Concepts</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                      {selected.related.map(r => {
                        const relatedTopic = TOPICS.find(t => t.id === r);
                        return relatedTopic ? (
                          <button
                            key={r}
                            onClick={() => setSelected(relatedTopic)}
                            className="badge badge-muted"
                            style={{ cursor: 'pointer', border: 'none' }}
                          >
                            {relatedTopic.icon} {relatedTopic.title}
                          </button>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                  <Link to="/tutor" className="btn btn-primary btn-md" style={{ textAlign: 'center' }}>
                    🤖 Ask AI Tutor About This
                  </Link>
                  <Link to="/learn" className="btn btn-secondary btn-md" style={{ textAlign: 'center' }}>
                    📚 Find in Curriculum
                  </Link>
                  <Link to="/experiments" className="btn btn-secondary btn-md" style={{ textAlign: 'center' }}>
                    ⚗️ Try an Experiment
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
