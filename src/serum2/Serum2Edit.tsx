import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import captions from './captions.json';
import {EMOJI, FONT} from '../otms/fonts';
import {Deco, QCContext, Txt, useQC} from '../yellow/theme';

/*
 * Tatagaltier Celaney Fortifying Serum — "parut jerawat? 5 brightening ingredients, tak ada niacinamide", on the Skincarehouse benchmark system.
 * Facts only from tatagaltier.com (product page: key ingredients, benefits; one official skin image as an acne-mark example). "5 brightening
 * ingredients" is her claim; the card lists the brighteners the brand names. No niacinamide checked against the full INCI list.
 * Hook from frame 0; one background scene (bottle-safe BiRefNet cut-out) with behind-the-head counting; infographic cards;
 * one-word captions; camera punch-ins; voice + soft pops, no music. All text centred on X = 540 inside the TikTok safe zone.
 */

export const SERUM2_DURATION = 744; // 24.8 s, full original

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
const GOLD = '#FFC24A';

/* ============ timeline (Whisper large-v3 word onsets; shot cuts 2.3, 5.77, 6.83, 11.83, 21.13, 23.57) ============ */
type Move = {a: number; b: number; kind: 'punch' | 'push' | 'drift'; to?: number; origin?: string};
const MOVES: Move[] = [
  {a: 6.83, b: 9.12, kind: 'push', to: 1.08}, // "5 jenis brightening ingredients"
  {a: 9.12, b: 11.6, kind: 'drift', to: 1.05}, // counting scene
  {a: 11.96, b: 14.62, kind: 'punch', to: 1.12}, // "the best part, kalau tak sesuai niacinamide"
  {a: 15.7, b: 17.4, kind: 'punch', to: 1.15}, // "tak ada niacinamide"
  {a: 21.13, b: 23.18, kind: 'push', to: 1.08}, // "all in one serum"
  {a: 23.57, b: 24.8, kind: 'punch', to: 1.12}, // "tekan beg kuning sekarang"
];
const BEATS = [0, 1.02, 2.3, 3.46, 5.1, 5.77, 6.83, 11.83, 14.62, 15.7, 17.52, 19.04, 20.42, 21.13, 23.57, 24.8];
type Scene = {a: number; b: number; kind: 'gold'};
const FADE = 0.2;
const SCENES: Scene[] = [{a: 9.12, b: 11.6, kind: 'gold'}]; // "bukan satu, bukan dua, tapi lima"
type Part = {at: number; text: string};
type Block = {a: number; b: number; title: string; lines?: Part[][]};
const BLOCKS: Block[] = [
  {a: 2.82, b: 5.1, title: 'Untuk hilangkan:', lines: [[{at: 2.82, text: '✅ parut jerawat'}], [{at: 3.46, text: '✅ parut gelap'}], [{at: 4.12, text: '✅ hyperpigmentation'}]]},
  {a: 5.1, b: 5.77, title: 'Sesuai sangat! 💯'},
  {a: 12.68, b: 14.62, title: 'Tak sesuai', lines: [[{at: 13.94, text: 'niacinamide? 🤔'}]]},
  {a: 14.62, b: 15.7, title: 'Try this serum ✅'},
  {a: 21.13, b: 23.18, title: 'All in one serum 💛'},
  {a: 23.4, b: 24.8, title: 'Tekan beg kuning 🛒', lines: [[{at: 24.26, text: 'sekarang! 👇'}]]},
];
const HOOK: [number, number] = [0, 2.3];
// example of acne marks (official tatagaltier.com image, label cropped; no before/after per TikTok policy)
const BA: [number, number] = [2.3, 5.1];
// official product name
const NAME: [number, number][] = [[5.1, 6.83], [21.13, 23.4]];
// brighteners the brand names on its product page
const ACTIVES: [number, number] = [6.83, 9.12];
const ACTIVE_ROWS = [
  {at: 7.3, text: '3% Tranexamic Acid'},
  {at: 7.72, text: '2% Alpha Arbutin'},
  {at: 8.12, text: 'Copper Tripeptide'},
];
const NIA: [number, number] = [15.7, 17.4]; // "0% niacinamide" badge
const NIA_AT = 16.78;
const BENEFITS: [number, number] = [17.52, 21.13];
const BEN_ITEMS = [
  {at: 19.04, icon: '☀️', label: 'Mencerahkan'},
  {at: 19.74, icon: '🩹', label: 'Repairing'},
  {at: 20.42, icon: '🌿', label: 'Soothing'},
];

