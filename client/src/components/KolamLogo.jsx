import React from 'react';

export function KolamLogo({ className = 'h-10 w-10', variant = 'badge' }) {
  const isRaw = variant === 'raw';
  const isLight = variant === 'light';

  const strokeMain = isRaw ? '#8C1D13' : isLight ? '#FEF3C7' : '#FFF8EB';
  const strokeAccent = isRaw ? '#B45309' : isLight ? '#FBBF24' : '#FCD34D';
  const dotColor = isRaw ? '#8C1D13' : '#FFFFFF';

  const svg = (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      {/* Outer Pulli (Kolam) cardinal dots */}
      <circle cx="32" cy="5.5" r="2.5" fill={strokeAccent} />
      <circle cx="32" cy="58.5" r="2.5" fill={strokeAccent} />
      <circle cx="5.5" cy="32" r="2.5" fill={strokeAccent} />
      <circle cx="58.5" cy="32" r="2.5" fill={strokeAccent} />

      {/* Diagonal Pulli dots */}
      <circle cx="13.5" cy="13.5" r="2" fill={dotColor} opacity="0.9" />
      <circle cx="50.5" cy="13.5" r="2" fill={dotColor} opacity="0.9" />
      <circle cx="13.5" cy="50.5" r="2" fill={dotColor} opacity="0.9" />
      <circle cx="50.5" cy="50.5" r="2" fill={dotColor} opacity="0.9" />

      {/* Traditional 8-point Sikku Kolam star & petals */}
      <path
        d="M32 9 C42 19, 45 22, 55 32 C45 42, 42 45, 32 55 C22 45, 19 42, 9 32 C19 22, 22 19, 32 9 Z"
        stroke={strokeMain}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M15 15 C27 15, 37 15, 49 15 C49 27, 49 37, 49 49 C37 49, 27 49, 15 49 C15 37, 15 27, 15 15 Z"
        stroke={strokeAccent}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />

      {/* Inner Lotus Kolam */}
      <path
        d="M32 18 C36 25, 39 28, 46 32 C39 36, 36 39, 32 46 C28 39, 25 36, 18 32 C25 28, 28 25, 32 18 Z"
        stroke={strokeMain}
        strokeWidth="2.1"
        fill={isRaw ? 'rgba(140, 29, 19, 0.08)' : 'rgba(255, 248, 235, 0.16)'}
      />

      {/* Sacred center bindu */}
      <circle cx="32" cy="32" r="3.4" fill={strokeAccent} />
    </svg>
  );

  if (variant === 'raw' || variant === 'light') {
    return svg;
  }

  return (
    <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#8C1D13] via-[#6E140B] to-[#4A0D07] p-1.5 shadow-md ring-2 ring-amber-500/50 sm:h-11 sm:w-11">
      {svg}
    </div>
  );
}

export function KolamDivider({ label }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-2 sm:gap-4">
      <div className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent via-sindoor/35 to-sindoor/70" />
      <div className="flex max-w-full items-center gap-2 rounded-full border border-sindoor/20 bg-white/85 px-3 py-1 shadow-sm sm:gap-2.5 sm:px-4">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sindoor" />
        <KolamLogo variant="raw" className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
        {label && (
          <span className="truncate font-serif text-[10px] font-bold uppercase tracking-[0.1em] text-sindoor sm:text-xs sm:tracking-[0.16em]">
            {label}
          </span>
        )}
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sindoor" />
      </div>
      <div className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent via-sindoor/35 to-sindoor/70" />
    </div>
  );
}
