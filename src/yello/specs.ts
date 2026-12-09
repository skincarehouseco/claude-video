import {ClipData, ClipSpec} from './types';
import clip1 from './data/clip1.json';
import clip3 from './data/clip3.json';
import clip5 from './data/clip5.json';
import clip2 from './data/clip2.json';
import clip4 from './data/clip4.json';
import clip6 from './data/clip6.json';
import clip7 from './data/clip7.json';
import clip8 from './data/clip8.json';

// Product facts used on screen come only from yelloskincare.com (OTMS product page):
//  ingredients: Avena Sativa (Oatmeal), Magnesium Sulphate (Epsom salt), Oryza Sativa (Rice), Cocos Nucifera (Coconut), Curcuma Longa (Turmeric)
//  skin concerns: Acne breakouts, tiny bumps, dull skin · mask 10–15 min, scrub 1–3x/week
// Everything else on screen is the speaker's own words.

const TURMERIC = '#FFC93C';
const RASP = '#EC4D8C';
const cocoaShadow = (n: number) => `${n}px ${n}px 0 #2B1E1A, 0 14px 40px rgba(43,30,26,0.35)`;

/* =========================================================== CLIP 1 — Jerawat & tiny bumps (24.8 s) */
export const clip1Spec: ClipSpec = {
  data: clip1 as ClipData,
  matteFrames: [],
  behind: [],
  events: [
    {type: 'sticker', char: '🙋‍♀️', start: 0.1, end: 1.25, x: 760, y: 760, size: 150, rot: 8},
    {type: 'heavy', text: 'BARU NAIK 😩', start: 1.35, end: 2.4, x: 490, y: 1170, size: 60, rot: -6},
    {type: 'product', start: 2.5, end: 3.45, x: 730, y: 710, w: 198},
    {type: 'heavy', text: 'TENGOK DAHI 👀', start: 3.6, end: 6.6, x: 590, y: 710, size: 46, rot: -8},
    {type: 'arrow', d: 'M 690 840 C 640 900, 600 880, 560 860', head: [560, 860, 200], start: 3.75, end: 6.6},
    {type: 'heavy', text: 'CLEAR ✨', start: 9.8, end: 12.7, x: 750, y: 335, size: 52, color: '#FFE27A', rot: -6},
    {type: 'sticker', char: '✨', start: 10.7, end: 12.7, x: 90, y: 790, size: 110, rot: -10},
    {
      type: 'card',
      title: 'OTMS · UNTUK',
      start: 15.05,
      end: 17.6,
      y: 760,
      x: 640,
      w: 300,
      rows: [
        {at: 15.0, icon: '🔴', text: 'Acne breakouts'},
        {at: 15.45, icon: '🫧', text: 'Tiny bumps'},
        {at: 15.9, icon: '🌥️', text: 'Dull skin'},
      ],
    },
    {type: 'heavy', text: 'GARU SEMALAM 🙈', start: 19.7, end: 22.9, x: 570, y: 710, size: 45, rot: -6},
    {type: 'heavy', text: 'KECUT!', start: 23.2, end: 24.0, x: 650, y: 470, size: 120, color: TURMERIC, rot: -8, font: 'condensed'},
    {type: 'sticker', char: '🤏', start: 23.25, end: 24.0, x: 780, y: 1240, size: 120, rot: 10},
    {type: 'product', start: 24.0, end: 24.84, x: 710, y: 350, w: 276},
  ],
  sfx: [
    [0.1, 'pop', 0.35],
    [2.5, 'pop', 0.32],
    [9.8, 'sparkle', 0.3],
    [14.9, 'pop', 0.3],
    [23.2, 'impact', 0.3],
  ],
};

