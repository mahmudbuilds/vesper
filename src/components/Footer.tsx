import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VesperLogo } from './BrandIcons';
import { Check, Copy, ArrowUp, Terminal, ArrowUpRight } from 'lucide-react';

const GithubMark: React.FC<{ className?: string }> = ({ className = 'size-4 fill-current' }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"
    />
  </svg>
);

const XMark: React.FC<{ className?: string }> = ({ className = 'size-4 fill-current' }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

export const Footer: React.FC = () => {
  const [pressedKey, setPressedKey] = useState<'cmd' | 'return' | null>(null);
  const [dispatchNotice, setDispatchNotice] = useState<boolean>(false);
  const [copiedCli, setCopiedCli] = useState<boolean>(false);

  const pressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerDispatch = (key: 'cmd' | 'return') => {
    setPressedKey(key);
    setDispatchNotice(true);

    if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
    pressTimerRef.current = setTimeout(() => setPressedKey(null), 220);

    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setDispatchNotice(false), 2000);
  };

  // Physical keyboard listener scoped cleanly to Cmd/Ctrl + Enter (never hijacks plain Enter on forms/links)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        triggerDispatch('return');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyCli = () => {
    navigator.clipboard?.writeText('git clone https://github.com/mahmudbuilds/vesper.git');
    setCopiedCli(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedCli(false), 2200);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* PRE-FOOTER SHORTCUTS & SOURCE SECTION */}
      <section
        id="download"
        className="py-20 sm:py-24 bg-gradient-to-b from-[#F5F8FD] via-[#EAEFF7] to-[#DDE3EF] relative px-6 sm:px-12 border-t border-gray-100"
      >
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-12">
          {/* Left Copy & Actions */}
          <div className="max-w-xl text-left">
            <h2 className="text-3xl sm:text-[38px] font-semibold text-[#19191D] leading-[1.15] tracking-[-0.025em]">
              A workspace UI built for speed and tactile precision.
            </h2>
            <p className="mt-2 text-2xl sm:text-[32px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#525B70]">
              Try the keyboard shortcuts directly in your browser.
            </p>

            <div className="mt-8 flex flex-col min-[460px]:flex-row flex-wrap items-stretch min-[460px]:items-center gap-3 w-full">
              <a
                href="https://github.com/mahmudbuilds/vesper"
                target="_blank"
                rel="noopener noreferrer"
                className="vesper-black-btn text-white text-xs font-semibold px-5 py-3 rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer w-full min-[460px]:w-auto"
              >
                <GithubMark className="size-4 shrink-0 fill-current" />
                <span>View Source on GitHub</span>
              </a>
              <a
                href="#hero-section"
                className="bg-white hover:bg-gray-50 text-[#19191D] text-xs font-semibold px-5 py-3 rounded-xl inline-flex items-center justify-center gap-2 border border-gray-200 hover:border-gray-300 transition-colors cursor-pointer w-full min-[460px]:w-auto"
              >
                <ArrowUp className="size-3.5 shrink-0" />
                <span>Jump to Workspace</span>
              </a>
            </div>

            {/* CLI Clone Snippet */}
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyCli}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/80 hover:bg-white border border-gray-200 hover:border-blue-300 text-[11px] font-mono text-gray-700 transition-colors cursor-pointer"
                title="Copy git clone command"
              >
                <Terminal className="size-3 text-blue-600 shrink-0" />
                <span className="text-gray-400">$</span>
                <span className="truncate max-w-[210px] sm:max-w-none">
                  git clone https://github.com/mahmudbuilds/vesper.git
                </span>
                <span className="ml-1 pl-2 border-l border-gray-200 text-gray-500">
                  {copiedCli ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                      <Check className="size-3" /> Copied
                    </span>
                  ) : (
                    <Copy className="size-3" />
                  )}
                </span>
              </button>
            </div>
          </div>

          {/* Right: Tactile 3D Keycaps (Framer Motion spring only, zero conflicting CSS float/transitions) */}
          <div className="relative w-full max-w-sm h-60 sm:h-64 flex items-center justify-center">
            <button
              type="button"
              onClick={() => triggerDispatch('return')}
              className="absolute -top-2 z-30 px-3 py-1 rounded-full bg-white border border-gray-200 text-[#19191D] text-[11px] font-mono font-medium shadow-sm hover:border-blue-300 transition-colors cursor-pointer"
            >
              Press ⌘ + ↵ or click a key
            </button>

            <AnimatePresence>
              {dispatchNotice && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.96 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute -bottom-3 z-40 px-3.5 py-1.5 rounded-full bg-[#19191D] text-white text-[11px] font-medium shadow-lg flex items-center gap-1.5 pointer-events-none"
                >
                  <Check className="size-3.5 text-emerald-400" />
                  <span>Command dispatched locally</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Command Keycap */}
            <motion.button
              type="button"
              initial={false}
              animate={{
                y: pressedKey === 'cmd' ? 6 : 0,
                scale: pressedKey === 'cmd' ? 0.96 : 1,
                rotate: -4,
              }}
              whileHover={{ y: -3, rotate: -3 }}
              whileTap={{ y: 6, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 520, damping: 28 }}
              onClick={() => triggerDispatch('cmd')}
              className="absolute left-3 min-[400px]:left-5 top-14 size-28 min-[400px]:size-32 sm:size-36 cursor-pointer select-none text-left"
              aria-label="Press Command Key"
            >
              <div className="relative w-full h-full rounded-[24px] bg-gradient-to-b from-[#FFFFFF] via-[#F4F6FA] to-[#DFE5F0] border border-white shadow-[0_14px_28px_rgba(25,35,65,0.16),0_5px_0_#C2CADC,inset_0_1px_1px_rgba(255,255,255,0.95)] flex flex-col justify-between p-4 sm:p-5">
                <span className="text-right text-2xl sm:text-3xl font-medium text-[#2B3345] leading-none">⌘</span>
                <span className="text-left text-[11px] sm:text-xs font-mono font-semibold text-[#5E687E] tracking-tight">
                  command
                </span>
              </div>
            </motion.button>

            {/* Return Keycap */}
            <motion.button
              type="button"
              initial={false}
              animate={{
                y: pressedKey === 'return' ? 6 : 0,
                scale: pressedKey === 'return' ? 0.96 : 1,
                rotate: 5,
              }}
              whileHover={{ y: -3, rotate: 4 }}
              whileTap={{ y: 6, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 520, damping: 28 }}
              onClick={() => triggerDispatch('return')}
              className="absolute right-3 min-[400px]:right-6 top-10 size-32 min-[400px]:size-36 sm:size-40 cursor-pointer select-none text-left"
              aria-label="Press Return Key"
            >
              <div className="relative w-full h-full rounded-[26px] bg-gradient-to-b from-[#3B86F2] via-[#256CE0] to-[#1750B8] border border-blue-300/50 shadow-[0_16px_32px_rgba(29,78,216,0.28),0_6px_0_#123E91,inset_0_1px_1px_rgba(255,255,255,0.4)] flex flex-col justify-between p-4 sm:p-5 text-white">
                <span className="text-right text-2xl sm:text-3xl font-medium text-white leading-none">↵</span>
                <span className="text-left text-[11px] sm:text-xs font-mono font-semibold text-blue-100 tracking-tight">
                  return
                </span>
              </div>
            </motion.button>
          </div>
        </div>
      </section>

      {/* MAIN FOOTER */}
      <footer className="bg-[#DDE3EF] text-[#19191D] pt-14 pb-12 font-sans border-t border-[#C4CDDF]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row lg:justify-between gap-12 pb-10">
            {/* Brand & Author */}
            <div>
              <a href="#" className="flex items-center gap-2.5 w-fit">
                <div className="size-7 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                  <VesperLogo className="size-4 shrink-0 fill-current" />
                </div>
                <span className="text-lg font-semibold tracking-tight text-[#19191D]">Vesper</span>
              </a>
              <p className="text-xs text-[#4C5568] mt-2.5 max-w-xs leading-relaxed">
                Keyboard-first developer workspace UI exploring compositor-only motion and local state persistence.
              </p>

              {/* Built by Mahmud */}
              <div className="mt-5 p-4 rounded-xl bg-white/85 border border-black/[0.08] max-w-xs">
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-full bg-[#19191D] text-white font-semibold text-xs flex items-center justify-center shrink-0">
                    M
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#19191D] leading-tight">Built by Mahmud</div>
                    <div className="text-[11px] text-[#525B70]">Full-Stack & UI Engineer</div>
                  </div>
                </div>

                <div className="mt-3.5 flex items-center gap-2">
                  <a
                    href="https://x.com/mahmudbuilds"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#19191D] hover:bg-blue-700 text-white text-[11px] font-medium transition-colors cursor-pointer"
                  >
                    <XMark className="size-3 fill-current" />
                    <span>Follow on X</span>
                  </a>
                  <a
                    href="https://github.com/mahmudbuilds/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-gray-50 text-[#19191D] text-[11px] font-medium border border-gray-200 transition-colors cursor-pointer"
                    title="View GitHub Profile"
                  >
                    <GithubMark className="size-3.5 fill-current" />
                    <span>GitHub</span>
                  </a>
                </div>
              </div>
            </div>

            {/* 4 Clean Navigation Columns */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 sm:gap-12 text-xs">
              <div>
                <h4 className="font-semibold text-[#19191D] mb-3">Workspace</h4>
                <ul className="space-y-2 text-[#4C5568]">
                  <li>
                    <a href="#hero-section" className="hover:text-[#19191D] transition-colors">
                      Command HUD
                    </a>
                  </li>
                  <li>
                    <a href="#features" className="hover:text-[#19191D] transition-colors">
                      Interactions
                    </a>
                  </li>
                  <li>
                    <a href="#architecture" className="hover:text-[#19191D] transition-colors">
                      Architecture
                    </a>
                  </li>
                  <li>
                    <a href="#faq" className="hover:text-[#19191D] transition-colors">
                      FAQ
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-[#19191D] mb-3">Engineering</h4>
                <ul className="space-y-2 text-[#4C5568]">
                  <li>
                    <a href="#architecture" className="hover:text-[#19191D] transition-colors">
                      Compositor Motion
                    </a>
                  </li>
                  <li>
                    <a href="#features" className="hover:text-[#19191D] transition-colors">
                      Spring Physics
                    </a>
                  </li>
                  <li>
                    <a href="#hero-section" className="hover:text-[#19191D] transition-colors">
                      Local-First State
                    </a>
                  </li>
                  <li>
                    <a href="#download" className="hover:text-[#19191D] transition-colors">
                      Keyboard Nav
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-[#19191D] mb-3">Tech Stack</h4>
                <ul className="space-y-2 text-[#4C5568]">
                  <li>
                    <a href="#benchmarks" className="hover:text-[#19191D] transition-colors">
                      React 19
                    </a>
                  </li>
                  <li>
                    <a href="#benchmarks" className="hover:text-[#19191D] transition-colors">
                      TypeScript
                    </a>
                  </li>
                  <li>
                    <a href="#benchmarks" className="hover:text-[#19191D] transition-colors">
                      Tailwind CSS
                    </a>
                  </li>
                  <li>
                    <a href="#benchmarks" className="hover:text-[#19191D] transition-colors">
                      Motion
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-[#19191D] mb-3">Connect</h4>
                <ul className="space-y-2 text-[#4C5568]">
                  <li>
                    <a
                      href="https://github.com/mahmudbuilds/vesper"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#19191D] transition-colors inline-flex items-center gap-1"
                    >
                      <span>GitHub Repo</span>
                      <ArrowUpRight className="size-3 opacity-60" />
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://github.com/mahmudbuilds"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#19191D] transition-colors inline-flex items-center gap-1"
                    >
                      <span>All Projects</span>
                      <ArrowUpRight className="size-3 opacity-60" />
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://x.com/mahmudbuilds"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#19191D] transition-colors inline-flex items-center gap-1"
                    >
                      <span>X (@mahmudbuilds)</span>
                      <ArrowUpRight className="size-3 opacity-60" />
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-6 border-t border-[#C4CDDF] flex flex-col sm:flex-row items-center justify-between text-xs text-[#4C5568] gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 text-center sm:text-left">
              <p>© 2026 Vesper · Keyboard-first workspace UI.</p>
              <span className="hidden sm:inline text-gray-400">·</span>
              <p>
                Built by{' '}
                <a
                  href="https://x.com/mahmudbuilds"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#19191D] hover:text-blue-700 underline underline-offset-2 transition-colors"
                >
                  Mahmud
                </a>
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/80 hover:bg-white border border-black/[0.08] text-xs text-[#19191D] transition-colors cursor-pointer"
              >
                <span>Back to top</span>
                <ArrowUp className="size-3" />
              </button>
              <a
                href="https://x.com/mahmudbuilds"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#4C5568] hover:text-[#19191D] transition-colors p-1.5"
                title="Follow Mahmud on X (@mahmudbuilds)"
                aria-label="X"
              >
                <XMark className="size-4 fill-current" />
              </a>
              <a
                href="https://github.com/mahmudbuilds/vesper"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#4C5568] hover:text-[#19191D] transition-colors p-1.5"
                title="View Vesper on GitHub"
                aria-label="GitHub"
              >
                <GithubMark className="size-4 fill-current" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
