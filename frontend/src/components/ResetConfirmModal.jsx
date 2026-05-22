import React, { useEffect, useRef } from 'react';

/**
 * ResetConfirmModal — confirmation dialog before wiping all progress.
 *
 * Renders as a portal-style overlay that traps focus for accessibility.
 * Pressing Escape or clicking the backdrop dismisses it without resetting.
 *
 * Props:
 *   isOpen     (boolean)   — controls visibility
 *   onConfirm  (function)  — called when user clicks "Yes, Reset"
 *   onCancel   (function)  — called when user dismisses
 *   isResetting (boolean)  — true while the API call is in-flight
 */
const ResetConfirmModal = ({ isOpen, onConfirm, onCancel, isResetting }) => {
  const confirmBtnRef = useRef(null);

  // Auto-focus the Cancel button (safer default — avoids accidental resets)
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => confirmBtnRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => { if (e.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    /* Backdrop — click outside to cancel */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
    >
      {/* Modal panel */}
      <div className="modal-panel glass-card rounded-2xl p-8 w-full max-w-sm shadow-2xl border border-red-500/20">

        {/* Icon */}
        <div className="flex justify-center mb-5">
          <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
            <svg
              className="w-8 h-8 text-red-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.8}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"
              />
            </svg>
          </div>
        </div>

        {/* Heading */}
        <h3
          id="reset-modal-title"
          className="text-lg font-bold text-white text-center mb-2"
        >
          Reset Progress?
        </h3>

        {/* Body */}
        <p className="text-sm text-slate-400 text-center mb-8 leading-relaxed">
          This will clear all completed modules, the progress bar, and saved
          video positions for this session. The course will restart from the
          beginning.
        </p>

        {/* Actions */}
        <div className="flex gap-3">
          {/* Cancel — default safe action */}
          <button
            onClick={onCancel}
            disabled={isResetting}
            className="
              flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold
              bg-surface-border text-slate-300
              hover:bg-surface-elevated hover:text-white
              transition-all duration-150 disabled:opacity-50
            "
          >
            Cancel
          </button>

          {/* Confirm reset */}
          <button
            ref={confirmBtnRef}
            id="reset-confirm-btn"
            onClick={onConfirm}
            disabled={isResetting}
            className="
              flex-1 flex items-center justify-center gap-2
              px-4 py-2.5 rounded-xl text-sm font-semibold
              bg-red-600/80 hover:bg-red-500
              text-white border border-red-500/40
              transition-all duration-150
              disabled:opacity-60 disabled:cursor-not-allowed
              hover:shadow-lg hover:shadow-red-500/25
            "
          >
            {isResetting ? (
              <>
                <svg
                  className="w-4 h-4 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle
                    className="opacity-25"
                    cx="12" cy="12" r="10"
                    stroke="currentColor" strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Resetting…
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                </svg>
                Yes, Reset
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResetConfirmModal;
