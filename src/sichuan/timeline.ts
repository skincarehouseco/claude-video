// Itinerary -> animation timeline for the Sichuan route video.
// Distances / road geometry come from route.json (scripts/sichuan_route.py).
import route from './route.json';

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export type Pt = [number, number];
interface Leg {
  day: number;
  from: string;
  to: string;
  km: number;
  startKm: number;
  points: Pt[];
}
interface Label {
  name: string;
  rank: number;
  p: Pt;
}

export const MAP = {
  width: route.width as number,
  height: route.height as number,
  chunk: route.chunk as number,
};
export const legs = route.legs as unknown as Leg[];
export const places = route.places as unknown as Record<string, Pt>;
export const labels = route.labels as unknown as Label[];
export const TOTAL_KM = route.totalKm as number;

// cumulative pixel length per leg
const cum: number[][] = legs.map((l) => {
  const c = [0];
  for (let i = 1; i < l.points.length; i++) {
    const [x0, y0] = l.points[i - 1];
    const [x1, y1] = l.points[i];
    c.push(c[i - 1] + Math.hypot(x1 - x0, y1 - y0));
  }
  return c;
});
export const legLength = (i: number) => cum[i][cum[i].length - 1];

/** point at pixel distance d along leg i, plus index of the segment start */
export const pointOnLeg = (i: number, d: number): {p: Pt; idx: number} => {
  const c = cum[i];
  const pts = legs[i].points;
  const dd = Math.max(0, Math.min(d, c[c.length - 1]));
  let lo = 0;
  let hi = c.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (c[mid] <= dd) lo = mid;
    else hi = mid;
  }
  const seg = c[hi] - c[lo] || 1;
  const t = (dd - c[lo]) / seg;
  const [x0, y0] = pts[lo];
  const [x1, y1] = pts[hi];
  return {p: [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t], idx: lo};
};

export type Card = {
  time?: string;
  title: string;
  sub?: string;
  list?: string[];
  kind?: 'stop' | 'hotel' | 'flight';
};

export type Seg = {
  kind: 'intro' | 'drive' | 'stay' | 'plane' | 'outro';
  from: number;
  dur: number;
  day: number;
  leg?: number;
  place?: string;
  card?: Card;
  zoom?: number;
};

export const DAYS: Record<number, {date: string; route: string}> = {
  1: {date: 'Mon 28 Dec', route: 'Airport → Dujiangyan → Chengdu'},
  2: {date: 'Tue 29 Dec', route: 'Chengdu → Xiling Snow Mountain'},
  3: {date: 'Wed 30 Dec', route: 'Full day · Xiling Snow Mountain'},
  4: {date: 'Thu 31 Dec', route: 'Xiling → Bipenggou'},
  5: {date: 'Fri 1 Jan', route: 'Full day · Bipenggou Valley'},
  6: {date: 'Sat 2 Jan', route: 'Bipenggou → Chengdu'},
  7: {date: 'Sun 3 Jan', route: 'Full day · Chengdu sightseeing'},
  8: {date: 'Mon 4 Jan', route: 'Chengdu → Kuala Lumpur'},
};

// frames per km driven (long legs) and minimum frames per leg
const F_PER_KM = 0.8;
const MIN_DRIVE = 30;

export const segs: Seg[] = [];
let t = 0;
const push = (s: Omit<Seg, 'from'>) => {
  segs.push({...s, from: t});
  t += s.dur;
};
const drive = (leg: number, day: number) =>
  push({kind: 'drive', leg, day, dur: Math.max(MIN_DRIVE, Math.round(legs[leg].km * F_PER_KM))});
const stay = (place: string, day: number, dur: number, card?: Card, zoom?: number) =>
  push({kind: 'stay', place, day, dur, card, zoom});

