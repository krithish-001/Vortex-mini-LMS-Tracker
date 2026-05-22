import React from 'react';
import { formatDuration } from '../utils/formatters';

/**
 * AnalyticsDashboard — A premium glassmorphic grid of statistics cards
 * providing rich learning analytics.
 */
const AnalyticsDashboard = ({ modules = [], completedModules = [], activeModule, isCompleted, progressPercent }) => {
  const completedCount = modules.filter((m) => isCompleted(m._id)).length;
  const remainingCount = modules.length - completedCount;

  // Calculate total watched seconds in the current session
  const totalWatchedSeconds = completedModules.reduce((sum, item) => {
    return sum + (item.watchedSeconds || 0);
  }, 0);

  // Convert watched seconds to formatted minutes/hours
  const formatWatchedTime = (seconds) => {
    if (seconds <= 0) return '0 min';
    const minutes = Math.floor(seconds / 60);
    const remainingSecs = seconds % 60;
    
    if (minutes < 60) {
      return `${minutes}m ${remainingSecs}s`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMins = minutes % 60;
    return `${hours}h ${remainingMins}m`;
  };

  return (
    <section className="grid grid-cols-2 md:grid-cols-5 gap-4 w-full animate-fade-in relative z-10">
      
      {/* 1. Modules Completed Card */}
      <div className="glass-card rounded-xl p-4 flex flex-col justify-between hover:border-white/10 transition-all duration-300 relative group overflow-hidden bg-[#0A0A0A]/50">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Completed</span>
          <span className="text-sm">✅</span>
        </div>
        <div className="mt-3">
          <h3 className="text-2xl font-black text-white leading-tight tabular-nums">
            {completedCount} <span className="text-xs text-slate-500 font-bold">/ {modules.length}</span>
          </h3>
          <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-wide">Modules Finished</p>
        </div>
      </div>

      {/* 2. Remaining Modules Card */}
      <div className="glass-card rounded-xl p-4 flex flex-col justify-between hover:border-white/10 transition-all duration-300 relative group overflow-hidden bg-[#0A0A0A]/50">
        <div className="absolute inset-0 bg-gradient-to-br from-accent-mint/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Remaining</span>
          <span className="text-sm">⏳</span>
        </div>
        <div className="mt-3">
          <h3 className="text-2xl font-black text-white leading-tight tabular-nums">
            {remainingCount}
          </h3>
          <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-wide">Modules Left</p>
        </div>
      </div>

      {/* 3. Watched Time Card */}
      <div className="glass-card rounded-xl p-4 flex flex-col justify-between hover:border-white/10 transition-all duration-300 relative group overflow-hidden bg-[#0A0A0A]/50 col-span-2 md:col-span-1">
        <div className="absolute inset-0 bg-gradient-to-br from-accent-sky/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Time Watched</span>
          <span className="text-sm">⏱️</span>
        </div>
        <div className="mt-3">
          <h3 className="text-2xl font-black text-white leading-tight truncate tabular-nums">
            {formatWatchedTime(totalWatchedSeconds)}
          </h3>
          <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-wide">Total Time Spent</p>
        </div>
      </div>

      {/* 4. Completion Rate Card */}
      <div className="glass-card rounded-xl p-4 flex flex-col justify-between hover:border-white/10 transition-all duration-300 relative group overflow-hidden bg-[#0A0A0A]/50">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Rate</span>
          <span className="text-xs font-black text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded border border-brand-500/20">{progressPercent}%</span>
        </div>
        <div className="mt-3">
          <h3 className="text-2xl font-black text-white leading-tight tabular-nums">
            {progressPercent}<span className="text-xs text-slate-500 font-black">%</span>
          </h3>
          <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-wide">Completion Rate</p>
        </div>
      </div>

      {/* 5. Active Module Card */}
      <div className="glass-card rounded-xl p-4 flex flex-col justify-between hover:border-white/10 transition-all duration-300 relative group overflow-hidden bg-[#0A0A0A]/50 col-span-2 md:col-span-1">
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Active Topic</span>
          <span className="text-sm">📖</span>
        </div>
        <div className="mt-3">
          <h3 className="text-sm font-black text-white leading-snug truncate">
            {activeModule?.title || 'No topic selected'}
          </h3>
          <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-wide">Currently Studying</p>
        </div>
      </div>

    </section>
  );
};

export default AnalyticsDashboard;
