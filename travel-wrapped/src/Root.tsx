import {Composition} from 'remotion';
import {TravelWrapped} from './TravelWrapped';
import {FPS, SECONDS} from './journey';
export const Root = () => (
  <Composition id="TravelWrapped" component={TravelWrapped} width={1080} height={1920} fps={FPS} durationInFrames={SECONDS * FPS} />
);
