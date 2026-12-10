'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink } from 'lucide-react';

interface SampleReportModalProps {
  open: boolean;
  onClose: () => void;
}

export function SampleReportModal({ open, onClose }: SampleReportModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[85vh] w-full max-w-5xl flex-col overflow-hidden rounded-[4px] border border-white/15 bg-[#111] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 bg-[#161616] px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#d9232e]" />
                <span className="font-code text-xs text-[#d5d0c5]">
                  sample_report.pdf
                </span>
              </div>
              <div className="flex items-center gap-3">
                <a
                  href="/sample_report.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-code text-[11px] text-[#a5a096] transition-colors hover:text-white"
                >
                  Open in new tab <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close preview"
                  className="rounded p-1 text-[#a5a096] transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <iframe
              src="/sample_report.pdf"
              title="RedScribe sample report"
              className="h-full w-full flex-1 border-0 bg-[#1a1a1a]"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
