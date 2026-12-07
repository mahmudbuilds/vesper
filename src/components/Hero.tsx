import React from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { HudDemo } from './HudDemo';

export const Hero: React.FC = () => {
  return (
    <section
      id="hero-section"
      className="vesper-hero-gradient pt-28 pb-16 md:pt-36 md:pb-24 relative"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center relative z-10">
        {/* Editorial Serif Headline */}
        <h1 className="font-serif text-[40px] min-[400px]:text-[50px] sm:text-[76px] lg:text-[88px] font-normal leading-[1.02] sm:leading-[0.96] tracking-[-0.02em] text-white max-w-3xl mx-auto px-1 text-balance">
          <span className="inline-block overflow-hidden pb-1 sm:pb-3 lg:pb-4 -mb-1 sm:-mb-3 lg:-mb-4 align-bottom">
            <span className="inline-block animate-hero-word-rise">Keyboard-First</span>
          </span>
          <br />
          <span className="inline-block overflow-hidden pb-1 sm:pb-3 lg:pb-4 -mb-1 sm:-mb-3 lg:-mb-4 align-bottom">
            <span className="inline-block animate-hero-word-rise" style={{ animationDelay: '0.08s' }}>
              Developer
            </span>
          </span>{' '}
          <span className="inline-block overflow-hidden pb-1 sm:pb-3 lg:pb-4 -mb-1 sm:-mb-3 lg:-mb-4 align-bottom">
            <span className="inline-block animate-hero-word-rise" style={{ animationDelay: '0.16s' }}>
              Workspace
            </span>
          </span>
        </h1>

        {/* Subtitle */}
        <p
          className="text-sm sm:text-lg text-white/95 max-w-xl mx-auto mt-4 sm:mt-5 font-normal leading-relaxed animate-hero-fade-up px-2"
          style={{ animationDelay: '0.24s' }}
        >
          A low-latency browser workspace built around compositor-only spring motion, tactile command
          palettes, and local state persistence.
        </p>

        {/* Hero CTA Buttons */}
        <div
          className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3 animate-hero-fade-up w-full max-w-xs sm:max-w-none mx-auto"
          style={{ animationDelay: '0.3s' }}
        >
          <a
            href="#architecture"
            className="vesper-primary-btn w-full sm:w-auto px-5 py-2.5 rounded-xl inline-flex items-center justify-center gap-2 text-white text-sm font-semibold cursor-pointer"
          >
            <span>Explore Architecture</span>
            <ArrowDown className="size-4 shrink-0" />
          </a>
          <a
            href="https://github.com/mahmudbuilds/vesper"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl inline-flex items-center justify-center gap-1.5 bg-white/15 hover:bg-white/25 border border-white/25 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <span>View Source</span>
            <ArrowUpRight className="size-4 shrink-0" />
          </a>
        </div>

        {/* Interactive Workspace Desktop Display */}
        <HudDemo />
      </div>
    </section>
  );
};
