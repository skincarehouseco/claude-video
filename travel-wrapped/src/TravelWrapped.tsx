import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Globe} from './Globe';
import {MapOverlay} from './MapOverlay';
import {Ending, JourneyHud, Opening, Overview, Stats, Timeline} from './Scenes';
import {PACE, START, cameraAt} from './journey';

export const TravelWrapped: React.FC = () => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig();
  const t = START + (frame / fps) * PACE;
  const cam = useMemo(() => cameraAt(t), [t]);
  return (
    <AbsoluteFill style={{background: '#1b1c1f'}}>
      <Globe cam={cam} />
      <MapOverlay cam={cam} t={t} />
      <Opening t={t} />
      <JourneyHud t={t} />
      <Stats t={t} />
      <Overview t={t} />
      <Timeline t={t} />
      <Ending t={t} />
    </AbsoluteFill>
  );
};
