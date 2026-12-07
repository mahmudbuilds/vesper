import React, { useState, useEffect, useRef, memo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap,
  Sparkles,
  Wand2,
  MessageSquare,
  RefreshCw,
  Eye,
  EyeOff,
  ArrowUp,
  Search,
  Wifi,
  Battery,
  Sliders,
  ChevronRight,
  Terminal,
  FileCode,
  Volume2,
  Sun,
  Bluetooth,
} from 'lucide-react';
import { VesperLogo, AppleLogo } from './BrandIcons';
import { SCENARIOS, SCENARIO_CHIPS } from '../data/content';
import { MacDock } from './MacDock';

// Isolated streaming typewriter so character updates never re-render the 800-line desktop/editor/dock
const StreamingText: React.FC<{ fullText: string }> = memo(({ fullText }) => {
  const [displayedText, setDisplayedText] = useState<string>('');

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDisplayedText(fullText);
      return;
    }

    let rafId = 0;
    let startTime: number | null = null;
    const charsPerMs = 0.075;
    setDisplayedText('');

    const step = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const count = Math.min(fullText.length, Math.floor((timestamp - startTime) * charsPerMs) + 1);
      setDisplayedText(fullText.slice(0, count));
      if (count < fullText.length) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [fullText]);

  return (
    <div className="p-2.5 sm:p-3 bg-black/45 rounded-xl border border-white/10 min-h-[64px] max-h-28 overflow-y-auto vesper-scrollbar text-[11px] sm:text-xs text-zinc-100 font-sans leading-relaxed text-left">
      <span>{displayedText}</span>
      <span className="inline-block w-1.5 h-3.5 bg-blue-400 ml-1 animate-pulse align-middle" />
    </div>
  );
});

StreamingText.displayName = 'StreamingText';

