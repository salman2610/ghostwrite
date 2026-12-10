'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { CreativeButton } from './CreativeButton';

export interface NavItem {
  id: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'hero', label: 'Platform' },
  { id: 'signal', label: 'Solutions' },
  { id: 'enrichment', label: 'Resources' },
  { id: 'formats', label: 'Pricing' },
];

interface NavbarProps {
  activeSection: string;
  scrollProgress: number;
  onNavigate: (id: string) => void;
  onOpenSample: () => void;
  onOpenCommand: () => void;
}

export function Navbar({
  activeSection,
  scrollProgress,
  onNavigate,
  onOpenSample,
  onOpenCommand,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isAtTop = activeSection === 'hero' && !scrolled;

  return (
    <>
      {/* Hidden SVG Refraction Filter for Apple Liquid Glass */}
      <svg className="pointer-events-none fixed h-0 w-0" aria-hidden="true">
        <defs>
          <filter id="apple-liquid-glass" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012 0.015"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feGaussianBlur in="noise" stdDeviation="2" result="softNoise" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="softNoise"
              scale="18"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <header
        className={`fixed left-0 right-0 top-0 z-50 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isAtTop ? 'px-0 pt-0' : 'px-4 pt-3 md:px-10 lg:px-14'
        }`}
      >
        <div
          className={`relative flex w-full items-center justify-between overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isAtTop
              ? 'bg-transparent px-6 py-4 md:px-12 lg:px-16'
              : 'rounded-2xl border border-white/75 bg-[#f7f4ee]/82 px-5 py-3 shadow-[0_14px_42px_rgba(20,20,19,0.14),inset_0_1.5px_1px_rgba(255,255,255,0.95),inset_0_-1.5px_2px_rgba(20,20,19,0.08)] backdrop-blur-2xl backdrop-saturate-[190%] md:px-8'
          }`}
          style={
            !isAtTop
              ? {
                  backdropFilter: 'url(#apple-liquid-glass) blur(18px) saturate(190%) brightness(1.04)',
                  WebkitBackdropFilter: 'blur(20px) saturate(190%)',
                }
              : undefined
          }
        >
          {/* Specular Liquid Glass Edge Highlight */}
          {!isAtTop && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-b from-white/50 via-transparent to-black/[0.03]"
            />
          )}

          {/* Brand */}
          <button
            type="button"
            onClick={() => onNavigate('hero')}
            data-cursor-label="TOP"
            className="group relative z-10 flex items-center text-left focus:outline-none"
          >
            <img
              src="/logo_light_trim.png"
              alt="RedScribe"
              className="h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03] sm:h-10"
            />
          </button>

          {/* Center Nav */}
          <nav aria-label="Primary" className="relative z-10 hidden items-center gap-7 md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative py-1 font-sans text-[13px] font-semibold transition-colors ${
                    isActive
                      ? 'text-[#141413]'
                      : 'text-[#3a3731] hover:text-[#141413]'
                  }`}
                >
                  {item.label}
                  {isActive && !isAtTop && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#b81d24]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="relative z-10 hidden items-center gap-5 md:flex">
            {!isAtTop && (
              <button
                type="button"
                onClick={onOpenCommand}
                data-cursor-label="CMD"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#141413]/15 bg-white/50 px-2.5 py-1 font-code text-[11px] text-[#3a3731] transition-colors hover:border-[#141413]/35 hover:text-[#141413]"
              >
                <span>⌘K</span>
              </button>
            )}

            <Link
              href="/login"
              className="px-2 py-1.5 font-sans text-[13px] font-medium text-[#252422] transition-colors hover:text-[#b81d24]"
            >
              Log in
            </Link>

            <CreativeButton
              href="/register"
              label="Get Started"
              size="sm"
              cursorLabel="START"
            />
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="relative z-10 flex h-9 w-9 items-center justify-center rounded border border-[#141413]/15 text-[#141413] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          {/* Liquid Glass Bottom Scroll Progress */}
          {!isAtTop && (
            <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#141413]/8">
              <div
                className="h-full origin-left bg-[#b81d24] transition-transform duration-75"
                style={{
                  transform: `scaleX(${Math.min(1, Math.max(0, scrollProgress))})`,
                }}
              />
            </div>
          )}
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-2 overflow-hidden rounded-xl border border-[#141413]/12 bg-[#f2ede4]/95 px-6 pb-6 pt-3 text-[#141413] backdrop-blur-xl md:hidden"
            >
              <div className="flex flex-col gap-2">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.id);
                      setMobileOpen(false);
                    }}
                    className="flex items-center justify-between border-b border-[#141413]/10 py-2.5 text-left font-code text-xs text-[#252422]"
                  >
                    <span>{item.label}</span>
                    <span className="text-[10px] text-[#57534b]">→</span>
                  </button>
                ))}
                <div className="mt-3 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      onOpenSample();
                      setMobileOpen(false);
                    }}
                    className="w-full border border-[#141413]/20 py-2.5 font-code text-xs text-[#141413]"
                  >
                    View Sample PDF
                  </button>
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      href="/login"
                      className="border border-[#141413]/20 py-2.5 text-center font-code text-xs text-[#141413]"
                    >
                      Log in
                    </Link>
                    <Link
                      href="/register"
                      className="bg-[#b81d24] py-2.5 text-center font-code text-xs font-medium text-white"
                    >
                      Get Started
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
