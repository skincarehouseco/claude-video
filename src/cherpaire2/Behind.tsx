import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, condensed, f, serif} from './theme';

const out = Easing.bezier(0.16, 1, 0.3, 1);
const inE = Easing.bezier(0.6, 0, 0.8, 0.4);

/**
 * Giant word whose letters rise up (staggered) from a hidden baseline, so they appear to
 * emerge from behind the speaker; they sink back down on exit. Rendered BETWEEN the base
 * footage and the masked subject layer, so the silhouette occludes them.
 */
const RisingWord: React.FC<{
  text: string;
  start: number;
  end: number;
  top: number; // glyph box top (px)
  size: number;
  color: string;
  stagger?: number;
  left?: number;
  width?: number;
  shadow?: string;
  slam?: boolean; // scale-slam entrance instead of rise
  pulseAt?: number;
  pulseColor?: string;
  letterSpacing?: number;
}> = ({text, start, end, top, size, color, stagger = 0.035, left = 40, width = 1000, shadow, slam, pulseAt, pulseColor, letterSpacing = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < f(start) - 1 || frame >= f(end)) return null;
  const letters = text.split('');
  const pulse = pulseAt !== undefined ? interpolate(frame, [f(pulseAt), f(pulseAt) + 4, f(pulseAt) + 14], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  const pulseOn = pulseAt !== undefined && frame >= f(pulseAt);
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left,
        width,
        height: size * 1.05,
        overflow: slam ? 'visible' : 'hidden',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        transform: `scale(${1 + pulse * 0.05})`,
      }}
    >
      {letters.map((ch, i) => {
        const s = start + i * stagger;
        const exitS = end - 0.16 - (letters.length - 1 - i) * 0.012;
        const sp = spring({frame: frame - f(s), fps, config: {damping: 14, stiffness: 160, mass: 0.7}});
        const ex = interpolate(frame, [f(exitS), f(exitS) + 5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: inE});
        const y = slam ? 0 : (1 - sp) * size * 1.05 + ex * size * 1.05;
        const sc = slam ? interpolate(frame, [f(s), f(s) + 5], [2.6, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: out}) : 1;
        const blur = slam ? interpolate(frame, [f(s), f(s) + 5], [14, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
        const op = slam ? (frame >= f(s) ? 1 - ex : 0) : 1;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontFamily: condensed,
              fontSize: size,
              lineHeight: 1,
              letterSpacing,
              color: pulseOn && pulseColor ? pulseColor : color,
              textShadow: shadow,
              transform: `translateY(${y}px) scale(${sc})`,
              filter: blur ? `blur(${blur}px)` : undefined,
              opacity: op,
              whiteSpace: 'pre',
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

/** Marker-style red strike drawn across a word (stays behind the speaker with the word). */
const Strike: React.FC<{at: number; end: number; top: number}> = ({at, end, top}) => {
  const frame = useCurrentFrame();
  if (frame < f(at) || frame >= f(end)) return null;
  const p = interpolate(frame, [f(at), f(at) + 6], [0, 1], {extrapolateRight: 'clamp', easing: out});
  const len = 1100;
  return (
    <svg width={1080} height={400} style={{position: 'absolute', left: 0, top}} viewBox="0 0 1080 400">
      <path d="M70 250 C 330 170, 700 150, 1010 90" stroke={C.cocoa} strokeWidth={34} strokeLinecap="round" fill="none" strokeDasharray={len} strokeDashoffset={len * (1 - p)} opacity={0.9} />
      <path d="M70 250 C 330 170, 700 150, 1010 90" stroke="#FF3B5C" strokeWidth={24} strokeLinecap="round" fill="none" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
    </svg>
  );
};

const softShadow = '0 10px 40px rgba(43,30,26,0.30)';

export const BehindText: React.FC = () => {
  const frame = useCurrentFrame();
  // "double" serif fades in above CLEANSE
  const dbl = interpolate(frame, [f(0.18), f(0.18) + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: out});
  const dblOut = interpolate(frame, [f(1.86), f(1.98)], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* 1) HOOK — "double CLEANSE" tucked behind the head */}
      {frame < f(1.98) && (
        <div
          style={{
            position: 'absolute',
            top: 176,
            left: 0,
            width: 1020,
            textAlign: 'center',
            fontFamily: serif,
            fontStyle: 'italic',
            fontSize: 190,
            lineHeight: 1,
            color: C.blush,
            textShadow: '0 4px 0 rgba(236,77,140,0.55), 0 10px 30px rgba(43,30,26,0.35)',
            opacity: dbl * dblOut,
            transform: `translateX(${(1 - dbl) * -60}px) rotate(-4deg)`,
          }}
        >
          double
        </div>
      )}
      <RisingWord text="CLEANSE" start={0.0} end={1.98} top={352} size={318} color={C.white} shadow={softShadow} letterSpacing={2} />

      {/* 2) YES — slams in behind the head on the punch-in */}
      <RisingWord text="YES" start={2.8} end={4.08} top={150} size={560} color={C.raspberry} slam stagger={0.03} shadow={`8px 8px 0 ${C.cocoa}, 0 18px 50px rgba(43,30,26,0.35)`} letterSpacing={6} />

      {/* 3) EMULSIFY — behind the demo subject's hijab */}
      <RisingWord text="EMULSIFY" start={7.7} end={9.42} top={172} size={300} color={C.white} pulseAt={8.86} pulseColor={C.butter} shadow={softShadow} stagger={0.03} />

      {/* 4) JERAWAT — comedic punch-in moment */}
      <RisingWord text="JERAWAT" start={14.64} end={15.4} top={168} size={300} color={C.raspberry} slam stagger={0.025} shadow={`7px 7px 0 ${C.cocoa}, 0 14px 40px rgba(43,30,26,0.35)`} />
      <Strike at={14.9} end={15.4} top={110} />
    </AbsoluteFill>
  );
};
