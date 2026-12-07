import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VesperLogo } from './BrandIcons';
import { Menu, X, ArrowRight, ArrowUpRight, Command, Layers, SlidersHorizontal, Boxes, HelpCircle } from 'lucide-react';

export const Navbar: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Architecture', href: '#architecture', icon: Layers },
    { label: 'Interactions', href: '#features', icon: SlidersHorizontal },
    { label: 'Ecosystem', href: '#benchmarks', icon: Boxes },
    { label: 'FAQ', href: '#faq', icon: HelpCircle },
  ];

  const closeMenu = () => setIsMobileMenuOpen(false);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobileMenuOpen]);

  return (
    <>
      {/* Pinned Top-Right Quick Action */}
      <div className="fixed top-3 right-3 sm:top-3.5 sm:right-5 z-50 flex items-center gap-2">
        <a
          href="#download"
          className="vesper-primary-btn text-white text-xs font-semibold px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl flex items-center gap-1.5 sm:gap-2 cursor-pointer"
        >
          <Command className="size-3.5 shrink-0" />
          <span className="hidden min-[480px]:inline">Shortcuts</span>
          <span className="min-[480px]:hidden">Keys</span>
        </a>

        {/* Mobile Menu Toggle Button */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          className="md:hidden size-8 sm:size-9 rounded-xl bg-black/25 backdrop-blur-md border border-white/20 text-white flex items-center justify-center shadow-sm cursor-pointer hover:bg-black/35 transition-colors active:scale-95"
          aria-label={isMobileMenuOpen ? 'Close Menu' : 'Open Menu'}
          aria-expanded={isMobileMenuOpen}
        >
          {isMobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
      </div>

      {/* Header Navigation */}
      <header className="absolute top-0 left-0 right-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <a href="#" className="flex items-center gap-2 text-white group">
              <div className="size-7 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white transition-transform duration-150 group-hover:scale-105">
                <VesperLogo className="size-4 shrink-0 fill-current" />
              </div>
              <span className="text-xl font-semibold tracking-tight text-white font-sans">Vesper</span>
            </a>

            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-white/90" aria-label="Primary">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="hover:text-white transition-colors relative py-1 group"
                >
                  {link.label}
                  <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-white origin-left scale-x-0 transition-transform duration-200 ease-out group-hover:scale-x-100" />
                </a>
              ))}
              <a
                href="https://github.com/mahmudbuilds/vesper"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors relative py-1 group inline-flex items-center gap-1"
              >
                <span>GitHub</span>
                <ArrowUpRight className="size-3.5 opacity-75 group-hover:opacity-100 transition-opacity" />
                <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-white origin-left scale-x-0 transition-transform duration-200 ease-out group-hover:scale-x-100" />
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-3 top-16 z-50 rounded-2xl bg-[#141720]/95 backdrop-blur-md border border-white/15 shadow-2xl p-4 md:hidden text-white"
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="size-6 rounded-full bg-blue-600 flex items-center justify-center">
                  <VesperLogo className="size-3.5 fill-white" />
                </div>
                <span className="font-semibold text-sm">Vesper</span>
              </div>
              <button
                type="button"
                onClick={closeMenu}
                className="text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="space-y-1">
              {navLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={closeMenu}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-white/10 text-sm font-medium text-zinc-200 hover:text-white transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="size-4 text-blue-400" />
                      <span>{item.label}</span>
                    </span>
                    <ArrowRight className="size-3.5 text-zinc-500" />
                  </a>
                );
              })}

              <a
                href="https://github.com/mahmudbuilds/vesper"
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeMenu}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-white/10 text-sm font-medium text-zinc-200 hover:text-white transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <ArrowUpRight className="size-4 text-zinc-400" />
                  <span>GitHub Repository</span>
                </span>
                <ArrowRight className="size-3.5 text-zinc-500" />
              </a>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10">
              <a
                href="#download"
                onClick={closeMenu}
                className="w-full py-2.5 rounded-xl vesper-primary-btn text-white text-xs font-semibold flex items-center justify-center gap-2"
              >
                <Command className="size-3.5" />
                <span>Keyboard Shortcuts</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