const POPS = Array.from(
  new Set(
    [0, 0.5, 9.6, 10.3, 11.08, BA[0], ...NAME.map((n) => n[0]), ACTIVES[0], ...ACTIVE_ROWS.map((r) => r.at), NIA_AT, BENEFITS[0], ...BEN_ITEMS.map((b) => b.at),
      ...BLOCKS.flatMap((b) => [b.a, ...(b.lines ?? []).flat().map((p) => p.at)])].map((s) => fr(s)),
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
    const b = BEATS[i + 1] ?? 24.8;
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
    <>
      <Cam>
        <OffthreadVideo src={staticFile('serum2/main.mp4')} muted style={{width: 1080, height: 1920}} />
      </Cam>
      {BROLL.map((r) => (
        <BrollShot key={r.a} r={r} />
      ))}
    </>
  );
};
// product b-roll inserts (her voice continues underneath); 0.2 s cross-fade in (also between adjacent shots) and out
type Roll = {a: number; b: number; src: number};
const BROLL: Roll[] = [
  {a: 5.1, b: 6.83, src: 2.6}, // taking the bottle out of the box — name card
  {a: 6.83, b: 9.12, src: 10.8}, // turning to the ingredients label — actives card
  {a: 17.52, b: 19.3, src: 14.9}, // dropper out — "mencerahkan"
  {a: 19.3, b: 21.13, src: 20.6}, // drop onto skin — "repairing, soothing"
  {a: 21.13, b: 23.4, src: 6.0}, // bottle hero — "all in one serum"
];
const BrollShot: React.FC<{r: Roll}> = ({r}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const touchesNext = BROLL.some((o) => Math.abs(o.a - r.b) < 0.01);
  const fi = clamp01((t - (r.a - FADE)) / FADE);
  const fo = touchesNext ? (t < r.b ? 1 : 0) : clamp01((r.b + FADE - t) / FADE);
  const op = Math.min(fi, fo);
  if (op <= 0) return null;
  const from = fr(r.a - FADE);
  const z = 1.02 + 0.04 * clamp01((t - r.a) / (r.b - r.a)); // slow, gentle push
  return (
    <Sequence from={from} layout="none">
      <AbsoluteFill style={{opacity: op, transform: `scale(${z})`}}>
        <OffthreadVideo src={staticFile('serum2/broll.mp4')} startFrom={fr(r.src - FADE)} muted style={{width: 1080, height: 1920}} />
      </AbsoluteFill>
    </Sequence>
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
      <Img src={staticFile(`serum2/cut/c_${String(frame).padStart(4, '0')}.webp`)} style={{width: 1080, height: 1920, opacity: op}} />
    </Cam>
  );
};

