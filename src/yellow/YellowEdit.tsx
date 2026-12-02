import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Easing, Freeze, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import captions from './captions.json';
import {Captions} from './Captions';
import {BehindText, FrontOverlays, SWEEP_CUTS} from './Overlays';
import {CUT1, CUT2, DURATION, QCContext, sec, useQC} from './theme';

/* ---------------- camera: same language as the approved edit (src/camera.ts) ---------------- */
// original footage throughout; each shot slowly pushes in / eases out 4%, emphasis push-ins, intro settle
const SHOT_EDGES = [0, CUT1 / 30, CUT2 / 30, DURATION / 30];
const ease = Easing.inOut(Easing.cubic);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const EMPHASIS: [number, number, number][] = [
  [2.78, 3.4, 1.05], // "boleh ke?"
  [7.28, 7.95, 1.04], // "boleh je tau"
  [14.78, 15.85, 1.04], // "toner essence"
  [21.0, 23.4, 1.03], // "elak ... acid"
];
const zoomAt = (t: number) => {
  let i = 0;
  while (i < SHOT_EDGES.length - 2 && t >= SHOT_EDGES[i + 1]) i++;
  const u = clamp01((t - SHOT_EDGES[i]) / (SHOT_EDGES[i + 1] - SHOT_EDGES[i]));
  const base = i % 2 === 0 ? 1 + 0.04 * ease(u) : 1.04 - 0.04 * ease(u);
  let emph = 1;
  for (const [s, e, z] of EMPHASIS) {
    if (t > s - 0.01 && t < e + 0.8) emph = 1 + (z - 1) * ease(clamp01((t - s) / 0.5)) * (1 - ease(clamp01((t - e) / 0.8)));
  }
  const intro = 1 + 0.07 * (1 - ease(clamp01(t / 1.4)));
  return base * emph * intro;
};
const ORIGIN = '50% 34%';
const DISSOLVE = 6;
const cam = (frame: number) => ({transform: `scale(${zoomAt(frame / 30).toFixed(5)})`, transformOrigin: ORIGIN});

const Footage: React.FC<{frame: number}> = ({frame}) => (
  <AbsoluteFill style={cam(frame)}>
    <OffthreadVideo src={staticFile('yellow/main.mp4')} muted style={{width: 1080, height: 1920}} />
  </AbsoluteFill>
);

/** base footage with a soft 6-frame dissolve over each jump cut (approved edit) */
const Camera: React.FC = () => {
  const frame = useCurrentFrame();
  const qc = useQC();
  if (qc) return <AbsoluteFill style={{background: '#000'}} />;
  const cut = [CUT1, CUT2].find((c) => frame >= c && frame < c + DISSOLVE);
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#000'}}>
      <Footage frame={frame} />
      {cut !== undefined && (
        <AbsoluteFill style={{opacity: 1 - ease((frame - cut) / DISSOLVE)}}>
          <Freeze frame={cut - 1}>
            <Footage frame={cut - 1} />
          </Freeze>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** speaker cut-out laid over the footage (same camera) so titles can sit behind her head — no background change */
const BEHIND_RANGES: [number, number][] = [
  [8.2, 10.0],
  [20.95, 23.4],
];
const SpeakerMask: React.FC = () => {
  const frame = useCurrentFrame();
  const qc = useQC();
  const t = frame / 30;
  if (qc || !BEHIND_RANGES.some(([a, b]) => t >= a && t < b)) return null;
  return (
    <AbsoluteFill style={cam(frame)}>
      <Img src={staticFile(`yellow/cut/c_${String(frame).padStart(4, '0')}.webp`)} style={{width: 1080, height: 1920}} />
    </AbsoluteFill>
  );
};

/* ---------------- audio: voice, quiet ducked music bed, SFX (approved edit's sound palette) ---------------- */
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
      return 0.06 * sp + 0.13 * (1 - sp);
    });
  }, []);

type Sfx = [number, string, number];
const SFX: Sfx[] = [
  [0.15, 'sparkle', 0.22],
  [0.35, 'pop', 0.18],
  [1.7, 'pop', 0.16],
  [2.8, 'boing', 0.15],
  ...SWEEP_CUTS.map((s) => [s - 0.35, 'whoosh', 0.15] as Sfx),
  [3.6, 'sparkle', 0.1],
  [4.06, 'pop', 0.2],
  [5.57, 'pop', 0.16],
  [5.66, 'pop', 0.2],
  [7.28, 'ding', 0.2],
  [8.25, 'sparkle', 0.16],
  [10.06, 'pop', 0.2],
  [11.16, 'pop', 0.18],
  [12.48, 'pop', 0.18],
  [13.88, 'sparkle', 0.14],
  [14.78, 'pop', 0.2],
  [16.4, 'sparkle', 0.1],
  [18.08, 'pop', 0.16],
  [18.84, 'pop', 0.16],
  [19.6, 'pop', 0.16],
  [21.0, 'pop', 0.16],
  [21.72, 'oops', 0.2],
  [22.74, 'sparkle', 0.16],
];

const AudioMix: React.FC = () => {
  const vol = useMusicVolume();
  return (
    <>
      <Audio src={staticFile('yellow/voice.wav')} volume={1} />
      <Audio src={staticFile('audio/music.wav')} volume={(f) => vol[Math.min(f, DURATION - 1)] * interpolate(f, [DURATION - 30, DURATION], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      {SFX.map(([at, name, v], i) => (
        <Sequence key={i} from={Math.max(0, sec(at))} durationInFrames={48} layout="none">
          <Audio src={staticFile(`audio/${name}.wav`)} volume={v} />
        </Sequence>
      ))}
    </>
  );
};

/* soft cream fade in / out (approved edit) */
const Fades: React.FC = () => {
  const f = useCurrentFrame();
  const qc = useQC();
  if (qc) return null;
  const o = interpolate(f, [0, 8, DURATION - 12, DURATION], [1, 0, 0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#FFF6EC', opacity: o * 0.9}} />;
};

export const YellowEdit: React.FC<{qc?: boolean}> = ({qc = false}) => (
  <QCContext.Provider value={qc}>
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      <Camera />
      <BehindText />
      <SpeakerMask />
      <FrontOverlays />
      <Captions />
      <Fades />
      {!qc && <AudioMix />}
    </AbsoluteFill>
  </QCContext.Provider>
);