/* =========================================================== CLIP 3 — Bau gulai lemak?! (28 s) */
export const clip3Spec: ClipSpec = {
  data: clip3 as ClipData,
  matteFrames: [[309, 362]],
  behind: [{text: 'LEMAK?!', start: 10.3, end: 12.07, top: 520, size: 300, color: TURMERIC, slam: true, stagger: 0.025, shadow: cocoaShadow(8)}],
  zoom: [
    [10.25, 1.0],
    [10.33, 1.1],
    [12.0, 1.06],
  ],
  shakes: [10.3],
  events: [
    {type: 'heavy', text: 'SOALAN VIEWER:', start: 0.1, end: 5.1, x: 570, y: 350, size: 48, rot: -4},
    {type: 'heavy', text: 'BAU KUNYIT\nKE? 👃', start: 2.3, end: 5.1, x: 530, y: 420, size: 74, rot: -4},
    {type: 'sticker', char: '🙅‍♀️', start: 5.2, end: 7.3, x: 760, y: 720, size: 150, rot: 6},
    {type: 'vignette', start: 9.2, end: 10.3},
    {type: 'flash', at: 10.3, strength: 0.7},
    {type: 'rain', char: '🍛', start: 14.5, end: 17.5, count: 16, size: 110},
    {type: 'heavy', text: 'BAU SKINCARE ✨', start: 21.6, end: 22.65, x: 510, y: 650, size: 55, rot: -6},
    {type: 'heavy', text: 'TAK BUSUK ✓', start: 22.7, end: 24.65, x: 410, y: 350, size: 85, color: '#FFE27A', rot: -6},
    {type: 'product', start: 25.4, end: 27.98, x: 690, y: 350, w: 300},
    {type: 'heavy', text: 'KUNYIT ✔ TAPI BUKAN KUNYIT HIDUP', start: 26.1, end: 27.98, x: 90, y: 1330, size: 31, rot: -4},
  ],
  sfx: [
    [0.1, 'pop', 0.35],
    [2.3, 'click', 0.3],
    [5.2, 'pop', 0.3],
    [9.4, 'riser', 0.35],
    [10.3, 'impact', 0.5],
    [14.5, 'sparkle', 0.25],
    [22.7, 'ding', 0.3],
    [25.4, 'pop', 0.3],
  ],
};

/* =========================================================== CLIP 5 — 5 ingredient je (21 s) */
export const clip5Spec: ClipSpec = {
  data: clip5 as ClipData,
  matteFrames: [[118, 170]],
  behind: [{text: 'SIMPLE', start: 4.0, end: 5.65, top: 330, size: 290, color: '#FFFFFF', shadow: '0 10px 40px rgba(43,30,26,0.35)'}],
  events: [
    {type: 'heavy', text: '5 INGREDIENT\nJE?! 🤯', start: 0.1, end: 1.5, x: 490, y: 350, size: 66, color: '#FFE27A', rot: -5},
    {type: 'product', start: 1.6, end: 3.9, x: 90, y: 350, w: 258},
    {
      type: 'card',
      title: 'OTMS · 5 INGREDIENTS (OFFICIAL)',
      start: 7.7,
      end: 17.3,
      y: 350,
      w: 900,
      x: 90,
      cols: 5,
      tiles: true,
      rows: [
        {at: 9.0, icon: '🌾', text: 'Oatmeal', sub: 'oat'},
        {at: 11.4, icon: '🧂', text: 'Epsom salt', sub: 'garam'},
        {at: 12.2, icon: '🍚', text: 'Rice', sub: 'nasi'},
        {at: 13.8, icon: '🥥', text: 'Coconut', sub: 'kelapa'},
        {at: 15.2, icon: '🟡', text: 'Turmeric', sub: 'kunyit'},
      ],
    },
    {type: 'heavy', text: '5/5 ✓', start: 16.35, end: 17.3, x: 650, y: 620, size: 81, color: '#FFE27A', rot: -6},
    {type: 'sticker', char: '🙅‍♀️', start: 20.2, end: 21.01, x: 780, y: 360, size: 150, rot: 6},
  ],
  sfx: [
    [0.1, 'impact', 0.3],
    [1.6, 'pop', 0.32],
    [4.0, 'whoosh', 0.3],
    [7.7, 'pop', 0.28],
    [9.0, 'click', 0.22],
    [11.4, 'click', 0.22],
    [12.2, 'click', 0.22],
    [13.8, 'click', 0.22],
    [15.2, 'click', 0.22],
    [16.4, 'ding', 0.3],
    [20.15, 'scratch', 0.45],
  ],
};