/* ============ background scene: warm gold glow with rising sparkles ============ */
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
const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  if (useQC()) return null;
  return (
    <>
      {SCENES.map((sc) => {
        const op = sceneOp(t, sc);
        if (op <= 0) return null;
        const f = frame - firstFrame(sc.a - FADE);
        return (
          <AbsoluteFill key={sc.a} style={{opacity: op, background: 'radial-gradient(circle at 50% 38%, #FFF6DD 0%, #FFD98A 45%, #E9A43A 100%)', overflow: 'hidden'}}>
            {Array.from({length: 26}).map((_, i) => {
              const y = ((rnd(i + 99) * 2100 - f * 3 * (0.6 + rnd(i + 7))) % 2100 + 2100) % 2100 - 100;
              return <div key={i} style={{position: 'absolute', left: rnd(i + 50) * 1080, top: y, fontFamily: EMOJI, fontSize: 30 + rnd(i) * 50, opacity: 0.55 + 0.45 * Math.abs(Math.sin((f + i * 9) / 12))}}>✨</div>;
            })}
          </AbsoluteFill>
        );
      })}
    </>
  );
};

/* ============ behind the matte: "bukan 1, bukan 2, tapi 5" ============ */
const BehindLayer: React.FC = () => {
  const t = useCurrentFrame() / 30;
  if (!on(t, 9.12, 10.72)) return null;
  const word = after(t, 10.72) ? 'Tapi 5! ✨' : after(t, 10.02) ? 'Bukan 2' : 'Bukan 1';
  const a = after(t, 10.72) ? 10.72 : after(t, 10.02) ? 10.02 : 9.12;
  return (
    <Col top={236} width={960}>
      <Mo key={word} a={a} kind="emerge"><Txt style={heavy(after(t, 10.72) ? 170 : 140, after(t, 10.72) ? '#fff' : 'rgba(255,255,255,0.92)')}>{word}</Txt></Mo>
    </Col>
  );
};

