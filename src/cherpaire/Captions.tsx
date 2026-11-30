import React from 'react';
import {interpolate, Easing, useCurrentFrame} from 'remotion';
import {C, CAPTION_Y, FPS, sans, shadow} from './theme';
import {CHUNKS} from './transcript';

const ease = Easing.bezier(0.22, 1, 0.36, 1);

/**
 * Conversational subtitles: one short phrase at a time on a soft cream pill,
 * sitting on the shirt below the chin (never over the face). Keywords get a
 * butter-yellow highlighter swipe timed to the spoken word.
 */
export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const idx = CHUNKS.findIndex((c, i) => t >= c[0].s && (i === CHUNKS.length - 1 || t < CHUNKS[i + 1][0].s));
  if (idx < 0) return null;
  const chunk = CHUNKS[idx];
  const local = t - chunk[0].s;
  const enter = interpolate(local, [0, 0.16], [0, 1], {extrapolateRight: 'clamp', easing: ease});

  return (
    <div
      style={{
        position: 'absolute',
        top: CAPTION_Y,
        left: 0,
        width: 1080 - 60, // nudged left of centre, away from TikTok's right-hand buttons
        display: 'flex',
        justifyContent: 'center',
        transform: `translateY(-50%) translateY(${(1 - enter) * 10}px) scale(${0.97 + 0.03 * enter})`,
        opacity: enter,
      }}
    >
      <div
        style={{
          background: C.creamA,
          borderRadius: 26,
          padding: '12px 26px 14px',
          boxShadow: shadow,
          fontFamily: sans,
          fontWeight: 700,
          fontSize: 46,
          lineHeight: 1.15,
          letterSpacing: -0.4,
          color: C.cocoa,
          whiteSpace: 'nowrap',
          maxWidth: 840,
        }}
      >
        {chunk.map((w, i) => {
          const spoken = t >= w.s - 0.02;
          const hl = w.key ? interpolate(t, [w.s - 0.02, w.s + 0.18], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease}) : 0;
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                marginRight: i < chunk.length - 1 ? 12 : 0,
                padding: w.key ? '0 6px' : 0,
                borderRadius: 8,
                color: spoken ? C.cocoa : 'rgba(46,35,30,0.55)',
                backgroundImage: w.key ? `linear-gradient(${C.butter}, ${C.butter})` : undefined,
                backgroundRepeat: 'no-repeat',
                backgroundSize: `${hl}% 78%`,
                backgroundPosition: '0 70%',
                fontWeight: w.key ? 800 : 700,
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
