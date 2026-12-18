import {staticFile} from 'remotion';

export const C = {
  snow: '#F7F9FB',
  paper: '#FFFFFF',
  ice: '#E3EDF4',
  iceMid: '#B9CFDF',
  iceDeep: '#4E7896',
  ink: '#1D242C',
  inkSoft: '#3A4550',
  mist: '#7F8C97',
  line: '#D3DDE5',
  champagne: '#B8975A',
  champagneSoft: '#EFE5D2',
};

export const SERIF = '"Cormorant Garamond", Georgia, serif';
export const SANS = 'Inter, "Helvetica Neue", Arial, sans-serif';

export const faces: [string, string, number, string][] = [
  ['Cormorant Garamond', 'cormorant-garamond-latin-500-normal.woff2', 500, 'normal'],
  ['Cormorant Garamond', 'cormorant-garamond-latin-600-normal.woff2', 600, 'normal'],
  ['Cormorant Garamond', 'cormorant-garamond-latin-700-normal.woff2', 700, 'normal'],
  ['Cormorant Garamond', 'cormorant-garamond-latin-500-italic.woff2', 500, 'italic'],
  ['Cormorant Garamond', 'cormorant-garamond-latin-600-italic.woff2', 600, 'italic'],
  ['Inter', 'inter-latin-300-normal.woff2', 300, 'normal'],
  ['Inter', 'inter-latin-400-normal.woff2', 400, 'normal'],
  ['Inter', 'inter-latin-500-normal.woff2', 500, 'normal'],
  ['Inter', 'inter-latin-600-normal.woff2', 600, 'normal'],
  ['Inter', 'inter-latin-700-normal.woff2', 700, 'normal'],
];

export const fontCss = faces
  .map(
    ([fam, file, w, st]) =>
      `@font-face{font-family:"${fam}";src:url(${staticFile('fonts/' + file)}) format("woff2");font-weight:${w};font-style:${st};font-display:block;}`,
  )
  .join('\n') + '\n*{font-variant-numeric:lining-nums;font-feature-settings:"lnum" 1;}';
