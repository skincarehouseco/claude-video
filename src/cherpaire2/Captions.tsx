import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {CHUNKS} from '../cherpaire/transcript';
import {C, heavy} from './theme';

/**
 * Reference-style captions: heavy rounded uppercase, white with a dark outline/drop shadow,
 * no background box. Words build on as they are spoken; keywords pop in butter yellow.
 */
const stroke = [
  '0 0 3px rgba(43,30,26,0.9)',
  '0 0 1px rgba(43,30,26,1)',
  '0 4px 0 rgba(43,30,26,0.55)',
  '0 8px 18px rgba(0,0,0,0.35)',
].join(', ');

export const Captions2: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const idx = CHUNKS.findIndex((c, i) => t >= c[0].s && (i === CHUNKS.length - 1 || t < CHUNKS[i + 1][0].s));
  if (idx < 0) return null;
  const chunk = CHUNKS[idx];
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        width: 900,
        bottom: 1920 - 1488,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'flex-end',
        columnGap: 16,
        rowGap: 0,
      }}
    >
      {chunk.map((w, i) => {
        const on = t >= w.s - 0.03;
        const p = interpolate(t, [w.s - 0.03, w.s + 0.09], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <span
            key={i}
            style={{
              fontFamily: heavy,
              fontWeight: 900,
              fontSize: w.key ? 66 : 56,
              lineHeight: 1.1,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
              color: w.key ? C.butter : C.white,
              textShadow: stroke,
              opacity: on ? 1 : 0,
              transform: `translateY(${(1 - p) * 12}px) scale(${0.8 + 0.2 * p + (w.key ? Math.max(0, 1 - Math.abs(p - 0.8) * 3) * 0.06 : 0)})`,
              display: 'inline-block',
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};
