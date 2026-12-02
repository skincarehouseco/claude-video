import React from 'react';
import {Easing, Img, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, DISPLAY, emoji, SAFE, SAFE_CX, SAFE_W, SANS, TEXT_SHADOW} from './theme';

/* ---------- motion helpers (all short + eased; nothing keeps moving once settled) ---------- */
// crisp entrance: 0 -> 1 over ~5 frames with a small overshoot-free settle
export const useIn = (at: number, len = 5) => {
  const fr = useCurrentFrame();
  return interpolate(fr, [at, at + len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
};
// soft spring for stickers / stamps (single gentle settle)
export const useSpring = (at: number, damping = 14) => {
  const fr = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: fr - at, fps, config: {damping, stiffness: 180, mass: 0.7}});
};
// fade out over the last `len` frames before `end`
export const useOut = (end: number, len = 5) => {
  const fr = useCurrentFrame();
  return interpolate(fr, [end - len, end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
};

export const Abs: React.FC<{x?: number; y: number; w?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode}> = ({
  x = SAFE.left, // strict safe zone: x 80..880, centred on x=480
  y,
  w = SAFE_W,
  center = true,
  style,
  children,
}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, display: 'flex', flexDirection: 'column', alignItems: center ? 'center' : 'flex-start', ...style}}>
    {children}
  </div>
);

/* word that appears on a given frame (reference: words pop in on the spoken syllable) */
export const Word: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, children, style}) => {
  const fr = useCurrentFrame();
  const p = useIn(at, 4);
  if (fr < at) return <span style={{...style, opacity: 0}}>{children}</span>;
  return <span style={{display: 'inline-block', ...style, opacity: p, transform: `translateY(${(1 - p) * 14}px) scale(${0.94 + 0.06 * p})`}}>{children}</span>;
};

export const headline = (size: number, color: string = C.white, weight = 900): React.CSSProperties => ({
  fontFamily: SANS,
  fontWeight: weight,
  fontSize: size,
  lineHeight: 0.98,
  letterSpacing: -1,
  color,
  textTransform: 'uppercase',
  textShadow: TEXT_SHADOW,
  whiteSpace: 'nowrap',
});
export const display = (size: number, color: string = C.yellow): React.CSSProperties => ({
  fontFamily: DISPLAY,
  fontSize: size,
  lineHeight: 0.9,
  letterSpacing: 2,
  color,
  textTransform: 'uppercase',
  textShadow: '0 6px 26px rgba(30,15,20,0.35)',
  whiteSpace: 'nowrap',
});

export const Emoji: React.FC<{name: string; size: number; style?: React.CSSProperties}> = ({name, size, style}) => (
  <Img src={emoji(name)} style={{width: size, height: size, display: 'inline-block', verticalAlign: 'middle', ...style}} />
);

/* reference-style explanatory caption: emoji/✕ + 2 short lines of Montserrat SemiBold, white, shadowed */
export const Explain: React.FC<{at: number; end: number; icon: string; lines: React.ReactNode[]; y?: number}> = ({at, end, icon, lines, y = 1190}) => {
  const fr = useCurrentFrame();
  const p = useIn(at, 5);
  const o = useOut(end, 5);
  if (fr < at || fr >= end) return null;
  return (
    <Abs y={y} style={{opacity: p * o, transform: `translateY(${(1 - p) * 16}px)`}}>
      {lines.map((l, i) => (
        <div
          key={i}
          style={{
            fontFamily: SANS,
            fontWeight: 650,
            fontSize: 46,
            lineHeight: 1.18,
            color: C.white,
            textShadow: '0 3px 12px rgba(20,10,14,0.6), 0 1px 2px rgba(20,10,14,0.6)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          {i === 0 && <Emoji name={icon} size={50} />}
          {l}
        </div>
      ))}
    </Abs>
  );
};

/* reference-style photo pop-up: image with a solid red border + soft shadow */
export const PhotoCard: React.FC<{src: string; x: number; y: number; w: number; h: number; at: number; end: number; rot?: number; border?: string; fit?: 'cover' | 'contain'; pos?: string}> = ({
  src,
  x,
  y,
  w,
  h,
  at,
  end,
  rot = 0,
  border = C.red,
  pos = 'center',
}) => {
  const fr = useCurrentFrame();
  const p = useSpring(at, 16);
  const o = useOut(end, 4);
  if (fr < at || fr >= end) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        border: `9px solid ${border}`,
        borderRadius: 6,
        overflow: 'hidden',
        boxShadow: '0 18px 40px rgba(20,10,14,0.35)',
        background: '#000',
        opacity: Math.min(1, p * 1.5) * o,
        transform: `scale(${0.86 + 0.14 * p}) rotate(${rot}deg)`,
      }}
    >
      <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} />
    </div>
  );
};