/* =========================================================== CLIP 2 — Cara bancuh OTMS (41.3 s) */
export const clip2Spec: ClipSpec = {
  data: clip2 as ClipData,
  matteFrames: [[999, 1062]],
  behind: [{text: '10–15', start: 33.3, end: 35.4, top: 330, size: 300, color: TURMERIC, shadow: cocoaShadow(8)}],
  events: [
    {type: 'heavy', text: '2 SCOOP 🥄', start: 0.1, end: 2.35, x: 280, y: 1200, size: 96, color: '#FFE27A', rot: -6},
    {type: 'product', start: 0.15, end: 2.35, x: 790, y: 230, w: 190},
    {type: 'heavy', text: '+ TONER 💦', start: 5.6, end: 7.7, x: 560, y: 360, size: 60, rot: -6},
    {type: 'heavy', text: 'TUANG 💧', start: 7.8, end: 9.5, x: 600, y: 360, size: 60, rot: -6},
    {type: 'heavy', text: 'GAUL JE 🥣', start: 9.6, end: 11.0, x: 600, y: 360, size: 60, rot: -6},
    {
      type: 'card',
      title: 'BOLEH MIX DENGAN · OFFICIAL',
      start: 11.1,
      end: 16.15,
      y: 330,
      w: 760,
      x: 140,
      cols: 2,
      rows: [
        {at: 11.2, icon: '💧', text: 'Air'},
        {at: 11.45, icon: '🧴', text: 'Toner / essence'},
        {at: 11.7, icon: '🥛', text: 'Yogurt'},
        {at: 11.95, icon: '🌵', text: 'Aloe vera gel'},
        {at: 12.2, icon: '🍯', text: 'Honey'},
        {at: 12.45, icon: '🍵', text: 'Green tea'},
      ],
    },
    {type: 'heavy', text: 'JANGAN CAIR! ⚠️', start: 14.9, end: 16.15, x: 170, y: 1310, size: 61, color: '#FF5A5A', rot: -5},
    {type: 'heavy', text: 'TEXTURE YANG BETUL ✅', start: 18.9, end: 23.35, x: 330, y: 370, size: 53, rot: -5},
    {type: 'heavy', text: 'ATAS JERAWAT JE ✓', start: 29.6, end: 31.3, x: 430, y: 350, size: 52, rot: -5},
    {type: 'heavy', text: 'SATU MUKA ✓', start: 31.3, end: 33.25, x: 600, y: 380, size: 55, rot: -5},
    {type: 'heavy', text: 'MINIT JE! ⏱️', start: 33.8, end: 35.4, x: 530, y: 590, size: 60, rot: -6},
    {type: 'heavy', text: 'JANGAN MALAS! 💪', start: 40.35, end: 41.28, x: 290, y: 710, size: 64, color: '#FFE27A', rot: -5},
  ],
  sfx: [
    [0.1, 'pop', 0.35],
    [5.6, 'click', 0.3],
    [9.6, 'pop', 0.28],
    [11.1, 'pop', 0.3],
    [14.9, 'impact', 0.32],
    [33.3, 'whoosh', 0.32],
    [40.35, 'impact', 0.3],
  ],
};

