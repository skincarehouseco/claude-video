import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import captions from '../yellow/captions.json';
import {EMOJI, FONT} from './fonts';
import {Deco, QCContext, Txt, useQC} from '../yellow/theme';

/*
 * Yello OTMS — full edit on the Skincarehouse reference system (Main 01 / Main 02):
 *  every graphic enters on its word's onset frame (0-frame entrance) and leaves on a hard cut;
 *  Rubik 800 capitals, one coloured word; one-word captions; real photos in 6 px frames;
 *  one emoji per beat; contextual background only on the key word; voice + soft pops, no music.
 *  All text centred on X = 540 inside the TikTok safe zone (top 223, bottom 1581, rail x>852 from y 538).
 */

export const OTMS_DURATION = 702; // 23.4 s, full original

const CX = 540;
const YELLOW = '#F6D23A';
const RED = '#C8232C';
const fr = (s: number) => Math.round(s * 30);
/** true from the frame that contains onset `a` up to (not including) the frame containing `b` */
const on = (t: number, a: number, b: number) => t >= a - 1 / 60 && t < b - 1 / 60;

/* ============ timeline (word onsets from Whisper large-v3, checked against the audio) ============ */
const PUNCH: [number, number][] = [
  [7.28, 8.07], // "boleh je tau"
  [14.2, 16.2], // "I suka mix dengan toner essence"
  [21.72, 23.4], // "acid-acid tu semua je, okay?"
];
const MATTE: [number, number][] = [
  [5.64, 6.56], // drop wall behind her
  [8.26, 9.78], // "SELAIN AIR" behind her head
];
type Photo = {a: number; b: number; src: string; pos?: string; red?: boolean; emoji?: string};
const PHOTOS: Photo[] = [
  {a: 6.56, b: 8.07, src: 'water.jpg', pos: '50% 55%'},
  {a: 10.06, b: 11.16, src: 'aloe.jpg', pos: '50% 50%'},
  {a: 11.16, b: 12.48, src: 'yogurt.jpg', pos: '50% 40%'},
  {a: 12.48, b: 13.52, src: 'honey.jpg', pos: '50% 45%'},
  {a: 21.02, b: 23.4, src: 'serum_crop.jpg', pos: '50% 50%', red: true, emoji: '🙅‍♀️'},
];
type Line = {at: number; text: string};
type Block = {a: number; b: number; title: string; titleAt?: number; lines?: Line[]};
const BLOCKS: Block[] = [
  {a: 5.64, b: 8.07, title: '#1 Air kosong', lines: [{at: 7.28, text: '✅ boleh je tau!'}]},
  {a: 10.06, b: 11.16, title: '#2 Aloe vera gel'},
  {a: 11.16, b: 12.48, title: '#3 Greek yogurt'},
  {a: 12.48, b: 13.52, title: '#4 Madu'},
  {a: 14.78, b: 16.2, title: '#5 Toner essence', lines: [{at: 15.08, text: '💛 favourite I!'}]},
  {
    a: 17.28,
    b: 20.82,
    title: 'Produk yang ada:',
    lines: [
      {at: 18.08, text: '✅ hydrating'},
      {at: 18.84, text: '✅ brightening'},
      {at: 19.6, text: '✅ soothing'},
    ],
  },
  {a: 21.72, b: 23.4, title: '❌ Elak acid!', lines: [{at: 22.74, text: 'okay? 👌'}]},
];
const POPS = [0, 2.1, 2.8, 4.04, 5.64, 6.56, 7.28, 8.26, 8.56, 10.06, 11.16, 12.48, 14.78, 15.08, 17.28, 18.08, 18.84, 19.6, 21.02, 21.72, 22.74];