export const HudDemo: React.FC = () => {
  const [activeScenario, setActiveScenario] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('vesper:scenario');
      return saved && SCENARIOS[saved] ? saved : 'optimal';
    } catch {
      return 'optimal';
    }
  });
  const [customOutput, setCustomOutput] = useState<string | null>(null);
  const [customInput, setCustomInput] = useState<string>('');
  const [isBoxVisible, setIsBoxVisible] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('vesper:hudVisible');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [activeTab, setActiveTab] = useState<'solution' | 'tests'>(() => {
    try {
      const saved = localStorage.getItem('vesper:tab');
      return saved === 'tests' ? 'tests' : 'solution';
    } catch {
      return 'solution';
    }
  });
  const [isHoveringTraffic, setIsHoveringTraffic] = useState<boolean>(false);
  const [isAppleMenuOpen, setIsAppleMenuOpen] = useState<boolean>(false);
  const [isControlCenterOpen, setIsControlCenterOpen] = useState<boolean>(false);
  const [isNotchExpanded, setIsNotchExpanded] = useState<boolean>(false);
  const [isWindowMaximized, setIsWindowMaximized] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<string>('Tue 10:42 AM');

  // Local-first state persistence
  useEffect(() => {
    try {
      if (SCENARIOS[activeScenario]) {
        localStorage.setItem('vesper:scenario', activeScenario);
      }
      localStorage.setItem('vesper:hudVisible', String(isBoxVisible));
      localStorage.setItem('vesper:tab', activeTab);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [activeScenario, isBoxVisible, activeTab]);

  // Real-time clock update (macOS Menu Bar)
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const formattedHours = hours % 12 || 12;
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      setCurrentTime(`${days[now.getDay()]} ${formattedHours}:${minutes} ${ampm}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  // Keyboard shortcut: Esc or Cmd+H / Ctrl+H to toggle command palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsBoxVisible((prev) => !prev);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        setIsBoxVisible((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Zero-rerender pointer tracking via CSS custom properties + cached bounding rect + rAF
  const containerRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number>(0);

  const handleMouseEnter = useCallback(() => {
    if (containerRef.current) {
      rectRef.current = containerRef.current.getBoundingClientRect();
    }
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const spotlight = spotlightRef.current;
    if (!spotlight) return;
    if (!rectRef.current && containerRef.current) {
      rectRef.current = containerRef.current.getBoundingClientRect();
    }
    const rect = rectRef.current;
    if (!rect || rect.width === 0 || rect.height === 0) return;

    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      const x = ((clientX - rect.left) / rect.width) * 100;
      const y = ((clientY - rect.top) / rect.height) * 100;
      spotlight.style.setProperty('--mx', `${x.toFixed(1)}%`);
      spotlight.style.setProperty('--my', `${y.toFixed(1)}%`);
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    rectRef.current = null;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleCustomSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = customInput.trim();
    if (!query) return;
    setActiveScenario('custom');
    setCustomOutput(
      `"Command Palette Result for '${query}': Dispatched locally in < 16ms and persisted to workspace state with GPU-composited spring motion."`
    );
    setCustomInput('');
  };

  const activeText = customOutput ?? SCENARIOS[activeScenario] ?? SCENARIOS.optimal;
  const handleToggleVesper = useCallback(() => setIsBoxVisible((prev) => !prev), []);

  const getChipIcon = (iconName: string) => {
    switch (iconName) {
      case 'sparkles':
        return <Sparkles className="size-3.5 shrink-0 text-blue-400" />;
      case 'wand':
        return <Wand2 className="size-3.5 shrink-0 text-amber-300" />;
      case 'messageSquare':
        return <MessageSquare className="size-3.5 shrink-0 text-emerald-400" />;
      case 'refresh':
        return <RefreshCw className="size-3.5 shrink-0 text-cyan-400" />;
      default:
        return <Sparkles className="size-3.5 shrink-0 text-blue-400" />;
    }
  };

  return (
    <div
      ref={containerRef}
      className="group/hud relative mt-8 sm:mt-12 max-w-5xl mx-auto px-2 sm:px-4 py-2"
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Silky smooth ambient radial aura bloom (pre-feathered radial gradient, zero blur-2xl repaint) */}
      <div
        className="absolute -inset-6 sm:-inset-8 rounded-[36px] pointer-events-none opacity-0 scale-95 group-hover/hud:opacity-100 group-hover/hud:scale-100 transition-[opacity,transform] duration-500 ease-out"
        style={{
          background:
            'radial-gradient(65% 60% at 50% 50%, rgba(59, 130, 246, 0.28), rgba(79, 70, 229, 0.16) 50%, transparent 78%)',
        }}
      />

      {/* Outer MacBook Pro / Retina Display Frame with GPU hover elevation & interactive rim spotlight */}
      <div
        id="tilt-card"
        className="relative rounded-[20px] sm:rounded-[28px] shadow-[0_25px_70px_rgba(0,0,0,0.65)] group-hover/hud:-translate-y-1 group-hover/hud:shadow-[0_35px_90px_rgba(30,80,220,0.32),0_0_45px_rgba(59,130,246,0.18)] p-1.5 sm:p-2.5 bg-gradient-to-b from-[#2e303a] via-[#1d1f27] to-[#121319] border border-white/25 group-hover/hud:border-white/40 transition-[transform,border-color,box-shadow] duration-300 ease-out overflow-hidden"
      >
        {/* Dynamic mouse-following rim spotlight (CSS var driven, zero React re-renders) */}
        <div
          ref={spotlightRef}
          className="absolute inset-0 rounded-[20px] sm:rounded-[28px] pointer-events-none opacity-0 group-hover/hud:opacity-100 transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(500px circle at var(--mx, 50%) var(--my, 50%), rgba(96, 165, 250, 0.22), transparent 60%)',
          }}
        />
        {/* Inner Screen Bezel with Authentic macOS Sonoma Desktop Wallpaper (pre-feathered radial glows) */}
        <div
          className="relative w-full rounded-[16px] sm:rounded-[22px] overflow-hidden border border-black/70 flex flex-col justify-between min-h-[520px] sm:min-h-[580px] select-none"
          style={{
            background:
              'radial-gradient(55% 50% at 92% 6%, rgba(59, 130, 246, 0.24), transparent 72%), radial-gradient(55% 50% at 8% 94%, rgba(79, 70, 229, 0.2), transparent 72%), linear-gradient(35deg, #080b18 0%, #0d1633 50%, #182859 100%)',
          }}
        >

          {/* ========================================================= */}
          {/* 1. TOP macOS MENU BAR & INTEGRATED DYNAMIC ISLAND NOTCH */}
          {/* ========================================================= */}
          <header className="relative z-40 w-full flex items-center justify-between px-2.5 sm:px-4 py-1.5 bg-black/45 backdrop-blur-md border-b border-white/10 text-white text-[11px] font-sans">
            {/* Left Menus */}
            <div className="flex items-center gap-1 sm:gap-3">
              {/* Apple Logo with interactive menu */}
              <div className="relative">
                <button
                  onClick={() => {
                    setIsAppleMenuOpen((prev) => !prev);
                    setIsControlCenterOpen(false);
                  }}
                  className="px-1.5 py-0.5 rounded hover:bg-white/15 transition-colors cursor-pointer flex items-center justify-center"
                  aria-label="Apple Menu"
                >
                  <AppleLogo className="size-3.5 fill-current" />
                </button>

                {/* macOS Apple Dropdown Menu */}
                <AnimatePresence>
                  {isAppleMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 4, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.95 }}
                      transition={{ duration: 0.12 }}
                      className="absolute left-0 top-7 w-48 rounded-xl bg-[#1d1f26]/92 backdrop-blur-md border border-white/20 shadow-[0_16px_36px_rgba(0,0,0,0.5)] p-1 z-50 text-[11px] text-zinc-200"
                    >
                      <button className="w-full text-left px-3 py-1 rounded-md hover:bg-blue-600 hover:text-white transition-colors cursor-pointer">
                        About This Mac
                      </button>
                      <div className="h-[1px] bg-white/10 my-1" />
                      <button className="w-full text-left px-3 py-1 rounded-md hover:bg-blue-600 hover:text-white transition-colors cursor-pointer">
                        System Settings...
                      </button>
                      <button className="w-full text-left px-3 py-1 rounded-md hover:bg-blue-600 hover:text-white transition-colors cursor-pointer flex items-center justify-between">
                        <span>App Store...</span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-blue-500/30 text-blue-300">1</span>
                      </button>
                      <div className="h-[1px] bg-white/10 my-1" />
                      <button
                        onClick={() => {
                          setIsBoxVisible((prev) => !prev);
                          setIsAppleMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-1 rounded-md hover:bg-blue-600 hover:text-white transition-colors cursor-pointer flex items-center justify-between"
                      >
                        <span>{isBoxVisible ? 'Hide Vesper' : 'Show Vesper'}</span>
                        <span className="text-zinc-400 font-mono text-[10px]">⌘H</span>
                      </button>
                      <div className="h-[1px] bg-white/10 my-1" />
                      <button className="w-full text-left px-3 py-1 rounded-md hover:bg-blue-600 hover:text-white transition-colors cursor-pointer">
                        Lock Screen
                      </button>
                      <button className="w-full text-left px-3 py-1 rounded-md hover:bg-blue-600 hover:text-white transition-colors cursor-pointer">
                        Restart...
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bold App Name */}
              <span className="font-semibold text-white tracking-tight cursor-default">Vesper</span>

              {/* macOS Menus (condensed on small screens) */}
              <div className="hidden md:flex items-center gap-2.5 text-white/80 text-[11px]">
                <span className="hover:text-white cursor-pointer px-1 rounded hover:bg-white/10 transition-colors">File</span>
                <span className="hover:text-white cursor-pointer px-1 rounded hover:bg-white/10 transition-colors">Edit</span>
                <span className="hover:text-white cursor-pointer px-1 rounded hover:bg-white/10 transition-colors">View</span>
                <span className="hover:text-white cursor-pointer px-1 rounded hover:bg-white/10 transition-colors">Model</span>
                <span className="hover:text-white cursor-pointer px-1 rounded hover:bg-white/10 transition-colors">Kernel</span>
                <span className="hover:text-white cursor-pointer px-1 rounded hover:bg-white/10 transition-colors">Window</span>
                <span className="hover:text-white cursor-pointer px-1 rounded hover:bg-white/10 transition-colors">Help</span>
              </div>
            </div>

            {/* Center: MacBook Camera Notch & Dynamic Island */}
            <div className="relative flex items-center justify-center">
              <motion.div
                onClick={() => setIsNotchExpanded((prev) => !prev)}
                className={`group cursor-pointer rounded-b-xl bg-black border-x border-b border-white/15 shadow-md flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-0.5 transition-all ${
                  isNotchExpanded ? 'bg-black/95 px-3 sm:px-4 py-1.5' : 'hover:bg-zinc-900'
                }`}
              >
                {/* Camera Lens with Specular Highlight */}
                <div className="relative size-2 rounded-full bg-zinc-900 ring-1 ring-zinc-700/80 flex items-center justify-center">
                  <span className="size-1 rounded-full bg-blue-950" />
                </div>

                {/* Camera Privacy Indicator LED */}
                <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_5px_rgba(52,211,153,0.9)] animate-pulse" />

                {/* Vesper Status Pill inside Notch */}
                <div className="flex items-center gap-1.5 text-[10px] text-zinc-300 font-mono">
                  <VesperLogo className="size-3 fill-blue-400" />
                  <span className="hidden min-[480px]:inline font-sans text-white/90">
                    {isBoxVisible ? 'Command HUD Live' : 'Focus Mode'}
                  </span>
                </div>
              </motion.div>

              {/* Dynamic Island Expanded Action Card */}
              <AnimatePresence>
                {isNotchExpanded && (
                  <motion.div
                    initial={{ opacity: 0, y: -4, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.92 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                    className="absolute top-8 z-50 w-72 sm:w-80 max-w-[calc(100vw-32px)] rounded-2xl bg-black/92 backdrop-blur-md border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.7)] p-3 text-white left-1/2 -translate-x-1/2"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-white/10">
                      <div className="flex items-center gap-2">
                        <div className="size-2 rounded-full bg-emerald-400 animate-ping" />
                        <span className="font-semibold text-xs text-emerald-300">GPU Compositor 60 FPS</span>
                      </div>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                        Spring Physics
                      </span>
                    </div>

                    <div className="mt-2.5 space-y-2 text-[11px] text-zinc-300">
                      <div className="flex items-center justify-between">
                        <span>State Persistence</span>
                        <span className="text-emerald-400 font-medium">Local-First Sync</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Active Buffer</span>
                        <span className="text-blue-300 font-mono">lru_cache.py</span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setIsBoxVisible((prev) => !prev);
                        setIsNotchExpanded(false);
                      }}
                      className="mt-3 w-full py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-blue-500/30 cursor-pointer"
                    >
                      {isBoxVisible ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                      <span>{isBoxVisible ? 'Hide Command Palette (Esc)' : 'Show Command Palette (Esc)'}</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Status Tray */}
            <div className="flex items-center gap-1.5 sm:gap-3 text-white/90 text-[10px] sm:text-[11px]">
              {/* GPU Compositor Tag */}
              <div className="hidden sm:flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/10 border border-white/15 text-emerald-400 font-mono text-[10px]">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                <span>60 FPS</span>
              </div>

              {/* Wi-Fi */}
              <Wifi className="size-3 text-white/80 hidden sm:block" />

              {/* Battery with 100% */}
              <div className="flex items-center gap-1">
                <Battery className="size-3.5 text-white/80" />
                <span className="text-[10px] hidden sm:inline">100%</span>
              </div>

              {/* Spotlight Search Icon */}
              <button
                onClick={() => setIsBoxVisible((prev) => !prev)}
                className="hover:text-white p-0.5 rounded hover:bg-white/10 transition-colors cursor-pointer"
                title="Toggle Spotlight / Vesper HUD"
              >
                <Search className="size-3" />
              </button>

              {/* Control Center Toggle */}
              <div className="relative">
                <button
                  onClick={() => {
                    setIsControlCenterOpen((prev) => !prev);
                    setIsAppleMenuOpen(false);
                  }}
                  className="hover:text-white p-0.5 rounded hover:bg-white/10 transition-colors cursor-pointer"
                  title="Control Center"
                >
                  <Sliders className="size-3" />
                </button>

                {/* macOS Control Center Panel */}
                <AnimatePresence>
                  {isControlCenterOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 4, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.95 }}
                      transition={{ duration: 0.12 }}
                      className="absolute right-0 top-7 w-64 rounded-2xl bg-[#1d1f26]/92 backdrop-blur-md border border-white/20 shadow-[0_20px_45px_rgba(0,0,0,0.6)] p-3 z-50 text-white"
                    >
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div className="p-2 rounded-xl bg-white/10 border border-white/10 flex items-center gap-2">
                          <div className="size-6 rounded-full bg-blue-500 flex items-center justify-center text-white">
                            <Wifi className="size-3" />
                          </div>
                          <div>
                            <div className="font-semibold text-white">Wi-Fi</div>
                            <div className="text-[9px] text-zinc-400">Retina-5G</div>
                          </div>
                        </div>

                        <div className="p-2 rounded-xl bg-white/10 border border-white/10 flex items-center gap-2">
                          <div className="size-6 rounded-full bg-blue-500 flex items-center justify-center text-white">
                            <Bluetooth className="size-3" />
                          </div>
                          <div>
                            <div className="font-semibold text-white">Bluetooth</div>
                            <div className="text-[9px] text-zinc-400">AirPods Pro</div>
                          </div>
                        </div>
                      </div>

                      {/* Display & Sound sliders */}
                      <div className="mt-2 p-2 rounded-xl bg-white/10 border border-white/10 space-y-2">
                        <div className="flex items-center justify-between text-[10px] text-zinc-300">
                          <span className="flex items-center gap-1.5"><Sun className="size-3 text-amber-300" /> Display</span>
                          <span>100%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-white/20 overflow-hidden">
                          <div className="w-full h-full bg-white rounded-full" />
                        </div>
                      </div>

                      <div className="mt-2 p-2 rounded-xl bg-white/10 border border-white/10 space-y-2">
                        <div className="flex items-center justify-between text-[10px] text-zinc-300">
                          <span className="flex items-center gap-1.5"><Volume2 className="size-3 text-blue-300" /> Sound</span>
                          <span>75%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-white/20 overflow-hidden">
                          <div className="w-3/4 h-full bg-white rounded-full" />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Siri Glow Orb */}
              <div
                onClick={() => setIsBoxVisible((prev) => !prev)}
                className="size-3.5 rounded-full bg-gradient-to-tr from-rose-500 via-purple-500 to-cyan-400 shadow-[0_0_8px_rgba(168,85,247,0.7)] cursor-pointer"
                title="Vesper Assistant"
              />

              {/* Real-time macOS Clock */}
              <span className="font-medium text-white/95">{currentTime}</span>
            </div>
          </header>

          {/* ========================================================= */}
          {/* 2. AUTHENTIC macOS CODE EDITOR WINDOW (VS CODE / XCODE) */}
          {/* ========================================================= */}
          <div className="relative flex-1 flex items-center justify-center p-2 sm:p-4 my-1">
            <motion.div
              animate={{
                scale: isWindowMaximized ? 1 : 0.985,
                y: isWindowMaximized ? 0 : 2,
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="w-full h-full max-h-[460px] rounded-xl sm:rounded-2xl bg-[#17181e]/98 border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.15)] flex flex-col overflow-hidden text-left"
            >
              {/* macOS Window Chrome / Title Bar */}
              <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 bg-[#131419]/90 select-none">
                {/* Traffic Lights with Interactive Hover Glyphs */}
                <div
                  className="flex items-center gap-2 group cursor-pointer"
                  onMouseEnter={() => setIsHoveringTraffic(true)}
                  onMouseLeave={() => setIsHoveringTraffic(false)}
                >
                  {/* Red (Close / Hide) */}
                  <button
                    onClick={() => setIsBoxVisible(false)}
                    className="size-3 rounded-full bg-[#FF5F56] border border-[#E0443E] flex items-center justify-center text-[#4C0000] transition-transform active:scale-90"
                    title="Close Vesper (Esc)"
                    aria-label="Close"
                  >
                    {isHoveringTraffic && <span className="text-[8px] font-bold leading-none">✕</span>}
                  </button>

                  {/* Yellow (Minimize) */}
                  <button
                    onClick={() => setIsBoxVisible((prev) => !prev)}
                    className="size-3 rounded-full bg-[#FFBD2E] border border-[#DEA123] flex items-center justify-center text-[#5C4000] transition-transform active:scale-90"
                    title="Minimize"
                    aria-label="Minimize"
                  >
                    {isHoveringTraffic && <span className="text-[9px] font-bold leading-none -mt-0.5">–</span>}
                  </button>

                  {/* Green (Maximize / Fullscreen) */}
                  <button
                    onClick={() => setIsWindowMaximized((prev) => !prev)}
                    className="size-3 rounded-full bg-[#27C93F] border border-[#1AAB29] flex items-center justify-center text-[#0B4F13] transition-transform active:scale-90"
                    title="Toggle Fullscreen"
                    aria-label="Maximize"
                  >
                    {isHoveringTraffic && <span className="text-[7px] font-bold leading-none">⤢</span>}
                  </button>
                </div>

                {/* macOS Tab Bar */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setActiveTab('solution')}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-mono transition-all cursor-pointer ${
                      activeTab === 'solution'
                        ? 'bg-[#1e2029] text-blue-300 border border-white/15 shadow-xs'
                        : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <FileCode className="size-3 text-cyan-400" />
                    <span>lru_cache.py</span>
                    <span className="text-[9px] text-zinc-500 hover:text-white ml-1">✕</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('tests')}
                    className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono transition-all cursor-pointer ${
                      activeTab === 'tests'
                        ? 'bg-[#1e2029] text-blue-300 border border-white/15 shadow-xs'
                        : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'
                    }`}
                  >
                    <Terminal className="size-3 text-emerald-400" />
                    <span>test_lru.py</span>
                  </button>
                </div>

                {/* Right Session Tag */}
                <div className="text-[10px] text-zinc-400 font-sans hidden sm:flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  <span>Local Workspace · Python 3.12</span>
                </div>
              </div>

              {/* Breadcrumb Path Bar */}
              <div className="px-3 py-1 border-b border-white/5 bg-[#14151a]/60 flex items-center gap-1 text-[10px] text-zinc-500 font-mono overflow-x-auto vesper-scrollbar">
                <span>vesper-workspace</span>
                <ChevronRight className="size-3 text-zinc-600 shrink-0" />
                <span>packages</span>
                <ChevronRight className="size-3 text-zinc-600 shrink-0" />
                <span className="text-zinc-300">cache-engine</span>
                <ChevronRight className="size-3 text-zinc-600 shrink-0" />
                <span className="text-blue-400">{activeTab === 'solution' ? 'lru_cache.py' : 'test_lru.py'}</span>
                <ChevronRight className="size-3 text-zinc-600 shrink-0" />
                <span className="text-amber-300">LRUCache</span>
              </div>

              {/* Code Gutter & Editor Lines */}
              <div className="flex-1 p-2.5 sm:p-4 overflow-y-auto overflow-x-auto vesper-scrollbar font-mono text-[11px] sm:text-xs leading-relaxed text-zinc-300 select-text">
                {activeTab === 'solution' ? (
                  <div className="space-y-1">
                    <div>
                      <span className="text-zinc-600 inline-block w-6 select-none">01</span>{' '}
                      <span className="text-purple-400">class</span> <span className="text-amber-300">Node</span>:
                    </div>
                    <div>
                      <span className="text-zinc-600 inline-block w-6 select-none">02</span>{' '}
                      &nbsp;&nbsp;<span className="text-purple-400">def</span>{' '}
                      <span className="text-blue-400">__init__</span>(self, key:{' '}
                      <span className="text-emerald-300">int</span>, val: <span className="text-emerald-300">int</span>):
                    </div>
                    <div>
                      <span className="text-zinc-600 inline-block w-6 select-none">03</span>{' '}
                      &nbsp;&nbsp;&nbsp;&nbsp;self.key, self.val = key, val
                    </div>
                    <div>
                      <span className="text-zinc-600 inline-block w-6 select-none">04</span>{' '}
                      &nbsp;&nbsp;&nbsp;&nbsp;self.prev, self.next ={' '}
                      <span className="text-rose-400">None</span>, <span className="text-rose-400">None</span>
                    </div>
                    <div className="h-2" />
                    <div>
                      <span className="text-zinc-600 inline-block w-6 select-none">05</span>{' '}
                      <span className="text-purple-400">class</span> <span className="text-amber-300">LRUCache</span>:
                    </div>
                    <div>
                      <span className="text-zinc-600 inline-block w-6 select-none">06</span>{' '}
                      &nbsp;&nbsp;<span className="text-purple-400">def</span>{' '}
                      <span className="text-blue-400">__init__</span>(self, capacity:{' '}
                      <span className="text-emerald-300">int</span>):
                    </div>
                    <div>
                      <span className="text-zinc-600 inline-block w-6 select-none">07</span>{' '}
                      &nbsp;&nbsp;&nbsp;&nbsp;self.cap = capacity
                    </div>
                    {/* Active Line with glowing cursor */}
                    <div className="bg-blue-500/15 -mx-3 sm:-mx-4 px-3 sm:px-4 py-0.5 rounded border-l-2 border-blue-400">
                      <span className="text-blue-400 font-bold inline-block w-6 select-none">08</span>{' '}
                      &nbsp;&nbsp;&nbsp;&nbsp;self.cache = &#123;&#125;{' '}
                      <span className="text-zinc-500"># key -&gt; Node (strict O(1) hash table lookup)</span>
                      <span className="inline-block w-1.5 h-3.5 bg-blue-400 ml-1 animate-pulse align-middle" />
                    </div>
                    <div>
                      <span className="text-zinc-600 inline-block w-6 select-none">09</span>{' '}
                      &nbsp;&nbsp;&nbsp;&nbsp;self.head, self.tail = Node(0, 0), Node(0, 0)
                    </div>
                    <div>
                      <span className="text-zinc-600 inline-block w-6 select-none">10</span>{' '}
                      &nbsp;&nbsp;&nbsp;&nbsp;self.head.next, self.tail.prev = self.tail, self.head
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div>
                      <span className="text-zinc-600 inline-block w-6 select-none">01</span>{' '}
                      <span className="text-purple-400">import</span> <span className="text-yellow-300">pytest</span>
                    </div>
                    <div>
                      <span className="text-zinc-600 inline-block w-6 select-none">02</span>{' '}
                      <span className="text-purple-400">def</span> <span className="text-blue-400">test_lru_eviction</span>():
                    </div>
                    <div>
                      <span className="text-zinc-600 inline-block w-6 select-none">03</span>{' '}
                      &nbsp;&nbsp;cache = LRUCache(2)
                    </div>
                    <div>
                      <span className="text-zinc-600 inline-block w-6 select-none">04</span>{' '}
                      &nbsp;&nbsp;cache.put(1, 1); cache.put(2, 2)
                    </div>
                    <div>
                      <span className="text-zinc-600 inline-block w-6 select-none">05</span>{' '}
                      &nbsp;&nbsp;<span className="text-purple-400">assert</span> cache.get(1) == 1
                    </div>
                    <div>
                      <span className="text-zinc-600 inline-block w-6 select-none">06</span>{' '}
                      &nbsp;&nbsp;cache.put(3, 3) <span className="text-zinc-500"># evicts key 2</span>
                    </div>
                    <div>
                      <span className="text-zinc-600 inline-block w-6 select-none">07</span>{' '}
                      &nbsp;&nbsp;<span className="text-purple-400">assert</span> cache.get(2) == -1
                    </div>
                  </div>
                )}
              </div>
            </motion.div>

            {/* ========================================================= */}
            {/* 3. VESPER FLOATING COMMAND PALETTE HUD */}
            {/* ========================================================= */}
            <AnimatePresence>
              {isBoxVisible && (
                <motion.div
                  key="vesper-spotlight-hud"
                  initial={{ opacity: 0, y: -18, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{
                    opacity: 0,
                    y: -16,
                    scale: 0.95,
                    transition: { duration: 0.16, ease: [0.16, 1, 0.3, 1] },
                  }}
                  transition={{ type: 'spring', stiffness: 420, damping: 30, mass: 0.8 }}
                  className="absolute inset-x-1.5 sm:inset-x-8 top-3 sm:top-8 mx-auto max-w-xl rounded-2xl bg-[#161720]/92 backdrop-blur-md border border-white/20 shadow-[0_30px_70px_rgba(0,0,0,0.7),0_0_0_1px_rgba(255,255,255,0.12),inset_0_1px_0_rgba(255,255,255,0.25)] p-2.5 sm:p-4 text-white z-30"
                >
                  {/* Window Header with HUD Traffic Lights & Status */}
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10 text-[10px] text-zinc-400 font-sans">
                    {/* Left HUD Traffic Lights */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setIsBoxVisible(false)}
                        className="size-2.5 rounded-full bg-[#FF5F56] hover:opacity-80 transition-opacity cursor-pointer flex items-center justify-center text-[7px] text-[#4C0000]"
                        title="Hide Vesper (Esc)"
                        aria-label="Hide Vesper"
                      />
                      <button
                        onClick={() => setIsBoxVisible(false)}
                        className="size-2.5 rounded-full bg-[#FFBD2E] hover:opacity-80 transition-opacity cursor-pointer"
                        title="Minimize"
                        aria-label="Minimize"
                      />
                      <button
                        onClick={() => setIsWindowMaximized((prev) => !prev)}
                        className="size-2.5 rounded-full bg-[#27C93F] hover:opacity-80 transition-opacity cursor-pointer"
                        title="Expand"
                        aria-label="Expand"
                      />
                      <span className="ml-1 text-white font-medium flex items-center gap-1">
                        <VesperLogo className="size-3 text-blue-400 fill-current" />
                        <span className="hidden min-[420px]:inline">Vesper Command Palette</span>
                        <span className="min-[420px]:hidden">Vesper</span>
                        <span className="text-zinc-500 font-normal">v2.4</span>
                      </span>
                    </div>

                    {/* Right Dismiss Badge */}
                    <button
                      onClick={() => setIsBoxVisible(false)}
                      className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                    >
                      <EyeOff className="size-3 text-zinc-400" />
                      <span>Hide</span>
                      <kbd className="text-[9px] px-1 rounded bg-black/40 text-zinc-400 font-mono">Esc</kbd>
                    </button>
                  </div>

                  {/* Command Prompt Pill */}
                  <div className="flex justify-end mb-2.5">
                    <motion.div
                      initial={{ scale: 0.94, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="inline-flex items-center gap-1.5 text-[11px] font-sans bg-gradient-to-r from-[#007AFF] to-[#005bb5] text-white px-3 py-1 rounded-2xl rounded-br-xs shadow-md font-medium border border-blue-300/30"
                    >
                      <Zap className="size-3 text-amber-200 fill-amber-200" />
                      <span>Inspect LRU Cache Complexity & State</span>
                    </motion.div>
                  </div>

                  {/* Isolated Real-time Streaming Command Output */}
                  <StreamingText fullText={activeText} />

                  {/* macOS Segmented Filter Pills */}
                  <div className="flex items-center gap-1.5 py-2.5 text-[10px] overflow-x-auto vesper-scrollbar">
                    {SCENARIO_CHIPS.map((chip) => {
                      const isActive = activeScenario === chip.id;
                      return (
                        <button
                          key={chip.id}
                          onClick={() => {
                            setCustomOutput(null);
                            setActiveScenario(chip.id);
                          }}
                          className={`relative flex items-center gap-1 px-2.5 py-1 rounded-full whitespace-nowrap transition-colors cursor-pointer ${
                            isActive ? 'text-white font-medium' : 'text-zinc-400 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          {isActive && (
                            <motion.div
                              layoutId="activeFilterPill"
                              className="absolute inset-0 rounded-full bg-white/20 border border-white/25 shadow-xs"
                              transition={{ type: 'spring', stiffness: 480, damping: 32 }}
                            />
                          )}
                          <span className="relative z-10 flex items-center gap-1">
                            {getChipIcon(chip.icon)}
                            <span>{chip.label}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Spotlight / Raycast Style Command Input */}
                  <form
                    onSubmit={handleCustomSubmit}
                    className="relative rounded-xl border border-white/15 bg-black/60 p-1.5 flex items-center gap-2"
                  >
                    <Search className="size-3.5 text-blue-400 ml-1.5 shrink-0" />
                    <input
                      id="hud-input"
                      type="text"
                      value={customInput}
                      onChange={(e) => setCustomInput(e.target.value)}
                      placeholder="Type a workspace command or press ⌘↵..."
                      className="w-full bg-transparent px-1 text-[11px] font-sans text-white placeholder-zinc-500 outline-none"
                    />
                    <div className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-[10px] text-blue-300 shrink-0 font-mono">
                      <Zap className="size-2.5" />
                      <span>Local-First</span>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.92 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 28 }}
                      id="hud-submit"
                      type="submit"
                      aria-label="Send Query"
                      title="Send query"
                      className="size-6 rounded-full bg-blue-600 hover:bg-blue-500 active:bg-blue-700 flex items-center justify-center text-white shrink-0 transition-colors cursor-pointer shadow-md shadow-blue-500/30"
                    >
                      <ArrowUp className="size-3.5 stroke-[2.5]" />
                    </motion.button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Focus Mode Pill when HUD is hidden */}
            <AnimatePresence>
              {!isBoxVisible && (
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 440, damping: 28 }}
                  className="absolute inset-x-4 top-14 mx-auto max-w-sm z-20"
                >
                  <div className="rounded-xl bg-[#14151b]/92 backdrop-blur-md border border-emerald-500/30 p-3 text-white shadow-2xl flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-left">
                      <span className="size-2 rounded-full bg-emerald-400 animate-ping" />
                      <div>
                        <div className="text-[11px] font-semibold text-emerald-300 flex items-center gap-1.5">
                          <span>Focus Mode Active</span>
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                            60 FPS
                          </span>
                        </div>
                        <p className="text-[10px] text-zinc-400">Command palette tucked away — press ⌘H or Esc anytime</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setIsBoxVisible(true)}
                      className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-semibold flex items-center gap-1 shrink-0 transition-[background-color,transform] duration-150 cursor-pointer shadow-md shadow-blue-500/30 active:scale-95"
                    >
                      <Sparkles className="size-3 text-amber-300" />
                      <span>Show (⌘H)</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ========================================================= */}
          {/* 4. macOS RETINA DOCK AT BOTTOM */}
          {/* ========================================================= */}
          <div className="relative pb-2 z-30">
            <MacDock
              isBoxVisible={isBoxVisible}
              onToggleVesper={handleToggleVesper}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
