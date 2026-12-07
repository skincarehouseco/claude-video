import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import captions from './captions.json';
import {EMOJI, FONT} from '../otms/fonts';
import {Deco, QCContext, Txt, useQC} from '../yellow/theme';

/*
 * Yello OTMS #2 — "jerawat banyak? pakai OTMS" testimonial (filmed in-store, mask on), on the Skincarehouse benchmark system.
 * Official facts only from yelloskincare.com (OTMS page: functions, ingredients, skin concerns; product cut-out from the site).
 * Hook from frame 0; three background scenes behind her (oat / period / late night) with behind-the-head type;
 * one official-functions infographic; one-word captions; camera punch-ins; voice + soft pops, no music.
 * All text centred on X = 540 inside the TikTok safe zone (top 223, bottom 1581, rail x>852 from y 538).
 */

export const OTMS2_DURATION = 982; // 32.74 s, full original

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
const YELLOW = '#F6D23A';
const ROSE = '#FF6B8A';

/* ============ timeline (Whisper large-v3 word onsets; "tiny bumps" re-listened) ============ */
type Move = {a: number; b: number; kind: 'punch' | 'push' | 'drift'; to?: number; origin?: string};
const MOVES: Move[] = [
  {a: 2.9, b: 4.68, kind: 'punch', to: 1.12}, // "boleh sangat-sangat-sangat-sangat"
  {a: 8.4, b: 11.56, kind: 'drift', to: 1.06}, // redness — real acne photo
  {a: 14.94, b: 19.22, kind: 'push', to: 1.08}, // official functions card
  {a: 21.34, b: 24.26, kind: 'drift', to: 1.05}, // period / tidur lambat scenes
  {a: 24.32, b: 26.96, kind: 'punch', to: 1.12}, // "dia boleh bantu control jerawat"
  {a: 30.36, b: 32.74, kind: 'punch', to: 1.1}, // "start pakai Yello OTMS ni ok?"
];
const BEATS = [0, 1.42, 2.9, 4.68, 5.66, 7.02, 8.4, 11.6, 12.54, 13.22, 14.94, 19.42, 20.54, 21.34, 24.32, 26.96, 28.64, 30.36, 32.74];
type Scene = {a: number; b: number; kind: 'period' | 'night'};
const FADE = 0.2; // cross-fade into, between and out of the scenes
const SCENES: Scene[] = [
  {a: 21.34, b: 22.56, kind: 'period'},
  {a: 22.56, b: 24.26, kind: 'night'}, // "tidur lambat"
];
type Part = {at: number; text: string};
type Block = {a: number; b: number; title: string; lines?: Part[][]};
const BLOCKS: Block[] = [
  {a: 3.32, b: 4.68, title: 'Boleh sangat²! 💯'},
  {a: 5.18, b: 7.02, title: 'Bantu jerawat ✅'},
  {a: 7.02, b: 8.4, title: 'Tiny bumps ✅'},
  {a: 8.7, b: 11.56, title: 'Merah-merah? 😣', lines: [[{at: 10.58, text: 'kurangkan merah ✅'}]]},
  {a: 12.54, b: 14.74, title: 'Dah tak jerawat?', lines: [[{at: 14.3, text: 'pakai lagi boleh ✅'}]]},
  {a: 19.9, b: 21.34, title: 'Kurang naik 📉'},
  {a: 24.88, b: 26.96, title: 'Kawal jerawat 🛡️'},
  {a: 28.22, b: 30.36, title: 'Selalu naik? 😩', lines: [[{at: 29.64, text: 'jerawat banyak'}]]},
  {a: 30.36, b: 32.74, title: 'Start pakai! 💛'},
];
const HOOK: [number, number] = [0, 2.9];
const PRODUCT: [number, number] = [4.68, 7.02]; // official product shot (yelloskincare.com)
// official functions, yelloskincare.com OTMS page
const FUNCS: [number, number] = [14.94, 19.22];
const FUNC_ROWS = [
  {at: 15.54, text: '🧽 Buang kotoran & minyak'},
  {at: 16.1, text: '🫧 Unclog pores'},
  {at: 17.66, text: '✅ Kurangkan jerawat'},
  {at: 18.68, text: '✨ Exfoliate dead skin'},
];
const NAME: [number, number] = [30.36, 32.74];
// real acne photos (Wikimedia Commons, see assets/CREDITS.txt)
type Photo = {a: number; b: number; src: string; emoji: string};
const PHOTOS: Photo[] = [
  {a: 8.4, b: 11.56, src: 'acne_red.jpg', emoji: '😣'}, // "kalau ada merah-merah dekat muka"
  {a: 27.48, b: 30.36, src: 'acne_face.jpg', emoji: '😩'}, // "untuk orang yang selalu naik jerawat banyak"
];

