'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PreloaderProps {
  onComplete: () => void;
}

const BOOT_LOGS = [
  'INIT_CORE // REDSCRIBE ENGINE v1.0',
  'MOUNT_PARSERS // NMAP · BURP · NESSUS · NIKTO',
  'SYNC_AI_LAYER // CVSS · CWE · REMEDIATION',
  'READY // CLIENT-REPORT PIPELINE ONLINE',
];

export function Preloader({ onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReduced) {
      setProgress(100);
      setDone(true);
      onComplete();
      return;
    }

    let current = 0;
    const interval = setInterval(() => {
      const step = current < 70 ? 6 : current < 92 ? 4 : 3;
      current = Math.min(100, current + step);
      setProgress(current);

      if (current >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setDone(true);
          onComplete();
        }, 280);
      }
    }, 28);

    return () => clearInterval(interval);
  }, [onComplete]);

  const logIndex = Math.min(
    BOOT_LOGS.length - 1,
    Math.floor((progress / 100) * BOOT_LOGS.length)
  );

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="rs-preloader"
          initial={{ y: 0 }}
          exit={{
            y: '-100%',
            transition: { duration: 0.85, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#070707] px-6 py-8 text-[#f3efe6] md:px-12 md:py-10"
        >
          {/* Top Telemetry */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4 font-code text-[11px] tracking-[0.14em] text-[#78746c] uppercase">
            <span>REDSCRIBE // SECURITY REPORTING</span>
            <span className="flex items-center gap-2 text-[#d9232e]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#d9232e]" />
              BOOTING
            </span>
          </div>

          {/* Center Logo + Crimson Scan Beam */}
          <div className="relative mx-auto flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="relative overflow-hidden px-4 py-3"
            >
              <img
                src="/logo.png"
                alt="RedScribe"
                className="h-14 w-auto object-contain sm:h-20"
              />
              {/* Sweeping crimson laser line */}
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '220%' }}
                transition={{
                  repeat: Infinity,
                  duration: 1.4,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#d9232e]/35 to-transparent"
              />
            </motion.div>

            <div className="mt-6 h-[2px] w-56 overflow-hidden bg-white/10 sm:w-72">
              <div
                className="h-full bg-[#d9232e] transition-all duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="mt-3 font-code text-[11px] tracking-[0.08em] text-[#8e8a82]">
              {BOOT_LOGS[logIndex]}
            </div>
          </div>

          {/* Bottom Counter */}
          <div className="flex items-end justify-between border-t border-white/10 pt-4">
            <span className="font-code text-[10.5px] tracking-[0.14em] text-[#6a665e] uppercase">
              RAW SCANS → CLIENT-READY REPORTS
            </span>
            <div className="font-editorial text-5xl leading-none tracking-tight text-[#f3efe6] sm:text-6xl">
              {String(progress).padStart(2, '0')}
              <span className="text-2xl text-[#d9232e]">%</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