/* clean infographic card (warm cream, rounded, subtle shadow) */
export const Card: React.FC<{at: number; end: number; x?: number; y: number; w?: number; h: number; children: React.ReactNode}> = ({at, end, x = SAFE.left, y, w = SAFE_W, h, children}) => {
  const fr = useCurrentFrame();
  const p = useSpring(at, 18);
  const o = useOut(end, 6);
  if (fr < at || fr >= end) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 34,
        background: 'rgba(255,248,240,0.96)',
        boxShadow: '0 20px 50px rgba(30,12,18,0.30), inset 0 0 0 2px rgba(255,255,255,0.7)',
        opacity: Math.min(1, p * 1.4) * o,
        // rises into place from slightly below; never travels past the safe zone / subtitle line
        transform: `translateY(${(1 - p) * 12}px) scale(${0.95 + 0.05 * p})`,
        overflow: 'hidden',
        fontFamily: SANS,
        color: C.ink,
      }}
    >
      {children}
    </div>
  );
};

export const Chip: React.FC<{children: React.ReactNode; bg?: string; color?: string; size?: number; style?: React.CSSProperties}> = ({
  children,
  bg = C.pink,
  color = C.white,
  size = 30,
  style,
}) => (
  <span
    style={{
      fontFamily: SANS,
      fontWeight: 800,
      fontSize: size,
      letterSpacing: 1,
      textTransform: 'uppercase',
      background: bg,
      color,
      padding: `${size * 0.22}px ${size * 0.6}px`,
      borderRadius: 999,
      whiteSpace: 'nowrap',
      display: 'inline-block',
      ...style,
    }}
  >
    {children}
  </span>
);

export const Tick: React.FC<{ok: 'yes' | 'no' | 'warn'; size?: number}> = ({ok, size = 44}) => (
  <Emoji name={ok === 'yes' ? 'check' : ok === 'no' ? 'cross' : 'warn'} size={size} />
);

/* MEME INSERT (house rule): big + centred over the talent's head/upper body (~50-70% of frame width), no border /
   frame / stickers, punchy pop-in (overshoot in 5 frames) and a 3-frame snap-out, held ~0.8-1.5 s.
   STRICT SAFE ZONE: w*1.06 (pop overshoot) must stay <= 800, centred on x=480, and the meme ends above the
   subtitle line (y≈1336) so the subtitles always stay readable. */
export const MemePop: React.FC<{src: string; at: number; end: number; w: number; h: number; y: number; cx?: number; rot?: number; pos?: string; label?: React.ReactNode}> = ({
  src,
  at,
  end,
  w,
  h,
  y,
  cx = SAFE_CX,
  rot = 0,
  pos = 'center',
  label,
}) => {
  const fr = useCurrentFrame();
  if (fr < at || fr >= end) return null;
  const sIn = interpolate(fr, [at, at + 3, at + 5], [0.55, 1.06, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const sOut = interpolate(fr, [end - 3, end], [1, 0.88], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const o = interpolate(fr, [at, at + 2], [0, 1], {extrapolateRight: 'clamp'}) * interpolate(fr, [end - 3, end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: cx - w / 2, top: y, width: w, opacity: o, transform: `scale(${sIn * sOut}) rotate(${rot}deg)`, transformOrigin: '50% 60%'}}>
      {label && (
        <div style={{display: 'flex', justifyContent: 'center', marginBottom: 14, fontFamily: SANS, fontWeight: 900, fontSize: 46, color: C.white, textShadow: TEXT_SHADOW, whiteSpace: 'nowrap'}}>
          {label}
        </div>
      )}
      <Img src={src} style={{display: 'block', width: w, height: h, objectFit: 'cover', objectPosition: pos, borderRadius: 14, boxShadow: '0 22px 50px rgba(15,8,10,0.45)'}} />
    </div>
  );
};
