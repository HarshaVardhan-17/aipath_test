/**
 * Course Detail page — shows modules and lessons with content viewer,
 * sequential "Next Lesson →" auto-navigation, and a comprehensive
 * 15-question final assessment quiz required to achieve 100% course completion.
 */
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { learningApi, type CourseDetail, type Lesson } from '../lib/api';

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const COURSE_15_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "What is the primary difference between supervised learning and unsupervised learning?",
    options: [
      "Supervised learning trains on labelled input-target pairs; unsupervised learning finds patterns in unlabelled data.",
      "Supervised learning only uses neural networks, while unsupervised learning uses linear regression.",
      "Supervised learning does not require loss functions.",
      "There is no difference; they are synonymous terms."
    ],
    correctIndex: 0,
    explanation: "Supervised learning algorithms map inputs to known ground-truth targets (e.g. classification/regression), whereas unsupervised algorithms uncover latent groupings without labels."
  },
  {
    id: 2,
    question: "In tabular machine learning, what is a 'feature'?",
    options: [
      "The final prediction produced by the model.",
      "An individual measurable property or variable of the phenomenon being observed.",
      "The learning rate hyperparameter.",
      "A software bug discovered during training."
    ],
    correctIndex: 1,
    explanation: "Features (represented as matrix X) are the measurable input attributes—such as house size, patient age, or pixel brightness—used to make predictions."
  },
  {
    id: 3,
    question: "What is the core objective of a regression task in machine learning?",
    options: [
      "To predict a discrete class label (e.g., Cat vs. Dog).",
      "To predict a continuous numerical quantity (e.g., House Price or Temperature).",
      "To cluster data points into unlabelled clusters.",
      "To compress images without losing quality."
    ],
    correctIndex: 1,
    explanation: "Regression models output real-valued continuous numbers, whereas classification models output discrete category labels."
  },
  {
    id: 4,
    question: "What does 'overfitting' mean in machine learning?",
    options: [
      "The model performs exceptionally on both training and test data.",
      "The model is too simple to capture patterns in the training data.",
      "The model memorizes noise in the training data and fails to generalize to unseen test data.",
      "The model takes too long to load into memory."
    ],
    correctIndex: 2,
    explanation: "Overfitting occurs when a high-capacity model memorizes the training samples and idiosyncratic noise, resulting in poor performance on new, unseen data."
  },
  {
    id: 5,
    question: "Why are non-linear activation functions (like ReLU or Sigmoid) crucial in deep neural networks?",
    options: [
      "Without non-linear activations, stacking multiple linear layers collapses mathematically into a single linear transformation.",
      "They ensure that the model requires zero GPU RAM.",
      "They convert text into numerical vectors.",
      "They prevent gradient descent from updating weights."
    ],
    correctIndex: 0,
    explanation: "A linear function of a linear function is still just linear. Non-linear activations allow networks to learn complex, non-linear decision boundaries."
  },
  {
    id: 6,
    question: "What is the purpose of the backpropagation algorithm in neural networks?",
    options: [
      "To initialize all weights to zero.",
      "To calculate the gradients of the loss function with respect to weights using the calculus chain rule.",
      "To render visual charts in the user interface.",
      "To scrape web data for datasets."
    ],
    correctIndex: 1,
    explanation: "Backpropagation efficiently computes partial derivatives (gradients) of the error function backward through the network layers, enabling gradient descent to update weights."
  },
  {
    id: 7,
    question: "In Computer Vision, what does a convolutional filter (kernel) do?",
    options: [
      "Compresses the video stream to save bandwidth.",
      "Slides across an image matrix to compute spatial dot products, detecting edges, textures, and patterns.",
      "Calculates student attendance records.",
      "Randomly deletes 50% of the pixels."
    ],
    correctIndex: 1,
    explanation: "Convolutional kernels perform spatial matrix filtering, extracting hierarchical visual features from simple edges up to complex object parts."
  },
  {
    id: 8,
    question: "In Natural Language Processing (NLP), what is 'tokenization'?",
    options: [
      "Converting cryptocurrency into US dollars.",
      "Splitting continuous natural language text into discrete semantic units (words or subwords) for processing.",
      "Translating English into Spanish.",
      "Deleting punctuation marks from databases."
    ],
    correctIndex: 1,
    explanation: "Tokenization breaks raw text strings into discrete tokens (words, morphemes, or byte pairs) that are subsequently converted into numerical token IDs."
  },
  {
    id: 9,
    question: "In Retrieval-Augmented Generation (RAG), what is the function of vector embeddings?",
    options: [
      "To capture semantic similarity so questions can retrieve relevant document context through vector distance.",
      "To permanently alter the foundational weights of the large language model.",
      "To generate synthetic audio files.",
      "To automatically grade essays."
    ],
    correctIndex: 0,
    explanation: "Embeddings map text chunks into high-dimensional vector space where semantically related concepts are clustered close together (measured via cosine similarity)."
  },
  {
    id: 10,
    question: "What does the 'temperature' parameter control in Generative AI / Large Language Models?",
    options: [
      "The physical CPU temperature of the server.",
      "The randomness and diversity of next-token probability sampling (low = deterministic, high = creative).",
      "The number of GPUs allocated to the request.",
      "The maximum length of the output in characters."
    ],
    correctIndex: 1,
    explanation: "Temperature scales the logits before the softmax operation: lower values make top tokens dominate (focused/factual), while higher values flatten probabilities (more creative/diverse)."
  },
  {
    id: 11,
    question: "If detecting a rare medical condition where missing a positive patient is dangerous, which metric should be prioritized?",
    options: [
      "Recall (Sensitivity) to minimize false negatives.",
      "Precision to minimize false positives.",
      "Accuracy only.",
      "Model file size in megabytes."
    ],
    correctIndex: 0,
    explanation: "High Recall ensures that nearly all actual positive cases are flagged, minimizing the risk of lethal false negatives (missed diagnoses)."
  },
  {
    id: 12,
    question: "What is the primary advantage of Random Forests over a single Decision Tree?",
    options: [
      "It combines predictions of multiple uncorrelated trees (bagging), reducing variance and preventing overfitting.",
      "It requires no training data whatsoever.",
      "It only works with text data.",
      "It is always 100 times smaller in file size."
    ],
    correctIndex: 0,
    explanation: "Ensemble bagging in Random Forests aggregates diverse decision trees to smooth out individual tree variances and deliver robust generalization."
  },
  {
    id: 13,
    question: "What happens if the learning rate in Gradient Descent is set excessively high?",
    options: [
      "Training will finish in exactly 1 millisecond.",
      "The updates may overshoot the minimum, cause loss divergence, or oscillate chaotically.",
      "The model will become a decision tree.",
      "The weights will never change."
    ],
    correctIndex: 1,
    explanation: "An excessively large learning rate causes step updates to overshoot optimal minima, leading to numerical explosion (NaN loss) or divergence."
  },
  {
    id: 14,
    question: "In autonomous AI Agent architectures, what does the 'ReAct' framework represent?",
    options: [
      "A frontend web framework created by Meta.",
      "A synergy of Reasoning (thought formulation) and Acting (tool invocation and observation analysis).",
      "A method for compressing relational databases.",
      "A hardware acceleration protocol for TPUs."
    ],
    correctIndex: 1,
    explanation: "ReAct prompts the model to interleave reasoning thoughts ('What do I need next?') with concrete action execution ('Call search/calculator') and observation interpretation."
  },
  {
    id: 15,
    question: "Why must a machine learning dataset be partitioned into separate Train and Test splits?",
    options: [
      "To provide an unbiased empirical evaluation of how well the trained model generalizes to new, unseen data.",
      "To satisfy Python syntactic indentation rules.",
      "Because GPUs can only process 50% of data at a time.",
      "To double the number of rows in the dataset."
    ],
    correctIndex: 0,
    explanation: "Evaluating models on data never seen during training is the cornerstone of scientific ML validation, preventing deceptive high performance from data memorization."
  }
];