/* =========================================================== CLIP 4 — Kulit kering tips (37.4 s) */
export const clip4Spec: ClipSpec = {
  data: clip4 as ClipData,
  matteFrames: [[508, 572]],
  behind: [{text: 'GARAM', start: 17.0, end: 19.05, top: 330, size: 300, color: '#FFFFFF', shadow: cocoaShadow(7)}],
  events: [
    {type: 'heavy', text: 'SOALAN VIEWER:', start: 0.1, end: 2.75, x: 560, y: 350, size: 46, rot: -4},
    {type: 'heavy', text: 'KULIT KERING?\nCARA MIX 👇', start: 0.4, end: 2.75, x: 470, y: 420, size: 64, rot: -4, color: '#FFE27A'},
    {
      type: 'card',
      title: 'KULIT KERING · MIX DENGAN',
      start: 5.0,
      end: 13.35,
      y: 350,
      w: 900,
      x: 90,
      cols: 4,
      tiles: true,
      rows: [
        {at: 5.8, icon: '❌', text: 'Air kosong'},
        {at: 7.0, icon: '🥛', text: 'Greek yogurt'},
        {at: 7.9, icon: '🌵', text: 'Aloe vera gel'},
        {at: 10.3, icon: '🧴', text: 'Toner pekat'},
      ],
    },
    {type: 'heavy', text: 'EPSOM SALT ✔ (OFFICIAL)', start: 18.1, end: 22.0, x: 90, y: 1290, size: 45, rot: -4},
    {
      type: 'card',
      title: 'IKUT JENIS KULIT',
      start: 22.1,
      end: 28.4,
      y: 350,
      w: 900,
      x: 90,
      cols: 2,
      rows: [
        {at: 22.6, icon: '💧', text: 'Berminyak', sub: 'air kosong ✓'},
        {at: 25.9, icon: '🏜️', text: 'Kering', sub: 'yogurt / aloe / toner ✓'},
      ],
    },
    {type: 'sticker', char: '🍓', start: 31.4, end: 32.75, x: 810, y: 590, size: 140, rot: -8},
    {type: 'sticker', char: '🥭', start: 32.8, end: 34.6, x: 810, y: 490, size: 140, rot: 8},
  ],
  sfx: [
    [0.1, 'pop', 0.35],
    [5.8, 'scratch', 0.35],
    [7.0, 'click', 0.25],
    [7.9, 'click', 0.25],
    [10.3, 'click', 0.25],
    [17.0, 'whoosh', 0.3],
    [22.1, 'pop', 0.3],
    [31.4, 'pop', 0.32],
    [32.8, 'pop', 0.32],
  ],
};

/* =========================================================== CLIP 6 — Filter ke? Result 2 minggu (37.7 s) */
export const clip6Spec: ClipSpec = {
  data: clip6 as ClipData,
  matteFrames: [[745, 790]],
  behind: [{text: '2 MINGGU', start: 24.9, end: 26.3, top: 330, size: 250, color: TURMERIC, shadow: cocoaShadow(7)}],
  zoom: [
    [6.0, 1.0],
    [7.4, 1.32],
    [8.9, 1.32],
    [9.3, 1.0],
  ],
  shakes: [7.4],
  events: [
    {type: 'heavy', text: 'SERIUS ‼️', start: 0.05, end: 2.15, x: 450, y: 370, size: 96, color: '#FFE27A', rot: -6},
    {type: 'heavy', text: 'ZOOM 🔍', start: 6.1, end: 8.9, x: 550, y: 350, size: 100, color: '#FFE27A', rot: -6},
    {type: 'vignette', start: 6.1, end: 7.4},
    {type: 'heavy', text: 'TAK ADA FILTER 🙅‍♀️', start: 10.0, end: 12.7, x: 410, y: 350, size: 46, rot: -5},
    {type: 'heavy', text: 'CLEAR ✨', start: 15.5, end: 18.15, x: 550, y: 350, size: 100, color: '#FFE27A', rot: -6},
    {
      type: 'card',
      title: 'ROUTINE DIA',
      start: 18.2,
      end: 20.75,
      y: 350,
      w: 520,
      x: 470,
      rows: [
        {at: 18.5, icon: '🧴', text: 'Skincare sama'},
        {at: 19.6, icon: '✨', text: '+ OTMS konsisten'},
      ],
    },
    {type: 'heavy', text: 'JEREBU 😷', start: 22.9, end: 23.55, x: 600, y: 380, size: 60, rot: -5},
    {type: 'heavy', text: '*pengalaman peribadi, hasil berbeza', start: 23.6, end: 29.05, x: 100, y: 1335, size: 28, rot: 0},
    {type: 'heavy', text: 'MINGGU 1: CLEAR ✅', start: 26.3, end: 27.85, x: 410, y: 370, size: 55, rot: -5},
    {type: 'heavy', text: '1', start: 32.7, end: 35.5, x: 640, y: 380, size: 120, color: '#FF5A5A', rot: -8, font: 'condensed'},
    {type: 'heavy', text: '2', start: 33.4, end: 35.5, x: 760, y: 380, size: 120, color: '#FF5A5A', rot: 6, font: 'condensed'},
    {type: 'heavy', text: '3', start: 33.8, end: 35.5, x: 880, y: 380, size: 120, color: '#FF5A5A', rot: -6, font: 'condensed'},
    {type: 'product', start: 35.6, end: 37.69, x: 680, y: 360, w: 300},
    {type: 'heavy', text: 'CONSISTENT ✓', start: 35.9, end: 37.69, x: 300, y: 1255, size: 76, color: '#FFE27A', rot: -5},
  ],
  sfx: [
    [0.05, 'impact', 0.3],
    [6.0, 'riser', 0.3],
    [7.4, 'impact', 0.4],
    [10.0, 'click', 0.3],
    [15.5, 'sparkle', 0.3],
    [18.2, 'pop', 0.28],
    [24.9, 'whoosh', 0.3],
    [32.7, 'click', 0.25],
    [33.4, 'click', 0.25],
    [33.8, 'click', 0.25],
    [35.6, 'pop', 0.3],
  ],
};

