/**
 * Landing Page — Public marketing/welcome page.
 * Aesthetic: Scientific Field Journal meets AI Laboratory.
 * No fake statistics, testimonials, or invented claims.
 */
import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

export function LandingPage() {
  const { isAuthenticated } = useAuthStore();

  const curriculum = [
    { icon: '🧠', title: 'AI Foundations', desc: 'Understand what AI is and how it works', level: 'Beginner' },
    { icon: '📐', title: 'Mathematics for AI', desc: 'Linear algebra, calculus, probability', level: 'Beginner' },
    { icon: '🐍', title: 'Python for AI', desc: 'Programming fundamentals and data libraries', level: 'Beginner' },
    { icon: '⚙️', title: 'Machine Learning', desc: 'Algorithms, training, and evaluation', level: 'Intermediate' },
    { icon: '🔗', title: 'Deep Learning', desc: 'Neural networks and backpropagation', level: 'Intermediate' },
    { icon: '👁️', title: 'Computer Vision', desc: 'Image understanding and CNNs', level: 'Intermediate' },
    { icon: '💬', title: 'Natural Language Processing', desc: 'Text understanding and generation', level: 'Intermediate' },
    { icon: '✨', title: 'Generative AI', desc: 'LLMs, prompting, and responsible AI', level: 'Intermediate' },
    { icon: '🔍', title: 'Retrieval-Augmented Generation', desc: 'Ground AI in real knowledge', level: 'Advanced' },
    { icon: '🤖', title: 'AI Agents', desc: 'Autonomous systems with tools and memory', level: 'Advanced' },
    { icon: '🚀', title: 'AI Deployment', desc: 'From notebook to production systems', level: 'Advanced' },
    { icon: '🏆', title: 'Capstone Projects', desc: 'Build complete AI applications', level: 'Advanced' },
  ];

  const features = [
    {
      icon: '🧪',
      title: 'Experiment Studio',
      desc: 'Run actual ML experiments — classification, regression, neural networks — without writing a single line of code. Then switch to coding mode when you\'re ready.',
    },
    {
      icon: '🤖',
      title: 'AI Tutor',
      desc: 'A conversational AI tutor powered by Gemini that explains concepts at your level, gives hints before answers, and works through your experiment results with you.',
    },
    {
      icon: '📄',
      title: 'RAG Knowledge Base',
      desc: 'Upload your notes and study materials. Ask questions grounded in your own documents — with source references, not hallucinations.',
    },
    {
      icon: '📊',
      title: 'Adaptive Recommendations',
      desc: 'The platform tracks what you actually know — from quiz scores, experiment results, and coding exercises — and recommends what to study next.',
    },
    {
      icon: '💻',
      title: 'AI Coding Lab',
      desc: 'Guided Python exercises with starter code, error explanations, and an AI debugging assistant. Progress from basics to building real AI models.',
    },
    {
      icon: '📈',
      title: 'Real Progress Tracking',
      desc: 'Your progress reflects what you\'ve genuinely completed and demonstrated, not just what pages you\'ve visited.',
    },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* ─── Hero Section ─────────────────────────────────────────────────── */}
      <section
        style={{
          padding: 'var(--space-24) 0 var(--space-20)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background texture — grid of dots */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `radial-gradient(circle, var(--border-light) 1px, transparent 1px)`,
            backgroundSize: '28px 28px',
            opacity: 0.6,
          }}
        />

        <div className="container" style={{ position: 'relative' }}>
          <div style={{ maxWidth: '760px' }}>
            {/* Label */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                background: 'var(--accent-pale)',
                color: 'var(--accent)',
                padding: '0.3em 0.9em',
                borderRadius: 'var(--radius-full)',
                fontSize: 'var(--text-xs)',
                fontWeight: '700',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                marginBottom: 'var(--space-6)',
              }}
            >
              🎓 M.Tech Research Project · AI Education Platform
            </div>

            {/* Headline */}
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
                fontWeight: '700',
                color: 'var(--text-primary)',
                lineHeight: '1.08',
                marginBottom: 'var(--space-6)',
              }}
            >
              Learn AI.{' '}
              <span style={{ color: 'var(--accent)', fontStyle: 'italic' }}>Experiment</span> with AI.{' '}
              <em style={{ color: 'var(--green)' }}>Build</em> AI.
            </h1>

            <p
              style={{
                fontSize: 'var(--text-xl)',
                color: 'var(--text-secondary)',
                lineHeight: '1.7',
                maxWidth: '580px',
                marginBottom: 'var(--space-10)',
              }}
            >
              AIPath is an adaptive AI learning platform built for complete beginners.
              Structured learning paths, hands-on experiments, a conversational AI tutor,
              and evidence-based recommendations — all in one coherent environment.
            </p>

            <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
              {isAuthenticated ? (
                <Link to="/dashboard" className="btn btn-primary btn-lg">
                  Continue Learning →
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary btn-lg" id="hero-get-started">
                    Start Learning Free
                  </Link>
                  <Link to="/learn" className="btn btn-secondary btn-lg">
                    Browse Curriculum
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Features Grid ────────────────────────────────────────────────── */}
      <section
        style={{
          padding: 'var(--space-20) 0',
          background: 'var(--surface)',
          borderTop: '1px solid var(--border-light)',
          borderBottom: '1px solid var(--border-light)',
        }}
      >
        <div className="container">
          <div style={{ marginBottom: 'var(--space-12)', maxWidth: '560px' }}>
            <div className="section-label">What makes AIPath different</div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-4xl)',
                fontWeight: '700',
                color: 'var(--text-primary)',
                lineHeight: '1.15',
              }}
            >
              A complete environment for learning AI by doing
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: 'var(--space-6)',
            }}
          >
            {features.map((f, i) => (
              <div
                key={i}
                className="card animate-fadeInUp"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div
                  style={{
                    fontSize: '2rem',
                    marginBottom: 'var(--space-4)',
                    lineHeight: '1',
                  }}
                >
                  {f.icon}
                </div>
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'var(--text-xl)',
                    fontWeight: '700',
                    marginBottom: 'var(--space-3)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {f.title}
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', lineHeight: '1.65', margin: 0 }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Curriculum Preview ────────────────────────────────────────────── */}
      <section style={{ padding: 'var(--space-20) 0' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 'var(--space-10)', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
            <div>
              <div className="section-label">Learning Path</div>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'var(--text-4xl)',
                  fontWeight: '700',
                  color: 'var(--text-primary)',
                  lineHeight: '1.15',
                }}
              >
                12 courses, one coherent journey
              </h2>
            </div>
            <Link to="/learn" className="btn btn-secondary btn-md">
              View Full Curriculum →
            </Link>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
              gap: 'var(--space-4)',
            }}
          >
            {curriculum.map((c, i) => (
              <div
                key={i}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-xl)',
                  padding: 'var(--space-5)',
                  display: 'flex',
                  gap: 'var(--space-4)',
                  alignItems: 'flex-start',
                  transition: 'all var(--transition-base)',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--shadow-md)';
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
                  (e.currentTarget as HTMLDivElement).style.transform = 'none';
                }}
              >
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    background: 'var(--bg)',
                    borderRadius: 'var(--radius-lg)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.25rem',
                    flexShrink: 0,
                  }}
                >
                  {c.icon}
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: '600',
                      fontSize: 'var(--text-sm)',
                      color: 'var(--text-primary)',
                      marginBottom: 'var(--space-1)',
                    }}
                  >
                    {c.title}
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                    {c.desc}
                  </div>
                  <div
                    style={{ marginTop: 'var(--space-2)' }}
                  >
                    <span
                      className={`badge badge-${c.level.toLowerCase()}`}
                    >
                      {c.level}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Section ──────────────────────────────────────────────────── */}
      <section
        style={{
          padding: 'var(--space-20) 0',
          background: 'var(--green)',
        }}
      >
        <div className="container" style={{ textAlign: 'center' }}>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'var(--text-4xl)',
              fontWeight: '700',
              color: 'var(--text-inverse)',
              marginBottom: 'var(--space-6)',
              lineHeight: '1.15',
            }}
          >
            Begin your AI education today
          </h2>
          <p
            style={{
              fontSize: 'var(--text-lg)',
              color: 'rgba(243, 239, 229, 0.8)',
              marginBottom: 'var(--space-8)',
              maxWidth: '480px',
              margin: '0 auto var(--space-8)',
            }}
          >
            No prior experience required. Start with the fundamentals and build
            towards advanced AI development at your own pace.
          </p>
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="btn btn-xl"
              style={{ background: 'var(--accent)', color: 'white' }}
            >
              Go to Dashboard
            </Link>
          ) : (
            <Link
              to="/register"
              className="btn btn-xl"
              style={{ background: 'var(--accent)', color: 'white' }}
              id="cta-register-btn"
            >
              Create Your Account
            </Link>
          )}
        </div>
      </section>

      {/* ─── Footer ───────────────────────────────────────────────────────── */}
      <footer
        style={{
          borderTop: '1px solid var(--border-light)',
          padding: 'var(--space-8) 0',
          background: 'var(--bg)',
        }}
      >
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <div className="nav-logo-mark" style={{ width: '28px', height: '28px', fontSize: 'var(--text-sm)' }}>A</div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: '700', color: 'var(--text-primary)' }}>AIPath</span>
          </div>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', margin: 0 }}>
            M.Tech Research Project · Adaptive AI Education Platform
          </p>
        </div>
      </footer>
    </div>
  );
}
