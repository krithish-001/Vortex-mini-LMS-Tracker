import React, { useRef, useEffect, useCallback, useState } from 'react';
import useLmsStore from '../store/useLmsStore';
import { formatDuration } from '../utils/formatters';
import {
  MIN_WATCHED_SECONDS_TO_SAVE,
  AUTO_COMPLETE_DELAY_MS,
} from '../utils/constants';

const USER_ID = import.meta.env.VITE_USER_ID || 'demo-user-001';
const COURSE_ID = import.meta.env.VITE_COURSE_ID || '';

/**
 * VideoPlayer — main content area (right pane).
 *
 * Upgraded Features:
 *  • Immersive Cinema Mode with fixed backdrop dimming
 *  • Auto-Next Module Timer (5s countdown banner on video end)
 *  • 80% completion auto-complete rule
 *  • Throttled auto-saves on timeupdate (every 5s)
 *  • Interactive "Continue Watching from X:XX?" prompt
 *  • Browser visibilitychange/beforeunload background auto-save flush
 */
const VideoPlayer = ({ activeModule, isCompleted, getWatchedSeconds, progressPercent, modules = [] }) => {
  const videoRef = useRef(null);
  const autoCompleteTimerRef = useRef(null);
  const countdownTimerRef = useRef(null);
  const lastSavedRef = useRef(0);

  const [isMarkingComplete, setIsMarkingComplete] = useState(false);
  const [isVideoLoading, setIsVideoLoading] = useState(true);
  const [isCinemaMode, setIsCinemaMode] = useState(false);
  const [countdown, setCountdown] = useState(null);
  
  const [showResumePrompt, setShowResumePrompt] = useState(false);
  const [resumeSecondsPrompt, setResumeSecondsPrompt] = useState(0);

  const { markAsComplete, saveWatchPosition, setActiveModule } = useLmsStore((s) => ({
    markAsComplete: s.markAsComplete,
    saveWatchPosition: s.saveWatchPosition,
    setActiveModule: s.setActiveModule,
  }));

  /**
   * Trigger mark-as-complete
   */
  const triggerMarkComplete = useCallback(async () => {
    if (!activeModule || isCompleted || isMarkingComplete) return;
    setIsMarkingComplete(true);
    await markAsComplete(USER_ID, activeModule._id, COURSE_ID);
    setIsMarkingComplete(false);
  }, [activeModule, isCompleted, isMarkingComplete, markAsComplete]);

  // Determine next module in syllabus sequence
  const currentIdx = modules.findIndex((m) => m._id === activeModule?._id);
  const nextModule = currentIdx !== -1 && currentIdx + 1 < modules.length ? modules[currentIdx + 1] : null;

  // Auto-next transition trigger
  const playNextNow = () => {
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    setCountdown(null);
    if (nextModule) {
      setActiveModule(nextModule);
    }
  };

  const cancelAutoNext = () => {
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    setCountdown(null);
  };

  /**
   * Time update handler:
   * 1. 80% Auto-Complete rule
   * 2. Throttled watch position saving every 5 seconds
   */
  const handleTimeUpdate = () => {
    if (!videoRef.current || !activeModule || isMarkingComplete) return;
    
    const currentTime = videoRef.current.currentTime;
    const duration = videoRef.current.duration;

    // 80% completion rule
    if (duration > 0 && !isCompleted) {
      const progressRatio = currentTime / duration;
      if (progressRatio >= 0.8) {
        triggerMarkComplete();
      }
    }

    // Auto-save watch position every 5 seconds (throttled)
    const currentSeconds = Math.floor(currentTime);
    if (
      currentSeconds > 0 &&
      currentSeconds % 5 === 0 &&
      currentSeconds !== lastSavedRef.current &&
      currentSeconds >= MIN_WATCHED_SECONDS_TO_SAVE
    ) {
      lastSavedRef.current = currentSeconds;
      saveWatchPosition(USER_ID, activeModule._id, COURSE_ID, currentSeconds);
    }
  };

  /**
   * Background Auto-Save Flush on Tab Switch / Window Unload
   */
  useEffect(() => {
    const handleVisibilityOrUnload = () => {
      if (!videoRef.current || !activeModule || !COURSE_ID || isCompleted) return;
      const currentTime = Math.floor(videoRef.current.currentTime);
      if (
        currentTime > 0 && 
        currentTime !== lastSavedRef.current && 
        currentTime >= MIN_WATCHED_SECONDS_TO_SAVE
      ) {
        lastSavedRef.current = currentTime;
        saveWatchPosition(USER_ID, activeModule._id, COURSE_ID, currentTime);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrUnload);
    window.addEventListener('beforeunload', handleVisibilityOrUnload);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityOrUnload);
      window.removeEventListener('beforeunload', handleVisibilityOrUnload);
    };
  }, [activeModule?._id, isCompleted, saveWatchPosition]);

  /**
   * Module switch & lifecycle resets
   */
  useEffect(() => {
    // Clear all pending transition timer states
    if (autoCompleteTimerRef.current) clearTimeout(autoCompleteTimerRef.current);
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    
    lastSavedRef.current = 0;
    setIsMarkingComplete(false);
    setIsVideoLoading(true);
    setCountdown(null);
    setShowResumePrompt(false);
    setResumeSecondsPrompt(0);

    return () => {
      clearTimeout(autoCompleteTimerRef.current);
      clearInterval(countdownTimerRef.current);
      
      // Flush watch position on unmount
      if (videoRef.current && activeModule && COURSE_ID && !isCompleted) {
        const currentTime = Math.floor(videoRef.current.currentTime);
        if (
          currentTime > 0 && 
          currentTime >= MIN_WATCHED_SECONDS_TO_SAVE
        ) {
          saveWatchPosition(USER_ID, activeModule._id, COURSE_ID, currentTime);
        }
      }
    };
  }, [activeModule?._id, isCompleted, saveWatchPosition]);

  // Video loaded metadata handler
  const handleLoadedMetadata = () => {
    setIsVideoLoading(false);
    const savedSeconds = getWatchedSeconds(activeModule._id);
    if (savedSeconds > 0 && !isCompleted) {
      setResumeSecondsPrompt(savedSeconds);
      setShowResumePrompt(true);
    } else {
      setShowResumePrompt(false);
    }
  };

  const handleResumePlayback = () => {
    setShowResumePrompt(false);
    if (videoRef.current) {
      videoRef.current.currentTime = resumeSecondsPrompt;
      videoRef.current.play().catch(() => {});
    }
  };

  const handleStartOver = () => {
    setShowResumePrompt(false);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
      saveWatchPosition(USER_ID, activeModule._id, COURSE_ID, 0);
    }
  };

  const handleVideoEnded = () => {
    // Save final position
    if (videoRef.current && !isCompleted) {
      const duration = Math.floor(videoRef.current.duration);
      saveWatchPosition(USER_ID, activeModule._id, COURSE_ID, duration);
    }

    if (isCompleted) {
      if (nextModule) {
        setCountdown(5);
        countdownTimerRef.current = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              clearInterval(countdownTimerRef.current);
              setActiveModule(nextModule);
              return null;
            }
            return prev - 1;
          });
        }, 1000);
      }
      return;
    }

    // Auto-mark complete after standard delay, then initiate countdown
    autoCompleteTimerRef.current = setTimeout(async () => {
      await triggerMarkComplete();
      
      if (nextModule) {
        setCountdown(5);
        countdownTimerRef.current = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              clearInterval(countdownTimerRef.current);
              setActiveModule(nextModule);
              return null;
            }
            return prev - 1;
          });
        }, 1000);
      }
    }, AUTO_COMPLETE_DELAY_MS);
  };

  // ── Empty State ─────────────────────────────────────────────────────────────
  if (!activeModule) {
    return (
      <div className="flex flex-col items-center justify-center h-full glass-card rounded-2xl p-12 text-center select-none">
        <div className="w-20 h-20 rounded-full bg-brand-500/10 border border-brand-500/25 flex items-center justify-center mb-5 animate-float">
          <svg className="w-10 h-10 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z" />
          </svg>
        </div>
        <h3 className="text-xl font-black text-white mb-2 tracking-tight">Begin Your Journey</h3>
        <p className="text-slate-400 text-sm max-w-xs leading-relaxed font-medium">
          Select any syllabus topic from the timeline pane to initialize playback.
        </p>
      </div>
    );
  }

  const resumeSeconds = getWatchedSeconds(activeModule._id);
  const buttonDisabled = isCompleted || isMarkingComplete;

  return (
    <>
      {/* Dim overlay layer visible during immersive Cinema Mode */}
      {isCinemaMode && (
        <div 
          onClick={() => setIsCinemaMode(false)}
          className="fixed inset-0 bg-[#050505]/85 backdrop-blur-[3px] z-40 transition-opacity duration-300 cursor-zoom-out" 
        />
      )}

      <div className={`
        flex flex-col h-full glass-card rounded-2xl overflow-hidden animate-fade-in
        ${isCinemaMode ? 'relative z-50 cinema-active border-brand-500/30' : 'relative z-10'}
      `}>
        {/* ── Immersive Video Display Frame ───────────────────────────────────── */}
        <div className="relative bg-[#050505] flex-shrink-0 group/video aspect-video">
          
          {/* Shimmer skeleton screen shown during loading */}
          {isVideoLoading && (
            <div className="absolute inset-0 z-30 shimmer flex items-center justify-center bg-[#050505]">
              <div className="flex flex-col items-center gap-3">
                <svg className="w-8 h-8 text-brand-400 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <span className="text-xs text-slate-400 font-bold tracking-widest uppercase">Initializing stream...</span>
              </div>
            </div>
          )}

          {/* HTML5 video element */}
          <video
            id={`video-player-${activeModule._id}`}
            ref={videoRef}
            key={activeModule._id}
            className="w-full h-full object-contain"
            src={activeModule.videoUrl}
            controls
            controlsList="nodownload"
            preload="metadata"
            onLoadedMetadata={handleLoadedMetadata}
            onPlay={() => setIsVideoLoading(false)}
            onEnded={handleVideoEnded}
            onTimeUpdate={handleTimeUpdate}
            aria-label={`Video lesson: ${activeModule.title}`}
          >
            Your browser does not support the HTML5 video element.
          </video>

          {/* Continue Watching from X:XX? Glassmorphic overlay */}
          {showResumePrompt && (
            <div className="absolute inset-0 z-35 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center p-6 animate-fade-in">
              <div className="glass-card max-w-sm w-full p-6 text-center border-white/10 shadow-2xl relative z-40 bg-[#0F0F0F]/90">
                <h4 className="text-xs font-black uppercase tracking-wider text-brand-400 mb-1">Welcome Back</h4>
                <p className="text-base font-bold text-white mb-2">Continue watching from {formatDuration(resumeSecondsPrompt)}?</p>
                <p className="text-xs text-slate-400 mb-6 font-semibold">We saved your spot on your last visit.</p>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={handleStartOver}
                    className="flex-1 py-2 bg-white/5 border border-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold transition-all active:scale-95"
                  >
                    Start Over
                  </button>
                  <button
                    onClick={handleResumePlayback}
                    className="flex-1 py-2 bg-brand-500 hover:bg-brand-450 text-black rounded-xl text-xs font-bold shadow-lg shadow-brand-500/20 transition-all active:scale-95"
                  >
                    Resume
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Dynamic Completed Overlay Badge */}
          {isCompleted && !countdown && (
            <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 bg-accent-mint/90 backdrop-blur-md text-black text-[10px] font-black px-3.5 py-1.5 rounded-full shadow-lg border border-accent-mint/30 uppercase tracking-widest animate-fade-in">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
              Topic Completed
            </div>
          )}

          {/* Auto-Next 5-second countdown overlay */}
          {/* Clean Auto-Next Floating Card */}
{countdown !== null && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
    
    {/* Minimal Floating Glass Card */}
    <div
      className="
        pointer-events-auto
        w-[340px]
        rounded-3xl
        border border-white/10
        bg-[#0B0B0B]/92
        backdrop-blur-xl
        shadow-[0_8px_40px_rgba(0,0,0,0.45)]
        px-6
        py-6
        animate-fade-in
      "
    >
      
      {/* Top Icon */}
      <div className="flex justify-center mb-5">
        <div
          className="
            w-14 h-14
            rounded-full
            border border-brand-500/20
            bg-brand-500/10
            flex items-center justify-center
          "
        >
          <svg
            className="w-6 h-6 text-brand-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m4.5 12.75 6 6 9-13.5"
            />
          </svg>
        </div>
      </div>

      {/* Main Text */}
      <div className="text-center">
        
        <h3 className="text-white text-lg font-bold tracking-tight">
          Lesson Completed
        </h3>

        <p className="text-zinc-400 text-sm mt-2 leading-relaxed">
          Next lesson:
        </p>

        <p className="text-brand-400 text-sm font-semibold mt-1">
          {nextModule?.title}
        </p>
      </div>

      {/* Bottom Section */}
      <div className="mt-6 flex items-center justify-between">
        
        {/* Countdown */}
        <span className="text-xs text-zinc-500 font-medium">
          Starting in {countdown}s
        </span>

        {/* Continue Button */}
        <button
          onClick={playNextNow}
          className="
            px-4 py-2
            rounded-xl
            bg-white
            text-black
            text-xs
            font-semibold
            hover:bg-zinc-200
            transition-all
            duration-200
            active:scale-95
          "
        >
          Continue
        </button>
      </div>
    </div>
  </div>
)}

          {/* Full Course Completed state overlay inside player box */}
          {progressPercent === 100 && isCompleted && !nextModule && (
            <div className="absolute inset-0 z-30 bg-[#050505]/95 backdrop-blur-md flex flex-col items-center justify-center text-center p-6 animate-fade-in select-none">
              <div className="relative mb-5">
                {/* Concentric rings glow */}
                <div className="absolute inset-0 bg-amber-500/10 rounded-full blur-xl scale-150 animate-pulse" />
                <div className="w-18 h-18 rounded-full bg-gradient-to-tr from-amber-500/20 to-yellow-500/10 border border-amber-500/35 flex items-center justify-center relative animate-float shadow-lg shadow-amber-500/15">
                  <span className="text-3xl filter drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]">🏆</span>
                </div>
              </div>
              
              <span className="text-[9px] font-black uppercase tracking-widest text-amber-400 bg-amber-950/60 border border-amber-500/30 rounded-full px-3 py-1 shadow-inner">
                Course Certified Complete
              </span>
              
              <h4 className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-100 to-slate-400 tracking-tight leading-tight mt-3">
                Mastery Achieved!
              </h4>
              
              <p className="text-slate-400 text-xs mt-2.5 max-w-md leading-relaxed font-semibold px-4">
                Phenomenal work! You have successfully completed all advanced learning modules in the curriculum. Feel free to review your topics or click the "Reset Progress" button in the sidebar to start fresh.
              </p>
              
              <p className="text-slate-500 text-[10px] mt-4 font-bold tracking-wide italic">
                "The expert in anything was once a beginner."
              </p>
            </div>
          )}
        </div>

        {/* ── Controls Toolbar & Metadata Area ───────────────────────────────── */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-between">
          <div className="space-y-4">
            
            {/* Immersive Controls row */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest bg-white/5 border border-white/5 rounded px-2 py-0.5 text-slate-400">
                  Topic Description
                </span>
              </div>

              {/* Theater / Cinema mode trigger */}
              <button
                onClick={() => setIsCinemaMode(!isCinemaMode)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-extrabold transition-all duration-200 ${
                  isCinemaMode
                    ? 'bg-brand-500/10 border-brand-500/40 text-brand-400 shadow-glow'
                    : 'bg-white/5 border-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                }`}
                title="Toggle Theater Lights"
              >
                <span>🎥</span>
                <span>{isCinemaMode ? 'Exit Cinema' : 'Cinema Mode'}</span>
              </button>
            </div>

            {/* Title & metadata */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-white leading-tight tracking-tight">
                  {activeModule.title}
                </h2>
                {activeModule.duration > 0 && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 mt-1.5">
                    <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                    </svg>
                    Estimated duration: {formatDuration(activeModule.duration)}
                  </span>
                )}
              </div>
            </div>

            {/* Sub-description paragraph */}
            <p className="text-slate-400 text-sm leading-relaxed font-semibold">
              {activeModule.description}
            </p>
          </div>

          <div className="border-t border-white/5 my-6" />

          {/* ── Action Completion CTAs (Standard slot position) ──────────────────── */}
          <div className="flex items-center gap-4 flex-wrap">
            {isCompleted ? (
              <button
                disabled
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-white/5 border border-white/10 text-brand-400 cursor-not-allowed"
                aria-label="Chapter completed"
              >
                <svg className="w-4 h-4 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
                ✓ Chapter Completed
              </button>
            ) : (
              /* Glass primary mark complete trigger button */
              <button
                id={`mark-complete-btn-${activeModule._id}`}
                onClick={triggerMarkComplete}
                disabled={buttonDisabled}
                className={`
                  flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm
                  text-black shadow-lg transition-all duration-200 active:scale-95
                  ${buttonDisabled
                    ? 'bg-brand-700/50 shadow-none cursor-not-allowed opacity-60 text-white/50'
                    : 'bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-500 shadow-brand-500/10 hover:shadow-brand-500/30'
                  }
                `}
                aria-busy={isMarkingComplete}
                aria-label="Mark lesson as completed"
              >
                {isMarkingComplete ? (
                  <>
                    <svg className="w-4 h-4 animate-spin text-black" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Saving progress…
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                    </svg>
                    Mark as Complete
                  </>
                )}
              </button>
            )}

            {/* Video playback position resume tag info */}
            {!isCompleted && resumeSeconds > 0 && (
              <span className="text-[10px] font-bold text-slate-500 bg-white/5 border border-white/5 px-3 py-1.5 rounded-lg flex items-center gap-1.5 uppercase tracking-wide">
                <span className="w-1.5 h-1.5 rounded-full bg-accent-sky animate-ping" />
                Resumed from {formatDuration(resumeSeconds)}
              </span>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default VideoPlayer;