const POPS = Array.from(
  new Set(
    [0, 21.8, 23.34, PRODUCT[0], ...PHOTOS.map((p) => p.a), FUNCS[0], ...FUNC_ROWS.map((r) => r.at), NAME[0], ...BLOCKS.flatMap((b) => [b.a, ...(b.lines ?? []).flat().map((p) => p.at)])].map((s) => fr(s)),
  ),
).sort((x, y) => x - y);

/* ============ text styles ============ */
const heavy = (size: number, color = '#fff'): React.CSSProperties => ({
  fontFamily: `${FONT}, ${EMOJI}`, fontWeight: 800, fontSize: size, lineHeight: 1.0, letterSpacing: '0.01em', textTransform: 'uppercase',
  color, WebkitTextStroke: '6px rgba(20,18,16,0.55)', paintOrder: 'stroke fill', textShadow: '0 4px 12px rgba(0,0,0,0.45)', whiteSpace: 'nowrap',
});
const sub: React.CSSProperties = {
  fontFamily: `${FONT}, ${EMOJI}`, fontWeight: 500, fontSize: 56, lineHeight: 1.18, color: '#fff',
  textShadow: '0 2px 3px rgba(0,0,0,0.6), 0 4px 14px rgba(0,0,0,0.45)', whiteSpace: 'nowrap',
};
const Col: React.FC<{top: number; width: number; children: React.ReactNode}> = ({top, width, children}) => (
  <div style={{position: 'absolute', top, left: CX - width / 2, width, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>{children}</div>
);

/* ============ camera ============ */
const camera = (frame: number): {z: number; origin: string} => {
  const t = frame / 30;
  const m = MOVES.find((x) => on(t, x.a, x.b));
  if (!m) {
    const i = Math.max(0, BEATS.findIndex((b, k) => on(t, b, BEATS[k + 1] ?? 99)));
    const a = BEATS[i];
    const b = BEATS[i + 1] ?? 32.74;
    const base = i % 2 ? 1.07 : 1.0;
    const k = interpolate(frame, [firstFrame(a), firstFrame(b)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const z = i % 4 < 2 ? base + 0.03 * k : base + 0.03 * (1 - k);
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
      <OffthreadVideo src={staticFile('otms2/main.mp4')} muted style={{width: 1080, height: 1920}} />
    </Cam>
  );
};
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sceneOp = (t: number, sc: Scene) => Math.min(clamp01((t - (sc.a - FADE)) / FADE), clamp01((sc.b + FADE - t) / FADE));
const Matte: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const op = Math.max(0, ...SCENES.map((x) => sceneOp(t, x)));
  if (useQC() || op <= 0) return null;
  return (
    <Cam>
      <Img src={staticFile(`otms2/cut/c_${String(frame).padStart(4, '0')}.webp`)} style={{width: 1080, height: 1920, opacity: op}} />
    </Cam>
  );
};

/* ============ background scenes (her cut-out on top) ============ */
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const Rising: React.FC<{n: number; f: number; emoji: string; min: number; max: number; speed: number; seed?: number}> = ({n, f, emoji, min, max, speed, seed = 0}) => (
  <>
    {Array.from({length: n}).map((_, k) => {
      const i = k + seed;
      const size = min + rnd(i) * (max - min);
      const x = rnd(i + 50) * 1080 + Math.sin((f + i * 20) / 22) * 18;
      const y = ((rnd(i + 99) * 2200 - f * speed * (0.6 + rnd(i + 7))) % 2200 + 2200) % 2200 - 150;
      return <div key={k} style={{position: 'absolute', left: x - size / 2, top: y, fontFamily: EMOJI, fontSize: size, lineHeight: 1, transform: `rotate(${Math.sin((f + i * 13) / 18) * 12}deg)`}}>{emoji}</div>;
    })}
  </>
);
const SceneArt: React.FC<{kind: Scene['kind']; f: number}> = ({kind, f}) => {
  if (kind === 'period')
    return (
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #FFE6EE 0%, #FFB9CB 60%, #FF8FAE 100%)', overflow: 'hidden'}}>
        <Rising n={9} f={f} emoji="📅" min={80} max={150} speed={3} />
        <Rising n={8} f={f} emoji="🩸" min={60} max={110} speed={3} seed={40} />
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0E1A3D 0%, #22356B 60%, #3C4F8E 100%)', overflow: 'hidden'}}>
      {Array.from({length: 22}).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: rnd(i) * 1080, top: rnd(i + 20) * 1200, fontFamily: EMOJI, fontSize: 26 + rnd(i + 40) * 30, opacity: 0.55 + 0.45 * Math.abs(Math.sin((f + i * 9) / 14))}}>✨</div>
      ))}
      <div style={{position: 'absolute', left: 90, top: 640 - f * 0.6, fontFamily: EMOJI, fontSize: 200, lineHeight: 1}}>🌙</div>
    </AbsoluteFill>
  );
};
const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  if (useQC()) return null;
  return (
    <>
      {SCENES.map((sc) => {
        const op = sceneOp(t, sc);
        if (op <= 0) return null;
        return (
          <AbsoluteFill key={sc.kind} style={{opacity: op}}>
            <SceneArt kind={sc.kind} f={frame - firstFrame(sc.a - FADE)} />
          </AbsoluteFill>
        );
      })}
    </>
  );
};

