import React from 'react';

/**
 * Loader — full-screen centered spinner shown during initial data fetch.
 */
const Loader = () => {
  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen bg-[#050505]"
      role="status"
      aria-label="Loading course content"
    >
      {/* Spinning ring */}
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-4 border-surface-border opacity-30" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-brand-500 animate-spin" />
      </div>

      {/* Pulsing dots */}
      <div className="flex gap-2 mt-6">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-2 h-2 rounded-full bg-brand-500 animate-pulse"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>

      <p className="mt-4 text-slate-400 text-sm font-medium tracking-wide">
        Loading your course...
      </p>
    </div>
  );
};

export default Loader;
