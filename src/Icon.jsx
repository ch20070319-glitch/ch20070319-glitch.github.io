import { brandPaths } from './brandPaths.js';

const strokes = {
  arrow: 'M3.5 12h16M13 5.5l6.5 6.5-6.5 6.5',
  external: 'M5.5 18.5l13-13M6.5 5.5h12v12',
  left: 'M14.5 5L7.5 12l7 7',
  right: 'M9.5 5l7 7-7 7',
  down: 'M5 9l7 7 7-7',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M5 5l14 14M5 19L19 5',
  moon: 'M20.9 14A9.1 9.1 0 0 1 10 3.1a9.1 9.1 0 1 0 10.9 10.9Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1.5V4M12 20v2.5M1.5 12H4M20 12h2.5M4.5 4.5l1.8 1.8M17.7 17.7l1.8 1.8M4.5 19.5l1.8-1.8M17.7 6.3l1.8-1.8',
  cloud: 'M7 19h10a4.7 4.7 0 1 0-.7-9.3A6.4 6.4 0 1 0 7 19Z',
  pin: 'M20 10c0 5.7-8 12-8 12S4 15.7 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  mail: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3 7l9 6 9-6',
  copy: 'M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM4 16a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2',
  check: 'M4 12l5 5L20 6',
  expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  repeat: 'M17 1.8L21 6l-4 4.2M21 6H7a4 4 0 0 0-4 4v1m4 11.2L3 18l4-4.2M3 18h14a4 4 0 0 0 4-4v-1',
  repeatOne: 'M18 2l3 3-3 3m3-3H7a4 4 0 0 0-4 4v2m3 11-3-3 3-3m-3 3h14a4 4 0 0 0 4-4v-2M10.5 10l2-1.5v7',
  volume: 'M3 9h4l5-4v14l-5-4H3ZM15.5 8.5a5.5 5.5 0 0 1 0 7M18.4 5.4a9.5 9.5 0 0 1 0 13.2',
  muted: 'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',
  list: 'M3 5h17M3 11h9M3 17h7M18 18V10l4-1.5M18 18a2.8 2.8 0 1 1-5.6 0 2.8 2.8 0 1 1 5.6 0Z',
  search: 'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5',
  note: 'M9 17V5l12-2v12M9 17a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Zm12-2a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
};
const shapes = {
  ...brandPaths,
  play: 'M6 4.4c0-1.1 1.1-1.7 2.1-1.1l12.1 7.5c.9.5.9 1.9 0 2.4L8.1 20.7C7.1 21.3 6 20.7 6 19.6Z',
  pause: 'M5 4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1Zm9 0a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1Z',
  prev: 'M4 5a1.4 1.4 0 0 1 2.8 0v14A1.4 1.4 0 0 1 4 19Zm4 6 10.5-7q1.5-.9 1.5 1v14q0 1.9-1.5 1L8 13q-1.5-1 0-2Z',
  next: 'M20 5a1.4 1.4 0 0 0-2.8 0v14a1.4 1.4 0 0 0 2.8 0Zm-4 6L5.5 4Q4 3.1 4 5v14q0 1.9 1.5 1L16 13q1.5-1 0-2Z',
  star: 'M12 1.6l3.4 6.8 7.6 1.1-5.5 5.3 1.3 7.5-6.8-3.6-6.8 3.6 1.3-7.5L1 9.5l7.6-1.1Z',
};

export function Icon({ name, size = 20, className }) {
  const filled = name in shapes;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className}
      fill={filled ? 'currentColor' : 'none'} stroke={filled ? 'none' : 'currentColor'}
      strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d={filled ? shapes[name] : strokes[name]} />
    </svg>
  );
}

export function IconButton({ icon, label, size, className = '', ...props }) {
  return (
    <button type="button" aria-label={label} title={label} className={'icon-button ' + className} {...props}>
      <Icon name={icon} size={size} />
    </button>
  );
}
