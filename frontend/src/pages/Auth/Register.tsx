/**
 * Registration page with multi-step onboarding:
 * Step 1 — Account details
 * Step 2 — Learning preferences
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { ApiError } from '../../lib/api';

type Step = 1 | 2;

const EXPERIENCE_OPTIONS = [
  { value: 'none', label: '🌱 No programming experience', desc: 'I\'m starting from scratch' },
  { value: 'some_programming', label: '💻 Some programming experience', desc: 'I know a bit of coding but no AI/ML' },
  { value: 'some_ml', label: '📊 Some data science / ML exposure', desc: 'I\'ve touched some ML concepts' },
];

const GOAL_OPTIONS = [
  { value: 'understand_ai', label: 'Understand how AI works' },
  { value: 'build_projects', label: 'Build AI projects and applications' },
  { value: 'career_change', label: 'Career transition into AI/ML' },
  { value: 'academic_research', label: 'Academic research in AI' },
  { value: 'skill_upgrade', label: 'Upgrade skills in my existing role' },
];

export function RegisterPage() {
  const navigate = useNavigate();
  const { register, isLoading } = useAuthStore();
  const [step, setStep] = useState<Step>(1);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    confirmPassword: '',
    prior_experience: 'none',
    learning_goal: '',
  });

  const validateStep1 = () => {
    if (!form.full_name.trim()) return 'Please enter your name';
    if (!form.email.includes('@')) return 'Please enter a valid email address';
    if (form.password.length < 8) return 'Password must be at least 8 characters';
    if (!/[A-Za-z]/.test(form.password)) return 'Password must contain at least one letter';
    if (!/[0-9]/.test(form.password)) return 'Password must contain at least one number';
    if (form.password !== form.confirmPassword) return 'Passwords do not match';
    return null;
  };

  const handleNext = () => {
    const err = validateStep1();
    if (err) { setError(err); return; }
    setError('');
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await register({
        email: form.email,
        password: form.password,
        full_name: form.full_name,
        learning_goal: form.learning_goal || undefined,
        prior_experience: form.prior_experience,
      });
      navigate('/dashboard');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to create account. Please try again.');
      }
    }
  };

  return (
    <div
      style={{
        minHeight: 'calc(100vh - var(--nav-height))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--space-8)',
        background: 'var(--bg)',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          backgroundImage: `radial-gradient(circle, var(--border-light) 1px, transparent 1px)`,
          backgroundSize: '28px 28px',
          opacity: 0.5,
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          width: '100%',
          maxWidth: '500px',
          position: 'relative',
          animation: 'fadeInUp 0.4s ease',
        }}
      >
        <div className="card" style={{ padding: 'var(--space-10)', boxShadow: 'var(--shadow-xl)' }}>
          {/* Header */}
          <div style={{ marginBottom: 'var(--space-8)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-6)' }}>
              <div className="nav-logo-mark">A</div>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: '700', fontSize: 'var(--text-xl)', color: 'var(--text-primary)' }}>AIPath</span>
            </div>

            {/* Step indicator */}
            <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-5)' }}>
              {[1, 2].map(s => (
                <div
                  key={s}
                  style={{
                    height: '4px',
                    borderRadius: 'var(--radius-full)',
                    flex: 1,
                    background: s <= step ? 'var(--accent)' : 'var(--border)',
                    transition: 'background var(--transition-base)',
                  }}
                />
              ))}
            </div>

            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: '700', color: 'var(--text-primary)', marginBottom: 'var(--space-2)' }}>
              {step === 1 ? 'Create your account' : 'Your learning profile'}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', margin: 0 }}>
              {step === 1
                ? 'Step 1 of 2 — Account details'
                : 'Step 2 of 2 — Personalise your experience'}
            </p>
          </div>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: 'var(--space-5)', animation: 'fadeIn 0.2s ease' }}>
              <span>⚠</span><span>{error}</span>
            </div>
          )}

          {/* Step 1 */}
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="register-name">Full Name</label>
                <input
                  id="register-name"
                  type="text"
                  className="form-input"
                  placeholder="Your full name"
                  value={form.full_name}
                  onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
                  autoComplete="name"
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="register-email">Email address</label>
                <input
                  id="register-email"
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  autoComplete="email"
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="register-password">Password</label>
                <input
                  id="register-password"
                  type="password"
                  className="form-input"
                  placeholder="Minimum 8 characters with a letter and number"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  autoComplete="new-password"
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="register-confirm">Confirm Password</label>
                <input
                  id="register-confirm"
                  type="password"
                  className="form-input"
                  placeholder="••••••••"
                  value={form.confirmPassword}
                  onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))}
                  autoComplete="new-password"
                />
              </div>
              <button
                id="register-next-btn"
                type="button"
                className="btn btn-primary btn-lg"
                onClick={handleNext}
                style={{ width: '100%' }}
              >
                Next Step →
              </button>
            </div>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
                {/* Experience level */}
                <div>
                  <div className="form-label" style={{ marginBottom: 'var(--space-3)' }}>
                    What is your current experience level?
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                    {EXPERIENCE_OPTIONS.map(opt => (
                      <label
                        key={opt.value}
                        htmlFor={`exp-${opt.value}`}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 'var(--space-3)',
                          padding: 'var(--space-4)',
                          borderRadius: 'var(--radius-lg)',
                          border: `2px solid ${form.prior_experience === opt.value ? 'var(--accent)' : 'var(--border)'}`,
                          background: form.prior_experience === opt.value ? 'var(--accent-pale)' : 'var(--surface)',
                          cursor: 'pointer',
                          transition: 'all var(--transition-fast)',
                        }}
                      >
                        <input
                          id={`exp-${opt.value}`}
                          type="radio"
                          name="experience"
                          value={opt.value}
                          checked={form.prior_experience === opt.value}
                          onChange={() => setForm(f => ({ ...f, prior_experience: opt.value }))}
                          style={{ marginTop: '2px' }}
                        />
                        <div>
                          <div style={{ fontWeight: '500', fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>{opt.label}</div>
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '2px' }}>{opt.desc}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Learning goal */}
                <div>
                  <div className="form-label" style={{ marginBottom: 'var(--space-3)' }}>
                    What is your primary learning goal? <span style={{ color: 'var(--text-disabled)' }}>(optional)</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2)' }}>
                    {GOAL_OPTIONS.map(opt => (
                      <label
                        key={opt.value}
                        htmlFor={`goal-${opt.value}`}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 'var(--space-2)',
                          padding: 'var(--space-3)',
                          borderRadius: 'var(--radius-md)',
                          border: `1.5px solid ${form.learning_goal === opt.value ? 'var(--green)' : 'var(--border)'}`,
                          background: form.learning_goal === opt.value ? 'var(--green-pale)' : 'var(--surface)',
                          cursor: 'pointer',
                          fontSize: 'var(--text-xs)',
                          fontWeight: '500',
                          color: form.learning_goal === opt.value ? 'var(--green-dark)' : 'var(--text-secondary)',
                          transition: 'all var(--transition-fast)',
                        }}
                      >
                        <input
                          id={`goal-${opt.value}`}
                          type="radio"
                          name="goal"
                          value={opt.value}
                          checked={form.learning_goal === opt.value}
                          onChange={() => setForm(f => ({ ...f, learning_goal: opt.value }))}
                          style={{ display: 'none' }}
                        />
                        {opt.label}
                      </label>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-lg"
                    onClick={() => { setStep(1); setError(''); }}
                    style={{ flex: 1 }}
                  >
                    ← Back
                  </button>
                  <button
                    id="register-submit-btn"
                    type="submit"
                    className="btn btn-primary btn-lg"
                    disabled={isLoading}
                    style={{ flex: 2 }}
                  >
                    {isLoading ? (
                      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-2)' }}>
                        <span className="spinner" style={{ width: '16px', height: '16px' }} />
                        Creating account…
                      </span>
                    ) : 'Start Learning 🎉'}
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="divider-label" style={{ margin: 'var(--space-6) 0' }}>
            <span>already have an account?</span>
          </div>
          <Link to="/login" className="btn btn-ghost btn-md" style={{ width: '100%', display: 'block', textAlign: 'center' }}>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
