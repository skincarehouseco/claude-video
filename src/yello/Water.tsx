// "Watery" editing for the face-mist moments:
//  - WaterFx: mist spray burst from a point, droplets beading on the lens, cool tint (overlay layer)
//  - RippleDefs / useRipple: SVG displacement filter that makes the footage wobble like water (applied to the base video)
//  - PeaHand: a hand slides in from the edge and a pea-sized drop of yellow gel lands on the fingertip
//  - FaceDots: 8 gel dots pop onto the face (tracked landmarks), then smear away on "spread"
import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {emoji, f} from '../cherpaire2/theme';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out = Easing.out(Easing.cubic);

/* ------------------------------------------------------------------ mist + lens droplets */
export const WaterFx: React.FC<{start: number; end: number; from: [number, number]; dir: number}> = ({start, end, from, dir}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < f(start) || frame >= f(end)) return null;
  const t = frame / fps - start;
  const dur = end - start;
  const fadeOut = interpolate(t, [dur - 0.35, dur], [1, 0], clamp);
  const tint = interpolate(t, [0, 0.2, dur - 0.35, dur], [0, 1, 1, 0], clamp);
  const seed = `${start}`;

  // mist particles: emitted over the first 0.55 s in a cone around `dir` (degrees, 0 = right, 180 = left)
  const parts = Array.from({length: 140}).map((_, i) => {
    const born = random(seed + 'b' + i) * 0.55;
    const age = t - born;
    if (age < 0 || age > 1.1) return null;
    const ang = ((dir + (random(seed + 'a' + i) - 0.5) * 50) * Math.PI) / 180;
    const sp = 700 + random(seed + 's' + i) * 900;
    const dist = sp * (1 - Math.exp(-age * 2.6)) / 2.6;
    const x = from[0] + Math.cos(ang) * dist;
    const y = from[1] + Math.sin(ang) * dist + age * age * 60;
    const r = 10 + random(seed + 'r' + i) * 30 + age * 70;
    const o = interpolate(age, [0, 0.08, 0.6, 1.1], [0, 0.75, 0.45, 0], clamp);
    return <circle key={i} cx={x} cy={y} r={r} fill="#FFFFFF" opacity={o} />;
  });

  // droplets on the lens: appear staggered, slide slowly, refract-ish look
  const drops = Array.from({length: 16}).map((_, i) => {
    const at = 0.1 + random(seed + 'd' + i) * 0.6;
    const p = interpolate(t, [at, at + 0.18], [0, 1], {...clamp, easing: out});
    if (p <= 0) return null;
    const x = 110 + random(seed + 'x' + i) * 860;
    const y0 = 230 + random(seed + 'y' + i) * 1100;
    const r = 14 + random(seed + 'z' + i) * 30;
    const y = y0 + Math.max(0, t - at - 0.3) * (20 + r * 2.2);
    return (
      <g key={i} transform={`translate(${x} ${y}) scale(${p})`} opacity={fadeOut}>
        <ellipse rx={r} ry={r * 1.12} fill="url(#dropFill)" stroke="rgba(255,255,255,0.75)" strokeWidth={2.5} />
        <ellipse cx={-r * 0.32} cy={-r * 0.38} rx={r * 0.28} ry={r * 0.18} fill="#fff" opacity={0.9} transform="rotate(-30)" />
        <ellipse cx={r * 0.25} cy={r * 0.5} rx={r * 0.35} ry={r * 0.12} fill="#fff" opacity={0.35} />
      </g>
    );
  });

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(120,205,255,0.20), rgba(170,230,255,0.10))', opacity: tint, mixBlendMode: 'screen'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id="dropFill" cx="0.4" cy="0.35" r="0.75">
            <stop offset="0" stopColor="rgba(255,255,255,0.10)" />
            <stop offset="0.7" stopColor="rgba(150,215,255,0.22)" />
            <stop offset="1" stopColor="rgba(40,120,190,0.45)" />
          </radialGradient>
          <filter id="mistBlur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>
        <g filter="url(#mistBlur)">{parts}</g>
        {drops}
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ water wobble on the footage */
export const useRipple = (windows: {start: number; end: number}[] | undefined) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const w = windows?.find((r) => t >= r.start && t < r.end);
  if (!w) return {filter: '', defs: null as React.ReactNode};
  const amt = interpolate(t, [w.start, w.start + 0.25, w.end - 0.3, w.end], [0, 1, 1, 0], clamp);
  const scale = 26 * amt;
  const id = 'ripple';
  const defs = (
    <svg width={0} height={0} style={{position: 'absolute'}}>
      <filter id={id} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency={`${0.006 + 0.002 * Math.sin(t * 3)} ${0.012 + 0.003 * Math.cos(t * 2.4)}`} numOctaves={2} seed={Math.floor(t * 12)} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={scale} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
  return {filter: `url(#${id})`, defs};
};

