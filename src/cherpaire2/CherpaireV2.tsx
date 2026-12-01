import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {BehindText} from './Behind';
import {Captions2} from './Captions';
import {FrontLayer} from './Front';
import {BaseLayer, SubjectLayer} from './Stage';
import {C, f} from './theme';
import {Variant, VariantContext} from './variant';

type Sfx = [number, 'pop' | 'whoosh' | 'shutter' | 'impact' | 'ding' | 'click' | 'scratch' | 'riser' | 'sparkle', number];

// Each cue sits on a visual beat (frame-accurate); deliberately not on every word.
const SFX: Sfx[] = [
  [0.0, 'whoosh', 0.35], // CLEANSE rises from behind the head
  [0.2, 'click', 0.35], // "double"
  [1.3, 'pop', 0.4], // 🤔
  [2.28, 'riser', 0.32], // suspense build into…
  [2.8, 'impact', 0.55], // YES slam + punch-in
  [2.9, 'sparkle', 0.22],
  [3.45, 'whoosh', 0.22], // background snaps back
  [4.16, 'pop', 0.32], // polaroid
  [4.95, 'shutter', 0.6], // freeze-frame
  [5.44, 'whoosh', 0.25],
  [6.14, 'pop', 0.38], // product cut-out
  [6.66, 'click', 0.3], // "or"
  [7.04, 'pop', 0.34], // oil
  [7.6, 'whoosh', 0.4], // into demo
  [8.86, 'ding', 0.3], // EMULSIFY
  [10.85, 'whoosh', 0.3], // back to speaker
  [11.36, 'whoosh', 0.36], // dirt "terkeluar"
  [13.84, 'click', 0.35], // tiny bumps
  [14.58, 'scratch', 0.5], // JERAWAT record scratch
  [14.64, 'impact', 0.32],
];

// V3: the freeze-frame shutter/whoosh go with the removed meme; a soft tap marks the
// "setiap malam" chip exactly as in V1. Every other cue is identical to V2.
const V3_TAP: Sfx = [4.9, 'click', 0.3];
const SFX_V3: Sfx[] = [...SFX.filter(([s]) => s !== 4.95 && s !== 5.44), V3_TAP].sort((a, b) => a[0] - b[0]);
// V4: memes reuse the existing pop at 1.3 (Fry replaces 🤔); Drake gets a pop + sparkle on the approve panel.
const V4_EXTRA: Sfx[] = [
  [12.68, 'pop', 0.38],
  [13.25, 'sparkle', 0.28],
];
const SFX_V4: Sfx[] = [...SFX_V3, ...V4_EXTRA].sort((a, b) => a[0] - b[0]);

export const CherpaireV2: React.FC<{variant?: Variant}> = ({variant = 'v2'}) => (
  <VariantContext.Provider value={variant}>
  <AbsoluteFill style={{background: C.cocoa}}>
    <BaseLayer />
    <BehindText />
    <SubjectLayer />
    <FrontLayer />
    <Captions2 />

    <Audio src={staticFile('cherpaire/voice.wav')} />
    <Audio src={staticFile('cherpaire/audio2/music.wav')} volume={0.06} />
    {(variant === 'v4' ? SFX_V4 : variant === 'v3' ? SFX_V3 : SFX).map(([s, name, vol], i) => (
      <Sequence key={i} from={f(s)} durationInFrames={45} layout="none">
        <Audio src={staticFile(`cherpaire/audio2/${name}.wav`)} volume={vol} />
      </Sequence>
    ))}
  </AbsoluteFill>
  </VariantContext.Provider>
);
