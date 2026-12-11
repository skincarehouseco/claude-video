// Full-screen animated skin cross-section: "moisturizer locks & seals hydration".
// Phase 1 (start → lockAt): water droplets rise through the skin and escape at the surface.
// Phase 2 (lockAt): a golden moisturizer layer slides onto the surface, a padlock pops.
// Phase 3 (sealAt): droplets bounce off the layer and stay in the skin; the skin glows.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {emoji, f, heavy, sans} from '../cherpaire2/theme';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out = Easing.out(Easing.cubic);

// skin block geometry (1080x1920 canvas, kept inside the safe zone)
const X0 = 110;
const X1 = 970;
const W = X1 - X0;
const TOP = 760; // skin surface
const SC = 92; // stratum corneum (brick layer) height
const EPI = 230;
const DER = 300;
const BOTTOM = TOP + SC + EPI + DER;

const DROPS = [
  {x: 190, ph: 0.0},
  {x: 300, ph: 0.55},
  {x: 410, ph: 0.25},
  {x: 520, ph: 0.8},
  {x: 630, ph: 0.4},
  {x: 740, ph: 0.1},
  {x: 850, ph: 0.65},
];

const Drop: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <path
    d="M0 -30 C 12 -12, 20 0, 20 10 A 20 20 0 0 1 -20 10 C -20 0, -12 -12, 0 -30 Z"
    transform={`translate(${x} ${y}) scale(${s})`}
    fill="#5EC8F2"
    stroke="#1E7FB8"
    strokeWidth={3}
    opacity={o}
  />
);

