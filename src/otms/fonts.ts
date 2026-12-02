import {continueRender, delayRender, staticFile} from 'remotion';

// Rubik (SIL OFL) for all Skincarehouse benchmark edits; loaded once per tab.
export const FONT = 'SHRubik';
export const EMOJI = '"Noto Color Emoji"';
if (typeof window !== 'undefined' && 'FontFace' in window) {
  const h = delayRender('rubik font', {timeoutInMilliseconds: 240000, retries: 2});
  Promise.all(
    [
      ['yellow/assets/Rubik-500.ttf', '500'],
      ['yellow/assets/Rubik-800.ttf', '800'],
    ].map(([file, w]) => new FontFace(FONT, `url(${staticFile(file)})`, {weight: w}).load().then((ff) => document.fonts.add(ff))),
  )
    .then(() => continueRender(h))
    .catch(() => continueRender(h));
}
