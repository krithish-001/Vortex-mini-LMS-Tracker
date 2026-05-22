/**
 * constants.js — Centralized application constants.
 *
 * Keeping magic numbers and repeated strings here makes them easy to find,
 * update, and review. Import specific constants instead of duplicating values.
 */

// ─── Video Resume ─────────────────────────────────────────────────────────────
/** How often to auto-save the current video position (milliseconds) */
export const WATCH_SAVE_INTERVAL_MS = 5000;

/**
 * Minimum seconds watched before we bother saving a position.
 * Avoids persisting a "0 seconds" position immediately on module open.
 */
export const MIN_WATCHED_SECONDS_TO_SAVE = 3;

// ─── UI Timing ────────────────────────────────────────────────────────────────
/** How long toast notifications stay visible before auto-dismiss (ms) */
export const TOAST_DURATION_MS = 4000;

/**
 * Grace period after a video ends before auto-marking as complete (ms).
 * A small delay prevents accidental triggering from seek scrubbing.
 */
export const AUTO_COMPLETE_DELAY_MS = 1200;

// ─── Demo Data ────────────────────────────────────────────────────────────────
/** Fallback user ID used when VITE_USER_ID env var is not set */
export const DEFAULT_USER_ID = 'demo-user-001';

// ─── API ──────────────────────────────────────────────────────────────────────
/** Global Axios request timeout (ms) */
export const API_TIMEOUT_MS = 10000;

// ─── Completion ───────────────────────────────────────────────────────────────
/**
 * A module is only "completed" if its completedAt field is a non-null Date.
 * Entries with completedAt === null are watch-position-only records.
 * This string is the semantic contract between frontend and backend.
 */
export const COMPLETION_SENTINEL = 'completedAt';
