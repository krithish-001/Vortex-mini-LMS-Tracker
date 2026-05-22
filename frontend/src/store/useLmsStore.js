import { create } from 'zustand';
import { toast } from 'sonner';
import {
  updateProgressApi,
  saveWatchPositionApi,
  resetProgressApi,
} from '../services/api';

/**
 * Global Zustand store for the Mini LMS active session state.
 * Server state (course structures) is managed by TanStack Query.
 */
const useLmsStore = create((set, get) => ({
  // ─── State ────────────────────────────────────────────────────────────────
  activeModule: null,
  completedModules: [],   // always starts empty — fresh session on every load
  resetting: false,       // true while the reset API call is in-flight
  shortcutsModalOpen: false, // Controls key combinations modal visibility

  // ─── Actions ──────────────────────────────────────────────────────────────
  
  setActiveModule: (module) => {
    set({ activeModule: module });
  },

  setCompletedModules: (completedModules) => {
    set({ completedModules });
  },

  setShortcutsModalOpen: (isOpen) => {
    set({ shortcutsModalOpen: isOpen });
  },

  /**
   * Mark a module complete using OPTIMISTIC UI.
   */
  markAsComplete: async (userId, moduleId, courseId) => {
    const { completedModules } = get();

    // Only skip if there's a real completedAt
    const alreadyCompleted = completedModules.some((m) => {
      const id = m.moduleId?._id || m.moduleId?.id || m.moduleId;
      return (
        id?.toString() === moduleId.toString() &&
        m.completedAt !== null &&
        m.completedAt !== undefined
      );
    });
    if (alreadyCompleted) return;

    // Snapshot state for rollback
    const snapshot = [...completedModules];

    // Optimistic update
    const existingIndex = completedModules.findIndex((m) => {
      const id = m.moduleId?._id || m.moduleId?.id || m.moduleId;
      return id?.toString() === moduleId.toString();
    });

    let optimistic;
    if (existingIndex !== -1) {
      optimistic = completedModules.map((m, i) =>
        i === existingIndex ? { ...m, completedAt: new Date().toISOString() } : m
      );
    } else {
      optimistic = [
        ...completedModules,
        {
          moduleId,
          completedAt: new Date().toISOString(),
          watchedSeconds: 0,
          lastWatchedAt: new Date().toISOString(),
        },
      ];
    }
    set({ completedModules: optimistic });

    try {
      const { data: res } = await updateProgressApi(userId, moduleId, {
        completed: true,
        courseId,
      });
      set({ completedModules: res.data.completedModules || [] });
      toast.success('Module marked as complete!');
    } catch (err) {
      // Rollback on failure
      set({ completedModules: snapshot });
      toast.error(`Failed to save progress: ${err.message}`);
    }
  },

  /**
   * Silently save the current playback timestamp.
   */
  saveWatchPosition: async (userId, moduleId, courseId, watchedSeconds) => {
    if (!courseId) return;
    try {
      const { data: res } = await saveWatchPositionApi(userId, moduleId, {
        courseId,
        watchedSeconds,
      });
      set({ completedModules: res.data.completedModules || [] });
    } catch (err) {
      console.warn('Could not save watch position:', err.message);
    }
  },

  /**
   * Reset all progress for the current user+course.
   */
  resetProgress: async (userId, courseId, firstModule) => {
    set({ resetting: true });

    // Immediately wipe UI state — don't wait for API
    set({
      completedModules: [],
      activeModule: firstModule || null, // rewind to first module
    });

    try {
      await resetProgressApi(userId, courseId);
      set({ resetting: false });
      toast.success('Progress reset successfully!');
    } catch (err) {
      set({ resetting: false });
      toast.error(`Reset failed: ${err.message}`);
    }
  },
}));

export default useLmsStore;
