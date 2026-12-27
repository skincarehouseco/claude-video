import {Img, interpolate, Easing, staticFile, delayRender, continueRender, cancelRender} from 'remotion';
import React from 'react';

export const FONT = 'Inter Wrapped', SCRIPT = 'Script Wrapped';
if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  Promise.all([
    new FontFace(FONT, `url(${staticFile('fonts/inter.woff2')})`, {weight: '100 900'}).load(),
    new FontFace(SCRIPT, `url(${staticFile('fonts/script.woff2')})`).load(),
  ]).then((f) => { f.forEach((x) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(x)); continueRender(h); }).catch(cancelRender);
}
export const INK = '#F6F4EE', SOFT = 'rgba(246,244,238,.74)', ACCENT = '#FFC95C';
export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ramp = (t: number, a: number, b: number, easing = ease) => interpolate(t, [a, b], [0, 1], {...clamp, easing});
/** fade in over `i` seconds from a, fade out over `o` seconds ending at b */
export const inOut = (t: number, a: number, b: number, i = 0.35, o = 0.3) => Math.min(ramp(t, a, a + i), 1 - ramp(t, b - o, b, Easing.linear));
export const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

const FILE: Record<string, string> = {MYS: 'my', JPN: 'jp', IDN: 'id', PHL: 'ph', THA: 'th', KOR: 'kr', VNM: 'vn', CHN: 'cn'};
export const Flag: React.FC<{iso: string; h: number; style?: React.CSSProperties}> = ({iso, h, style}) => (
  <Img src={staticFile(`flags/${FILE[iso]}.svg`)} style={{height: h, width: (h * 4) / 3, borderRadius: h * 0.14, boxShadow: '0 0 0 1px rgba(255,255,255,.22)', flexShrink: 0, ...style}} />
);