/* =========================================================== CLIP 7 — OTMS pakai hari-hari? (21.6 s, separate shoot, original lighting) */
// Usage card: official page — mask 10–15 min daily or every other day; scrub 1–3x a week.
export const clip7Spec: ClipSpec = {
  data: clip7 as ClipData,
  origin: {x: 470, y: 800},
  zoom: [[0, 1.0], [2.0, 1.0], [2.14, 1.08], [4.85, 1.08], [9.2, 1.0], [13.9, 1.0], [14.05, 1.14], [15.95, 1.14], [16.15, 1.0], [19.4, 1.0], [19.55, 1.1]],
  shakes: [14.3, 20.4],
  matteFrames: [[0, 62]],
  behind: [{text: 'HARI-HARI?', start: 0.15, end: 2.05, top: 265, size: 215, color: TURMERIC, shadow: cocoaShadow(8), slam: true}],
  broll: [
    {src: 'yello/broll/powder.mp4', start: 4.92, end: 7.64, from: 0.2, zoom: [1.04, 1.12]},
    {src: 'yello/broll/honey_hand.mp4', start: 7.64, end: 9.22, from: 0.4, zoom: [1.1, 1.0]},
    {src: 'yello/broll/yogurt_mix.mp4', start: 12.78, end: 13.98, from: 1.4, zoom: [1.0, 1.08]},
  ],
  events: [
    {type: 'heavy', text: 'YES! ✅', start: 2.08, end: 3.0, x: 140, y: 300, width: 800, align: 'center', size: 120, color: '#FFE27A', rot: -6},
    {type: 'heavy', text: 'OTMS HARI-HARI ✔', start: 3.5, end: 4.9, x: 140, y: 330, width: 800, align: 'center', size: 64, rot: -3},
    {
      type: 'checklist',
      title: 'OTMS',
      start: 6.0,
      end: 8.4,
      x: 160,
      y: 290,
      w: 760,
      items: [
        {at: 6.6, text: 'No active ingredient'},
        {at: 7.05, text: 'No retinol'},
        {at: 7.45, text: 'No AHA / BHA'},
      ],
    },
    {type: 'heavy', text: 'BOLEH SETIAP HARI ☀️', start: 8.4, end: 9.2, x: 140, y: 330, width: 800, align: 'center', size: 60, rot: -3},
    {
      type: 'card',
      title: 'DALAM OTMS ADA · 5 INGREDIENTS (OFFICIAL)',
      start: 9.3,
      end: 12.75,
      y: 1040,
      w: 840,
      x: 100,
      cols: 5,
      tiles: true,
      rows: [
        {at: 9.35, icon: '🌾', text: 'Oatmeal'},
        {at: 9.35, icon: '🧂', text: 'Epsom salt'},
        {at: 9.35, icon: '🍚', text: 'Rice'},
        {at: 9.35, icon: '🥥', text: 'Coconut'},
        {at: 9.35, icon: '🟡', text: 'Turmeric'},
      ],
    },
    {type: 'heavy', text: 'SETIAP HARI ✔', start: 12.8, end: 13.95, x: 140, y: 330, width: 800, align: 'center', size: 66, rot: -3},
    {type: 'vignette', start: 14.0, end: 15.95},
    {type: 'heavy', text: 'JANGAN\nSCRUB! ❌', start: 14.25, end: 15.95, x: 140, y: 240, width: 800, align: 'center', size: 104, color: '#FF5A5A', rot: -4},
    {
      type: 'card',
      title: 'CARA GUNA · OFFICIAL',
      big: true,
      start: 16.15,
      end: 19.45,
      y: 1110,
      w: 800,
      x: 120,
      rows: [
        {at: 16.3, icon: '🧖‍♀️', text: 'Mask: setiap hari / selang sehari'},
        {at: 17.1, icon: '🧽', text: 'Scrub: 1–3x seminggu je'},
      ],
    },
    {type: 'heavy', text: 'ROSAK 💥', start: 20.4, end: 21.57, x: 140, y: 1130, width: 800, align: 'center', size: 112, color: '#FF5A5A', rot: -4},
  ],
  sfx: [
    [0.15, 'impact', 0.32],
    [2.08, 'ding', 0.32],
    [3.5, 'pop', 0.25],
    [4.9, 'whoosh', 0.3],
    [6.0, 'pop', 0.26],
    [6.6, 'ding', 0.18],
    [7.05, 'ding', 0.18],
    [7.45, 'ding', 0.18],
    [7.62, 'whoosh', 0.22],
    [9.3, 'pop', 0.26],
    [12.76, 'whoosh', 0.22],
    [14.0, 'scratch', 0.4],
    [14.25, 'impact', 0.35],
    [16.15, 'pop', 0.26],
    [20.4, 'impact', 0.32],
  ],
};