export function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [loadingLesson, setLoadingLesson] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [enrolled, setEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<number>>(new Set());
  const [completing, setCompleting] = useState(false);
  const [completionFeedback, setCompletionFeedback] = useState<string | null>(null);

  // Course Progress & 15-Question Quiz State
  const [courseProgress, setCourseProgress] = useState(0);
  const [isCourseCompleted, setIsCourseCompleted] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState<{ correct: number; total: number; percent: number; passed: boolean } | null>(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  useEffect(() => {
    if (!courseId) return;
    const load = async () => {
      try {
        const [courseData, enrollments] = await Promise.all([
          learningApi.course(Number(courseId)),
          learningApi.enrollments(),
        ]);
        setCourse(courseData);
        const myEnrollment = enrollments.find(e => e.course_id === Number(courseId));
        if (myEnrollment) {
          setEnrolled(true);
          setCourseProgress(myEnrollment.progress_percent);
          setIsCourseCompleted(myEnrollment.progress_percent >= 100);
        }
      } catch {
        setError('Course not found.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [courseId]);

  const handleEnroll = async () => {
    if (!courseId) return;
    setEnrolling(true);
    try {
      await learningApi.enroll(Number(courseId));
      setEnrolled(true);
      setCourseProgress(0);
    } finally {
      setEnrolling(false);
    }
  };

  const loadLesson = async (lessonId: number) => {
    setLoadingLesson(true);
    setCompletionFeedback(null);
    try {
      const lesson = await learningApi.lesson(lessonId);
      setSelectedLesson(lesson);
    } finally {
      setLoadingLesson(false);
    }
  };

  const handleCompleteLesson = async () => {
    if (!selectedLesson) return;
    setCompleting(true);
    try {
      const res = await learningApi.completeLesson(selectedLesson.id);
      setCompletedLessonIds(prev => new Set(prev).add(selectedLesson.id));
      setCourseProgress(res.progress_percent);
      setIsCourseCompleted(res.course_completed);
      setCompletionFeedback(`🎉 Lesson completed! +${res.xp_earned} XP earned. Course progress: ${res.progress_percent}%`);
    } catch {
      setCompletionFeedback('Could not record completion. Please try again.');
    } finally {
      setCompleting(false);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!courseId) return;
    const total = COURSE_15_QUESTIONS.length;
    let correct = 0;
    COURSE_15_QUESTIONS.forEach(q => {
      if (quizAnswers[q.id] === q.correctIndex) {
        correct++;
      }
    });
    const percent = Math.round((correct / total) * 100);
    const passed = percent >= 70;

    setQuizScore({ correct, total, percent, passed });
    setQuizSubmitted(true);
    setSubmittingQuiz(true);

    try {
      const res = await learningApi.completeCourseQuiz(Number(courseId), {
        score_percent: percent,
        correct_count: correct,
        total_questions: total,
      });

      if (res.passed) {
        setCourseProgress(100);
        setIsCourseCompleted(true);
      }
    } catch {
      // Non-fatal if server handles fallback
    } finally {
      setSubmittingQuiz(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 'var(--space-16)', textAlign: 'center' }}>
        <div className="spinner" style={{ width: '32px', height: '32px', margin: '0 auto' }} />
      </div>
    );
  }
  if (error || !course) {
    return (
      <div className="container" style={{ padding: 'var(--space-16) var(--space-6)' }}>
        <div className="alert alert-error">{error || 'Course not found.'}</div>
        <Link to="/learn" className="btn btn-secondary btn-md" style={{ marginTop: 'var(--space-4)' }}>← Back to Curriculum</Link>
      </div>
    );
  }

  const allLessons = course.modules.flatMap(m => m.lessons);
  const currentIndex = allLessons.findIndex(l => l.id === selectedLesson?.id);
  const nextLesson = currentIndex !== -1 && currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;
  const isLastLesson = currentIndex === allLessons.length - 1;

  const lessonTypeIcon: Record<string, string> = {
    theory: '📖', example: '💡', exercise: '✍️', quiz: '❓',
    experiment: '⚗️', coding: '💻', video: '🎥',
  };

  return (
    <div style={{ background: 'var(--bg)', minHeight: 'calc(100vh - var(--nav-height))' }}>
      {/* Course header */}
      <div
        style={{
          background: 'var(--surface)',
          borderBottom: '1px solid var(--border-light)',
          padding: 'var(--space-10) 0 var(--space-8)',
        }}
      >
        <div className="container">
          <Link to="/learn" style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 'var(--space-1)', marginBottom: 'var(--space-5)' }}>
            ← Curriculum
          </Link>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--space-6)', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-5)' }}>
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  background: (course.color || '#28594C') + '20',
                  borderRadius: 'var(--radius-xl)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '2rem',
                  flexShrink: 0,
                }}
              >
                {course.icon || '📚'}
              </div>
              <div>
                <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-3)', alignItems: 'center' }}>
                  <span className={`badge badge-${course.difficulty}`}>{course.difficulty}</span>
                  {enrolled && (
                    <span className={`badge ${isCourseCompleted ? 'badge-green' : 'badge-intermediate'}`}>
                      {isCourseCompleted ? '✓ 100% Completed' : `${courseProgress}% Complete`}
                    </span>
                  )}
                </div>
                <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: '700', color: 'var(--text-primary)', marginBottom: 'var(--space-2)' }}>
                  {course.title}
                </h1>
                {course.tagline && (
                  <p style={{ color: 'var(--accent)', fontSize: 'var(--text-base)', fontStyle: 'italic', marginBottom: 'var(--space-3)' }}>
                    {course.tagline}
                  </p>
                )}
                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', maxWidth: '560px', lineHeight: '1.65' }}>
                  {course.description}
                </p>
                <div style={{ display: 'flex', gap: 'var(--space-5)', marginTop: 'var(--space-4)' }}>
                  {course.estimated_hours && (
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>⏱ ~{course.estimated_hours} hours</span>
                  )}
                  {course.modules.length > 0 && (
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                      📂 {course.modules.length} modules ·{' '}
                      {allLessons.length} lessons
                    </span>
                  )}
                </div>
              </div>
            </div>
            {!enrolled ? (
              <button
                onClick={handleEnroll}
                disabled={enrolling}
                className="btn btn-primary btn-lg"
                style={{ flexShrink: 0 }}
              >
                {enrolling ? 'Enrolling…' : 'Enroll Now'}
              </button>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', alignItems: 'flex-end' }}>
                <span className={`badge ${isCourseCompleted ? 'badge-green' : 'badge-success'}`} style={{ fontSize: 'var(--text-sm)', padding: '0.5em 1em' }}>
                  {isCourseCompleted ? '🏆 100% Mastered' : '✓ Enrolled'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowQuiz(true)}
                  className="btn btn-secondary btn-sm"
                  style={{ fontSize: '11px' }}
                >
                  🎯 Final Quiz ({COURSE_15_QUESTIONS.length} Questions)
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container" style={{ padding: 'var(--space-8) var(--space-6)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 'var(--space-8)', alignItems: 'start' }}>
          
          {/* Sidebar — module/lesson navigator */}
          <div
            style={{
              position: 'sticky',
              top: 'calc(var(--nav-height) + var(--space-4))',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'var(--text-lg)',
                  fontWeight: '700',
                  margin: 0,
                  color: 'var(--text-primary)',
                }}
              >
                Course Content
              </h3>
              {enrolled && (
                <span style={{ fontSize: 'var(--text-xs)', fontWeight: '700', color: 'var(--green-dark)' }}>
                  {courseProgress}%
                </span>
              )}
            </div>

            {/* Progress Bar */}
            {enrolled && (
              <div style={{ height: '6px', background: 'var(--border-light)', borderRadius: '3px', overflow: 'hidden', marginBottom: 'var(--space-5)' }}>
                <div style={{ height: '100%', width: `${courseProgress}%`, background: isCourseCompleted ? 'var(--green)' : 'var(--accent)', transition: 'width 0.4s ease' }}></div>
              </div>
            )}

            {course.modules.map((module, mi) => (
              <div key={module.id} style={{ marginBottom: 'var(--space-5)' }}>
                <div
                  style={{
                    fontSize: 'var(--text-xs)',
                    fontWeight: '700',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: 'var(--text-muted)',
                    padding: 'var(--space-2) 0',
                    marginBottom: 'var(--space-2)',
                    borderBottom: '1px solid var(--border-light)',
                  }}
                >
                  Module {mi + 1}: {module.title}
                </div>
                {module.lessons.map(lesson => (
                  <button
                    key={lesson.id}
                    onClick={() => loadLesson(lesson.id)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-2)',
                      padding: 'var(--space-2) var(--space-3)',
                      borderRadius: 'var(--radius-md)',
                      border: 'none',
                      background: selectedLesson?.id === lesson.id ? 'var(--green-pale)' : 'transparent',
                      color: selectedLesson?.id === lesson.id ? 'var(--green-dark)' : 'var(--text-secondary)',
                      fontSize: 'var(--text-sm)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all var(--transition-fast)',
                      fontWeight: selectedLesson?.id === lesson.id ? '600' : '400',
                      marginBottom: 'var(--space-1)',
                    }}
                    disabled={!enrolled}
                    title={!enrolled ? 'Enroll to access lessons' : ''}
                  >
                    <span>{lessonTypeIcon[lesson.lesson_type] || '📄'}</span>
                    <span style={{ flex: 1 }}>{lesson.title}</span>
                    {lesson.estimated_minutes && (
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-disabled)' }}>
                        {lesson.estimated_minutes}m
                      </span>
                    )}
                  </button>
                ))}
              </div>
            ))}

            {/* Course Final Quiz Sidebar Link */}
            {enrolled && (
              <div style={{ marginTop: 'var(--space-6)', paddingTop: 'var(--space-4)', borderTop: '1px dashed var(--border)' }}>
                <button
                  type="button"
                  onClick={() => setShowQuiz(true)}
                  className={`btn btn-sm ${isCourseCompleted ? 'btn-green' : 'btn-primary'}`}
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  {isCourseCompleted ? '🏆 Final Quiz (Passed)' : '🎯 Take Final 15-Question Quiz'}
                </button>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', textAlign: 'center', marginTop: '4px' }}>
                  Required to achieve 100% course completeness
                </div>
              </div>
            )}
          </div>

          {/* Lesson content area */}
          <div>
            {!enrolled ? (
              <div
                style={{
                  background: 'var(--surface)',
                  border: '1px dashed var(--border)',
                  borderRadius: 'var(--radius-xl)',
                  padding: 'var(--space-16)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-4)' }}>🔒</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: 'var(--space-3)' }}>
                  Enroll to access lessons
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-6)' }}>
                  Lessons will be available after you enroll in the course.
                </p>
                <button onClick={handleEnroll} disabled={enrolling} className="btn btn-primary btn-lg">
                  {enrolling ? 'Enrolling…' : 'Enroll Now — It\'s Free'}
                </button>
              </div>
            ) : loadingLesson ? (
              <div style={{ padding: 'var(--space-16)', textAlign: 'center' }}>
                <div className="spinner" style={{ width: '32px', height: '32px', margin: '0 auto var(--space-4)' }} />
                <p style={{ color: 'var(--text-muted)' }}>Loading lesson…</p>
              </div>
            ) : selectedLesson ? (
              <article
                className="card"
                style={{
                  padding: 'var(--space-10)',
                  animation: 'fadeIn 0.3s ease',
                }}
              >
                <div style={{ marginBottom: 'var(--space-6)', paddingBottom: 'var(--space-6)', borderBottom: '1px solid var(--border-light)' }}>
                  <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-3)' }}>
                    <span className="badge badge-muted">{lessonTypeIcon[selectedLesson.lesson_type]} {selectedLesson.lesson_type}</span>
                    {selectedLesson.estimated_minutes && (
                      <span className="badge badge-muted">⏱ {selectedLesson.estimated_minutes} min</span>
                    )}
                    <span className="badge badge-orange">+{selectedLesson.xp_reward} XP</span>
                  </div>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: '700', color: 'var(--text-primary)' }}>
                    {selectedLesson.title}
                  </h2>
                </div>
                <div
                  className="prose"
                  style={{ maxWidth: '100%' }}
                >
                  {selectedLesson.content ? (
                    <div
                      style={{
                        fontFamily: 'var(--font-body)',
                        fontSize: 'var(--text-base)',
                        lineHeight: '1.75',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          h1: ({ children }) => <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', marginTop: 'var(--space-8)', marginBottom: 'var(--space-4)' }}>{children}</h1>,
                          h2: ({ children }) => <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', marginTop: 'var(--space-6)', marginBottom: 'var(--space-3)' }}>{children}</h2>,
                          h3: ({ children }) => <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', marginTop: 'var(--space-5)', marginBottom: 'var(--space-2)' }}>{children}</h3>,
                          p: ({ children }) => <p style={{ marginBottom: 'var(--space-4)', lineHeight: '1.75' }}>{children}</p>,
                          code: ({ children, className }) => {
                            const isBlock = className?.includes('language-');
                            return isBlock
                              ? <code>{children}</code>
                              : <code style={{ background: 'var(--bg-secondary)', padding: '0.1em 0.4em', borderRadius: 'var(--radius-sm)', fontSize: '0.9em', fontFamily: 'var(--font-mono)', color: 'var(--green-dark)' }}>{children}</code>;
                          },
                          pre: ({ children }) => (
                            <pre style={{ background: 'var(--text-primary)', color: 'var(--text-inverse)', padding: 'var(--space-6)', borderRadius: 'var(--radius-lg)', overflowX: 'auto', marginBottom: 'var(--space-4)' }}>
                              {children}
                            </pre>
                          ),
                          blockquote: ({ children }) => (
                            <blockquote style={{ borderLeft: '3px solid var(--accent)', padding: 'var(--space-4) var(--space-6)', background: 'var(--accent-pale)', borderRadius: '0 var(--radius-md) var(--radius-md) 0', margin: 'var(--space-4) 0' }}>
                              {children}
                            </blockquote>
                          ),
                          table: ({ children }) => (
                            <div style={{ overflowX: 'auto', marginBottom: 'var(--space-4)' }}>
                              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--text-sm)' }}>{children}</table>
                            </div>
                          ),
                          th: ({ children }) => (
                            <th style={{ padding: 'var(--space-2) var(--space-4)', background: 'var(--bg-secondary)', textAlign: 'left', borderBottom: '2px solid var(--border)', fontWeight: '600' }}>{children}</th>
                          ),
                          td: ({ children }) => (
                            <td style={{ padding: 'var(--space-2) var(--space-4)', borderBottom: '1px solid var(--border-light)' }}>{children}</td>
                          ),
                        }}
                      >
                        {selectedLesson.content}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <p style={{ color: 'var(--text-muted)' }}>Content for this lesson is being prepared.</p>
                  )}
                </div>

                {completionFeedback && (
                  <div className="alert alert-success" style={{ marginTop: 'var(--space-6)', marginBottom: 0 }}>
                    {completionFeedback}
                  </div>
                )}

                {/* Lesson Footer Actions & Automatic Next Lesson Flow */}
                <div style={{ marginTop: 'var(--space-8)', paddingTop: 'var(--space-6)', borderTop: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
                  <Link to="/tutor" className="btn btn-secondary btn-sm">
                    🤖 Ask AI Tutor about this lesson
                  </Link>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={handleCompleteLesson}
                      disabled={completing || completedLessonIds.has(selectedLesson.id)}
                      className={`btn btn-sm ${completedLessonIds.has(selectedLesson.id) ? 'btn-secondary' : 'btn-green'}`}
                    >
                      {completedLessonIds.has(selectedLesson.id) ? '✓ Completed' : completing ? 'Completing...' : 'Mark as Completed (+15 XP)'}
                    </button>

                    {/* Automatic Sequential Next Lesson Button */}
                    {nextLesson && (
                      <button
                        type="button"
                        onClick={async () => {
                          if (!completedLessonIds.has(selectedLesson.id)) {
                            await handleCompleteLesson();
                          }
                          loadLesson(nextLesson.id);
                        }}
                        className="btn btn-primary btn-sm"
                      >
                        Next Lesson: {nextLesson.title} →
                      </button>
                    )}

                    {/* Final Milestone: 15-Question Quiz on the Last Lesson */}
                    {isLastLesson && (
                      <button
                        type="button"
                        onClick={async () => {
                          if (!completedLessonIds.has(selectedLesson.id)) {
                            await handleCompleteLesson();
                          }
                          setShowQuiz(true);
                        }}
                        className="btn btn-primary btn-sm"
                        style={{ background: 'var(--accent)', borderColor: 'var(--accent)' }}
                      >
                        🎯 Take Final 15-Question Quiz →
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ) : (
              <div
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-xl)',
                  padding: 'var(--space-16)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-4)' }}>👈</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: 'var(--space-2)' }}>
                  Select a lesson to begin
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-6)' }}>
                  Choose a lesson from the curriculum on the left or start with the first lesson.
                </p>
                {allLessons.length > 0 && (
                  <button
                    type="button"
                    onClick={() => loadLesson(allLessons[0].id)}
                    className="btn btn-primary btn-md"
                  >
                    Start First Lesson: {allLessons[0].title} →
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 15-QUESTION FINAL COURSE ASSESSMENT QUIZ MODAL                             */}
      {/* ========================================================================= */}
      {showQuiz && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 'var(--space-4)' }}>
          <div className="card" style={{ maxWidth: '780px', width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: 'var(--space-8)' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border-light)', paddingBottom: 'var(--space-4)', marginBottom: 'var(--space-6)' }}>
              <div>
                <div className="section-label">Final Milestone Assessment</div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: '700', margin: 0, color: 'var(--text-primary)' }}>
                  🎯 {course.title} Comprehensive Quiz
                </h2>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', margin: 'var(--space-1) 0 0' }}>
                  Answer all 15 questions. Score at least 70% (11/15) to unlock 100% course completion and earn +100 bonus XP.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowQuiz(false)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 'var(--text-xl)' }}
              >
                ✕
              </button>
            </div>

            {/* Score Results Banner if Submitted */}
            {quizScore && (
              <div
                className={`alert ${quizScore.passed ? 'alert-success' : 'alert-error'}`}
                style={{ marginBottom: 'var(--space-6)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <span style={{ fontSize: '2rem' }}>{quizScore.passed ? '🏆' : '📚'}</span>
                  <div>
                    <h4 style={{ margin: 0, fontWeight: '700' }}>
                      {quizScore.passed ? 'Congratulations! Course 100% Completed!' : 'Review and Retry'}
                    </h4>
                    <p style={{ margin: 'var(--space-1) 0 0', fontSize: 'var(--text-sm)' }}>
                      You scored <strong>{quizScore.percent}%</strong> ({quizScore.correct} / {quizScore.total} correct).
                      {quizScore.passed
                        ? ' 100% course mastery unlocked and +100 XP awarded to your student profile!'
                        : ' You need 70% to pass. Review the explanations below and try again!'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 15 Questions List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
              {COURSE_15_QUESTIONS.map((q, idx) => {
                const selectedOpt = quizAnswers[q.id];
                const isCorrect = selectedOpt === q.correctIndex;

                return (
                  <div
                    key={q.id}
                    style={{
                      background: 'var(--bg-secondary)',
                      padding: 'var(--space-5)',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--border-light)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}>
                      <span style={{ fontSize: 'var(--text-xs)', fontWeight: '700', color: 'var(--accent-dark)' }}>
                        Question {idx + 1} of 15
                      </span>
                      {quizSubmitted && (
                        <span style={{ fontSize: 'var(--text-xs)', fontWeight: '700', color: isCorrect ? 'var(--green-dark)' : 'var(--error)' }}>
                          {isCorrect ? '✓ Correct' : '✕ Incorrect'}
                        </span>
                      )}
                    </div>

                    <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: '600', color: 'var(--text-primary)', margin: '0 0 var(--space-4)' }}>
                      {q.question}
                    </h4>

                    {/* Options */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                      {q.options.map((opt, optIdx) => {
                        const isChosen = selectedOpt === optIdx;
                        let optBg = 'var(--surface)';
                        let optBorder = 'var(--border-light)';

                        if (isChosen) {
                          optBg = 'var(--green-pale)';
                          optBorder = 'var(--green)';
                        }
                        if (quizSubmitted) {
                          if (optIdx === q.correctIndex) {
                            optBg = '#DCFCE7';
                            optBorder = '#16A34A';
                          } else if (isChosen && !isCorrect) {
                            optBg = '#FEE2E2';
                            optBorder = '#DC2626';
                          }
                        }

                        return (
                          <label
                            key={optIdx}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 'var(--space-3)',
                              padding: 'var(--space-3) var(--space-4)',
                              background: optBg,
                              border: `1px solid ${optBorder}`,
                              borderRadius: 'var(--radius-md)',
                              cursor: quizSubmitted ? 'default' : 'pointer',
                              fontSize: 'var(--text-xs)',
                            }}
                          >
                            <input
                              type="radio"
                              name={`quiz_q_${q.id}`}
                              checked={isChosen}
                              disabled={quizSubmitted}
                              onChange={() => setQuizAnswers(prev => ({ ...prev, [q.id]: optIdx }))}
                            />
                            <span style={{ flex: 1, color: 'var(--text-primary)' }}>{opt}</span>
                          </label>
                        );
                      })}
                    </div>

                    {/* Explanation if submitted */}
                    {quizSubmitted && (
                      <div style={{ marginTop: 'var(--space-3)', padding: 'var(--space-2) var(--space-3)', background: 'var(--surface)', borderRadius: 'var(--radius-sm)', fontSize: '11px', color: 'var(--text-secondary)' }}>
                        💡 <strong>Explanation:</strong> {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Quiz Submit Footer */}
            <div style={{ marginTop: 'var(--space-8)', paddingTop: 'var(--space-6)', borderTop: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                Answered: {Object.keys(quizAnswers).length} / 15
              </div>

              <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                {quizSubmitted ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (quizScore?.passed) {
                        setShowQuiz(false);
                      } else {
                        setQuizSubmitted(false);
                        setQuizAnswers({});
                        setQuizScore(null);
                      }
                    }}
                    className={`btn btn-sm ${quizScore?.passed ? 'btn-green' : 'btn-secondary'}`}
                  >
                    {quizScore?.passed ? 'Done (100% Complete)' : '🔄 Retry Quiz'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmitQuiz}
                    disabled={Object.keys(quizAnswers).length < 15 || submittingQuiz}
                    className="btn btn-primary btn-md"
                  >
                    {submittingQuiz ? 'Grading Answers...' : 'Submit 15-Question Quiz →'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}