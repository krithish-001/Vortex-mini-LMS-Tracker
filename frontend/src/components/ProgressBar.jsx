import React, { useEffect, useRef } from 'react';

/**
 * ProgressBar — animated top progress bar.
 *
 * Props:
 *   completed  (number) — count of completed modules
 *   total      (number) — total module count
 *   percent    (number) — pre-calculated percentage [0–100]
 */
const ProgressBar = ({ completed, total, percent, resetting = false }) => {
  const fillRef = useRef(null);

  // Animate the fill width whenever percent changes (smooth transition via CSS)
  useEffect(() => {
    if (fillRef.current) {
      fillRef.current.style.width = `${percent}%`;
    }
  }, [percent]);

  return (
    <div
      className="w-full glass-card rounded-2xl p-5 relative overflow-hidden group/progress border border-white/5"
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Course progress: ${percent}%`}
    >
      {/* Decorative ambient background blur inside progress card */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/5 rounded-full blur-2xl pointer-events-none group-hover/progress:bg-brand-500/10 transition-all duration-500" />
      
      {/* Label row */}
      <div className="flex items-center justify-between mb-4 relative z-10">
        <div className="flex items-center gap-3">
          {/* Trophy icon container with glowing background */}
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all duration-500 ${
            percent === 100 
              ? 'bg-accent-mint/10 border-accent-mint/30 text-accent-mint shadow-[0_0_12px_rgba(255,255,255,0.15)] animate-bounce' 
              : 'bg-brand-500/10 border-brand-500/20 text-brand-400'
          }`}>
            <span className="text-lg">🏆</span>
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Course Progress</p>
            <p className="text-sm font-black text-white mt-0.5 tracking-tight tabular-nums">
              {completed} of {total} topic{total !== 1 ? 's' : ''} completed <span className="text-slate-500 font-bold mx-1">·</span> <span className={`${percent === 100 ? 'text-accent-mint' : 'text-brand-400'}`}>{percent}% Complete</span>
            </p>
          </div>
        </div>

        {/* Percentage badge with premium responsive styling */}
        <div
          className={`
            px-3.5 py-1.5 rounded-full text-xs font-black tracking-wide tabular-nums transition-all duration-500 border
            ${percent === 100
              ? 'bg-accent-mint/10 text-accent-mint border-accent-mint/30 shadow-[0_0_12px_rgba(255,255,255,0.15)]'
              : 'bg-brand-500/10 text-brand-400 border-brand-500/20 shadow-[0_0_12px_rgba(255,255,255,0.1)]'
            }
          `}
        >
          {percent}%
        </div>
      </div>

      {/* Track Container */}
      <div className="relative h-3 bg-black/50 border border-white/5 rounded-full overflow-hidden p-[1px] shadow-inner">
        {/* Animated fill */}
        <div
          ref={fillRef}
          className={`progress-bar-fill absolute left-[1px] top-[1px] bottom-[1px] rounded-full transition-all duration-700 ${
            resetting ? 'progress-bar-resetting' : ''
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* Milestone markers */}
      {total > 0 && (
        <div className="flex justify-between mt-2 px-1 relative z-10">
          {Array.from({ length: total }).map((_, i) => {
            const milestone = ((i + 1) / total) * 100;
            const isReached = percent >= milestone;
            return (
              <div
                key={i}
                className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${
                  isReached
                    ? 'bg-white shadow-[0_0_8px_#FFFFFF] scale-110'
                    : 'bg-white/10'
                }`}
                title={`Topic ${i + 1} milestone`}
              />
            );
          })}
        </div>
      )}

      {/* Completion message */}
      {percent === 100 && (
        <div className="text-center text-accent-mint text-xs font-black tracking-wider uppercase mt-4 py-2 border-t border-accent-mint/15 bg-accent-mint/5 rounded-xl animate-fade-in flex items-center justify-center gap-1.5 border">
          <span>🎉</span> Congratulations! You have fully completed the certification!
        </div>
      )}
    </div>
  );
};

export default ProgressBar;
