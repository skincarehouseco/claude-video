import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import captions from './captions.json';
import {EMOJI, FONT} from '../otms/fonts';
import {Deco, QCContext, Txt, useQC} from '../yellow/theme';

/*
 * Kayman BluMarine Hydrating Ampoule — "tiny bumps" testimonial, on the Skincarehouse benchmark system
 * (references Main 01 / Main 02 / @skinwithdr.kim / Ref 04; benchmark Yello OTMS v5):
 *  entrance starts on the word onset (short 4-8 frame motions, varied per element), hard-cut exit; Rubik 800 capitals, one coloured word (BluMarine blue);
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

/* ============ motion vocabulary: every entrance starts on its word, lasts 4-8 frames, then holds still ============ */
type Kind = 'pop' | 'rise' | 'slideL' | 'slideR' | 'stamp' | 'drop' | 'emerge' | 'none';
const firstFrame = (a: number) => Math.ceil(a * 30 - 0.5);
const OUT = Easing.out(Easing.cubic);
const BACK = Easing.out(Easing.back(1.6));
const enter = (frame: number, a: number, kind: Kind): React.CSSProperties => {
  const k = frame - firstFrame(a);
  const p = (d: number, e = OUT) => interpolate(k, [0, d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
  const fade = interpolate(k, [0, 2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  switch (kind) {
    case 'pop': // scale up with a small settle (max 1.03 so nothing grows into the rail)
      return {transform: `scale(${Math.min(1.03, interpolate(p(7, Easing.out(Easing.back(1.2))), [0, 1], [0.55, 1]))})`, opacity: fade};
    case 'rise':
      return {transform: `translateY(${(1 - p(6)) * 44}px)`, opacity: fade};
    case 'slideL':
      return {transform: `translateX(${(1 - p(6)) * -70}px)`, opacity: fade};
    case 'slideR':
      return {transform: `translateX(${(1 - p(6)) * 70}px)`, opacity: fade};
    case 'stamp': // lands from slightly larger
      return {transform: `scale(${1.35 - 0.35 * p(5)})`, opacity: fade};
    case 'drop':
      return {transform: `translateY(${(1 - p(8, BACK)) * -70}px)`, opacity: fade};
    case 'emerge': // rises up from behind her head (the matte sits on top)
      return {transform: `translateY(${(1 - p(8)) * 90}px)`};
    default:
      return {};
  }
};
const Mo: React.FC<{a: number; kind: Kind; origin?: string; children: React.ReactNode; style?: React.CSSProperties}> = ({a, kind, origin = '50% 50%', children, style}) => {
  const frame = useCurrentFrame();
  return <div style={{...style, ...enter(frame, a, kind), transformOrigin: origin}}>{children}</div>;
};

/* ============ timeline (Whisper large-v3 word onsets; footage already has her own jump cuts) ============ */
// camera moves, varied: hard punch (emphasis), smooth push (build-up), slow drift (calm talk), punch to the product
type Move = {a: number; b: number; kind: 'punch' | 'push' | 'drift'; to?: number; origin?: string};
const MOVES: Move[] = [
  {a: 2.88, b: 4.3, kind: 'drift', to: 1.05}, // "Dulu saya ada banyak tiny bumps"
  {a: 7.5, b: 10.16, kind: 'drift', to: 1.06}, // "still few pieces around my face"
  {a: 13.42, b: 16.32, kind: 'push', to: 1.1}, // "acid, AHA, BHA, semua"
  {a: 16.32, b: 18.83, kind: 'punch', to: 1.15}, // "But one product that truly helps"
  {a: 20.46, b: 22.9, kind: 'drift', to: 1.05}, // facts on screen
  {a: 22.9, b: 23.5, kind: 'punch', to: 1.18}, // "dah kecut"
  {a: 31.5, b: 33.9, kind: 'push', to: 1.08}, // "pagi, petang, siang, malam"
  {a: 34.0, b: 35.0, kind: 'punch', to: 1.15}, // "takkan pernah skip"
  {a: 38.82, b: 42.14, kind: 'drift', to: 1.06}, // "Kalau korang macam I..."
  {a: 42.14, b: 43.84, kind: 'punch', to: 1.15, origin: '50% 52%'}, // "please try this" — towards the bottles in her hands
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
  {a: 13.42, b: 15.14, src: 'acid_crop.jpg', pos: '50% 50%', red: true, emoji: '🙅‍♀️'},
  // real skin close-ups (Wikimedia Commons, see assets/CREDITS.txt)
  {a: 2.88, b: 5.06, src: 'comedones_crop.jpg', pos: '50% 50%', emoji: '😩'},
  {a: 39.98, b: 42.14, src: 'milia_crop.jpg', pos: '50% 50%', red: true, emoji: '😭'},
];
// meme cards: white caption bar over a reaction photo (CC0)
type Meme = {a: number; b: number; src: string; text: string[]};
const MEMES: Meme[] = [
  {a: 7.5, b: 10.16, src: 'meme_sideeye.jpg', text: ['Me: dah double cleanse', 'The last few bumps:']},
  {a: 15.14, b: 16.32, src: 'meme_facepalm.jpg', text: ['Me lepas try SEMUA 🥲']},
  {a: 24.28, b: 25.7, src: 'meme_stare.jpg', text: ['Kawan I tengok', 'muka I closely:']},
  {a: 28.08, b: 29.8, src: 'meme_smug.jpg', text: ['Me bila kawan', 'perasan 😌💅']},
];
// intro: magnifier on a real close-up of tiny bumps
const ZOOM: [number, number] = [0.3, 2.88];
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
      ...MEMES.map((m) => m.a),
      ZOOM[0],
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
// phrase starts: between MOVES the framing alternates wide / medium (two-camera feel) and drifts slowly in or out
const BEATS = [0, 2.88, 4.3, 5.13, 7.5, 10.16, 12.64, 13.42, 16.32, 18.86, 20.46, 22.9, 23.5, 25.7, 27.7, 29.4, 31.5, 33.9, 34.0, 35.0, 36.6, 37.72, 38.82, 40.36, 42.14, 43.84];
const camera = (frame: number): {z: number; origin: string} => {
  const t = frame / 30;
  const m = MOVES.find((x) => on(t, x.a, x.b));
  if (!m) {
    const i = Math.max(0, BEATS.findIndex((b, k) => on(t, b, BEATS[k + 1] ?? 99)));
    const a = BEATS[i];
    const b = BEATS[i + 1] ?? 43.84;
    const base = i % 2 ? 1.07 : 1.0;
    const k = interpolate(frame, [firstFrame(a), firstFrame(b)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const z = (i % 4) < 2 ? base + 0.03 * k : base + 0.03 * (1 - k); // alternate drift in / drift out
    return {z, origin: i % 3 === 2 ? '46% 36%' : i % 3 === 1 ? '54% 36%' : '50% 34%'};
  }
  const to = m.to ?? 1.15;
  const k = frame - firstFrame(m.a);
  const len = Math.max(1, firstFrame(m.b) - firstFrame(m.a));
  let z = to;
  if (m.kind === 'push') z = interpolate(k, [0, len], [1, to], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
  if (m.kind === 'drift') z = interpolate(k, [0, len], [1, to], {extrapolateRight: 'clamp'});
  return {z, origin: m.origin ?? '50% 34%'};
};
const Cam: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {z, origin} = camera(useCurrentFrame());
  return <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: origin}}>{children}</AbsoluteFill>;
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
  const t = frame / 30;
  if (useQC() || !(MATTE.some(([a, b]) => on(t, a, b)) || SCENES.some((x) => on(t, x.a, x.b)))) return null;
  return (
    <Cam>
      <Img src={staticFile(`serum/cut/c_${String(frame).padStart(4, '0')}.webp`)} style={{width: 1080, height: 1920}} />
    </Cam>
  );
};

/* ============ background scenes behind her (person + bottles cut out on top) ============ */
type Scene = {a: number; b: number; kind: 'bubbles' | 'sea' | 'pagi' | 'petang' | 'siang' | 'malam'};
const SCENES: Scene[] = [
  {a: 5.36, b: 7.5, kind: 'bubbles'}, // "clear a bit sebab I double cleanse"
  {a: 18.86, b: 22.9, kind: 'sea'}, // BluMarine reveal + deep-sea-water facts
  {a: 32.04, b: 32.52, kind: 'pagi'},
  {a: 32.52, b: 32.92, kind: 'petang'},
  {a: 32.92, b: 33.18, kind: 'siang'},
  {a: 33.18, b: 33.9, kind: 'malam'},
  {a: 42.14, b: 43.84, kind: 'sea'}, // CTA
];
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const Rising: React.FC<{n: number; f: number; emoji?: string; min: number; max: number; speed: number; alpha?: number}> = ({n, f, emoji, min, max, speed, alpha = 1}) => (
  <>
    {Array.from({length: n}).map((_, i) => {
      const size = min + rnd(i) * (max - min);
      const x = rnd(i + 50) * 1080 + Math.sin((f + i * 20) / 22) * 18;
      const y = ((rnd(i + 99) * 2200 - f * speed * (0.6 + rnd(i + 7))) % 2200 + 2200) % 2200 - 150;
      return emoji ? (
        <div key={i} style={{position: 'absolute', left: x - size / 2, top: y, fontFamily: EMOJI, fontSize: size, lineHeight: 1, opacity: alpha}}>{emoji}</div>
      ) : (
        <div key={i} style={{position: 'absolute', left: x - size / 2, top: y, width: size, height: size, borderRadius: '50%', border: '3px solid rgba(255,255,255,0.55)', background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.55), rgba(255,255,255,0.05) 60%)', opacity: alpha}} />
      );
    })}
  </>
);
const SKY: Record<string, {bg: string; emoji: string; x: number; y: number; size: number}> = {
  pagi: {bg: 'linear-gradient(180deg, #FFE7B8 0%, #FFC3A0 55%, #F7A5A5 100%)', emoji: '🌅', x: 170, y: 760, size: 260},
  petang: {bg: 'linear-gradient(180deg, #FFB566 0%, #F2785C 60%, #B4547A 100%)', emoji: '🌇', x: 900, y: 760, size: 260},
  siang: {bg: 'linear-gradient(180deg, #5DB8F5 0%, #A9DBFF 55%, #E8F6FF 100%)', emoji: '☀️', x: 880, y: 300, size: 240},
  malam: {bg: 'linear-gradient(180deg, #0E1A3D 0%, #22356B 60%, #3C4F8E 100%)', emoji: '🌙', x: 180, y: 300, size: 230},
};
const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const sc = SCENES.find((x) => on(t, x.a, x.b));
  if (useQC() || !sc) return null;
  const f = frame - firstFrame(sc.a);
  const kb = 1.04 + 0.04 * (f / 120); // slow push on the scene itself
  if (sc.kind === 'sea')
    return (
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #8FD3FF 0%, #2B86C9 38%, #0E4C86 72%, #072B52 100%)', overflow: 'hidden'}}>
        <AbsoluteFill style={{transform: `scale(${kb})`}}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{position: 'absolute', left: 120 + i * 210, top: -200, width: 90 + i * 14, height: 2000, background: 'linear-gradient(180deg, rgba(255,255,255,0.35), rgba(255,255,255,0))', transform: `rotate(${-14 + i * 6 + Math.sin((f + i * 30) / 40) * 3}deg)`, transformOrigin: '50% 0%', filter: 'blur(14px)'}} />
          ))}
          <Rising n={26} f={f} min={14} max={60} speed={5} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  if (sc.kind === 'bubbles')
    return (
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #F4FBFF 0%, #D6EEFF 60%, #B9E0FA 100%)', overflow: 'hidden'}}>
        <Rising n={18} f={f} emoji="🫧" min={70} max={190} speed={4} />
      </AbsoluteFill>
    );
  const k = SKY[sc.kind];
  return (
    <AbsoluteFill style={{background: k.bg, overflow: 'hidden'}}>
      {sc.kind === 'malam' && Array.from({length: 22}).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: rnd(i) * 1080, top: rnd(i + 20) * 1100, fontFamily: EMOJI, fontSize: 26 + rnd(i + 40) * 30, opacity: 0.5 + 0.5 * Math.abs(Math.sin((f + i * 9) / 6))}}>✨</div>
      ))}
      <div style={{position: 'absolute', left: k.x - k.size / 2, top: k.y - k.size / 2 - f * 1.2, fontFamily: EMOJI, fontSize: k.size, lineHeight: 1}}>{k.emoji}</div>
    </AbsoluteFill>
  );
};

