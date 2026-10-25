import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

function make(paths: React.ReactNode) {
  return ({ size = 16, ...rest }: P) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...rest}>
      {paths}
    </svg>
  );
}

export const I = {
  select: make(<path d="M5 3l14 7-6 1.8L10.5 19z" />),
  hand: make(
    <>
      <path d="M8 13V5.5a1.5 1.5 0 013 0V11" />
      <path d="M11 11V4.5a1.5 1.5 0 013 0V11" />
      <path d="M14 11V6.5a1.5 1.5 0 013 0V14" />
      <path d="M8 13V9.5a1.5 1.5 0 00-3 0V14a7 7 0 007 7h1a6 6 0 006-6v-4.5a1.5 1.5 0 00-3 0" />
    </>,
  ),
  wire: make(
    <>
      <circle cx="5" cy="6" r="2" />
      <circle cx="19" cy="18" r="2" />
      <path d="M7 6h5a2 2 0 012 2v8a2 2 0 002 2h1" />
    </>,
  ),
  plus: make(<path d="M12 5v14M5 12h14" />),
  minus: make(<path d="M5 12h14" />),
  note: make(
    <>
      <path d="M5 4h14v10l-6 6H5z" />
      <path d="M13 20v-6h6" />
    </>,
  ),
  play: make(<path d="M7 4.5v15l12-7.5z" fill="currentColor" />),
  pause: make(
    <>
      <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" />
      <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" />
    </>,
  ),
  step: make(
    <>
      <path d="M5 5v14l10-7z" fill="currentColor" />
      <path d="M19 5v14" />
    </>,
  ),
  reset: make(
    <>
      <path d="M4 12a8 8 0 108-8 8.5 8.5 0 00-6 2.5L4 8" />
      <path d="M4 4v4h4" />
    </>,
  ),
  fit: make(<path d="M4 9V5a1 1 0 011-1h4M15 4h4a1 1 0 011 1v4M20 15v4a1 1 0 01-1 1h-4M9 20H5a1 1 0 01-1-1v-4" />),
  share: make(
    <>
      <path d="M12 3v12" />
      <path d="M8 7l4-4 4 4" />
      <path d="M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6" />
    </>,
  ),
  home: make(
    <>
      <path d="M4 11l8-7 8 7" />
      <path d="M6 9.5V20h12V9.5" />
    </>,
  ),
  search: make(
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </>,
  ),
  chevron: make(<path d="M9 6l6 6-6 6" />),
  chevronDown: make(<path d="M6 9l6 6 6-6" />),
  schematic: make(
    <>
      <path d="M3 8h4M3 16h4M15 12h6" />
      <path d="M7 5h4a7 7 0 010 14H7z" />
    </>,
  ),
  iso: make(
    <>
      <path d="M12 3l8 4.5-8 4.5-8-4.5z" />
      <path d="M4 12l8 4.5 8-4.5" />
      <path d="M4 16.5L12 21l8-4.5" />
    </>,
  ),
  cube: make(
    <>
      <path d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4z" />
      <path d="M12 12l8-4.6M12 12L4 7.4M12 12v9.2" />
    </>,
  ),
  board: make(
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <rect x="8" y="9" width="6" height="6" rx="0.5" />
      <path d="M8 11H5M8 13H5M14 11h3v-3M14 13h5" />
      <circle cx="17" cy="7" r="0.8" fill="currentColor" />
    </>,
  ),
  sound: make(
    <>
      <path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z" />
      <path d="M16 9a4 4 0 010 6M18.5 6.5a7.5 7.5 0 010 11" />
    </>,
  ),
  mute: make(
    <>
      <path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z" />
      <path d="M16.5 9.5l5 5M21.5 9.5l-5 5" />
    </>,
  ),
  globe: make(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" />
    </>,
  ),
  trash: make(
    <>
      <path d="M4 7h16M10 11v6M14 11v6" />
      <path d="M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3" />
    </>,
  ),
  rotate: make(
    <>
      <path d="M20 12a8 8 0 11-3-6.2" />
      <path d="M20 4v5h-5" />
    </>,
  ),
  copy: make(
    <>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2" />
    </>,
  ),
  chip: make(
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
    </>,
  ),
  cut: make(
    <>
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="18" r="3" />
      <path d="M8.2 15.8L19 4M15.8 15.8L5 4" />
    </>,
  ),
  paste: make(
    <>
      <path d="M9 4h6v3H9z" />
      <path d="M15 5h2a2 2 0 012 2v12a2 2 0 01-2 2H7a2 2 0 01-2-2V7a2 2 0 012-2h2" />
    </>,
  ),
  tag: make(
    <>
      <path d="M3 12V4h8l10 10-8 8z" />
      <circle cx="7.5" cy="8.5" r="1.5" />
    </>,
  ),
  edit: make(
    <>
      <path d="M4 20h4L19 9a2.8 2.8 0 00-4-4L4 16z" />
    </>,
  ),
  check: make(<path d="M5 12.5l4.5 4.5L19 7" />),
  x: make(<path d="M6 6l12 12M18 6L6 18" />),
  keyboard: make(
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="2" />
      <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10" />
    </>,
  ),
  download: make(
    <>
      <path d="M12 4v11M7.5 10.5L12 15l4.5-4.5" />
      <path d="M5 19h14" />
    </>,
  ),
  upload: make(
    <>
      <path d="M12 15V4M7.5 8.5L12 4l4.5 4.5" />
      <path d="M5 19h14" />
    </>,
  ),
  layers: make(
    <>
      <path d="M12 3l9 5-9 5-9-5z" />
      <path d="M3 13l9 5 9-5" />
    </>,
  ),
  flask: make(
    <>
      <path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 006 21h12a1.7 1.7 0 001.5-2.5L14 9V3" />
      <path d="M7 15h10" />
    </>,
  ),
  arrowRight: make(<path d="M5 12h14M13 6l6 6-6 6" />),
  arrowLeft: make(<path d="M19 12H5M11 6l-6 6 6 6" />),
  waves: make(<path d="M2 15h3V8h4v8h4V8h4v7h5" />),
  table: make(
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 10h18M3 15h18M10 4v16" />
    </>,
  ),
  code: make(<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />),
  snail: make(
    <>
      <path d="M3 18h13a5 5 0 005-5V8" />
      <circle cx="11" cy="12" r="5" />
      <path d="M11 12a1.8 1.8 0 113 1" />
      <path d="M19 8l-1-3M21 8l1-3" />
    </>,
  ),
  route: make(
    <>
      <circle cx="5" cy="18" r="2" />
      <circle cx="19" cy="6" r="2" />
      <path d="M7 18h5a3 3 0 000-6H9a3 3 0 010-6h8" />
    </>,
  ),
  sparkle: make(<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" />),
  lock: make(
    <>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 018 0v3" />
    </>,
  ),
  panel: make(
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16" />
    </>,
  ),
  more: make(
    <>
      <circle cx="5" cy="12" r="1" fill="currentColor" />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
      <circle cx="19" cy="12" r="1" fill="currentColor" />
    </>,
  ),
  alignLeft: make(<path d="M4 4v16M8 7h10M8 12h6M8 17h12" />),
  alignCenterV: make(<path d="M12 4v16M6 7h12M8 12h8M5 17h14" />),
  alignTop: make(<path d="M4 4h16M7 8v10M12 8v6M17 8v12" />),
  alignMiddle: make(<path d="M4 12h16M7 6v12M12 8v8M17 5v14" />),
  distributeH: make(<path d="M4 4v16M20 4v16M10 8h4v8h-4z" />),
  distributeV: make(<path d="M4 4h16M4 20h16M8 10h8v4H8z" />),
  map: make(
    <>
      <path d="M9 4L3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5z" />
      <path d="M9 4v13.5M15 6.5V20" />
    </>,
  ),
  book: make(
    <>
      <path d="M4 5.5A1.5 1.5 0 015.5 4H11v15H5.5A1.5 1.5 0 004 20.5z" />
      <path d="M20 5.5A1.5 1.5 0 0018.5 4H13v15h5.5a1.5 1.5 0 011.5 1.5z" />
    </>,
  ),
  factory: make(
    <>
      <path d="M3 20V10l5 3V10l5 3V10l5 3V5h3v15z" />
      <path d="M7 17h2M12 17h2M17 17h1" />
    </>,
  ),
  terminal: make(
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M7 9l3 3-3 3M12 15h5" />
    </>,
  ),
  redo: make(
    <>
      <path d="M15 5l4 4-4 4" />
      <path d="M19 9H9.5a5.5 5.5 0 000 11H13" />
    </>,
  ),
  undo: make(
    <>
      <path d="M9 5L5 9l4 4" />
      <path d="M5 9h9.5a5.5 5.5 0 010 11H11" />
    </>,
  ),
  grid: make(
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
    </>,
  ),
  filePlus: make(
    <>
      <path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" />
      <path d="M14 3v5h5M12 11v6M9 14h6" />
    </>,
  ),
  folder: make(<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />),
  eye: make(
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.8" />
    </>,
  ),
  sun: make(
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </>,
  ),
  moon: make(<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z" />),
  monitor: make(
    <>
      <rect x="3" y="4.5" width="18" height="12" rx="1.5" />
      <path d="M9 20h6M12 16.5V20" />
    </>,
  ),
  help: make(
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.6 9.4a2.5 2.5 0 014.8.9c0 1.7-2.4 2.2-2.4 3.7" />
      <path d="M12 17h.01" />
    </>,
  ),
  teach: make(
    <>
      <rect x="3.5" y="4" width="17" height="11" rx="1.5" />
      <path d="M8 19.5l2.5-4.5M16 19.5l-2.5-4.5M7 8.5h5M7 11.5h8" />
    </>,
  ),
};

export function Logo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className="brand-mark" aria-hidden="true">
      <rect width="32" height="32" rx="6" fill="var(--forge-paint-logo)" />
      <path d="M9.5 9.5h6a6.5 6.5 0 010 13h-6z" fill="none" stroke="var(--bg)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M5 13h4.5M5 19h4.5" stroke="var(--bg)" strokeWidth="2" strokeLinecap="round" />
      <path d="M22 16h5" stroke="var(--sig-high)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
