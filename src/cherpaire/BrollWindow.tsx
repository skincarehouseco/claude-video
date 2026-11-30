import React from 'react';
import {Easing, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Drop} from './Icons';
import {C, f, sans, serif, shadow} from './theme';

const ease = Easing.bezier(0.22, 1, 0.36, 1);

// Floating demo window: 7.64–11.72 s ("emulsify" + "minyak & kekotoran terkeluar").
export const WIN = {start: 7.6, end: 11.72, x: 120, y: 236, w: 790, h: 1090};
const SWAP = 9.42; // emulsify -> rinse

/** demo footage crop: B-roll 2 is 1080x1920; we show its top 1080x1490 region scaled to the window. */
const Clip: React.FC<{from: number; to: number; srcStart: number; rate?: number}> = ({from, to, srcStart, rate = 1}) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [f(from), f(from) + 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const scale = WIN.w / 1080;
  // gentle Ken Burns push for life
  const kb = interpolate(frame, [f(from), f(to)], [1.0, 1.05], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <Sequence from={f(from)} durationInFrames={f(to) - f(from)} layout="none">
      <div style={{position: 'absolute', inset: 0, opacity: fadeIn}}>
        <OffthreadVideo
          src={staticFile('cherpaire/broll_demo.mp4')}
          startFrom={f(srcStart)}
          playbackRate={rate}
          muted
          style={{position: 'absolute', left: 0, top: -40 * scale, width: 1080 * scale, height: 1920 * scale, transform: `scale(${kb})`, transformOrigin: '50% 30%'}}
        />
      </div>
    </Sequence>
  );
};

const Pill: React.FC<{at: number; children: React.ReactNode; dark?: boolean}> = ({at, children, dark}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [f(at), f(at) + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        background: dark ? C.cocoa : C.creamA,
        color: dark ? C.cream : C.cocoa,
        borderRadius: 999,
        padding: '10px 22px 11px 14px',
        boxShadow: shadow,
        fontFamily: sans,
        fontWeight: 800,
        fontSize: 34,
        opacity: p,
        transform: `translateY(${(1 - p) * 16}px) scale(${0.92 + 0.08 * p})`,
      }}
    >
      {children}
    </div>
  );
};

export const BrollWindow: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < f(WIN.start) || frame >= f(WIN.end)) return null;
  const sp = spring({frame: frame - f(WIN.start), fps, config: {damping: 17, stiffness: 120, mass: 0.9}});
  const out = interpolate(frame, [f(WIN.end) - 7, f(WIN.end)], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const emulsifyHot = interpolate(frame, [f(8.86), f(8.86) + 6, f(8.86) + 16], [1, 1.08, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const tagSwap = interpolate(frame, [f(SWAP) - 5, f(SWAP)], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <div style={{position: 'absolute', inset: 0, opacity: out}}>
      <div
        style={{
          position: 'absolute',
          left: WIN.x,
          top: WIN.y,
          width: WIN.w,
          height: WIN.h,
          borderRadius: 40,
          overflow: 'hidden',
          boxShadow: '0 24px 60px rgba(46,35,30,0.28)',
          border: `6px solid ${C.cream}`,
          background: C.cream,
          transform: `translateY(${(1 - sp) * 60}px) scale(${0.9 + 0.1 * sp - (1 - out) * 0.04})`,
          opacity: Math.min(1, sp * 1.6),
        }}
      >
        {/* emulsifying on the face — milky residue clearly visible */}
        <Clip from={WIN.start} to={SWAP + 0.2} srcStart={9.95} />
        {/* rinsing it all off — slowed so it ends before the B-roll's burned-in caption at 14.0 s */}
        <Clip from={SWAP} to={WIN.end} srcStart={12.4} rate={0.68} />
      </div>

      {/* top tag (overlaps the window edge, above the B-roll subject's head) */}
      <div style={{position: 'absolute', left: WIN.x + 34, top: WIN.y - 34, opacity: Math.min(1, sp * 1.6) * tagSwap, transform: `scale(${emulsifyHot})`, transformOrigin: '0 50%'}}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: C.cocoa,
            color: C.cream,
            borderRadius: 999,
            padding: '12px 28px 14px 18px',
            boxShadow: shadow,
          }}
        >
          <Drop size={40} color={C.butter} />
          <span style={{fontFamily: serif, fontStyle: 'italic', fontWeight: 600, fontSize: 52, letterSpacing: -0.5, lineHeight: 1}}>emulsify</span>
        </div>
      </div>

      {/* emulsify annotation (what you can see happening in the footage) */}
      <div style={{position: 'absolute', left: WIN.x + 30, top: WIN.y + WIN.h - 96, opacity: tagSwap}}>
        <Pill at={8.05}>
          balm + air <span style={{color: C.rose}}>→</span> jadi milky
        </Pill>
      </div>

      {/* rinse: words from the dialogue */}
      <div style={{position: 'absolute', left: WIN.x + 30, top: WIN.y + WIN.h - 172, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14, opacity: interpolate(frame, [f(WIN.end) - 12, f(WIN.end) - 6], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
        <Pill at={9.98}>
          <Drop size={34} /> minyak
        </Pill>
        <Pill at={10.9}>
          <span style={{width: 34, display: 'inline-flex', justifyContent: 'center', color: C.rose}}>✦</span> segala kekotoran
        </Pill>
      </div>
    </div>
  );
};