push({kind: 'intro', day: 0, dur: 78, place: 'tfu'});
// Day 1
stay('tfu', 1, 40, {time: '5:00 AM', title: 'Land at Tianfu Airport', sub: 'Meet our private driver'});
drive(0, 1);
stay('chengdu', 1, 32, {time: '7:30 AM', title: 'Yunxi Suite Hotel', sub: 'Drop bags & grab breakfast'});
drive(1, 1);
stay('panda', 1, 46, {time: '9:30 AM', title: 'Panda Valley', sub: 'Giant pandas & red pandas'}, 0.95);
drive(2, 1);
stay('dujiangyan', 1, 46, {time: '1:30 PM', title: 'Guanxian Ancient Town', sub: '+ Dujiangyan Scenic Area'}, 0.95);
drive(3, 1);
stay('chengdu', 1, 34, {kind: 'hotel', time: 'Night 1', title: 'Yunxi Suite Hotel', sub: 'Chengdu'});
// Day 2
drive(4, 2);
stay('xiling', 2, 46, {time: '3:30 PM', title: 'Xiling Snow Mountain', sub: 'Snow play & ATV snow forest'}, 0.9);
// Day 3
stay('xiling', 3, 64, {time: '9:00 AM', title: 'Xiling Top Mountain', sub: 'Cable car up to the summit viewpoint'}, 1.15);
// Day 4
drive(5, 4);
stay('dujiangyan', 4, 26, {time: '12:00 PM', title: 'Lunch & prayer stop', sub: 'Dujiangyan'});
drive(6, 4);
stay('bipenggou', 4, 42, {time: '5:00 PM', title: 'Arrive Bipenggou', sub: 'Check in · 2 nights'}, 0.9);
// Day 5
stay('bipenggou', 5, 64, {time: 'Full day', title: 'Bipenggou Valley', sub: 'Snow peaks, lakes & snowmobiles'}, 1.15);
// Day 6
drive(7, 6);
stay('chengdu', 6, 46, {time: '7:00 PM', title: 'Tianfu Twin Towers', sub: 'Light show & halal dinner'}, 0.95);
// Day 7
stay('chengdu', 7, 84, {
  time: 'Full day',
  title: 'Old Chengdu',
  list: ['Wuhou Shrine & Jinli', 'Kuanzhai Alley', 'Wenshu Monastery', 'Chunxi Road & IFS Panda'],
}, 1.2);
// Day 8
drive(8, 8);
push({kind: 'plane', place: 'tfu', day: 8, dur: 62, card: {kind: 'flight', time: '9:20 AM', title: 'Fly home to Kuala Lumpur', sub: 'Lands 2:10 PM'}});
push({kind: 'outro', day: 8, dur: 140});

export const TOTAL_FRAMES = t;

export const segAt = (f: number): Seg => {
  for (const s of segs) if (f < s.from + s.dur) return s;
  return segs[segs.length - 1];
};

/** trapezoid velocity: ramp up / down over r frames */
const travel = (x: number, dur: number) => {
  const r = Math.min(14, dur / 3);
  const tt = Math.max(0, Math.min(dur, x));
  const v = 1 / (dur - r);
  if (tt < r) return (0.5 * v * tt * tt) / r;
  if (tt > dur - r) {
    const u = dur - tt;
    return 1 - (0.5 * v * u * u) / r;
  }
  return 0.5 * v * r + v * (tt - r);
};

export type CarState = {p: Pt; km: number; leg: number; dist: number; moving: boolean};

const lastLegBefore = (segIndex: number) => {
  for (let i = segIndex; i >= 0; i--) if (segs[i].kind === 'drive') return segs[i].leg as number;
  return -1;
};

export const carAt = (fIn: number): CarState => {
  const f = Math.max(0, Math.min(TOTAL_FRAMES - 1, fIn));
  const si = segs.findIndex((s) => f < s.from + s.dur);
  const s = segs[si < 0 ? segs.length - 1 : si];
  if (s.kind === 'drive') {
    const i = s.leg as number;
    const frac = travel(f - s.from, s.dur);
    const d = frac * legLength(i);
    return {p: pointOnLeg(i, d).p, km: legs[i].startKm + frac * legs[i].km, leg: i, dist: d, moving: true};
  }
  const li = lastLegBefore(si < 0 ? segs.length - 1 : si);
  const p = places[s.place ?? 'tfu'] ?? places.tfu;
  if (li < 0) return {p, km: 0, leg: -1, dist: 0, moving: false};
  return {p: legs[li].points[legs[li].points.length - 1], km: legs[li].startKm + legs[li].km, leg: li, dist: legLength(li), moving: false};
};

// default follow zoom for a leg (short city legs a bit closer)
export const legZoom = (i: number) => Math.max(0.5, Math.min(0.78, 0.92 - legs[i].km * 0.0022));

export const zoomAt = (f: number): number => {
  const si = segs.findIndex((s) => f < s.from + s.dur);
  const idx = si < 0 ? segs.length - 1 : si;
  const s = segs[idx];
  if (s.kind === 'drive') return legZoom(s.leg as number);
  if (s.zoom) return s.zoom;
  const li = lastLegBefore(idx);
  // before the first leg: zoom of the first leg
  return li < 0 ? legZoom(0) : legZoom(li);
};

// overview framing of the whole route
const all = legs.flatMap((l) => l.points);
const xs = all.map((p) => p[0]);
const ys = all.map((p) => p[1]);
export const BBOX = {x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys)};
