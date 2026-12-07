import React from 'react';
import { motion } from 'framer-motion';
import { WORKSPACE_INTEGRATIONS } from '../data/content';
import { Layers } from 'lucide-react';

const CORE_PRIMITIVES = [
  { name: 'React 19', color: 'bg-sky-400' },
  { name: 'TypeScript', color: 'bg-blue-600' },
  { name: 'Tailwind CSS', color: 'bg-cyan-400' },
  { name: 'Motion Springs', color: 'bg-indigo-500' },
  { name: 'Vite 6', color: 'bg-purple-500' },
  { name: 'Local-First Storage', color: 'bg-emerald-500' },
  { name: 'GPU Compositing', color: 'bg-amber-400' },
  { name: '60 FPS Pipeline', color: 'bg-rose-500' },
];

const MARQUEE_ITEMS = [...WORKSPACE_INTEGRATIONS, ...WORKSPACE_INTEGRATIONS, ...WORKSPACE_INTEGRATIONS];
const LANGUAGE_ITEMS = [...CORE_PRIMITIVES, ...CORE_PRIMITIVES, ...CORE_PRIMITIVES];

export const Benchmarks: React.FC = () => {
  return (
    <section
      id="benchmarks"
      className="py-20 max-w-6xl mx-auto px-4 text-center border-t border-gray-100 overflow-hidden"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <span className="text-xs font-bold tracking-widest text-[#497EE9] uppercase inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 mb-3">
          <Layers className="size-3 text-[#497EE9]" />
          Developer Ecosystem & Stack
        </span>
        <h3 className="text-xl sm:text-2xl md:text-3xl font-semibold text-gray-900 mb-6 sm:mb-8 px-2">
          Built to feel native alongside modern developer tools
        </h3>
      </motion.div>

      {/* Row 1: Platforms (Seamless GPU 3x Marquee Moving Left) */}
      <div className="relative overflow-hidden w-full py-2">
        <div className="animate-marquee items-center gap-3 sm:gap-6">
          {MARQUEE_ITEMS.map((platform, idx) => (
            <div
              key={`${platform.name}-${idx}`}
              className="flex items-center gap-1.5 sm:gap-2 text-[#3D4150] font-medium text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-gray-50 hover:bg-white border border-gray-200/80 shadow-xs shrink-0 cursor-pointer transition-[transform,background-color] duration-150 ease-out hover:scale-105 hover:-translate-y-0.5"
            >
              <span className={`size-2 sm:size-2.5 rounded-full ${platform.color} shadow-xs`}></span>
              <span>{platform.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Row 2: Languages & Primitives (Seamless GPU 3x Marquee Moving Right) */}
      <div className="relative overflow-hidden w-full py-2 mt-2">
        <div className="animate-marquee-reverse items-center gap-3 sm:gap-6">
          {LANGUAGE_ITEMS.map((lang, idx) => (
            <div
              key={`${lang.name}-${idx}`}
              className="flex items-center gap-1.5 sm:gap-2 text-[#475569] font-mono text-[11px] sm:text-xs px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-xl bg-slate-50 hover:bg-white border border-slate-200/70 shadow-xs shrink-0 cursor-pointer transition-[transform,background-color] duration-150 ease-out hover:scale-105 hover:-translate-y-0.5"
            >
              <span className={`size-2 rounded-full ${lang.color}`}></span>
              <span>{lang.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
