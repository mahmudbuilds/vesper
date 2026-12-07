import React, { useState, useEffect, useRef, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Gauge,
  GitBranch,
  CheckCircle2,
  HardDrive,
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
  Command,
} from 'lucide-react';
import { VesperLogo, AppleLogo } from './BrandIcons';
import { SCENARIOS, SCENARIO_CHIPS, ScenarioIconName } from '../data/content';
import { MacDock } from './MacDock';

// Isolated streaming output so typing never re-renders the editor, menu bar, or dock
const StreamingOutput: React.FC<{ text: string }> = memo(({ text }) => {
  const [displayedText, setDisplayedText] = useState<string>(text);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDisplayedText(text);
      return;
    }

    let rafId = 0;
    let startTime: number | null = null;
    const charsPerMs = 0.085; // ~85 chars/sec — snappy, readable, deterministic
    setDisplayedText('');

    const step = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const count = Math.min(text.length, Math.floor((timestamp - startTime) * charsPerMs) + 1);
      setDisplayedText(text.slice(0, count));
      if (count < text.length) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [text]);

  return (
    <div className="p-2.5 sm:p-3 bg-black/40 rounded-xl border border-white/10 min-h-[64px] max-h-28 overflow-y-auto vesper-scrollbar text-[11px] sm:text-xs text-zinc-100 font-sans leading-relaxed">
      <span>{displayedText}</span>
    </div>
  );
});

StreamingOutput.displayName = 'StreamingOutput';

