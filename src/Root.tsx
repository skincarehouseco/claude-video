import React from 'react';
import {Composition} from 'remotion';
import {WhimsyEdit} from './WhimsyEdit';
import {DURATION_IN_FRAMES, FPS} from './theme';
import {LiveClip, clipFrames} from './live/LiveClip';
import {CLIPS} from './live/clips';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="WhimsyEdit"
      component={WhimsyEdit}
      durationInFrames={DURATION_IN_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
    {/* live Q&A series: one composition per topic (LiveQA01 ... LiveQA10) */}
    {CLIPS.map(({data, design}) => (
      <Composition
        key={design.id}
        id={`LiveQA${design.id.replace('clip', '')}`}
        component={LiveClip}
        durationInFrames={clipFrames(data, design)}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{data, design}}
      />
    ))}
  </>
);