/* ------------------------------------------------------------------ pea-size hand */
export const PeaHand: React.FC<{start: number; end: number; dropAt: number; x: number; y: number}> = ({start, end, dropAt, x, y}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < f(start) || frame >= f(end)) return null;
  const inSp = spring({frame: frame - f(start), fps, config: {damping: 14, stiffness: 110}});
  const outP = interpolate(frame, [f(end) - 8, f(end)], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const dx = (1 - inSp) * -560 + outP * -620;
  const rot = (1 - inSp) * -25 + outP * -20;
  // gel drop falls onto the fingertip, squashes, settles
  const td = frame / fps - dropAt;
  const fall = interpolate(td, [0, 0.22], [-320, 0], {...clamp, easing: Easing.in(Easing.quad)});
  const squash = td < 0.22 ? 1 : 1 + 0.35 * Math.exp(-(td - 0.22) * 9) * Math.cos((td - 0.22) * 30);
  const showDrop = td >= 0;
  const S = 400; // emoji size
  const tipX = x + S * 0.3;
  const tipY = y + S * 0.06;
  return (
    <AbsoluteFill style={{transform: `translateX(${dx}px) rotate(${rot}deg)`, transformOrigin: `${x}px ${y + S}px`}}>
      <div style={{position: 'absolute', left: x, top: y, width: S, height: S, fontFamily: emoji, fontSize: S * 0.86, lineHeight: `${S}px`, textAlign: 'center', filter: 'drop-shadow(0 14px 22px rgba(43,30,26,0.35))'}}>👆</div>
      {showDrop && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <defs>
            <radialGradient id="gelFill" cx="0.38" cy="0.32" r="0.8">
              <stop offset="0" stopColor="#FFF6C2" />
              <stop offset="0.45" stopColor="#FFD84A" />
              <stop offset="1" stopColor="#E3A800" />
            </radialGradient>
          </defs>
          <g transform={`translate(${tipX} ${tipY - 30 + fall}) scale(${1 / Math.sqrt(squash)} ${squash < 1 ? 1 : 1 / squash})`}>
            <ellipse cx={0} cy={0} rx={40 * Math.sqrt(squash)} ry={34} fill="url(#gelFill)" stroke="#C98F00" strokeWidth={3} />
            <ellipse cx={-13} cy={-12} rx={11} ry={7} fill="#fff" opacity={0.85} transform="rotate(-25)" />
          </g>
        </svg>
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ dots on the face */
export type DotsData = {start: number; pts: [number, number][][]};
export const FaceDots: React.FC<{start: number; end: number; spreadAt: number; data: DotsData; step?: number}> = ({start, end, spreadAt, data, step = 0.08}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < f(start) || frame >= f(end)) return null;
  const i = Math.min(Math.max(frame - data.start, 0), data.pts.length - 1);
  const pts = data.pts[i];
  const order = [0, 1, 2, 3, 4, 5, 6, 7];
  const t = frame / fps;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <radialGradient id="dotFill" cx="0.38" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#FFF6C2" />
          <stop offset="0.5" stopColor="#FFD84A" />
          <stop offset="1" stopColor="#E3A800" />
        </radialGradient>
      </defs>
      {order.map((k, n) => {
        const at = start + n * step;
        const s = spring({frame: frame - f(at), fps, config: {damping: 10, stiffness: 180}});
        if (frame < f(at)) return null;
        const sp = interpolate(t, [spreadAt, spreadAt + 0.45], [0, 1], {...clamp, easing: out});
        const [x, y] = pts[k];
        const r = 15 * s;
        return (
          <g key={k} transform={`translate(${x} ${y})`} opacity={1 - sp}>
            <ellipse rx={r * (1 + sp * 2.4)} ry={r * (1 - sp * 0.4)} fill="url(#dotFill)" stroke="#C98F00" strokeWidth={2} />
            <ellipse cx={-r * 0.3} cy={-r * 0.35} rx={r * 0.32} ry={r * 0.2} fill="#fff" opacity={0.85} />
          </g>
        );
      })}
    </svg>
  );
};
