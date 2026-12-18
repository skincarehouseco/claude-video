// Camera for the tilted 3D map: follows the car (smoothed), dives in from an
// overview at the start and pulls back to the overview at the end.
import {Easing, interpolate} from 'remotion';
import {BBOX, carAt, Pt, segs, TOTAL_FRAMES, W, zoomAt} from './timeline';

export const PERSPECTIVE = 1500;
export const TILT = 46; // degrees, while following
export type Cam = {cx: number; cy: number; s: number; tilt: number; oy: number};

const OVERVIEW_S = Math.min((W - 300) / (BBOX.x1 - BBOX.x0), 760 / (BBOX.y1 - BBOX.y0));
const OVERVIEW: Pt = [(BBOX.x0 + BBOX.x1) / 2, (BBOX.y0 + BBOX.y1) / 2];

const WIN_POS = 9;
const WIN_ZOOM = 22;

const smoothFollow = (f: number) => {
  let x = 0;
  let y = 0;
  let wsum = 0;
  for (let k = -WIN_POS; k <= WIN_POS; k++) {
    const w = WIN_POS + 1 - Math.abs(k);
    const {p} = carAt(f + k);
    x += p[0] * w;
    y += p[1] * w;
    wsum += w;
  }
  let lz = 0;
  let zsum = 0;
  for (let k = -WIN_ZOOM; k <= WIN_ZOOM; k += 2) {
    const w = WIN_ZOOM + 1 - Math.abs(k);
    lz += Math.log(zoomAt(Math.max(0, Math.min(TOTAL_FRAMES - 1, f + k)))) * w;
    zsum += w;
  }
  return {x: x / wsum, y: y / wsum, s: Math.exp(lz / zsum)};
};

const intro = segs[0];
const outro = segs[segs.length - 1];

/** 1 = overview, 0 = following the car */
export const overviewWeight = (f: number) => {
  const ease = Easing.inOut(Easing.cubic);
  if (f < intro.from + intro.dur) {
    return interpolate(f, [22, intro.dur - 4], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  }
  return interpolate(f, [outro.from + 6, outro.from + 72], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
};

export const cameraAt = (f: number): Cam => {
  const fl = smoothFollow(f);
  const w = overviewWeight(f);
  const s = Math.exp(Math.log(fl.s) * (1 - w) + Math.log(OVERVIEW_S) * w);
  // move the centre in "screen space" so the dive feels like a straight zoom
  const k = w === 0 || w === 1 ? w : (OVERVIEW_S * w) / (OVERVIEW_S * w + fl.s * (1 - w) * 0.35);
  return {
    cx: fl.x + (OVERVIEW[0] - fl.x) * k,
    cy: fl.y + (OVERVIEW[1] - fl.y) * k,
    s,
    tilt: TILT * (1 - w),
    oy: 1030 + (900 - 1030) * w,
  };
};

/** project a map-pixel point to the screen, matching the CSS transform */
export const project = (cam: Cam, p: Pt) => {
  const a = (cam.tilt * Math.PI) / 180;
  const u = cam.s * (p[0] - cam.cx);
  const v = cam.s * (p[1] - cam.cy);
  const y1 = v * Math.cos(a);
  const z1 = v * Math.sin(a);
  const k = PERSPECTIVE / (PERSPECTIVE - z1);
  return {x: W / 2 + u * k, y: cam.oy + y1 * k, k, behind: PERSPECTIVE - z1 < 50};
};
