import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import captions from './captions.json';
import framing from './framing.json';
import {Captions} from './Captions';
import {BehindText, FrontOverlays} from './Overlays';
import {C, CUT1, CUT2, DURATION, QCContext, sec, useQC} from './theme';

const FR = framing as {scale: number[]; anchor: number[]; both: number[]};
const SCALE = FR.scale;
const cut = (n: number) => staticFile(`yellow/cut/c_${String(Math.max(0, Math.min(DURATION - 1, n))).padStart(4, '0')}.webp`);
const ease = Easing.inOut(Easing.cubic);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/* ---------------- camera for the real-store section (shot 3) ---------------- */
// gentle push-in across the shot + emphasis punch-ins (source seconds)
const EMPHASIS: [number, number, number][] = [
  [14.74, 15.85, 1.02], // "toner essence"
  [21.0, 23.4, 1.03], // "elak ... acid"
];
const zoom3 = (t: number) => {
  const base = 1 + 0.035 * ease(clamp01((t - 8.07) / (23.4 - 8.07)));
  let e = 1;
  for (const [s, en, z] of EMPHASIS) {
    if (t > s - 0.01 && t < en + 0.6) e = 1 + (z - 1) * ease(clamp01((t - s) / 0.45)) * (1 - ease(clamp01((t - en) / 0.6)));
  }
  // settle-in after the cut
  const intro = 1 + 0.05 * (1 - ease(clamp01((t - 8.07) / 0.7)));
  return base * e * intro;
};
const CAM3_ORIGIN = '50% 33%';

/* ---------------- clean studio background for the close-up section (shots 1-2) ---------------- */
const StudioBg: React.FC<{frame: number}> = ({frame}) => {
  const d = (k: number, a: number) => Math.sin(frame / k) * a;
  return (
    <AbsoluteFill style={{background: `radial-gradient(120% 80% at 50% 38%, ${C.cream} 0%, #F9E9E4 45%, ${C.blush} 100%)`}}>
      <div style={{position: 'absolute', left: 80 + d(60, 30), top: 140 + d(75, 20), width: 520, height: 520, borderRadius: '50%', background: '#FFE9A8', opacity: 0.45, filter: 'blur(90px)'}} />
      <div style={{position: 'absolute', left: 560 + d(70, 30), top: 980 + d(55, 25), width: 560, height: 560, borderRadius: '50%', background: '#F3B9C6', opacity: 0.5, filter: 'blur(100px)'}} />
      <div style={{position: 'absolute', left: 620 + d(50, 20), top: 160, width: 380, height: 380, borderRadius: '50%', background: '#FFFFFF', opacity: 0.55, filter: 'blur(80px)'}} />
      {/* fine paper grain */}
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'multiply'}}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={3} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Speaker cut-out for frame n in the studio section: bottom-anchored, scaled so her head stays below the title zone. */
const StudioSubject: React.FC<{n: number; opacity?: number}> = ({n, opacity = 1}) => {
  const s = SCALE[n];
  // tiny settle at the start of each shot
  const shotStart = n < CUT1 ? 0 : CUT1;
  const settle = 1 + 0.03 * (1 - ease(clamp01((n - shotStart) / 14)));
  // side-edge softening only when she is scaled down (at full size the edges sit on the frame edge anyway)
  // she is scaled from the frame side her body touches, so that edge stays glued to the frame edge;
  // only when she touches both sides do the edges get a soft fade
  const fw = 9 * clamp01((1 - s * settle) / 0.08) * FR.both[n];
  const ox = (FR.anchor[n] * 100).toFixed(1);
  return (
    <AbsoluteFill style={{opacity, transform: `scale(${(s * settle).toFixed(4)})`, transformOrigin: `${ox}% 100%`}}>
      <Img
        src={cut(n)}
        style={{
          width: 1080,
          height: 1920,
          // soften the frame's side edges so a scaled-down body never shows a hard vertical cut
          WebkitMaskImage: fw > 0.2 ? `linear-gradient(to right, transparent 0%, #000 ${fw}%, #000 ${100 - fw}%, transparent 100%)` : undefined,
          filter: 'drop-shadow(0 24px 40px rgba(90,50,55,0.22))',
        }}
      />
    </AbsoluteFill>
  );
};

const Footage3: React.FC<{frame: number}> = ({frame}) => (
  <AbsoluteFill style={{transform: `scale(${zoom3(frame / 30).toFixed(5)})`, transformOrigin: CAM3_ORIGIN}}>
    <OffthreadVideo src={staticFile('yellow/main.mp4')} muted style={{width: 1080, height: 1920}} />
  </AbsoluteFill>
);
const Subject3: React.FC<{frame: number}> = ({frame}) => (
  <AbsoluteFill style={{transform: `scale(${zoom3(frame / 30).toFixed(5)})`, transformOrigin: CAM3_ORIGIN}}>
    <Img src={cut(frame)} style={{width: 1080, height: 1920}} />
  </AbsoluteFill>
);

