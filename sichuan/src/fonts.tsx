import React from 'react';
import {continueRender, delayRender} from 'remotion';
import {FONT_CSS} from './fontdata';

// Fonts are inlined as data URIs (see scripts/embed_fonts.py), so nothing is fetched over the network.
// Rendering waits until every face is decoded; errors still release the render.
if (typeof document !== 'undefined' && !(window as any).__tripFonts) {
  (window as any).__tripFonts = true;
  const style = document.createElement('style');
  style.textContent = FONT_CSS + '\n*{font-variant-numeric:lining-nums;font-feature-settings:"lnum" 1;}';
  document.head.appendChild(style);
  const handle = delayRender('fonts');
  const specs = ['500 20px "Cormorant Garamond"', '600 20px "Cormorant Garamond"', '700 20px "Cormorant Garamond"',
    'italic 500 20px "Cormorant Garamond"', 'italic 600 20px "Cormorant Garamond"',
    '300 20px Inter', '400 20px Inter', '500 20px Inter', '600 20px Inter', '700 20px Inter'];
  Promise.all(specs.map((s) => document.fonts.load(s).catch(() => undefined))).finally(() => continueRender(handle));
}
export const Fonts: React.FC = () => null;
