/**
 * 24×24 stroke icons drawn in code (1.75 px stroke, round caps), so no icon font or sprite request
 * is needed and they inherit `currentColor`. Each entry is one or more SVG path `d` strings.
 */
export const ICON_PATHS = {
  today: [
    'M12 3v2',
    'M12 19v2',
    'M4.9 4.9l1.4 1.4',
    'M17.7 17.7l1.4 1.4',
    'M3 12h2',
    'M19 12h2',
    'M4.9 19.1l1.4-1.4',
    'M17.7 6.3l1.4-1.4',
    'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z',
  ],
  dumbbell: ['M6.5 6.5v11', 'M17.5 6.5v11', 'M3.5 9v6', 'M20.5 9v6', 'M6.5 12h11'],
  calendar: [
    'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z',
    'M4 10h16',
    'M8 3v4',
    'M16 3v4',
  ],
  chart: ['M4 20V4', 'M4 20h16', 'M8 16v-4', 'M12 16V8', 'M16 16v-6'],
  target: [
    'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z',
    'M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10z',
    'M12 11a1 1 0 1 0 0 2a1 1 0 1 0 0-2z',
  ],
  pulse: ['M3 12h4l2-5l4 10l2-5h6'],
  user: ['M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8z', 'M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5'],
  check: ['M5 12.5l4.5 4.5L19 7.5'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  plus: ['M12 5v14', 'M5 12h14'],
  chevronRight: ['M9 5l7 7l-7 7'],
  chevronLeft: ['M15 5l-7 7l7 7'],
  sun: [
    'M12 2v2',
    'M12 20v2',
    'M2 12h2',
    'M20 12h2',
    'M5 5l1.4 1.4',
    'M17.6 17.6L19 19',
    'M5 19l1.4-1.4',
    'M17.6 6.4L19 5',
    'M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10z',
  ],
  moon: ['M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z'],
  monitor: ['M3 5h18v11H3z', 'M8 20h8', 'M12 16v4'],
  alert: ['M12 3l9.5 17h-19z', 'M12 10v4', 'M12 17v.01'],
  offline: [
    'M3 3l18 18',
    'M8.5 16.5a5 5 0 0 1 7 0',
    'M5 12.5a10 10 0 0 1 4-2.4',
    'M19 12.5a10 10 0 0 0-2.2-1.6',
    'M2 8.8a15 15 0 0 1 4.2-2.6',
    'M22 8.8A15 15 0 0 0 11 5',
    'M12 20v.01',
  ],
  sparkle: [
    'M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z',
    'M19 17l.6 1.6L21 19l-1.4.4L19 21l-.6-1.6L17 19l1.4-.4z',
  ],
  trash: ['M4 7h16', 'M10 11v6', 'M14 11v6', 'M6 7l1 13h10l1-13', 'M9 7V4h6v3'],
  flame: [
    'M12 21c-3.9 0-6.5-2.6-6.5-6c0-3.6 3-5.6 3.8-9c2.2 1.2 3.4 3 3.7 5c.8-.6 1.3-1.6 1.4-2.8c2.3 1.8 4.1 4.3 4.1 6.8c0 3.4-2.6 6-6.5 6z',
  ],
  info: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', 'M12 11v5', 'M12 8v.01'],
  play: ['M7 5v14l12-7z'],
  pause: ['M8 5v14', 'M16 5v14'],
  lock: ['M6 11h12v9H6z', 'M8.5 11V8a3.5 3.5 0 0 1 7 0v3'],
  search: ['M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14z', 'M20 20l-4-4'],
  library: ['M5 4h4v16H5z', 'M11 4h4v16h-4z', 'M17 5l3.5 1l-3.5 14'],
  share: ['M12 15V3', 'M8 7l4-4l4 4', 'M7 10H5v10h14V10h-2'],
  bell: ['M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z', 'M10 21h4'],
  shield: ['M12 3l7 3v5c0 4.5-3 8-7 10c-4-2-7-5.5-7-10V6z', 'M9 12l2 2l4-4'],
} as const satisfies Record<string, readonly string[]>;

export type IconName = keyof typeof ICON_PATHS;
