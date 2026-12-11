/**
 * Navigation component — sticky top bar with responsive mobile menu.
 * "Learning Atelier" aesthetic: clean, editorial, warm.
 */
import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';

export function Navigation() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const initials = user?.full_name
    ? user.full_name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : '?';

  return (
    <nav
      className="nav"
      style={{
        boxShadow: scrolled ? 'var(--shadow-md)' : 'none',
        transition: 'box-shadow var(--transition-base)',
        position: 'sticky',
        top: 0,
        zIndex: 1000,
      }}
    >
      <div className="nav-inner">
        {/* Logo */}
        <Link to="/" className="nav-logo" onClick={() => setMenuOpen(false)}>
          <div className="nav-logo-mark">A</div>
          <span className="nav-logo-text">AIPath</span>
        </Link>

        {/* Desktop Navigation Links */}
        {isAuthenticated && (
          <ul className="nav-links" aria-label="Main navigation">
            <li>
              <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span>⬡</span> Dashboard
              </NavLink>
            </li>
            <li>
              <NavLink to="/learn" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span>📚</span> Learn
              </NavLink>
            </li>
            <li>
              <NavLink to="/explore" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span>🔭</span> Explore
              </NavLink>
            </li>
            <li>
              <NavLink to="/tutor" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span>🤖</span> AI Tutor
              </NavLink>
            </li>
            <li>
              <NavLink to="/experiments" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span>⚗️</span> Experiments
              </NavLink>
            </li>
            <li>
              <NavLink to="/roadmap" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span>🗺️</span> Roadmap
              </NavLink>
            </li>
            <li>
              <NavLink to="/lab" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span>💻</span> Coding Lab
              </NavLink>
            </li>
            <li>
              <NavLink to="/projects" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span>🏆</span> Projects
              </NavLink>
            </li>
          </ul>
        )}

        {/* Auth Actions */}
        <div className="nav-actions">
          {isAuthenticated ? (
            <div ref={menuRef} style={{ position: 'relative' }}>
              {/* Profile avatar button */}
              <button
                id="nav-profile-btn"
                type="button"
                onClick={() => setMenuOpen(prev => !prev)}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--green)',
                  color: 'white',
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-display)',
                  fontWeight: '600',
                  fontSize: 'var(--text-sm)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all var(--transition-fast)',
                }}
                aria-label="Open user menu"
                aria-expanded={menuOpen}
              >
                {initials}
              </button>

              {/* Dropdown menu */}
              {menuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    right: 0,
                    background: 'var(--surface)',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-xl)',
                    boxShadow: 'var(--shadow-xl)',
                    minWidth: '220px',
                    overflow: 'hidden',
                    animation: 'fadeInDown 0.2s ease',
                    zIndex: 2000,
                  }}
                >
                  <div style={{ padding: 'var(--space-4)', borderBottom: '1px solid var(--border-light)' }}>
                    <div style={{ fontWeight: '600', fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>
                      {user?.full_name}
                    </div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '2px', wordBreak: 'break-all' }}>
                      {user?.email}
                    </div>
                  </div>
                  <div style={{ padding: 'var(--space-2)' }}>
                    <Link
                      to="/profile"
                      onClick={() => setMenuOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: 'var(--space-2) var(--space-3)',
                        borderRadius: 'var(--radius-md)',
                        color: 'var(--text-secondary)',
                        fontSize: 'var(--text-sm)',
                        transition: 'all var(--transition-fast)',
                        textDecoration: 'none',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-secondary)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                      <span>👤</span> My Profile
                    </Link>
                    <Link
                      to="/projects"
                      onClick={() => setMenuOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: 'var(--space-2) var(--space-3)',
                        borderRadius: 'var(--radius-md)',
                        color: 'var(--text-secondary)',
                        fontSize: 'var(--text-sm)',
                        transition: 'all var(--transition-fast)',
                        textDecoration: 'none',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-secondary)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                      <span>🗂️</span> My Projects
                    </Link>
                  </div>
                  <div style={{ padding: 'var(--space-2)', borderTop: '1px solid var(--border-light)' }}>
                    <button
                      id="nav-logout-btn"
                      type="button"
                      onClick={handleLogout}
                      style={{
                        width: '100%',
                        padding: 'var(--space-2) var(--space-3)',
                        borderRadius: 'var(--radius-md)',
                        border: 'none',
                        background: 'transparent',
                        color: 'var(--error)',
                        fontSize: 'var(--text-sm)',
                        cursor: 'pointer',
                        textAlign: 'left',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all var(--transition-fast)',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'var(--error-pale)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                      <span>↩</span> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
