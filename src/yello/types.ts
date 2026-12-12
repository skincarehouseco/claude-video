// Data model for the Yello OTMS clip series. Each clip = cut footage + a list of timed visual events.
// All times are in CLIP seconds (after the jump cuts), frames at 30 fps.

export type Word = {w: string; s: number; e: number; key?: boolean};

export type ClipData = {
  id: string;
  durationFrames: number;
  cuts: number[]; // clip-time of each jump cut (for auto punch-zoom alternation)
  chunks: Word[][]; // caption chunks
};

type Base = {start: number; end: number};

export type Ev =
  | (Base & {type: 'hand'; text: string; x: number; y: number; size?: number; color?: string; rot?: number; emoji?: string})
  | (Base & {type: 'sticker'; char: string; x: number; y: number; size?: number; rot?: number})
  | (Base & {type: 'meme'; src: string; x: number; y: number; w: number; h: number; caption?: string; rot?: number; pos?: string})
  | (Base & {type: 'drake'; no: string; yes: string; yesAt: number; x: number; y: number; size: number; rot?: number})
  | (Base & {type: 'product'; x: number; y: number; w: number; label?: boolean; rot?: number})
  | (Base & {
      type: 'card';
      title: string;
      rows: {at: number; icon?: string; num?: string; text: string; sub?: string}[];
      y: number;
      x?: number;
      w?: number;
      cols?: number;
      tiles?: boolean; // icon above label, all in one row
      big?: boolean; // larger type for short cards
    })
  | (Base & {type: 'heavy'; text: string; x: number; y: number; size: number; color?: string; rot?: number; font?: 'heavy' | 'condensed' | 'serif'; align?: 'left' | 'center'; width?: number})
  | (Base & {type: 'arrow'; d: string; head: [number, number, number]; color?: string})
  | (Base & {type: 'rain'; char: string; count?: number; size?: number})
  | (Base & {type: 'checklist'; title?: string; mark?: 'tick' | 'x'; items: {at: number; text: string}[]; x: number; y: number; w: number})
  | (Base & {type: 'skin'; lockAt: number; sealAt: number})
  | (Base & {type: 'water'; from: [number, number]; dir: number})
  | (Base & {type: 'peahand'; dropAt: number; x: number; y: number})
  | (Base & {type: 'dots'; spreadAt: number; data: {start: number; pts: [number, number][][]}})
  | (Base & {type: 'vignette'})
  | {type: 'flash'; at: number; strength?: number};

export type BehindWord = {
  text: string;
  start: number;
  end: number;
  top: number;
  size: number;
  color: string;
  slam?: boolean;
  stagger?: number;
  shadow?: string;
  font?: 'condensed' | 'serif';
  letterSpacing?: number;
};

export type Sfx = [number, 'pop' | 'whoosh' | 'shutter' | 'impact' | 'ding' | 'click' | 'scratch' | 'riser' | 'sparkle' | 'boom' | 'heartbeat' | 'swell' | 'spray', number];

export type ClipSpec = {
  data: ClipData;
  /** extra zoom keys [t, zoom]; cuts automatically alternate 1.0 / punch */
  zoom?: [number, number][];
  punch?: number; // zoom used on alternate jump-cut segments (default 1.08)
  origin?: {x: number; y: number};
  shakes?: number[];
  /** camera roll keys [t, degrees], interpolated like zoom */
  tilts?: [number, number][];
  /** zoom-blur transition pulses (blur + scale spike centred on t) */
  blurs?: number[];
  matteFrames: [number, number][];
  behind: BehindWord[];
  events: Ev[];
  sfx: Sfx[];
  musicVolume?: number;
  /** music bed under public/ (default: cherpaire/audio2/music.wav) */
  music?: string;
  /** dramatic desaturated grade windows (fades in/out over 0.3 s); amount 0-1 */
  grades?: {start: number; end: number; amount?: number}[];
  /** full-screen B-roll cutaways (voice keeps playing); src under public/, from = seconds into the B-roll */
  /** move captions up while burned-in source text sits in the caption band; bottom = caption baseline y */
  /** water-wobble displacement on the footage */
  ripples?: {start: number; end: number}[];
  captionLift?: {start: number; end: number; bottom: number}[];
  broll?: {src: string; start: number; end: number; from?: number; zoom?: [number, number]}[];
};