/* ============ text styles ============ */
const heavy = (size: number, color = '#fff'): React.CSSProperties => ({
  fontFamily: `${FONT}, ${EMOJI}`,
  fontWeight: 800,
  fontSize: size,
  lineHeight: 1.0,
  letterSpacing: '0.01em',
  textTransform: 'uppercase',
  color,
  WebkitTextStroke: '6px rgba(20,18,16,0.55)',
  paintOrder: 'stroke fill',
  textShadow: '0 4px 12px rgba(0,0,0,0.45)',
  whiteSpace: 'nowrap',
});
const sub: React.CSSProperties = {
  fontFamily: `${FONT}, ${EMOJI}`,
  fontWeight: 500,
  fontSize: 56,
  lineHeight: 1.18,
  color: '#fff',
  textShadow: '0 2px 3px rgba(0,0,0,0.6), 0 4px 14px rgba(0,0,0,0.45)',
  whiteSpace: 'nowrap',
};
const Col: React.FC<{top: number; width: number; children: React.ReactNode}> = ({top, width, children}) => (
  <div style={{position: 'absolute', top, left: CX - width / 2, width, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>{children}</div>
);

/* ============ camera: original footage, hard punch-ins; matte rides the same transform ============ */
const zoom = (t: number) => (PUNCH.some(([a, b]) => on(t, a, b)) ? 1.15 : 1);
const Cam: React.FC<{children: React.ReactNode}> = ({children}) => {
  const t = useCurrentFrame() / 30;
  return <AbsoluteFill style={{transform: `scale(${zoom(t)})`, transformOrigin: '50% 34%'}}>{children}</AbsoluteFill>;
};
const Footage: React.FC = () => {
  if (useQC()) return <AbsoluteFill style={{background: '#000'}} />;
  return (
    <Cam>
      <OffthreadVideo src={staticFile('yellow/main.mp4')} muted style={{width: 1080, height: 1920}} />
    </Cam>
  );
};
const Matte: React.FC = () => {
  const frame = useCurrentFrame();
  if (useQC() || !MATTE.some(([a, b]) => on(frame / 30, a, b))) return null;
  return (
    <Cam>
      <Img src={staticFile(`yellow/cut/c_${String(frame).padStart(4, '0')}.webp`)} style={{width: 1080, height: 1920}} />
    </Cam>
  );
};

/* ============ behind the matte: drop wall + "SELAIN AIR" ============ */
const BehindLayer: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const qc = useQC();
  const cells: [number, number][] = [];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 5; c++) cells.push([c * 230 + (r % 2 ? 115 : 0) - 40, r * 225 - 30]);
  return (
    <>
      {!qc && on(t, ...MATTE[0]) && (
        <AbsoluteFill>
          {cells.map(([x, y], i) => (
            <div key={i} style={{position: 'absolute', left: x, top: y, fontFamily: EMOJI, fontSize: 150, lineHeight: 1}}>💧</div>
          ))}
        </AbsoluteFill>
      )}
      {on(t, ...MATTE[1]) && (
        <Col top={236} width={900}>
          <Txt style={heavy(150)}>Selain</Txt>
          {t >= 8.56 - 1 / 60 && <Txt style={{...heavy(240, YELLOW), marginTop: -6}}>air,</Txt>}
        </Col>
      )}
    </>
  );
};

/* ============ top zone: hook, framed photos, emoji ============ */
const TopZone: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const p = PHOTOS.find((x) => on(t, x.a, x.b));
  return (
    <>
      {on(t, 0, 2.8) && (
        <Col top={236} width={900}>
          <Txt style={heavy(104, YELLOW)}>Yello OTMS</Txt>
          {t >= 2.1 - 1 / 60 && <Txt style={heavy(104)}>+ air biasa?</Txt>}
        </Col>
      )}
      {on(t, 2.8, 3.47) && (
        <Col top={236} width={900}>
          {/* text alone is centred on X=540; the emoji hangs off its right end */}
          <div style={{position: 'relative'}}>
            <Txt style={heavy(104)}>Boleh ke?</Txt>
            <Deco style={{position: 'absolute', left: '100%', top: -6, marginLeft: 14, fontFamily: EMOJI, fontSize: 110, lineHeight: 1}}>🤔</Deco>
          </div>
        </Col>
      )}
      {p && (
        <Deco style={{position: 'absolute', top: 236, left: CX - 300, width: 600, height: 338}}>
          <div style={{width: '100%', height: '100%', border: `6px solid ${p.red ? RED : '#fff'}`, boxShadow: '0 6px 18px rgba(0,0,0,0.35)', overflow: 'hidden', background: '#fff', boxSizing: 'border-box'}}>
            <Img src={staticFile(`yellow/assets/${p.src}`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.pos}} />
          </div>
          {p.emoji && <div style={{position: 'absolute', right: -40, bottom: -70, fontFamily: EMOJI, fontSize: 150, lineHeight: 1}}>{p.emoji}</div>}
        </Deco>
      )}
    </>
  );
};

