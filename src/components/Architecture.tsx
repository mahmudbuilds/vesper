import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import {
  Cpu,
  Layers,
  Command,
  Check,
  MoveHorizontal,
  Terminal,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { VesperLogo } from './BrandIcons';

export const Architecture: React.FC = () => {
  // Split View Slider driven by MotionValue -> clip-path & transform (zero layout reflow & zero React re-renders during drag)
  const sliderPct = useMotionValue(50);
  const [preset, setPreset] = useState<'editor' | 'split' | 'hud'>('split');
  const sliderRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);

  const clipPath = useTransform(sliderPct, (pct) => `inset(0 ${100 - pct}% 0 0)`);
  const handleLeft = useTransform(sliderPct, (pct) => `${pct}%`);

  const updateSliderFromClientX = useCallback(
    (clientX: number) => {
      const container = sliderRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      if (rect.width === 0) return;
      const offsetX = Math.max(0, Math.min(clientX - rect.left, rect.width));
      const pct = (offsetX / rect.width) * 100;
      sliderPct.set(pct);

      const nextPreset = pct <= 12 ? 'editor' : pct >= 88 ? 'hud' : 'split';
      setPreset((prev) => (prev === nextPreset ? prev : nextPreset));
    },
    [sliderPct]
  );

  const selectPreset = (nextPct: number, nextPreset: 'editor' | 'split' | 'hud') => {
    sliderPct.set(nextPct);
    setPreset(nextPreset);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSliderFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    updateSliderFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  // Spatial HUD Controller (GPU translate3d x/y only, scoped keyboard listener)
  const [hudPos, setHudPos] = useState<{ x: number; y: number }>({ x: 24, y: 34 });
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const activeKeyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flashKey = (key: string) => {
    setActiveKey(key);
    if (activeKeyTimerRef.current) clearTimeout(activeKeyTimerRef.current);
    activeKeyTimerRef.current = setTimeout(() => setActiveKey(null), 150);
  };

  useEffect(() => {
    return () => {
      if (activeKeyTimerRef.current) clearTimeout(activeKeyTimerRef.current);
    };
  }, []);

  const moveUp = () => {
    setHudPos((p) => ({ ...p, y: Math.max(24, p.y - 16) }));
    flashKey('up');
  };
  const moveDown = () => {
    setHudPos((p) => ({ ...p, y: Math.min(110, p.y + 16) }));
    flashKey('down');
  };
  const moveLeft = () => {
    setHudPos((p) => ({ ...p, x: Math.max(10, p.x - 20) }));
    flashKey('left');
  };
  const moveRight = () => {
    setHudPos((p) => ({ ...p, x: Math.min(115, p.x + 20) }));
    flashKey('right');
  };

  const handleSpatialKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveUp();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveDown();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      moveLeft();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      moveRight();
    }
  };

  return (
    <section id="architecture" className="py-20 sm:py-24 max-w-6xl mx-auto px-4 sm:px-6 bg-white border-t border-gray-100">
      {/* Heading */}
      <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
        <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#19191D] text-balance">
          Engineered for consistent frame pacing
        </h2>
        <p className="mt-3 text-base sm:text-lg text-[#525B70] font-sans leading-relaxed">
          Compositor-only transforms, pointer-captured split comparisons, and keyboard-driven spatial placement.
        </p>
      </div>

      {/* 3 Architecture Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Rendering & State Guarantees */}
        <div className="flex flex-col">
          <div className="card-styles p-5 flex flex-col justify-between min-h-[340px] relative overflow-hidden">
            <div className="bg-white rounded-xl p-4 border border-black/[0.06] relative">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <span className="text-xs font-semibold text-gray-900">
                  Render Pipeline <span className="text-gray-400 font-normal tabular-nums">(4/4)</span>
                </span>
                <div className="flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                  <Cpu className="size-3 text-emerald-600" />
                  <span>Composited</span>
                </div>
              </div>

              <div className="mt-3 space-y-2.5 text-xs">
                {[
                  { label: 'Transform & Opacity', tag: 'Zero Reflow' },
                  { label: 'Spring Damping Physics', tag: 'Motion' },
                  { label: 'Local Storage Hydration', tag: 'Synchronous' },
                  { label: 'Reduced Motion Support', tag: 'Native CSS' },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between py-1 px-1.5 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="size-4 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <Check className="size-2.5 stroke-[2.5]" />
                      </span>
                      <span className="font-medium text-gray-800 text-xs">{row.label}</span>
                    </div>
                    <span className="text-gray-500 text-[10px] font-mono">{row.tag}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-white/75 border border-black/[0.06] px-3 py-2.5 flex items-center justify-between text-xs text-gray-700 font-sans">
              <span className="flex items-center gap-2 font-medium">
                <span className="size-5 rounded-md bg-blue-600 flex items-center justify-center text-white">
                  <VesperLogo className="size-3 fill-current" />
                </span>
                Vesper Compositor
              </span>
              <Layers className="size-4 text-gray-400" />
            </div>
          </div>

          <p className="mt-4 text-sm text-[#525B70] leading-relaxed font-sans text-left">
            <strong className="text-[#19191D] font-semibold">Hardware-accelerated compositing.</strong> Interactive
            elements animate strictly on transform, opacity, and clip-path layers without triggering main-thread reflows.
          </p>
        </div>

        {/* Card 2: Interactive Layer Comparison Slider (clip-path GPU drag) */}
        <div className="flex flex-col">
          <div className="card-styles p-4 flex flex-col justify-between min-h-[340px] relative overflow-hidden">
            <div
              id="slider-container"
              ref={sliderRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="relative rounded-xl overflow-hidden h-56 bg-[#16171D] border border-black/15 select-none cursor-ew-resize touch-none"
            >
              {/* Base View: Distraction-Free Editor */}
              <div className="absolute inset-0 w-full h-full p-3.5 font-mono text-[10px] text-zinc-300 bg-[#16171D]">
                <div className="mb-2.5 pb-2 border-b border-white/10 flex items-center justify-between gap-2">
                  <span className="font-sans text-[11px] text-zinc-400 truncate">lru_cache.py</span>
                  <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-100 text-[9px] font-sans font-medium shrink-0">
                    Editor Only
                  </span>
                </div>
                <div className="text-purple-400">
                  class <span className="text-yellow-300">LRUCache</span>:
                </div>
                <div className="pl-4">
                  <span className="text-purple-400">def</span>{' '}
                  <span className="text-blue-400">__init__</span>(self, capacity):
                </div>
                <div className="pl-8">self.cap = capacity</div>
                <div className="pl-4">
                  <span className="text-purple-400">def</span>{' '}
                  <span className="text-blue-400">get</span>(self, key):
                </div>
                <div className="pl-8">
                  <span className="text-zinc-500"># Active local buffer</span>
                </div>
              </div>

              {/* Foreground View clipped via GPU clip-path (zero width reflow!) */}
              <motion.div
                id="slider-foreground"
                className="absolute inset-0 bg-[#16171D] pointer-events-none"
                style={{ clipPath }}
              >
                <div className="absolute inset-0 w-full h-full p-3.5 font-mono text-[10px] text-zinc-300">
                  <div className="mb-2.5 pb-2 border-b border-white/10 flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-[9px] font-sans font-medium shrink-0">
                      Command HUD
                    </span>
                    <span className="font-sans text-[10px] text-zinc-400 truncate">Overlay Active</span>
                  </div>
                  <div className="text-purple-400">
                    class <span className="text-yellow-300">LRUCache</span>:
                  </div>
                  <div className="pl-4">
                    <span className="text-purple-400">def</span>{' '}
                    <span className="text-blue-400">__init__</span>(self, capacity):
                  </div>
                  <div className="pl-8">self.cap = capacity</div>
                  <div className="pl-4">
                    <span className="text-purple-400">def</span>{' '}
                    <span className="text-blue-400">get</span>(self, key):
                  </div>
                  <div className="pl-8">
                    <span className="text-zinc-500"># Active local buffer</span>
                  </div>
                </div>

                <div className="absolute inset-1 rounded-lg border border-blue-400/45 pointer-events-none z-20" />

                {/* Floating Context Card */}
                <div className="absolute top-12 left-3 right-3 rounded-xl bg-[#101218]/95 p-3 border border-white/15 text-zinc-200 text-[10px] font-sans z-10 shadow-lg">
                  <div className="flex items-center justify-between font-semibold text-blue-300 pb-1 border-b border-white/10">
                    <span className="flex items-center gap-1.5">
                      <Terminal className="size-3 text-blue-400" /> Command Note
                    </span>
                    <span className="text-[9px] text-emerald-400 font-mono">O(1) Lookup</span>
                  </div>
                  <p className="mt-1.5 text-[10px] leading-relaxed text-zinc-300 font-mono">
                    Promote node to head on get/put. Evict tail.prev when len &gt; cap and prune map key.
                  </p>
                </div>
              </motion.div>

              {/* Divider Line & Handle */}
              <motion.div
                id="slider-handle"
                className="absolute top-0 bottom-0 -ml-[1px] w-[2px] bg-blue-400/80 z-30 flex items-center justify-center pointer-events-none"
                style={{ left: handleLeft }}
              >
                <div className="size-6 rounded-full bg-blue-600 text-white shadow-md flex items-center justify-center border-2 border-white shrink-0">
                  <MoveHorizontal className="size-3" />
                </div>
              </motion.div>
            </div>

            {/* View Presets Selector */}
            <div className="mt-3 flex items-center justify-center gap-1 p-1 rounded-xl bg-white/75 border border-black/[0.06] text-[10px] font-medium">
              <button
                type="button"
                onClick={() => selectPreset(0, 'editor')}
                className={`flex-1 py-1 px-1.5 rounded-lg transition-colors cursor-pointer ${
                  preset === 'editor' ? 'bg-[#19191D] text-white font-medium' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Editor Only
              </button>
              <button
                type="button"
                onClick={() => selectPreset(50, 'split')}
                className={`flex-1 py-1 px-1.5 rounded-lg transition-colors cursor-pointer ${
                  preset === 'split' ? 'bg-[#19191D] text-white font-medium' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Split View
              </button>
              <button
                type="button"
                onClick={() => selectPreset(100, 'hud')}
                className={`flex-1 py-1 px-1.5 rounded-lg transition-colors cursor-pointer ${
                  preset === 'hud' ? 'bg-[#19191D] text-white font-medium' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Command HUD
              </button>
            </div>
          </div>

          <p className="mt-4 text-sm text-[#525B70] leading-relaxed font-sans text-left">
            <strong className="text-[#19191D] font-semibold">Instant layer switching.</strong> Drag the divider or pick
            a preset to compare the focused editor buffer against the floating command overlay.
          </p>
        </div>

        {/* Card 3: Spatial Keyboard Controller (GPU translate3d spring) */}
        <div className="flex flex-col">
          <div
            tabIndex={0}
            onKeyDown={handleSpatialKeyDown}
            aria-label="Spatial HUD controller — focus and use arrow keys to move preview panel"
            className="card-styles p-4 flex flex-col justify-between min-h-[340px] focus:ring-2 focus:ring-blue-500/40 outline-none"
          >
            {/* Virtual Canvas */}
            <div className="relative h-48 rounded-xl overflow-hidden border border-black/15 bg-gradient-to-br from-[#1a202e] to-[#0f1118]">
              <div className="absolute top-2.5 left-3 flex items-center gap-1.5 text-[10px] text-white/55 font-mono">
                <span>Spatial Canvas · Focus & use arrows</span>
              </div>

              {/* GPU-translated Floating Panel */}
              <motion.div
                id="hud-mover-box"
                animate={{ x: hudPos.x, y: hudPos.y }}
                transition={{ type: 'spring', stiffness: 420, damping: 30, mass: 0.7 }}
                className="absolute top-0 left-0 w-44 rounded-xl bg-[#13151d]/95 border border-blue-400/35 p-2.5 text-white text-[10px] shadow-xl"
              >
                <div className="flex items-center gap-1.5 font-medium text-[10px] text-blue-300 mb-1.5">
                  <VesperLogo className="size-3 fill-blue-400" />
                  <span>Command HUD</span>
                </div>
                <div className="h-1.5 w-full bg-blue-400/45 rounded-full mb-1.5" />
                <div className="h-1.5 w-3/4 bg-white/30 rounded-full" />
              </motion.div>
            </div>

            {/* Tactile Keyboard Controller Tray */}
            <div className="mt-3 p-2 rounded-xl bg-white/80 border border-black/[0.07] flex flex-wrap sm:flex-nowrap items-center justify-between gap-1.5">
              <div className="flex h-8 px-2.5 items-center gap-1.5 rounded-md border border-gray-300 bg-white text-xs font-medium text-gray-700 shrink-0">
                <Command className="size-3 text-gray-700" />
                <span className="text-[10px]">arrow keys</span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {[
                  { id: 'move-up', key: 'up', Icon: ArrowUp, label: 'Move HUD Up', action: moveUp },
                  { id: 'move-down', key: 'down', Icon: ArrowDown, label: 'Move HUD Down', action: moveDown },
                  { id: 'move-left', key: 'left', Icon: ArrowLeft, label: 'Move HUD Left', action: moveLeft },
                  { id: 'move-right', key: 'right', Icon: ArrowRight, label: 'Move HUD Right', action: moveRight },
                ].map(({ id, key, Icon, label, action }) => (
                  <button
                    type="button"
                    key={id}
                    id={id}
                    onClick={action}
                    aria-label={label}
                    title={label}
                    className={`size-8 flex items-center justify-center rounded-md border cursor-pointer keycap-tactile ${
                      activeKey === key
                        ? 'bg-blue-50 text-blue-700 border-blue-400 translate-y-[1px]'
                        : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="size-3.5 stroke-[2]" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-4 text-sm text-[#525B70] leading-relaxed font-sans text-left">
            <strong className="text-[#19191D] font-semibold">Keyboard-first spatial control.</strong> Focus this card or
            click the keys to reposition the floating panel with spring-interpolated transforms.
          </p>
        </div>
      </div>
    </section>
  );
};
