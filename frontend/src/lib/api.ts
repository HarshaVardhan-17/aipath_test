/**
 * API client for AIPath frontend.
 * All calls go through this module — never hardcode API URLs in components.
 */

const isLocalhost = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
const BASE_URL = import.meta.env.VITE_API_URL || (isLocalhost ? 'http://localhost:8000' : '');

interface ApiOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
}

class ApiError extends Error {
  status: number;
  detail?: unknown;
  constructor(
    status: number,
    message: string,
    detail?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }
}

async function request<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const token = localStorage.getItem('aipath_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    let detail: unknown;
    try { detail = await response.json(); } catch { detail = null; }
    let message = `API error ${response.status}`;
    const rawDetail = (detail as Record<string, unknown>)?.detail;
    if (typeof rawDetail === 'string') {
      message = rawDetail;
    } else if (Array.isArray(rawDetail)) {
      message = rawDetail.map((d: Record<string, unknown>) => (d.msg as string) || (d.message as string) || JSON.stringify(d)).join('; ');
    }
    throw new ApiError(response.status, message, detail);
  }

  // Handle empty responses (e.g., 204 No Content)
  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    return null as T;
  }

  return response.json() as T;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const authApi = {
  register: (data: {
    email: string;
    password: string;
    full_name: string;
    learning_goal?: string;
    prior_experience?: string;
  }) => request<{ access_token: string; user: UserPublic }>('/auth/register', {
    method: 'POST',
    body: data,
  }),

  login: (data: { email: string; password: string }) =>
    request<{ access_token: string; user: UserPublic }>('/auth/login', {
      method: 'POST',
      body: data,
    }),

  logout: () => request<{ message: string }>('/auth/logout', { method: 'POST' }),

  me: () => request<UserWithProfile>('/auth/me'),
};

export const usersApi = {
  updateProfile: (data: {
    bio?: string;
    learning_goal?: string;
    preferred_difficulty?: string;
    weekly_hours_goal?: number;
  }) =>
    request<StudentProfile>('/users/me/profile', {
      method: 'PATCH',
      body: data,
    }),
};

// ─── Dashboard ────────────────────────────────────────────────────────────────

export const dashboardApi = {
  get: () => request<DashboardData>('/dashboard'),
  progress: () => request<CourseProgress[]>('/dashboard/progress'),
};

// ─── Learning ─────────────────────────────────────────────────────────────────

export const learningApi = {
  roadmap: () => request<Course[]>('/learning/roadmap'),
  courses: (difficulty?: string) =>
    request<Course[]>(`/learning/courses${difficulty ? `?difficulty=${difficulty}` : ''}`),
  course: (id: number) => request<CourseDetail>(`/learning/courses/${id}`),
  lesson: (id: number) => request<Lesson>(`/learning/lessons/${id}`),
  completeLesson: (id: number) =>
    request<{ lesson_id: number; xp_earned: number; progress_percent: number; course_completed: boolean; total_xp: number }>(
      `/learning/lessons/${id}/complete`, { method: 'POST' }
    ),
  completeCourseQuiz: (courseId: number, data: { score_percent: number; correct_count: number; total_questions: number }) =>
    request<{ course_id: number; passed: boolean; score_percent: number; progress_percent: number; status: string; xp_earned: number; total_xp: number }>(
      `/learning/courses/${courseId}/complete-quiz`, { method: 'POST', body: data }
    ),
  enroll: (courseId: number) =>
    request<Enrollment>(`/learning/courses/${courseId}/enroll`, { method: 'POST' }),
  enrollments: () => request<Enrollment[]>('/learning/enrollments'),
  recommendations: () => request<Recommendation[]>('/learning/recommendations'),
  mastery: () => request<SkillMastery[]>('/learning/mastery'),
};

// ─── Experiments ─────────────────────────────────────────────────────────────

export const experimentsApi = {
  list: () => request<any[]>('/experiments'),
  create: (data: { name: string; experiment_type: string; mode?: string; config?: any; description?: string }) =>
    request<any>('/experiments', { method: 'POST', body: data }),
  run: (id: number, parameters: any) =>
    request<any>(`/experiments/${id}/run`, { method: 'POST', body: { parameters } }),
  runs: (id: number) => request<any[]>(`/experiments/${id}/runs`),
  uploadDataset: async (file: File) => {
    const token = localStorage.getItem('aipath_token');
    const formData = new FormData();
    formData.append('file', file);
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${BASE_URL}/experiments/upload-dataset`, {
      method: 'POST',
      headers,
      body: formData,
    });
    if (!res.ok) {
      let detail: any;
      try { detail = await res.json(); } catch { detail = null; }
      throw new ApiError(res.status, detail?.detail || `Upload failed: ${res.status}`, detail);
    }
    return res.json() as Promise<{
      dataset_id: string;
      filename: string;
      row_count: number;
      columns: string[];
      column_types: Record<string, string>;
      suggested_target: string;
      suggested_task: string;
      preview: Record<string, any>[];
    }>;
  },
};

// ─── AI Tutor ────────────────────────────────────────────────────────────────

export const tutorApi = {
  chat: (data: { message: string; mode?: string; conversation_id?: number; context?: any; api_key?: string }) => {
    const geminiKey = localStorage.getItem('gemini_api_key') || undefined;
    return request<{ response: string; conversation_id: number; mode: string; sources: any[]; is_live_gemini: boolean }>('/tutor/chat', {
      method: 'POST',
      body: { ...data, api_key: data.api_key || geminiKey },
    });
  },
  conversations: () => request<any[]>('/tutor/conversations'),
  messages: (convId: number) => request<any[]>(`/tutor/conversations/${convId}/messages`),
};

// ─── Coding Sandbox ──────────────────────────────────────────────────────────

export const codeApi = {
  execute: (data: { code: string; exercise_id?: string; expected_output?: string }) =>
    request<{
      stdout: string;
      stderr: string;
      status: string;
      passed: boolean;
      execution_time_ms: number;
      output: string;
      error_analysis?: string;
      hints: string[];
    }>('/code/execute', { method: 'POST', body: data }),
  runs: () => request<any[]>('/code/runs'),
};

// ─── Documents / RAG ─────────────────────────────────────────────────────────

export const documentApi = {
  list: () => request<any[]>('/documents'),
  upload: async (file: File) => {
    const token = localStorage.getItem('aipath_token');
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${BASE_URL}/documents/upload`, {
      method: 'POST',
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => null);
      throw new Error(err?.detail || `Upload error ${res.status}`);
    }
    return res.json();
  },
  delete: (id: number) => request<{ message: string }>(`/documents/${id}`, { method: 'DELETE' }),
  query: (data: { question: string; document_id?: number; top_k?: number }) =>
    request<{ question: string; answer: string; sources: any[]; grounded: boolean }>('/documents/query', {
      method: 'POST',
      body: data,
    }),
};

