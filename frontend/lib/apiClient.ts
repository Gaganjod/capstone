/**
 * Centralized API Client for AdaptLearn AI (/api/v1 via Next.js proxy)
 * Handles Bearer auth injection, automatic refresh-token rotation on HTTP 401,
 * and typed error propagation without masking backend errors.
 */

const TOKEN_KEY = 'adaptlearn_token';
const REFRESH_KEY = 'adaptlearn_refresh_token';
const USER_KEY = 'adaptlearn_user';

export function getStoredTokens() {
  if (typeof window === 'undefined') return { token: null, refreshToken: null };
  return {
    token: localStorage.getItem(TOKEN_KEY),
    refreshToken: localStorage.getItem(REFRESH_KEY),
  };
}

export function setStoredAuth(user: any, token: string, refreshToken?: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, token);
  if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearStoredAuth() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(USER_KEY);
}

let refreshPromise: Promise<string | null> | null = null;

async function rotateAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;
  const { refreshToken } = getStoredTokens();
  if (!refreshToken) return null;

  refreshPromise = (async () => {
    try {
      const res = await fetch('/api/v1/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) {
        clearStoredAuth();
        return null;
      }
      const data = await res.json();
      if (data.token) {
        localStorage.setItem(TOKEN_KEY, data.token);
        if (data.refreshToken) localStorage.setItem(REFRESH_KEY, data.refreshToken);
        return data.token;
      }
      return null;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function apiRequest<T = any>(
  path: string,
  options: RequestInit = {},
  retryOn401 = true
): Promise<T> {
  const { token } = getStoredTokens();
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const normalizedPath = path.startsWith('/api') ? path : `/api/v1${path.startsWith('/') ? path : `/${path}`}`;
  const response = await fetch(normalizedPath, { ...options, headers });

  if (response.status === 401 && retryOn401) {
    const newToken = await rotateAccessToken();
    if (newToken) {
      headers.set('Authorization', `Bearer ${newToken}`);
      const retryRes = await fetch(normalizedPath, { ...options, headers });
      if (!retryRes.ok) {
        const errBody = await retryRes.json().catch(() => ({}));
        throw new Error(errBody.error || `Request failed with status ${retryRes.status}`);
      }
      return retryRes.json();
    }
  }

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(errBody.error || `Request failed with status ${response.status}`);
  }

  const text = await response.text();
  return (text ? JSON.parse(text) : {}) as T;
}

export const apiClient = {
  // Auth & Privacy
  login: (email: string, password: string) =>
    apiRequest('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }, false),
  exchangeClerkToken: (clerkToken: string, meta: Record<string, unknown> = {}) =>
    apiRequest(
      '/auth/clerk-exchange',
      { method: 'POST', body: JSON.stringify({ clerkToken, ...meta }) },
      false
    ),
  register: (payload: Record<string, unknown>) =>
    apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(payload) }, false),
  me: () => apiRequest('/auth/me'),
  logout: () => {
    const { refreshToken } = getStoredTokens();
    return apiRequest('/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
  },
  updateConsent: (payload: Record<string, unknown>) =>
    apiRequest('/privacy/consent', { method: 'PATCH', body: JSON.stringify(payload) }),
  exportMyData: () => apiRequest('/privacy/export'),
  deleteMyAccount: () => apiRequest('/privacy/account', { method: 'DELETE' }),

  // Student Experience
  getStudentOverview: (studentId: string) => apiRequest(`/students/${studentId}/overview`),
  getStudentAnalytics: (studentId: string, days = 30) =>
    apiRequest(`/analytics/student/${studentId}?days=${days}`),
  updateGoals: (studentId: string, goals: { dailyGoalMinutes?: number; weeklyChapterGoal?: number }) =>
    apiRequest(`/students/${studentId}/goals`, { method: 'PUT', body: JSON.stringify(goals) }),
  getRecommendation: (studentId: string, engine = 'ML_ADAPTIVE') =>
    apiRequest(`/recommendations/${studentId}?engine=${encodeURIComponent(engine)}`),

  // Accessibility
  getAccessibility: (studentId: string) => apiRequest(`/accessibility/${studentId}`),
  updateAccessibility: (studentId: string, settings: Record<string, unknown>) =>
    apiRequest(`/accessibility/${studentId}`, { method: 'PUT', body: JSON.stringify(settings) }),

  // Courses, Lessons & Assessments
  getCourses: (page = 1, limit = 20) => apiRequest(`/lessons/courses?page=${page}&limit=${limit}`),
  getLessons: (params = '') => apiRequest(`/lessons${params ? `?${params}` : ''}`),
  getLesson: (idOrSlug: string, studentId?: string) =>
    apiRequest(`/lessons/${encodeURIComponent(idOrSlug)}${studentId ? `?studentId=${encodeURIComponent(studentId)}` : ''}`),
  createLesson: (payload: Record<string, unknown>) =>
    apiRequest('/lessons', { method: 'POST', body: JSON.stringify(payload) }),
  submitAssessment: (payload: Record<string, unknown>) =>
    apiRequest('/assessments', { method: 'POST', body: JSON.stringify(payload) }),
  submitAttempt: (payload: Record<string, unknown>) =>
    apiRequest('/attempts', { method: 'POST', body: JSON.stringify(payload) }),
  recordReadingSession: (payload: Record<string, unknown>) =>
    apiRequest('/reading-sessions', { method: 'POST', body: JSON.stringify(payload) }),

  // GenAI
  simplifyText: (payload: Record<string, unknown>) =>
    apiRequest('/genai/simplify', { method: 'POST', body: JSON.stringify(payload) }),
  explainVocabulary: (payload: Record<string, unknown>) =>
    apiRequest('/genai/vocabulary', { method: 'POST', body: JSON.stringify(payload) }),
  generateHint: (payload: Record<string, unknown>) =>
    apiRequest('/genai/hint', { method: 'POST', body: JSON.stringify(payload) }),
  generateFeedback: (payload: Record<string, unknown>) =>
    apiRequest('/genai/feedback', { method: 'POST', body: JSON.stringify(payload) }),
  generateQuestions: (payload: Record<string, unknown>) =>
    apiRequest('/genai/questions', { method: 'POST', body: JSON.stringify(payload) }),
  generateChapter: (payload: Record<string, unknown>) =>
    apiRequest('/genai/chapters', { method: 'POST', body: JSON.stringify(payload) }),

  // Teacher & Researcher
  getTeacherDashboard: (days = 30) => apiRequest(`/teachers/dashboard?days=${days}`),
  getStudentsList: (page = 1, limit = 50) => apiRequest(`/students?page=${page}&limit=${limit}`),
  getExperimentsComparison: (includeDemo = true) =>
    apiRequest(`/experiments/comparison?includeDemo=${includeDemo}`),
  createExperiment: (payload: Record<string, unknown>) =>
    apiRequest('/experiments', { method: 'POST', body: JSON.stringify(payload) }),
  exportResearchDataset: (includeDemo = false) =>
    apiRequest(`/experiments/export?includeDemo=${includeDemo}`),

  // MLOps & Datasets
  getMLHealth: () => apiRequest('/ml/health'),
  getMLMetrics: () => apiRequest('/ml/metrics'),
  getDatasets: () => apiRequest('/ml/datasets'),
  registerDataset: (payload: Record<string, unknown>) =>
    apiRequest('/ml/datasets', { method: 'POST', body: JSON.stringify(payload) }),
  getTrainingRuns: () => apiRequest('/ml/runs'),
  getModelVersions: () => apiRequest('/ml/versions'),
  trainModel: (payload: Record<string, unknown>) =>
    apiRequest('/ml/train', { method: 'POST', body: JSON.stringify(payload) }),
  syncAndTrain: () => apiRequest('/ml/sync-and-train', { method: 'POST', body: JSON.stringify({}) }),
  promoteVersion: (id: string) =>
    apiRequest(`/ml/versions/${id}/promote`, { method: 'POST', body: JSON.stringify({}) }),
  rollbackVersion: (id: string) =>
    apiRequest(`/ml/versions/${id}/rollback`, { method: 'POST', body: JSON.stringify({}) }),
  predictReadability: (text: string) =>
    apiRequest('/ml/readability', { method: 'POST', body: JSON.stringify({ text }) }),
  predictStudentPerformance: (studentId: string) =>
    apiRequest(`/ml/performance-forecast/${encodeURIComponent(studentId)}`),
};
