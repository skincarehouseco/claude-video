import React, {createContext, useContext} from 'react';
// Fonts + colours come from the approved edit (src/theme.ts: Patrick Hand, Pixelify Sans, Playfair Italic, Fredoka).

export const FPS = 30;
export const DURATION = 702; // 23.4 s — full original length, nothing cut
/** source/composition seconds -> frame (edit plays at 1x) */
export const sec = (s: number) => Math.round(s * FPS);

// Shot boundaries (frames) from ffmpeg scene detection
export const CUT1 = 104; // 3.47 s
export const CUT2 = 242; // 8.07 s


/*
 * TikTok safe zone, measured from the supplied reference (scaled to 1080x1920):
 *   top bar      y < 223
 *   bottom bar   y > 1581
 *   right rail   x > 852 for y > 538
 * All centred text is centred on the FULL canvas (X = 540). Its maximum width is taken
 * symmetrically from that axis using the tighter side:
 *   above the rail (y < 538): 2 * (540 - 60)  = 960  -> we use <= 900
 *   beside the rail (y >= 538): 2 * (852 - 540) = 624 -> we use <= 600
 */
export const CX = 540;
export const SAFE = {top: 223, bottom: 1581, railTop: 538, railX: 852, side: 60};
export const RAIL_W = 600;

/* ---- QC mode: render only essential text (white on black) for automated frame-by-frame safe-zone checks ---- */
export const QCContext = createContext(false);
export const useQC = () => useContext(QCContext);

/** Wrap anything that counts as essential text (letters, highlight backgrounds, labels). */
export const Txt: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => {
  const qc = useQC();
  return React.createElement('div', {style: {...style, ...(qc ? {filter: 'brightness(0) invert(1)'} : {})}}, children);
};
/** Wrap purely decorative graphics (icons, sparkles): hidden in QC renders. */
export const Deco: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => {
  const qc = useQC();
  // in QC keep the layout box (so text positions are identical to the real render) but draw nothing
  return React.createElement('div', {style: {...style, ...(qc ? {visibility: 'hidden'} : {})}}, children);
};
