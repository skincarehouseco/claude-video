import React from 'react';
import {C, SANS, SERIF} from '../theme';

/* Stylised route map of the trip area (west Sichuan). Positions use real approximate
   coordinates; the map is schematic, not to scale, and the drawn legs are indicative,
   not the actual road alignment. */

type Stop = {id: string; name: string; lon: number; lat: number; label: 'l' | 'r' | 't' | 'b'};
export const STOPS: Record<string, Stop> = {
  tfu: {id: 'tfu', name: 'Tianfu Airport (TFU)', lon: 104.44, lat: 30.31, label: 'l'},
  chengdu: {id: 'chengdu', name: 'Chengdu', lon: 104.07, lat: 30.66, label: 'r'},
  dujiangyan: {id: 'dujiangyan', name: 'Dujiangyan', lon: 103.62, lat: 31.0, label: 'r'},
  xiling: {id: 'xiling', name: 'Xiling Snow Mountain', lon: 103.21, lat: 30.68, label: 'b'},
  bipenggou: {id: 'bipenggou', name: 'Bipenggou', lon: 102.95, lat: 31.33, label: 'r'},
};

// Legs in travel order, tagged with the day they are driven.
export const LEGS: {from: string; to: string; day: number; bend: number}[] = [
  {from: 'tfu', to: 'chengdu', day: 1, bend: -0.12},
  {from: 'chengdu', to: 'dujiangyan', day: 1, bend: 0.12},
  {from: 'dujiangyan', to: 'chengdu', day: 1, bend: 0.12},
  {from: 'chengdu', to: 'xiling', day: 2, bend: 0.14},
  {from: 'xiling', to: 'dujiangyan', day: 4, bend: 0.16},
  {from: 'dujiangyan', to: 'bipenggou', day: 4, bend: -0.18},
  {from: 'bipenggou', to: 'chengdu', day: 6, bend: -0.2},
  {from: 'chengdu', to: 'tfu', day: 8, bend: -0.12},
];

