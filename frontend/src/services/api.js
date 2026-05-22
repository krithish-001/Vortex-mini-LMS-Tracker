import axios from 'axios';
import { API_TIMEOUT_MS } from '../utils/constants';

/**
 * Pre-configured Axios instance.
 * All API calls share the same base URL, headers, and timeout.
 * The base URL reads from the Vite env variable so it differs between
 * development (Vite proxy) and production (deployed URL).
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: API_TIMEOUT_MS,
});

// ─── Request Interceptor ─────────────────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    // Could attach auth tokens here if auth is added later
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ───────────────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Normalize error messages for consistent handling in the store
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred';
    return Promise.reject(new Error(message));
  }
);

// ─── Course API ───────────────────────────────────────────────────────────────

/** Fetch a single course with populated + ordered modules */
export const fetchCourseApi = (courseId) => api.get(`/courses/${courseId}`);

// ─── Progress API ─────────────────────────────────────────────────────────────

/** Fetch user progress for a specific course */
export const fetchProgressApi = (userId, courseId) =>
  api.get(`/progress/${userId}/${courseId}`);

/** Mark a module as completed (or un-complete it) */
export const updateProgressApi = (userId, moduleId, payload) =>
  api.put(`/progress/${userId}/${moduleId}`, payload);

/** Save video resume timestamp without marking as complete */
export const saveWatchPositionApi = (userId, moduleId, payload) =>
  api.put(`/progress/${userId}/${moduleId}/watch`, payload);

/** Reset all progress for a user+course — DELETE wipes the UserProgress document */
export const resetProgressApi = (userId, courseId) =>
  api.delete(`/progress/${userId}/${courseId}`);

export default api;
