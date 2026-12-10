'use client';

interface ChapterRailProps {
  activeSection: string;
  scrollProgress: number;
  onNavigate: (id: string) => void;
}

const CHAPTERS = [
  { id: 'hero', num: '01', label: 'Workflow' },
  { id: 'signal', num: '02', label: 'Signal' },
  { id: 'enrichment', num: '03', label: 'Enrichment' },
  { id: 'redaction', num: '04', label: 'Redaction' },
  { id: 'formats', num: '05', label: 'Formats' },
  { id: 'signed', num: '06', label: 'Signed' },
];

export function ChapterRail({
  activeSection,
  scrollProgress,
  onNavigate,
}: ChapterRailProps) {
  if (activeSection === 'hero') return null;

  return (
    <aside
      aria-label="Chapter progress"
      className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-4 xl:flex"
    >
      <div className="font-code text-[9.5px] tracking-[0.16em] text-[#6d6961]">
        {String(Math.round(scrollProgress * 100)).padStart(3, '0')}%
      </div>

      <div className="flex flex-col items-end gap-2.5 border-r border-[#141413]/15 pr-3">
        {CHAPTERS.map((ch) => {
          const active = activeSection === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => onNavigate(ch.id)}
              data-cursor-label={ch.num}
              className="group flex items-center gap-2 text-right focus:outline-none"
            >
              <span
                className={`font-code text-[9.5px] tracking-[0.12em] uppercase transition-all duration-200 ${
                  active
                    ? 'translate-x-0 text-[#141413] opacity-100'
                    : 'translate-x-1 text-[#6d6961] opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                }`}
              >
                {ch.label}
              </span>
              <span
                className={`font-code text-[10px] transition-colors ${
                  active
                    ? 'font-semibold text-[#b81d24]'
                    : 'text-[#8c877d] group-hover:text-[#141413]'
                }`}
              >
                {ch.num}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
