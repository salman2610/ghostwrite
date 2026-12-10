'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowRight, FileText, Terminal, LogIn, UserPlus } from 'lucide-react';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (id: string) => void;
  onOpenSample: () => void;
}

const COMMANDS = [
  { id: 'hero', group: 'Chapters', label: '01 / Workflow & Raw Scans', hint: 'Jump to section' },
  { id: 'signal', group: 'Chapters', label: '02 / Signal Isolation', hint: 'Jump to section' },
  { id: 'enrichment', group: 'Chapters', label: '03 / AI Enrichment', hint: 'Jump to section' },
  { id: 'redaction', group: 'Chapters', label: '04 / Declassified Redaction', hint: 'Jump to section' },
  { id: 'formats', group: 'Chapters', label: '05 / PDF, DOCX & Share Link', hint: 'Jump to section' },
  { id: 'signed', group: 'Chapters', label: '06 / Signed & Early Access', hint: 'Jump to section' },
  { id: 'action:pdf', group: 'Actions', label: 'Inspect Sample Report PDF', hint: 'Modal' },
  { id: 'route:/login', group: 'Account', label: 'Sign in to RedScribe', hint: '/login' },
  { id: 'route:/register', group: 'Account', label: 'Create account / Early Access', hint: '/register' },
];

export function CommandPalette({
  open,
  onClose,
  onNavigate,
  onOpenSample,
}: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const filtered = COMMANDS.filter((c) =>
    c.label.toLowerCase().includes(query.toLowerCase())
  );

  const runCommand = (id: string) => {
    onClose();
    setQuery('');
    if (id === 'action:pdf') {
      onOpenSample();
    } else if (id.startsWith('route:')) {
      router.push(id.replace('route:', ''));
    } else {
      onNavigate(id);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[95] flex items-start justify-center bg-black/75 px-4 pt-[14vh] backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-[4px] border border-white/15 bg-[#0d0d0f] shadow-[0_30px_100px_rgba(0,0,0,0.9)]"
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <Search className="h-4 w-4 text-[#d9232e]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to chapter, inspect PDF, or sign in..."
                className="rs-paper-input w-full border-0 bg-transparent font-code text-[13px] text-[#f3efe6] placeholder:text-[#6a665e] focus:outline-none"
              />
              <kbd className="rounded border border-white/15 px-1.5 py-0.5 font-code text-[10px] text-[#78746c]">
                ESC
              </kbd>
            </div>

            <div className="max-h-[340px] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="py-8 text-center font-code text-xs text-[#6a665e]">
                  No matching commands
                </div>
              ) : (
                filtered.map((cmd) => (
                  <button
                    key={cmd.id}
                    type="button"
                    onClick={() => runCommand(cmd.id)}
                    className="group flex w-full items-center justify-between rounded-[2px] px-3 py-2.5 text-left transition-colors hover:bg-white/[0.06]"
                  >
                    <div className="flex items-center gap-3">
                      {cmd.id === 'action:pdf' ? (
                        <FileText className="h-3.5 w-3.5 text-[#d9232e]" />
                      ) : cmd.id === 'route:/login' ? (
                        <LogIn className="h-3.5 w-3.5 text-[#8e8a82]" />
                      ) : cmd.id === 'route:/register' ? (
                        <UserPlus className="h-3.5 w-3.5 text-[#d9232e]" />
                      ) : (
                        <Terminal className="h-3.5 w-3.5 text-[#8e8a82]" />
                      )}
                      <span className="font-code text-[12.5px] text-[#e5e0d5] group-hover:text-white">
                        {cmd.label}
                      </span>
                    </div>
                    <span className="flex items-center gap-1.5 font-code text-[10px] text-[#6a665e] group-hover:text-[#a5a096]">
                      {cmd.hint}
                      <ArrowRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                    </span>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
