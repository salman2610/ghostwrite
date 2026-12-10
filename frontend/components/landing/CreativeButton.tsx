'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Magnetic } from './MagneticButton';

interface CreativeButtonProps {
  href?: string;
  onClick?: () => void;
  label: string;
  variant?: 'primary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  cursorLabel?: string;
  className?: string;
}

export function CreativeButton({
  href,
  onClick,
  label,
  variant = 'primary',
  size = 'md',
  cursorLabel,
  className = '',
}: CreativeButtonProps) {
  const pad =
    size === 'sm'
      ? 'px-4 py-2 text-[12.5px]'
      : size === 'lg'
        ? 'px-8 py-4 text-[13px]'
        : 'px-6 py-3.5 text-[13px]';

  const baseStyles =
    variant === 'primary'
      ? 'bg-[#b81d24] text-white border border-[#141413]/15 shadow-[4px_4px_0px_rgba(20,20,19,0.18)]'
      : 'bg-[#faf8f3] text-[#141413] border border-[#141413]/20 shadow-[3px_3px_0px_rgba(20,20,19,0.1)]';

  const wipeBg =
    variant === 'primary' ? 'bg-[#141413]' : 'bg-[#b81d24]';
  const hoverText = 'group-hover:text-white';

  const inner = (
    <span
      className={`group relative inline-flex items-center gap-2.5 overflow-hidden rounded-[2px] font-sans font-semibold transition-shadow duration-300 hover:shadow-[6px_6px_0px_rgba(20,20,19,0.22)] active:scale-[0.98] ${pad} ${baseStyles} ${className}`}
    >
      {/* Sliding shutter wipe */}
      <span
        aria-hidden="true"
        className={`absolute inset-0 translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 ${wipeBg}`}
      />

      {/* Dual-layer text flip */}
      <span className="relative z-10 flex h-[1.25em] flex-col overflow-hidden">
        <span className="flex items-center gap-2 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full">
          <span>{label}</span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
        </span>
        <span
          aria-hidden="true"
          className={`flex items-center gap-2 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full ${hoverText}`}
        >
          <span>{label}</span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
        </span>
      </span>
    </span>
  );

  return (
    <Magnetic strength={0.2}>
      {href ? (
        <Link href={href} data-cursor-label={cursorLabel} className="inline-block">
          {inner}
        </Link>
      ) : (
        <button
          type="button"
          onClick={onClick}
          data-cursor-label={cursorLabel}
          className="inline-block focus:outline-none"
        >
          {inner}
        </button>
      )}
    </Magnetic>
  );
}
