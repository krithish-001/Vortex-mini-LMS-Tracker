import React from 'react';

/**
 * SkeletonLoader — Renders beautiful shimmers for sidebar topic lists
 * or player blocks during loading/switching operations.
 */
export const SidebarSkeleton = () => {
  return (
    <div className="space-y-4 p-2 w-full">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 w-full animate-pulse">
          <div className="w-8 h-8 rounded-full bg-white/5 flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 bg-white/5 rounded w-3/4" />
            <div className="h-2.5 bg-white/5 rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const PlayerSkeleton = () => {
  return (
    <div className="w-full h-full glass-card rounded-2xl overflow-hidden flex flex-col animate-pulse bg-[#0A0A0A]/50">
      <div className="aspect-video bg-white/5 w-full" />
      <div className="p-6 space-y-4">
        <div className="h-4 bg-white/5 rounded w-1/4" />
        <div className="h-6 bg-white/5 rounded w-3/4" />
        <div className="space-y-2">
          <div className="h-3 bg-white/5 rounded w-full" />
          <div className="h-3 bg-white/5 rounded w-5/6" />
        </div>
        <div className="border-t border-white/5 pt-6 flex gap-4">
          <div className="h-10 bg-white/5 rounded-xl w-32" />
        </div>
      </div>
    </div>
  );
};

const SkeletonLoader = {
  Sidebar: SidebarSkeleton,
  Player: PlayerSkeleton,
};

export default SkeletonLoader;
