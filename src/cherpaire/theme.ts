import {continueRender, delayRender, staticFile} from 'remotion';

// Fonts bundled in public/fonts (SIL Open Font License) so renders work offline.
const FONTS: {family: string; file: string; style: string; weight: string}[] = [
  {family: 'CHSans', file: 'fonts/PlusJakartaSans.ttf', style: 'normal', weight: '200 800'},
  {family: 'CHSerif', file: 'fonts/Fraunces.ttf', style: 'normal', weight: '100 900'},
  {family: 'CHSerif', file: 'fonts/Fraunces-Italic.ttf', style: 'italic', weight: '100 900'},
];
if (typeof window !== 'undefined' && 'FontFace' in window) {
  const handle = delayRender('Loading fonts', {timeoutInMilliseconds: 120000, retries: 2});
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
export const DURATION = 459; // 15.3 s — identical to the source video
/** seconds -> frame */
export const f = (s: number) => Math.round(s * FPS);

export const sans = 'CHSans';
export const serif = 'CHSerif';

// Palette taken from the packaging: butter-yellow jar, white label, black wordmark,
// warmed with a soft blush for a feminine, premium feel.
export const C = {
  cream: '#FFF9EE',
  creamA: 'rgba(255, 249, 238, 0.94)',
  butter: '#F8E08E',
  honey: '#E3B341',
  cocoa: '#2E231E',
  cocoaSoft: '#6B5A50',
  blush: '#F2D3CB',
  rose: '#C9867A',
  white: '#FFFFFF',
};

export const shadow = '0 10px 34px rgba(46, 35, 30, 0.16), 0 2px 6px rgba(46, 35, 30, 0.10)';

// TikTok 9:16 UI-safe zone on a 1080x1920 canvas.
export const SAFE = {top: 160, bottom: 1490, left: 70, right: 910};

// Speaker layout (measured from the footage): head occupies x≈240–730, y≈440–1190;
// the top band y≈160–425 above the hijab is free negative space for graphics.
export const BAND = {top: 168, bottom: 422};
// Captions sit on the shirt, under the chin and above the TikTok caption area.
export const CAPTION_Y = 1468;
