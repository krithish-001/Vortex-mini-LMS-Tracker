import React from 'react';
import useLmsStore from '../store/useLmsStore';

/**
 * ShortcutsHelpModal — An elegant dark glassmorphic modal showing keyboard shortcuts.
 */
const ShortcutsHelpModal = () => {
  const { shortcutsModalOpen, setShortcutsModalOpen } = useLmsStore((s) => ({
    shortcutsModalOpen: s.shortcutsModalOpen,
    setShortcutsModalOpen: s.setShortcutsModalOpen,
  }));

  if (!shortcutsModalOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in"
      onClick={() => setShortcutsModalOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-title"
    >
      <div 
        className="glass-card max-w-md w-full p-6 border-white/10 shadow-2xl relative bg-[#0F0F0F]/90 rounded-2xl animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Close Button */}
        <button
          onClick={() => setShortcutsModalOpen(false)}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
          aria-label="Close modal"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-5">
          <span className="text-2xl">⌨️</span>
          <div>
            <h3 id="shortcuts-title" className="text-base font-black text-white uppercase tracking-wider">
              Keyboard Navigation
            </h3>
            <p className="text-xs text-slate-400 font-semibold mt-0.5">
              Control the entire app without using your mouse.
            </p>
          </div>
        </div>

        {/* Shortcuts List */}
        <div className="space-y-3.5 mt-4">
          <div className="flex items-center justify-between py-2 border-b border-white/5">
            <span className="text-xs text-slate-300 font-bold uppercase tracking-wider">Play / Pause</span>
            <kbd className="bg-white/10 text-white border border-white/15 px-2.5 py-1 rounded text-xs font-black tabular-nums shadow">Space</kbd>
          </div>
          
          <div className="flex items-center justify-between py-2 border-b border-white/5">
            <span className="text-xs text-slate-300 font-bold uppercase tracking-wider">Seek Forward (10s)</span>
            <kbd className="bg-white/10 text-white border border-white/15 px-2.5 py-1 rounded text-xs font-black tabular-nums shadow">→</kbd>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-white/5">
            <span className="text-xs text-slate-300 font-bold uppercase tracking-wider">Seek Backward (10s)</span>
            <kbd className="bg-white/10 text-white border border-white/15 px-2.5 py-1 rounded text-xs font-black tabular-nums shadow">←</kbd>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-white/5">
            <span className="text-xs text-slate-300 font-bold uppercase tracking-wider">Next Chapter</span>
            <kbd className="bg-white/10 text-white border border-white/15 px-2.5 py-1 rounded text-xs font-black tabular-nums shadow">N</kbd>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-white/5">
            <span className="text-xs text-slate-300 font-bold uppercase tracking-wider">Previous Chapter</span>
            <kbd className="bg-white/10 text-white border border-white/15 px-2.5 py-1 rounded text-xs font-black tabular-nums shadow">P</kbd>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-white/5">
            <span className="text-xs text-slate-300 font-bold uppercase tracking-wider">Mute / Unmute</span>
            <kbd className="bg-white/10 text-white border border-white/15 px-2.5 py-1 rounded text-xs font-black tabular-nums shadow">M</kbd>
          </div>

          <div className="flex items-center justify-between py-2">
            <span className="text-xs text-slate-300 font-bold uppercase tracking-wider">Fullscreen Toggle</span>
            <kbd className="bg-white/10 text-white border border-white/15 px-2.5 py-1 rounded text-xs font-black tabular-nums shadow">F</kbd>
          </div>
        </div>

        {/* Modal Footer */}
        <button
          onClick={() => setShortcutsModalOpen(false)}
          className="w-full mt-6 bg-brand-500 hover:bg-brand-400 text-black font-black text-xs uppercase tracking-widest py-3 rounded-xl transition-all shadow-lg shadow-brand-500/20 active:scale-95"
        >
          Got It, Thanks!
        </button>
      </div>
    </div>
  );
};

export default ShortcutsHelpModal;