// ─── Assessments ─────────────────────────────────────────────────────────────

export const assessmentApi = {
  getDiagnostic: () => request<{ title: string; description: string; questions: any[]; already_completed: boolean }>('/assessments/diagnostic'),
  submitDiagnostic: (answers: Record<string, string>) =>
    request<{ score: number; max_score: number; percentage: number; recommended_level: string; message: string; feedback: any[] }>('/assessments/diagnostic/submit', {
      method: 'POST',
      body: { answers },
    }),
  get: (id: number) => request<any>(`/assessments/${id}`),
  submit: (id: number, answers: Record<string, string>) =>
    request<{ attempt_id: number; score: number; max_score: number; percentage: number; passed: boolean; feedback: any[] }>(`/assessments/${id}/submit`, {
      method: 'POST',
      body: { answers },
    }),
  history: () => request<any[]>('/assessments/history/list'),
};

// ─── Projects ────────────────────────────────────────────────────────────────

export const projectApi = {
  templates: () => request<Record<string, any>>('/projects/templates'),
  list: () => request<any[]>('/projects'),
  create: (data: { title: string; project_type: string; description?: string; code?: string }) =>
    request<any>('/projects', { method: 'POST', body: data }),
  get: (id: number) => request<any>(`/projects/${id}`),
  update: (id: number, data: { title?: string; description?: string; code?: string; status?: string }) =>
    request<any>(`/projects/${id}`, { method: 'PUT', body: data }),
  submit: (id: number) => request<{ id: number; status: string; message: string; total_xp: number }>(`/projects/${id}/submit`, { method: 'POST' }),
};

// ─── Research ────────────────────────────────────────────────────────────────

export const researchApi = {
  summary: () => request<any>('/research/summary'),
  export: () => request<any[]>('/research/export'),
};

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface UserPublic {
  id: number;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export interface StudentProfile {
  id: number;
  bio?: string;
  avatar_url?: string;
  learning_goal?: string;
  preferred_difficulty: string;
  weekly_hours_goal: number;
  total_xp: number;
  streak_days: number;
  last_active?: string;
  diagnostic_completed: boolean;
}

export interface UserWithProfile extends UserPublic {
  profile?: StudentProfile;
}

export interface Course {
  id: number;
  slug: string;
  title: string;
  description: string;
  tagline?: string;
  icon?: string;
  color?: string;
  difficulty: string;
  sequence_order: number;
  estimated_hours?: number;
  is_published: boolean;
  module_count?: number;
  lesson_count?: number;
}

export interface Module {
  id: number;
  title: string;
  description?: string;
  sequence_order: number;
  is_published: boolean;
  lessons: LessonBrief[];
}

export interface LessonBrief {
  id: number;
  title: string;
  lesson_type: string;
  sequence_order: number;
  estimated_minutes?: number;
  xp_reward: number;
  is_published: boolean;
}

export interface CourseDetail extends Course {
  modules: Module[];
}

export interface Lesson {
  id: number;
  module_id: number;
  title: string;
  content?: string;
  lesson_type: string;
  sequence_order: number;
  estimated_minutes?: number;
  xp_reward: number;
}

export interface Enrollment {
  id: number;
  course_id: number;
  course_title?: string;
  status: string;
  progress_percent: number;
  enrolled_at: string;
  completed_at?: string;
  last_accessed?: string;
}

export interface DashboardData {
  user: UserPublic;
  profile?: StudentProfile;
  enrollments: Enrollment[];
  recent_activity: ActivityEvent[];
  recommendations: RecommendationItem[];
  stats: {
    total_xp: number;
    streak_days: number;
    courses_enrolled: number;
    courses_completed: number;
    experiments_run: number;
  };
}

export interface ActivityEvent {
  event_type: string;
  entity_type?: string;
  entity_id?: number;
  created_at: string;
}

export interface RecommendationItem {
  id: number;
  type: string;
  title: string;
  description: string;
  reason: string;
}

export interface Recommendation {
  id: number;
  type: string;
  title: string;
  description: string;
  reason: string;
}

export interface CourseProgress {
  course_id: number;
  course_title: string;
  course_icon?: string;
  course_color?: string;
  status: string;
  progress_percent: number;
  enrolled_at: string;
  last_accessed?: string;
}

export interface SkillMastery {
  skill: string;
  score: number;
  attempts: number;
}

export { ApiError };
