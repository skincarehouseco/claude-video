import React from 'react';
import {AbsoluteFill, Audio, Easing, Freeze, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {cameraStyle} from './camera';
import {Captions} from './Captions';
import {Behind, DayNightBg, Front, SUBJECT_RANGES} from './Scenes';
import {DURATION, sfx} from './theme';
import {SafeZoneOverlay} from './SafeZone';

/* input props: showSafeZone = draw the QC overlay (previews only);
   qc = graphics-only on transparent bg (no footage / backgrounds / audio) for the automated bounds check */
export type MixProps = {showSafeZone?: boolean; qc?: boolean};

/* Layer stack (bottom -> top)
   1 footage (original colours, camera reframes)
   2 background replacement (pagi/malam only)
   3 BEHIND: oversized headlines + photo pop-ups that sit behind the talent
   4 masked talent (RobustVideoMatting alpha, same camera transform) — only where layer 2/3 is used
   5 FRONT: explainers, infographics, memes, stamps
   6 captions                                                                                  */

const FREEZE_AT = 425; // "harsh" freeze-frame
const FREEZE_END = 446;
// 0-27: hook close-up re-cropped straight from the 4K original (sharp, and excludes the baked fake-LIVE UI)
const HOOK_END = 27;
const HookClip: React.FC<{src: string; transparent?: boolean}> = ({src, transparent}) => (
  // anchored at the top: a 1.08 push lowers her head so the hook words sit inside the 220 px top margin
  <AbsoluteFill style={{transform: 'scale(1.08)', transformOrigin: '50% 0px'}}>
    <OffthreadVideo src={staticFile(src)} muted transparent={transparent} style={{width: '100%', height: '100%'}} />
  </AbsoluteFill>
);

const Footage: React.FC<{src: string; transparent?: boolean}> = ({src, transparent}) => {
  const fr = useCurrentFrame();
  return (
    <AbsoluteFill style={cameraStyle(fr)}>
      <OffthreadVideo src={staticFile(src)} muted transparent={transparent} style={{width: '100%', height: '100%'}} />
    </AbsoluteFill>
  );
};

const FreezeZoom: React.FC = () => {
  const fr = useCurrentFrame();
  // one deliberate comedic snap-zoom (4 frames), then it holds still
  const s = interpolate(fr, [FREEZE_AT, FREEZE_AT + 4], [1.2, 1.55], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{transform: `scale(${s})`, transformOrigin: '490px 700px', filter: 'saturate(0.75) contrast(1.06)'}}>
      <Freeze frame={FREEZE_AT}>
        <OffthreadVideo src={staticFile('mix/main.mp4')} muted style={{width: '100%', height: '100%'}} />
      </Freeze>
    </AbsoluteFill>
  );
};

// subject tint so the cut-out sits in the replaced pagi/malam light
const subjectFilter = (fr: number) => {
  if (fr >= 478 && fr < 608) {
    const n = interpolate(fr, [540, 550], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return `brightness(${1 - 0.08 * n}) saturate(${1 - 0.06 * n}) sepia(${0.06 * (1 - n)})`;
  }
  return undefined;
};

const captionHidden = (fr: number) => fr < 33 || (fr >= FREEZE_AT && fr < FREEZE_END); // hook headline already carries the words

/* sound design: [frame, file, volume] — selective, synced to visual entrances / punchlines */
const SFX: [number, string, number][] = [
  [11, 'pop', 0.5], // TAK?
  [26, 'whoosh', 0.35], // baked white flash
  [58, 'scratch', 0.5], // MIX?  (wait... really?)
  [88, 'bubble', 0.45], // wave
  [180, 'vineboom', 0.55], // NEVER
  [282, 'winerror', 0.45], // baked red error
  [332, 'click', 0.45], // 01
  [425, 'vineboom', 0.6], // freeze: HARSH
  [462, 'notif', 0.25], // to solve
  [489, 'ding', 0.35], // pagi
  [544, 'sparkle', 0.3], // malam
  [611, 'boing', 0.5], // face-warp gag
  [639, 'pop', 0.45], // 02
  [690, 'bubble', 0.5], // Leo pops in
  [691, 'chaching', 0.45], // very good combo
  [731, 'bubble', 0.4],
  [783, 'bubble', 0.4],
  [833, 'click', 0.45], // 03
  [872, 'suspense', 0.5], // monkey looks away
  [887, 'vineboom', 0.4], // monkey side-eye cut
  [924, 'fastwhoosh', 0.3], // layer stripped
  [969, 'click', 0.45], // 04
  [1003, 'ding', 0.4], // YES
  [1090, 'pop', 0.35], // shield
  [1124, 'whoosh', 0.3], // 05
  [1190, 'click', 0.25],
  [1196, 'click', 0.25],
  [1202, 'click', 0.25],
  [1208, 'sparkle', 0.3], // anything
  [1341, 'scratch', 0.45], // Pablo pops in
  [1343, 'crickets', 0.35],
  [1385, 'pop', 0.5], // Roll Safe pops in
  [1388, 'ding', 0.3],
  [1422, 'shutter', 0.45], // cheat sheet
  [1577, 'click', 0.5], // tekan button follow
  [1604, 'pop', 0.45], // bye
];

export const MixEdit: React.FC<MixProps> = ({showSafeZone = false, qc = false}) => {
  if (qc) {
    return (
      <AbsoluteFill>
        <Behind qc />
        <Front qc />
        <Captions hidden={captionHidden} />
      </AbsoluteFill>
    );
  }
  const fr = useCurrentFrame();
  const subjectOn = SUBJECT_RANGES.some(([a, b]) => fr >= a && fr < b);
  const frozen = fr >= FREEZE_AT && fr < FREEZE_END;
  const hook = fr < HOOK_END;
  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      {hook ? <HookClip src="mix/hook.mp4" /> : frozen ? <FreezeZoom /> : <Footage src="mix/main.mp4" />}
      <DayNightBg />
      <Behind />
      {subjectOn && (
        <AbsoluteFill style={{filter: subjectFilter(fr)}}>
          {hook ? <HookClip src="mix/fg_hook.webm" transparent /> : <Footage src="mix/fg.webm" transparent />}
        </AbsoluteFill>
      )}
      <Front />
      <Captions hidden={captionHidden} />
      {showSafeZone && <SafeZoneOverlay />}

      {/* audio: cleaned original dialogue dominant, music barely-there, SFX selective */}
      <Audio src={staticFile('mix/voice.wav')} volume={1} />
      <Audio
        src={staticFile('mix/music.wav')}
        volume={(f) => interpolate(f, [0, 20, DURATION - 40, DURATION], [0, 0.07, 0.07, 0], {extrapolateRight: 'clamp'})}
      />
      {SFX.map(([at, name, vol], i) => (
        <Sequence key={i} from={at} durationInFrames={90} layout="none">
          <Audio src={sfx(name)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
