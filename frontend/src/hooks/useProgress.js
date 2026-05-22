import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import useLmsStore from '../store/useLmsStore';
import { fetchCourseApi, fetchProgressApi } from '../services/api';
import { calcProgressPercent } from '../utils/formatters';

const COURSE_ID = import.meta.env.VITE_COURSE_ID;
const USER_ID = import.meta.env.VITE_USER_ID || 'demo-user-001';

/**
 * useProgress — bootstraps LMS data using TanStack Query and exposes derived progress values.
 * Loads existing user progress from the database and synchronizes with the Zustand store.
 */
const useProgress = () => {
  const {
    activeModule,
    setActiveModule,
    completedModules,
    setCompletedModules,
    resetting,
  } = useLmsStore();

  // Fetch course structure via React Query
  const {
    data: course,
    isLoading: loading,
    error: queryError,
  } = useQuery({
    queryKey: ['course', COURSE_ID],
    queryFn: async () => {
      if (!COURSE_ID) throw new Error('VITE_COURSE_ID is not configured');
      const { data: res } = await fetchCourseApi(COURSE_ID);
      return res.data;
    },
    enabled: !!COURSE_ID,
  });

  // Fetch user progress via TanStack Query on mount
  const {
    data: progressData,
  } = useQuery({
    queryKey: ['progress', USER_ID, COURSE_ID],
    queryFn: async () => {
      if (!USER_ID || !COURSE_ID) return null;
      const { data: res } = await fetchProgressApi(USER_ID, COURSE_ID);
      return res.data || { completedModules: [] };
    },
    enabled: !!USER_ID && !!COURSE_ID,
  });

  // Synchronize progress with the Zustand store when fetched
  useEffect(() => {
    if (progressData) {
      setCompletedModules(progressData.completedModules || []);
    }
  }, [progressData, setCompletedModules]);

  const modules = course?.modules || [];

  // Auto-select the first module once course details load
  useEffect(() => {
    if (modules.length > 0 && !activeModule) {
      setActiveModule(modules[0]);
    }
  }, [modules, activeModule, setActiveModule]);

  /**
   * A module is completed only if it has a sub-document with a real completedAt.
   */
  const isCompleted = (moduleId) => {
    if (!moduleId) return false;
    return completedModules.some((m) => {
      const id = m.moduleId?._id || m.moduleId?.id || m.moduleId;
      return (
        id?.toString() === moduleId.toString() &&
        m.completedAt !== null &&
        m.completedAt !== undefined
      );
    });
  };

  /**
   * Returns the saved playback position in seconds (0 if none saved in this session).
   */
  const getWatchedSeconds = (moduleId) => {
    if (!moduleId) return 0;
    const entry = completedModules.find((m) => {
      const id = m.moduleId?._id || m.moduleId?.id || m.moduleId;
      return id?.toString() === moduleId.toString();
    });
    return entry?.watchedSeconds || 0;
  };

  // Only count entries with a real completedAt for progress display
  const truelyCompleted = completedModules.filter(
    (m) => m.completedAt !== null && m.completedAt !== undefined
  );
  
  const progressPercent = calcProgressPercent(truelyCompleted.length, modules.length);

  return {
    course,
    modules,
    activeModule,
    completedModules,
    truelyCompleted,
    loading,
    resetting,
    error: queryError ? queryError.message : null,
    progressPercent,
    isCompleted,
    getWatchedSeconds,
    COURSE_ID,
    USER_ID,
  };
};

export default useProgress;
