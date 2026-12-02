import {continueRender, delayRender, staticFile} from 'remotion';

/* Fonts (SIL OFL) bundled in public/mix/fonts so renders are offline + deterministic.
   Montserrat (variable 100-900) = headlines / captions / explainers, Anton = oversized background words + numbers. */
if (typeof window !== 'undefined' && 'FontFace' in window) {
  const handle = delayRender('mix fonts', {timeoutInMilliseconds: 120000, retries: 2});
  Promise.all([
    new FontFace('MixSans', `url(${staticFile('mix/fonts/Montserrat-Variable.woff2')})`, {weight: '100 900'}),
    new FontFace('MixDisplay', `url(${staticFile('mix/fonts/Anton-Regular.woff2')})`, {weight: '400'}),
  ].map((f) => f.load().then((ff) => document.fonts.add(ff))))
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
}

export const FPS = 30;
export const DURATION = 1629; // source: 54.30 s @ 30 fps (4K60 HEVC -> 1080x1920 30p)
export const W = 1080;
export const H = 1920;

export const SANS = 'MixSans';
export const DISPLAY = 'MixDisplay';

// palette: off-white primary, warm yellow + contrasting red-pink highlights, muted pink accents
export const C = {
  white: '#FFFCF6',
  yellow: '#FFE27A',
  pink: '#FF6F86',
  red: '#D8303F',
  rose: '#F4C3CC',
  blush: '#FBE3E2',
  cream: '#FFF7EF',
  ink: '#2B1D21',
  inkSoft: '#6B5157',
  green: '#3BAA6B',
  amber: '#F2A23A',
};

// STRICT TikTok safe zone (conservative; clears TikTok Shop basket / product anchor, description, username
// and the right-side engagement buttons). Margins: top 220, bottom 500, left 80, right 200.
// Every important element must stay inside, including during entrance/exit animations.
export const SAFE = {top: 220, bottom: 1420, left: 80, right: 880};
export const SAFE_W = SAFE.right - SAFE.left; // 800
export const SAFE_CX = (SAFE.left + SAFE.right) / 2; // 480
// subtitles sit here (raised): one line, auto-fitted to SAFE_W - 20
export const CAPTION_Y = 1336;

export const f = (s: number) => Math.round(s * FPS);
export const emoji = (name: string) => staticFile(`mix/emoji/${name}.svg`);
export const meme = (name: string) => staticFile(`mix/memes/${name}.jpg`);
export const sfx = (name: string) => staticFile(`mix/sfx/${name}.wav`);

// soft, readable shadow used on all white type over footage
export const TEXT_SHADOW = '0 4px 18px rgba(30,15,20,0.45), 0 2px 3px rgba(30,15,20,0.35)';
