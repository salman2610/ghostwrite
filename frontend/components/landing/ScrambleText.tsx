'use client';

import { useEffect, useState } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#@$%';

interface ScrambleTextProps {
  text: string;
  trigger?: boolean;
  className?: string;
}

export function ScrambleText({
  text,
  trigger = true,
  className = '',
}: ScrambleTextProps) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (!trigger) return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) {
      setDisplay(text);
      return;
    }

    let frame = 0;
    const totalFrames = text.length * 2;
    const id = setInterval(() => {
      frame++;
      const resolved = Math.floor(frame / 2);
      const next = text
        .split('')
        .map((ch, idx) => {
          if (ch === ' ') return ' ';
          if (idx < resolved) return text[idx];
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join('');
      setDisplay(next);
      if (frame >= totalFrames) {
        clearInterval(id);
        setDisplay(text);
      }
    }, 24);

    return () => clearInterval(id);
  }, [text, trigger]);

  return <span className={className}>{display}</span>;
}
