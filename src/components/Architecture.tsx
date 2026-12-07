import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { Cpu, Layers, Command, Sparkles, Lock } from 'lucide-react';

export const Architecture: React.FC = () => {
  // Split View Slider driven by MotionValue -> GPU clip-path (zero width reflow & zero React re-renders during drag)
  const sliderPct = useMotionValue(50);
  const [preset, setPreset] = useState<'editor' | 'split' | 'hud'>('split');
  const sliderRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);

  const clipPath = useTransform(sliderPct, (pct) => `inset(0 ${100 - pct}% 0 0)`);
  const handleLeft = useTransform(sliderPct, (pct) => `${pct}%`);

  const handleSliderMove = useCallback(
    (clientX: number) => {
      if (!sliderRef.current) return;
      const rect = sliderRef.current.getBoundingClientRect();
      if (rect.width === 0) return;
      const offsetX = Math.max(0, Math.min(clientX - rect.left, rect.width));
      const pct = (offsetX / rect.width) * 100;
      sliderPct.set(pct);
      const nextPreset = pct <= 10 ? 'editor' : pct >= 90 ? 'hud' : 'split';
      setPreset((prev) => (prev === nextPreset ? prev : nextPreset));
    },
    [sliderPct]
  );

  const setPresetPct = (pct: number, nextPreset: 'editor' | 'split' | 'hud') => {
    sliderPct.set(pct);
    setPreset(nextPreset);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    handleSliderMove(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    handleSliderMove(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  // Moveable HUD Window Controller State (GPU translate3d x/y via Framer Motion spring)
  const [hudPos, setHudPos] = useState<{ x: number; y: number }>({ x: 24, y: 32 });
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const keyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flashKey = (k: string) => {
    setActiveKey(k);
    if (keyTimerRef.current) clearTimeout(keyTimerRef.current);
    keyTimerRef.current = setTimeout(() => setActiveKey(null), 180);
  };

  const moveUp = useCallback(() => {
    setHudPos((p) => ({ ...p, y: Math.max(24, p.y - 16) }));
    flashKey('up');
  }, []);
  const moveDown = useCallback(() => {
    setHudPos((p) => ({ ...p, y: Math.min(108, p.y + 16) }));
    flashKey('down');
  }, []);
  const moveLeft = useCallback(() => {
    setHudPos((p) => ({ ...p, x: Math.max(8, p.x - 20) }));
    flashKey('left');
  }, []);
  const moveRight = useCallback(() => {
    setHudPos((p) => ({ ...p, x: Math.min(116, p.x + 20) }));
    flashKey('right');
  }, []);

  // Listen to physical arrow keys
  useEffect(() => {
    const handleArrowKeys = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') moveUp();
      else if (e.key === 'ArrowDown') moveDown();
      else if (e.key === 'ArrowLeft') moveLeft();
      else if (e.key === 'ArrowRight') moveRight();
    };
    window.addEventListener('keydown', handleArrowKeys);
    return () => {
      window.removeEventListener('keydown', handleArrowKeys);
      if (keyTimerRef.current) clearTimeout(keyTimerRef.current);
    };
  }, [moveUp, moveDown, moveLeft, moveRight]);

  return (
    <section id="architecture" className="py-24 max-w-6xl mx-auto px-4 sm:px-6 bg-white overflow-hidden">
      {/* Title & Subtitle */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="text-center max-w-2xl mx-auto mb-14"
      >
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200">
          <Lock className="size-3 text-emerald-600" />
          Performance & Motion Architecture
        </span>
        <h2 className="text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#19191D] mt-2">
          Engineered for 60 FPS responsiveness
        </h2>
        <p className="mt-3 text-base sm:text-lg text-gray-500 font-sans">
          GPU-composited spring physics, split-view layout comparison, and keyboard-driven spatial controls.
        </p>
      </motion.div>

      {/* 3 Bento Cards with Smooth Slide-in Entrance */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: GPU Compositor & State Persistence Guarantees */}
        <motion.div
          initial={{ opacity: 0, x: -36 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col"
        >
          <div className="card-styles p-5 flex flex-col justify-between min-h-[340px] relative overflow-hidden group">
            {/* Inner Performance Matrix with GPU-Composited Laser Scanner */}
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 relative overflow-hidden">
              {/* Dynamic Laser Scanning Line (GPU translate3d sweep across full height, zero top% reflow) */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
                <div className="w-full h-full animate-laser">
                  <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_8px_#10B981]" />
                </div>
              </div>

              <div className="flex items-center justify-between pb-3 border-b border-gray-100 relative z-20">
                <span className="text-xs font-semibold text-gray-900">
                  Frame Budget Checks <span className="text-gray-400 font-normal">(4/4)</span>
                </span>
                <div className="flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-medium text-emerald-700">
                  <Cpu className="size-3.5 text-emerald-500" />
                  <span>60 FPS Locked</span>
                </div>
              </div>

              <div className="mt-3 space-y-2.5 text-xs relative z-20">
                <div className="flex items-center justify-between hover:bg-gray-50 p-1 rounded-md transition-colors">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="font-medium text-gray-800 text-xs">GPU Transform & Opacity</span>
                  </div>
                  <span className="text-gray-400 text-[10px]">Zero Reflow</span>
                </div>

                <div className="flex items-center justify-between hover:bg-gray-50 p-1 rounded-md transition-colors">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="font-medium text-gray-800 text-xs">Spring Damping Physics</span>
                  </div>
                  <span className="text-gray-400 text-[10px]">Motion</span>
                </div>

                <div className="flex items-center justify-between hover:bg-gray-50 p-1 rounded-md transition-colors">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="font-medium text-gray-800 text-xs">Local-First State Sync</span>
                  </div>
                  <span className="text-gray-400 text-[10px]">Instant Hydrate</span>
                </div>

                <div className="flex items-center justify-between hover:bg-gray-50 p-1 rounded-md transition-colors">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="font-medium text-gray-800 text-xs">Zero Layout Shift (CLS)</span>
                  </div>
                  <span className="text-gray-400 text-[10px]">Verified</span>
                </div>
              </div>
            </div>

            {/* Bottom Engine Bar */}
            <div className="mt-4 rounded-xl bg-gray-100 p-2.5 flex items-center justify-between text-xs text-gray-600 font-sans">
              <span className="flex items-center gap-2 font-medium">
                <span className="size-4 rounded-full bg-blue-600 flex items-center justify-center text-white text-[8px]">
                  ✦
                </span>
                Vesper Motion Engine
              </span>
              <Layers className="size-4 text-gray-400" />
            </div>
          </div>

          <p className="mt-4 text-sm text-gray-600 leading-relaxed font-sans text-left">
            <strong className="text-gray-900 font-medium">Hardware-accelerated compositing.</strong> Every
            transition animates strictly on GPU transform and opacity layers to hold a steady 60 FPS frame budget.
          </p>
        </motion.div>

        {/* Card 2: Interactive Layer Comparison Slider (GPU clip-path, zero layout reflow on drag) */}
        <motion.div
          initial={{ opacity: 0, y: 36, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col"
        >
          <div className="card-styles p-4 flex flex-col justify-between min-h-[340px] relative overflow-hidden">
            {/* Draggable Container with Before/After Workspace Layer View */}
            <div
              id="slider-container"
              ref={sliderRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="relative rounded-xl overflow-hidden h-56 bg-[#181A20] border border-gray-200 select-none cursor-ew-resize group touch-none"
            >
              {/* Base View: Distraction-Free Editor */}
              <div className="absolute inset-0 w-full h-full p-4 font-mono text-[10px] text-zinc-300 bg-[#16171D]">
                <div className="text-zinc-500 mb-2 font-sans text-[11px] pb-1 border-b border-white/10 flex items-center justify-between">
                  <span>Focused Editor Buffer</span>
                  <span className="text-emerald-400 text-[9px] font-medium">Zero Clutter</span>
                </div>
                <div className="text-purple-400">
                  class <span className="text-yellow-300">LRUCache</span>:
                </div>
                <div className="pl-4">
                  &nbsp;&nbsp;<span className="text-purple-400">def</span>{' '}
                  <span className="text-blue-400">__init__</span>(self, capacity):
                </div>
                <div className="pl-8">&nbsp;&nbsp;&nbsp;&nbsp;self.cap = capacity</div>
                <div className="pl-4">
                  &nbsp;&nbsp;<span className="text-purple-400">def</span>{' '}
                  <span className="text-blue-400">get</span>(self, key):
                </div>
                <div className="pl-8">
                  &nbsp;&nbsp;&nbsp;&nbsp;
                  <span className="text-zinc-500"># Active local buffer...</span>
                </div>
              </div>
              <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-gray-800 text-white text-[9px] font-sans font-semibold z-10 shadow-sm">
                Editor Only
              </span>

              {/* Foreground View clipped via GPU clip-path (zero width reflow!) */}
              <motion.div
                id="slider-foreground"
                className="absolute inset-0 bg-[#16171D] pointer-events-none"
                style={{ clipPath }}
              >
                <div className="absolute inset-0 w-full h-full p-4 font-mono text-[10px] text-zinc-300">
                  <div className="text-zinc-500 mb-2 font-sans text-[11px] pb-1 border-b border-white/10">
                    Workspace + Command HUD
                  </div>
                  <div className="text-purple-400">
                    class <span className="text-yellow-300">LRUCache</span>:
                  </div>
                  <div className="pl-4">
                    &nbsp;&nbsp;<span className="text-purple-400">def</span>{' '}
                    <span className="text-blue-400">__init__</span>(self, capacity):
                  </div>
                  <div className="pl-8">&nbsp;&nbsp;&nbsp;&nbsp;self.cap = capacity</div>
                  <div className="pl-4">
                    &nbsp;&nbsp;<span className="text-purple-400">def</span>{' '}
                    <span className="text-blue-400">get</span>(self, key):
                  </div>
                  <div className="pl-8">
                    &nbsp;&nbsp;&nbsp;&nbsp;
                    <span className="text-zinc-500"># Active local buffer...</span>
                  </div>
                </div>

                {/* Highlight Border Frame */}
                <div className="absolute inset-1 rounded-xl border-2 border-[#00FF26] pointer-events-none z-20 shadow-[inset_0_0_12px_rgba(0,255,38,0.2)]"></div>
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-gray-800 text-white text-[9px] font-sans font-semibold z-20 shadow-sm">
                  Command HUD
                </span>

                {/* Floating Context Card on Top */}
                <div className="absolute top-10 left-3 right-3 rounded-xl bg-black/90 p-3 shadow-xl border border-blue-500/40 text-gray-200 text-[10px] font-sans z-10 backdrop-blur-sm">
                  <div className="flex items-center justify-between font-semibold text-blue-400 pb-1 border-b border-white/10">
                    <span className="flex items-center gap-1">
                      <Sparkles className="size-3 text-blue-400" /> Command Note
                    </span>
                    <span className="text-[9px] text-emerald-400">O(1) Lookup</span>
                  </div>
                  <p className="mt-1 text-[10px] leading-relaxed text-zinc-300 font-mono">
                    Promote node to head on get/put. Evict tail.prev when len &gt; cap and prune map key.
                  </p>
                </div>
              </motion.div>

              {/* Divider Line with < > icon handle */}
              <motion.div
                id="slider-handle"
                className="absolute top-0 bottom-0 -ml-3 z-30 flex items-center justify-center pointer-events-none"
                style={{ left: handleLeft }}
              >
                <div className="size-6 rounded-full bg-blue-600 text-white shadow-xl flex items-center justify-center text-[11px] font-bold border-2 border-white animate-pulse">
                  ↔
                </div>
              </motion.div>
            </div>

            {/* View Presets Pill Selector */}
            <div className="mt-3 flex items-center justify-center gap-1 sm:gap-1.5 p-1 rounded-xl bg-gray-100 text-[9px] sm:text-[10px] font-medium">
              <button
                onClick={() => setPresetPct(0, 'editor')}
                className={`flex-1 py-1 px-1 rounded-lg transition-colors cursor-pointer ${preset === 'editor' ? 'bg-white shadow-xs font-semibold text-gray-900' : 'text-gray-500 hover:text-gray-800'}`}
              >
                Editor Only
              </button>
              <button
                onClick={() => setPresetPct(50, 'split')}
                className={`flex-1 py-1 px-1 rounded-lg transition-colors cursor-pointer ${preset === 'split' ? 'bg-white shadow-xs font-semibold text-gray-900' : 'text-gray-500 hover:text-gray-800'}`}
              >
                Split View
              </button>
              <button
                onClick={() => setPresetPct(100, 'hud')}
                className={`flex-1 py-1 px-1 rounded-lg transition-colors cursor-pointer ${preset === 'hud' ? 'bg-white shadow-xs font-semibold text-gray-900' : 'text-gray-500 hover:text-gray-800'}`}
              >
                Command HUD
              </button>
            </div>
          </div>

          <p className="mt-4 text-sm text-gray-600 leading-relaxed font-sans text-left">
            <strong className="text-gray-900 font-medium">Instant layer switching.</strong> Toggle between a
            distraction-free editor buffer and a translucent floating command surface with zero layout jitter.
          </p>
        </motion.div>

        {/* Card 3: Moveable HUD with Tactile Keyboard Controls (GPU spring translate3d) */}
        <motion.div
          initial={{ opacity: 0, x: 36 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col"
        >
          <div className="card-styles p-4 flex flex-col justify-between min-h-[340px]">
            {/* Virtual Desktop Screen */}
            <div className="relative h-48 rounded-xl overflow-hidden border border-gray-200 shadow-inner bg-gradient-to-br from-[#1c2230] to-[#0f1118]">
              <div className="absolute top-2 left-2 flex items-center gap-1.5 text-[9px] text-white/50 font-mono">
                <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Keyboard-Driven Spatial Canvas</span>
              </div>

              {/* Moveable Floating Panel (pure GPU spring x/y transform, zero top/left reflow) */}
              <motion.div
                id="hud-mover-box"
                animate={{ x: hudPos.x, y: hudPos.y }}
                transition={{ type: 'spring', stiffness: 420, damping: 28, mass: 0.7 }}
                className="absolute top-0 left-0 w-44 rounded-xl bg-black/80 backdrop-blur-sm border border-blue-400/30 p-2.5 text-white text-[9px] shadow-2xl"
              >
                <div className="flex items-center gap-1 font-semibold text-[9px] text-blue-300 mb-1">
                  <Sparkles className="size-3 text-blue-400" />
                  <span>Vesper Command HUD</span>
                </div>
                <div className="h-1.5 w-full bg-blue-400/50 rounded-full mb-1"></div>
                <div className="h-1.5 w-3/4 bg-white/40 rounded-full"></div>
              </motion.div>
            </div>

            {/* Tactile Keyboard Controller Tray */}
            <div className="mt-3 p-1.5 sm:p-2 rounded-xl bg-[linear-gradient(180deg,#EEEFF1_30.83%,#E3E4E9_100%)] shadow-sm border border-gray-200 flex flex-wrap sm:flex-nowrap items-center justify-between gap-1.5">
              <div className="relative flex h-7 sm:h-8 px-2 sm:px-3 items-center gap-1 sm:gap-1.5 rounded-md border border-gray-300 bg-white shadow-xs text-xs font-semibold text-gray-700 shrink-0">
                <Command className="size-3 text-gray-700" />
                <span className="text-[9px] sm:text-[10px]">arrow keys</span>
              </div>
              <span className="text-gray-400 font-bold text-xs hidden min-[360px]:inline">+</span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  id="move-up"
                  onClick={moveUp}
                  className={`size-7 sm:size-8 flex items-center justify-center rounded-md border border-gray-300 shadow-xs text-xs font-bold text-gray-700 cursor-pointer keycap-tactile ${
                    activeKey === 'up' ? 'bg-blue-100 text-blue-600 border-blue-400 scale-95' : 'bg-white hover:bg-gray-50'
                  }`}
                  title="Move HUD Up"
                >
                  ↑
                </button>
                <button
                  id="move-down"
                  onClick={moveDown}
                  className={`size-7 sm:size-8 flex items-center justify-center rounded-md border border-gray-300 shadow-xs text-xs font-bold text-gray-700 cursor-pointer keycap-tactile ${
                    activeKey === 'down' ? 'bg-blue-100 text-blue-600 border-blue-400 scale-95' : 'bg-white hover:bg-gray-50'
                  }`}
                  title="Move HUD Down"
                >
                  ↓
                </button>
                <button
                  id="move-left"
                  onClick={moveLeft}
                  className={`size-7 sm:size-8 flex items-center justify-center rounded-md border border-gray-300 shadow-xs text-xs font-bold text-gray-700 cursor-pointer keycap-tactile ${
                    activeKey === 'left' ? 'bg-blue-100 text-blue-600 border-blue-400 scale-95' : 'bg-white hover:bg-gray-50'
                  }`}
                  title="Move HUD Left"
                >
                  ←
                </button>
                <button
                  id="move-right"
                  onClick={moveRight}
                  className={`size-7 sm:size-8 flex items-center justify-center rounded-md border border-gray-300 shadow-xs text-xs font-bold text-gray-700 cursor-pointer keycap-tactile ${
                    activeKey === 'right' ? 'bg-blue-100 text-blue-600 border-blue-400 scale-95' : 'bg-white hover:bg-gray-50'
                  }`}
                  title="Move HUD Right"
                >
                  →
                </button>
              </div>
            </div>
          </div>

          <p className="mt-4 text-sm text-gray-600 leading-relaxed font-sans text-left">
            <strong className="text-gray-900 font-medium">Keyboard-first spatial control.</strong> Reposition
            floating panels anywhere on your canvas using arrow keys with smooth spring-interpolated coordinates.
          </p>
        </motion.div>
      </div>
    </section>
  );
};
