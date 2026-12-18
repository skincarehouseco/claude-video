import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {DAYS} from '../data';
import {Fonts} from '../fonts';
import {Day8Scene, DayScene, IntroScene, MapScene, OutroScene} from './scenes';

const T = 20; // crossfade length (frames)
export const SCENES = [
  {key: 'intro', dur: 165},
  {key: 'map', dur: 225},
  ...DAYS.slice(0, 7).map((d) => ({key: 'day' + d.day, dur: 375})),
  {key: 'day8', dur: 255},
  {key: 'outro', dur: 245},
];
export const VIDEO_FRAMES = SCENES.reduce((a, s) => a + s.dur, 0) - T * (SCENES.length - 1);

export const TripVideo: React.FC = () => (
  <AbsoluteFill style={{background: '#0E141A'}}>
    <Fonts />
    <TransitionSeries>
      {SCENES.map((s, i) => {
        const day = s.key.startsWith('day') ? DAYS[Number(s.key.slice(3)) - 1] : null;
        const el = s.key === 'intro' ? <IntroScene dur={s.dur} /> : s.key === 'map' ? <MapScene dur={s.dur} /> : s.key === 'outro' ? <OutroScene dur={s.dur} />
          : day!.day === 8 ? <Day8Scene d={day!} dur={s.dur} /> : <DayScene d={day!} dur={s.dur} />;
        return (
          <React.Fragment key={s.key}>
            {i > 0 && <TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: T})} />}
            <TransitionSeries.Sequence durationInFrames={s.dur}>{el}</TransitionSeries.Sequence>
          </React.Fragment>
        );
      })}
    </TransitionSeries>
    <Audio src={staticFile('audio/music.wav')} />
  </AbsoluteFill>
);
