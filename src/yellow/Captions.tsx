import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, captionFont} from '../theme';
import captions from './captions.json';
import {CX, RAIL_W, sec, Txt} from './theme';

type Word = {text: string; start: number; end: number};
type Chunk = {start: number; end: number; words: Word[]};
const CHUNKS = captions as Chunk[];

// Approved subtitle style (src/Captions.tsx), centred on X=540, max 600 px wide (beside TikTok's right rail).
const CENTER_Y = 1440;

export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const chunk = CHUNKS.find((c) => t >= c.start - 0.05 && t < c.end);
  if (!chunk) return null;
  const local = frame - sec(chunk.start - 0.05);
  const enter = spring({frame: local, fps, config: {damping: 14, stiffness: 180, mass: 0.6}});
  const exit = interpolate(sec(chunk.end) - frame, [0, 3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        left: CX - RAIL_W / 2,
        width: RAIL_W,
        top: CENTER_Y - 85,
        height: 170,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        opacity: Math.min(enter, exit),
        transform: `translateY(${(1 - enter) * 18}px) scale(${0.94 + enter * 0.06})`,
      }}
    >
      <Txt
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: 16,
          maxWidth: RAIL_W,
          boxSizing: 'border-box',
          padding: '6px 30px 12px',
          borderRadius: 30,
          background: 'rgba(72,50,56,0.52)',
          backdropFilter: 'blur(8px)',
          boxShadow: '0 6px 22px rgba(40,25,30,0.25), inset 0 0 0 2px rgba(255,240,166,0.18)',
        }}
      >
        {chunk.words.map((w, i) => {
          const active = t >= w.start - 0.04 && t < w.end + 0.06;
          const said = t >= w.start - 0.04;
          const bump = active ? spring({frame: frame - sec(w.start - 0.04), fps, config: {damping: 10, stiffness: 260, mass: 0.4}}) : 0;
          return (
            <span
              key={i}
              style={{
                fontFamily: captionFont,
                fontWeight: 400,
                fontSize: 66,
                lineHeight: 1.15,
                letterSpacing: 0.5,
                color: active ? C.cream : C.butter,
                opacity: said ? 1 : 0.82,
                display: 'inline-block',
                transform: `translateY(${-bump * 4}px) scale(${1 + bump * 0.06})`,
                textShadow:
                  '0 2px 0 rgba(91,70,54,0.85), 0 -1px 0 rgba(91,70,54,0.5), 1px 0 0 rgba(91,70,54,0.5), -1px 0 0 rgba(91,70,54,0.5), 0 4px 14px rgba(40,25,30,0.55)',
              }}
            >
              {w.text}
            </span>
          );
        })}
      </Txt>
    </div>
  );
};
