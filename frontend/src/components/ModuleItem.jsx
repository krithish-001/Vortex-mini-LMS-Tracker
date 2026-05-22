import React from 'react';
import { formatDuration } from '../utils/formatters';

/**
 * ModuleItem — a single row in the course vertical timeline.
 * Supports 5 distinct visual states: Reviewing, Completed, In Progress, Locked, Pending.
 */
const ModuleItem = ({ module, isActive, isCompleted, isLocked, index, onClick }) => {
  // Determine state
  const state = (() => {
    if (isCompleted && isActive) return 'reviewing';
    if (isCompleted && !isActive) return 'completed';
    if (!isCompleted && isActive) return 'watching';
    if (!isCompleted && !isActive && isLocked) return 'locked';
    return 'pending';
  })();

  // Render the proper timeline status circle node
  const renderStatusNode = () => {
    switch (state) {
      case 'reviewing':
        return (
          <div className="w-[26px] h-[26px] rounded-full bg-[#050505] border-2 border-purple-500 flex items-center justify-center shadow-lg shadow-purple-500/25 transition-transform duration-300 group-hover:scale-110" title="Reviewing Topic">
            <svg className="w-3.5 h-3.5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3" />
            </svg>
          </div>
        );
      case 'completed':
        return (
          <div className="w-[26px] h-[26px] rounded-full bg-[#050505] border-2 border-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/25 transition-transform duration-300 group-hover:scale-110" title="Completed Topic">
            <svg className="w-3.5 h-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
            </svg>
          </div>
        );
      case 'watching':
        return (
          <div className="w-[26px] h-[26px] rounded-full bg-[#050505] border-2 border-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/20 transition-transform duration-300 group-hover:scale-110 relative" title="Currently Watching">
            <span className="absolute w-2.5 h-2.5 rounded-full bg-blue-400/55 animate-ping" />
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 relative z-10" />
          </div>
        );
      case 'locked':
        return (
          <div className="w-[26px] h-[26px] rounded-full bg-[#050505] border-2 border-white/10 flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-110" title="Locked Topic">
            <svg className="w-3.5 h-3.5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
            </svg>
          </div>
        );
      case 'pending':
      default:
        return (
          <div className="w-[26px] h-[26px] rounded-full bg-[#050505] border-2 border-white/10 flex items-center justify-center text-[10px] font-bold text-slate-500 group-hover:border-slate-500/40 group-hover:text-slate-300 transition-all duration-300" title="Pending Topic">
            {index}
          </div>
        );
    }
  };

  // Get state styling classes
  const containerClasses = (() => {
    switch (state) {
      case 'reviewing':
        return 'border-purple-500/35 bg-purple-500/5 shadow-md shadow-purple-950/20';
      case 'completed':
        return 'border-emerald-500/15 bg-emerald-500/[0.01] hover:bg-emerald-500/[0.03] hover:border-emerald-500/35';
      case 'watching':
        return 'border-blue-500/35 bg-blue-500/5 shadow-md shadow-blue-950/20';
      case 'locked':
        return 'border-transparent opacity-50 hover:opacity-75 bg-transparent';
      case 'pending':
      default:
        return 'border-transparent hover:bg-white/[0.02] hover:border-white/5 bg-transparent';
    }
  })();

  const titleClasses = (() => {
    switch (state) {
      case 'reviewing':
        return 'text-purple-300 group-hover:text-white';
      case 'completed':
        return 'text-emerald-300 group-hover:text-white';
      case 'watching':
        return 'text-white';
      case 'locked':
        return 'text-slate-500 group-hover:text-slate-400';
      case 'pending':
      default:
        return 'text-slate-400 group-hover:text-slate-200';
    }
  })();

  const badgeClasses = (() => {
    switch (state) {
      case 'reviewing':
        return 'bg-purple-500/10 text-purple-400 border border-purple-500/20';
      case 'completed':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'watching':
        return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case 'locked':
        return 'bg-white/5 text-slate-500 border border-white/5';
      case 'pending':
      default:
        return 'bg-white/5 text-slate-500 border border-white/5';
    }
  })();

  const badgeText = (() => {
    switch (state) {
      case 'reviewing':
        return 'Reviewing';
      case 'completed':
        return '✓ Completed';
      case 'watching':
        return 'Watching';
      case 'locked':
        return 'Locked';
      case 'pending':
      default:
        return 'Pending';
    }
  })();

  return (
    <button
      id={`module-item-${module._id}`}
      onClick={onClick}
      className={`
        w-full text-left px-4 py-4 rounded-xl transition-all duration-300 group
        flex items-start gap-4 border relative module-item
        ${containerClasses}
      `}
      aria-current={isActive ? 'true' : undefined}
      aria-label={`${badgeText}: Module ${index} — ${module.title}`}
    >
      {/* ── Timeline Status Node (Perfectly centered overlapping vertical connector line) ── */}
      <div className="flex-shrink-0 relative z-10">
        {renderStatusNode()}
      </div>

      {/* ── Topic Meta Info text columns ──────────────────────────────────── */}
      <div className="flex-1 min-w-0">
        {/* Module title */}
        <p className={`text-sm font-black leading-snug truncate transition-colors duration-200 ${titleClasses}`}>
          {module.title}
        </p>

        {/* Completion labels & watch duration */}
        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
          {/* Status badge */}
          <span className={`text-[9px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded ${badgeClasses}`}>
            {badgeText}
          </span>

          {/* Time duration element */}
          {module.duration > 0 && (
            <>
              <span className="text-slate-700 text-xs font-bold">·</span>
              <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                  />
                </svg>
                {formatDuration(module.duration)}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Active chevron indicator */}
      {isActive && (
        <svg
          className={`w-4 h-4 flex-shrink-0 mt-1.5 animate-pulse ${state === 'reviewing' ? 'text-purple-400' : 'text-blue-400'}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
        </svg>
      )}
    </button>
  );
};

export default ModuleItem;
