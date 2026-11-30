import React from 'react';
import {C} from './theme';

type P = {size?: number; color?: string; bg?: string};

export const Moon: React.FC<P> = ({size = 34, color = C.honey}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1Z" fill={color} />
  </svg>
);

export const Check: React.FC<P> = ({size = 36, color = C.cocoa, bg = C.butter}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="11" fill={bg} />
    <path d="M7 12.4l3.2 3.1L17.2 8.6" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Cross: React.FC<P> = ({size = 36, color = C.white, bg = C.rose}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="11" fill={bg} />
    <path d="M8.3 8.3l7.4 7.4M15.7 8.3l-7.4 7.4" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export const Drop: React.FC<P> = ({size = 30, color = C.honey}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M12 2.5S5 10.2 5 14.6a7 7 0 0 0 14 0C19 10.2 12 2.5 12 2.5Z" fill={color} />
    <path d="M9 15.2a3 3 0 0 0 3 3" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity={0.8} />
  </svg>
);

/** Hand-drawn style arrow whose stroke draws on with `progress` 0..1 */
export const Arrow: React.FC<{progress: number; width?: number; color?: string}> = ({progress, width = 70, color = C.cocoaSoft}) => {
  const len = 80;
  return (
    <svg width={width} height={28} viewBox="0 0 70 28">
      <path
        d="M4 15 C 22 9, 44 9, 62 14"
        fill="none"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - progress)}
      />
      <path d="M54 7 L63 14 L53 20" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" opacity={progress > 0.85 ? 1 : 0} />
    </svg>
  );
};
