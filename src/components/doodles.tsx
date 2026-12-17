import type { SVGProps } from "react";

// Small hand-drawn style decorations. Colors follow the theme tokens.
const base = {
  fill: "none",
  stroke: "var(--primary-deep)",
  strokeWidth: 2.4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

type P = SVGProps<SVGSVGElement>;

export function StrawberryDoodle(props: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...props}>
      <path {...base} fill="var(--berry)" d="M24 44C12 38 7 27 10 19c2-5 8-6 14-4 6-2 12-1 14 4 3 8-2 19-14 25Z" />
      <path {...base} fill="oklch(0.72 0.15 145)" d="M24 16c-3-5-8-6-11-4 2 3 5 5 11 4Zm0 0c3-5 8-6 11-4-2 3-5 5-11 4Zm0 0V8" />
      <path {...base} stroke="var(--card)" d="M18 25v.5M24 29v.5M30 25v.5M21 34v.5M27 35v.5" />
    </svg>
  );
}

export function CherryDoodle(props: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...props}>
      <path {...base} d="M16 30c1-10 6-17 16-22M32 30c-1-8-1-15 0-22" />
      <circle {...base} fill="var(--berry)" cx="15" cy="35" r="8" />
      <circle {...base} fill="var(--berry)" cx="33" cy="35" r="8" />
      <path {...base} fill="oklch(0.72 0.15 145)" d="M32 8c4-4 9-4 12-1-3 4-8 5-12 1Z" />
    </svg>
  );
}

export function CupcakeDoodle(props: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...props}>
      <path {...base} fill="var(--card)" d="M12 27h24l-3 16H15Z" />
      <path {...base} d="M19 28l1 14M24 28v14M29 28l-1 14" />
      <path {...base} fill="var(--secondary)" d="M10 27c-3-5 1-10 6-9 0-6 6-9 10-6 5-2 10 2 9 7 5 0 6 6 3 8Z" />
      <circle {...base} fill="var(--berry)" cx="25" cy="8" r="3.5" />
    </svg>
  );
}

export function WhiskDoodle(props: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...props}>
      <path {...base} d="M30 18C40 8 44 6 43 5s-3 3-13 13Zm0 0" />
      <path {...base} fill="var(--accent)" d="M30 18c-10-2-20 6-24 20 14-4 22-14 24-20Z" />
      <path {...base} d="M30 18C20 22 12 30 6 38M30 18c-4 8-10 14-24 20" />
      <path {...base} strokeWidth={4} d="M32 16l10-10" />
    </svg>
  );
}

export function RollingPinDoodle(props: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...props}>
      <g transform="rotate(-35 24 24)">
        <rect {...base} fill="var(--accent)" x="10" y="18" width="28" height="12" rx="5" />
        <path {...base} strokeWidth={4} d="M3 24h7M38 24h7" />
      </g>
    </svg>
  );
}

export function RibbonDoodle(props: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...props}>
      <path {...base} fill="var(--secondary)" d="M24 22C16 12 6 12 6 20s10 10 18 2Zm0 0c8-10 18-10 18-2s-10 10-18 2Z" />
      <path {...base} fill="var(--secondary)" d="M21 25l-6 16 6-4 3 6 3-6 6 4-6-16" />
      <circle {...base} fill="var(--card)" cx="24" cy="22" r="4" />
    </svg>
  );
}

export function HeartDoodle(props: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...props}>
      <path {...base} fill="var(--secondary)" d="M24 40C10 30 5 22 8 14c3-7 12-7 16 0 4-7 13-7 16 0 3 8-2 16-16 26Z" />
    </svg>
  );
}

export function SparkleDoodle(props: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...props}>
      <path {...base} fill="var(--card)" d="M24 5c2 11 6 15 17 19-11 3-15 8-17 19-2-11-6-16-17-19 11-4 15-8 17-19Z" />
    </svg>
  );
}

export function CakeSliceDoodle(props: P) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...props}>
      <path {...base} fill="var(--card)" d="M6 24l28-10 8 10v14H6Z" />
      <path {...base} fill="var(--secondary)" d="M6 24l28-10 8 10c-4 3-6-1-9 2s-6-2-9 1-6-2-9 0-6 0-9-3Z" />
      <path {...base} d="M6 31h36" />
      <circle {...base} fill="var(--berry)" cx="30" cy="11" r="4" />
    </svg>
  );
}