const B = {lon0: 102.62, lon1: 104.72, lat0: 30.12, lat1: 31.56};

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const LocationMap: React.FC<{
  w: number; h: number; dark?: boolean; progress?: number; highlightDay?: number; pulse?: number;
  showLabels?: boolean; labelSize?: number; pinScale?: number; stopsShown?: string[];
}> = ({w, h, dark, progress = 1, highlightDay, pulse = 0, showLabels = true, labelSize = 26, pinScale = 1, stopsShown}) => {
  const px = 0.06 * w, py = 0.08 * h;
  const P = (lon: number, lat: number) => [px + ((lon - B.lon0) / (B.lon1 - B.lon0)) * (w - 2 * px), py + ((B.lat1 - lat) / (B.lat1 - B.lat0)) * (h - 2 * py)];
  const ink = dark ? '#FFFFFF' : C.ink;
  const ridge = dark ? 'rgba(220,235,245,0.32)' : '#B5C8D7';
  const legPath = (l: (typeof LEGS)[number]) => {
    const [x1, y1] = P(STOPS[l.from].lon, STOPS[l.from].lat);
    const [x2, y2] = P(STOPS[l.to].lon, STOPS[l.to].lat);
    const mx = (x1 + x2) / 2 - (y2 - y1) * l.bend, my = (y1 + y2) / 2 + (x2 - x1) * l.bend;
    return {d: `M${x1},${y1} Q${mx},${my} ${x2},${y2}`, len: Math.hypot(x2 - x1, y2 - y1) * 1.08};
  };
  // mountain glyphs west of the Chengdu plain
  const ridges = Array.from({length: 70}, (_, i) => {
    const lon = B.lon0 + rnd(i) * 1.25, lat = B.lat0 + 0.05 + rnd(i + 99) * (B.lat1 - B.lat0 - 0.1);
    const edge = 103.55 + (lat - 30.2) * 0.25; // mountains end roughly along a NE-SW line
    if (lon > edge) return null;
    const [x, y] = P(lon, lat);
    const s = (0.55 + rnd(i + 7) * 0.9) * w * 0.022;
    const near = Object.values(STOPS).some((st) => {
      const [sx, sy] = P(st.lon, st.lat);
      return Math.hypot(sx - x, sy - y) < w * 0.07;
    });
    if (near) return null;
    return <path key={i} d={`M${x - s},${y} L${x - s * 0.15},${y - s * 0.95} L${x + s * 0.2},${y - s * 0.45} L${x + s * 0.4},${y - s * 0.7} L${x + s},${y}`}
      fill="none" stroke={ridge} strokeWidth={w * 0.0022} strokeLinejoin="round" />;
  });
  // Min River (schematic)
  const river = [[103.48, 31.56], [103.56, 31.25], [103.6, 31.02], [103.78, 30.8], [103.9, 30.55], [104.0, 30.3], [104.05, 30.12]].map(([a, b]) => P(a, b));
  const riverD = 'M' + river.map((p) => p.join(',')).join(' L');
  const total = LEGS.length;
  const shown = stopsShown ?? Object.keys(STOPS);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{overflow: 'visible'}}>
      {ridges}
      <path d={riverD} fill="none" stroke={dark ? 'rgba(160,200,230,0.45)' : '#C3D7E6'} strokeWidth={w * 0.004} strokeLinecap="round" strokeLinejoin="round" />
      <text x={P(103.93, 30.5)[0]} y={P(103.93, 30.5)[1]} fill={dark ? 'rgba(200,220,235,0.7)' : '#90A9BC'} fontFamily={SERIF}
        fontStyle="italic" fontSize={labelSize * 0.72} transform={`rotate(62 ${P(103.93, 30.5)[0]} ${P(103.93, 30.5)[1]})`}>Min River</text>
      <text x={P(102.75, 30.32)[0]} y={P(102.75, 30.32)[1]} fill={dark ? 'rgba(200,220,235,0.6)' : '#9AB0C1'} fontFamily={SANS}
        fontSize={labelSize * 0.5} letterSpacing={labelSize * 0.2} fontWeight={600}>QIONGLAI MOUNTAINS</text>
      <text x={P(104.18, 30.95)[0]} y={P(104.18, 30.95)[1]} fill={dark ? 'rgba(200,220,235,0.6)' : '#9AB0C1'} fontFamily={SANS}
        fontSize={labelSize * 0.5} letterSpacing={labelSize * 0.2} fontWeight={600}>CHENGDU PLAIN</text>
      {/* legs */}
      {LEGS.map((l, i) => {
        const {d, len} = legPath(l);
        const t = Math.max(0, Math.min(1, progress * total - i));
        const hl = highlightDay === undefined || highlightDay === l.day;
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={dark ? 'rgba(255,255,255,0.15)' : '#E4ECF2'} strokeWidth={w * 0.004} />
            <path d={d} fill="none" stroke={hl ? (dark ? '#E9D8B4' : C.iceDeep) : (dark ? 'rgba(255,255,255,0.35)' : '#A9BFD0')}
              strokeWidth={w * (hl ? 0.0058 : 0.004)} strokeLinecap="round" strokeDasharray={`${len} ${len}`} strokeDashoffset={len * (1 - t)} />
          </g>
        );
      })}
      {/* KL arrow */}
      {(() => {
        const [x, y] = P(STOPS.tfu.lon, STOPS.tfu.lat);
        const t = Math.max(0, Math.min(1, progress * total - (total - 1)));
        return t > 0.95 ? (
          <g opacity={highlightDay === undefined || highlightDay === 8 ? 1 : 0.45}>
            <path d={`M${x + w * 0.02},${y + h * 0.02} L${x + w * 0.085},${y + h * 0.085}`} stroke={dark ? '#E9D8B4' : C.champagne}
              strokeWidth={w * 0.004} strokeDasharray={`${w * 0.008} ${w * 0.008}`} />
            <text x={x + w * 0.09} y={y + h * 0.125} fill={dark ? '#E9D8B4' : '#7A5E2C'} fontFamily={SANS} fontSize={labelSize * 0.62} fontWeight={600}
              textAnchor="end">to Kuala Lumpur</text>
          </g>
        ) : null;
      })()}
      {/* pins */}
      {Object.values(STOPS).filter((s) => shown.includes(s.id)).map((s) => {
        const [x, y] = P(s.lon, s.lat);
        const r = w * 0.011 * pinScale;
        const lx = s.label === 'l' ? x - r * 2 : s.label === 'r' ? x + r * 2 : x;
        const ly = s.label === 't' ? y - r * 2.4 : s.label === 'b' ? y + r * 3.4 : y + labelSize * 0.34;
        const anchor = s.label === 'l' ? 'end' : s.label === 'r' ? 'start' : 'middle';
        const major = s.id !== 'tfu';
        return (
          <g key={s.id}>
            {pulse > 0 && <circle cx={x} cy={y} r={r * (1.5 + pulse * 2.5)} fill="none" stroke={dark ? '#E9D8B4' : C.iceDeep} strokeWidth={w * 0.002} opacity={1 - pulse} />}
            <circle cx={x} cy={y} r={r * 1.55} fill={dark ? 'rgba(255,255,255,0.18)' : 'rgba(78,120,150,0.16)'} />
            <circle cx={x} cy={y} r={r} fill={major ? (dark ? '#fff' : C.ink) : (dark ? 'rgba(255,255,255,0.7)' : C.mist)} stroke={dark ? C.ink : '#fff'} strokeWidth={r * 0.35} />
            {showLabels && (
              <text x={lx} y={ly} textAnchor={anchor} fill={ink} fontFamily={major ? SERIF : SANS} fontWeight={major ? 700 : 500}
                fontSize={major ? labelSize : labelSize * 0.66} style={{paintOrder: 'stroke'}} stroke={dark ? 'rgba(15,25,35,0.55)' : C.snow}
                strokeWidth={labelSize * 0.22} strokeLinejoin="round">{s.name}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
};
