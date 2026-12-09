import {ClipData, ClipSpec} from './types';
import clip1 from './data/clip1.json';
import clip3 from './data/clip3.json';
import clip5 from './data/clip5.json';
import clip2 from './data/clip2.json';
import clip4 from './data/clip4.json';
import clip6 from './data/clip6.json';
import clip7 from './data/clip7.json';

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
    {type: 'hand', text: 'baru naik', emoji: '😩', start: 1.35, end: 2.4, x: 580, y: 1180, size: 70, rot: -6},
    {type: 'product', start: 2.5, end: 3.45, x: 700, y: 730, w: 260},
    {type: 'hand', text: 'tengok dahi', emoji: '👀', start: 3.6, end: 6.6, x: 600, y: 760, size: 64, rot: -8},
    {type: 'arrow', d: 'M 690 840 C 640 900, 600 880, 560 860', head: [560, 860, 200], start: 3.75, end: 6.6},
    {type: 'meme', src: 'yello/memes/monkey_puppet.jpg', start: 5.4, end: 8.2, x: 660, y: 182, w: 340, h: 225, pos: '100% 50%', caption: 'filter ke tu?', rot: 5},
    {type: 'heavy', text: 'CLEAR ✨', start: 9.8, end: 12.7, x: 600, y: 335, size: 86, color: '#FFE27A', rot: -6},
    {type: 'sticker', char: '✨', start: 10.7, end: 12.7, x: 80, y: 800, size: 110, rot: -10},
    {
      type: 'card',
      title: 'OTMS · UNTUK',
      start: 14.9,
      end: 17.6,
      y: 170,
      x: 662,
      w: 370,
      rows: [
        {at: 15.0, icon: '🔴', text: 'Acne breakouts'},
        {at: 15.45, icon: '🫧', text: 'Tiny bumps'},
        {at: 15.9, icon: '🌥️', text: 'Dull skin'},
      ],
    },
    {type: 'meme', src: 'yello/memes/leonardo_dicaprio_cheers.jpg', start: 17.7, end: 19.55, x: 660, y: 182, w: 340, h: 228, pos: '30% 40%', caption: 'memang clear', rot: 4},
    {type: 'hand', text: 'garu semalam', emoji: '🙈', start: 19.7, end: 22.9, x: 640, y: 760, size: 62, rot: -6},
    {type: 'heavy', text: 'KECUT!', start: 23.2, end: 24.0, x: 720, y: 600, size: 120, color: TURMERIC, rot: -8, font: 'condensed'},
    {type: 'sticker', char: '🤏', start: 23.25, end: 24.0, x: 780, y: 1240, size: 120, rot: 10},
    {type: 'product', start: 24.0, end: 24.84, x: 680, y: 280, w: 300},
  ],
  sfx: [
    [0.1, 'pop', 0.35],
    [2.5, 'pop', 0.32],
    [5.4, 'pop', 0.35],
    [9.8, 'sparkle', 0.3],
    [14.9, 'pop', 0.3],
    [17.7, 'ding', 0.25],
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
    {type: 'hand', text: 'soalan viewer:', start: 0.1, end: 5.1, x: 600, y: 350, size: 56, rot: -4},
    {type: 'heavy', text: 'BAU KUNYIT\nKE? 👃', start: 2.3, end: 5.1, x: 580, y: 420, size: 74, rot: -4},
    {type: 'sticker', char: '🙅‍♀️', start: 5.2, end: 7.3, x: 760, y: 720, size: 150, rot: 6},
    {type: 'vignette', start: 9.2, end: 10.3},
    {type: 'flash', at: 10.3, strength: 0.7},
    {type: 'meme', src: 'yello/memes/surprised_pikachu.jpg', start: 12.8, end: 14.5, x: 30, y: 380, w: 340, h: 290, pos: '50% 60%', caption: 'bau gulai lemak?!', rot: 5},
    {type: 'rain', char: '🍛', start: 14.5, end: 17.5, count: 16, size: 110},
    {type: 'hand', text: 'bau skincare', emoji: '✨', start: 21.6, end: 22.65, x: 620, y: 760, size: 64, rot: -6},
    {type: 'heavy', text: 'TAK BUSUK ✓', start: 22.7, end: 24.65, x: 420, y: 345, size: 92, color: '#FFE27A', rot: -6},
    {type: 'product', start: 25.4, end: 27.98, x: 720, y: 300, w: 300},
    {type: 'hand', text: 'kunyit ✔ tapi bukan kunyit hidup', start: 26.1, end: 27.98, x: 40, y: 1320, size: 54, rot: -4},
  ],
  sfx: [
    [0.1, 'pop', 0.35],
    [2.3, 'click', 0.3],
    [5.2, 'pop', 0.3],
    [9.4, 'riser', 0.35],
    [10.3, 'impact', 0.5],
    [12.8, 'pop', 0.38],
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
    {type: 'heavy', text: '5 INGREDIENT\nJE?! 🤯', start: 0.1, end: 1.5, x: 500, y: 345, size: 72, color: '#FFE27A', rot: -5},
    {type: 'product', start: 1.6, end: 3.9, x: 30, y: 360, w: 280},
    {
      type: 'card',
      title: 'OTMS · 5 INGREDIENTS (OFFICIAL)',
      start: 7.7,
      end: 17.3,
      y: 330,
      w: 960,
      x: 30,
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
    {type: 'heavy', text: '5/5 ✓', start: 16.35, end: 17.3, x: 740, y: 620, size: 96, color: '#FFE27A', rot: -6},
    {type: 'meme', src: 'yello/memes/monkey_puppet.jpg', start: 17.4, end: 20.15, x: 32, y: 345, w: 390, h: 300, pos: '100% 50%', caption: 'baca label 40 bahan', rot: -5},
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
    [17.4, 'pop', 0.35],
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
    {type: 'product', start: 0.15, end: 2.35, x: 680, y: 240, w: 280},
    {type: 'hand', text: '+ toner', emoji: '💦', start: 5.6, end: 7.7, x: 560, y: 360, size: 70, rot: -6},
    {type: 'hand', text: 'tuang', emoji: '💧', start: 7.8, end: 9.5, x: 600, y: 360, size: 70, rot: -6},
    {type: 'hand', text: 'gaul je', emoji: '🥣', start: 9.6, end: 11.0, x: 600, y: 360, size: 70, rot: -6},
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
    {type: 'heavy', text: 'JANGAN CAIR! ⚠️', start: 14.9, end: 16.15, x: 220, y: 1300, size: 80, color: '#FF5A5A', rot: -5},
    {type: 'hand', text: 'texture yang betul', emoji: '✅', start: 18.9, end: 23.35, x: 460, y: 380, size: 62, rot: -5},
    {type: 'drake', no: 'meleleh, cair 💧', yes: 'pekat, tak jatuh ✅', yesAt: 26.3, start: 23.4, end: 29.5, x: 640, y: 330, size: 360},
    {type: 'hand', text: 'atas jerawat je ✓', start: 29.6, end: 31.3, x: 560, y: 380, size: 60, rot: -5},
    {type: 'hand', text: 'satu muka ✓', start: 31.3, end: 33.25, x: 600, y: 380, size: 64, rot: -5},
    {type: 'hand', text: 'minit je!', emoji: '⏱️', start: 33.8, end: 35.4, x: 600, y: 660, size: 70, rot: -6},
    {type: 'meme', src: 'yello/memes/shaq_sleep.jpg', start: 35.5, end: 40.3, x: 640, y: 340, w: 320, h: 152, pos: '50% 0%', caption: '10 minit pun malas', rot: 4},
    {type: 'heavy', text: 'JANGAN MALAS! 💪', start: 40.35, end: 41.28, x: 280, y: 720, size: 76, color: '#FFE27A', rot: -5},
  ],
  sfx: [
    [0.1, 'pop', 0.35],
    [5.6, 'click', 0.3],
    [9.6, 'pop', 0.28],
    [11.1, 'pop', 0.3],
    [14.9, 'impact', 0.32],
    [23.4, 'pop', 0.35],
    [26.3, 'ding', 0.28],
    [33.3, 'whoosh', 0.32],
    [35.5, 'pop', 0.35],
    [40.35, 'impact', 0.3],
  ],
};

