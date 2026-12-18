import React from 'react';
import {continueRender, delayRender} from 'remotion';
import {fontCss} from './theme';

// Block rendering until every face is loaded so stills never capture fallback fonts.
const handle = typeof document !== 'undefined' ? delayRender('fonts') : null;
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = fontCss;
  document.head.appendChild(style);
  const specs = ['500 20px "Cormorant Garamond"', '600 20px "Cormorant Garamond"', '700 20px "Cormorant Garamond"',
    'italic 500 20px "Cormorant Garamond"', 'italic 600 20px "Cormorant Garamond"',
    '300 20px Inter', '400 20px Inter', '500 20px Inter', '600 20px Inter', '700 20px Inter'];
  Promise.all(specs.map((s) => document.fonts.load(s))).then(() => handle !== null && continueRender(handle));
}
export const Fonts: React.FC = () => null;