const getChipIcon = (iconName: ScenarioIconName) => {
  switch (iconName) {
    case 'gauge':
      return <Gauge className="size-3.5 shrink-0 text-blue-400" />;
    case 'gitBranch':
      return <GitBranch className="size-3.5 shrink-0 text-amber-300" />;
    case 'checkCircle':
      return <CheckCircle2 className="size-3.5 shrink-0 text-emerald-400" />;
    case 'hardDrive':
      return <HardDrive className="size-3.5 shrink-0 text-cyan-400" />;
  }
};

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

  const menuBarRef = useRef<HTMLElement>(null);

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

  // Close open menu bar popovers when clicking outside
  useEffect(() => {
    if (!isAppleMenuOpen && !isControlCenterOpen && !isNotchExpanded) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuBarRef.current && !menuBarRef.current.contains(e.target as Node)) {
        setIsAppleMenuOpen(false);
        setIsControlCenterOpen(false);
        setIsNotchExpanded(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isAppleMenuOpen, isControlCenterOpen, isNotchExpanded]);

  // Keyboard shortcut: Esc or Cmd+H / Ctrl+H to toggle command palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        setIsBoxVisible((prev) => !prev);
      } else if (e.key === 'Escape') {
        const activeTag = document.activeElement?.tagName;
        if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') {
          (document.activeElement as HTMLElement).blur();
          return;
        }
        setIsAppleMenuOpen(false);
        setIsControlCenterOpen(false);
        setIsNotchExpanded(false);
        setIsBoxVisible((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleCustomSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = customInput.trim();
    if (!query) return;
    setActiveScenario('custom');
    setCustomOutput(
      `Command "${query}": Dispatched locally and persisted to workspace state without leaving the keyboard.`
    );
    setCustomInput('');
  };

  const activeText = customOutput ?? SCENARIOS[activeScenario] ?? SCENARIOS.optimal;

  return (
    <div className="relative mt-8 sm:mt-12 max-w-5xl mx-auto px-2 sm:px-4 py-2">
      {/* Outer Display Frame */}
      <div
        id="tilt-card"
        className="relative rounded-[20px] sm:rounded-[26px] shadow-[0_24px_60px_rgba(12,24,52,0.42)] p-1.5 sm:p-2 bg-gradient-to-b from-[#2e303a] via-[#1c1e26] to-[#121319] border border-white/20 overflow-hidden"
      >
        {/* Inner Screen Bezel (pure CSS multi-stop radial gradient wallpaper, zero blur overdraw) */}
        <div
          className="relative w-full rounded-[15px] sm:rounded-[20px] overflow-hidden border border-black/70 flex flex-col justify-between min-h-[520px] sm:min-h-[580px] select-none"
          style={{
            background:
              'radial-gradient(65% 55% at 88% 8%, rgba(59, 130, 246, 0.22) 0%, rgba(59, 130, 246, 0) 70%), radial-gradient(60% 50% at 12% 92%, rgba(79, 70, 229, 0.18) 0%, rgba(79, 70, 229, 0) 70%), linear-gradient(35deg, #080b16 0%, #0d1631 52%, #162552 100%)',
          }}
        >
          {/* 1. TOP MENU BAR & NOTCH */}
          <header
            ref={menuBarRef}
            className="relative z-40 w-full flex items-center justify-between px-2.5 sm:px-4 py-1.5 bg-black/50 backdrop-blur-md border-b border-white/10 text-white text-[11px] font-sans"
          >
            {/* Left Menus */}
            <div className="flex items-center gap-1 sm:gap-3">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsAppleMenuOpen((prev) => !prev);
                    setIsControlCenterOpen(false);
                    setIsNotchExpanded(false);
                  }}
                  className="px-1.5 py-0.5 rounded hover:bg-white/15 transition-colors cursor-pointer flex items-center justify-center"
                  aria-label="System Menu"
                >
                  <AppleLogo className="size-3.5 fill-current" />
                </button>

                <AnimatePresence>
                  {isAppleMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 4, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.97 }}
                      transition={{ duration: 0.12, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute left-0 top-7 w-48 rounded-xl bg-[#1a1c24]/95 backdrop-blur-md border border-white/15 shadow-[0_14px_32px_rgba(0,0,0,0.45)] p-1 z-50 text-[11px] text-zinc-200"
                    >
                      <button
                        type="button"
                        onClick={() => setIsAppleMenuOpen(false)}
                        className="w-full text-left px-3 py-1 rounded-md hover:bg-blue-600 hover:text-white transition-colors cursor-pointer"
                      >
                        About Vesper
                      </button>
                      <div className="h-[1px] bg-white/10 my-1" />
                      <button
                        type="button"
                        onClick={() => {
                          setIsBoxVisible((prev) => !prev);
                          setIsAppleMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-1 rounded-md hover:bg-blue-600 hover:text-white transition-colors cursor-pointer flex items-center justify-between"
                      >
                        <span>{isBoxVisible ? 'Hide Command Palette' : 'Show Command Palette'}</span>
                        <span className="text-zinc-400 font-mono text-[10px]">⌘H</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab((prev) => (prev === 'solution' ? 'tests' : 'solution'));
                          setIsAppleMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-1 rounded-md hover:bg-blue-600 hover:text-white transition-colors cursor-pointer"
                      >
                        Switch Active Buffer
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsWindowMaximized((prev) => !prev);
                          setIsAppleMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-1 rounded-md hover:bg-blue-600 hover:text-white transition-colors cursor-pointer"
                      >
                        {isWindowMaximized ? 'Restore Window Size' : 'Expand Editor Window'}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <span className="font-semibold text-white tracking-tight cursor-default">Vesper</span>

              <div className="hidden md:flex items-center gap-2.5 text-white/75 text-[11px]">
                <span className="hover:text-white cursor-default px-1">File</span>
                <span className="hover:text-white cursor-default px-1">Edit</span>
                <span className="hover:text-white cursor-default px-1">View</span>
                <span className="hover:text-white cursor-default px-1">Window</span>
                <span className="hover:text-white cursor-default px-1">Help</span>
              </div>
            </div>

            {/* Center: Camera Notch */}
            <div className="relative flex items-center justify-center">
              <button
                type="button"
                onClick={() => {
                  setIsNotchExpanded((prev) => !prev);
                  setIsAppleMenuOpen(false);
                  setIsControlCenterOpen(false);
                }}
                className={`cursor-pointer rounded-b-xl bg-black border-x border-b border-white/15 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-0.5 transition-colors ${
                  isNotchExpanded ? 'bg-zinc-950' : 'hover:bg-zinc-900'
                }`}
                aria-expanded={isNotchExpanded}
              >
                <div className="size-2 rounded-full bg-zinc-900 ring-1 ring-zinc-700/80 flex items-center justify-center">
                  <span className="size-1 rounded-full bg-blue-950" />
                </div>
                <span className={`size-1.5 rounded-full ${isBoxVisible ? 'bg-blue-400' : 'bg-emerald-400'}`} />
                <div className="flex items-center gap-1.5 text-[10px] text-zinc-300">
                  <VesperLogo className="size-3 fill-blue-400" />
                  <span className="hidden min-[480px]:inline font-sans text-white/90">
                    {isBoxVisible ? 'Palette Open' : 'Focus Mode'}
                  </span>
                </div>
              </button>

              <AnimatePresence>
                {isNotchExpanded && (
                  <motion.div
                    initial={{ opacity: 0, y: -4, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.96 }}
                    transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute top-8 z-50 w-72 max-w-[calc(100vw-32px)] rounded-2xl bg-[#121319]/95 backdrop-blur-md border border-white/15 shadow-[0_18px_40px_rgba(0,0,0,0.6)] p-3 text-white left-1/2 -translate-x-1/2"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-white/10">
                      <span className="font-semibold text-xs text-white">Workspace Session</span>
                      <span className="text-[10px] text-zinc-400 font-mono">Local Storage</span>
                    </div>

                    <div className="mt-2.5 space-y-2 text-[11px] text-zinc-300">
                      <div className="flex items-center justify-between">
                        <span>Active Buffer</span>
                        <span className="text-blue-300 font-mono">
                          {activeTab === 'solution' ? 'lru_cache.py' : 'test_lru.py'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Command HUD</span>
                        <span className="text-zinc-200">{isBoxVisible ? 'Visible' : 'Hidden'}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsBoxVisible((prev) => !prev);
                        setIsNotchExpanded(false);
                      }}
                      className="mt-3 w-full py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {isBoxVisible ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                      <span>{isBoxVisible ? 'Hide Command Palette (Esc)' : 'Show Command Palette (Esc)'}</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Status Tray */}
            <div className="flex items-center gap-2 sm:gap-3 text-white/90 text-[10px] sm:text-[11px]">
              <Wifi className="size-3 text-white/80 hidden sm:block" />

              <div className="flex items-center gap-1">
                <Battery className="size-3.5 text-white/80" />
                <span className="text-[10px] hidden sm:inline tabular-nums">100%</span>
              </div>

              <button
                type="button"
                onClick={() => setIsBoxVisible((prev) => !prev)}
                className="hover:text-white p-0.5 rounded hover:bg-white/10 transition-colors cursor-pointer"
                title="Toggle Command Palette (⌘H)"
                aria-label="Toggle Command Palette"
              >
                <Search className="size-3" />
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsControlCenterOpen((prev) => !prev);
                    setIsAppleMenuOpen(false);
                    setIsNotchExpanded(false);
                  }}
                  className="hover:text-white p-0.5 rounded hover:bg-white/10 transition-colors cursor-pointer"
                  title="Control Center"
                  aria-label="Control Center"
                >
                  <Sliders className="size-3" />
                </button>

                <AnimatePresence>
                  {isControlCenterOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 4, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.97 }}
                      transition={{ duration: 0.12, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute right-0 top-7 w-64 rounded-2xl bg-[#1a1c24]/95 backdrop-blur-md border border-white/15 shadow-[0_18px_40px_rgba(0,0,0,0.55)] p-3 z-50 text-white"
                    >
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div className="p-2 rounded-xl bg-white/10 border border-white/10 flex items-center gap-2">
                          <div className="size-6 rounded-full bg-blue-500 flex items-center justify-center text-white">
                            <Wifi className="size-3" />
                          </div>
                          <div>
                            <div className="font-semibold text-white">Wi-Fi</div>
                            <div className="text-[9px] text-zinc-400">Studio-5G</div>
                          </div>
                        </div>

                        <div className="p-2 rounded-xl bg-white/10 border border-white/10 flex items-center gap-2">
                          <div className="size-6 rounded-full bg-blue-500 flex items-center justify-center text-white">
                            <Bluetooth className="size-3" />
                          </div>
                          <div>
                            <div className="font-semibold text-white">Bluetooth</div>
                            <div className="text-[9px] text-zinc-400">Connected</div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-2 p-2 rounded-xl bg-white/10 border border-white/10 space-y-2">
                        <div className="flex items-center justify-between text-[10px] text-zinc-300">
                          <span className="flex items-center gap-1.5">
                            <Sun className="size-3 text-amber-300" /> Display
                          </span>
                          <span className="tabular-nums">100%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-white/20 overflow-hidden">
                          <div className="w-full h-full bg-white rounded-full" />
                        </div>
                      </div>

                      <div className="mt-2 p-2 rounded-xl bg-white/10 border border-white/10 space-y-2">
                        <div className="flex items-center justify-between text-[10px] text-zinc-300">
                          <span className="flex items-center gap-1.5">
                            <Volume2 className="size-3 text-blue-300" /> Sound
                          </span>
                          <span className="tabular-nums">75%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-white/20 overflow-hidden">
                          <div className="w-3/4 h-full bg-white rounded-full" />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <span className="font-medium text-white/95 tabular-nums">{currentTime}</span>
            </div>
          </header>

          {/* 2. CODE EDITOR WINDOW */}
          <div className="relative flex-1 flex items-start justify-center p-2 sm:p-4 my-1">
            <motion.div
              animate={{
                scale: isWindowMaximized ? 1 : 0.99,
                y: isWindowMaximized ? 0 : 2,
              }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="w-full h-full min-h-[400px] sm:min-h-[430px] max-h-[460px] rounded-xl sm:rounded-2xl bg-[#16171e] border border-white/15 shadow-[0_18px_44px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)] flex flex-col overflow-hidden text-left"
            >
              {/* Window Title Bar */}
              <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 bg-[#121318] select-none">
                <div
                  className="flex items-center gap-2 cursor-pointer"
                  onMouseEnter={() => setIsHoveringTraffic(true)}
                  onMouseLeave={() => setIsHoveringTraffic(false)}
                >
                  <button
                    type="button"
                    onClick={() => setIsBoxVisible(false)}
                    className="size-3 rounded-full bg-[#FF5F56] border border-[#E0443E] flex items-center justify-center text-[#4C0000] transition-transform active:scale-90"
                    title="Hide Command Palette (Esc)"
                    aria-label="Hide Command Palette"
                  >
                    {isHoveringTraffic && <span className="text-[8px] font-bold leading-none">×</span>}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsBoxVisible((prev) => !prev)}
                    className="size-3 rounded-full bg-[#FFBD2E] border border-[#DEA123] flex items-center justify-center text-[#5C4000] transition-transform active:scale-90"
                    title="Toggle Command Palette"
                    aria-label="Toggle Command Palette"
                  >
                    {isHoveringTraffic && <span className="text-[9px] font-bold leading-none -mt-0.5">−</span>}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsWindowMaximized((prev) => !prev)}
                    className="size-3 rounded-full bg-[#27C93F] border border-[#1AAB29] flex items-center justify-center text-[#0B4F13] transition-transform active:scale-90"
                    title="Toggle Window Size"
                    aria-label="Toggle Window Size"
                  >
                    {isHoveringTraffic && <span className="text-[7px] font-bold leading-none">+</span>}
                  </button>
                </div>

                {/* Tab Bar */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('solution')}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-mono transition-colors cursor-pointer ${
                      activeTab === 'solution'
                        ? 'bg-[#1f212b] text-blue-300 border border-white/15'
                        : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <FileCode className="size-3 text-cyan-400" />
                    <span>lru_cache.py</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('tests')}
                    className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono transition-colors cursor-pointer ${
                      activeTab === 'tests'
                        ? 'bg-[#1f212b] text-blue-300 border border-white/15'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
                    }`}
                  >
                    <Terminal className="size-3 text-emerald-400" />
                    <span>test_lru.py</span>
                  </button>
                </div>

                <div className="text-[10px] text-zinc-400 font-sans hidden sm:flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  <span>Python 3.12</span>
                </div>
              </div>

              {/* Breadcrumb Path Bar */}
              <div className="px-3 py-1 border-b border-white/5 bg-[#14151b] flex items-center gap-1 text-[10px] text-zinc-500 font-mono overflow-x-auto vesper-scrollbar">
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

              {/* Code Lines */}
              <div className="flex-1 p-2.5 sm:p-4 overflow-y-auto overflow-x-auto vesper-scrollbar font-mono text-[11px] sm:text-xs leading-relaxed text-zinc-300 select-text tabular-nums">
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
                    <div className="bg-blue-500/15 -mx-3 sm:-mx-4 px-3 sm:px-4 py-0.5 rounded border-l-2 border-blue-400">
                      <span className="text-blue-400 font-bold inline-block w-6 select-none">08</span>{' '}
                      &nbsp;&nbsp;&nbsp;&nbsp;self.cache = &#123;&#125;{' '}
                      <span className="text-zinc-500"># key -&gt; Node (O(1) lookup)</span>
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

            {/* 3. FLOATING COMMAND PALETTE HUD (transform & opacity only, zero animated blur) */}
            <AnimatePresence>
              {isBoxVisible && (
                <motion.div
                  key="vesper-spotlight-hud"
                  initial={{ opacity: 0, y: -12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{
                    opacity: 0,
                    y: -10,
                    scale: 0.97,
                    transition: { duration: 0.14, ease: [0.16, 1, 0.3, 1] },
                  }}
                  transition={{ type: 'spring', stiffness: 460, damping: 34, mass: 0.7 }}
                  className="absolute inset-x-2 sm:inset-x-8 top-14 sm:top-[68px] mx-auto max-w-xl rounded-2xl bg-[#161720]/94 backdrop-blur-md border border-white/15 shadow-[0_24px_54px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.18)] p-2.5 sm:p-4 text-white text-left z-30"
                >
                  {/* HUD Header */}
                  <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-white/10 text-[10px] text-zinc-400 font-sans">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setIsBoxVisible(false)}
                        className="size-2.5 rounded-full bg-[#FF5F56] hover:opacity-80 transition-opacity cursor-pointer"
                        title="Hide Command Palette (Esc)"
                        aria-label="Hide Command Palette"
                      />
                      <button
                        type="button"
                        onClick={() => setIsBoxVisible(false)}
                        className="size-2.5 rounded-full bg-[#FFBD2E] hover:opacity-80 transition-opacity cursor-pointer"
                        title="Minimize"
                        aria-label="Minimize"
                      />
                      <button
                        type="button"
                        onClick={() => setIsWindowMaximized((prev) => !prev)}
                        className="size-2.5 rounded-full bg-[#27C93F] hover:opacity-80 transition-opacity cursor-pointer"
                        title="Expand Editor"
                        aria-label="Expand Editor"
                      />
                      <span className="ml-1 text-white font-medium flex items-center gap-1.5">
                        <VesperLogo className="size-3 text-blue-400 fill-current" />
                        <span className="hidden min-[420px]:inline">Command Palette</span>
                        <span className="min-[420px]:hidden">Vesper</span>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsBoxVisible(false)}
                      className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/15 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                    >
                      <EyeOff className="size-3 text-zinc-400" />
                      <span>Hide</span>
                      <kbd className="text-[9px] px-1 rounded bg-black/40 text-zinc-400 font-mono">Esc</kbd>
                    </button>
                  </div>

                  {/* Active Prompt Label */}
                  <div className="flex justify-end mb-2.5">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-sans bg-[#1D63D8] text-white px-3 py-1 rounded-xl font-medium border border-blue-300/25">
                      <Command className="size-3 text-blue-100" />
                      <span>Inspect LRU Cache Complexity & State</span>
                    </div>
                  </div>

                  {/* Isolated Streaming Output */}
                  <StreamingOutput text={activeText} />

                  {/* Segmented Filter Pills (wrap cleanly on mobile without clipping) */}
                  <div className="flex flex-wrap items-center gap-1.5 py-2.5 text-[10px]">
                    {SCENARIO_CHIPS.map((chip) => {
                      const isActive = activeScenario === chip.id;
                      return (
                        <button
                          type="button"
                          key={chip.id}
                          onClick={() => {
                            setCustomOutput(null);
                            setActiveScenario(chip.id);
                          }}
                          className={`relative flex items-center gap-1.5 px-2.5 py-1 rounded-full whitespace-nowrap transition-colors cursor-pointer ${
                            isActive ? 'text-white font-medium' : 'text-zinc-400 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          {isActive && (
                            <motion.div
                              layoutId="activeFilterPill"
                              className="absolute inset-0 rounded-full bg-white/15 border border-white/20"
                              transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                            />
                          )}
                          <span className="relative z-10 flex items-center gap-1.5">
                            {getChipIcon(chip.icon)}
                            <span>{chip.label}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Command Input */}
                  <form
                    onSubmit={handleCustomSubmit}
                    className="relative rounded-xl border border-white/15 bg-black/55 p-1.5 flex items-center gap-2 focus-within:border-blue-400/50 transition-colors"
                  >
                    <Search className="size-3.5 text-blue-400 ml-1.5 shrink-0" />
                    <input
                      id="hud-input"
                      type="text"
                      value={customInput}
                      onChange={(e) => setCustomInput(e.target.value)}
                      placeholder="Type a workspace command..."
                      className="w-full bg-transparent px-1 text-[11px] font-sans text-white placeholder-zinc-500 outline-none"
                    />
                    <button
                      id="hud-submit"
                      type="submit"
                      aria-label="Run Command"
                      title="Run command"
                      className="size-6 rounded-full bg-blue-600 hover:bg-blue-500 active:scale-95 flex items-center justify-center text-white shrink-0 transition-[background-color,transform] duration-150 cursor-pointer"
                    >
                      <ArrowUp className="size-3.5 stroke-[2.5]" />
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Focus Mode Pill when HUD is hidden */}
            <AnimatePresence>
              {!isBoxVisible && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.97 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-x-4 top-16 sm:top-20 mx-auto max-w-sm z-20"
                >
                  <div className="rounded-xl bg-[#14151b]/95 backdrop-blur-md border border-white/15 p-3 text-white shadow-xl flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-left">
                      <span className="size-2 rounded-full bg-emerald-400 shrink-0" />
                      <div>
                        <div className="text-[11px] font-semibold text-white">Focus Mode</div>
                        <p className="text-[10px] text-zinc-400">Press ⌘H or Esc to reopen the command palette</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsBoxVisible(true)}
                      className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-semibold flex items-center gap-1 shrink-0 transition-colors cursor-pointer active:scale-95"
                    >
                      <Eye className="size-3" />
                      <span>Show</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 4. DOCK */}
          <div className="relative pb-2 z-30">
            <MacDock
              isBoxVisible={isBoxVisible}
              onToggleVesper={() => setIsBoxVisible((prev) => !prev)}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
