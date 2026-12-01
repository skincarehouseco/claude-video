import React from 'react';
import {Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, inE} from './Kit';
import {C, emoji, f, hand, sans} from './theme';

// Meme pop-ups (V4). Reference-style white-bordered frames that pop in on the dialogue beat.
// Templates from imgflip (personal project use).

const useFramePop = (start: number, end: number) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sp = spring({frame: frame - f(start), fps, config: {damping: 13, stiffness: 150, mass: 0.7}});
  const ex = interpolate(frame, [f(end) - 5, f(end)], [0, 1], {...clamp, easing: inE});
  return {frame, sp, ex, on: frame >= f(start) && frame < f(end)};
};

const frameStyle: React.CSSProperties = {
  position: 'absolute',
  background: '#fff',
  padding: 8,
  boxShadow: '0 14px 34px rgba(0,0,0,0.38)',
};

/** 1.25–1.98 s — "…before cleanser ke?" → Futurama Fry "not sure if…" squint (on the shirt, under the chin). */
const FryMeme: React.FC = () => {
  const {frame, sp, ex, on} = useFramePop(1.25, 1.98);
  if (!on) return null;
  const bob = Math.sin((frame - f(1.25)) / 5) * 3;
  return (
    <div style={{...frameStyle, padding: 10, left: 572, top: 1100 + bob, width: 344, transform: `scale(${sp * (1 - ex * 0.4)}) rotate(${5 + (1 - sp) * 10}deg)`, transformOrigin: '50% 60%', opacity: 1 - ex}}>
      <Img src={staticFile('cherpaire/memes/fry.jpg')} style={{width: 324, height: 232, objectFit: 'cover', objectPosition: '62% 40%', display: 'block'}} />
      <div style={{fontFamily: hand, fontWeight: 700, fontSize: 46, color: C.cocoa, textAlign: 'center', marginTop: 2, lineHeight: 1}}>not sure if...</div>
    </div>
  );
};

/** 12.68–14.52 s — "So that kulit korang…" → Drake Hotline Bling (reject / approve), Malay labels. */
const DrakeMeme: React.FC = () => {
  const {frame, sp, ex, on} = useFramePop(12.68, 14.52);
  if (!on) return null;
  const size = 415;
  const half = size / 2;
  const yes = interpolate(frame, [f(13.25), f(13.25) + 7], [0, 1], clamp);
  const cell: React.CSSProperties = {
    position: 'absolute',
    left: half,
    width: half,
    height: half,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    padding: '0 14px',
    boxSizing: 'border-box',
    fontFamily: sans,
    fontWeight: 800,
    fontSize: 33,
    lineHeight: 1.12,
    color: '#111',
  };
  return (
    <div style={{...frameStyle, padding: 10, left: 640, top: 160, width: size, height: size, transform: `scale(${sp * (1 - ex * 0.4)}) rotate(${4 + (1 - sp) * 10}deg)`, opacity: 1 - ex}}>
      <div style={{position: 'relative', width: size, height: size, overflow: 'hidden'}}>
        <Img src={staticFile('cherpaire/memes/drake.jpg')} style={{width: size, height: size, display: 'block'}} />
        <div style={{...cell, top: 0}}>cuci muka sekali je</div>
        {/* approve row is revealed on the beat */}
        <div style={{position: 'absolute', left: 0, top: half, width: size, height: half, background: '#fff', opacity: 1 - yes}} />
        <div style={{...cell, top: half, opacity: yes, transform: `scale(${0.85 + 0.15 * yes})`}}>
          <span>
            double cleanse + emulsify <span style={{fontFamily: emoji}}>✨</span>
          </span>
        </div>
      </div>
    </div>
  );
};

export const MemeLayer: React.FC = () => (
  <>
    <FryMeme />
    <DrakeMeme />
  </>
);
