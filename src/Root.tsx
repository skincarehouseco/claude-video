import React from 'react';
import {Composition} from 'remotion';
import {WhimsyEdit} from './WhimsyEdit';
import {DURATION_IN_FRAMES, FPS} from './theme';
import {SichuanRoute} from './sichuan/RouteVideo';
import {FPS as ROUTE_FPS, TOTAL_FRAMES as ROUTE_FRAMES} from './sichuan/timeline';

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
      id="SichuanRoute"
      component={SichuanRoute}
      durationInFrames={ROUTE_FRAMES}
      fps={ROUTE_FPS}
      width={1080}
      height={1920}
    />
  </>
);
