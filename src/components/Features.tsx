import React, { useState, useEffect, useRef, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, Sparkles, Check, ChevronDown, Wand2, MessageSquare, RefreshCw, Zap, EyeOff } from 'lucide-react';
import { VesperLogo, WaveSoundIcon } from './BrandIcons';

const BAR_COUNT = 36;
const BAR_INDICES = Array.from({ length: BAR_COUNT }, (_, i) => i);

// Pure 60/120fps rAF GPU-composited Wave Visualizer (scaleY + opacity on refs, zero React re-renders, pauses offscreen)
const AudioWaveVisualizer: React.FC = memo(() => {
  const containerRef = useRef<HTMLDivElement>(null);
  const barRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let isVisible = true;
    let phase = 0;
    let lastTime = 0;

    const renderFrame = (time: number) => {
      if (!isVisible) return;
      const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0.016;
      lastTime = time;
      phase += dt * 3.1;

      for (let idx = 0; idx < BAR_COUNT; idx++) {
        const el = barRefs.current[idx];
        if (!el) continue;
        const wave =
          Math.sin(phase + idx * 0.32) * 0.35 +
          Math.cos(phase * 0.7 + idx * 0.15) * 0.2 +
          0.5;
        const scale = Math.max(0.14, Math.min(1, wave * 0.96));
        const opacity = 0.35 + wave * 0.65;
        el.style.transform = `scaleY(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    if (prefersReduced) {
      for (let idx = 0; idx < BAR_COUNT; idx++) {
        const el = barRefs.current[idx];
        if (!el) continue;
        const wave = Math.sin(idx * 0.32) * 0.35 + Math.cos(idx * 0.15) * 0.2 + 0.5;
        el.style.transform = `scaleY(${Math.max(0.2, Math.min(0.92, wave)).toFixed(2)})`;
        el.style.opacity = '0.75';
      }
      return;
    }

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isVisible = entry.isIntersecting;
              if (isVisible && !rafId) {
                lastTime = 0;
                rafId = requestAnimationFrame(renderFrame);
              } else if (!isVisible && rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
              }
            },
            { threshold: 0.05 }
          )
        : null;

    observer?.observe(container);
    rafId = requestAnimationFrame(renderFrame);

    return () => {
      observer?.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      id="audio-bars-row"
      className="flex items-center justify-center gap-1 sm:gap-1.5 mt-6 sm:mt-8 px-2 sm:px-4 h-12 max-w-full overflow-hidden"
    >
      {BAR_INDICES.map((i) => (
        <div
          key={i}
          ref={(el) => {
            barRefs.current[i] = el;
          }}
          className={`w-1 sm:w-1.5 h-full rounded-full bg-white/90 origin-center will-change-transform ${
            i >= 22 ? 'hidden min-[480px]:block' : ''
          }`}
          style={{ transform: 'scaleY(0.25)', opacity: 0.6 }}
        />
      ))}
    </div>
  );
});

AudioWaveVisualizer.displayName = 'AudioWaveVisualizer';

// Isolated session counter so 1-second ticks never re-render parent Features cards
const SessionCounter: React.FC = memo(() => {
  const [seconds, setSeconds] = useState(5);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const m = String(Math.floor(seconds / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');

  return (
    <div className="font-sans text-5xl sm:text-6xl font-semibold tracking-tight text-white/95 tabular-nums">
      <span id="recording-counter">
        {m}:{s}
      </span>
    </div>
  );
});

SessionCounter.displayName = 'SessionCounter';

export const Features: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'optimal' | 'refactor' | 'edge' | 'state'>('optimal');
  const [isHudOpen, setIsHudOpen] = useState(true);
  const [customQuery, setCustomQuery] = useState('');
  const [customResponse, setCustomResponse] = useState<string | null>(null);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuery.trim()) return;
    setCustomResponse(`Command Output for "${customQuery}": Indexed locally with O(1) lookup and synced to workspace state.`);
    setCustomQuery('');
  };

  return (
    <section id="features" className="py-24 max-w-6xl mx-auto px-4 sm:px-6 bg-white overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="mb-12 text-left"
      >
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200">
          <Zap className="size-3 text-blue-600" />
          Keyboard-First Workflow
        </span>
        <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#19191D] mt-2">
          Built for low-latency developer flow
        </h2>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Card 1: Fluid spring physics & live telemetry visualizer (Blue Card) */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          whileHover={{ y: -5 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="blue-listen-card p-5 sm:p-8 md:p-9 text-white flex flex-col justify-between min-h-[440px] sm:min-h-[460px] relative overflow-hidden shadow-2xl hover:shadow-blue-500/30 cursor-pointer"
        >
          {/* Subtle light highlight (pre-feathered radial gradient, zero blur filter) */}
          <div
            className="absolute -top-24 -right-24 w-72 h-72 pointer-events-none"
            style={{ background: 'radial-gradient(closest-side, rgba(255,255,255,0.16), transparent 100%)' }}
          />

          <div>
            <h3 className="text-xl sm:text-2xl font-semibold tracking-tight leading-snug">
              Vesper{' '}
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-xs sm:text-sm font-sans align-middle font-normal shadow-sm">
                <WaveSoundIcon />
                <span>responds</span>
              </span>{' '}
              to every keystroke instantly
            </h3>
            <p className="mt-3 text-sm sm:text-base text-white/90 max-w-md leading-relaxed font-sans">
              A fluid command surface with spring-damped transitions, isolated signal visualizers, and
              zero-jank updates on the GPU compositor.
            </p>
          </div>

          {/* Center: Session uptime & isolated telemetry bars */}
          <div className="my-auto py-8 text-center">
            <SessionCounter />
            <div className="flex items-center justify-center gap-2 mt-2 text-sm text-white/90 font-medium">
              <span className="size-2 rounded-full bg-emerald-300 animate-ping"></span>
              <span>Spring Physics & Frame Telemetry</span>
            </div>

            {/* Dynamic Visualizer Bars Row (rAF GPU scaleY, paused offscreen) */}
            <AudioWaveVisualizer />
          </div>

          {/* Bottom Telemetry Bar */}
          <div className="h-14 w-full rounded-2xl bg-black/20 backdrop-blur-sm border border-white/10 flex items-center justify-between px-3 sm:px-4 text-[11px] sm:text-xs font-sans text-white/80">
            <span className="flex items-center gap-1.5">
              <Cpu className="size-3.5 text-indigo-300" />
              <span>GPU Composited Pipeline</span>
            </span>
            <span className="text-emerald-300 font-semibold font-mono flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              60 FPS · 16.6ms budget
            </span>
          </div>
        </motion.div>

        {/* Card 2: Interactive Command Palette HUD (Gray Bento Card) */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          whileHover={{ y: -5 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="gray-assist-card p-5 sm:p-8 md:p-9 text-[#19191D] flex flex-col justify-between min-h-[440px] sm:min-h-[460px] relative overflow-hidden shadow-xl hover:shadow-2xl cursor-pointer"
        >
          <div>
            <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#19191D] leading-snug">
              Summon context with{' '}
              <span className="whitespace-nowrap">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/70 backdrop-blur-xl border border-black/10 text-xs sm:text-sm font-sans align-middle text-[#19191D] font-normal">
                  <Sparkles className="size-3.5 text-blue-500" />
                  <span>instant</span>
                </span>
              </span>
              <br className="hidden sm:inline" /> command palettes
            </h3>
            <p className="mt-3 text-sm sm:text-base text-gray-500 max-w-md leading-relaxed font-sans">
              Press Cmd/Ctrl + Enter to inspect complexity notes, refactor patterns, and local-first state
              snippets without leaving your keyboard.
            </p>
          </div>

          {/* Floating Capsule Controller (Clickable to toggle HUD!) */}
          <div className="flex justify-center my-4">
            <button
              onClick={() => setIsHudOpen((prev) => !prev)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full capsule-pill text-white text-xs shadow-lg border border-white/20 hover:border-white/40 transition-all cursor-pointer group active:scale-95"
              title={isHudOpen ? "Click to collapse HUD" : "Click to expand HUD"}
            >
              <div className="size-5 rounded-full bg-white/20 flex items-center justify-center text-white">
                <VesperLogo className="size-3.5 shrink-0 fill-current" />
              </div>
              <span className="flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-white/10 group-hover:bg-white/20 transition-colors">
                <ChevronDown className={`size-3.5 text-gray-300 transition-transform ${isHudOpen ? '' : 'rotate-180'}`} />
                <span>Command HUD</span>
              </span>
              <span className="size-5 rounded-full bg-white/10 flex items-center justify-center">
                <span className={`size-2 rounded-xs transition-colors ${isHudOpen ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-400'}`}></span>
              </span>
            </button>
          </div>

          {/* Translucent Dark Overlay Widget with dynamic tab switching */}
          <AnimatePresence mode="wait">
            {isHudOpen ? (
              <motion.div
                key="hud-open"
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="vesper-dark-hud p-3 sm:p-4 text-white shadow-2xl rounded-2xl"
              >
                {/* Header with status badge & time complexity */}
                <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
                  <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono">
                    <Check className="size-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate max-w-[210px] sm:max-w-none">
                      {activeTab === 'optimal' && 'Unit Tests Passed (18/18)'}
                      {activeTab === 'refactor' && 'Typed Helper Extraction'}
                      {activeTab === 'edge' && 'Boundary Case Guardrails'}
                      {activeTab === 'state' && 'Local-First State Hydration'}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white text-[9px] sm:text-[10px] font-semibold flex items-center gap-1 shrink-0">
                    <Zap className="size-2.5" />
                    {activeTab === 'optimal' && 'O(1) Time'}
                    {activeTab === 'refactor' && 'Refactor'}
                    {activeTab === 'edge' && '4 Cases'}
                    {activeTab === 'state' && 'Local'}
                  </span>
                </div>

                {/* Dynamic Content Pane based on activeTab */}
                <div className="text-xs text-gray-200 leading-relaxed font-mono bg-black/40 p-2.5 rounded-lg border border-white/10 min-h-[90px] overflow-hidden">
                  {customResponse ? (
                    <div className="text-blue-200 font-sans text-[11px] leading-snug">
                      <span className="text-amber-300 font-mono text-[10px] block mb-1">⚡ Command Result:</span>
                      {customResponse}
                    </div>
                  ) : activeTab === 'optimal' ? (
                    <p>
                      <span className="text-purple-300">def</span> <span className="text-blue-300">get</span>(self, key):
                      <br />
                      &nbsp;&nbsp;<span className="text-purple-300">if</span> key{' '}
                      <span className="text-purple-300">in</span> self.cache:
                      <br />
                      &nbsp;&nbsp;&nbsp;&nbsp;self._remove(self.cache[key])
                      <br />
                      &nbsp;&nbsp;&nbsp;&nbsp;self._add(self.cache[key])
                      <br />
                      &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-purple-300">return</span> self.cache[key].val
                    </p>
                  ) : activeTab === 'refactor' ? (
                    <p className="font-sans text-[11px] text-zinc-200">
                      Extract sentinel head and tail nodes into a typed DoublyLinkedList helper so pointer splicing stays isolated, null-safe, and easy to unit test.
                    </p>
                  ) : activeTab === 'edge' ? (
                    <div className="font-sans text-[10px] text-zinc-300 space-y-1">
                      <div>• <span className="text-emerald-300">Capacity = 1:</span> Evict oldest entry immediately on next insert.</div>
                      <div>• <span className="text-emerald-300">Key Update:</span> Overwrite value & bump node recency without size increment.</div>
                      <div>• <span className="text-emerald-300">Sentinel Safety:</span> Protect dummy head & tail from deletion.</div>
                    </div>
                  ) : (
                    <div className="font-sans text-[10px] text-zinc-300 space-y-1">
                      <div>• <span className="text-cyan-300">Synchronous Hydration:</span> Restore tabs & HUD state from localStorage on mount.</div>
                      <div>• <span className="text-cyan-300">Optimistic Motion:</span> Spring transitions run on GPU layers without waiting on network.</div>
                      <div>• <span className="text-cyan-300">Zero Clutter:</span> Keyboard toggles cleanly persist focus preferences.</div>
                    </div>
                  )}
                </div>

                {/* Interactive scenario filter pills */}
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pt-3 pb-2 text-[10px] text-gray-400">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveTab('optimal');
                      setCustomResponse(null);
                    }}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                      activeTab === 'optimal' && !customResponse
                        ? 'bg-blue-600/40 text-blue-200 border border-blue-400/40 font-semibold'
                        : 'bg-white/10 hover:bg-white/20 text-gray-300'
                    }`}
                  >
                    <Sparkles className="size-3.5 text-blue-400" />
                    <span>O(1) Time</span>
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveTab('refactor');
                      setCustomResponse(null);
                    }}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                      activeTab === 'refactor' && !customResponse
                        ? 'bg-blue-600/40 text-blue-200 border border-blue-400/40 font-semibold'
                        : 'bg-white/10 hover:bg-white/20 text-gray-300'
                    }`}
                  >
                    <Wand2 className="size-3.5 text-amber-300" />
                    <span>Refactor</span>
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveTab('edge');
                      setCustomResponse(null);
                    }}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                      activeTab === 'edge' && !customResponse
                        ? 'bg-blue-600/40 text-blue-200 border border-blue-400/40 font-semibold'
                        : 'bg-white/10 hover:bg-white/20 text-gray-300'
                    }`}
                  >
                    <MessageSquare className="size-3.5 text-emerald-400" />
                    <span>Test Cases</span>
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveTab('state');
                      setCustomResponse(null);
                    }}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                      activeTab === 'state' && !customResponse
                        ? 'bg-blue-600/40 text-blue-200 border border-blue-400/40 font-semibold'
                        : 'bg-white/10 hover:bg-white/20 text-gray-300'
                    }`}
                  >
                    <RefreshCw className="size-3.5 text-cyan-400" />
                    <span>Local-First</span>
                  </motion.button>
                </div>

                {/* Functional Search Query Form */}
                <form
                  onSubmit={handleSearchSubmit}
                  className="rounded-xl border border-white/15 bg-black/40 p-1.5 flex items-center justify-between text-[11px] text-white/60 gap-2"
                >
                  <input
                    type="text"
                    value={customQuery}
                    onChange={(e) => setCustomQuery(e.target.value)}
                    placeholder="Run a workspace command or press ⌘↵..."
                    className="w-full bg-transparent px-1.5 text-[11px] text-white placeholder-zinc-500 outline-none font-sans"
                  />
                  <motion.button
                    whileHover={{ scale: 1.12 }}
                    whileTap={{ scale: 0.9 }}
                    type="submit"
                    aria-label="Submit Query"
                    className="size-6 rounded-full bg-blue-600 hover:bg-blue-500 active:bg-blue-700 flex items-center justify-center text-white text-[10px] shrink-0 cursor-pointer shadow-md shadow-blue-500/40 transition-colors"
                  >
                    ▶
                  </motion.button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="hud-closed"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="p-4 rounded-2xl bg-black/30 border border-white/10 text-center text-zinc-400 text-xs"
              >
                <div className="flex items-center justify-center gap-2 text-zinc-300">
                  <EyeOff className="size-4 text-zinc-400" />
                  <span>Command HUD Minimized</span>
                </div>
                <button
                  onClick={() => setIsHudOpen(true)}
                  className="mt-2 text-[11px] text-blue-400 hover:text-blue-300 font-medium underline cursor-pointer"
                >
                  Click to re-open HUD
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
};