/* ============ behind the matte ============ */
const BehindLayer: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <>
      {on(t, 21.34, 22.56) && (
        <Col top={236} width={960}>
          <Mo a={21.34} kind="emerge"><Txt style={heavy(84)}>Time</Txt></Mo>
          {after(t, 21.8) && <Mo a={21.8} kind="emerge" style={{marginTop: 4}}><Txt style={heavy(150, ROSE)}>Period</Txt></Mo>}
        </Col>
      )}
      {on(t, 22.56, 24.26) && (
        <Col top={236} width={960}>
          <Mo a={22.56} kind="emerge"><Txt style={heavy(110, YELLOW)}>Tidur</Txt></Mo>
          {after(t, 23.34) && <Mo a={23.34} kind="emerge" style={{marginTop: 4}}><Txt style={heavy(110, YELLOW)}>lambat 😴</Txt></Mo>}
        </Col>
      )}
    </>
  );
};

/* ============ top zone ============ */
const ink = (size: number, color = '#222', weight = 800): React.CSSProperties => ({fontFamily: `${FONT}, ${EMOJI}`, fontWeight: weight, fontSize: size, lineHeight: 1.1, color, whiteSpace: 'nowrap', textAlign: 'center'});
const Panel: React.FC<{a: number; title: string; children: React.ReactNode}> = ({a, title, children}) => (
  <Mo a={a} kind="pop" style={{position: 'absolute', top: 236, left: CX - 300, width: 600}}>
    <div style={{background: '#fff', borderRadius: 26, overflow: 'hidden', boxShadow: '0 10px 26px rgba(0,0,0,0.35)'}}>
      <div style={{background: '#E0A800', padding: '12px 0 10px', display: 'flex', justifyContent: 'center'}}>
        <Txt style={ink(44, '#fff')}>{title}</Txt>
      </div>
      <div style={{padding: '18px 22px 20px'}}>{children}</div>
    </div>
  </Mo>
);
const FuncCard: React.FC<{t: number}> = ({t}) => (
  <Panel a={FUNCS[0]} title="OTMS bantu: 💛">
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10, paddingLeft: 30}}>
      {FUNC_ROWS.map((r, i) => (
        <Mo key={r.text} a={r.at} kind={i % 2 ? 'slideR' : 'slideL'} style={{visibility: after(t, r.at) ? 'visible' : 'hidden'}}>
          <Txt style={{...ink(38), textAlign: 'left'}}>{r.text}</Txt>
        </Mo>
      ))}
    </div>
  </Panel>
);
const TopZone: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <>
      {on(t, ...HOOK) && (
        <Col top={236} width={960}>
          <Mo a={0} kind="pop"><Txt style={heavy(140, YELLOW)}>Jerawat</Txt></Mo>
          <Mo a={0} kind="none" style={{marginTop: 8}}><Txt style={heavy(76)}>banyak-banyak? 😩</Txt></Mo>
        </Col>
      )}
      {on(t, ...PRODUCT) && (
        <Mo a={PRODUCT[0]} kind="drop" style={{position: 'absolute', top: 236, left: CX - 210, width: 420, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <Deco style={{width: 420, height: 272, filter: 'drop-shadow(0 12px 20px rgba(0,0,0,0.4))'}}>
            <Img src={staticFile('otms2/assets/otms_cut.png')} style={{width: 420, height: 272}} />
          </Deco>
        </Mo>
      )}
      {PHOTOS.filter((p) => on(t, p.a, p.b)).map((p, i) => (
        <Mo key={p.src} a={p.a} kind={i % 2 ? 'slideR' : 'slideL'} style={{position: 'absolute', top: 236, left: CX - 300, width: 600, height: 338}}>
          <Deco style={{width: 600, height: 338, position: 'relative'}}>
            <div style={{width: '100%', height: '100%', border: '6px solid #fff', boxShadow: '0 6px 18px rgba(0,0,0,0.35)', overflow: 'hidden', boxSizing: 'border-box'}}>
              <Img src={staticFile(`otms2/assets/${p.src}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            </div>
            {after(t, p.a + 0.2) && (
              <Mo a={p.a + 0.2} kind="pop" style={{position: 'absolute', right: -30, bottom: -60}}>
                <div style={{fontFamily: EMOJI, fontSize: 120, lineHeight: 1}}>{p.emoji}</div>
              </Mo>
            )}
          </Deco>
        </Mo>
      ))}
      {on(t, ...FUNCS) && <FuncCard t={t} />}
      {on(t, ...NAME) && (
        <Col top={236} width={960}>
          <Mo a={NAME[0]} kind="pop"><Txt style={heavy(124, YELLOW)}>Yello OTMS</Txt></Mo>
          <Mo a={NAME[0] + 0.17} kind="rise" style={{marginTop: 4, visibility: after(t, NAME[0] + 0.17) ? 'visible' : 'hidden'}}>
            <Txt style={{...sub, fontSize: 50, fontWeight: 800}}>Oatmeal Turmeric Mask & Scrub</Txt>
          </Mo>
        </Col>
      )}
    </>
  );
};

/* ============ chest blocks ============ */
const Chest: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const idx = BLOCKS.findIndex((x) => on(t, x.a, x.b));
  if (idx < 0) return null;
  const b = BLOCKS[idx];
  const kinds: Kind[] = ['stamp', 'rise', 'pop'];
  const n = b.lines?.length ?? 0;
  const top = 1360 - 72 - n * 66;
  return (
    <Col top={Math.min(1196, top)} width={600}>
      <Mo a={b.a} kind={kinds[idx % 3]}>
        <Txt style={{...heavy(50), WebkitTextStroke: '10px #B07D00', textShadow: '0 3px 8px rgba(0,0,0,0.35)'}}>{b.title}</Txt>
      </Mo>
      {b.lines?.map((parts, i) => (
        <div key={i} style={{display: 'flex', gap: 12, marginTop: i === 0 ? 10 : 0}}>
          {parts.map((p) => (
            <Mo key={p.text} a={p.at} kind="rise" style={{visibility: after(t, p.at) ? 'visible' : 'hidden'}}>
              <Txt style={sub}>{p.text}</Txt>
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

/* ============ audio ============ */
const Sound: React.FC = () => (
  <>
    <Audio src={staticFile('otms2/voice.wav')} />
    {POPS.map((f) => (
      <Sequence key={f} from={f} durationInFrames={20} layout="none">
        <Audio src={staticFile('audio/pop.wav')} volume={0.12} />
      </Sequence>
    ))}
  </>
);

export const Otms2Edit: React.FC<{qc?: boolean}> = ({qc = false}) => (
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
