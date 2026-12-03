import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import captions from './captions.json';
import {EMOJI, FONT} from '../otms/fonts';
import {Deco, QCContext, Txt, useQC} from '../yellow/theme';

/*
 * Kayman BluMarine Hydrating Ampoule — "tiny bumps" testimonial, on the Skincarehouse benchmark system
 * (references Main 01 / Main 02 / @skinwithdr.kim / Ref 04; benchmark Yello OTMS v5):
 *  0-frame entrance on the word onset, hard-cut exit; Rubik 800 capitals, one coloured word (BluMarine blue);
 *  one-word captions; real photos in 6 px frames; one emoji per beat; behind-the-head type on three key lines;
 *  official product facts from kaymanbeauty.com; voice + soft pops, no music.
 *  All text centred on X = 540 inside the TikTok safe zone (top 223, bottom 1581, rail x>852 from y 538).
 */

export const BLUMARINE_DURATION = 1315; // 43.83 s, full original

const CX = 540;
const BLUE = '#7CC6FF';
const RED = '#C8232C';
const fr = (s: number) => Math.round(s * 30);
const on = (t: number, a: number, b: number) => t >= a - 1 / 60 && t < b - 1 / 60;
const after = (t: number, a: number) => t >= a - 1 / 60;

/* ============ timeline (Whisper large-v3 word onsets; footage already has her own jump cuts) ============ */
const PUNCH: [number, number][] = [
  [16.32, 18.83], // "But one product that truly helps"
  [22.9, 23.5], // "dah kecut"
  [34.0, 35.0], // "takkan pernah skip"
  [42.14, 43.84], // "please try this hydrating ampoule"
];
// behind-the-head typography (speaker matte on top)
const MATTE: [number, number][] = [
  [0, 2.88], // hook: TINY BUMPS?
  [10.46, 12.64], // literally EVERYTHING
  [36.6, 37.72], // from DAY TO DAY
];
type Photo = {a: number; b: number; src: string; pos?: string; red?: boolean; emoji?: string};
const PHOTOS: Photo[] = [
  {a: 12.64, b: 13.42, src: 'clay_crop.jpg', pos: '50% 50%'},
  {a: 13.42, b: 16.32, src: 'acid_crop.jpg', pos: '50% 50%', red: true, emoji: '🙅‍♀️'},
];
type Part = {at: number; text: string};
type Block = {a: number; b: number; title: string; lines?: Part[][]};
const BLOCKS: Block[] = [
  {a: 2.88, b: 4.3, title: 'Dulu 😩', lines: [[{at: 3.54, text: 'banyak tiny bumps'}]]},
  {a: 5.36, b: 7.5, title: 'Now? Clear sikit ✨', lines: [[{at: 6.44, text: '🧼 double cleanse'}]]},
  {a: 7.5, b: 10.16, title: 'Masih ada 😮‍💨', lines: [[{at: 8.7, text: 'few pieces lagi'}]]},
  {
    a: 12.64,
    b: 16.32,
    title: 'Dah try semua',
    lines: [[{at: 13.42, text: '❌ acid'}, {at: 14.12, text: '❌ AHA'}, {at: 14.66, text: '❌ BHA'}]],
  },
  {a: 16.68, b: 18.83, title: 'One product ☝️', lines: [[{at: 17.58, text: 'yang truly helps ✨'}]]},
  {a: 22.9, b: 23.5, title: 'Dah kecut! 🤏'},
  {a: 24.6, b: 25.7, title: 'Kawan tegur 👀'},
  {a: 28.54, b: 29.8, title: 'Oh yes! 😌'},
  {
    a: 31.5,
    b: 33.9,
    title: 'Pakai daily:',
    lines: [
      [{at: 32.04, text: '☀️ pagi,'}, {at: 32.52, text: 'petang,'}],
      [{at: 32.92, text: 'siang,'}, {at: 33.18, text: 'malam 🌙'}],
    ],
  },
  {a: 34.0, b: 35.0, title: 'Takkan skip! 🙅‍♀️'},
  {a: 37.72, b: 38.82, title: 'Akan kecut! ✅'},
  {a: 38.82, b: 42.14, title: 'Macam I? 🙋‍♀️', lines: [[{at: 40.36, text: 'bertahun tak hilang'}]]},
  {a: 42.48, b: 43.84, title: 'Try this! 💙'},
];
// official facts, kaymanbeauty.com product page (BluMarine Hydrating Ampoule, 30 ml)
const FACTS = ['🌊 Deep sea water', '🌿 7 seaweed extracts', '💧 3 types of hyaluronic acid', '🧪 2% succinic acid'];
const NAME: [number, number][] = [
  [18.86, 20.46],
  [42.14, 43.84],
];
const FACTS_AT: [number, number] = [20.46, 22.9];
const BUBBLE: [number, number] = [25.7, 28.0];

const POPS = Array.from(
  new Set(
    [
      0, 1.26, 1.88, 10.46, 11.34, 11.72, 36.6, 36.8, 37.06,
      ...PHOTOS.map((p) => p.a),
      ...BLOCKS.flatMap((b) => [b.a, ...(b.lines ?? []).flat().map((p) => p.at)]),
      ...NAME.map((n) => n[0]),
      FACTS_AT[0],
      BUBBLE[0],
    ].map((s) => fr(s)),
  ),
).sort((x, y) => x - y);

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
      <OffthreadVideo src={staticFile('serum/main.mp4')} muted style={{width: 1080, height: 1920}} />
    </Cam>
  );
};
const Matte: React.FC = () => {
  const frame = useCurrentFrame();
  if (useQC() || !MATTE.some(([a, b]) => on(frame / 30, a, b))) return null;
  return (
    <Cam>
      <Img src={staticFile(`serum/cut/c_${String(frame).padStart(4, '0')}.webp`)} style={{width: 1080, height: 1920}} />
    </Cam>
  );
};

