import { Link } from 'react-router-dom';
import { RoadmapWithOpenSources } from '../components/roadmap/RoadmapWithOpenSources';

export function RoadmapPage() {
  return (
    <div style={{ background: 'var(--bg)', minHeight: 'calc(100vh - var(--nav-height))' }}>
      {/* Top Banner */}
      <div
        style={{
          background: 'var(--surface)',
          borderBottom: '1px solid var(--border-light)',
          padding: 'var(--space-10) 0 var(--space-6)',
        }}
      >
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
            <div>
              <div className="section-label">Curated Open-Source Curriculum</div>
              <h1 className="page-title" style={{ fontSize: 'var(--text-3xl)', margin: 'var(--space-1) 0' }}>
                🗺️ Roadmap with Open Sources
              </h1>
              <p className="page-subtitle" style={{ maxWidth: '640px', margin: 0 }}>
                Master AI, Machine Learning, Deep Learning, NLP, LLMs, and RAG using premier, 100% free English-language open-source repositories and interactive textbooks.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Link to="/experiments" className="btn btn-secondary btn-sm" style={{ fontSize: '11px' }}>
                ⚗️ Go to Interactive Labs
              </Link>
              <Link to="/tutor" className="btn btn-primary btn-sm" style={{ fontSize: '11px' }}>
                🤖 Ask AI Tutor
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Roadmap Content */}
      <div className="container" style={{ padding: 'var(--space-8) var(--space-4) var(--space-16)' }}>
        <RoadmapWithOpenSources />
      </div>
    </div>
  );
}
