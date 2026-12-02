import type React from 'react';
import {Easing, interpolate} from 'remotion';

/* Camera = one shot list. Each shot is a hard reframe (like the reference: punch-ins on sentence
   boundaries / source jump cuts) with at most ONE slow eased drift inside it. Scale is always >= 1 and
   the transform origin stays inside the frame, so no black edges can appear.
   Origins are in 1080x1920 source pixels (face centre is ~ x490 y780). */
export type Shot = {from: number; s0: number; s1?: number; ox?: number; oy?: number; note: string};

export const SHOTS: Shot[] = [
  {from: 0, s0: 1.6, s1: 1.64, ox: 420, oy: 560, note: 'hook close-up (also crops out the baked LIVE overlay)'},
  {from: 33, s0: 1.1, s1: 1.14, oy: 0, note: 'grey "myth" shot, slow push (anchored at the top: lowers her head so MIX? stays readable in the safe zone)'},
  {from: 85, s0: 1.04, s1: 1.08, oy: 0, note: 'intro + NEVER headline, slow push (top-anchored so NEVER stays readable above her head)'},
  {from: 218, s0: 1.08, s1: 1.14, note: 'source cut; drift into the baked error flash'},
  {from: 332, s0: 1.0, note: '01 headline, wide for text-behind'},
  {from: 395, s0: 1.16, s1: 1.2, oy: 700, note: 'punch-in: "boleh jadi sangat harsh"'},
  {from: 458, s0: 1.0, note: 'pagi / malam background swap'},
  {from: 608, s0: 1.0, note: 'baked face-warp gag, untouched'},
  {from: 639, s0: 1.0, s1: 1.03, note: '02 headline'},
  {from: 690, s0: 1.15, oy: 700, note: 'punch-in: "a very good combo"'},
  {from: 723, s0: 1.04, s1: 1.08, note: 'benefits card'},
  {from: 833, s0: 1.0, note: '03 headline'},
  {from: 872, s0: 1.28, oy: 640, note: 'suspicious punch-in: "kena berjaga-jaga"'},
  {from: 911, s0: 1.05, note: 'over-exfoliate diagram'},
  {from: 969, s0: 1.08, oy: 0, note: '04 headline (top-anchored: + NIACINAMIDE clears her head)'},
  {from: 1014, s0: 1.06, s1: 1.1, note: 'barrier diagram, slow push'},
  {from: 1124, s0: 1.1, oy: 0, note: '05 headline + kinetic swap (top-anchored: ACID / ANYTHING clear her head)'},
  {from: 1222, s0: 1.12, s1: 1.16, oy: 700, note: 'clean talking head: redness'},
  {from: 1292, s0: 1.0, s1: 1.04, note: 'ramai yang ingat...'},
  {from: 1376, s0: 1.18, oy: 680, note: 'after the Pablo cutaway: "kita je yang kena tahu"'},
  {from: 1420, s0: 1.12, oy: 1900, note: 'recap: talent reframed high so the cheat sheet never covers her face'},
  {from: 1486, s0: 1.13, s1: 1.15, oy: 1900, note: 'source cut, same high framing'},
  {from: 1560, s0: 1.06, s1: 1.08, note: 'CTA'},
  {from: 1579, s0: 1.0, s1: 1.1, note: 'follow + bye'},
];

export const shotAt = (frame: number) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (frame >= SHOTS[k].from) i = k;
  const s = SHOTS[i];
  const end = i + 1 < SHOTS.length ? SHOTS[i + 1].from : 1629;
  const scale = interpolate(frame, [s.from, end], [s.s0, s.s1 ?? s.s0], {
    easing: Easing.inOut(Easing.sin),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return {scale, ox: s.ox ?? 490, oy: s.oy ?? 760};
};

export const cameraStyle = (frame: number): React.CSSProperties => {
  const {scale, ox, oy} = shotAt(frame);
  return {transform: `scale(${scale})`, transformOrigin: `${ox}px ${oy}px`};
};
