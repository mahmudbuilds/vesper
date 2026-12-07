import React from 'react';
import { motion } from 'framer-motion';
import { AppleLogo } from './BrandIcons';
import { HudDemo } from './HudDemo';
import { Zap, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';

export const Hero: React.FC = () => {
  return (
    <section
      id="hero-section"
      className="vesper-hero-gradient pt-28 pb-16 md:pt-36 md:pb-24 overflow-hidden relative"
    >
      {/* Background Animated Ambient Light Orbs (pre-feathered radial gradients, zero blur filter overdraw) */}
      <div
        className="absolute -top-12 left-1/2 -ml-[420px] w-[840px] h-[440px] pointer-events-none animate-pulse-glow"
        style={{
          background: 'radial-gradient(closest-side, rgba(96, 165, 250, 0.34), rgba(96, 165, 250, 0.1) 55%, transparent 100%)',
        }}
      />
      <div
        className="absolute top-20 left-1/4 w-[520px] h-[300px] pointer-events-none animate-pulse-glow"
        style={{
          animationDelay: '2s',
          background: 'radial-gradient(closest-side, rgba(125, 211, 252, 0.26), rgba(125, 211, 252, 0.08) 55%, transparent 100%)',
        }}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center relative z-10">
        {/* Floating Announcement Badge */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="inline-flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/30 text-white text-[11px] sm:text-xs font-medium mb-6 shadow-lg shadow-blue-900/10 max-w-full"
        >
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span>60 FPS GPU-Composited Spring Physics</span>
          </div>
          <span className="hidden sm:inline text-white/40">|</span>
          <span className="text-blue-100 font-mono text-[10px] sm:text-[11px] flex items-center gap-1 bg-white/10 sm:bg-transparent px-2 py-0.5 sm:p-0 rounded-full">
            Local-First UI v2.4 <ArrowRight className="size-3" />
          </span>
        </motion.div>

        {/* Headline in EB Garamond with Smooth Word Rise Animation */}
        <h1 className="font-serif text-[38px] min-[400px]:text-[48px] sm:text-[76px] lg:text-[88px] font-normal leading-[1.02] sm:leading-[0.96] tracking-[-0.5px] sm:tracking-[-1px] text-white max-w-3xl mx-auto drop-shadow-sm px-1">
          <span className="inline-block overflow-hidden pb-1 sm:pb-4 lg:pb-5 -mb-1 sm:-mb-4 lg:-mb-5 align-bottom">
            <span className="inline-block animate-hero-word-rise">Keyboard-First</span>
          </span>
          <br />
          <span className="inline-block overflow-hidden pb-1 sm:pb-4 lg:pb-5 -mb-1 sm:-mb-4 lg:-mb-5 align-bottom">
            <span className="inline-block animate-hero-word-rise" style={{ animationDelay: '0.12s' }}>
              Developer
            </span>
          </span>{' '}
          <span className="inline-block overflow-hidden pb-1 sm:pb-4 lg:pb-5 -mb-1 sm:-mb-4 lg:-mb-5 align-bottom">
            <span className="inline-block animate-hero-word-rise" style={{ animationDelay: '0.24s' }}>
              Workspace
            </span>
          </span>
        </h1>

        {/* Subtitle */}
        <p
          className="text-sm sm:text-lg text-white/95 max-w-xl mx-auto mt-3 sm:mt-4 font-normal leading-relaxed sm:leading-snug drop-shadow-sm animate-hero-fade-up px-2"
          style={{ animationDelay: '0.38s' }}
        >
          A low-latency developer workspace UI exploring 60 FPS GPU-composited spring animations, tactile
          command palettes, and local-first state persistence.
        </p>

        {/* Central Hero CTA Buttons */}
        <div
          className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 animate-hero-fade-up w-full max-w-xs sm:max-w-none mx-auto"
          style={{ animationDelay: '0.48s' }}
        >
          <motion.a
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 460, damping: 28 }}
            href="#architecture"
            className="vesper-primary-btn w-full sm:w-auto px-6 py-2.5 rounded-xl flex items-center justify-center gap-2 text-white text-sm font-semibold shadow-xl shadow-blue-600/30 cursor-pointer animate-shimmer"
          >
            <AppleLogo className="size-4 shrink-0 fill-current" />
            <span>Explore Motion Architecture</span>
          </motion.a>
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 text-white text-xs font-medium shadow-sm">
            <span className="size-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Local-first state persistence</span>
          </div>
        </div>

        {/* Interactive Workspace Desktop Display */}
        <HudDemo />
      </div>
    </section>
  );
};