/* ---------------- layer stack ---------------- */
const Picture: React.FC<{layer: 'base' | 'subject'}> = ({layer}) => {
  const f = useCurrentFrame();
  const qc = useQC();
  if (qc) return layer === 'base' ? <AbsoluteFill style={{background: '#000'}} /> : null;
  if (f < CUT2) {
    if (layer === 'base') return <StudioBg frame={f} />;
    // 5-frame dissolve between the two studio shots
    const k = f - CUT1;
    return (
      <>
        <StudioSubject n={f} />
        {k >= 0 && k < 5 && <StudioSubject n={CUT1 - 1} opacity={1 - ease(k / 5)} />}
      </>
    );
  }
  if (layer === 'base') return <Footage3 frame={f} />;
  return <Subject3 frame={f} />;
};

/** studio -> real store: the studio look dissolves away over 8 frames with a soft light bloom */
const StoreReveal: React.FC = () => {
  const f = useCurrentFrame();
  const qc = useQC();
  const k = f - CUT2;
  if (qc || k < 0 || k >= 9) return null;
  const o = 1 - ease(k / 9);
  return (
    <>
      <AbsoluteFill style={{opacity: o}}>
        <StudioBg frame={CUT2 - 1} />
        <StudioSubject n={CUT2 - 1} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: C.cream, opacity: 0.35 * Math.sin(Math.PI * (k / 9))}} />
    </>
  );
};

/* ---------------- audio ---------------- */
type Chunk = {start: number; end: number; words: {start: number; end: number}[]};
const useMusicVolume = () =>
  useMemo(() => {
    const speaking = new Array(DURATION).fill(0);
    (captions as Chunk[]).forEach((c) =>
      c.words.forEach((w) => {
        for (let f = sec(w.start - 0.15); f <= sec(w.end + 0.25); f++) if (f >= 0 && f < DURATION) speaking[f] = 1;
      }),
    );
    return speaking.map((_, f) => {
      let s = 0;
      let k = 0;
      for (let j = f - 12; j <= f + 12; j++) if (j >= 0 && j < DURATION) (s += speaking[j]), k++;
      const sp = s / k;
      return 0.045 * sp + 0.09 * (1 - sp); // very low bed: voice stays dominant
    });
  }, []);

type Sfx = [number, string, number];
const SFX: Sfx[] = [
  [0.02, 'whoosh', 0.12],
  [0.3, 'impact', 0.22],
  [1.66, 'bubble', 0.2],
  [2.8, 'click', 0.22],
  [2.84, 'pop', 0.2],
  [3.4, 'whoosh', 0.13],
  [4.04, 'pop', 0.18],
  [5.4, 'click', 0.14],
  [5.72, 'bubble', 0.2],
  [7.05, 'click', 0.14],
  [7.28, 'ding', 0.18],
  [7.95, 'whoosh', 0.14],
  [8.26, 'impact', 0.18],
  [10.04, 'bubble', 0.18],
  [11.14, 'bubble', 0.18],
  [12.46, 'bubble', 0.18],
  [13.88, 'sparkle', 0.14],
  [14.76, 'impact', 0.16],
  [16.4, 'click', 0.16],
  [18.06, 'pop', 0.16],
  [18.82, 'pop', 0.16],
  [19.58, 'pop', 0.16],
  [20.98, 'impact', 0.22],
  [21.72, 'nope', 0.2],
  [22.74, 'sparkle', 0.14],
];

const AudioMix: React.FC = () => {
  const vol = useMusicVolume();
  return (
    <>
      <Audio src={staticFile('yellow/voice.wav')} volume={1} />
      <Audio src={staticFile('audio/music.wav')} volume={(f) => vol[Math.min(f, DURATION - 1)] * interpolate(f, [0, 10, DURATION - 20, DURATION], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      {SFX.map(([at, name, v], i) => (
        <Sequence key={i} from={Math.max(0, sec(at))} durationInFrames={45} layout="none">
          <Audio src={staticFile(`audio/${name}.wav`)} volume={v} />
        </Sequence>
      ))}
    </>
  );
};

export const YellowEdit: React.FC<{qc?: boolean}> = ({qc = false}) => (
  <QCContext.Provider value={qc}>
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      <Picture layer="base" />
      <BehindText />
      <Picture layer="subject" />
      <StoreReveal />
      <FrontOverlays />
      <Captions />
      {!qc && <AudioMix />}
    </AbsoluteFill>
  </QCContext.Provider>
);
