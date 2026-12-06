import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import captions from './captions.json';
import {EMOJI, FONT} from '../otms/fonts';
import {Deco, QCContext, Txt, useQC} from '../yellow/theme';

/*
 * Pestana Jelly-Oil — "lash oil buat ketumbit / milia?" education video, on the Skincarehouse benchmark system.
 * Her own B/W intro, stye/milia photos, eye macro, vignette and product b-roll are baked into the footage and kept.
 * Added: hook from frame 0, labels on her photos, TIP 1 / TIP 2 structure, two background scenes with behind-the-head type,
 * official Pestana "How to Apply" photos (pestanabeauty.com), one follicle diagram, two memes, one-word captions,
 * camera punch-ins, voice + soft pops, no music. All text centred on X = 540 inside the TikTok safe zone.
 */

export const LASH_DURATION = 1122; // 37.4 s, full original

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
const PINK = '#FF5FA8';

/* ============ timeline (Whisper large-v3 word onsets) ============ */
type Move = {a: number; b: number; kind: 'punch' | 'push' | 'drift'; to?: number; origin?: string};
const MOVES: Move[] = [
  {a: 7.12, b: 9.16, kind: 'punch', to: 1.13}, // "but because of the way we apply it"
  {a: 9.16, b: 12.9, kind: 'drift', to: 1.06}, // TIP 1 scene
  {a: 15.34, b: 18.4, kind: 'drift', to: 1.06}, // bacteria scene
  {a: 22.66, b: 24.4, kind: 'punch', to: 1.12}, // "Next is how you control the amount"
  {a: 30.26, b: 32.98, kind: 'push', to: 1.1}, // over apply
  {a: 35.02, b: 37.4, kind: 'punch', to: 1.1}, // "right technique to avoid any risk"
];
const BEATS = [0, 3.0, 4.24, 5.6, 7.12, 9.16, 12.9, 13.14, 15.34, 18.4, 20.9, 22.66, 24.4, 24.67, 25.43, 26.37, 27.53, 29.13, 30.26, 32.98, 33.08, 35.02, 37.4];
type Scene = {a: number; b: number; kind: 'bubbles' | 'germs'};
const SCENES: Scene[] = [
  {a: 9.16, b: 12.9, kind: 'bubbles'}, // TIP 1: clean your lash area
  {a: 15.34, b: 18.4, kind: 'germs'}, // "kalau tak betul-betul bersih... bacteria"
];
type Photo = {a: number; b: number; src: string; w: number; h: number; red?: boolean; emoji?: string};
const PHOTOS: Photo[] = [
  {a: 13.14, b: 15.16, src: 'step1.jpg', w: 600, h: 212, emoji: '🧼'}, // official step 1: clean lashes area
  {a: 21.1, b: 22.66, src: 'follicle.jpg', w: 560, h: 315, red: true, emoji: '🚫'}, // "follicle tu sumbat"
  {a: 26.76, b: 28.52, src: 'step2.jpg', w: 600, h: 254, emoji: '💧'}, // official step 2: drip excess back
  {a: 28.52, b: 30.26, src: 'step3.jpg', w: 600, h: 211, emoji: '✨'}, // official step 3: apply lightly
];
// infographic cards (designed in-house, pieces appear on her words)
const WHY: [number, number] = [17.66, 21.1]; // bacteria + kotoran + serum = sumbat
const WHY_ITEMS = [
  {at: 18.1, icon: '🦠', label: 'Bacteria'},
  {at: 18.74, icon: '💄', label: 'Kotoran'},
  {at: 20.24, icon: '💧', label: 'Serum'},
];
const WHY_END = 20.64;
const DOSE: [number, number] = [30.68, 32.98]; // thin coat vs over apply
const DOSE_END = 32.46;
type Part = {at: number; text: string};
type Block = {a: number; b: number; title: string; lines?: Part[][]};
const BLOCKS: Block[] = [
  {a: 5.6, b: 9.16, title: 'Bukan product ❌', lines: [[{at: 7.12, text: 'tapi cara apply ✅'}]]},
  {a: 11.92, b: 12.9, title: 'Clean lash area 🧼'},
  {a: 13.14, b: 15.16, title: 'Clean betul² ✨', lines: [[{at: 14.08, text: 'before apply serum'}]]},
  {a: 21.1, b: 22.66, title: 'Sumbat! 🚫'},
  {a: 23.68, b: 24.67, title: 'Control amount 💧'},
  {a: 26.76, b: 28.52, title: 'Buang excess 💧'},
  {a: 28.52, b: 30.26, title: 'Apply lightly ✨'},
  {a: 33.42, b: 37.4, title: 'Cara betul ✅', lines: [[{at: 35.62, text: '🧼 Clean dulu'}], [{at: 36.5, text: '💧 Apply sikit je'}]]},
];
// official product name + key actives, pestanabeauty.com (Pestana Jelly Lash Oil)
const NAME: [number, number][] = [
  [24.67, 26.37],
  [33.08, 37.4],
];
const ACTIVES = 'Tripeptide-1 · Biotin · Hyaluronic Acid';
const HOOK: [number, number] = [0, 3.0];
const LABELS: {at: number; text: string; top: number}[] = [
  {at: 3.04, text: 'Ketumbit', top: 760}, // on her stye photo
  {at: 3.86, text: 'Milia', top: 1390}, // on her milia photo
];
const TIPS: {a: number; b: number; n: number; behind: boolean}[] = [
  {a: 9.16, b: 12.9, n: 1, behind: true},
  {a: 22.66, b: 23.68, n: 2, behind: false},
];

