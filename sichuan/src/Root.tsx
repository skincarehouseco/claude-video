import React from 'react';
import {Composition, Still} from 'remotion';
import {DAYS} from './data';
import {CoverPoster} from './posters/CoverPoster';
import {DayPoster} from './posters/DayPoster';
import {EssentialsPoster} from './posters/EssentialsPoster';
import {POSTER_LAYOUTS} from './posters/layouts';
import {TripVideo, VIDEO_FRAMES} from './video/TripVideo';

export const RemotionRoot: React.FC = () => (
  <>
    <Still id="Poster-01-Cover" component={CoverPoster} width={1080} height={1350} />
    {DAYS.map((d) => (
      <Still key={d.day} id={`Poster-${String(d.day + 1).padStart(2, '0')}-Day${d.day}`} component={() => <DayPoster d={d} layout={POSTER_LAYOUTS[d.day]} />} width={1080} height={1350} />
    ))}
    <Still id="Poster-10-Essentials" component={EssentialsPoster} width={1080} height={1350} />
    <Composition id="TripVideo" component={TripVideo} durationInFrames={VIDEO_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
