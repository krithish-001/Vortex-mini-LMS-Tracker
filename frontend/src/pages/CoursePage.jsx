import React, { useEffect, useRef, useState } from 'react';
import CourseSidebar from '../components/CourseSidebar';
import VideoPlayer from '../components/VideoPlayer';
import ProgressBar from '../components/ProgressBar';
import ErrorMessage from '../components/ErrorMessage';
import AnalyticsDashboard from '../components/AnalyticsDashboard';
import ShortcutsHelpModal from '../components/ShortcutsHelpModal';
import { SidebarSkeleton, PlayerSkeleton } from '../components/SkeletonLoader';
import SplashScreen from '../components/SplashScreen';
import useProgress from '../hooks/useProgress';
import useLmsStore from '../store/useLmsStore';

/**
 * CoursePage — the main premium SPA page.
 * Highly polished, recruiter-impressive SaaS B&W theme learning platform.
 */
const CoursePage = () => {
  const [showSplash, setShowSplash] = useState(true);
  const {
    course,
    modules,
    activeModule,
    completedModules,
    truelyCompleted,
    loading,
    resetting,
    error,
    progressPercent,
    isCompleted,
    getWatchedSeconds,
    COURSE_ID,
    USER_ID,
  } = useProgress();

  const totalDurationMinutes = Math.round(
    modules.reduce((sum, m) => sum + (m.duration || 0), 0) / 60
  );

  const { setShortcutsModalOpen, setActiveModule } = useLmsStore((s) => ({
    setShortcutsModalOpen: s.setShortcutsModalOpen,
    setActiveModule: s.setActiveModule,
  }));

  const canvasRef = useRef(null);

  // ── CONFETTI PARTICLE SYSTEM (Canvas based, lightweight) ─────────────────
  useEffect(() => {
    if (progressPercent !== 100 || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height - canvas.height;
        this.size = Math.random() * 8 + 6;
        this.speedX = Math.random() * 3 - 1.5;
        this.speedY = Math.random() * 4 + 2;
        this.rotation = Math.random() * 360;
        this.rotationSpeed = Math.random() * 4 - 2;
        
        const colors = ['#FFFFFF', '#E5E5E5', '#A3A3A3', '#737373', '#F5F5F7'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.opacity = 1;
        this.decay = Math.random() * 0.005 + 0.002;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.rotation += this.rotationSpeed;
        this.opacity -= this.decay;
      }

      draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate((this.rotation * Math.PI) / 180);
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.opacity;
        ctx.fillRect(-this.size / 2, -this.size / 4, this.size, this.size / 2);
        ctx.restore();
      }
    }

    const particles = Array.from({ length: 120 }).map(() => new Particle());

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      let activeParticles = 0;
      particles.forEach((p) => {
        if (p.opacity > 0 && p.y < canvas.height) {
          p.update();
          p.draw();
          activeParticles++;
        }
      });

      if (activeParticles > 0) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [progressPercent]);

  // ── GLOBAL KEYBOARD SHORTCUTS ─────────────────────────────────────────────
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.isContentEditable)
      ) {
        return;
      }

      const video = document.querySelector('video');
      if (!video) return;

      const currentIdx = modules.findIndex((m) => m._id === activeModule?._id);

      switch (e.key.toLowerCase()) {
        case ' ': // Space: Play/Pause
          e.preventDefault();
          if (video.paused) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
          break;
        case 'm': // M: Mute/Unmute
          e.preventDefault();
          video.muted = !video.muted;
          break;
        case 'f': // F: Toggle Fullscreen
          e.preventDefault();
          if (!document.fullscreenElement) {
            video.requestFullscreen().catch(() => {});
          } else {
            document.exitFullscreen().catch(() => {});
          }
          break;
        case 'arrowright': // ArrowRight: skip +10s
          e.preventDefault();
          video.currentTime = Math.min(video.duration || 0, video.currentTime + 10);
          break;
        case 'arrowleft': // ArrowLeft: skip -10s
          e.preventDefault();
          video.currentTime = Math.max(0, video.currentTime - 10);
          break;
        case 'n': // N: Next chapter
          e.preventDefault();
          if (currentIdx !== -1 && currentIdx + 1 < modules.length) {
            setActiveModule(modules[currentIdx + 1]);
          }
          break;
        case 'p': // P: Previous chapter
          e.preventDefault();
          if (currentIdx > 0) {
            setActiveModule(modules[currentIdx - 1]);
          }
          break;
        default:
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [activeModule?._id, modules, setActiveModule]);

  // ── Loading & Main Render Flow ──────────────────────────────────────────
  if (error) return <ErrorMessage message={error} />;

  if (!COURSE_ID) {
    return (
      <ErrorMessage
        message="VITE_COURSE_ID is not set. Run the seed script and add the Course ID to frontend/.env"
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] flex flex-col text-slate-100 overflow-x-hidden selection:bg-white/20 selection:text-white">
      
      {/* ── Cinematic Animated Opening Splash Overlay ─────────────────────── */}
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}

      {/* ── Fixed Confetti Canvas overlay ─────────────────────────────────── */}
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-50 w-screen h-screen" />

      {/* ── Premium Background Glow Blobs ─────────────────────────────────── */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] bg-brand-500/5 rounded-full blur-[140px] animate-pulse-glow" style={{ animationDuration: '6s' }} />
        <div className="absolute bottom-[20%] right-[-5%] w-[450px] h-[450px] bg-accent-mint/5 rounded-full blur-[120px] animate-pulse-glow" style={{ animationDuration: '8s', animationDelay: '2s' }} />
      </div>

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header className={`relative z-10 border-b border-white/5 bg-[#050505]/45 backdrop-blur-md px-6 py-4 transition-all duration-300 ${!showSplash ? 'dash-stagger-item' : 'opacity-0'}`} style={{ animationDelay: '0.1s' }}>
        <div className="max-w-[1600px] mx-auto flex items-center justify-between px-2 sm:px-4 lg:px-6">

          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-50 to-accent-mint flex items-center justify-center shadow-lg shadow-brand-500/20">
              <svg className="w-5.5 h-5.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 3.741-1.342m-7.48 0a51.56 51.56 0 0 0-3.741 1.342" />
              </svg>
            </div>
            <div>
              <span className="text-white font-black text-lg tracking-tight">VORTEX</span>
              <span className="text-accent-mint font-semibold text-xs ml-1.5 uppercase tracking-widest bg-[#050505] border border-white/10 rounded-md px-1.5 py-0.5">LMS</span>
            </div>
          </div>

          {/* Shortcuts status & trigger */}
          <button 
            onClick={() => setShortcutsModalOpen(true)}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold tracking-wide transition-all bg-white/5 border-white/5 text-slate-400 hover:text-white hover:bg-white/10"
          >
            ⌨️ Keyboard Shortcuts
          </button>

          {/* User profile */}
          <div className="flex items-center gap-2.5 bg-white/5 border border-white/5 rounded-full pl-2 pr-3 py-1.5">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#FAFAFA] via-[#D4D4D4] to-[#737373] flex items-center justify-center text-xs font-black text-black shadow-inner">
              D
            </div>
            <span className="text-xs text-slate-300 font-bold tabular-nums">
              {USER_ID}
            </span>
          </div>
        </div>
      </header>

      {/* ── Main Layout Body ────────────────────────────────────────────── */}
      {loading ? (
        <main className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-6 flex flex-col flex-1">
          {/* Skeleton Hero Banner */}
          <div className="h-32 bg-white/5 rounded-2xl animate-pulse" />
          {/* Skeleton Progress */}
          <div className="h-6 bg-white/5 rounded-xl animate-pulse" />
          {/* Main skeleton split */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-[28%_72%] gap-6 min-h-0">
            <div className="glass-card rounded-2xl p-4 h-[550px] lg:h-full bg-[#0A0A0A]/50">
              <SidebarSkeleton />
            </div>
            <div className="min-h-[400px] lg:h-full">
              <PlayerSkeleton />
            </div>
          </div>
        </main>
      ) : (
        <main className="relative z-10 flex-1 flex flex-col max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-6">

          {/* Stagger 1: Course Info Hero Banner */}
          {course && (
            <section className={`glass-card rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 overflow-hidden relative group transition-all duration-300 ${!showSplash ? 'dash-stagger-item' : 'opacity-0'}`} style={{ animationDelay: '0.15s' }}>
              <div className="absolute inset-0 bg-gradient-to-r from-white/5 via-transparent to-white/5 pointer-events-none" />
              
              <div className="relative z-10 space-y-3 max-w-3xl">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest bg-white/5 border border-white/10 rounded px-2 py-0.5">
                    Advanced Certification
                  </span>
                  <span className="text-[10px] font-black text-white uppercase tracking-widest bg-white/10 border border-white/20 rounded px-2 py-0.5">
                    Intermediate
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-[#A3A3A3] leading-tight">
                  {course.title}
                </h1>
                <p className="text-sm text-slate-400 leading-relaxed font-semibold">
                  {course.description}
                </p>
              </div>

              {/* Floating stats columns */}
              <div className="relative z-10 flex flex-wrap gap-4 sm:gap-6 shrink-0 w-full md:w-auto">
                <div className="bg-white/5 border border-white/5 backdrop-blur-sm rounded-xl p-3 sm:px-4 text-center flex-1 md:flex-none">
                  <p className="text-slate-400 text-[10px] uppercase font-bold tracking-widest">Chapters</p>
                  <p className="text-xl font-black text-white mt-1">{modules.length}</p>
                </div>
                <div className="bg-white/5 border border-white/5 backdrop-blur-sm rounded-xl p-3 sm:px-4 text-center flex-1 md:flex-none">
                  <p className="text-slate-400 text-[10px] uppercase font-bold tracking-widest">Duration</p>
                  <p className="text-xl font-black text-white mt-1">{totalDurationMinutes}m</p>
                </div>
                <div className="bg-white/5 border border-white/5 backdrop-blur-sm rounded-xl p-3 sm:px-4 text-center flex-1 md:flex-none">
                  <p className="text-slate-400 text-[10px] uppercase font-bold tracking-widest">Status</p>
                  <p className="text-xl font-black text-white mt-1">
                    {progressPercent === 100 ? 'Completed' : `${progressPercent}%`}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Stagger 2: Analytics Grid wrapper */}
          <div className={`transition-all duration-300 ${!showSplash ? 'dash-stagger-item' : 'opacity-0'}`} style={{ animationDelay: '0.25s' }}>
            <AnalyticsDashboard
              modules={modules}
              completedModules={completedModules}
              activeModule={activeModule}
              isCompleted={isCompleted}
              progressPercent={progressPercent}
            />
          </div>

          {/* Stagger 3: Progress Bar Wrapper */}
          <div className={`transition-all duration-300 ${!showSplash ? 'dash-stagger-item' : 'opacity-0'}`} style={{ animationDelay: '0.4s' }}>
            <ProgressBar
              completed={truelyCompleted.length}
              total={modules.length}
              percent={progressPercent}
              resetting={resetting}
            />
          </div>

          {/* Stagger 4: Two-pane responsive dashboard timeline + player */}
          <div className={`flex-1 grid grid-cols-1 lg:grid-cols-[28%_72%] gap-6 min-h-0 relative z-10 transition-all duration-300 ${!showSplash ? 'dash-stagger-item' : 'opacity-0'}`} style={{ animationDelay: '0.55s' }}>

            {/* Left: Sidebar timeline */}
            <div className="lg:h-full min-h-[300px]">
              <CourseSidebar
                course={course}
                modules={modules}
                activeModule={activeModule}
                isCompleted={isCompleted}
                userId={USER_ID}
                courseId={COURSE_ID}
              />
            </div>

            {/* Right: Premium Cinematic Video Player */}
            <div className="min-h-[400px] lg:h-full">
              <VideoPlayer
                activeModule={activeModule}
                isCompleted={isCompleted(activeModule?._id)}
                getWatchedSeconds={getWatchedSeconds}
                progressPercent={progressPercent}
                modules={modules}
              />
            </div>
          </div>
        </main>
      )}

      {/* Global Shortcuts Drawer Overlay */}
      <ShortcutsHelpModal />
    </div>
  );
};

export default CoursePage;