const POPS = Array.from(
  new Set(
    [
      0, 15.34, ...LABELS.map((l) => l.at), ...TIPS.map((x) => x.a),
      ...PHOTOS.map((p) => p.a), WHY[0], ...WHY_ITEMS.map((x) => x.at), WHY_END, DOSE[0], DOSE_END,
      ...BLOCKS.flatMap((b) => [b.a, ...(b.lines ?? []).flat().map((p) => p.at)]),
      ...NAME.map((n) => n[0]),
    ].map((s) => fr(s)),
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
    const b = BEATS[i + 1] ?? 37.4;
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
      <OffthreadVideo src={staticFile('lash/main.mp4')} muted style={{width: 1080, height: 1920}} />
    </Cam>
  );
};
const Matte: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  if (useQC() || !SCENES.some((x) => on(t, x.a, x.b))) return null;
  return (
    <Cam>
      <Img src={staticFile(`lash/cut/c_${String(frame).padStart(4, '0')}.webp`)} style={{width: 1080, height: 1920}} />
    </Cam>
  );
};

/* ============ background scenes (her cut-out on top) ============ */
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const Rising: React.FC<{n: number; f: number; emoji: string; min: number; max: number; speed: number}> = ({n, f, emoji, min, max, speed}) => (
  <>
    {Array.from({length: n}).map((_, i) => {
      const size = min + rnd(i) * (max - min);
      const x = rnd(i + 50) * 1080 + Math.sin((f + i * 20) / 22) * 18;
      const y = ((rnd(i + 99) * 2200 - f * speed * (0.6 + rnd(i + 7))) % 2200 + 2200) % 2200 - 150;
      return <div key={i} style={{position: 'absolute', left: x - size / 2, top: y, fontFamily: EMOJI, fontSize: size, lineHeight: 1, transform: `rotate(${Math.sin((f + i * 13) / 18) * 12}deg)`}}>{emoji}</div>;
    })}
  </>
);
const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const sc = SCENES.find((x) => on(t, x.a, x.b));
  if (useQC() || !sc) return null;
  const f = frame - firstFrame(sc.a);
  if (sc.kind === 'bubbles')
    return (
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #FFF4FA 0%, #FFD9EC 60%, #FFC2DF 100%)', overflow: 'hidden'}}>
        <Rising n={18} f={f} emoji="🫧" min={70} max={190} speed={4} />
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #E9F7D8 0%, #B9DDA0 55%, #7FB46A 100%)', overflow: 'hidden'}}>
      <Rising n={16} f={f} emoji="🦠" min={60} max={150} speed={2.5} />
    </AbsoluteFill>
  );
};

