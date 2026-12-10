'use client';

import { useEffect, useRef, useState } from 'react';

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [isPointer, setIsPointer] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (isTouch || reduced) return;

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) setVisible(true);

      const target = (e.target as HTMLElement | null)?.closest(
        'a, button, [data-cursor]'
      ) as HTMLElement | null;

      if (target) {
        setIsPointer(true);
        setHoverLabel(target.getAttribute('data-cursor-label'));
      } else {
        setIsPointer(false);
        setHoverLabel(null);
      }
    };

    const onLeave = () => setVisible(false);

    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${
          isPointer ? 1.65 : 1
        })`;
      }
      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(rafId);
    };
  }, [isPointer, visible]);

  if (!visible) return null;

  return (
    <>
      <div
        ref={dotRef}
        className="pointer-events-none fixed left-0 top-0 z-[90] hidden h-2 w-2 rounded-full bg-[#d9232e] md:block"
      />
      <div
        ref={ringRef}
        className={`pointer-events-none fixed left-0 top-0 z-[89] hidden items-center justify-center rounded-full border transition-colors duration-200 md:flex ${
          hoverLabel
            ? 'h-14 w-14 border-[#d9232e]/80 bg-[#d9232e]/15 backdrop-blur-[2px]'
            : isPointer
              ? 'h-9 w-9 border-[#d9232e]/70 bg-[#d9232e]/10'
              : 'h-8 w-8 border-white/25'
        }`}
      >
        {hoverLabel && (
          <span className="font-code text-[8px] font-semibold tracking-[0.12em] text-white uppercase">
            {hoverLabel}
          </span>
        )}
      </div>
    </>
  );
}
