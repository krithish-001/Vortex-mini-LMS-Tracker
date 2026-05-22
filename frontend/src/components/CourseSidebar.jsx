import React, { useState } from 'react';
import ModuleItem from './ModuleItem';
import ResetConfirmModal from './ResetConfirmModal';
import useLmsStore from '../store/useLmsStore';

/**
 * CourseSidebar — scrollable left panel with the module list and collapsible timeline.
 *
 * Upgrades:
 *  • Timeline layout structure with vertical connecting line
 *  • Mobile/Tablet drawer collapse control
 *  • Modernized premium styling, reset loading indicators, and footer stats
 */
const CourseSidebar = ({ modules, activeModule, isCompleted, course, userId, courseId }) => {
  const { setActiveModule, resetProgress, resetting } = useLmsStore((s) => ({
    setActiveModule: s.setActiveModule,
    resetProgress: s.resetProgress,
    resetting: s.resetting,
  }));

  const [showModal, setShowModal] = useState(false);
  const [isMobileExpanded, setIsMobileExpanded] = useState(true);

  const completedCount = modules.filter((m) => isCompleted(m._id)).length;
  const totalDurationMinutes = Math.round(
    modules.reduce((sum, m) => sum + (m.duration || 0), 0) / 60
  );

  const handleConfirmReset = async () => {
    setShowModal(false);
    await resetProgress(userId, courseId, modules[0]);
  };

  return (
    <>
      {/* Drawer toggle for mobile responsive layouts */}
      <div className="lg:hidden flex items-center justify-between bg-[#0F0F0F] border border-white/5 rounded-xl p-3 mb-4 relative z-20">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
          <span className="text-xs font-bold text-slate-300">
            Timeline Progress ({completedCount}/{modules.length} Done)
          </span>
        </div>
        <button
          onClick={() => setIsMobileExpanded(!isMobileExpanded)}
          className="text-xs font-bold text-brand-400 bg-brand-500/10 hover:bg-brand-500/20 border border-brand-500/20 px-3 py-1.5 rounded-lg transition-all"
        >
          {isMobileExpanded ? 'Hide Modules ✕' : 'Show Modules ☰'}
        </button>
      </div>

      <aside
        className={`
          flex flex-col h-full glass-card rounded-2xl overflow-hidden transition-all duration-300 relative z-10
          ${isMobileExpanded ? 'max-h-[550px] lg:max-h-none opacity-100' : 'max-h-0 lg:max-h-none opacity-0 lg:opacity-100 hidden lg:flex'}
        `}
        aria-label="Course modules sidebar"
      >
        {/* ── Sidebar Header ──────────────────────────────────────────────── */}
        <div className="p-5 border-b border-white/5 bg-[#0F0F0F]/60 flex-shrink-0">
          {/* Course badge */}
          <div className="inline-flex items-center gap-1.5 bg-brand-500/10 border border-brand-500/25 rounded-full px-3 py-1.5 mb-3.5">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-mint animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest text-brand-400">Course Syllabus</span>
          </div>

          <h2 className="text-base font-black text-white leading-tight tracking-tight">
            {course?.title || 'Loading Course Details...'}
          </h2>

          {/* Quick stats grid */}
          <div className="flex items-center gap-3 mt-3">
            <span className="text-xs font-semibold text-slate-400">
              Completed <span className="font-bold text-accent-mint tabular-nums">{completedCount}</span>/{modules.length}
            </span>
            <span className="text-slate-700 font-bold">·</span>
            <span className="text-xs font-semibold text-slate-400">
              {modules.length} Modules • {totalDurationMinutes} Min
            </span>
          </div>
        </div>

        {/* ── Timeline Module List ───────────────────────────────────────── */}
        <nav
          className="flex-1 overflow-y-auto p-4 space-y-3 timeline-container"
          role="navigation"
          aria-label="Module list timeline"
        >
          {modules.length > 0 && <div className="timeline-line" />}
          
          {modules.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-10 font-medium">No topics currently loaded.</p>
          ) : (
            modules.map((module, index) => (
              <ModuleItem
                key={module._id}
                module={module}
                index={index + 1}
                isActive={activeModule?._id === module._id}
                isCompleted={isCompleted(module._id)}
                isLocked={index > completedCount}
                onClick={() => setActiveModule(module)}
              />
            ))
          )}
        </nav>

        {/* ── Sidebar Footer / Actions ───────────────────────────────────── */}
        <div className="p-4 border-t border-white/5 bg-[#0F0F0F]/60 flex-shrink-0 space-y-3">
          
          {/* Clean Glassmorphic Reset button */}
          <button
            id="reset-progress-btn"
            onClick={() => setShowModal(true)}
            disabled={resetting || completedCount === 0}
            className={`
              w-full flex items-center justify-center gap-2
              px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide
              border transition-all duration-200 active:scale-95
              ${completedCount > 0 && !resetting
                ? 'border-red-500/20 text-red-400 bg-red-500/5 hover:bg-red-500/10 hover:border-red-500/40 hover:text-red-300'
                : 'border-white/5 text-slate-600 bg-transparent cursor-not-allowed opacity-40'
              }
            `}
            aria-label="Reset all progress"
            title={completedCount === 0 ? 'No progress to reset' : 'Reset all progress'}
          >
            {resetting ? (
              <>
                <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Resetting…
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                </svg>
                Reset Progress
              </>
            )}
          </button>

          {/* Copyright branding */}
          <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-wider justify-center">
            <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            VORTEX learning center
          </div>
        </div>
      </aside>

      {/* Reset Confirmation Modal */}
      <ResetConfirmModal
        isOpen={showModal}
        onConfirm={handleConfirmReset}
        onCancel={() => setShowModal(false)}
        isResetting={resetting}
      />
    </>
  );
};

export default CourseSidebar;
