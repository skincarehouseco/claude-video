import {continueRender, delayRender, staticFile} from 'remotion';

// All fonts bundled in public/fonts (SIL Open Font License). Emoji: system Noto Color Emoji (OFL).
const FONTS: {family: string; file: string; style: string; weight: string}[] = [
  {family: 'V2Heavy', file: 'fonts/Rubik.ttf', style: 'normal', weight: '300 900'}, // reference-style heavy rounded sans
  {family: 'V2Condensed', file: 'fonts/Anton.ttf', style: 'normal', weight: '400'}, // giant editorial words
  {family: 'V2Serif', file: 'fonts/InstrumentSerif-Italic.ttf', style: 'italic', weight: '400'}, // expressive italic accent
  {family: 'V2Hand', file: 'fonts/Caveat.ttf', style: 'normal', weight: '400 700'}, // handwritten annotations
  {family: 'V2Sans', file: 'fonts/PlusJakartaSans.ttf', style: 'normal', weight: '200 800'}, // small labels
];
if (typeof window !== 'undefined' && 'FontFace' in window) {
  const handle = delayRender('Loading v2 fonts', {timeoutInMilliseconds: 120000, retries: 2});
  Promise.all(
    FONTS.map(({family, file, style, weight}) =>
      new FontFace(family, `url(${staticFile(file)})`, {style, weight}).load().then((f) => document.fonts.add(f)),
    ),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
}

export const FPS = 30;
export const DURATION = 459; // 15.3 s — identical to the source
export const f = (s: number) => Math.round(s * FPS);

export const heavy = 'V2Heavy';
export const condensed = 'V2Condensed';
export const serif = 'V2Serif';
export const hand = 'V2Hand';
export const sans = 'V2Sans';
export const emoji = '"Noto Color Emoji"';

// Playful-premium palette from the packaging (butter-yellow balm, white label) + blush/raspberry accents.
export const C = {
  white: '#FFFFFF',
  butter: '#FFE27A',
  honey: '#F4B93E',
  blush: '#FFB6D1',
  raspberry: '#EC4D8C',
  cocoa: '#2B1E1A',
  milk: '#FFF8EC',
};

// Reference-style legibility: white type + soft dark drop shadow, no boxes.
export const dropShadow = '0 3px 0 rgba(43,30,26,0.28), 0 6px 20px rgba(0,0,0,0.38)';
export const outlineShadow = [
  '0 0 2px rgba(0,0,0,0.55)',
  '0 3px 0 rgba(43,30,26,0.45)',
  '0 8px 22px rgba(0,0,0,0.40)',
].join(', ');

// TikTok UI-safe area on 1080x1920.
export const SAFE = {top: 160, bottom: 1490, left: 60, right: 920};

// Matte coverage (frames that have BiRefNet subject mattes).
export const MAIN_MATTE_RANGES: [number, number][] = [
  [0, 61],
  [82, 125],
  [149, 149],
  [430, 458],
];
export const DEMO_MATTE_RANGE: [number, number] = [299, 353];
export const hasMainMatte = (n: number) => MAIN_MATTE_RANGES.some(([a, b]) => n >= a && n <= b);
export const mainMatte = (n: number) => staticFile(`cherpaire/matte_main/a_${String(n).padStart(4, '0')}.png`);
export const demoMatte = (n: number) => staticFile(`cherpaire/matte_demo/a_${String(n).padStart(4, '0')}.png`);
