import React from 'react';
import {Composition} from 'remotion';
import {YelloClip} from './YelloClip';
import {SPECS} from './specs';

// Separate entry point for the Yello series (loads only the fonts these clips use).
export const YelloRoot: React.FC = () => (
  <>
    {Object.entries(SPECS).map(([n, spec]) => (
      <Composition key={n} id={`YelloClip${n}`} component={YelloClip} defaultProps={{spec}} durationInFrames={spec.data.durationFrames} fps={30} width={1080} height={1920} />
    ))}
  </>
);
