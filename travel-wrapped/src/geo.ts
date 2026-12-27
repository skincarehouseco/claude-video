// One camera model shared by the WebGL globe and every SVG/HTML overlay, so pins never drift.
export type V3 = [number, number, number];
export const FOCAL = 2200; // px, for a 1080x1920 frame
const R = Math.PI / 180;
export const vec = (lat: number, lon: number): V3 => [Math.cos(lat * R) * Math.cos(lon * R), Math.cos(lat * R) * Math.sin(lon * R), Math.sin(lat * R)];
export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a: V3): V3 => mul(a, 1 / Math.hypot(...a));
export const angle = (a: V3, b: V3) => Math.acos(Math.min(1, Math.max(-1, dot(a, b))));
export const slerp = (a: V3, b: V3, t: number): V3 => {
  const w = angle(a, b);
  return w < 1e-6 ? a : norm(add(mul(a, Math.sin((1 - t) * w)), b, Math.sin(t * w)));
};

/** dist: camera distance to the target in Earth radii; pitch: degrees away from straight down; cx/cy: where the target sits on screen */
export type View = {lat: number; lon: number; dist: number; pitch: number; cy: number};
export type Cam = {C: V3; F: V3; U: V3; Rt: V3; cx: number; cy: number};

export const camera = (T: V3, dist: number, pitch: number, cy: number): Cam => {
  const east = norm(cross([0, 0, 1], T));
  const north = cross(T, east);
  const c = Math.cos(pitch * R), s = Math.sin(pitch * R);
  const C = add(add(T, T, dist * c), north, -dist * s);
  const F = add(mul(T, -c), north, s);
  const U = add(mul(north, c), T, s);
  return {C, F, U, Rt: cross(F, U), cx: 540, cy};
};

export const project = (cam: Cam, P: V3) => {
  const d = add(P, cam.C, -1);
  const z = Math.max(0.02, dot(d, cam.F));
  return {x: cam.cx + (FOCAL * dot(d, cam.Rt)) / z, y: cam.cy - (FOCAL * dot(d, cam.U)) / z, z};
};

/** false when the Earth is between the camera and P */
export const visible = (cam: Cam, P: V3) => {
  const d = add(P, cam.C, -1);
  const a = dot(d, d), b = dot(cam.C, d), c = dot(cam.C, cam.C) - 1;
  const disc = b * b - a * c;
  return disc < 0 || (-b - Math.sqrt(disc)) / a > 0.997;
};

/** surface point, slid to the horizon if it is on the far side: keeps country outlines closed */
export const horizonClamp = (cam: Cam, P: V3): V3 => {
  if (dot(P, cam.C) >= 1) return P;
  const m = Math.hypot(...cam.C), c = mul(cam.C, 1 / m);
  const perp = norm(add(P, c, -dot(P, c)));
  return add(mul(c, 1 / m), perp, Math.sqrt(1 - 1 / (m * m)));
};

/** monotone cubic interpolation: smooth camera velocity, no overshoot */
export const pchip = (ts: number[], ys: number[], t: number) => {
  const n = ts.length;
  if (t <= ts[0]) return ys[0];
  if (t >= ts[n - 1]) return ys[n - 1];
  let i = 0;
  while (t > ts[i + 1]) i++;
  const h = (k: number) => ts[k + 1] - ts[k], s = (k: number) => (ys[k + 1] - ys[k]) / h(k);
  const m = (k: number) => {
    if (k === 0 || k === n - 1) return 0;
    const a = s(k - 1), b = s(k);
    if (a * b <= 0) return 0;
    const w1 = 2 * h(k) + h(k - 1), w2 = h(k) + 2 * h(k - 1);
    return (w1 + w2) / (w1 / a + w2 / b);
  };
  const u = (t - ts[i]) / h(i), u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * ys[i] + (u3 - 2 * u2 + u) * h(i) * m(i) + (-2 * u3 + 3 * u2) * ys[i + 1] + (u3 - u2) * h(i) * m(i + 1);
};
