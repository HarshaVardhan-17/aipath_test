/**
 * Profile page — view and edit student profile settings.
 */
import { useState, useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { authApi, usersApi, type UserWithProfile } from '../lib/api';

export function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const [profile, setProfile] = useState({ bio: '', learning_goal: '', preferred_difficulty: 'beginner', weekly_hours_goal: 5 });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.profile) {
      setProfile({
        bio: user.profile.bio || '',
        learning_goal: user.profile.learning_goal || '',
        preferred_difficulty: user.profile.preferred_difficulty || 'beginner',
        weekly_hours_goal: user.profile.weekly_hours_goal || 5,
      });
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      await usersApi.updateProfile(profile);
      const updated = await authApi.me();
      setUser(updated as UserWithProfile);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError('Could not save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const initials = user?.full_name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || '?';

  return (
    <div style={{ background: 'var(--bg)', minHeight: 'calc(100vh - var(--nav-height))' }}>
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border-light)', padding: 'var(--space-10) 0 var(--space-8)' }}>
        <div className="container">
          <div className="section-label">Account Settings</div>
          <h1 className="page-title">My Profile</h1>
        </div>
      </div>

      <div className="container" style={{ padding: 'var(--space-10) var(--space-6)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 'var(--space-8)', alignItems: 'start' }}>
          {/* Avatar sidebar */}
          <div className="card" style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
            <div
              style={{
                width: '80px', height: '80px',
                borderRadius: 'var(--radius-full)',
                background: 'var(--green)',
                color: 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-display)', fontWeight: '700', fontSize: 'var(--text-2xl)',
                margin: '0 auto var(--space-4)',
              }}
            >
              {initials}
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: '700', fontSize: 'var(--text-xl)', color: 'var(--text-primary)', marginBottom: 'var(--space-1)' }}>
              {user?.full_name}
            </div>
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginBottom: 'var(--space-5)' }}>{user?.email}</div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {[
                { label: 'XP', value: user?.profile?.total_xp ?? 0 },
                { label: 'Streak', value: `${user?.profile?.streak_days ?? 0} days` },
                { label: 'Level', value: user?.profile?.preferred_difficulty ?? 'beginner' },
              ].map(stat => (
                <div key={stat.label} style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-2) 0', borderBottom: '1px solid var(--border-light)' }}>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', fontWeight: '600', letterSpacing: '0.08em', textTransform: 'uppercase' }}>{stat.label}</span>
                  <span style={{ fontSize: 'var(--text-sm)', fontWeight: '600', color: 'var(--text-primary)', textTransform: 'capitalize' }}>{stat.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Edit form */}
          <div className="card" style={{ padding: 'var(--space-8)' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: '700', color: 'var(--text-primary)', marginBottom: 'var(--space-6)' }}>
              Edit Profile
            </h2>

            {error && <div className="alert alert-error" style={{ marginBottom: 'var(--space-5)' }}>{error}</div>}
            {saved && <div className="alert alert-success" style={{ marginBottom: 'var(--space-5)' }}>✓ Profile saved successfully!</div>}

            <form onSubmit={handleSave}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="profile-bio">Bio <span style={{ color: 'var(--text-disabled)' }}>(optional)</span></label>
                  <textarea
                    id="profile-bio"
                    className="form-input form-textarea"
                    placeholder="Tell us about yourself…"
                    value={profile.bio}
                    onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))}
                    rows={3}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="profile-goal">Learning Goal</label>
                  <input
                    id="profile-goal"
                    type="text"
                    className="form-input"
                    placeholder="What do you want to achieve?"
                    value={profile.learning_goal}
                    onChange={e => setProfile(p => ({ ...p, learning_goal: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="profile-difficulty">Preferred Difficulty Level</label>
                  <select
                    id="profile-difficulty"
                    className="form-input form-select"
                    value={profile.preferred_difficulty}
                    onChange={e => setProfile(p => ({ ...p, preferred_difficulty: e.target.value }))}
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="profile-hours">
                    Weekly Study Goal: <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>{profile.weekly_hours_goal} hours</span>
                  </label>
                  <input
                    id="profile-hours"
                    type="range"
                    min={1} max={40} step={1}
                    value={profile.weekly_hours_goal}
                    onChange={e => setProfile(p => ({ ...p, weekly_hours_goal: Number(e.target.value) }))}
                    style={{ width: '100%', accentColor: 'var(--accent)' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                    <span>1 hr/week</span><span>40 hrs/week</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 'var(--space-3)', paddingTop: 'var(--space-2)' }}>
                  <button type="submit" className="btn btn-primary btn-lg" disabled={saving} id="profile-save-btn">
                    {saving ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                        <span className="spinner" style={{ width: '16px', height: '16px', borderTopColor: 'white' }} />
                        Saving…
                      </span>
                    ) : 'Save Changes'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
