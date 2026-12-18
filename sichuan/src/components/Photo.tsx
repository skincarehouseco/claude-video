import React from 'react';
import {Img, staticFile} from 'remotion';
import {PHOTOS} from '../data';
import {SANS} from '../theme';

export const Photo: React.FC<{id: string; style?: React.CSSProperties; imgStyle?: React.CSSProperties; label?: boolean; tagSize?: number}> = ({id, style, imgStyle, label, tagSize = 12}) => {
  const p = PHOTOS[id];
  if (!p) throw new Error('Unknown photo ' + id);
  return (
    <div style={{position: 'relative', overflow: 'hidden', ...style}}>
      <Img src={staticFile('photos/' + p.file)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.focus ?? '50% 50%', display: 'block', ...imgStyle}} />
      {label && (p.illustrative || p.season) && (
        <div style={{position: 'absolute', right: 8, top: 8, fontFamily: SANS, fontSize: tagSize, fontWeight: 600, letterSpacing: 1,
          color: '#fff', background: 'rgba(20,28,36,0.55)', padding: '3px 8px', borderRadius: 6, textTransform: 'uppercase'}}>{p.illustrative ? 'Illustrative' : `${p.season} photo`}</div>
      )}
    </div>
  );
};
