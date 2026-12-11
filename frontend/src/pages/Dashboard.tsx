/**
 * Student Dashboard — Personalized view of real learning data.
 * Displays genuine DB records: progress, recent experiments, recommendations,
 * diagnostic assessment prompt, and academic research telemetry.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { dashboardApi, assessmentApi, type DashboardData } from '../lib/api';

function StatCard({
  icon, value, label, color,
}: {
  icon: string;
  value: string | number;
  label: string;
  color: string;
}) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: color + '20' }}>
        {icon}
      </div>
      <div className="stat-info">
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}

function ProgressBar({ value, max = 100 }: { value: number; max?: number }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="progress-bar" style={{ marginTop: 'var(--space-2)' }}>
      <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function DashboardPage() {
  const { user } = useAuthStore();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Diagnostic quiz modal
  const [showDiagModal, setShowDiagModal] = useState(false);
  const [diagData, setDiagData] = useState<any | null>(null);
  const [diagAnswers, setDiagAnswers] = useState<Record<string, string>>({});
  const [diagResult, setDiagResult] = useState<any | null>(null);
  const [submittingDiag, setSubmittingDiag] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const dash = await dashboardApi.get();
        setData(dash);
      } catch {
        setError('Failed to load dashboard. Please refresh the page.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const openDiagnostic = async () => {
    try {
      const diag = await assessmentApi.getDiagnostic();
      setDiagData(diag);
      setShowDiagModal(true);
    } catch {
      alert('Could not load diagnostic assessment.');
    }
  };

  const handleDiagnosticSubmit = async () => {
    setSubmittingDiag(true);
    try {
      const res = await assessmentApi.submitDiagnostic(diagAnswers);
      setDiagResult(res);
      // Reload dashboard data
      const updated = await dashboardApi.get();
      setData(updated);
    } catch {
      alert('Failed to submit diagnostic assessment.');
    } finally {
      setSubmittingDiag(false);
    }
  };

  const firstName = user?.full_name?.split(' ')[0] || 'Learner';
  const timeOfDay = new Date().getHours();
  const greeting = timeOfDay < 12 ? 'Good morning' : timeOfDay < 17 ? 'Good afternoon' : 'Good evening';

  if (loading) {
    return (
      <div style={{ padding: 'var(--space-16)', textAlign: 'center' }}>
        <div className="spinner" style={{ width: '32px', height: '32px', margin: '0 auto var(--space-4)' }} />
        <p style={{ color: 'var(--text-muted)' }}>Loading your dashboard…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container" style={{ padding: 'var(--space-16) var(--space-6)' }}>
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  const stats = data?.stats || { total_xp: 0, streak_days: 0, courses_enrolled: 0, courses_completed: 0, experiments_run: 0 };
  const enrollments = data?.enrollments || [];
  const recommendations = data?.recommendations || [];
  const recentExps = (data as any)?.recent_experiments || [];
  const recentProjs = (data as any)?.recent_projects || [];
  const diagnosticDone = data?.profile?.diagnostic_completed;

  return (
    <div style={{ background: 'var(--bg)', minHeight: 'calc(100vh - var(--nav-height))' }}>
      <div className="container" style={{ padding: 'var(--space-10) var(--space-6)' }}>

        {/* ─── Welcome Header ────────────────────────────────────────────── */}
        <div style={{ marginBottom: 'var(--space-8)', animation: 'fadeInDown 0.4s ease' }}>
          <p
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 'var(--text-sm)',
              color: 'var(--text-muted)',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              fontWeight: '600',
              marginBottom: 'var(--space-2)',
            }}
          >
            {greeting},
          </p>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
            <div>
              <h1
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'var(--text-4xl)',
                  fontWeight: '700',
                  color: 'var(--text-primary)',
                  lineHeight: '1.1',
                  margin: 0,
                }}
              >
                {firstName}
              </h1>
              {data?.profile?.learning_goal && (
                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-base)', margin: 'var(--space-2) 0 0' }}>
                  Goal: {data.profile.learning_goal.replace(/_/g, ' ')}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ─── Diagnostic Banner (If not completed) ──────────────────────── */}
        {!diagnosticDone && (
          <div
            className="card"
            style={{
              padding: 'var(--space-6)',
              background: 'linear-gradient(135deg, var(--green-pale), var(--surface))',
              border: '2px solid var(--green)',
              marginBottom: 'var(--space-8)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 'var(--space-4)',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-1)' }}>
                <span style={{ fontSize: '1.5rem' }}>🎯</span>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: '700', color: 'var(--green-dark)', margin: 0 }}>
                  Take the Initial Diagnostic Knowledge Assessment
                </h3>
              </div>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', margin: 0, maxWidth: '620px' }}>
                Answer 5 foundational questions in AI, math, and Python. We'll calibrate your personalized learning recommendations and award +25 XP.
              </p>
            </div>
            <button
              onClick={openDiagnostic}
              className="btn btn-primary btn-md"
            >
              Start Diagnostic (5 min) →
            </button>
          </div>
        )}

        {/* ─── Stats Row ────────────────────────────────────────────────── */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: 'var(--space-4)',
            marginBottom: 'var(--space-10)',
            animation: 'fadeInUp 0.4s ease',
          }}
        >
          <StatCard icon="⚡" value={stats.total_xp} label="Total XP" color="#E87545" />
          <StatCard icon="🔥" value={stats.streak_days} label="Day Streak" color="#E6A817" />
          <StatCard icon="📚" value={stats.courses_enrolled} label="Courses Enrolled" color="#28594C" />
          <StatCard icon="✅" value={stats.courses_completed} label="Completed" color="#2D6A4F" />
          <StatCard icon="⚗️" value={stats.experiments_run} label="Experiments Run" color="#6C3483" />
        </div>

        {/* ─── Main Grid ────────────────────────────────────────────────── */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 340px',
            gap: 'var(--space-8)',
            alignItems: 'start',
          }}
        >
          {/* Left Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>

            {/* Continue Learning */}
            <section>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-5)' }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: '700', color: 'var(--text-primary)' }}>
                  {enrollments.length > 0 ? 'Continue Learning' : 'Start Learning'}
                </h2>
                <Link to="/learn" className="btn btn-ghost btn-sm" style={{ color: 'var(--text-muted)' }}>
                  View roadmap →
                </Link>
              </div>

              {enrollments.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                  {enrollments.map(enr => (
                    <div
                      key={enr.id}
                      className="card card-hover"
                      style={{ padding: 'var(--space-5)', display: 'flex', alignItems: 'center', gap: 'var(--space-5)' }}
                    >
                      <div
                        style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: 'var(--radius-lg)',
                          background: 'var(--green-pale)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1.5rem',
                          flexShrink: 0,
                        }}
                      >
                        📖
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            fontFamily: 'var(--font-display)',
                            fontWeight: '600',
                            fontSize: 'var(--text-base)',
                            color: 'var(--text-primary)',
                            marginBottom: 'var(--space-1)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {enr.course_title || `Course ${enr.course_id}`}
                        </div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-2)' }}>
                          {enr.progress_percent.toFixed(0)}% complete
                        </div>
                        <ProgressBar value={enr.progress_percent} />
                      </div>
                      <Link
                        to={`/learn/${enr.course_id}`}
                        className="btn btn-green btn-sm"
                        style={{ flexShrink: 0 }}
                      >
                        Continue →
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  style={{
                    background: 'var(--surface)',
                    border: '1px dashed var(--border)',
                    borderRadius: 'var(--radius-xl)',
                    padding: 'var(--space-12)',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '3rem', marginBottom: 'var(--space-4)' }}>🌱</div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: 'var(--space-3)' }}>
                    Your learning journey begins here
                  </h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', maxWidth: '340px', margin: '0 auto var(--space-6)' }}>
                    Explore the 12 structured curriculum courses from AI Foundations to Capstone Projects.
                  </p>
                  <Link to="/learn" className="btn btn-primary btn-md">
                    Browse 12 Curriculum Courses →
                  </Link>
                </div>
              )}
            </section>

            {/* Recent Experiments Studio Activity */}
            {recentExps.length > 0 && (
              <section>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: '700', color: 'var(--text-primary)' }}>
                    Recent Experiments
                  </h2>
                  <Link to="/experiments" className="btn btn-ghost btn-sm" style={{ color: 'var(--text-muted)' }}>
                    Open Studio →
                  </Link>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-3)' }}>
                  {recentExps.map((exp: any) => (
                    <div key={exp.id} className="card card-hover" style={{ padding: 'var(--space-4)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
                        <span className="badge badge-green" style={{ fontSize: '10px' }}>{exp.mode}</span>
                        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{new Date(exp.created_at).toLocaleDateString()}</span>
                      </div>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: '700', fontSize: 'var(--text-sm)', color: 'var(--text-primary)', marginBottom: 'var(--space-1)' }}>
                        {exp.name}
                      </div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        {exp.experiment_type}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Recent Capstone Projects */}
            {recentProjs.length > 0 && (
              <section>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: '700', color: 'var(--text-primary)' }}>
                    My Capstone Projects
                  </h2>
                  <Link to="/projects" className="btn btn-ghost btn-sm" style={{ color: 'var(--text-muted)' }}>
                    All Projects →
                  </Link>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-3)' }}>
                  {recentProjs.map((p: any) => (
                    <div key={p.id} className="card card-hover" style={{ padding: 'var(--space-4)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
                        <span className={`badge ${p.status === 'completed' ? 'badge-success' : 'badge-orange'}`} style={{ fontSize: '10px' }}>
                          {p.status}
                        </span>
                      </div>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: '700', fontSize: 'var(--text-sm)', color: 'var(--text-primary)', marginBottom: 'var(--space-1)' }}>
                        {p.title}
                      </div>
                      <Link to="/projects" style={{ fontSize: 'var(--text-xs)', color: 'var(--green-dark)', textDecoration: 'none', fontWeight: '600' }}>
                        Open Workspace →
                      </Link>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Quick Actions */}
            <section>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: '700', color: 'var(--text-primary)', marginBottom: 'var(--space-5)' }}>
                Interactive Atelier Tools
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 'var(--space-4)' }}>
                {[
                  { icon: '🤖', label: 'AI Tutor', desc: 'Socratic concept tutor', to: '/tutor', color: 'var(--green-pale)' },
                  { icon: '⚗️', label: 'Experiments', desc: 'No-Code & Python', to: '/experiments', color: 'var(--accent-pale)' },
                  { icon: '💻', label: 'Coding Lab', desc: 'Guided Python sandbox', to: '/lab', color: 'var(--info-pale)' },
                  { icon: '🏆', label: 'Projects', desc: 'Capstone AI portfolio', to: '/projects', color: 'var(--highlight-pale)' },
                  { icon: '🔭', label: 'Explore AI', desc: 'Free discovery map', to: '/explore', color: '#E8F8F5' },
                ].map(action => (
                  <Link
                    key={action.to}
                    to={action.to}
                    style={{
                      background: action.color,
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-xl)',
                      padding: 'var(--space-5)',
                      textDecoration: 'none',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--space-2)',
                      transition: 'all var(--transition-base)',
                    }}
                  >
                    <span style={{ fontSize: '1.75rem' }}>{action.icon}</span>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: '600', color: 'var(--text-primary)', fontSize: 'var(--text-base)' }}>
                      {action.label}
                    </span>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                      {action.desc}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          </div>

          {/* Right Sidebar: Recommendations & Profile */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            
            {/* Adaptive Recommendations */}
            <section>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: '700', color: 'var(--text-primary)', marginBottom: 'var(--space-4)' }}>
                Adaptive Recommendations
              </h3>
              {recommendations.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                  {recommendations.map(rec => (
                    <div key={rec.id} className="card card-flat" style={{ padding: 'var(--space-4)' }}>
                      <div style={{ fontSize: 'var(--text-sm)', fontWeight: '600', color: 'var(--text-primary)', marginBottom: 'var(--space-1)' }}>
                        {rec.title}
                      </div>
                      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', margin: '0 0 var(--space-2) 0', lineHeight: '1.4' }}>
                        {rec.description}
                      </p>
                      <div style={{ fontSize: '11px', color: 'var(--green-dark)', background: 'var(--green-pale)', padding: 'var(--space-1) var(--space-2)', borderRadius: 'var(--radius-sm)' }}>
                        💡 <strong>Why:</strong> {rec.reason}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ background: 'var(--surface)', border: '1px dashed var(--border)', borderRadius: 'var(--radius-xl)', padding: 'var(--space-6)', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.5rem', marginBottom: 'var(--space-2)' }}>🎯</div>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', margin: 0, lineHeight: '1.6' }}>
                    Personalized recommendations will appear here as you run experiments and complete quizzes.
                  </p>
                </div>
              )}
            </section>

            {/* Profile Card */}
            <section>
              <div className="card card-flat" style={{ padding: 'var(--space-5)' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-base)', fontWeight: '600', color: 'var(--text-primary)', marginBottom: 'var(--space-4)' }}>
                  Student Profile
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                  {[
                    { label: 'Level', value: data?.profile?.preferred_difficulty || 'beginner' },
                    { label: 'Weekly goal', value: `${data?.profile?.weekly_hours_goal || 5} hours` },
                    { label: 'Diagnostic', value: diagnosticDone ? 'Completed' : 'Pending' },
                    { label: 'XP Points', value: `${stats.total_xp} XP` },
                  ].map(item => (
                    <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{item.label}</span>
                      <span style={{ fontSize: 'var(--text-sm)', fontWeight: '500', color: 'var(--text-primary)', textTransform: 'capitalize' }}>
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
                <Link to="/profile" className="btn btn-secondary btn-sm" style={{ width: '100%', marginTop: 'var(--space-4)', display: 'block', textAlign: 'center' }}>
                  Edit Profile
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* ─── Diagnostic Assessment Modal ──────────────────────────────────── */}
      {showDiagModal && diagData && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 'var(--space-4)' }}>
          <div className="card" style={{ maxWidth: '640px', width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: 'var(--space-8)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: '700', margin: 0 }}>
                {diagData.title}
              </h2>
              <button onClick={() => { setShowDiagModal(false); setDiagResult(null); }} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>✕</button>
            </div>
            
            {diagResult ? (
              <div>
                <div className="alert alert-success" style={{ marginBottom: 'var(--space-4)' }}>
                  🎉 {diagResult.message}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
                  <div className="stat-card" style={{ padding: 'var(--space-4)' }}>
                    <div className="stat-info">
                      <div className="stat-value">{diagResult.percentage}%</div>
                      <div className="stat-label">Diagnostic Score</div>
                    </div>
                  </div>
                  <div className="stat-card" style={{ padding: 'var(--space-4)' }}>
                    <div className="stat-info">
                      <div className="stat-value" style={{ textTransform: 'capitalize' }}>{diagResult.recommended_level}</div>
                      <div className="stat-label">Recommended Level</div>
                    </div>
                  </div>
                </div>
                <button onClick={() => { setShowDiagModal(false); setDiagResult(null); }} className="btn btn-primary btn-md" style={{ width: '100%' }}>
                  Done & Continue Learning →
                </button>
              </div>
            ) : (
              <div>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginBottom: 'var(--space-6)' }}>
                  {diagData.description}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', marginBottom: 'var(--space-6)' }}>
                  {diagData.questions.map((q: any) => (
                    <div key={q.id} style={{ background: 'var(--bg-secondary)', padding: 'var(--space-4)', borderRadius: 'var(--radius-md)' }}>
                      <div style={{ fontSize: 'var(--text-xs)', fontWeight: '700', color: 'var(--green-dark)', marginBottom: 'var(--space-1)' }}>
                        {q.skill}
                      </div>
                      <div style={{ fontSize: 'var(--text-sm)', fontWeight: '600', color: 'var(--text-primary)', marginBottom: 'var(--space-3)' }}>
                        {q.id + 1}. {q.question_text}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                        {q.options.map((opt: string, oi: number) => (
                          <label key={oi} style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center', fontSize: 'var(--text-xs)', cursor: 'pointer' }}>
                            <input
                              type="radio"
                              name={`question_${q.id}`}
                              checked={diagAnswers[String(q.id)] === opt}
                              onChange={() => setDiagAnswers(prev => ({ ...prev, [String(q.id)]: opt }))}
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  onClick={handleDiagnosticSubmit}
                  disabled={submittingDiag || Object.keys(diagAnswers).length === 0}
                  className="btn btn-primary btn-md"
                  style={{ width: '100%' }}
                >
                  {submittingDiag ? 'Grading & Calibrating…' : 'Submit Diagnostic Answers'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
