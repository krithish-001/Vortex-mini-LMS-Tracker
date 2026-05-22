/**
 * Format seconds into a human-readable duration string.
 * e.g. 420 → "7m 0s"  |  3661 → "1h 1m"
 */
export const formatDuration = (seconds) => {
  if (!seconds || seconds === 0) return '—';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
};

/**
 * Format a Date object or ISO string into a friendly date.
 * e.g. "May 21, 2026"
 */
export const formatDate = (dateInput) => {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Calculate progress percentage clamped to [0, 100].
 */
export const calcProgressPercent = (completed, total) => {
  if (!total || total === 0) return 0;
  return Math.min(100, Math.round((completed / total) * 100));
};
