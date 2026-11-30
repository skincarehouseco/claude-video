import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, dropShadow, emoji, f, hand} from './theme';

export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const inE = Easing.bezier(0.6, 0, 0.8, 0.4);

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** visibility window helper: returns entrance spring (0..1+), exit progress (0..1) and whether to render */
export const useWindow = (start: number, end: number, exit = 0.15) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sp = spring({frame: frame - f(start), fps, config: {damping: 12, stiffness: 170, mass: 0.7}});
  const ex = interpolate(frame, [f(end - exit), f(end)], [0, 1], {...clamp, easing: inE});
  return {frame, sp, ex, on: frame >= f(start) && frame < f(end)};
};

/** Animated emoji sticker (Noto Color Emoji) with spring pop + gentle wobble. */
export const Sticker: React.FC<{char: string; start: number; end: number; x: number; y: number; size?: number; rot?: number; wobble?: number}> = ({
  char,
  start,
  end,
  x,
  y,
  size = 140,
  rot = 0,
  wobble = 7,
}) => {
  const {frame, sp, ex, on} = useWindow(start, end);
  if (!on) return null;
  const w = Math.sin((frame - f(start)) / 4.2) * wobble;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        fontFamily: emoji,
        fontSize: size,
        lineHeight: 1,
        transform: `scale(${sp * (1 - ex)}) rotate(${rot + w}deg)`,
        filter: 'drop-shadow(0 10px 16px rgba(43,30,26,0.30))',
      }}
    >
      {char}
    </div>
  );
};

/** Handwritten annotation that "writes on" left-to-right. */
export const HandText: React.FC<{
  text: React.ReactNode;
  start: number;
  end: number;
  x: number;
  y: number;
  size?: number;
  color?: string;
  rot?: number;
  writeDur?: number;
  align?: 'left' | 'center';
  width?: number;
}> = ({text, start, end, x, y, size = 64, color = C.white, rot = -4, writeDur = 0.35, align = 'left', width}) => {
  const frame = useCurrentFrame();
  if (frame < f(start) || frame >= f(end)) return null;
  const w = interpolate(frame, [f(start), f(start + writeDur)], [0, 100], {...clamp, easing: out});
  const ex = interpolate(frame, [f(end) - 4, f(end)], [1, 0], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        textAlign: align,
        fontFamily: hand,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1,
        color,
        textShadow: dropShadow,
        transform: `rotate(${rot}deg)`,
        clipPath: `inset(-40px ${100 - w}% -40px -40px)`,
        opacity: ex,
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

/** Hand-drawn arrow that draws on. `d` is an SVG path in canvas coords; head drawn at the end point. */
export const DrawArrow: React.FC<{d: string; head: [number, number, number]; start: number; end: number; color?: string; width?: number}> = ({
  d,
  head,
  start,
  end,
  color = C.white,
  width = 9,
}) => {
  const frame = useCurrentFrame();
  if (frame < f(start) || frame >= f(end)) return null;
  const p = interpolate(frame, [f(start), f(start) + 8], [0, 1], {...clamp, easing: out});
  const ex = interpolate(frame, [f(end) - 4, f(end)], [1, 0], clamp);
  const L = 900;
  const [hx, hy, ang] = head;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: ex, filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.35))'}}>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
      {p > 0.92 && (
        <path
          d="M -26 -18 L 0 0 L -26 18"
          transform={`translate(${hx} ${hy}) rotate(${ang})`}
          fill="none"
          stroke={color}
          strokeWidth={width}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

/** Full-frame flash (shutter / impact). */
export const Flash: React.FC<{at: number; color?: string; strength?: number; dur?: number}> = ({at, color = '#fff', strength = 0.85, dur = 5}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [f(at), f(at) + dur], [strength, 0], clamp);
  if (frame < f(at) || o <= 0) return null;
  return <div style={{position: 'absolute', inset: 0, background: color, opacity: o}} />;
};

/** Water droplet SVG */
export const Droplet: React.FC<{size?: number; tint?: string}> = ({size = 40, tint = 'rgba(214,240,255,0.92)'}) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 40 52">
    <path d="M20 2 C 20 2, 4 22, 4 33 a16 16 0 0 0 32 0 C 36 22, 20 2, 20 2Z" fill={tint} stroke="rgba(255,255,255,0.95)" strokeWidth={2} />
    <path d="M12 34 a8 8 0 0 0 7 8" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" />
  </svg>
);

/** Golden oil drop */
export const OilDrop: React.FC<{size?: number}> = ({size = 40}) => <Droplet size={size} tint="rgba(244,185,62,0.95)" />;