/* ============ infographic cards ============ */
const ink = (size: number, color = '#222', weight = 800): React.CSSProperties => ({fontFamily: `${FONT}, ${EMOJI}`, fontWeight: weight, fontSize: size, lineHeight: 1.1, color, whiteSpace: 'nowrap', textAlign: 'center'});
const Panel: React.FC<{a: number; title: string; children: React.ReactNode}> = ({a, title, children}) => (
  <Mo a={a} kind="pop" style={{position: 'absolute', top: 236, left: CX - 300, width: 600}}>
    <div style={{background: '#fff', borderRadius: 26, overflow: 'hidden', boxShadow: '0 10px 26px rgba(0,0,0,0.35)'}}>
      <div style={{background: '#D98E1F', padding: '12px 0 10px', display: 'flex', justifyContent: 'center'}}>
        <Txt style={ink(44, '#fff')}>{title}</Txt>
      </div>
      <div style={{padding: '18px 22px 20px'}}>{children}</div>
    </div>
  </Mo>
);
const ActivesCard: React.FC<{t: number}> = ({t}) => (
  <Panel a={ACTIVES[0]} title="5 brightening ✨">
    <Txt style={{...ink(30, '#8a6a2c', 700), marginBottom: 8}}>ingredients — antaranya:</Txt>
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
      {ACTIVE_ROWS.map((r, i) => (
        <Mo key={r.text} a={r.at} kind={i % 2 ? 'slideR' : 'slideL'} style={{visibility: after(t, r.at) ? 'visible' : 'hidden'}}>
          <Txt style={{...ink(40), background: '#FFF3D6', borderRadius: 14, padding: '6px 20px'}}>{r.text}</Txt>
        </Mo>
      ))}
    </div>
  </Panel>
);
const NiaBadge: React.FC<{t: number}> = ({t}) => (
  <Mo a={NIA[0]} kind="pop" style={{position: 'absolute', top: 236, left: CX - 240, width: 480, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
    <Txt style={{...ink(46, '#fff'), background: '#C8232C', borderRadius: 999, padding: '14px 34px', boxShadow: '0 8px 22px rgba(0,0,0,0.3)'}}>🚫 Niacinamide</Txt>
    {after(t, NIA_AT) && (
      <Mo a={NIA_AT} kind="stamp" style={{marginTop: 14}}>
        <Txt style={heavy(110, GOLD)}>0%</Txt>
      </Mo>
    )}
  </Mo>
);
const BenefitsCard: React.FC<{t: number}> = ({t}) => (
  <Panel a={BENEFITS[0]} title="All in one serum 💛">
    <Txt style={{...ink(30, '#8a6a2c', 700), marginBottom: 10}}>Serum untuk:</Txt>
    <div style={{display: 'flex', justifyContent: 'center', gap: 12}}>
      {BEN_ITEMS.map((x) => (
        <Mo key={x.label} a={x.at} kind="pop" style={{visibility: after(t, x.at) ? 'visible' : 'hidden', width: 180, display: 'flex', flexDirection: 'column', alignItems: 'center', background: '#FFF3D6', borderRadius: 20, padding: '14px 0 12px'}}>
          <Deco style={{fontFamily: EMOJI, fontSize: 80, lineHeight: 1}}>{x.icon}</Deco>
          <Txt style={{...ink(27), marginTop: 8}}>{x.label}</Txt>
        </Mo>
      ))}
    </div>
  </Panel>
);

/* ============ top zone ============ */
const TopZone: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <>
      {on(t, ...HOOK) && (
        <>
          <Col top={236} width={960}>
            <Mo a={0} kind="none"><Txt style={heavy(70)}>Mana lagi better?</Txt></Mo>
            <Mo a={0} kind="pop" style={{marginTop: 8}}><Txt style={heavy(84, GOLD)}>Parut jerawat? 🤔</Txt></Mo>
          </Col>
          {after(t, 0.5) && (
            <Col top={1180} width={300}>
              <Mo a={0.5} kind="stamp"><Txt style={{...heavy(110), WebkitTextStroke: '8px #1a1a1a'}}>VS</Txt></Mo>
            </Col>
          )}
        </>
      )}
      {on(t, ...BA) && (
        <Mo a={BA[0]} kind="slideL" style={{position: 'absolute', top: 236, left: CX - 170, width: 340, height: 340}}>
          <Deco style={{width: 340, height: 340, border: '6px solid #fff', borderRadius: 22, boxShadow: '0 6px 18px rgba(0,0,0,0.35)', overflow: 'hidden', boxSizing: 'border-box'}}>
            <Img src={staticFile('serum2/assets/scars.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </Deco>
        </Mo>
      )}
      {NAME.filter(([a, b]) => on(t, a, b)).map(([a]) => (
        <Col key={a} top={236} width={960}>
          <Mo a={a} kind="pop"><Txt style={{...heavy(96, GOLD), letterSpacing: '0.12em'}}>Tatagaltier</Txt></Mo>
          <Mo a={a + 0.17} kind="rise" style={{marginTop: 6, visibility: after(t, a + 0.17) ? 'visible' : 'hidden'}}>
            <Txt style={{...sub, fontSize: 52, fontWeight: 800}}>Celaney Fortifying Serum</Txt>
          </Mo>
        </Col>
      ))}
      {on(t, 10.72, 11.6) && (
        <Col top={262} width={960}>
          <Mo a={10.72} kind="stamp"><Txt style={heavy(136)}>Tapi 5! ✨</Txt></Mo>
        </Col>
      )}
      {on(t, ...ACTIVES) && <ActivesCard t={t} />}
      {on(t, ...NIA) && <NiaBadge t={t} />}
      {on(t, ...BENEFITS) && <BenefitsCard t={t} />}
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
        <Txt style={{...heavy(50), WebkitTextStroke: '10px #B8741A', textShadow: '0 3px 8px rgba(0,0,0,0.35)'}}>{b.title}</Txt>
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
    <Audio src={staticFile('serum2/voice.wav')} />
    {POPS.map((f) => (
      <Sequence key={f} from={f} durationInFrames={20} layout="none">
        <Audio src={staticFile('audio/pop.wav')} volume={0.12} />
      </Sequence>
    ))}
  </>
);

export const Serum2Edit: React.FC<{qc?: boolean}> = ({qc = false}) => (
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
