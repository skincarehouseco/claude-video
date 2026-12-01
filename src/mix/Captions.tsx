import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import captions from './captions.json';
import {C, FPS, SANS} from './theme';

type Word = {text: string; start: number; end: number; hl: string};
type Chunk = {start: number; end: number; words: Word[]};

/* Minimal conversational subtitles (reference style): 1-3 words, Montserrat ExtraBold caps, white with
   soft shadow, keywords in yellow (ingredients / good) or red-pink (warnings). The word being spoken
   gets a tiny lift; no bouncing. Sits low in the safe zone, under the chin and clear of the TikTok UI. */
export const Captions: React.FC<{hidden: (frame: number) => boolean; yFor: (frame: number) => number}> = ({hidden, yFor}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (hidden(frame)) return null;
  const chunk = (captions as Chunk[]).find((c) => t >= c.start && t < c.end);
  if (!chunk) return null;
  const inF = (t - chunk.start) * FPS;
  const appear = interpolate(inF, [0, 3], [0.6, 1], {extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        left: 90,
        right: 170,
        top: yFor(frame),
        display: 'flex',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: '0 18px',
        fontFamily: SANS,
        fontWeight: 800,
        fontSize: 54,
        letterSpacing: 0.5,
        textTransform: 'uppercase',
        lineHeight: 1.1,
        opacity: appear,
        transform: `translateY(${(1 - appear) * 10}px)`,
      }}
    >
      {chunk.words.map((w, i) => {
        const active = t >= w.start && t < w.end + 0.05;
        const said = t >= w.start;
        const color = w.hl === 'y' ? C.yellow : w.hl === 'r' ? C.pink : C.white;
        return (
          <span
            key={i}
            style={{
              color,
              opacity: said ? 1 : 0.55,
              transform: `translateY(${active ? -3 : 0}px)`,
              WebkitTextStroke: '9px rgba(25,12,16,0.55)',
              paintOrder: 'stroke fill',
              textShadow: '0 4px 14px rgba(20,10,14,0.5)',
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};
