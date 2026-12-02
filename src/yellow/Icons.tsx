import React from 'react';
import {C} from '../theme';

// Extra icons drawn in the same flat, white-outlined style as src/Icons.tsx (approved edit)
type P = {size?: number; style?: React.CSSProperties};

export const Aloe: React.FC<P> = ({size = 50, style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <path d="M50 94 C42 66 40 38 50 6 C62 38 60 66 50 94 Z" fill="#7FCF99" stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
    <path d="M47 94 C30 80 16 64 10 36 C32 50 44 68 47 94 Z" fill="#A6E0B6" stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
    <path d="M53 94 C70 80 84 64 90 36 C68 50 56 68 53 94 Z" fill="#A6E0B6" stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
  </svg>
);

export const Cup: React.FC<P> = ({size = 50, style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <path d="M18 34 L28 92 L72 92 L82 34 Z" fill={C.sky} stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
    <path d="M12 32 C12 16 88 16 88 32 Z" fill="#fff" />
    <ellipse cx="38" cy="60" rx="6" ry="12" fill="#fff" opacity={0.6} />
  </svg>
);

export const HoneyPot: React.FC<P> = ({size = 50, style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <rect x="16" y="34" width="68" height="58" rx="20" fill={C.butterDeep} stroke="#fff" strokeWidth={6} />
    <rect x="24" y="20" width="52" height="18" rx="7" fill={C.peach} stroke="#fff" strokeWidth={6} />
    <path d="M22 56 C34 64 40 54 50 60 C60 66 68 56 80 60" fill="none" stroke="#fff" strokeWidth={5} opacity={0.75} />
  </svg>
);

export const Bottle: React.FC<P> = ({size = 50, style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <rect x="38" y="4" width="24" height="16" rx="5" fill="#fff" />
    <path d="M30 22 L70 22 L76 38 L76 90 C76 94 72 96 68 96 L32 96 C28 96 24 94 24 90 L24 38 Z" fill={C.pink} stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
    <rect x="34" y="50" width="32" height="24" rx="5" fill="#fff" opacity={0.8} />
  </svg>
);