/* ============ behind the matte ============ */
const BehindLayer: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const tip = TIPS.find((x) => x.behind && on(t, x.a, x.b));
  return (
    <>
      {tip && (
        <Col top={236} width={960}>
          <Mo a={tip.a} kind="emerge"><Txt style={heavy(190, PINK)}>Tip {tip.n}</Txt></Mo>
        </Col>
      )}
      {on(t, 15.34, 17.66) && (
        <Col top={236} width={960}>
          <Mo a={15.34} kind="emerge"><Txt style={heavy(96)}>Lash tak</Txt></Mo>
          {after(t, 17.08) && <Mo a={17.08} kind="emerge" style={{marginTop: 4}}><Txt style={heavy(130, PINK)}>bersih?</Txt></Mo>}
        </Col>
      )}
    </>
  );
};

/* ============ infographic cards ============ */
const ink = (size: number, color = '#222', weight = 800): React.CSSProperties => ({fontFamily: `${FONT}, ${EMOJI}`, fontWeight: weight, fontSize: size, lineHeight: 1.1, color, whiteSpace: 'nowrap', textAlign: 'center'});
const Panel: React.FC<{a: number; title: string; children: React.ReactNode}> = ({a, title, children}) => (
  <Mo a={a} kind="pop" style={{position: 'absolute', top: 236, left: CX - 300, width: 600}}>
    <div style={{background: '#fff', borderRadius: 26, overflow: 'hidden', boxShadow: '0 10px 26px rgba(0,0,0,0.35)'}}>
      <div style={{background: PINK, padding: '12px 0 10px', display: 'flex', justifyContent: 'center'}}>
        <Txt style={ink(44, '#fff')}>{title}</Txt>
      </div>
      <div style={{padding: '18px 22px 20px'}}>{children}</div>
    </div>
  </Mo>
);
const WhyCard: React.FC<{t: number}> = ({t}) => (
  <Panel a={WHY[0]} title="Kenapa sumbat? 🤔">
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, height: 180}}>
      {WHY_ITEMS.map((x, i) => (
        <React.Fragment key={x.label}>
          {i > 0 && <Txt style={{...ink(48, '#bbb'), visibility: after(t, x.at) ? 'visible' : 'hidden'}}>+</Txt>}
          <Mo a={x.at} kind="pop" style={{visibility: after(t, x.at) ? 'visible' : 'hidden', width: 160, display: 'flex', flexDirection: 'column', alignItems: 'center', background: '#FFF0F7', borderRadius: 20, padding: '14px 0 12px'}}>
            <Deco style={{fontFamily: EMOJI, fontSize: 88, lineHeight: 1}}>{x.icon}</Deco>
            <Txt style={{...ink(34), marginTop: 8}}>{x.label}</Txt>
          </Mo>
        </React.Fragment>
      ))}
    </div>
    <Mo a={WHY_END} kind="rise" style={{visibility: after(t, WHY_END) ? 'visible' : 'hidden', marginTop: 14, display: 'flex', justifyContent: 'center'}}>
      <Txt style={{...ink(42, '#fff'), background: '#C8232C', borderRadius: 16, padding: '8px 22px'}}>➜ Follicle sumbat 🚫</Txt>
    </Mo>
  </Panel>
);
const DoseCard: React.FC<{t: number}> = ({t}) => {
  const col = (ok: boolean, a: number) => (
    <Mo a={a} kind={ok ? 'slideL' : 'slideR'} style={{visibility: after(t, a) ? 'visible' : 'hidden', width: 262, display: 'flex', flexDirection: 'column', alignItems: 'center', border: `5px solid ${ok ? '#2E9E5B' : '#C8232C'}`, borderRadius: 22, padding: '12px 0 14px', background: ok ? '#EEFAF2' : '#FFF0F0'}}>
      <Txt style={ink(40, ok ? '#2E9E5B' : '#C8232C')}>{ok ? '✅ Nipis' : '❌ Banyak'}</Txt>
      <Deco style={{fontFamily: EMOJI, fontSize: ok ? 88 : 64, lineHeight: 1.2, margin: '8px 0 4px'}}>{ok ? '💧' : '💧💧💧'}</Deco>
      <Txt style={{...ink(36), visibility: ok || after(t, DOSE_END) ? 'visible' : 'hidden'}}>{ok ? '1 lapisan je' : 'Sumbat 🚫'}</Txt>
    </Mo>
  );
  return (
    <Panel a={DOSE[0]} title="Berapa banyak? 💧">
      <div style={{display: 'flex', justifyContent: 'center', gap: 20}}>
        {col(true, DOSE[0] + 0.2)}
        {col(false, DOSE[0] + 0.5)}
      </div>
    </Panel>
  );
};