/* =========================================================== CLIP 4 — Kulit kering tips (37.4 s) */
export const clip4Spec: ClipSpec = {
  data: clip4 as ClipData,
  matteFrames: [[508, 572]],
  behind: [{text: 'GARAM', start: 17.0, end: 19.05, top: 330, size: 300, color: '#FFFFFF', shadow: cocoaShadow(7)}],
  events: [
    {type: 'hand', text: 'soalan viewer:', start: 0.1, end: 2.75, x: 560, y: 350, size: 54, rot: -4},
    {type: 'heavy', text: 'KULIT KERING?\nCARA MIX 👇', start: 0.4, end: 2.75, x: 520, y: 420, size: 64, rot: -4, color: '#FFE27A'},
    {
      type: 'card',
      title: 'KULIT KERING · MIX DENGAN',
      start: 5.0,
      end: 13.35,
      y: 330,
      w: 960,
      x: 30,
      cols: 4,
      tiles: true,
      rows: [
        {at: 5.8, icon: '❌', text: 'Air kosong'},
        {at: 7.0, icon: '🥛', text: 'Greek yogurt'},
        {at: 7.9, icon: '🌵', text: 'Aloe vera gel'},
        {at: 10.3, icon: '🧴', text: 'Toner pekat'},
      ],
    },
    {type: 'hand', text: 'Epsom salt ✔ (official)', start: 18.1, end: 22.0, x: 40, y: 1250, size: 52, rot: -4},
    {
      type: 'card',
      title: 'IKUT JENIS KULIT',
      start: 22.1,
      end: 28.4,
      y: 330,
      w: 960,
      x: 30,
      cols: 2,
      rows: [
        {at: 22.6, icon: '💧', text: 'Berminyak', sub: 'air kosong ✓'},
        {at: 25.9, icon: '🏜️', text: 'Kering', sub: 'yogurt / aloe / toner ✓'},
      ],
    },
    {type: 'sticker', char: '🍓', start: 31.4, end: 32.75, x: 780, y: 700, size: 140, rot: -8},
    {type: 'sticker', char: '🥭', start: 32.8, end: 34.6, x: 880, y: 620, size: 140, rot: 8},
    {type: 'drake', no: 'yogurt strawberry / mango 🍓🥭', yes: 'Greek yogurt plain ✅', yesAt: 35.1, start: 33.0, end: 37.36, x: 30, y: 330, size: 360, rot: -4},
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
    [33.0, 'pop', 0.3],
    [35.1, 'ding', 0.28],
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
    {type: 'heavy', text: 'SERIUS ‼️', start: 0.05, end: 2.15, x: 500, y: 380, size: 96, color: '#FFE27A', rot: -6},
    {type: 'meme', src: 'yello/memes/fry.jpg', start: 2.25, end: 3.95, x: 640, y: 360, w: 320, h: 230, pos: '62% 40%', caption: 'filter ke?', rot: 4},
    {type: 'heavy', text: 'ZOOM 🔍', start: 6.1, end: 8.9, x: 560, y: 360, size: 100, color: '#FFE27A', rot: -6},
    {type: 'vignette', start: 6.1, end: 7.4},
    {type: 'hand', text: 'tak ada filter', emoji: '🙅‍♀️', start: 10.0, end: 12.7, x: 520, y: 360, size: 64, rot: -5},
    {type: 'heavy', text: 'CLEAR ✨', start: 15.5, end: 18.15, x: 560, y: 380, size: 100, color: '#FFE27A', rot: -6},
    {
      type: 'card',
      title: 'ROUTINE DIA',
      start: 18.2,
      end: 20.75,
      y: 330,
      w: 520,
      x: 480,
      rows: [
        {at: 18.5, icon: '🧴', text: 'Skincare sama'},
        {at: 19.6, icon: '✨', text: '+ OTMS konsisten'},
      ],
    },
    {type: 'hand', text: 'jerebu', emoji: '😷', start: 22.9, end: 23.55, x: 600, y: 380, size: 70, rot: -5},
    {type: 'hand', text: '*pengalaman peribadi, hasil berbeza', start: 23.6, end: 31.8, x: 24, y: 1352, size: 34, rot: 0},
    {type: 'hand', text: 'minggu 1: clear', emoji: '✅', start: 26.3, end: 27.85, x: 520, y: 380, size: 64, rot: -5},
    {type: 'meme', src: 'yello/memes/bike_fall.jpg', start: 27.9, end: 31.8, x: 690, y: 330, w: 250, h: 340, pos: '50% 50%', caption: 'skip 3 hari', rot: 4},
    {type: 'heavy', text: '1', start: 32.7, end: 35.5, x: 640, y: 380, size: 120, color: '#FF5A5A', rot: -8, font: 'condensed'},
    {type: 'heavy', text: '2', start: 33.4, end: 35.5, x: 760, y: 380, size: 120, color: '#FF5A5A', rot: 6, font: 'condensed'},
    {type: 'heavy', text: '3', start: 33.8, end: 35.5, x: 880, y: 380, size: 120, color: '#FF5A5A', rot: -6, font: 'condensed'},
    {type: 'product', start: 35.6, end: 37.69, x: 680, y: 360, w: 300},
    {type: 'heavy', text: 'CONSISTENT ✓', start: 35.9, end: 37.69, x: 300, y: 1300, size: 76, color: '#FFE27A', rot: -5},
  ],
  sfx: [
    [0.05, 'impact', 0.3],
    [2.25, 'pop', 0.35],
    [6.0, 'riser', 0.3],
    [7.4, 'impact', 0.4],
    [10.0, 'click', 0.3],
    [15.5, 'sparkle', 0.3],
    [18.2, 'pop', 0.28],
    [24.9, 'whoosh', 0.3],
    [27.9, 'scratch', 0.4],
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
      type: 'card',
      title: 'OTMS',
      big: true,
      start: 6.0,
      end: 8.4,
      y: 300,
      w: 800,
      x: 140,
      rows: [
        {at: 6.6, icon: '🚫', text: 'No active ingredient'},
        {at: 7.05, icon: '🚫', text: 'No retinol'},
        {at: 7.45, icon: '🚫', text: 'No AHA / BHA'},
      ],
    },
    {type: 'heavy', text: 'BOLEH SETIAP HARI ☀️', start: 8.4, end: 9.2, x: 140, y: 330, width: 800, align: 'center', size: 60, rot: -3},
    {
      type: 'card',
      title: 'DALAM OTMS ADA…',
      big: true,
      start: 9.3,
      end: 12.75,
      y: 1060,
      w: 800,
      x: 120,
      cols: 3,
      tiles: true,
      rows: [
        {at: 10.45, icon: '🌾', text: 'Oat'},
        {at: 11.05, icon: '🧂', text: 'Epsom salt'},
        {at: 12.0, icon: '🍚', text: 'Rice powder'},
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
    [6.6, 'click', 0.2],
    [7.05, 'click', 0.2],
    [7.45, 'click', 0.2],
    [7.62, 'whoosh', 0.22],
    [9.3, 'pop', 0.26],
    [10.45, 'click', 0.22],
    [11.05, 'click', 0.22],
    [12.0, 'click', 0.22],
    [12.76, 'whoosh', 0.22],
    [14.0, 'scratch', 0.4],
    [14.25, 'impact', 0.35],
    [16.15, 'pop', 0.26],
    [20.4, 'impact', 0.32],
  ],
};

export const SPECS: Record<string, ClipSpec> = {1: clip1Spec, 2: clip2Spec, 3: clip3Spec, 4: clip4Spec, 5: clip5Spec, 6: clip6Spec, 7: clip7Spec};
