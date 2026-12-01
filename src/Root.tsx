import React from 'react';
import {Composition} from 'remotion';
import {WhimsyEdit} from './WhimsyEdit';
import {DURATION_IN_FRAMES, FPS} from './theme';
import {CherpaireEdit} from './cherpaire/CherpaireEdit';
import {DURATION as CH_DURATION, FPS as CH_FPS} from './cherpaire/theme';
import {CherpaireV2} from './cherpaire2/CherpaireV2';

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
    <Composition
      id="CherpaireEdit"
      component={CherpaireEdit}
      durationInFrames={CH_DURATION}
      fps={CH_FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="CherpaireV2"
      component={CherpaireV2}
      durationInFrames={CH_DURATION}
      fps={CH_FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="CherpaireV3"
      component={CherpaireV2}
      defaultProps={{variant: 'v3' as const}}
      durationInFrames={CH_DURATION}
      fps={CH_FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="CherpaireV4"
      component={CherpaireV2}
      defaultProps={{variant: 'v4' as const}}
      durationInFrames={CH_DURATION}
      fps={CH_FPS}
      width={1080}
      height={1920}
    />
  </>
);
