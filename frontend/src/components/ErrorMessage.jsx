import React from 'react';

/**
 * ErrorMessage — Displays a styled error card with a retry option.
 *
 * Props:
 *   message  (string)   — error description
 *   onRetry  (function) — optional retry callback
 */
const ErrorMessage = ({ message, onRetry }) => {
  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen bg-[#050505] p-6"
      role="alert"
    >
      <div className="glass-card rounded-2xl p-8 max-w-md w-full text-center shadow-2xl">
        {/* Error icon */}
        <div className="flex items-center justify-center w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 mx-auto mb-4">
          <svg
            className="w-8 h-8 text-red-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
            />
          </svg>
        </div>

        <h2 className="text-xl font-bold text-red-400 mb-2">Something went wrong</h2>
        <p className="text-slate-400 text-sm mb-6 leading-relaxed">
          {message || 'An unexpected error occurred. Please try again.'}
        </p>

        {onRetry && (
          <button
            id="retry-button"
            onClick={onRetry}
            className="px-6 py-2.5 bg-brand-600 hover:bg-brand-500 text-black rounded-lg font-medium transition-all duration-200 hover:shadow-lg hover:shadow-brand-500/25 active:scale-95"
          >
            Try Again
          </button>
        )}
      </div>
    </div>
  );
};

export default ErrorMessage;