/* ============ top zone ============ */
const Card: React.FC<{a: number; w: number; h: number; src: string; red?: boolean; emoji?: string; t: number; kind: Kind}> = ({a, w, h, src, red, emoji, t, kind}) => (
  <Mo a={a} kind={kind} style={{position: 'absolute', top: 236, left: CX - w / 2, width: w, height: h}}>
    <Deco style={{width: w, height: h, position: 'relative'}}>
      <div style={{width: '100%', height: '100%', border: `6px solid ${red ? '#C8232C' : '#fff'}`, boxShadow: '0 6px 18px rgba(0,0,0,0.35)', overflow: 'hidden', background: '#fff', boxSizing: 'border-box'}}>
        <Img src={staticFile(`lash/assets/${src}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
      {emoji && after(t, a + 0.2) && (
        <Mo a={a + 0.2} kind="pop" style={{position: 'absolute', right: -30, bottom: -60}}>
          <div style={{fontFamily: EMOJI, fontSize: 120, lineHeight: 1}}>{emoji}</div>
        </Mo>
      )}
    </Deco>
  </Mo>
);
const TopZone: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const pi = PHOTOS.findIndex((x) => on(t, x.a, x.b));
  const p = PHOTOS[pi];
  const tip2 = TIPS.find((x) => !x.behind && on(t, x.a, x.b));
  return (
    <>
      {on(t, ...HOOK) && (
        <Col top={236} width={960}>
          <Mo a={0} kind="none"><Txt style={heavy(70)}>Lash oil buat mata</Txt></Mo>
          <Mo a={0} kind="pop" style={{marginTop: 8}}><Txt style={heavy(112, PINK)}>Ketumbit? 😱</Txt></Mo>
        </Col>
      )}
      {LABELS.filter((l) => on(t, l.at, 4.24)).map((l) => (
        <Col key={l.text} top={l.top} width={600}>
          <Mo a={l.at} kind="stamp"><Txt style={{...heavy(76, PINK), WebkitTextStroke: '8px #1a1a1a'}}>{l.text}</Txt></Mo>
        </Col>
      ))}
      {tip2 && (
        <Col top={236} width={960}>
          <Mo a={tip2.a} kind="pop"><Txt style={heavy(190, PINK)}>Tip {tip2.n}</Txt></Mo>
        </Col>
      )}
      {p && <Card key={p.src} a={p.a} w={p.w} h={p.h} src={p.src} red={p.red} emoji={p.emoji} t={t} kind={pi % 2 ? 'slideR' : 'slideL'} />}
      {on(t, ...WHY) && <WhyCard t={t} />}
      {on(t, ...DOSE) && <DoseCard t={t} />}
      {NAME.filter(([a, b]) => on(t, a, b)).map(([a]) => (
        <Col key={a} top={236} width={960}>
          <Mo a={a} kind="pop"><Txt style={heavy(120, PINK)}>Pestana</Txt></Mo>
          <Mo a={a + 0.17} kind="rise" style={{marginTop: 4, visibility: after(t, a + 0.17) ? 'visible' : 'hidden'}}>
            <Txt style={{...sub, fontSize: 56, fontWeight: 800}}>Jelly-Oil Lash & Brow Serum</Txt>
          </Mo>
          {a > 30 && (
            <Mo a={34.38} kind="rise" style={{marginTop: 10, visibility: after(t, 34.38) ? 'visible' : 'hidden'}}>
              <Txt style={{...sub, fontSize: 40, fontWeight: 700}}>{ACTIVES}</Txt>
            </Mo>
          )}
        </Col>
      ))}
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
        <Txt style={{...heavy(50), WebkitTextStroke: '10px #C2185B', textShadow: '0 3px 8px rgba(0,0,0,0.35)'}}>{b.title}</Txt>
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
    <Audio src={staticFile('lash/voice.wav')} />
    {POPS.map((f) => (
      <Sequence key={f} from={f} durationInFrames={20} layout="none">
        <Audio src={staticFile('audio/pop.wav')} volume={0.12} />
      </Sequence>
    ))}
  </>
);

export const LashEdit: React.FC<{qc?: boolean}> = ({qc = false}) => (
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
