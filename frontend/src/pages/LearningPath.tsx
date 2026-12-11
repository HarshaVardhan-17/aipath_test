/**
 * Learning Path page — full curriculum roadmap view.
 * Shows all courses with enrollment state and progress.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { learningApi, type Course, type Enrollment } from '../lib/api';

function DifficultyBadge({ level }: { level: string }) {
  return (
    <span className={`badge badge-${level}`} style={{ fontSize: 'var(--text-xs)' }}>
      {level.charAt(0).toUpperCase() + level.slice(1)}
    </span>
  );
}

export function LearningPathPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState<number | null>(null);
  const [filter, setFilter] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');

  useEffect(() => {
    const load = async () => {
      try {
        const [roadmap, enrs] = await Promise.all([
          learningApi.roadmap(),
          learningApi.enrollments(),
        ]);
        setCourses(roadmap);
        setEnrollments(enrs);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const enrollmentMap = new Map(enrollments.map(e => [e.course_id, e]));

  const handleEnroll = async (courseId: number) => {
    setEnrolling(courseId);
    try {
      const enr = await learningApi.enroll(courseId);
      setEnrollments(prev => {
        const existing = prev.find(e => e.course_id === courseId);
        if (existing) return prev;
        return [...prev, enr];
      });
    } finally {
      setEnrolling(null);
    }
  };

  const filtered = filter === 'all' ? courses : courses.filter(c => c.difficulty === filter);

  return (
    <div style={{ background: 'var(--bg)', minHeight: 'calc(100vh - var(--nav-height))' }}>
      {/* Page header */}
      <div
        style={{
          background: 'var(--surface)',
          borderBottom: '1px solid var(--border-light)',
          padding: 'var(--space-12) 0 var(--space-8)',
        }}
      >
        <div className="container">
          <div className="section-label">AI Learning Journey</div>
          <h1 className="page-title">Learning Path</h1>
          <p className="page-subtitle" style={{ maxWidth: '560px' }}>
            A structured curriculum taking you from AI fundamentals through to deploying
            real AI systems. Work through courses in sequence or explore topics that
            interest you.
          </p>

          {/* Filters */}
          <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-6)', flexWrap: 'wrap', alignItems: 'center' }}>
            {(['all', 'beginner', 'intermediate', 'advanced'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`btn btn-sm ${filter === f ? 'btn-green' : 'btn-secondary'}`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
            <Link
              to="/roadmap"
              className="btn btn-sm btn-ghost"
              style={{
                marginLeft: 'auto',
                border: '1px solid var(--green)',
                color: 'var(--green-dark)',
                fontSize: '11px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <span>🗺️</span>
              <span>Roadmap with Open Sources ↗</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: 'var(--space-10) var(--space-6)' }}>
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--space-6)' }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card" style={{ height: '220px' }}>
                <div className="skeleton" style={{ height: '80px', marginBottom: 'var(--space-4)' }} />
                <div className="skeleton" style={{ height: '20px', width: '60%', marginBottom: 'var(--space-2)' }} />
                <div className="skeleton" style={{ height: '14px', width: '90%' }} />
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Learning path visual */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: 'var(--space-6)',
              }}
            >
              {filtered.map((course, idx) => {
                const enrollment = enrollmentMap.get(course.id);
                const isEnrolled = !!enrollment;
                const isCompleted = enrollment?.status === 'completed';

                return (
                  <div
                    key={course.id}
                    className="course-card animate-fadeInUp"
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    {/* Header */}
                    <div
                      className="course-card-header"
                      style={{
                        background: (course.color || '#28594C') + '15',
                        borderBottom: '1px solid var(--border-light)',
                        position: 'relative',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                        <div
                          style={{
                            width: '44px',
                            height: '44px',
                            background: (course.color || '#28594C') + '25',
                            borderRadius: 'var(--radius-lg)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.5rem',
                          }}
                        >
                          {course.icon || '📚'}
                        </div>
                        <div>
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', fontWeight: '600', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                            {`Course ${course.sequence_order}`}
                          </div>
                        </div>
                      </div>
                      <div style={{ position: 'absolute', top: 'var(--space-4)', right: 'var(--space-4)', display: 'flex', gap: 'var(--space-2)' }}>
                        <DifficultyBadge level={course.difficulty} />
                        {isCompleted && <span className="badge badge-success">✓ Done</span>}
                        {isEnrolled && !isCompleted && <span className="badge badge-green">Enrolled</span>}
                      </div>
                    </div>

                    {/* Body */}
                    <div className="course-card-body">
                      <h3 className="course-card-title">{course.title}</h3>
                      {course.tagline && (
                        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--accent)', fontWeight: '500', marginBottom: 'var(--space-2)', fontStyle: 'italic' }}>
                          {course.tagline}
                        </p>
                      )}
                      <p className="course-card-desc">{course.description}</p>

                      {/* Progress if enrolled */}
                      {isEnrolled && enrollment && (
                        <div style={{ marginTop: 'var(--space-3)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-1)' }}>
                            <span>Progress</span>
                            <span>{enrollment.progress_percent.toFixed(0)}%</span>
                          </div>
                          <div className="progress-bar progress-bar-sm">
                            <div className="progress-bar-fill" style={{ width: `${enrollment.progress_percent}%` }} />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="course-card-footer">
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                        {course.estimated_hours ? `~${course.estimated_hours}h` : '—'}
                        {course.module_count ? ` · ${course.module_count} modules` : ''}
                      </div>

                      {isEnrolled ? (
                        <Link to={`/learn/${course.id}`} className="btn btn-green btn-sm">
                          {isCompleted ? 'Review' : 'Continue'} →
                        </Link>
                      ) : (
                        <button
                          onClick={() => handleEnroll(course.id)}
                          disabled={enrolling === course.id}
                          className="btn btn-primary btn-sm"
                        >
                          {enrolling === course.id ? (
                            <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
                              <span className="spinner" style={{ width: '12px', height: '12px' }} />
                            </span>
                          ) : 'Enroll'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {filtered.length === 0 && (
              <div className="empty-state">
                <div className="empty-state-icon">🔍</div>
                <div className="empty-state-title">No courses found</div>
                <div className="empty-state-desc">Try a different difficulty filter.</div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