export const SkinInfo: React.FC<{start: number; end: number; lockAt: number; sealAt: number}> = ({start, end, lockAt, sealAt}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < f(start) || frame >= f(end)) return null;
  const t = frame / fps;
  const enter = interpolate(frame, [f(start), f(start) + 8], [0, 1], {...clamp, easing: out});
  const exit = interpolate(frame, [f(end) - 7, f(end)], [1, 0], clamp);
  const lockSp = spring({frame: frame - f(lockAt), fps, config: {damping: 13, stiffness: 120}});
  const sealP = interpolate(t, [sealAt, sealAt + 0.5], [0, 1], {...clamp, easing: out});
  const locked = t >= lockAt;
  const layerY = interpolate(lockSp, [0, 1], [TOP - 260, TOP - 46]);
  const glow = sealP * (0.5 + 0.5 * Math.sin(t * 5));

  // droplets: before the lock they rise from the dermis and escape; after, they rise and bounce under the layer
  const drops = DROPS.map((d, i) => {
    const cyc = 1.5;
    const p = (((t - start) / cyc + d.ph) % 1 + 1) % 1;
    const y0 = BOTTOM - 70;
    if (!locked) {
      const y = interpolate(p, [0, 1], [y0, TOP - 230]);
      const o = interpolate(p, [0, 0.1, 0.72, 1], [0, 1, 1, 0]);
      return <Drop key={i} x={d.x} y={y} o={o} s={interpolate(p, [0.6, 1], [1, 0.7], clamp)} />;
    }
    const stop = TOP + SC + 40;
    const y = interpolate(p, [0, 0.6], [y0, stop], {...clamp, easing: out}) + (p > 0.6 ? Math.sin((p - 0.6) * 18) * 10 * (1 - p) : 0);
    return <Drop key={i} x={d.x} y={y} o={interpolate(p, [0, 0.1], [0, 1], clamp)} />;
  });

  const label = (text: string, at: number, y: number, color: string) => {
    const s = spring({frame: frame - f(at), fps, config: {damping: 12, stiffness: 150}});
    if (frame < f(at)) return null;
    return (
      <div style={{position: 'absolute', left: 0, width: 1080, top: y, textAlign: 'center', fontFamily: heavy, fontWeight: 900, fontSize: 76, color, transform: `scale(${0.6 + 0.4 * s})`, opacity: Math.min(1, s * 1.5), textShadow: '5px 5px 0 #2B1E1A'}}>
        {text}
      </div>
    );
  };

  return (
    <AbsoluteFill style={{opacity: enter * exit, background: 'linear-gradient(180deg, #FFF3E6 0%, #FFE3DA 100%)', transform: `scale(${0.96 + 0.04 * enter})`}}>
      {/* title */}
      <div style={{position: 'absolute', top: 250, left: 0, width: 1080, textAlign: 'center', fontFamily: sans, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: '#C9867A'}}>FUNGSI MOISTURIZER</div>
      {!locked && label('TANPA MOISTURIZER…', start + 0.2, 300, '#E25C7A')}
      {label('LOCK 🔒', lockAt, 300, '#FFC93C')}
      {label('+ SEAL 💧', sealAt, 395, '#5EC8F2')}

      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs>
          <clipPath id="skinclip">
            <rect x={X0} y={TOP - 300} width={W} height={BOTTOM - TOP + 300} rx={40} />
          </clipPath>
          <linearGradient id="gel" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#FFE07A" stopOpacity={0.95} />
            <stop offset="1" stopColor="#F5B700" stopOpacity={0.85} />
          </linearGradient>
        </defs>
        <g clipPath="url(#skinclip)">
          {/* dermis */}
          <rect x={X0} y={TOP + SC + EPI} width={W} height={DER} fill="#F2A99B" />
          {Array.from({length: 5}).map((_, i) => (
            <path key={i} d={`M ${X0} ${TOP + SC + EPI + 50 + i * 52} q 60 -22 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0`} stroke="#E38C7E" strokeWidth={6} fill="none" />
          ))}
          {/* epidermis cells */}
          <rect x={X0} y={TOP + SC} width={W} height={EPI} fill="#F8C9BC" />
          {Array.from({length: 3}).flatMap((_, r) =>
            Array.from({length: 9}).map((__, c) => (
              <ellipse key={`${r}-${c}`} cx={X0 + 50 + c * 96 + (r % 2) * 46} cy={TOP + SC + 42 + r * 74} rx={40} ry={30} fill="#FBD8CD" stroke="#EDB3A4" strokeWidth={3} />
            )),
          )}
          {/* stratum corneum bricks */}
          <rect x={X0} y={TOP} width={W} height={SC} fill="#F0B9A9" />
          {Array.from({length: 2}).flatMap((_, r) =>
            Array.from({length: 10}).map((__, c) => (
              <rect key={`b${r}-${c}`} x={X0 - 40 + c * 96 + (r % 2) * 48} y={TOP + 6 + r * 43} width={88} height={36} rx={8} fill="#FFE5DA" stroke="#E7A897" strokeWidth={3} />
            )),
          )}
          {/* hydration glow once sealed */}
          <rect x={X0} y={TOP + SC} width={W} height={EPI + DER} fill="#5EC8F2" opacity={0.18 * glow} />
          {drops}
          {/* moisturizer layer */}
          {locked && <rect x={X0} y={layerY} width={W} height={46} rx={14} fill="url(#gel)" stroke="#D99A00" strokeWidth={4} />}
        </g>
        <rect x={X0} y={TOP - 300} width={W} height={BOTTOM - TOP + 300} rx={40} fill="none" stroke="#2B1E1A" strokeOpacity={0.12} strokeWidth={4} />
      </svg>

      {/* escaping-water hint before the lock */}
      {!locked && (
        <div style={{position: 'absolute', top: TOP - 250, left: 0, width: 1080, textAlign: 'center', fontFamily: heavy, fontWeight: 900, fontSize: 46, color: '#1E7FB8', opacity: interpolate(t, [start + 0.3, start + 0.6], [0, 1], clamp)}}>
          air keluar <span style={{fontFamily: emoji}}>💨</span>
        </div>
      )}
      {/* padlock on the layer */}
      {locked && (
        <div style={{position: 'absolute', left: 540 - 60, top: layerY - 112, width: 120, textAlign: 'center', fontFamily: emoji, fontSize: 96, transform: `scale(${lockSp})`}}>🔒</div>
      )}
      {/* side tags */}
      <div style={{position: 'absolute', left: X0 + 20, top: TOP + SC + EPI + DER - 64, fontFamily: sans, fontWeight: 800, fontSize: 30, color: '#8A4A3E'}}>KULIT</div>
      {locked && (
        <div style={{position: 'absolute', right: 1080 - X1 + 20, top: layerY + 54, fontFamily: sans, fontWeight: 800, fontSize: 28, color: '#8A5A00', opacity: lockSp}}>moisturizer</div>
      )}
    </AbsoluteFill>
  );
};
