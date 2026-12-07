import React, { useState, useEffect, useRef, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Cpu,
  Check,
  ChevronDown,
  Gauge,
  GitBranch,
  CheckCircle2,
  HardDrive,
  EyeOff,
  ArrowUp,
  Terminal,
} from 'lucide-react';
import { VesperLogo, WaveSoundIcon } from './BrandIcons';

// Precomputed deterministic bar parameters for GPU-only scaleY waveform (zero JS timers)
const WAVE_BARS = Array.from({ length: 28 }, (_, i) => {
  const norm = Math.sin((i / 27) * Math.PI);
  const peak = Number((0.35 + norm * 0.62 * (0.75 + 0.25 * Math.sin(i * 1.4))).toFixed(2));
  const duration = Number((1.15 + ((i * 7) % 5) * 0.14).toFixed(2));
  const delay = Number((-(i * 0.09)).toFixed(2));
  return { peak, duration, delay };
});

// Pure CSS GPU-composited waveform that automatically pauses when scrolled offscreen
const AudioWaveVisualizer: React.FC = memo(() => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      id="audio-bars-row"
      aria-hidden="true"
      className={`flex items-center justify-center gap-1.5 mt-6 sm:mt-8 px-2 sm:px-4 h-12 max-w-full overflow-hidden ${
        isVisible ? '' : 'wave-paused'
      }`}
    >
      {WAVE_BARS.map((bar, i) => (
        <span
          key={i}
          className={`wave-bar w-1 sm:w-1.5 h-full rounded-full bg-white/85 ${
            i >= 20 ? 'hidden min-[480px]:block' : ''
          }`}
          style={
            {
              '--bar-peak': bar.peak,
              '--bar-duration': `${bar.duration}s`,
              '--bar-delay': `${bar.delay}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
});

AudioWaveVisualizer.displayName = 'AudioWaveVisualizer';

// Isolated timer so 1-second ticks never re-render the parent Features section
const SessionTimer: React.FC = memo(() => {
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

SessionTimer.displayName = 'SessionTimer';

export const Features: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'optimal' | 'refactor' | 'edge' | 'state'>('optimal');
  const [isHudOpen, setIsHudOpen] = useState(true);
  const [customQuery, setCustomQuery] = useState('');
  const [customResponse, setCustomResponse] = useState<string | null>(null);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customQuery.trim();
    if (!trimmed) return;
    setCustomResponse(`Indexed "${trimmed}" locally with O(1) lookup and synced to workspace state.`);
    setCustomQuery('');
  };

  return (
    <section id="features" className="py-20 sm:py-24 max-w-6xl mx-auto px-4 sm:px-6 bg-white">
      <div className="mb-10 sm:mb-12 text-left max-w-2xl">
        <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#19191D] text-balance">
          Built for low-latency developer flow
        </h2>
        <p className="mt-3 text-base sm:text-lg text-[#525B70] leading-relaxed">
          Compositor-only motion primitives and an inline command surface that stays out of the way until you summon it.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {/* Card 1: Fluid spring physics & isolated signal visualizer */}
        <div className="blue-listen-card p-5 sm:p-8 md:p-9 text-white flex flex-col justify-between min-h-[430px] sm:min-h-[450px] relative overflow-hidden">
          <div>
            <h3 className="text-xl sm:text-2xl font-semibold tracking-tight leading-snug">
              Vesper{' '}
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-xs sm:text-sm font-sans align-middle font-normal">
                <WaveSoundIcon />
                <span>responds</span>
              </span>{' '}
              to every keystroke immediately
            </h3>
            <p className="mt-3 text-sm sm:text-base text-white/85 max-w-md leading-relaxed font-sans">
              Spring-damped state changes and isolated signal indicators run strictly on transform and opacity layers,
              pausing automatically when offscreen.
            </p>
          </div>

          {/* Center: Isolated session timer & pure-CSS scaleY visualizer */}
          <div className="my-auto py-8 text-center">
            <SessionTimer />
            <div className="flex items-center justify-center gap-2 mt-2 text-sm text-white/85 font-medium">
              <span className="size-1.5 rounded-full bg-emerald-300" />
              <span>Compositor Signal Monitor</span>
            </div>

            <AudioWaveVisualizer />
          </div>

          {/* Bottom Bar */}
          <div className="h-12 w-full rounded-xl bg-black/20 border border-white/10 flex items-center justify-between px-3.5 text-xs font-sans text-white/85">
            <span className="flex items-center gap-2">
              <Cpu className="size-3.5 text-blue-200" />
              <span>Transform & Opacity Only</span>
            </span>
            <span className="text-emerald-200 font-medium font-mono tabular-nums">
              Zero Layout Reflow
            </span>
          </div>
        </div>

        {/* Card 2: Interactive Command Palette HUD */}
        <div className="gray-assist-card p-5 sm:p-8 md:p-9 text-[#19191D] flex flex-col justify-between min-h-[430px] sm:min-h-[450px] relative overflow-hidden">
          <div>
            <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#19191D] leading-snug">
              Summon context with{' '}
              <span className="whitespace-nowrap">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/80 border border-black/10 text-xs sm:text-sm font-sans align-middle text-[#19191D] font-normal">
                  <Terminal className="size-3.5 text-blue-600" />
                  <span>keyboard</span>
                </span>
              </span>
              <br className="hidden sm:inline" /> command palettes
            </h3>
            <p className="mt-3 text-sm sm:text-base text-[#525B70] max-w-md leading-relaxed font-sans">
              Inspect complexity notes, refactor patterns, and boundary test cases from a single dismissible panel.
            </p>
          </div>

          {/* Capsule Toggle */}
          <div className="flex justify-center my-4">
            <button
              type="button"
              onClick={() => setIsHudOpen((prev) => !prev)}
              aria-expanded={isHudOpen}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full capsule-pill text-white text-xs border border-white/15 hover:border-white/30 transition-[border-color,transform] duration-150 cursor-pointer active:scale-95"
              title={isHudOpen ? 'Collapse Command HUD' : 'Expand Command HUD'}
            >
              <div className="size-5 rounded-full bg-white/15 flex items-center justify-center text-white">
                <VesperLogo className="size-3.5 shrink-0 fill-current" />
              </div>
              <span className="flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-white/10">
                <ChevronDown
                  className={`size-3.5 text-zinc-300 transition-transform duration-200 ${
                    isHudOpen ? '' : 'rotate-180'
                  }`}
                />
                <span>Command HUD</span>
              </span>
              <span className="size-5 rounded-full bg-white/10 flex items-center justify-center">
                <span className={`size-2 rounded-full transition-colors ${isHudOpen ? 'bg-emerald-400' : 'bg-zinc-500'}`} />
              </span>
            </button>
          </div>

          {/* Dark Overlay Widget */}
          <AnimatePresence mode="wait">
            {isHudOpen ? (
              <motion.div
                key="hud-open"
                initial={{ opacity: 0, y: 6, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.985 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="vesper-dark-hud p-3 sm:p-4 text-white rounded-2xl"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
                  <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-mono">
                    <Check className="size-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate max-w-[210px] sm:max-w-none">
                      {activeTab === 'optimal' && 'Unit Tests Passed (18/18)'}
                      {activeTab === 'refactor' && 'Typed Helper Extraction'}
                      {activeTab === 'edge' && 'Boundary Case Guardrails'}
                      {activeTab === 'state' && 'Local-First State Hydration'}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-blue-600/90 text-white text-[10px] font-medium font-mono shrink-0">
                    {activeTab === 'optimal' && 'O(1) Time'}
                    {activeTab === 'refactor' && 'Refactor'}
                    {activeTab === 'edge' && '4 Cases'}
                    {activeTab === 'state' && 'Local'}
                  </span>
                </div>

                {/* Tab Content */}
                <div className="text-xs text-zinc-200 leading-relaxed font-mono bg-black/40 p-2.5 rounded-lg border border-white/10 min-h-[90px] overflow-hidden">
                  {customResponse ? (
                    <div className="text-blue-200 font-sans text-[11px] leading-snug">
                      <span className="text-zinc-400 font-mono text-[10px] block mb-1">Command Result</span>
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
                      Extract sentinel head and tail nodes into a typed DoublyLinkedList helper so pointer splicing
                      stays isolated, null-safe, and straightforward to unit test.
                    </p>
                  ) : activeTab === 'edge' ? (
                    <div className="font-sans text-[11px] text-zinc-300 space-y-1">
                      <div>
                        <span className="text-emerald-300 font-medium">Capacity = 1:</span> Evict oldest entry on next insert.
                      </div>
                      <div>
                        <span className="text-emerald-300 font-medium">Key Update:</span> Overwrite value and refresh recency.
                      </div>
                      <div>
                        <span className="text-emerald-300 font-medium">Sentinel Safety:</span> Protect head and tail nodes.
                      </div>
                    </div>
                  ) : (
                    <div className="font-sans text-[11px] text-zinc-300 space-y-1">
                      <div>
                        <span className="text-cyan-300 font-medium">Synchronous Hydration:</span> Restore tabs and HUD visibility on mount.
                      </div>
                      <div>
                        <span className="text-cyan-300 font-medium">Compositor Motion:</span> Animate transforms without waiting on layout.
                      </div>
                      <div>
                        <span className="text-cyan-300 font-medium">Persistent Focus:</span> Keyboard toggles save workspace preferences.
                      </div>
                    </div>
                  )}
                </div>

                {/* Scenario Filter Tabs */}
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pt-3 pb-2 text-[10px]">
                  {(
                    [
                      { id: 'optimal', label: 'O(1) Time', Icon: Gauge, iconColor: 'text-blue-400' },
                      { id: 'refactor', label: 'Refactor', Icon: GitBranch, iconColor: 'text-amber-300' },
                      { id: 'edge', label: 'Test Cases', Icon: CheckCircle2, iconColor: 'text-emerald-400' },
                      { id: 'state', label: 'Local-First', Icon: HardDrive, iconColor: 'text-cyan-400' },
                    ] as const
                  ).map(({ id, label, Icon, iconColor }) => {
                    const selected = activeTab === id && !customResponse;
                    return (
                      <button
                        type="button"
                        key={id}
                        onClick={() => {
                          setActiveTab(id);
                          setCustomResponse(null);
                        }}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors cursor-pointer active:scale-95 ${
                          selected
                            ? 'bg-blue-600/35 text-blue-100 border border-blue-400/40 font-medium'
                            : 'bg-white/10 hover:bg-white/15 text-zinc-300 border border-transparent'
                        }`}
                      >
                        <Icon className={`size-3 ${iconColor}`} />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Command Query Form */}
                <form
                  onSubmit={handleSearchSubmit}
                  className="rounded-xl border border-white/15 bg-black/45 p-1.5 flex items-center justify-between text-[11px] gap-2 focus-within:border-blue-400/50 transition-colors"
                >
                  <input
                    type="text"
                    value={customQuery}
                    onChange={(e) => setCustomQuery(e.target.value)}
                    placeholder="Run a workspace command..."
                    className="w-full bg-transparent px-1.5 text-[11px] text-white placeholder-zinc-500 outline-none font-sans"
                  />
                  <button
                    type="submit"
                    aria-label="Submit Query"
                    className="size-6 rounded-full bg-blue-600 hover:bg-blue-500 active:scale-95 flex items-center justify-center text-white shrink-0 cursor-pointer transition-[background-color,transform] duration-150"
                  >
                    <ArrowUp className="size-3.5 stroke-[2.5]" />
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="hud-closed"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="p-5 rounded-2xl bg-[#19191D]/90 border border-black/10 text-center text-zinc-300 text-xs"
              >
                <div className="flex items-center justify-center gap-2 text-white font-medium">
                  <EyeOff className="size-4 text-zinc-400" />
                  <span>Command HUD Minimized</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsHudOpen(true)}
                  className="mt-2 text-[11px] text-blue-300 hover:text-blue-200 font-medium underline underline-offset-2 cursor-pointer"
                >
                  Re-open Command HUD
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
