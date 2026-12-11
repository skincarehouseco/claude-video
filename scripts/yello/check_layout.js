// Face-obstruction QC: estimates each front event's on-screen box and reports any overlap with the
// speaker's face core (eyes/nose/mouth, from faces.py) while the event is visible.
// Usage: node scripts/yello/check_layout.js <compiledSpecsDir> clip1Spec clip3Spec ...
const path = require('path');
const fs = require('fs');
const dir = process.argv[2];
const specs = require(path.resolve(dir, 'specs.js'));

const boxOf = (e) => {
  switch (e.type) {
    case 'sticker': return [e.x, e.y, (e.size ?? 140) * 1.15, (e.size ?? 140) * 1.15];
    case 'meme': return [e.x - 10, e.y - 10, e.w + 20, e.h + 20 + (e.caption ? 56 : 0)];
    case 'drake': return [e.x, e.y, e.size + 20, e.size + 20];
    case 'product': return [e.x, e.y, e.w, e.w * 0.67 + (e.label === false ? 0 : e.w * 0.3)];
    case 'hand': return [e.x, e.y, (e.size ?? 64) * 0.46 * (e.text.length + (e.emoji ? 2 : 0)), (e.size ?? 64) * 1.1];
    case 'heavy': {
      const lines = e.text.split('\n');
      if (e.width) return [e.x, e.y, e.width, e.size * 1.05 * lines.length];
      const k = e.font === 'condensed' ? 0.45 : 0.62;
      return [e.x, e.y, e.size * k * Math.max(...lines.map((l) => l.length)), e.size * 1.05 * lines.length];
    }
    case 'card': {
      const w = e.w ?? 900;
      const rows = e.tiles ? 1 : Math.ceil(e.rows.length / (e.cols ?? 1));
      return [e.x ?? (1020 - w) / 2, e.y, w, 80 + rows * (e.tiles ? 190 : 66)];
    }
    case 'checklist': return [e.x, e.y, e.w, 100 + e.items.length * 82];
    default: return null;
  }
};
const inter = (a, b) => {
  const x = Math.max(a[0], b[0]), y = Math.max(a[1], b[1]);
  const x2 = Math.min(a[0] + a[2], b[0] + b[2]), y2 = Math.min(a[1] + a[3], b[1] + b[3]);
  return x2 > x && y2 > y ? (x2 - x) * (y2 - y) : 0;
};
// regions to keep clear (live-stream graphics that must stay visible) per clip: [x,y,w,h,tStart,tEnd]
const KEEP = {
  all: [[60, 140, 720, 200, 0, 1e9]], // 12.12 CHAMPION SALE banner (full width of the lettering)
  clip1: [[40, 400, 800, 310, 0, 21.0]], // FREE BOWL / YELLO OTMS / LIVE stickers
  // LM source has burned-in overlays: comment screenshots, COMPANY SHUTDOWN, 'I beli dari sebelum kawin weh'
  clip9: [[140, 1215, 650, 345, 21.6, 23.95]],
  clip8: [[160, 400, 820, 1060, 3.8, 9.7], [150, 760, 780, 340, 10.5, 12.2], [180, 290, 720, 110, 24.85, 27.85], [150, 400, 600, 230, 48.2, 49.8]],
};
// TikTok UI: top bar, bottom description, right action icons (x>=940 from y~760), small side margins
const safeOk = (b) => b[1] >= 210 && b[1] + b[3] <= 1390 && b[0] >= 90 && b[0] + b[2] <= 990 && (b[1] + b[3] <= 760 || b[0] + b[2] <= 940);
const cost = (b, e, faces, keep) => {
  let c = 0;
  for (const f of faces) {
    if (!f.core || f.t < e.start || f.t >= e.end) continue;
    c = Math.max(c, inter(b, f.core) / (f.core[2] * f.core[3]) * 10 + inter(b, f.box) / (f.box[2] * f.box[3]));
  }
  for (const k of keep) if (e.end > k[4] && e.start < k[5]) c += inter(b, k) / (b[2] * b[3]) * 3;
  return c;
};
const suggest = (e, b, faces, keep) => {
  let best = null;
  for (let y = 210; y + b[3] <= 1390; y += 20)
    for (let x = 90; x + b[2] <= 990; x += 20) {
      const nb = [x, y, b[2], b[3]];
      if (!safeOk(nb)) continue;
      const c = cost(nb, e, faces, keep) + Math.hypot(x - b[0], y - b[1]) / 4000;
      if (!best || c < best.c) best = {x, y, c};
    }
  return best;
};
let problems = 0;
for (const name of process.argv.slice(3)) {
  const spec = specs[name];
  const faces = JSON.parse(fs.readFileSync(`src/yello/data/${spec.data.id}_faces.json`));
  console.log(`== ${name} (${spec.data.id})`);
  spec.events.forEach((e, i) => {
    const b = boxOf(e);
    if (!b) return;
    let worst = 0, at = null;
    for (const f of faces) {
      if (!f.core || f.t < e.start || f.t >= e.end) continue;
      const ov = inter(b, f.core) / (f.core[2] * f.core[3]);
      if (ov > worst) { worst = ov; at = f; }
    }
    const live = /^clip[1-6]$/.test(spec.data.id); // the 12.12 banner only exists in the live-stream clips
    const keep = [...(live ? KEEP.all : []), ...(KEEP[spec.data.id] ?? [])];
    const offSafe = !safeOk(b);
    const overKeep = keep.some((k) => e.end > k[4] && e.start < k[5] && inter(b, k) > 0.05 * b[2] * b[3]);
    if (worst > 0.02 || offSafe || overKeep) {
      problems++;
      let s = suggest(e, b, faces, keep);
      // FIX mode: shrink until a clean spot exists, print the new placement
      if (process.env.FIX && 'size' in e || process.env.FIX && e.type === 'product') {
        const key = e.type === 'product' ? 'w' : 'size';
        let k = 1, e2 = {...e};
        while ((!s || s.c > 0.05) && k > 0.62) {
          k -= 0.08; e2 = {...e, [key]: Math.round(e[key] * k)};
          s = suggest(e2, boxOf(e2), faces, keep);
        }
        if (s) console.log(`FIX ${spec.data.id} ${e.type} ${e.start} ${e.end} x=${s.x} y=${s.y} ${key}=${e2[key]}`);
      }
      if (!s) { console.log(`  #${i} ${e.type} [${e.start}-${e.end}] no safe spot at all`); return; }
      console.log(`  #${i} ${e.type} ${e.text ?? e.char ?? e.src ?? e.title ?? ''} [${e.start}-${e.end}] box=${b.map(Math.round)}` +
        (worst > 0.02 ? ` covers ${Math.round(worst * 100)}% of face core at t=${at.t} core=${at.core}` : '') + (offSafe ? ' (outside safe zone)' : '') + (overKeep ? ' (covers live banner)' : '') +
        `\n      -> suggest x=${s.x} y=${s.y}` + (s.c > 0.05 ? `  (still cost ${s.c.toFixed(2)}: no clean spot, shorten/resize)` : ''));
    }
  });
}
for (const name of process.argv.slice(3)) {
  const ev = specs[name].events.map((e, i) => ({e, i, b: boxOf(e)})).filter((x) => x.b);
  for (let a = 0; a < ev.length; a++)
    for (let c = a + 1; c < ev.length; c++) {
      const A = ev[a], B = ev[c];
      if (A.e.end <= B.e.start || B.e.end <= A.e.start) continue;
      const ov = inter(A.b, B.b) / Math.min(A.b[2] * A.b[3], B.b[2] * B.b[3]);
      if (ov > 0.08) { problems++; console.log(`  ${name}: #${A.i} ${A.e.type} overlaps #${B.i} ${B.e.type} (${Math.round(ov * 100)}%)`); }
    }
}
console.log(problems ? `${problems} issue(s)` : 'no face/safe-zone issues');
