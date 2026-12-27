import timeline from './data/travel.json';
import manual from './data/manual.json';
import {V3, View, angle, camera, norm, pchip, slerp, vec} from './geo';

export const FPS = 30;
/** Google Timeline data plus the trips added by hand. Flight km, visits and unique places stay Timeline-only. */
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const destinations = [...timeline.destinations, ...manual.destinations].sort((a, b) => MON.indexOf(a.months[0]) - MON.indexOf(b.months[0]));
const isos = new Set(destinations.map((d) => d.iso));
export const travel = {
  ...timeline, destinations, tripsAbroad: [...timeline.tripsAbroad, ...manual.tripsAbroad].sort((a, b) => MON.indexOf(a.month) - MON.indexOf(b.month)),
  totals: {...timeline.totals, countries: isos.size, countriesAbroad: isos.size - 1, cities: destinations.length, tripsAbroad: timeline.tripsAbroad.length + manual.tripsAbroad.length},
};
export const place = (n: string) => {
  const d = travel.destinations.find((x) => x.name === n);
  if (!d) throw new Error(`${n} is not a verified destination in travel.json`);
  return d;
};
const P = (n: string) => vec(place(n).lat, place(n).lon);

// ---- scene clock (seconds)
export const T = {journey: 3.2, countries: 25.85, flights: 27.9, trips: 30.1, overview: 32.25, timeline: 34.7, end: 37.7};
export const START = 0.4; // the clock starts here, so the very first frame already shows the title
export const DURATION = 41.3;
export const SECONDS = 40; // finished length; the clock runs a touch fast (about 2%) to fit
export const PACE = (DURATION - START) / SECONDS;

export type Leg = {
  from: string; to: string; dep: number; arr: number; month: string; color: string;
  /** plane = recorded flight, or a hop that can only be flown; dot = overland / ferry / unknown */
  mode: 'plane' | 'dot';
  /** solid = Google recorded this movement (either direction); dashed = link between two verified stops with no movement record */
  recorded: boolean;
  km?: number; quiet?: boolean;
};
const leg = (from: string, to: string, dep: number, arr: number, month: string, color: string, mode: Leg['mode'], quiet = false): Leg => {
  const rec = travel.recordedLegs.find((l) => l.from === from && l.to === to && l.month === month);
  const back = travel.recordedLegs.find((l) => l.from === to && l.to === from && l.month === month);
  return {from, to, dep, arr, month, color, mode, recorded: Boolean(rec ?? back), km: rec?.km, quiet};
};
const KL = 'Kuala Lumpur';
export const LEGS: Leg[] = [
  leg(KL, 'Tokyo', 3.7, 5.2, 'Jan', '#FF9A3D', 'plane'),
  leg('Tokyo', 'Sapporo', 5.6, 6.4, 'Jan', '#FFD166', 'plane'),
  leg('Chitose', KL, 6.95, 8.0, 'Jan', '#34E07A', 'plane', true),
  leg(KL, 'Jakarta', 8.1, 9.05, 'Feb', '#B07CFF', 'plane'),
  leg('Jakarta', 'Ipoh', 9.5, 10.5, 'Mar', '#FF6FA3', 'plane'),
  leg(KL, 'Batam', 10.95, 11.7, 'Apr', '#4DD8E6', 'dot'),
  leg(KL, 'Bali', 12.1, 13.2, 'May', '#FFB03A', 'plane'),
  leg('Bali', 'Nusa Penida', 13.55, 14.05, 'May', '#FFE27A', 'dot'),
  leg(KL, 'Cebu', 14.8, 15.95, 'Jun', '#FF7ACB', 'plane'),
  leg(KL, 'Hat Yai', 16.95, 17.7, 'Sep', '#7DE36B', 'dot'),
  leg(KL, 'Seoul', 18.1, 19.35, 'Sep', '#7C9BFF', 'plane'),
  leg(KL, 'Penang', 20.5, 21.15, 'Sep', '#FFC95C', 'dot'),
  leg(KL, 'Melaka', 21.5, 21.95, 'Oct', '#5CE1C2', 'dot'),
  leg(KL, 'Phu Quoc', 22.25, 22.9, 'Oct', '#3FD0FF', 'plane'),
  leg('Phu Quoc', 'Da Lat', 23.25, 23.85, 'Nov', '#FF8A5C', 'plane'),
  leg(KL, 'Chengdu', 24.35, 25.4, 'Dec', '#FF5F57', 'plane'),
];

/** what the lower title says from each moment on */
export const CHAPTERS = LEGS.filter((l) => !l.quiet).map((l) => ({t: l.arr - Math.min(0.45, (l.arr - l.dep) * 0.5), leg: l, place: place(l.to)}));
export const chapterAt = (t: number) => [...CHAPTERS].reverse().find((c) => t >= c.t);