/* ============ behind the matte: the three key lines ============ */
const BehindLayer: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <>
      {on(t, ...MATTE[0]) && (
        <Col top={236} width={960}>
          {!after(t, 1.26) && <Txt style={heavy(96)}>Struggle with</Txt>}
          {after(t, 1.26) && <Txt style={heavy(128, BLUE)}>Tiny</Txt>}
          {after(t, 1.44) && (
            <div style={{position: 'relative'}}>
              <Txt style={heavy(128, BLUE)}>Bumps?</Txt>
              {after(t, 1.88) && <Deco style={{position: 'absolute', left: '100%', top: 8, marginLeft: 12, fontFamily: EMOJI, fontSize: 110, lineHeight: 1}}>👀</Deco>}
            </div>
          )}
        </Col>
      )}
      {on(t, ...MATTE[1]) && (
        <Col top={236} width={960}>
          {!after(t, 11.34) && <Txt style={heavy(96)}>Dah try</Txt>}
          {after(t, 11.34) && <Txt style={heavy(92)}>literally</Txt>}
          {after(t, 11.72) && <Txt style={{...heavy(112, BLUE), marginTop: 4}}>everything</Txt>}
        </Col>
      )}
      {on(t, ...MATTE[2]) && (
        <Col top={236} width={960}>
          {after(t, 36.8) && <Txt style={heavy(150, BLUE)}>Day</Txt>}
          {after(t, 37.06) && <Txt style={heavy(150)}>to day</Txt>}
        </Col>
      )}
    </>
  );
};

/* ============ top zone: framed photos, product name, official facts, friend's chat bubble ============ */
const TopZone: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const p = PHOTOS.find((x) => on(t, x.a, x.b));
  return (
    <>
      {p && (
        <Deco style={{position: 'absolute', top: 236, left: CX - 300, width: 600, height: 338}}>
          <div style={{width: '100%', height: '100%', border: `6px solid ${p.red ? RED : '#fff'}`, boxShadow: '0 6px 18px rgba(0,0,0,0.35)', overflow: 'hidden', background: '#fff', boxSizing: 'border-box'}}>
            <Img src={staticFile(`serum/assets/${p.src}`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.pos}} />
          </div>
          {p.emoji && <div style={{position: 'absolute', right: -40, bottom: -70, fontFamily: EMOJI, fontSize: 150, lineHeight: 1}}>{p.emoji}</div>}
        </Deco>
      )}
      {NAME.some(([a, b]) => on(t, a, b)) && (
        <Col top={236} width={960}>
          <Txt style={heavy(124, BLUE)}>BluMarine</Txt>
          <Txt style={{...sub, fontSize: 60, marginTop: 4}}>Hydrating Ampoule</Txt>
        </Col>
      )}
      {on(t, ...FACTS_AT) && (
        <Col top={236} width={960}>
          {FACTS.map((f) => (
            <Txt key={f} style={{...sub, fontSize: 46, fontWeight: 800}}>
              {f}
            </Txt>
          ))}
        </Col>
      )}
      {on(t, ...BUBBLE) && (
        <div style={{position: 'absolute', top: 236, left: CX - 290, width: 580, display: 'flex', justifyContent: 'center'}}>
          <Txt style={{position: 'relative', background: '#fff', color: '#1d1d1f', borderRadius: 40, padding: '20px 34px', boxShadow: '0 8px 22px rgba(0,0,0,0.3)', fontFamily: `${FONT}, ${EMOJI}`, fontWeight: 800, fontSize: 48, lineHeight: 1.15, textAlign: 'center', whiteSpace: 'nowrap'}}>
            Eh, muka you dah
            <br />
            tak bumpy ye? 😳
            <div style={{position: 'absolute', left: '50%', bottom: -20, marginLeft: -20, width: 0, height: 0, borderLeft: '20px solid transparent', borderRight: '20px solid transparent', borderTop: '22px solid #fff'}} />
          </Txt>
        </div>
      )}
    </>
  );
};

/* ============ chest info blocks (lines reveal part by part on their words) ============ */
const Chest: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const b = BLOCKS.find((x) => on(t, x.a, x.b));
  if (!b) return null;
  const n = b.lines?.length ?? 0;
  const top = 1360 - 72 - n * 66; // block grows upward from a fixed bottom so captions keep their gap
  return (
    <Col top={Math.min(1196, top)} width={600}>
      <Txt style={{...heavy(56), WebkitTextStroke: `10px ${RED}`, textShadow: '0 3px 8px rgba(0,0,0,0.35)'}}>{b.title}</Txt>
      {b.lines?.map((parts, i) => (
        <div key={i} style={{display: 'flex', gap: 12, marginTop: i === 0 ? 10 : 0}}>
          {parts.map((p) => (
            <div key={p.text} style={{visibility: after(t, p.at) ? 'visible' : 'hidden'}}>
              <Txt style={parts.length > 2 ? {...sub, fontSize: 50} : sub}>{p.text}</Txt>
            </div>
          ))}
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
    <Audio src={staticFile('serum/voice.wav')} />
    {POPS.map((f) => (
      <Sequence key={f} from={f} durationInFrames={20} layout="none">
        <Audio src={staticFile('audio/pop.wav')} volume={0.12} />
      </Sequence>
    ))}
  </>
);

export const BluMarineEdit: React.FC<{qc?: boolean}> = ({qc = false}) => (
  <QCContext.Provider value={qc}>
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Footage />
      <BehindLayer />
      <Matte />
      <TopZone />
      <Chest />
      <Caption />
      {!qc && <Sound />}
    </AbsoluteFill>
  </QCContext.Provider>
);