/* ============ behind the matte: the three key lines ============ */
const BehindLayer: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <>
      {on(t, ...MATTE[0]) && (
        <Col top={236} width={960}>
          <Mo a={0} kind="none"><Txt style={heavy(72)}>Struggle with</Txt></Mo>
          <Mo a={0} kind="emerge" style={{marginTop: 6}}><Txt style={heavy(140, BLUE)}>Tiny</Txt></Mo>
          {after(t, 0.13) && (
            <Mo a={0.13} kind="emerge" style={{position: 'relative'}}>
              <Txt style={heavy(140, BLUE)}>Bumps?</Txt>
              {after(t, 1.26) && (
                <Mo a={1.26} kind="pop" style={{position: 'absolute', left: '100%', top: 8, marginLeft: 12}}>
                  <Deco style={{fontFamily: EMOJI, fontSize: 110, lineHeight: 1}}>👀</Deco>
                </Mo>
              )}
            </Mo>
          )}
        </Col>
      )}
      {on(t, ...MATTE[1]) && (
        <Col top={236} width={960}>
          {!after(t, 11.34) && <Mo a={10.46} kind="rise"><Txt style={heavy(96)}>Dah try</Txt></Mo>}
          {after(t, 11.34) && <Mo a={11.34} kind="stamp"><Txt style={heavy(92)}>literally</Txt></Mo>}
          {after(t, 11.72) && <Mo a={11.72} kind="emerge" style={{marginTop: 4}}><Txt style={heavy(112, BLUE)}>everything</Txt></Mo>}
        </Col>
      )}
      {on(t, ...MATTE[2]) && (
        <Col top={236} width={960}>
          {after(t, 36.8) && <Mo a={36.8} kind="slideL"><Txt style={heavy(150, BLUE)}>Day</Txt></Mo>}
          {after(t, 37.06) && <Mo a={37.06} kind="slideR"><Txt style={heavy(150)}>to day</Txt></Mo>}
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
        <Mo a={p.a} kind={p.red ? 'drop' : 'slideL'} style={{position: 'absolute', top: 236, left: CX - 300, width: 600, height: 338}}>
        <Deco style={{width: 600, height: 338, position: 'relative'}}>
          <div style={{width: '100%', height: '100%', border: `6px solid ${p.red ? RED : '#fff'}`, boxShadow: '0 6px 18px rgba(0,0,0,0.35)', overflow: 'hidden', background: '#fff', boxSizing: 'border-box'}}>
            <Img src={staticFile(`serum/assets/${p.src}`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.pos}} />
          </div>
          {p.emoji && after(t, p.a + 0.2) && (
            <Mo a={p.a + 0.2} kind="pop" style={{position: 'absolute', right: -40, bottom: -70}}>
              <div style={{fontFamily: EMOJI, fontSize: 150, lineHeight: 1}}>{p.emoji}</div>
            </Mo>
          )}
        </Deco>
        </Mo>
      )}
      {MEMES.filter((m) => on(t, m.a, m.b)).map((m) => (
        <Mo key={m.a} a={m.a} kind="pop" style={{position: 'absolute', top: 236, left: CX - 285, width: 570}}>
          <div style={{transform: `rotate(${MEMES.indexOf(m) % 2 ? 1.5 : -1.5}deg)`, background: '#fff', borderRadius: 14, overflow: 'hidden', boxShadow: '0 8px 22px rgba(0,0,0,0.35)'}}>
            <div style={{padding: '14px 20px 12px', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              {m.text.map((l) => (
                <Txt key={l} style={{fontFamily: `${FONT}, ${EMOJI}`, fontWeight: 800, fontSize: 42, lineHeight: 1.18, color: '#111', whiteSpace: 'nowrap'}}>{l}</Txt>
              ))}
            </div>
            <Deco style={{width: 570, height: 323}}>
              <Img src={staticFile(`serum/assets/${m.src}`)} style={{width: 570, height: 323, objectFit: 'cover', display: 'block'}} />
            </Deco>
          </div>
        </Mo>
      ))}
      {on(t, ...ZOOM) && (
        <Mo a={ZOOM[0]} kind="pop" style={{position: 'absolute', top: 1040, left: CX - 190, width: 380, height: 380}}>
          <Deco style={{position: 'relative', width: 380, height: 380}}>
            <div style={{position: 'absolute', left: 300, top: 300, width: 46, height: 150, background: '#2b2b2b', borderRadius: 20, transform: 'rotate(-45deg)', transformOrigin: '50% 0%'}} />
            <div style={{width: 380, height: 380, borderRadius: '50%', border: '12px solid #fff', boxShadow: '0 8px 24px rgba(0,0,0,0.4)', overflow: 'hidden', boxSizing: 'border-box'}}>
              <Img src={staticFile('serum/assets/bumps_zoom.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + 0.12 * Math.min(1, (t - ZOOM[0]) / 2.5)})`}} />
            </div>
          </Deco>
        </Mo>
      )}
      {NAME.filter(([a, b]) => on(t, a, b)).map(([a]) => (
        <Col key={a} top={236} width={960}>
          <Mo a={a} kind="pop"><Txt style={heavy(124, BLUE)}>BluMarine</Txt></Mo>
          <Mo a={a + 0.17} kind="rise" style={{marginTop: 4, visibility: after(t, a + 0.17) ? 'visible' : 'hidden'}}>
            <Txt style={{...sub, fontSize: 60}}>Hydrating Ampoule</Txt>
          </Mo>
        </Col>
      ))}
      {on(t, ...FACTS_AT) && (
        <Col top={236} width={960}>
          {FACTS.map((f, i) => {
            const a = FACTS_AT[0] + i * 0.2;
            return (
              <Mo key={f} a={a} kind={i % 2 ? 'slideR' : 'slideL'} style={{visibility: after(t, a) ? 'visible' : 'hidden'}}>
                <Txt style={{...sub, fontSize: 46, fontWeight: 800}}>{f}</Txt>
              </Mo>
            );
          })}
        </Col>
      )}
      {on(t, ...BUBBLE) && (
        <Mo a={BUBBLE[0]} kind="pop" origin="50% 100%" style={{position: 'absolute', top: 236, left: CX - 290, width: 580, display: 'flex', justifyContent: 'center'}}>
          <Txt style={{position: 'relative', background: '#fff', color: '#1d1d1f', borderRadius: 40, padding: '20px 34px', boxShadow: '0 8px 22px rgba(0,0,0,0.3)', fontFamily: `${FONT}, ${EMOJI}`, fontWeight: 800, fontSize: 48, lineHeight: 1.15, textAlign: 'center', whiteSpace: 'nowrap'}}>
            Eh, muka you dah
            <br />
            tak bumpy ye? 😳
            <div style={{position: 'absolute', left: '50%', bottom: -20, marginLeft: -20, width: 0, height: 0, borderLeft: '20px solid transparent', borderRight: '20px solid transparent', borderTop: '22px solid #fff'}} />
          </Txt>
        </Mo>
      )}
    </>
  );
};

/* ============ chest info blocks (lines reveal part by part on their words) ============ */
const Chest: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const idx = BLOCKS.findIndex((x) => on(t, x.a, x.b));
  if (idx < 0) return null;
  const b = BLOCKS[idx];
  const kinds: Kind[] = ['stamp', 'rise', 'pop'];
  const n = b.lines?.length ?? 0;
  const top = 1360 - 72 - n * 66; // block grows upward from a fixed bottom so captions keep their gap
  return (
    <Col top={Math.min(1196, top)} width={600}>
      <Mo a={b.a} kind={kinds[idx % 3]}>
        <Txt style={{...heavy(56), WebkitTextStroke: `10px ${RED}`, textShadow: '0 3px 8px rgba(0,0,0,0.35)'}}>{b.title}</Txt>
      </Mo>
      {b.lines?.map((parts, i) => (
        <div key={i} style={{display: 'flex', gap: 12, marginTop: i === 0 ? 10 : 0}}>
          {parts.map((p) => (
            <Mo key={p.text} a={p.at} kind="rise" style={{visibility: after(t, p.at) ? 'visible' : 'hidden'}}>
              <Txt style={parts.length > 2 ? {...sub, fontSize: 50} : sub}>{p.text}</Txt>
            </Mo>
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
  const frame = useCurrentFrame();
  const t = frame / 30;
  const i = WORDS.findIndex((w, k) => t >= w.start - 1 / 30 && t < Math.min(WORDS[k + 1]?.start ?? 99, w.end + 0.35) - 1 / 30);
  if (i < 0) return null;
  return (
    <div style={{position: 'absolute', top: 1490, left: CX - 300, width: 600, display: 'flex', justifyContent: 'center'}}>
      <div style={{transform: `scale(${interpolate(frame - firstFrame(WORDS[i].start - 1 / 60), [0, 3], [0.88, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: OUT})})`}}>
        <Txt style={{...heavy(50), letterSpacing: '0.04em', WebkitTextStroke: '6px #1a1a1a', textShadow: '0 3px 8px rgba(0,0,0,0.4)', lineHeight: 1.2}}>{WORDS[i].text}</Txt>
      </div>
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
      <Background />
      <BehindLayer />
      <Matte />
      <TopZone />
      <Chest />
      <Caption />
      {!qc && <Sound />}
    </AbsoluteFill>
  </QCContext.Provider>
);