// ---- camera: keyframes interpolated with a monotone cubic, so it always drifts and never stops dead
type Key = {t: number; T: V3; dist: number; pitch: number; cy: number};
const key = (t: number, v: View): Key => ({t, T: vec(v.lat, v.lon), dist: v.dist, pitch: v.pitch, cy: v.cy});
const at = (t: number, n: string, dist: number, pitch = 38, cy = 830): Key => ({t, T: P(n), dist, pitch, cy});
const between = (t: number, a: string, b: string, k = 0.5, zoom = 1, pitch = 34): Key => {
  const w = angle(P(a), P(b));
  return {t, T: slerp(P(a), P(b), k), dist: Math.max(0.62, (2200 * w * zoom) / 1000), pitch, cy: 860};
};
const GLOBE = {dist: 4.25, pitch: 0};
const KEYS: Key[] = [
  key(0, {lat: 14, lon: 62, ...GLOBE, cy: 1080}),
  key(2.3, {lat: 10, lon: 96, ...GLOBE, dist: 4.1, cy: 1080}),
  at(3.75, KL, 0.95, 30),
  between(4.5, KL, 'Tokyo', 0.55),
  at(5.35, 'Tokyo', 0.75),
  at(6.6, 'Sapporo', 0.62),
  between(7.45, 'Sapporo', KL, 0.55, 0.95),
  at(8.15, KL, 0.95, 32),
  at(9.2, 'Jakarta', 0.72),
  between(9.95, 'Jakarta', 'Ipoh', 0.5, 1.5),
  at(10.65, 'Ipoh', 0.52),
  at(11.85, 'Batam', 0.5),
  between(12.6, KL, 'Bali', 0.55, 1.15),
  at(13.3, 'Bali', 0.5),
  at(14.15, 'Nusa Penida', 0.3, 34),
  between(15.15, KL, 'Cebu', 0.5, 1.2),
  at(16.05, 'Cebu', 0.7),
  between(16.8, 'Cebu', KL, 0.62, 1.7),
  at(17.8, 'Hat Yai', 0.55),
  between(18.65, KL, 'Seoul', 0.52, 1.05),
  at(19.5, 'Seoul', 0.75),
  between(20.2, 'Seoul', KL, 0.55, 1.15),
  at(21.2, 'Penang', 0.5),
  at(22.0, 'Melaka', 0.5),
  at(23.0, 'Phu Quoc', 0.6),
  at(23.95, 'Da Lat', 0.65),
  between(24.85, KL, 'Chengdu', 0.6, 1.25),
  at(25.55, 'Chengdu', 0.95),
  // stats: whole globe, upper half of the frame
  key(T.countries + 0.9, {lat: 16, lon: 116, dist: 4.9, pitch: 0, cy: 640}),
  key(T.trips + 0.2, {lat: 16, lon: 122, dist: 4.9, pitch: 0, cy: 640}),
  key(T.overview - 0.2, {lat: 14, lon: 118, dist: 4.9, pitch: 0, cy: 630}),
  // overview + timeline: a big quiet horizon behind the lists
  key(T.overview + 0.9, {lat: 6, lon: 112, dist: 2.1, pitch: 28, cy: 1250}),
  key(T.end - 0.2, {lat: 4, lon: 124, dist: 2.1, pitch: 28, cy: 1250}),
  // ending: Asia, everything together
  key(T.end + 1.0, {lat: 14, lon: 116, dist: 3.4, pitch: 0, cy: 822}),
  key(DURATION, {lat: 14, lon: 121, dist: 3.55, pitch: 0, cy: 822}),
];
const ts = KEYS.map((k) => k.t);
const ch = {
  x: KEYS.map((k) => k.T[0]), y: KEYS.map((k) => k.T[1]), z: KEYS.map((k) => k.T[2]),
  d: KEYS.map((k) => Math.log(k.dist)), p: KEYS.map((k) => k.pitch), c: KEYS.map((k) => k.cy),
};
// a small Gaussian over neighbouring moments rounds off every change of direction
const TAPS = [-3, -2, -1, 0, 1, 2, 3].map((i) => ({dt: i * 0.07, w: Math.exp(-(i * i) / 4)}));
const WSUM = TAPS.reduce((a, b) => a + b.w, 0);
const smooth = (ys: number[], t: number) => TAPS.reduce((a, k) => a + k.w * pchip(ts, ys, t + k.dt), 0) / WSUM;
export const cameraAt = (t: number) =>
  camera(norm([smooth(ch.x, t), smooth(ch.y, t), smooth(ch.z, t)]), Math.exp(smooth(ch.d, t)), smooth(ch.p, t), smooth(ch.c, t));
