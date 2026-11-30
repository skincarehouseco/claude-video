import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {BrollWindow, WIN} from './BrollWindow';
import {BalmCard, HookCard, StepsCard, WhyCard, YesCard} from './Cards';
import {Captions} from './Captions';
import {C, f} from './theme';

const smooth = Easing.bezier(0.45, 0, 0.55, 1);

// Gentle camera: [seconds, zoom]. Anchored on the face so the head never rises into the top band.
const ZOOM: [number, number][] = [
  [0, 1.0],
  [1.95, 1.045],
  [2.6, 1.045],
  [3.4, 1.0],
  [5.9, 1.035],
  [6.5, 1.0],
  [11.7, 1.0],
  [12.3, 1.015],
  [15.3, 1.065],
];
const ORIGIN = '470px 820px';

const Speaker: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const z = interpolate(t, ZOOM.map((k) => k[0]), ZOOM.map((k) => k[1]), {easing: smooth, extrapolateRight: 'clamp'});
  // soften the speaker behind the floating B-roll window
  const blur = interpolate(t, [WIN.start - 0.05, WIN.start + 0.3, WIN.end - 0.25, WIN.end], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.cream}}>
      <OffthreadVideo
        src={staticFile('cherpaire/main.mp4')}
        muted
        style={{
          width: 1080,
          height: 1920,
          transform: `scale(${z + blur * 0.04})`,
          transformOrigin: ORIGIN,
          filter: blur > 0 ? `blur(${blur * 18}px) brightness(${1 + blur * 0.04})` : undefined,
        }}
      />
      {blur > 0 && <AbsoluteFill style={{background: C.cream, opacity: blur * 0.28}} />}
    </AbsoluteFill>
  );
};

type Sfx = [number, 'pop' | 'whoosh' | 'tap' | 'chime', number];
// Sound design: only on meaningful graphic beats, kept well under the voice.
const SFX: Sfx[] = [
  [0.05, 'pop', 0.35],
  [2.78, 'chime', 0.3],
  [4.14, 'pop', 0.3],
  [4.9, 'tap', 0.3],
  [6.02, 'whoosh', 0.3],
  [6.12, 'pop', 0.28],
  [7.04, 'tap', 0.26],
  [7.52, 'whoosh', 0.38],
  [8.86, 'chime', 0.22],
  [9.36, 'whoosh', 0.2],
  [10.9, 'tap', 0.26],
  [11.6, 'whoosh', 0.28],
  [12.66, 'pop', 0.3],
  [13.84, 'tap', 0.28],
  [14.64, 'tap', 0.28],
];

export const CherpaireEdit: React.FC = () => (
  <AbsoluteFill style={{background: C.cream}}>
    <Speaker />
    <HookCard />
    <YesCard />
    <StepsCard />
    <BalmCard />
    <BrollWindow />
    <WhyCard />
    <Captions />

    <Audio src={staticFile('cherpaire/voice.wav')} />
    <Audio src={staticFile('cherpaire/audio/music.wav')} volume={0.075} />
    {SFX.map(([s, name, vol], i) => (
      <Sequence key={i} from={f(s)} durationInFrames={45} layout="none">
        <Audio src={staticFile(`cherpaire/audio/${name}.wav`)} volume={vol} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
