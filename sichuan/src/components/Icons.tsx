import React from 'react';

// Minimal 24px line icons (stroke-based, no fills) for a calm editorial look.
export type IconName =
  | 'plane' | 'car' | 'didi' | 'cablecar' | 'bus' | 'hotel' | 'panda' | 'mosque' | 'snow' | 'peak'
  | 'pin' | 'tea' | 'lantern' | 'temple' | 'towers' | 'museum' | 'river' | 'info' | 'alert' | 'food'
  | 'prayer' | 'altitude' | 'coin' | 'moon' | 'route' | 'clock' | 'bed' | 'thermo';

const P: Record<IconName, React.ReactNode> = {
  plane: <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />,
  car: (<><path d="M4 16.5V12l1.8-4.6c.3-.8 1-1.4 1.9-1.4h8.6c.9 0 1.6.6 1.9 1.4L20 12v4.5" /><path d="M3.5 12h17v4.5h-17z" /><circle cx="7.5" cy="18" r="1.4" /><circle cx="16.5" cy="18" r="1.4" /><path d="M8 14.2h0M16 14.2h0" /></>),
  didi: (<><path d="M4 15.5V12l1.6-4c.3-.8 1-1.3 1.8-1.3h5.2" /><path d="M3.5 12h11v3.5h-11z" /><circle cx="7" cy="17.3" r="1.3" /><rect x="15" y="4" width="6" height="11" rx="1.4" /><path d="M17.3 12.5h1.4" /></>),
  cablecar: (<><path d="M2.5 4.5 21.5 8" /><path d="M12 6.3V10" /><rect x="6.5" y="10" width="11" height="9.5" rx="2" /><path d="M6.5 14h11M10 10v4M14 10v4" /></>),
  bus: (<><rect x="4.5" y="3.5" width="15" height="15" rx="2.5" /><path d="M4.5 11.5h15M4.5 7h15" /><path d="M7 21v-2.5M17 21v-2.5" /><path d="M8 15h0M16 15h0" /></>),
  hotel: (<><path d="M4 20.5V5.5l8-2.5 8 2.5v15" /><path d="M2.5 20.5h19" /><path d="M10 20.5v-4h4v4" /><path d="M8 8.5h0M12 8.5h0M16 8.5h0M8 12.5h0M12 12.5h0M16 12.5h0" /></>),
  bed: (<><path d="M3 18.5V6.5M3 14.5h18v4M21 14.5v-2.5c0-1.6-1.3-3-3-3h-7v5.5" /><circle cx="7" cy="11.3" r="1.8" /></>),
  panda: (<><circle cx="12" cy="13" r="7" /><circle cx="6.3" cy="6.8" r="2.3" /><circle cx="17.7" cy="6.8" r="2.3" /><ellipse cx="9.3" cy="12.3" rx="1.5" ry="2" transform="rotate(-25 9.3 12.3)" /><ellipse cx="14.7" cy="12.3" rx="1.5" ry="2" transform="rotate(25 14.7 12.3)" /><path d="M11.2 16.2h1.6" /></>),
  mosque: (<><path d="M7 20.5v-6.5c0-2.8 2.2-5 5-6.2 2.8 1.2 5 3.4 5 6.2v6.5" /><path d="M12 7.8V5.5M12 4.2h0" /><path d="M3.5 20.5V10M3.5 8.5h0M20.5 20.5V10M20.5 8.5h0" /><path d="M2 20.5h20" /><path d="M10.5 20.5v-3a1.5 1.5 0 0 1 3 0v3" /></>),
  snow: (<><path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6" /><path d="m9.6 3.8 2.4 2 2.4-2M9.6 20.2l2.4-2 2.4 2M3.4 10.4l3-.4-1-3M20.6 13.6l-3 .4 1 3M3.4 13.6l3 .4-1 3M20.6 10.4l-3-.4 1-3" /></>),
  peak: (<><path d="M2 20.5 9 8l4 6.5 2.5-3.5 6.5 9.5z" /><path d="m7 11.6 2 1.2 2-1.4" /></>),
  pin: (<><path d="M12 21.5s-6.5-6.2-6.5-11.5a6.5 6.5 0 0 1 13 0c0 5.3-6.5 11.5-6.5 11.5Z" /><circle cx="12" cy="10" r="2.4" /></>),
  tea: (<><path d="M4 9.5h12v4.5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" /><path d="M16 11h1.5a2.3 2.3 0 0 1 0 4.6H16" /><path d="M3 21h14" /><path d="M8 3.5c-.8 1 .8 2 0 3M12 3.5c-.8 1 .8 2 0 3" /></>),
  lantern: (<><path d="M12 2.5v2.5M9 5h6" /><path d="M8 5.5c-2.2 1.6-3 3.8-3 6.5s.8 4.9 3 6.5h8c2.2-1.6 3-3.8 3-6.5s-.8-4.9-3-6.5z" /><path d="M12 5.5v13M9 18.5 10 21.5h4l1-3" /></>),
  temple: (<><path d="M2.5 9.5c3 0 6-2 9.5-5.5 3.5 3.5 6.5 5.5 9.5 5.5" /><path d="M5 9.2v2.3h14V9.2" /><path d="M4 14.5c2.5 0 5-1 8-3 3 2 5.5 3 8 3" /><path d="M6.5 14.2v6.3h11v-6.3M10.5 20.5v-3.5h3v3.5" /></>),
  towers: (<><path d="M6 21V6l3-2.5V21M15 21V4l3 2.5V21" /><path d="M2.5 21h19" /><path d="M7.5 9h0M7.5 13h0M7.5 17h0M16.5 9h0M16.5 13h0M16.5 17h0" /></>),
  museum: (<><path d="M3 9.5 12 4l9 5.5z" /><path d="M5 9.5v8M9.7 9.5v8M14.3 9.5v8M19 9.5v8" /><path d="M3 17.5h18M2 20.5h20" /></>),
  river: (<><path d="M2.5 8.5c2.5-2 4.5-2 6.5 0s4.5 2 6.5 0 4.5-2 6.5 0" /><path d="M2.5 13.5c2.5-2 4.5-2 6.5 0s4.5 2 6.5 0 4.5-2 6.5 0" /><path d="M2.5 18.5c2.5-2 4.5-2 6.5 0s4.5 2 6.5 0 4.5-2 6.5 0" /></>),
  info: (<><circle cx="12" cy="12" r="9.5" /><path d="M12 11v6M12 7.5h0" /></>),
  alert: (<><path d="M12 3.5 2.5 20h19z" /><path d="M12 10v4.5M12 17.2h0" /></>),
  food: (<><path d="M6 2.5v7a2 2 0 0 0 4 0v-7M8 2.5v19M8 9.5v12" /><path d="M17.5 21.5V2.5c-2.2 1.2-3.5 4-3.5 7.5v3h3.5" /></>),
  prayer: (<><path d="M19.5 14.5A8 8 0 1 1 10 4.5a6.4 6.4 0 0 0 9.5 10Z" /><path d="m17 4.5.6 1.6 1.7.1-1.3 1 .4 1.7-1.4-.9-1.4.9.4-1.7-1.3-1 1.7-.1z" /></>),
  altitude: (<><path d="M2 20.5 9 9l3.5 5 2.5-3.5 7 10z" /><path d="M17.5 2.5v6M15.3 4.7l2.2-2.2 2.2 2.2" /></>),
  coin: (<><circle cx="12" cy="12" r="9" /><path d="M9 7.5l3 4 3-4M12 11.5v5.5M9.3 12.5h5.4M9.3 14.8h5.4" /></>),
  moon: <path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5Z" />,
  route: (<><circle cx="6" cy="18" r="2.2" /><circle cx="18" cy="6" r="2.2" /><path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8" /></>),
  clock: (<><circle cx="12" cy="12" r="9.5" /><path d="M12 6.5V12l3.5 2" /></>),
  thermo: (<><path d="M10 13.5V5a2 2 0 0 1 4 0v8.5a4 4 0 1 1-4 0Z" /><path d="M12 9v7" /><path d="M17.5 6.5h3M17.5 10h2" /></>),
};

export const Icon: React.FC<{name: IconName; size?: number; color?: string; stroke?: number; style?: React.CSSProperties}> = ({
  name, size = 24, color = 'currentColor', stroke = 1.6, style,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke}
    strokeLinecap="round" strokeLinejoin="round" style={{flexShrink: 0, ...style}}>
    {P[name]}
  </svg>
);

export const transportIcon = (t: string): IconName => {
  const k = t.toLowerCase();
  if (k.includes('didi')) return 'didi';
  if (k.includes('cable')) return 'cablecar';
  if (k.includes('shuttle')) return 'bus';
  if (k.includes('flight')) return 'plane';
  return 'car';
};
