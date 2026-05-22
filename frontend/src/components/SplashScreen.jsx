import React, { useEffect, useState } from 'react';

/**
 * SplashScreen component for a cinematic B&W premium entry experience.
 * Incorporates:
 * - Staggered fade-up typography.
 * - Changing SaaS initialization status lines.
 * - Hardware accelerated transition layers.
 * - Skip option + screen reader/prefers-reduced-motion accessibility support.
 */
const SplashScreen = ({ onComplete }) => {
  const [statusText, setStatusText] = useState('Initializing Learning Engine...');
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    // Check if user prefers reduced motion for accessibility compliance
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      onComplete();
      return;
    }

    // Status text cycles to mimic loading/syncing
    const syncTimeout = setTimeout(() => {
      setStatusText('Syncing Course Progress...');
    }, 850);

    const prepareTimeout = setTimeout(() => {
      setStatusText('Preparing Dashboard...');
    }, 1650);

    // Fade out splash screen after the loading animations complete
    const fadeTimeout = setTimeout(() => {
      setIsFadingOut(true);
    }, 2450);

    return () => {
      clearTimeout(syncTimeout);
      clearTimeout(prepareTimeout);
      clearTimeout(fadeTimeout);
    };
  }, [onComplete]);

  const handleSkip = () => {
    setIsFadingOut(true);
  };

  const handleTransitionEnd = (e) => {
    // When opacity fades to 0, completely unmount/dismount from React tree
    if (e.propertyName === 'opacity') {
      onComplete();
    }
  };

  return (
    <div
      className={`splash-container ${isFadingOut ? 'fade-out' : ''}`}
      onTransitionEnd={handleTransitionEnd}
      aria-label="Vortex LMS Loading Screen"
      role="dialog"
      aria-modal="true"
    >
      {/* Skip Button */}
      <button 
        onClick={handleSkip} 
        className="splash-skip-btn focus:outline-none focus:ring-2 focus:ring-white/40 focus:ring-offset-2 focus:ring-offset-[#050505]"
        aria-label="Skip Intro Animation"
      >
        Skip Intro
      </button>

      {/* Subtle grid background scrolling on isolated GPU layer */}
      <div className="splash-grid" aria-hidden="true" />

      {/* Radial glow blob pulse on isolated layer */}
      <div className="splash-radial-glow" aria-hidden="true" />

      {/* Typography Centered Composition */}
      <div className="flex flex-col items-center text-center z-10 px-6">
        <div className="splash-logo-reveal flex items-center gap-3">
          <span className="text-white font-black text-4xl sm:text-5xl tracking-tight logo-glow-pulse">
            VORTEX
          </span>
          <span className="text-white font-semibold text-xs sm:text-sm uppercase tracking-widest bg-white/10 border border-white/20 rounded-md px-2 py-0.5 select-none">
            LMS
          </span>
        </div>

        <p 
          className="splash-tagline text-slate-400 text-[10px] sm:text-xs tracking-[0.25em] uppercase font-bold mt-4 select-none"
          style={{ animationDelay: '0.8s' }}
        >
          Learn. Track. Master.
        </p>

        {/* Premium Minimal Progress Line */}
        <div className="splash-loading-container" aria-hidden="true">
          <div className="splash-loading-line" />
        </div>

        {/* Loading status text feedback for user immersion */}
        <span 
          className="splash-status-text select-none"
          aria-live="polite"
        >
          {statusText}
        </span>
      </div>
    </div>
  );
};

export default SplashScreen;
