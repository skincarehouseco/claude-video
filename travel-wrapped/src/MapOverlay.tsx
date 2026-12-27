import React from 'react';
import countries from './data/countries.json';
import {Cam, V3, add, angle, cross, horizonClamp, mul, norm, project, slerp, vec, visible} from './geo';
import {CHAPTERS, LEGS, Leg, T, chapterAt, place, travel} from './journey';
import {FONT, Flag, INK, clamp, ease, inOut, ramp} from './style';
import {Easing, interpolate} from 'remotion';

const RINGS = Object.fromEntries(Object.entries(countries as unknown as Record<string, [number, number][][]>).map(([k, rs]) => [k, rs.map((r) => r.map(([x, y]) => vec(y, x)))]));
const ringPath = (cam: Cam, ring: V3[]) => {
  if (!ring.some((p) => p[0] * cam.C[0] + p[1] * cam.C[1] + p[2] * cam.C[2] > 1)) return '';
  return 'M' + ring.map((p) => { const q = project(cam, horizonClamp(cam, p)); return `${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join('L') + 'Z';
};

const Tint: React.FC<{cam: Cam; iso: string; o: number; draw: number; gold: boolean}> = ({cam, iso, o, draw, gold}) => {
  if (o <= 0.01) return null;
  const ds = RINGS[iso].map((r) => ringPath(cam, r)).filter(Boolean);
  return (
    <g opacity={o}>
      <path d={ds.join('')} fill={gold ? 'rgba(255,196,84,.62)' : 'rgba(126,196,255,.30)'} stroke={gold ? '#FFD98A' : 'rgba(120,190,255,.85)'} strokeWidth={gold ? 1.5 : 2} strokeLinejoin="round" />
      {draw > 0 && draw < 1 ? ds.slice(0, 6).map((d, i) => (
        <path key={i} d={d} fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" pathLength={1} strokeDasharray="0.16 1" strokeDashoffset={-draw * 0.9} opacity={Math.sin(draw * Math.PI)} />
      )) : null}
    </g>
  );
};

const pos = (n: string) => vec(place(n).lat, place(n).lon);
const arcPoint = (a: V3, b: V3, s: number, side: number): V3 => {
  const w = angle(a, b), g = slerp(a, b, s), hump = Math.sin(Math.PI * s);
  const lateral = norm(cross(a, b));
  return mul(norm(add(g, lateral, side * hump * w * 0.05)), 1 + hump * w * 0.13);
};
const progress = (l: Leg, t: number) => interpolate(t, [l.dep, l.arr], [0, 1], {...clamp, easing: Easing.bezier(0.45, 0.05, 0.35, 1)});

const Arc: React.FC<{cam: Cam; leg: Leg; k: number; o: number; w: number; live: boolean}> = ({cam, leg, k, o, w, live}) => {
  if (k <= 0 || o <= 0.01) return null;
  const a = pos(leg.from), b = pos(leg.to), N = 64;
  let top = '', shadow = '', pen = false, spen = false;
  for (let i = 0; i <= N; i++) {
    const s = (i / N) * k, p = arcPoint(a, b, s, 1);
    if (visible(cam, p)) { const q = project(cam, p); top += `${pen ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`; pen = true; } else pen = false;
    const g = slerp(a, b, s);
    if (visible(cam, g)) { const q = project(cam, g); shadow += `${spen ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`; spen = true; } else spen = false;
  }
  const dash = leg.recorded ? undefined : `${w * 2.6} ${w * 2.2}`;
  return (
    <g opacity={o} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={shadow} stroke="rgba(0,8,24,.35)" strokeWidth={w * 0.8} opacity={live ? 1 : 0.35} />
      <path d={top} stroke={leg.color} strokeWidth={w * 3.4} opacity={0.2} />
      <path d={top} stroke={leg.color} strokeWidth={w} strokeDasharray={dash} />
      <path d={top} stroke="#fff" strokeWidth={w * 0.28} opacity={0.6} strokeDasharray={dash} />
    </g>
  );
};

/** original top-down airliner, nose at -y, about 100 units long */
const Plane = () => (
  <g>
    <path d="M-5 -6 L-52 24 Q-55 26 -55 30 L-55 33 L-5 20Z" fill="#D9DEE6" /><path d="M5 -6 L52 24 Q55 26 55 30 L55 33 L5 20Z" fill="#F3F5F8" />
    <path d="M-3 36 L-20 48 L-20 53 L0 48Z" fill="#CBD2DC" /><path d="M3 36 L20 48 L20 53 L0 48Z" fill="#E9EDF2" />
    <rect x={-28} y={1} width={7} height={15} rx={3.4} fill="#AEB8C6" /><rect x={21} y={1} width={7} height={15} rx={3.4} fill="#C6CEDA" />
    <path d="M0 -52 C5 -49 6.6 -40 6.6 -32 L6.6 26 C6.6 38 3 50 0 55 C-3 50 -6.6 38 -6.6 26 L-6.6 -32 C-6.6 -40 -5 -49 0 -52Z" fill="url(#fus)" />
    <path d="M-3.6 -42 Q0 -46.5 3.6 -42 L3 -39.5 Q0 -42 -3 -39.5Z" fill="#33445E" />
    <path d="M0 32 L1.7 50 L0 56 L-1.7 50Z" fill="#FFB84D" />
  </g>
);

const Traveller: React.FC<{cam: Cam; leg: Leg; t: number}> = ({cam, leg, t}) => {
  if (t < leg.dep - 0.05 || t > leg.arr + 0.12) return null;
  const k = progress(leg, t), a = pos(leg.from), b = pos(leg.to);
  const p = arcPoint(a, b, k, 1);
  if (!visible(cam, p)) return null;
  const q = project(cam, p);
  const show = Math.min(ramp(t, leg.dep - 0.05, leg.dep + 0.2), 1 - ramp(t, leg.arr - 0.12, leg.arr + 0.12));
  if (leg.mode === 'dot') return (
    <g transform={`translate(${q.x} ${q.y})`} opacity={show}>
      <circle r={34} fill={leg.color} opacity={0.22} /><circle r={19} fill={leg.color} opacity={0.5} /><circle r={10} fill="#fff" />
    </g>
  );
  // lay the sprite in the local ground plane so it tilts with the globe
  const e = 0.004, fwd = norm(add(arcPoint(a, b, Math.min(1, k + e), 1), arcPoint(a, b, Math.max(0, k - e), 1), -1));
  const up = norm(p), right = norm(cross(fwd, up));
  const unit = 0.01, f = project(cam, add(p, fwd, unit)), r = project(cam, add(p, right, unit));
  const fx = f.x - q.x, fy = f.y - q.y, rx = r.x - q.x, ry = r.y - q.y;
  const m = Math.max(Math.hypot(fx, fy), Math.hypot(rx, ry));
  const s = ((1.0 + 0.75 * Math.sin(Math.PI * k)) * (0.35 + 0.65 * show)) / m;
  return (
    <g opacity={show}>
      <g transform={`matrix(${rx * s} ${ry * s} ${-fx * s} ${-fy * s} ${q.x + 10} ${q.y + 26})`} opacity={0.28}><path d="M0 -52 L6 -8 L55 30 L6 20 L4 40 L20 52 L-20 52 L-4 40 L-6 20 L-55 30 L-6 -8Z" fill="#000814" /></g>
      <g transform={`matrix(${rx * s} ${ry * s} ${-fx * s} ${-fy * s} ${q.x} ${q.y})`}><Plane /></g>
    </g>
  );
};

const firstSeen = (n: string) => n === 'Kuala Lumpur' ? 3.25 : n === 'Chitose' ? 6.55 : LEGS.find((l) => l.to === n)!.arr - 0.12;

const Pin: React.FC<{cam: Cam; name: string; t: number; size: number}> = ({cam, name, t, size}) => {
  const t0 = firstSeen(name), P = pos(name);
  if (t < t0 || !visible(cam, P)) return null;
  const q = project(cam, P), arrivals = LEGS.filter((l) => l.to === name).map((l) => l.arr - 0.1);
  const pulse = [...arrivals, ...(name === 'Kuala Lumpur' ? [3.25] : [])].map((a) => (t - a) / 0.9).filter((u) => u > 0 && u < 1);
  return (
    <g transform={`translate(${q.x} ${q.y})`}>
      {pulse.map((u, i) => <ellipse key={i} rx={12 + 52 * ease(u)} ry={10 + 42 * ease(u)} fill="none" stroke="#fff" strokeWidth={5 * (1 - u)} opacity={1 - u} />)}
      <circle r={size * 2.3} fill="#FFE9B8" opacity={0.25} />
      <circle r={size} fill="#fff" stroke="rgba(10,30,60,.55)" strokeWidth={size * 0.28} />
    </g>
  );
};

const Pill: React.FC<{x: number; y: number; name: string; iso: string; o: number; color: string; scale?: number}> = ({x, y, name, iso, o, color, scale = 1}) => {
  if (o <= 0.01) return null;
  const w = (name.length * 21 + 100) * scale;                       // conservative width, keeps the pill inside the safe area
  const cx = Math.min(910 - w / 2, Math.max(120 + w / 2, x));
  return (
    <div style={{position: 'absolute', left: cx, top: y - 34 * scale, transform: `translate(-50%,-100%) scale(${scale * (0.86 + 0.14 * o)})`, transformOrigin: '50% 100%', opacity: o, display: 'flex', alignItems: 'center', gap: 14, padding: '11px 20px 11px 16px', borderRadius: 18, background: `linear-gradient(${color}40,${color}40), rgba(20,34,52,.52)`, boxShadow: `0 0 26px ${color}55, 0 6px 18px rgba(0,0,0,.25)`, fontFamily: FONT, fontWeight: 650, fontSize: 38, letterSpacing: -0.6, color: INK, whiteSpace: 'nowrap'}}>
      <Flag iso={iso} h={30} />{name}
    </div>
  );
};

const COUNTRY_LABEL: [string, string, string, number, number][] = [ // name, iso, anchor city, dx, dy
  ['Japan', 'JPN', 'Tokyo', 10, 92], ['South Korea', 'KOR', 'Seoul', -60, 0], ['China', 'CHN', 'Chengdu', -20, 0], ['Vietnam', 'VNM', 'Da Lat', 24, 0],
  ['Philippines', 'PHL', 'Cebu', 100, 92], ['Thailand', 'THA', 'Hat Yai', -100, 6], ['Malaysia', 'MYS', 'Melaka', -120, 70], ['Indonesia', 'IDN', 'Bali', -20, 100],
];

export const MapOverlay: React.FC<{cam: Cam; t: number}> = ({cam, t}) => {
  const stats = ramp(t, T.countries - 0.2, T.countries + 0.6);
  const flightsOn = inOut(t, T.flights, T.trips, 0.4, 0.4);
  const listsOn = inOut(t, T.overview, T.end + 0.5, 0.5, 0.6);
  const end = ramp(t, T.end + 0.6, T.end + 1.2);
  const w = 7 - 2.2 * stats;
  const order = [...new Set(travel.destinations.map((d) => d.iso))];
  const isRecordedFlight = (l: Leg) => travel.recordedLegs.some((r) => r.googleSaysFlying && ((r.from === l.from && r.to === l.to && r.month === l.month) || (l.from === 'Kuala Lumpur' && l.to === 'Jakarta' && r.to === 'Jakarta'))) || (l.to === 'Jakarta' && travel.flights.some((f) => f.to === 'Jakarta'));
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs><linearGradient id="fus" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#C9D1DC" /><stop offset=".45" stopColor="#fff" /><stop offset="1" stopColor="#E4E9EF" /></linearGradient></defs>
        {order.map((iso) => {
          // during the journey only the current country is tinted; in the stats they light up one by one and stay lit
          let o = 0, draw = 0;
          CHAPTERS.forEach((c, i) => {
            if (c.place.iso !== iso) return;
            const next = CHAPTERS[i + 1]?.t ?? T.countries;
            o = Math.max(o, inOut(t, c.t - 0.1, next + 0.15, 0.4, 0.35));
            if (t > c.t && t < c.t + 1.1) draw = (t - c.t) / 1.1;
          });
          if (iso === 'MYS') o = Math.max(o, inOut(t, 3.2, 4.4, 0.4, 0.5));
          const lit = T.countries + 0.5 + order.indexOf(iso) * 0.13;
          o = Math.max(o, ramp(t, lit, lit + 0.3) * (1 - 0.7 * flightsOn));
          return <Tint key={iso} cam={cam} iso={iso} o={o} draw={draw} gold={t >= lit} />;
        })}
        {LEGS.map((l) => <Arc key={l.dep} cam={cam} leg={l} k={progress(l, t)} w={w} live={t < l.arr + 0.6} o={(isRecordedFlight(l) ? 1 : 1 - 0.88 * flightsOn) * Math.max(stats, 1 - 0.55 * ramp(t, l.arr + 0.5, l.arr + 1.2))} />)}
        {travel.destinations.map((d) => <Pin key={d.name} cam={cam} name={d.name} t={t} size={10 - 3.4 * stats + 1.4 * end} />)}
        {LEGS.map((l) => <Traveller key={l.dep} cam={cam} leg={l} t={t} />)}
      </svg>
      <div style={{position: 'absolute', inset: 0, background: 'rgb(20,21,25)', opacity: 0.8 * listsOn}} />
      {CHAPTERS.map((c, i) => {
        const p = pos(c.place.name), next = LEGS.find((l) => l.dep > c.leg.arr)?.dep ?? T.countries - 0.2;
        const q = project(cam, p);
        return visible(cam, p) ? <Pill key={i} x={q.x} y={q.y} name={c.place.name} iso={c.place.iso} color={c.leg.color} o={inOut(t, c.t, next + 0.4, 0.3, 0.3)} /> : null;
      })}
      {(() => { // hub label: opening, and each time we pass back through
        const p = pos('Kuala Lumpur'), q = project(cam, p);
        return visible(cam, p) ? <Pill x={q.x} y={q.y} name="Kuala Lumpur" iso="MYS" color="#5AA9FF" o={Math.max(inOut(t, 3.25, 4.35), inOut(t, 7.65, 8.45))} /> : null;
      })()}
      {COUNTRY_LABEL.map(([n, iso, anchor, dx, dy], i) => {
        const q = project(cam, pos(anchor));
        return <Pill key={iso} x={q.x + dx} y={q.y + dy} name={n} iso={iso} color="#5AA9FF" scale={0.74} o={ramp(t, T.end + 1 + i * 0.07, T.end + 1.35 + i * 0.07)} />;
      })}
    </div>
  );
};
export {chapterAt};
