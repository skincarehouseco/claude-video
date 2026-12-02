import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C} from './theme';

type P = {size?: number; style?: React.CSSProperties};
const stroke = {stroke: C.ink, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/** Yellow mask powder jar */
export const Jar: React.FC<P> = ({size = 120, style}) => (
  <svg width={size} height={size} viewBox="0 0 120 120" style={style}>
    <ellipse cx="60" cy="108" rx="40" ry="6" fill="rgba(42,35,38,0.15)" />
    <rect x="22" y="40" width="76" height="64" rx="14" fill={C.yellow} {...stroke} />
    <rect x="18" y="24" width="84" height="22" rx="8" fill={C.white} {...stroke} />
    <rect x="34" y="58" width="52" height="26" rx="6" fill={C.cream} {...stroke} strokeWidth={4} />
    <circle cx="48" cy="71" r="3.4" fill={C.honey} />
    <circle cx="60" cy="68" r="3" fill={C.honey} />
    <circle cx="71" cy="73" r="3.4" fill={C.honey} />
    <path d="M30 50 L30 90" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
  </svg>
);

export const Drop: React.FC<P & {color?: string}> = ({size = 120, style, color = C.sky}) => (
  <svg width={size} height={size} viewBox="0 0 120 120" style={style}>
    <path d="M60 10 C76 38 94 56 94 78 C94 98 79 110 60 110 C41 110 26 98 26 78 C26 56 44 38 60 10 Z" fill={color} {...stroke} />
    <path d="M44 74 C44 86 50 94 58 96" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />
  </svg>
);

export const CheckBadge: React.FC<P> = ({size = 120, style}) => (
  <svg width={size} height={size} viewBox="0 0 120 120" style={style}>
    <circle cx="60" cy="60" r="48" fill={C.leaf} {...stroke} />
    <path d="M38 62 L54 78 L84 44" fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Aloe: React.FC<P> = ({size = 120, style}) => (
  <svg width={size} height={size} viewBox="0 0 120 120" style={style}>
    <path d="M60 110 C50 80 44 50 56 12 C70 48 70 80 60 110 Z" fill="#7CCB8E" {...stroke} />
    <path d="M58 110 C40 92 22 74 16 44 C40 60 54 80 58 110 Z" fill="#9ADBA8" {...stroke} />
    <path d="M62 110 C80 92 98 74 104 44 C80 60 66 80 62 110 Z" fill="#9ADBA8" {...stroke} />
    <path d="M57 30 L56 90" stroke="#fff" strokeWidth={4} opacity={0.55} strokeLinecap="round" />
  </svg>
);

export const Yogurt: React.FC<P> = ({size = 120, style}) => (
  <svg width={size} height={size} viewBox="0 0 120 120" style={style}>
    <path d="M24 44 L34 106 L86 106 L96 44 Z" fill={C.white} {...stroke} />
    <path d="M28 66 L92 66 L88 88 L32 88 Z" fill={C.sky} opacity={0.9} />
    <path d="M18 40 C18 22 102 22 102 40 Z" fill={C.cream} {...stroke} />
    <path d="M44 28 C50 16 70 16 76 28" fill="#fff" {...stroke} />
  </svg>
);

export const Honey: React.FC<P> = ({size = 120, style}) => (
  <svg width={size} height={size} viewBox="0 0 120 120" style={style}>
    <rect x="26" y="46" width="68" height="60" rx="18" fill={C.honey} {...stroke} />
    <rect x="32" y="32" width="56" height="18" rx="6" fill={C.white} {...stroke} />
    <path d="M26 64 C40 74 46 62 60 70 C74 78 80 64 94 68" fill="none" stroke="#fff" strokeWidth={5} opacity={0.7} />
    <path d="M78 14 L96 40" {...stroke} strokeWidth={7} />
    <ellipse cx="100" cy="46" rx="10" ry="8" fill={C.yellow} {...stroke} />
  </svg>
);

export const Sun: React.FC<P> = ({size = 70, style}) => {
  const f = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
      <g transform={`rotate(${f * 1.2} 50 50)`}>
        {Array.from({length: 8}).map((_, i) => (
          <rect key={i} x="45" y="2" width="10" height="20" rx="5" fill={C.honey} transform={`rotate(${i * 45} 50 50)`} />
        ))}
      </g>
      <circle cx="50" cy="50" r="24" fill={C.yellow} {...stroke} />
    </svg>
  );
};

export const Leaf: React.FC<P> = ({size = 70, style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <path d="M14 86 C10 40 40 12 90 10 C88 60 62 90 14 86 Z" fill="#8FD6A3" {...stroke} />
    <path d="M20 80 C40 60 56 44 76 26" fill="none" {...stroke} strokeWidth={4} />
  </svg>
);

export const Bottle: React.FC<P> = ({size = 90, style}) => (
  <svg width={size} height={size} viewBox="0 0 100 120" style={style}>
    <rect x="38" y="6" width="24" height="18" rx="5" fill={C.white} {...stroke} />
    <path d="M30 28 L70 28 L76 46 L76 108 C76 112 72 114 68 114 L32 114 C28 114 24 112 24 108 L24 46 Z" fill={C.blush} {...stroke} />
    <rect x="32" y="58" width="36" height="30" rx="5" fill={C.white} {...stroke} strokeWidth={4} />
  </svg>
);

/** 4-point twinkle */
export const Twinkle: React.FC<P & {color?: string; delay?: number}> = ({size = 40, style, color = C.white, delay = 0}) => {
  const f = useCurrentFrame();
  const s = 0.7 + 0.3 * Math.sin((f + delay) / 8);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{transform: `scale(${s}) rotate(${Math.sin((f + delay) / 25) * 15}deg)`, ...style}}>
      <path d="M50 0 C54 34 66 46 100 50 C66 54 54 66 50 100 C46 66 34 54 0 50 C34 46 46 34 50 0 Z" fill={color} />
    </svg>
  );
};