/* =========================================================== CLIP 8 — LM Cosmetics brushes (54.7 s, dramatic cut) */
// Not a Yello video: separate client edit that reuses the engine. Every on-screen line is the speaker's own words.
// The source already has burned-in overlays (comment screenshots 3.8–9.6 s, "COMPANY SHUTDOWN" 10.6–12.1 s,
// "I beli dari sebelum kawin weh" 24.9–27.8 s, LM brush insert 15.2–16.4 s); nothing is placed over them.
export const clip8Spec: ClipSpec = {
  data: clip8 as ClipData,
  origin: {x: 540, y: 760},
  music: 'lm/drama_bed.wav',
  musicVolume: 0.1,
  // camera does the drama: punch-ins on stressed words, slow tension push-ins, snap zooms with roll + shake,
  // zoom-blur transitions. Zoom stays <= 1.08 over the burned-in comment screenshots / checklist so they are not cropped.
  zoom: [
    [0, 1.28], [0.55, 1.0], [1.6, 1.0], [1.7, 1.12], [2.05, 1.12], [2.15, 1.2], [2.95, 1.2], [3.3, 1.06], [3.75, 1.1], [3.85, 1.0],
    [9.55, 1.06], [9.65, 1.0], [10.55, 1.0], [11.42, 1.12], [11.52, 1.36], [12.05, 1.36], [12.2, 1.0],
    [12.82, 1.0], [12.9, 1.12], [13.6, 1.12], [13.7, 1.0], [14.12, 1.0], [14.2, 1.18], [14.85, 1.18], [15.0, 1.0],
    [15.2, 1.0], [16.35, 1.12], [16.45, 1.0], [17.0, 1.0], [17.1, 1.16], [18.05, 1.16], [18.2, 1.0],
    [19.4, 1.0], [21.9, 1.1], [22.1, 1.0], [23.45, 1.0], [23.55, 1.2], [24.2, 1.2], [24.3, 1.3], [24.75, 1.3], [24.85, 1.0],
    [27.8, 1.05], [28.0, 1.05], [28.1, 1.16], [29.1, 1.16], [29.25, 1.0], [30.85, 1.0], [30.95, 1.1], [31.8, 1.1], [31.9, 1.22],
    [32.45, 1.22], [32.6, 1.0], [33.3, 1.0], [33.4, 1.26], [34.35, 1.26], [34.5, 1.0],
    [36.95, 1.12], [37.05, 1.18], [37.7, 1.18], [37.8, 1.22], [38.18, 1.22], [38.28, 1.36], [38.85, 1.36], [39.0, 1.0],
    [39.4, 1.0], [40.9, 1.1], [41.05, 1.0], [44.4, 1.2], [44.5, 1.26], [44.9, 1.26], [45.05, 1.0],
    [47.3, 1.0], [47.4, 1.12], [48.1, 1.12], [48.2, 1.0], [49.8, 1.0], [49.9, 1.08], [50.75, 1.08], [50.85, 1.0], [54.7, 1.3],
  ],
  tilts: [
    [11.42, 0], [11.52, -4], [12.05, -4], [12.2, 0], [14.12, 0], [14.2, 3], [14.85, 3], [15.0, 0],
    [24.2, 0], [24.3, 3], [24.75, 3], [24.85, 0], [33.3, 0], [33.4, 5], [34.35, 5], [34.5, 0],
    [38.18, 0], [38.28, -4], [38.85, -4], [39.0, 0], [50.85, 0], [54.7, 2],
  ],
  blurs: [0.05, 3.8, 9.6, 12.12, 14.95, 16.4, 18.12, 24.8, 29.18, 32.52, 34.42, 38.92, 41.0, 44.98, 48.15, 50.8],
  shakes: [11.52, 17.1, 24.3, 31.9, 33.4, 38.28],
  grades: [{start: 11.45, end: 12.15}, {start: 41.0, end: 44.95, amount: 0.7}, {start: 50.85, end: 54.8}],
  matteFrames: [],
  behind: [],
  events: [
    {type: 'vignette', start: 0, end: 3.8},
    {type: 'vignette', start: 11.45, end: 12.15},
    {type: 'flash', at: 11.52, strength: 0.7},
    {type: 'flash', at: 15.2, strength: 0.5},
    {type: 'vignette', start: 33.4, end: 34.4},
    {
      type: 'checklist',
      mark: 'x',
      title: 'PANTANG LARANG CUCI BRUSH',
      start: 36.65,
      end: 38.2,
      x: 140,
      y: 1120,
      w: 800,
      items: [
        {at: 37.0, text: 'Tak boleh rendam'},
        {at: 37.75, text: 'Tak boleh apa-apa'},
      ],
    },
    {type: 'flash', at: 38.28, strength: 0.6},
    {type: 'vignette', start: 41.0, end: 44.95},
    {
      type: 'card',
      title: 'NAK TRY? MULA DENGAN 👇',
      big: true,
      start: 46.6,
      end: 48.15,
      x: 140,
      y: 1170,
      w: 800,
      rows: [{at: 47.35, icon: '🖌️', text: 'LM Angled Foundation Brush'}],
    },
    {type: 'vignette', start: 50.85, end: 54.7},
  ],
  sfx: [
    [0.0, 'boom', 0.4],
    [0.05, 'whoosh', 0.3],
    [2.15, 'impact', 0.22],
    [3.8, 'whoosh', 0.28],
    [9.6, 'whoosh', 0.25],
    [9.9, 'swell', 0.32],
    [11.52, 'boom', 0.55],
    [12.12, 'whoosh', 0.28],
    [14.2, 'impact', 0.22],
    [14.95, 'whoosh', 0.28],
    [15.2, 'sparkle', 0.25],
    [16.4, 'whoosh', 0.25],
    [17.1, 'impact', 0.3],
    [23.55, 'impact', 0.25],
    [24.3, 'boom', 0.4],
    [24.8, 'whoosh', 0.25],
    [28.1, 'impact', 0.22],
    [31.9, 'impact', 0.28],
    [33.4, 'scratch', 0.35],
    [34.42, 'whoosh', 0.25],
    [36.65, 'pop', 0.22],
    [37.0, 'click', 0.28],
    [37.75, 'click', 0.28],
    [38.28, 'boom', 0.5],
    [38.92, 'whoosh', 0.25],
    [41.0, 'heartbeat', 0.45],
    [42.0, 'heartbeat', 0.4],
    [43.0, 'heartbeat', 0.35],
    [44.5, 'impact', 0.22],
    [44.98, 'whoosh', 0.25],
    [46.6, 'pop', 0.22],
    [47.35, 'ding', 0.22],
    [48.15, 'whoosh', 0.22],
    [50.8, 'swell', 0.22],
    [51.3, 'heartbeat', 0.45],
    [52.3, 'heartbeat', 0.4],
    [53.3, 'heartbeat', 0.35],
    [54.2, 'sparkle', 0.3],
  ],
};


export const SPECS: Record<string, ClipSpec> = {1: clip1Spec, 2: clip2Spec, 3: clip3Spec, 4: clip4Spec, 5: clip5Spec, 6: clip6Spec, 7: clip7Spec, 8: clip8Spec};