/* ============ "toner" + "essence": Yello Blumé Bright Toner Mist and Cynara Supple Plumping Essence, cut-outs flanking her head ============ */
const BOTTLES: {at: number; src: string; cx: number; h: number; label: string}[] = [
  {at: 14.78, src: 'blume_toner_cut.png', cx: 300, h: 430, label: 'Brightening'},
  {at: 15.08, src: 'cynara_essence_cut.png', cx: 780, h: 430, label: 'Soothing'},
];
const LABEL_RIGHT_LIMIT = 846; // TikTok right rail starts at x 852 below y 538
const Bottles: React.FC = () => {
  const t = useCurrentFrame() / 30;
  if (!on(t, 14.78, 16.2)) return null;
  return (
    <>
      {BOTTLES.filter((b) => t >= b.at - 1 / 60).map((b) => (
        <React.Fragment key={b.src}>
          <Deco style={{position: 'absolute', top: 236, left: b.cx - 100, width: 200, height: b.h, display: 'flex', justifyContent: 'center', filter: 'drop-shadow(0 14px 22px rgba(0,0,0,0.4))'}}>
            <Img src={staticFile(`yellow/assets/${b.src}`)} style={{height: b.h, width: 'auto'}} />
          </Deco>
          {/* label under each bottle; centred on the bottle, nudged left only if it would touch the rail */}
          <div style={{position: 'absolute', top: 236 + b.h + 12, left: Math.min(b.cx, LABEL_RIGHT_LIMIT - 110) - 150, width: 300, display: 'flex', justifyContent: 'center'}}>
            <Txt style={{...heavy(40), letterSpacing: '0.02em'}}>{b.label}</Txt>
          </div>
        </React.Fragment>
      ))}
    </>
  );
};

/* ============ product cut-out on "Yello OTMS" (shot 2) ============ */
const Product: React.FC = () => {
  const t = useCurrentFrame() / 30;
  if (!on(t, 4.04, 5.64)) return null;
  return (
    <>
      <Deco style={{position: 'absolute', top: 1086, left: CX - 220, width: 440, filter: 'drop-shadow(0 14px 22px rgba(0,0,0,0.4))'}}>
        <Img src={staticFile('yellow/assets/otms_cut.png')} style={{width: 440, height: 'auto'}} />
      </Deco>
      <Col top={1370} width={600}>
        <Txt style={{...sub, fontSize: 40}}>Oatmeal Turmeric Mask &amp; Scrub</Txt>
      </Col>
    </>
  );
};

/* ============ chest info blocks ============ */
const Chest: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const b = BLOCKS.find((x) => on(t, x.a, x.b));
  if (!b) return null;
  const n = b.lines?.length ?? 0;
  const top = 1360 - 72 - n * 66; // block grows upward from a fixed bottom (~1400) so captions keep their gap
  return (
    <Col top={Math.min(1196, top)} width={600}>
      <Txt style={{...heavy(56), WebkitTextStroke: `10px ${RED}`, textShadow: '0 3px 8px rgba(0,0,0,0.35)'}}>{b.title}</Txt>
      {b.lines?.map((l, i) => (
        <div key={i} style={{visibility: t >= l.at - 1 / 60 ? 'visible' : 'hidden', marginTop: i === 0 ? 10 : 0}}>
          <Txt style={sub}>{l.text}</Txt>
        </div>
      ))}
    </Col>
  );
};

/* ============ one-word captions ============ */
type W = {text: string; start: number; end: number};
const WORDS: W[] = (captions as {words: W[]}[]).flatMap((c) => c.words);
const Caption: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const i = WORDS.findIndex((w, k) => t >= w.start - 1 / 30 && t < Math.min(WORDS[k + 1]?.start ?? 99, w.end + 0.35) - 1 / 30);
  if (i < 0) return null;
  return (
    <div style={{position: 'absolute', top: 1490, left: CX - 300, width: 600, display: 'flex', justifyContent: 'center'}}>
      <Txt style={{...heavy(50), letterSpacing: '0.04em', WebkitTextStroke: '6px #1a1a1a', textShadow: '0 3px 8px rgba(0,0,0,0.4)', lineHeight: 1.2}}>{WORDS[i].text}</Txt>
    </div>
  );
};

/* ============ audio: voice + one soft pop per graphic entrance, no music ============ */
const Sound: React.FC = () => (
  <>
    <Audio src={staticFile('yellow/voice.wav')} />
    {POPS.map((s, i) => (
      <Sequence key={i} from={fr(s)} durationInFrames={20} layout="none">
        <Audio src={staticFile('audio/pop.wav')} volume={0.12} />
      </Sequence>
    ))}
  </>
);

export const OtmsEdit: React.FC<{qc?: boolean}> = ({qc = false}) => (
  <QCContext.Provider value={qc}>
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Footage />
      <BehindLayer />
      <Matte />
      <TopZone />
      <Product />
      <Bottles />
      <Chest />
      <Caption />
      {!qc && <Sound />}
    </AbsoluteFill>
  </QCContext.Provider>
);
