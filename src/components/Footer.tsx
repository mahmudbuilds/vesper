import React, { useState, useEffect, useRef, memo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AppleLogo, WindowsLogo, VesperLogo } from './BrandIcons';
import { Sparkles, ArrowRight, Zap, Check, Copy, ArrowUp, Terminal } from 'lucide-react';

// Isolated telemetry pill so its periodic frame-time update never re-renders the entire Footer
const TelemetryPill: React.FC = memo(() => {
  const [latency, setLatency] = useState<number>(12);

  useEffect(() => {
    const interval = setInterval(() => {
      setLatency((prev) => {
        const jitter = Math.floor(Math.random() * 3) - 1;
        const next = prev + jitter;
        return next >= 8 && next <= 15 ? next : 12;
      });
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="inline-flex flex-wrap items-center gap-2 sm:gap-2.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-white/80 text-gray-700 text-[11px] sm:text-xs font-medium border border-gray-200/90 shadow-xs hover:border-emerald-300 transition-colors group cursor-default max-w-full">
      <span className="relative flex size-2 shrink-0">
        <span className="animate-radar-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full size-2 bg-emerald-500"></span>
      </span>

      {/* GPU scaleY telemetry equalizer bars (fixed height, zero layout reflow) */}
      <div className="flex items-end gap-[2.5px] h-3.5 px-1 shrink-0">
        <span className="w-[2.5px] h-full bg-emerald-500 rounded-full animate-bar-1" />
        <span className="w-[2.5px] h-full bg-emerald-500 rounded-full animate-bar-2" />
        <span className="w-[2.5px] h-full bg-emerald-500 rounded-full animate-bar-3" />
      </div>

      <span>GPU-composited motion pipeline active</span>
      <span className="hidden min-[400px]:inline text-gray-400">·</span>
      <span className="font-mono text-emerald-700 font-semibold tabular-nums">{latency}ms frame time</span>
    </div>
  );
});

TelemetryPill.displayName = 'TelemetryPill';

export const Footer: React.FC = () => {
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [synthesisActive, setSynthesisActive] = useState<boolean>(false);
  const [copiedCli, setCopiedCli] = useState<boolean>(false);

  const pressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const synthesisTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Zero-rerender cursor spotlight via CSS custom properties + cached rect + rAF
  const footerRef = useRef<HTMLElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const footerRectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number>(0);

  const triggerSynthesis = useCallback(() => {
    setSynthesisActive(true);
    if (synthesisTimerRef.current) clearTimeout(synthesisTimerRef.current);
    synthesisTimerRef.current = setTimeout(() => {
      setSynthesisActive(false);
    }, 2600);
  }, []);

  // Physical keyboard listener for ⌘ (Meta/Ctrl) and Enter
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Meta' || e.key === 'Control') {
        setPressedKey('cmd');
      } else if (e.key === 'Enter') {
        setPressedKey('return');
        triggerSynthesis();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Meta' || e.key === 'Control' || e.key === 'Enter') {
        if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
        pressTimerRef.current = setTimeout(() => setPressedKey(null), 220);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
      if (synthesisTimerRef.current) clearTimeout(synthesisTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [triggerSynthesis]);

  const handleCopyCli = () => {
    navigator.clipboard.writeText('git clone https://github.com/mahmudbuilds/vesper.git');
    setCopiedCli(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedCli(false), 2400);
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handleMouseEnter = useCallback(() => {
    if (footerRef.current) {
      footerRectRef.current = footerRef.current.getBoundingClientRect();
    }
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = '0.75';
    }
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const spotlight = spotlightRef.current;
    if (!spotlight) return;
    if (!footerRectRef.current && footerRef.current) {
      footerRectRef.current = footerRef.current.getBoundingClientRect();
    }
    const rect = footerRectRef.current;
    if (!rect) return;

    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      spotlight.style.setProperty('--fx', `${(clientX - rect.left).toFixed(0)}px`);
      spotlight.style.setProperty('--fy', `${(clientY - rect.top).toFixed(0)}px`);
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    footerRectRef.current = null;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = '0';
    }
  }, []);

  return (
    <>
      {/* PRE-FOOTER CTA SECTION */}
      <section
        id="download"
        className="py-24 bg-gradient-to-b from-[#F5F8FD] via-[#EAEEF6] to-[#DDE2EE] relative overflow-hidden px-6 sm:px-12 border-t border-gray-100"
      >
        {/* Subtle Background Glow Orbs (pre-feathered radial gradients, zero blur-3xl overdraw) */}
        <div
          className="absolute top-1/2 left-1/4 -mt-56 w-[440px] h-[440px] pointer-events-none animate-float-orb"
          style={{
            background: 'radial-gradient(closest-side, rgba(147, 197, 253, 0.34), rgba(147, 197, 253, 0.08) 58%, transparent 100%)',
          }}
        />
        <div
          className="absolute top-1/3 right-1/4 -mt-48 w-[380px] h-[380px] pointer-events-none animate-pulse-glow"
          style={{
            background: 'radial-gradient(closest-side, rgba(199, 210, 254, 0.32), rgba(199, 210, 254, 0.08) 58%, transparent 100%)',
          }}
        />

        {/* Floating Sparkle Micro-Particles */}
        <div className="absolute top-12 left-1/3 pointer-events-none animate-float-sparkle hidden md:block">
          <Sparkles className="size-4 text-blue-400/60" />
        </div>
        <div className="absolute bottom-16 right-1/3 pointer-events-none animate-float-sparkle hidden md:block" style={{ animationDelay: '2s' }}>
          <Sparkles className="size-3.5 text-indigo-400/50" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-12 relative z-10"
        >
          {/* Left text & CTA buttons */}
          <div className="max-w-xl text-left">
            <motion.span
              whileHover={{ scale: 1.03 }}
              transition={{ type: 'spring', stiffness: 450, damping: 28 }}
              className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100/70 border border-blue-200/80 shadow-xs cursor-default"
            >
              <Sparkles className="size-3 text-blue-600 animate-spin" style={{ animationDuration: '4s' }} />
              Keyboard-First Experience
            </motion.span>
            <h2 className="text-3xl sm:text-[38px] font-semibold text-gray-900 leading-[1.15] tracking-tight mt-2">
              A workspace UI crafted for speed and tactile precision.
            </h2>
            <p className="mt-1.5 text-3xl sm:text-[38px] font-semibold leading-[1.15] tracking-tight gradient-text-subtle">
              Try the interactive shortcuts right in your browser.
            </p>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-col min-[460px]:flex-row flex-wrap items-stretch min-[460px]:items-center gap-3.5 w-full">
              <motion.a
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                href="https://github.com/mahmudbuilds/vesper"
                target="_blank"
                rel="noopener noreferrer"
                className="vesper-black-btn text-white text-xs font-semibold px-5 py-3 rounded-xl inline-flex items-center justify-center gap-2.5 shadow-xl cursor-pointer group relative overflow-hidden w-full min-[460px]:w-auto"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                <AppleLogo className="size-4 shrink-0 fill-current group-hover:rotate-6 transition-transform duration-300" />
                <span>View Source on GitHub</span>
              </motion.a>
              <motion.a
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                href="#hero-section"
                className="bg-white hover:bg-gray-50 text-gray-800 text-xs font-semibold px-5 py-3 rounded-xl inline-flex items-center justify-center gap-2.5 shadow-md border border-gray-200 hover:border-blue-200 hover:shadow-lg transition-[background-color,border-color,box-shadow] cursor-pointer group relative overflow-hidden w-full min-[460px]:w-auto"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-50/50 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                <WindowsLogo className="size-4 shrink-0 fill-current group-hover:rotate-6 transition-transform duration-300" />
                <span>Jump to Live Workspace</span>
              </motion.a>
            </div>

            {/* Quick CLI snippet pill */}
            <div className="mt-4 flex items-center gap-2">
              <button
                onClick={handleCopyCli}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/70 hover:bg-white border border-gray-200/80 hover:border-blue-300 text-[11px] font-mono text-gray-600 hover:text-gray-900 transition-colors shadow-2xs group cursor-pointer"
                title="Click to copy git clone command"
              >
                <Terminal className="size-3 text-blue-600 shrink-0" />
                <span className="text-gray-500">$</span>
                <span className="truncate max-w-[210px] sm:max-w-none">git clone https://github.com/mahmudbuilds/vesper.git</span>
                <span className="ml-1 pl-1.5 border-l border-gray-200 text-gray-400 group-hover:text-blue-600 transition-colors">
                  {copiedCli ? (
                    <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                      <Check className="size-3 text-emerald-600" /> Copied!
                    </span>
                  ) : (
                    <Copy className="size-3" />
                  )}
                </span>
              </button>
            </div>
          </div>

          {/* Right: Interactive 3D Keycaps (CSS float on outer wrapper, Framer Motion spring on inner — zero transform conflict!) */}
          <div className="relative w-full max-w-sm h-60 sm:h-64 flex items-center justify-center">
            {/* Floating Shortcut Pill with Live Pulse */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="absolute -top-4 z-30 px-2.5 sm:px-3.5 py-1 rounded-full bg-white/95 border border-blue-200 text-blue-700 text-[10px] sm:text-[11px] font-mono font-semibold shadow-md flex items-center gap-1.5 sm:gap-2 cursor-pointer hover:border-blue-400 hover:shadow-lg transition-[border-color,box-shadow] max-w-[calc(100vw-48px)]"
              onClick={() => {
                setPressedKey('return');
                triggerSynthesis();
                if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
                pressTimerRef.current = setTimeout(() => setPressedKey(null), 260);
              }}
            >
              <Zap className="size-3.5 text-blue-600 animate-pulse shrink-0" />
              <span className="truncate">⌘ + ↵ to dispatch command</span>
              <span className="size-1.5 rounded-full bg-blue-500 animate-ping shrink-0" />
            </motion.div>

            {/* Interactive Feedback Toast on Keypress/Click */}
            <AnimatePresence>
              {synthesisActive && (
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.94 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute -bottom-5 z-40 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[11px] font-medium shadow-xl flex items-center gap-2 border border-blue-400/40 pointer-events-none"
                >
                  <Sparkles className="size-3.5 text-yellow-300 animate-spin" style={{ animationDuration: '2s' }} />
                  <span>Command dispatched (&lt; 16ms frame)</span>
                  <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Command Keycap: outer float layer + inner spring press layer */}
            <div className="animate-float-1 absolute left-2 min-[400px]:left-4 size-28 min-[400px]:size-32 sm:size-36">
              <motion.div
                animate={{
                  y: pressedKey === 'cmd' ? 8 : 0,
                  scale: pressedKey === 'cmd' ? 0.93 : 1,
                }}
                whileHover={{ scale: 1.07, rotate: -2, y: -4 }}
                whileTap={{ scale: 0.92, y: 8 }}
                transition={{ type: 'spring', stiffness: 480, damping: 26 }}
                onClick={() => {
                  setPressedKey('cmd');
                  triggerSynthesis();
                  if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
                  pressTimerRef.current = setTimeout(() => setPressedKey(null), 300);
                }}
                className="w-full h-full cursor-pointer select-none"
                title="Click or press Command / Ctrl"
              >
                <div className="relative w-full h-full rounded-[28px] bg-gradient-to-b from-[#FFFFFF] via-[#F3F5FA] to-[#DCE2EE] border border-white/90 shadow-[0_18px_36px_rgba(25,35,65,0.22),0_6px_0_#C2CADC,inset_0_2px_2px_rgba(255,255,255,0.95)] flex flex-col justify-between p-4 sm:p-5">
                  {pressedKey === 'cmd' && (
                    <div className="absolute inset-0 rounded-[28px] bg-blue-500/15 pointer-events-none" />
                  )}
                  <span className="text-right text-2xl sm:text-3xl font-medium text-[#2B3345] leading-none">⌘</span>
                  <span className="text-left text-[11px] sm:text-xs font-mono font-semibold text-[#5E687E] tracking-tight">
                    command
                  </span>
                </div>
              </motion.div>
            </div>

            {/* Return Keycap: outer float layer + inner spring press layer */}
            <div className="animate-float-2 absolute right-2 min-[400px]:right-6 -top-2 size-32 min-[400px]:size-36 sm:size-40">
              <motion.div
                animate={{
                  y: pressedKey === 'return' ? 8 : 0,
                  scale: pressedKey === 'return' ? 0.93 : 1,
                }}
                whileHover={{ scale: 1.07, rotate: 4, y: -4 }}
                whileTap={{ scale: 0.92, y: 8 }}
                transition={{ type: 'spring', stiffness: 480, damping: 26 }}
                onClick={() => {
                  setPressedKey('return');
                  triggerSynthesis();
                  if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
                  pressTimerRef.current = setTimeout(() => setPressedKey(null), 300);
                }}
                className="w-full h-full cursor-pointer select-none"
                title="Click or press Enter"
              >
                <div className="relative w-full h-full rounded-[30px] bg-gradient-to-b from-[#3B86F2] via-[#256CE0] to-[#1750B8] border border-blue-300/60 shadow-[0_20px_40px_rgba(29,78,216,0.38),0_7px_0_#123E91,inset_0_2px_2px_rgba(255,255,255,0.45)] flex flex-col justify-between p-4 sm:p-5 text-white">
                  {pressedKey === 'return' && (
                    <div className="absolute inset-0 rounded-[30px] bg-white/20 pointer-events-none" />
                  )}
                  <span className="text-right text-2xl sm:text-3xl font-medium text-white leading-none">↵</span>
                  <span className="text-left text-[11px] sm:text-xs font-mono font-semibold text-blue-100 tracking-tight">
                    return
                  </span>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* MAIN FOOTER */}
      <footer
        ref={footerRef}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="bg-[#DDE2EE] text-[#19191D] pt-16 pb-12 font-sans relative overflow-hidden border-t border-[#BBC5DD]"
      >
        {/* Luminous Animated Beam on Top Border */}
        <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#BBC5DD] to-transparent overflow-hidden pointer-events-none z-20">
          <div className="w-48 h-full bg-gradient-to-r from-transparent via-blue-500 to-transparent animate-beam-travel" />
        </div>

        {/* Ambient Interactive Cursor Proximity Light (CSS var driven via rAF, zero React re-renders) */}
        <div
          ref={spotlightRef}
          className="pointer-events-none absolute inset-0 transition-opacity duration-300 z-0 opacity-0"
          style={{
            background:
              'radial-gradient(550px circle at var(--fx, -1000px) var(--fy, -1000px), rgba(37, 99, 235, 0.09), transparent 75%)',
          }}
        />

        {/* Subtle Tech Dot Matrix Grid Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:24px_24px] opacity-20 pointer-events-none z-0" />

        <div className="max-w-6xl mx-auto px-6 relative z-10">
          {/* Top Row: Brand & Author + 4 Columns */}
          <div className="flex flex-col lg:flex-row lg:justify-between gap-12 pb-12">
            {/* Logo & Author Section */}
            <div>
              <motion.a
                whileHover={{ scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                href="#"
                className="flex items-center gap-2.5 group w-fit"
              >
                <div className="size-7 rounded-xl bg-blue-600 group-hover:bg-blue-700 shadow-md group-hover:shadow-blue-500/25 flex items-center justify-center text-white transition-[background-color,box-shadow]">
                  <VesperLogo className="size-4 shrink-0 fill-current group-hover:scale-110 transition-transform" />
                </div>
                <span className="text-xl font-bold tracking-tight text-[#19191D] group-hover:text-blue-900 transition-colors">
                  Vesper
                </span>
                <span className="text-[10px] uppercase font-mono tracking-wider font-semibold px-2 py-0.5 rounded-full bg-blue-600/10 text-blue-700 border border-blue-600/20 ml-1">
                  v2.4
                </span>
              </motion.a>
              <p className="text-xs text-gray-600 mt-2.5 max-w-xs leading-relaxed">
                Keyboard-first, low-latency workspace UI exploring 60 FPS GPU-composited spring animations and
                local-first state persistence.
              </p>

              {/* Built by Mahmud Card */}
              <motion.div
                whileHover={{ y: -3, scale: 1.01 }}
                transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                className="mt-5 p-4 rounded-2xl bg-white/85 border border-gray-300/80 hover:border-blue-300/90 max-w-xs shadow-sm hover:shadow-lg hover:shadow-blue-500/5 transition-[border-color,box-shadow] duration-200 relative group overflow-hidden"
              >
                {/* Subtle Hover Shimmer Accent (pre-feathered radial gradient) */}
                <div
                  className="absolute -top-4 -right-4 w-28 h-28 pointer-events-none group-hover:scale-150 transition-transform duration-500"
                  style={{ background: 'radial-gradient(closest-side, rgba(96, 165, 250, 0.16), transparent 100%)' }}
                />

                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="size-9 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-600 to-blue-500 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                      M
                    </div>
                    {/* Live radar sonar ping beacon */}
                    <span className="absolute -top-0.5 -right-0.5 size-2.5 bg-emerald-500 rounded-full ring-2 ring-white" />
                    <span className="absolute -top-0.5 -right-0.5 size-2.5 bg-emerald-400 rounded-full animate-radar-ping" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-gray-900 leading-tight">
                        Built by Mahmud
                      </span>
                      <span className="size-1.5 rounded-full bg-emerald-500" title="Active developer" />
                    </div>
                    <div className="text-[11px] text-gray-500 flex items-center gap-1">
                      <span>Full-Stack & UI Engineer</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3.5 flex items-center gap-2">
                  <a
                    href="https://x.com/mahmudbuilds"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0f1419] hover:bg-blue-600 text-white text-[11px] font-medium transition-colors shadow-xs group/btn cursor-pointer"
                  >
                    <svg className="size-3 fill-current group-hover/btn:scale-110 transition-transform" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                    <span>Follow on X</span>
                    <ArrowRight className="size-2.5 opacity-60 group-hover/btn:translate-x-0.5 group-hover/btn:opacity-100 transition-[transform,opacity]" />
                  </a>
                  <a
                    href="https://github.com/mahmudbuilds/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 text-gray-800 text-[11px] font-medium border border-gray-200 transition-colors shadow-xs group/git cursor-pointer"
                    title="View GitHub Repository"
                  >
                    <svg className="size-3.5 fill-current group-hover/git:scale-110 transition-transform" viewBox="0 0 24 24">
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"
                      />
                    </svg>
                    <span>GitHub</span>
                  </a>
                </div>
              </motion.div>
            </div>

            {/* 4 Columns of Navigation */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 sm:gap-12 text-xs">
              {/* Workspace */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3.5 flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-blue-500" />
                  Workspace
                </h4>
                <ul className="space-y-2.5 text-gray-600">
                  <li>
                    <a href="#hero-section" className="hover:text-blue-700 transition-colors inline-flex items-center gap-1 group">
                      <span className="group-hover:translate-x-1 transition-transform">Command HUD</span>
                      <ArrowRight className="size-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-[transform,opacity] text-blue-600" />
                    </a>
                  </li>
                  <li>
                    <a href="#features" className="hover:text-blue-700 transition-colors inline-flex items-center gap-1 group">
                      <span className="group-hover:translate-x-1 transition-transform">Interactions</span>
                      <ArrowRight className="size-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-[transform,opacity] text-blue-600" />
                    </a>
                  </li>
                  <li>
                    <a href="#architecture" className="hover:text-blue-700 transition-colors inline-flex items-center gap-1 group">
                      <span className="group-hover:translate-x-1 transition-transform">Architecture</span>
                      <ArrowRight className="size-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-[transform,opacity] text-blue-600" />
                    </a>
                  </li>
                  <li>
                    <a href="#faq" className="hover:text-blue-700 transition-colors inline-flex items-center gap-1 group">
                      <span className="group-hover:translate-x-1 transition-transform">FAQ</span>
                      <ArrowRight className="size-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-[transform,opacity] text-blue-600" />
                    </a>
                  </li>
                </ul>
              </div>

              {/* Engineering */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3.5 flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-indigo-500" />
                  Engineering
                </h4>
                <ul className="space-y-2.5 text-gray-600">
                  <li>
                    <a href="#architecture" className="hover:text-blue-700 transition-colors inline-flex items-center gap-1.5 group">
                      <span className="group-hover:translate-x-1 transition-transform">60 FPS Motion</span>
                      <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-blue-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full shadow-xs animate-badge-shimmer">
                        GPU
                      </span>
                    </a>
                  </li>
                  <li>
                    <a href="#features" className="hover:text-blue-700 transition-colors inline-flex items-center gap-1 group">
                      <span className="group-hover:translate-x-1 transition-transform">Spring Physics</span>
                      <ArrowRight className="size-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-[transform,opacity] text-blue-600" />
                    </a>
                  </li>
                  <li>
                    <a href="#hero-section" className="hover:text-blue-700 transition-colors inline-flex items-center gap-1 group">
                      <span className="group-hover:translate-x-1 transition-transform">Local-First State</span>
                      <ArrowRight className="size-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-[transform,opacity] text-blue-600" />
                    </a>
                  </li>
                  <li>
                    <a href="#download" className="hover:text-blue-700 transition-colors inline-flex items-center gap-1 group">
                      <span className="group-hover:translate-x-1 transition-transform">Keyboard Nav</span>
                      <ArrowRight className="size-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-[transform,opacity] text-blue-600" />
                    </a>
                  </li>
                </ul>
              </div>

              {/* Stack */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3.5 flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-purple-500" />
                  Tech Stack
                </h4>
                <ul className="space-y-2.5 text-gray-600">
                  <li>
                    <a href="#benchmarks" className="hover:text-blue-700 transition-colors inline-flex items-center gap-1 group">
                      <span className="group-hover:translate-x-1 transition-transform">React 19</span>
                      <ArrowRight className="size-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-[transform,opacity] text-blue-600" />
                    </a>
                  </li>
                  <li>
                    <a href="#benchmarks" className="hover:text-blue-700 transition-colors inline-flex items-center gap-1 group">
                      <span className="group-hover:translate-x-1 transition-transform">TypeScript</span>
                      <ArrowRight className="size-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-[transform,opacity] text-blue-600" />
                    </a>
                  </li>
                  <li>
                    <a href="#benchmarks" className="hover:text-blue-700 transition-colors inline-flex items-center gap-1 group">
                      <span className="group-hover:translate-x-1 transition-transform">Tailwind CSS</span>
                      <ArrowRight className="size-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-[transform,opacity] text-blue-600" />
                    </a>
                  </li>
                  <li>
                    <a href="#benchmarks" className="hover:text-blue-700 transition-colors inline-flex items-center gap-1 group">
                      <span className="group-hover:translate-x-1 transition-transform">Motion</span>
                      <ArrowRight className="size-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-[transform,opacity] text-blue-600" />
                    </a>
                  </li>
                </ul>
              </div>

              {/* Links */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3.5 flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  Connect
                </h4>
                <ul className="space-y-2.5 text-gray-600">
                  <li>
                    <a href="https://github.com/mahmudbuilds/vesper" target="_blank" rel="noopener noreferrer" className="hover:text-blue-700 transition-colors inline-flex items-center gap-1 group">
                      <span className="group-hover:translate-x-1 transition-transform">GitHub Repo</span>
                      <ArrowRight className="size-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-[transform,opacity] text-blue-600" />
                    </a>
                  </li>
                  <li>
                    <a href="https://github.com/mahmudbuilds" target="_blank" rel="noopener noreferrer" className="hover:text-blue-700 transition-colors inline-flex items-center gap-1 group">
                      <span className="group-hover:translate-x-1 transition-transform">All Projects</span>
                      <ArrowRight className="size-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-[transform,opacity] text-blue-600" />
                    </a>
                  </li>
                  <li>
                    <a href="https://x.com/mahmudbuilds" target="_blank" rel="noopener noreferrer" className="hover:text-blue-700 transition-colors inline-flex items-center gap-1 group">
                      <span className="group-hover:translate-x-1 transition-transform">X (@mahmudbuilds)</span>
                      <ArrowRight className="size-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-[transform,opacity] text-blue-600" />
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Middle: Isolated Live Compositor Telemetry & Quick Back to Top */}
          <div className="pt-4 pb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#BBC5DD]/60">
            <TelemetryPill />

            {/* Back to Top Smooth Button */}
            <motion.button
              whileHover={{ y: -2, scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 460, damping: 28 }}
              onClick={scrollToTop}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/70 hover:bg-white border border-gray-200/80 hover:border-blue-300 text-xs text-gray-700 hover:text-blue-700 shadow-2xs transition-[background-color,border-color,color] cursor-pointer group w-fit"
            >
              <span>Back to top</span>
              <div className="size-4 rounded-full bg-gray-100 group-hover:bg-blue-50 flex items-center justify-center transition-colors">
                <ArrowUp className="size-2.5 text-gray-600 group-hover:text-blue-600 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </motion.button>
          </div>

          {/* Bottom: Copyright & Social Icons */}
          <div className="pt-6 border-t border-[#BBC5DD]/70 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-600 gap-4 relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 text-center sm:text-left">
              <p>© 2026 Vesper · Keyboard-first workspace UI exploration.</p>
              <span className="hidden sm:inline text-gray-400">·</span>
              <p>
                Crafted by{' '}
                <a
                  href="https://x.com/mahmudbuilds"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-gray-900 hover:text-blue-700 underline underline-offset-2 transition-colors"
                >
                  Mahmud
                </a>{' '}
                (<a
                  href="https://x.com/mahmudbuilds"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-700 hover:underline"
                >
                  @mahmudbuilds
                </a>)
              </p>
            </div>
            <div className="flex items-center gap-4 text-gray-700">
              <motion.a
                whileHover={{ scale: 1.15, y: -1 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                href="https://x.com/mahmudbuilds"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-blue-600 transition-colors p-1"
                title="Follow Mahmud on X (@mahmudbuilds)"
              >
                <svg className="size-4 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </motion.a>
              <motion.a
                whileHover={{ scale: 1.15, y: -1 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                href="https://github.com/mahmudbuilds/vesper"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-blue-600 transition-colors p-1"
                title="View Vesper on GitHub"
              >
                <svg className="size-4 fill-current" viewBox="0 0 24 24">
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"
                  />
                </svg>
              </motion.a>
            </div>
          </div>
        </div>

        {/* Grand Typographic Watermark (GPU scale + opacity, zero letter-spacing reflow) */}
        <div className="w-full select-none pointer-events-none overflow-hidden pt-8 -mb-4 sm:-mb-6 flex items-center justify-center opacity-70">
          <span className="text-[14vw] font-black tracking-widest leading-none font-sans uppercase bg-gradient-to-b from-blue-900/[0.07] via-blue-900/[0.04] to-transparent bg-clip-text text-transparent animate-watermark-glow">
            VESPER
          </span>
        </div>
      </footer>
    </>
  );
};
