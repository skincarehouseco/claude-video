import {Composition} from 'remotion';
import {TravelWrapped} from './TravelWrapped';
import {DURATION, FPS, START} from './journey';
export const Root = () => (
  <Composition id="TravelWrapped" component={TravelWrapped} width={1080} height={1920} fps={FPS} durationInFrames={Math.round((DURATION - START) * FPS)} />
);
