import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {measureText} from '@remotion/layout-utils';
import captions from './captions.json';
import {C, CAPTION_Y, FPS, SAFE, SANS} from './theme';

type Word = {text: string; start: number; end: number; hl: string};
type Chunk = {start: number; end: number; words: Word[]};

/* Minimal conversational subtitles (reference style): 1-3 words, Montserrat ExtraBold caps, white with
   soft shadow, keywords in yellow (ingredients / good) or red-pink (warnings). The spoken word gets a tiny lift.
   STRICT SAFE ZONE: always ONE line at y=CAPTION_Y (raised), centred in the safe zone; a long chunk is
   scaled down just enough to fit (base size 54, so most chunks are untouched). */
const BASE = 54;
const GAP = 18;
const MAX_W = SAFE.right - SAFE.left - 24; // 776; stroke + lift margin

const chunkWidth = (c: Chunk, size: number) =>
  c.words.reduce((w, x) => w + measureText({text: x.text.toUpperCase(), fontFamily: SANS, fontSize: size, fontWeight: '800', letterSpacing: '0.5px'}).width, 0) +
  GAP * (c.words.length - 1);

export const Captions: React.FC<{hidden: (frame: number) => boolean}> = ({hidden}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (hidden(frame)) return null;
  const chunk = (captions as Chunk[]).find((c) => t >= c.start && t < c.end);
  if (!chunk) return null;
  const w = chunkWidth(chunk, BASE);
  const size = w > MAX_W ? Math.floor((BASE * MAX_W) / w) : BASE;
  const inF = (t - chunk.start) * FPS;
  const appear = interpolate(inF, [0, 3], [0.6, 1], {extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE.left,
        width: SAFE.right - SAFE.left,
        top: CAPTION_Y + (BASE - size) / 2,
        display: 'flex',
        justifyContent: 'center',
        flexWrap: 'nowrap',
        gap: `0 ${GAP}px`,
        fontFamily: SANS,
        fontWeight: 800,
        fontSize: size,
        letterSpacing: 0.5,
        textTransform: 'uppercase',
        lineHeight: 1.1,
        whiteSpace: 'nowrap',
        opacity: appear,
        transform: `translateY(${(1 - appear) * 10}px)`,
      }}
    >
      {chunk.words.map((x, i) => {
        const active = t >= x.start && t < x.end + 0.05;
        const said = t >= x.start;
        const color = x.hl === 'y' ? C.yellow : x.hl === 'r' ? C.pink : C.white;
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
            {x.text}
          </span>
        );
      })}
    </div>
  );
};
