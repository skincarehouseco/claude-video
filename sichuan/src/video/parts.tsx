import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, SANS, SERIF} from '../theme';
import {PHOTOS} from '../data';

/* Safe zone for TikTok / Reels: keep type inside x 80..910, y 170..1490. */
export const SAFE = {left: 80, right: 170, top: 170, bottom: 430};

export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const fadeIn = (f: number, start: number, dur = 18) => interpolate(f, [start, start + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
export const rise = (f: number, start: number, dist = 40, dur = 24) => interpolate(f, [start, start + dur], [dist, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

/* Gently animated photograph: slow push-in + lateral drift (parallax feel). */
export const KenBurns: React.FC<{id: string; dur: number; from?: number; dir?: number; zoom?: [number, number]}> = ({id, dur, from = 0, dir = 1, zoom = [1.08, 1.2]}) => {
  const f = useCurrentFrame() - from;
  const p = PHOTOS[id];
  const t = Math.max(0, Math.min(1, f / dur));
  const s = zoom[0] + (zoom[1] - zoom[0]) * t;
  const x = dir * (t - 0.5) * 50;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.ink}}>
      <Img src={staticFile('photos/' + p.file)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.focus ?? '50% 50%',
        transform: `scale(${s}) translateX(${x}px)`, willChange: 'transform'}} />
    </AbsoluteFill>
  );
};

/* Crossfading sequence of photos inside one scene. */
export const PhotoSequence: React.FC<{ids: string[]; dur: number; xfade?: number; windowH?: number}> = ({ids, dur, xfade = 24, windowH}) => {
  const f = useCurrentFrame();
  const seg = dur / ids.length;
  const mask = windowH ? `linear-gradient(180deg, #000 0%, #000 ${windowH - 340}px, rgba(0,0,0,0) ${windowH}px)` : undefined;
  return (
    <AbsoluteFill style={windowH ? {height: windowH, WebkitMaskImage: mask, maskImage: mask} : undefined}>
      {ids.map((id, i) => {
        const start = i * seg;
        const o = i === 0 ? 1 : interpolate(f, [start - xfade / 2, start + xfade / 2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        if (f < start - xfade) return null;
        if (i < ids.length - 1 && f > start + seg + xfade) return null;
        return (
          <AbsoluteFill key={id} style={{opacity: o}}>
            <KenBurns id={id} dur={seg + xfade * 2} from={start - xfade} dir={i % 2 ? -1 : 1} />
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

export const currentPhoto = (ids: string[], dur: number, f: number) => ids[Math.min(ids.length - 1, Math.max(0, Math.floor(f / (dur / ids.length))))];

/* Deterministic snowfall overlay, three depth layers. */
export const Snow: React.FC<{count?: number; opacity?: number}> = ({count = 110, opacity = 1}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity}}>
      <svg width={width} height={height}>
        {Array.from({length: count}, (_, i) => {
          const layer = i % 3;
          const r = [1.6, 2.6, 4.2][layer] * (0.7 + random('r' + i) * 0.6);
          const speed = [0.9, 1.6, 2.6][layer];
          const y = ((random('y' + i) * (height + 60) + f * speed) % (height + 60)) - 30;
          const sway = Math.sin(f / (40 + random('s' + i) * 40) + i) * (10 + layer * 8);
          const x = (random('x' + i) * width + sway + f * 0.25) % width;
          return <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={[0.35, 0.55, 0.75][layer]} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const Grad: React.FC<{top?: number; bottom?: number; topH?: number; bottomH?: number}> = ({top = 0.7, bottom = 0.8, topH = 760, bottomH = 1100}) => (
  <>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: topH, background: `linear-gradient(180deg, rgba(12,18,26,${top}) 0%, rgba(12,18,26,${top * 0.55}) 45%, rgba(12,18,26,0) 100%)`}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: bottomH, background: `linear-gradient(0deg, rgba(12,18,26,${bottom}) 0%, rgba(12,18,26,${bottom * 0.75}) 45%, rgba(12,18,26,0) 100%)`}} />
  </>
);

/* Kinetic headline: words rise in with stagger. */
export const KineticText: React.FC<{text: string; start: number; style?: React.CSSProperties; stagger?: number}> = ({text, start, style, stagger = 4}) => {
  const f = useCurrentFrame();
  return (
    <div style={{...style}}>
      {text.split(' ').map((w, i) => (
        <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: fadeIn(f, start + i * stagger, 20), transform: `translateY(${rise(f, start + i * stagger, 34, 26)}px)`}}>
          {w}{' '}
        </span>
      ))}
    </div>
  );
};

export const PhotoCredit: React.FC<{id: string; opacity?: number}> = ({id, opacity = 1}) => {
  const p = PHOTOS[id];
  const tag = p.illustrative ? 'Illustrative image · ' : p.season ? `${p.season[0].toUpperCase() + p.season.slice(1)} photo · ` : '';
  return (
    <div style={{fontFamily: SANS, fontSize: 19, color: 'rgba(255,255,255,0.72)', opacity, letterSpacing: 0.2, textShadow: '0 1px 6px rgba(0,0,0,0.6)'}}>
      {tag}{p.place} · Photo: {p.author}, {p.license}
    </div>
  );
};

export const Glass: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{background: 'rgba(16,24,34,0.52)', border: '1.5px solid rgba(255,255,255,0.18)', borderRadius: 32, backdropFilter: 'blur(18px)',
    boxShadow: '0 24px 60px rgba(0,0,0,0.28)', ...style}}>{children}</div>
);

export const Pill: React.FC<{children: React.ReactNode; gold?: boolean; size?: number; style?: React.CSSProperties}> = ({children, gold, size = 26, style}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: 10, height: size * 1.9, padding: `0 ${size * 0.85}px`, borderRadius: 999, fontFamily: SANS, fontSize: size, fontWeight: 600,
    color: gold ? C.ink : '#fff', background: gold ? '#E9D8B4' : 'rgba(255,255,255,0.14)', border: gold ? 'none' : '1.5px solid rgba(255,255,255,0.32)', whiteSpace: 'nowrap', ...style}}>{children}</div>
);

export {SERIF, SANS, C};
