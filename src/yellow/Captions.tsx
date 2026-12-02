import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import captions from './captions.json';
import {C, CX, display, hand, RAIL_W, sec, Txt} from './theme';

type Word = {text: string; start: number; end: number};
type Chunk = {start: number; end: number; words: Word[]};
const CHUNKS = captions as Chunk[];

// Subtitle slot: centred on X=540, max 600px wide (rail band), centred at y=1495 -> never below y≈1575.
const CENTER_Y = 1495;

/** Chunks shown as a bold statement box instead of a regular subtitle */
const STATEMENT: Record<string, true> = {'boleh ke?': true};

export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const chunk = CHUNKS.find((c) => t >= c.start - 0.05 && t < c.end);
  if (!chunk) return null;
  const local = frame - sec(chunk.start - 0.05);
  const enter = spring({frame: local, fps, config: {damping: 14, stiffness: 180, mass: 0.6}});
  const exit = interpolate(sec(chunk.end) - frame, [0, 3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const key = chunk.words.map((w) => w.text).join(' ').toLowerCase();

  if (STATEMENT[key]) {
    // "BOLEH KE?" — editorial box (Anton). width ≈ 427 + padding < 600
    const p = spring({frame: local, fps, config: {damping: 10, stiffness: 230, mass: 0.55}});
    const wig = Math.sin(local / 3) * 6 * Math.max(0, 1 - local / 18);
    return (
      <div style={{position: 'absolute', left: CX - RAIL_W / 2, width: RAIL_W, top: CENTER_Y - 85, height: 170, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
        <Txt
          style={{
            fontFamily: display,
            fontSize: 112,
            lineHeight: 1,
            color: C.white,
            background: C.ink,
            padding: '14px 40px 18px',
            borderRadius: 22,
            boxShadow: '0 12px 30px rgba(42,35,38,0.35)',
            transform: `scale(${0.55 + 0.45 * p}) rotate(${-2 + wig * 0.3}deg)`,
            opacity: Math.min(exit, p * 1.6),
            whiteSpace: 'nowrap',
          }}
        >
          BOLEH KE<span style={{color: C.yellow, display: 'inline-block', transform: `rotate(${wig}deg)`}}>?</span>
        </Txt>
      </div>
    );
  }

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
        transform: `translateY(${(1 - enter) * 16}px) scale(${0.95 + enter * 0.05})`,
      }}
    >
      {/* same subtitle language as the approved edit: Patrick Hand, butter yellow on a frosted cocoa pill */}
      <Txt
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: 15,
          maxWidth: RAIL_W,
          boxSizing: 'border-box',
          padding: '4px 28px 10px',
          borderRadius: 28,
          background: 'rgba(72,50,56,0.55)',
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
                fontFamily: hand,
                fontSize: 64,
                lineHeight: 1.15,
                letterSpacing: 0.5,
                color: active ? C.cream : C.butter,
                opacity: said ? 1 : 0.8,
                display: 'inline-block',
                transform: `translateY(${-bump * 4}px) scale(${1 + bump * 0.05})`,
                textShadow: '0 2px 0 rgba(91,70,54,0.85), 0 4px 14px rgba(40,25,30,0.5)',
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
