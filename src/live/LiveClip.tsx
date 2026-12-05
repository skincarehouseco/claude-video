import React, {createContext, useContext, useMemo} from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Freeze,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {Check, Cross, Droplet, Heart, Moon, Plus, Shield, Sparkle, Sun, Warn} from '../Icons';
import {SparkleSweep} from '../Overlays';
import {C, captionFont, FPS, pixelFont, roundFont, SAFE, SAFE_CENTER_X, serifFont} from '../theme';
import {Card, Chunk, ClipData, ClipDesign, Note, NoteIcon} from './types';

/*
 * One live-Q&A short, in the same whimsy style as the benchmark edit (src/WhimsyEdit.tsx):
 * pixel hook title -> viewer question bubble -> answer cards with swapping notes -> outro,
 * butter-yellow word-synced captions, smooth zooms, dissolved jump cuts, ducked music + SFX.
 */

/* ---------------- per-clip timing context ---------------- */
type Ctx = {speed: number; sec: (s: number) => number; srcTime: (f: number) => number; total: number; topY: number; topScale: number};
const ClipCtx = createContext<Ctx>({speed: 1, sec: (s) => s * FPS, srcTime: (f) => f / FPS, total: 1, topY: 0, topScale: 1});
const useClip = () => useContext(ClipCtx);
export const clipFrames = (d: ClipData, design: ClipDesign) => Math.round((d.duration * FPS) / design.speed);

/* ---------------- helpers (same springs as the benchmark) ---------------- */
const SOFT = {damping: 16, stiffness: 140, mass: 0.8};
const usePop = (delay = 0, cfg = SOFT) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: cfg});
};
const useExit = (len = 10) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return interpolate(f, [durationInFrames - len, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
};
const useFloat = (amp = 5, period = 70, phase = 0) => {
  const f = useCurrentFrame();
  return Math.sin((f + phase) / (period / (2 * Math.PI))) * amp;
};
const ease = Easing.inOut(Easing.cubic);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const headingShadow = '0 3px 0 rgba(91,70,54,0.75), 0 6px 22px rgba(40,25,30,0.5)';
const TOP_ZONE_Y = SAFE.top + 6;
const ZONE_W = SAFE.right - SAFE.left;
const BANNER_BOTTOM = 400; // must match the banner "dst" box in scripts/live/clips.json (y + height)

const icon = (k: NoteIcon | undefined, size = 44) => {
  switch (k) {
    case 'heart':
      return <Heart size={size - 2} />;
    case 'sparkle':
      return <Sparkle size={size - 2} color="#fff" />;
    case 'warn':
      return <Warn size={size + 2} />;
    case 'moon':
      return <Moon size={size} />;
    case 'sun':
      return <Sun size={size} />;
    case 'shield':
      return <Shield size={size} />;
    case 'droplet':
      return <Droplet size={size * 0.75} />;
    case 'check':
      return <Check size={size} />;
    case 'cross':
      return <Cross size={size} />;
    default:
      return null;
  }
};

/* ---------------- top-zone building blocks ---------------- */
const TopZone: React.FC<{children: React.ReactNode}> = ({children}) => {
  const ex = useExit();
  const {topY, topScale} = useClip();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: topY,
          left: SAFE.left,
          width: ZONE_W,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity: ex,
          transform: `scale(${(0.9 + 0.1 * ex) * topScale}) translateY(${(1 - ex) * -24}px)`,
          transformOrigin: '50% 0%',
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

const Pill: React.FC<{text: string; bg: string; delay: number; size: number; ic?: React.ReactNode; tilt?: number}> = ({
  text,
  bg,
  delay,
  size,
  ic,
  tilt = 0,
}) => {
  const p = usePop(delay);
  const fl = useFloat(4, 80, delay * 9);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: `${size * 0.2}px ${size * 0.5}px ${size * 0.24}px`,
        borderRadius: 999,
        background: `linear-gradient(180deg, #ffffff 0%, ${bg} 55%)`,
        border: '6px solid #fff',
        boxShadow: `0 9px 0 ${bg}, 0 14px 30px rgba(40,20,40,0.28)`,
        fontFamily: roundFont,
        fontWeight: 600,
        fontSize: size,
        lineHeight: 1.05,
        letterSpacing: 0.5,
        color: C.plum,
        whiteSpace: 'nowrap',
        transform: `translateY(${(1 - p) * 36 + fl}px) scale(${0.6 + 0.4 * p}) rotate(${tilt * p}deg)`,
        opacity: Math.min(1, p * 1.4),
      }}
    >
      {ic}
      {text}
    </div>
  );
};

const Operator: React.FC<{kind: 'bad' | 'good'; delay: number; size?: number}> = ({kind, delay, size = 84}) => {
  const p = usePop(delay, {damping: 12, stiffness: 160, mass: 0.7});
  return (
    <div style={{transform: `scale(${p}) rotate(${(1 - p) * -120}deg)`, zIndex: 2, flexShrink: 0}}>
      {kind === 'bad' ? <Cross size={size} /> : <Plus size={size} />}
    </div>
  );
};

const Label: React.FC<{text: string; delay?: number}> = ({text, delay = 0}) => {
  const p = usePop(delay);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 14, opacity: p, transform: `translateY(${(1 - p) * -20}px)`}}>
      <Sparkle size={36} delay={delay} />
      <div
        style={{
          fontFamily: serifFont,
          fontStyle: 'italic',
          fontSize: 66,
          lineHeight: 1.1,
          color: C.butter,
          textShadow: headingShadow,
          transform: 'rotate(-3deg)',
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
      <Sparkle size={28} delay={delay + 13} speed={1.3} />
    </div>
  );
};

const NoteSlot: React.FC<{notes: Note[]; start: number}> = ({notes, start}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {sec, srcTime} = useClip();
  const t = srcTime(f) + start;
  let idx = -1;
  notes.forEach((n, i) => {
    if (t >= n.at) idx = i;
  });
  if (idx < 0) return <div style={{height: 104}} />;
  const n = notes[idx];
  const local = f - sec(n.at - start);
  const p = spring({frame: local, fps, config: {damping: 14, stiffness: 170, mass: 0.7}});
  const prev = idx > 0 ? notes[idx - 1] : null;
  const prevOut = interpolate(local, [0, 7], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const sticker = (nn: Note, scale: number, opacity: number, rot: number, key: string) => (
    <div
      key={key}
      style={{
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '10px 30px 13px',
        borderRadius: 26,
        background: nn.color,
        border: '5px solid #fff',
        boxShadow: '0 10px 26px rgba(40,20,40,0.28)',
        fontFamily: roundFont,
        fontWeight: 500,
        fontSize: nn.text.length > 22 ? 46 : 54,
        lineHeight: 1.1,
        color: C.plum,
        transform: `scale(${scale}) rotate(${rot}deg)`,
        opacity,
        whiteSpace: 'nowrap',
      }}
    >
      {icon(nn.icon)}
      {nn.text}
    </div>
  );
  const rot = idx % 2 ? 2.5 : -2.5;
  return (
    <div style={{height: 104, width: '100%', position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: 16}}>
      {prev && prevOut > 0 && sticker(prev, 0.85 + 0.15 * prevOut, prevOut, -rot, 'prev')}
      {sticker(n, 0.5 + 0.5 * p, Math.min(1, p * 1.5), rot * p, 'cur')}
    </div>
  );
};

const CardView: React.FC<{card: Card}> = ({card}) => {
  const {a, b, kind} = card;
  const chars = a[0].length + (b ? b[0].length : 0);
  const singleRow = kind === 'solo' || chars <= 12;
  const soloSize = a[0].length > 16 ? 60 : 74;
  return (
    <TopZone>
      <Label text={card.label} />
      {singleRow ? (
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 8}}>
          <Pill text={a[0]} bg={a[1]} delay={4} size={kind === 'solo' ? soloSize : 74} tilt={-2} ic={icon(card.icon, 52)} />
          {kind !== 'solo' && b && (
            <>
              <Operator kind={kind === 'bad' ? 'bad' : 'good'} delay={10} />
              <Pill text={b[0]} bg={b[1]} delay={14} size={74} tilt={2} />
            </>
          )}
        </div>
      ) : (
        <div style={{width: '100%', display: 'flex', flexDirection: 'column', marginTop: 8}}>
          <div style={{display: 'flex', justifyContent: 'flex-start', paddingLeft: 40}}>
            <Pill text={a[0]} bg={a[1]} delay={4} size={66} tilt={-2} />
          </div>
          <div style={{display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 10, paddingRight: 20, marginTop: 6}}>
            <Operator kind={kind === 'bad' ? 'bad' : 'good'} delay={10} size={80} />
            {b && <Pill text={b[0]} bg={b[1]} delay={14} size={66} tilt={2} />}
          </div>
        </div>
      )}
      <NoteSlot notes={card.notes} start={card.from} />
    </TopZone>
  );
};


/** "ibarat tangga": the parut (a little dot) climbs one step per brightening serum, then the sun knocks it back down */
const StairsCard: React.FC<{card: Card}> = ({card}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {sec, srcTime} = useClip();
  const t = srcTime(f) + card.from;
  const st = card.stairs!;
  const N = st.ups.length + 1; // steps
  const SW = 172;
  const SH = 46;
  const W = SW * N;
  const H = SH * N + 70;
  // level the parut is on (springy per step), back to 0 after the fall
  let level = 0;
  st.ups.forEach((u) => {
    level += spring({frame: f - sec(u - card.from), fps, config: {damping: 12, stiffness: 150, mass: 0.7}});
  });
  const fall = spring({frame: f - sec(st.fallAt - card.from), fps, config: {damping: 9, stiffness: 120, mass: 0.8}});
  const lv = level * (1 - fall);
  const shake = t > st.fallAt && t < st.fallAt + 0.6 ? Math.sin(f * 2.4) * 6 * (1 - (t - st.fallAt) / 0.6) : 0;
  const x = 75 + lv * SW + shake;
  const y = H - 70 - lv * SH - 34 - Math.abs(Math.sin(lv * Math.PI)) * 26;
  // parut colour: dark cocoa -> soft butter as it climbs
  const mix = (a: string, b: string, k: number) => {
    const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
    const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
    return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(',')})`;
  };
  const dot = mix('#6B4A3A', '#FFE7B0', Math.min(1, lv / (N - 1)));
  const sun = spring({frame: f - sec(st.sunAt - card.from), fps, config: {damping: 12, stiffness: 120, mass: 0.8}});
  const appear = usePop(2);
  const stepCol = [C.peach, C.butter, C.mint, C.sky, C.lavender, C.pink];
  return (
    <TopZone>
      <Label text={card.label} />
      <div style={{position: 'relative', width: W, height: H, marginTop: 6, opacity: appear, transform: `translateY(${(1 - appear) * 30}px)`}}>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          {Array.from({length: N}).map((_, i) => {
            const p = spring({frame: f - 4 - i * 4, fps, config: SOFT});
            const h = SH * (i + 1);
            return (
              <g key={i} transform={`translate(${i * SW} ${H - h}) scale(1 ${p})`} style={{transformOrigin: `0px ${h}px`}}>
                <rect x={4} y={0} width={SW - 8} height={h} rx={18} fill={stepCol[i % stepCol.length]} stroke="#fff" strokeWidth={6} />
                <rect x={18} y={10} width={SW - 60} height={9} rx={4.5} fill="#fff" opacity={0.6} />
              </g>
            );
          })}
          {/* the parut */}
          <g transform={`translate(${x} ${y})`}>
            <ellipse cx={0} cy={34} rx={30} ry={8} fill="rgba(60,30,40,0.25)" />
            <circle cx={0} cy={0} r={30} fill={dot} stroke="#fff" strokeWidth={6} />
            <circle cx={-10} cy={-4} r={4.5} fill={C.ink} />
            <circle cx={10} cy={-4} r={4.5} fill={C.ink} />
            {t > st.fallAt ? (
              <path d="M-9 14 Q0 6 9 14" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
            ) : (
              <path d="M-9 8 Q0 17 9 8" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
            )}
          </g>
        </svg>
        <div
          style={{
            position: 'absolute',
            left: -20,
            top: -6,
            fontFamily: roundFont,
            fontWeight: 600,
            fontSize: 34,
            color: C.plum,
            padding: '4px 16px 6px',
            borderRadius: 999,
            background: '#fff',
            opacity: appear,
          }}
        >
          parut
        </div>
        {sun > 0.01 && (
          <div style={{position: 'absolute', right: -10, top: -30, transform: `scale(${sun}) rotate(${(1 - sun) * -90}deg)`}}>
            <Sun size={110} />
          </div>
        )}
      </div>
      <NoteSlot notes={card.notes} start={card.from} />
    </TopZone>
  );
};

const HookTitle: React.FC<{lines: [string, string]; sub: string}> = ({lines, sub}) => {
  const f = useCurrentFrame();
  const subP = usePop(18);
  const longest = Math.max(lines[0].length, lines[1].length);
  const size = longest > 11 ? Math.max(84, Math.floor(1350 / longest)) : 128;
  const line = (word: string, offset: number) => (
    <div style={{display: 'flex', justifyContent: 'center'}}>
      {word.split('').map((ch, i) => {
        const p = spring({frame: f - 2 - (offset + i) * 1.2, fps: 30, config: {damping: 13, stiffness: 160, mass: 0.6}});
        const bob = Math.sin((f + (offset + i) * 6) / 14) * 3;
        return (
          <span
            key={i}
            style={{
              fontFamily: pixelFont,
              fontSize: size,
              lineHeight: 1.02,
              color: '#fff',
              display: 'inline-block',
              whiteSpace: 'pre',
              textShadow: `0 7px 0 ${C.rose}, 0 12px 28px rgba(60,20,50,0.45)`,
              transform: `translateY(${(1 - p) * -50 + bob}px) scale(${0.5 + 0.5 * p})`,
              opacity: Math.min(1, p * 1.5),
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
  return (
    <TopZone>
      <div style={{position: 'relative'}}>
        {line(lines[0], 0)}
        {line(lines[1], lines[0].length)}
        <Sparkle size={58} style={{position: 'absolute', left: -50, top: -10}} delay={0} />
        <Sparkle size={40} style={{position: 'absolute', right: -40, top: size * 1.1}} delay={14} speed={1.3} />
      </div>
      <div
        style={{
          fontFamily: serifFont,
          fontStyle: 'italic',
          fontSize: 62,
          color: C.butter,
          marginTop: 14,
          opacity: subP,
          transform: `translateY(${(1 - subP) * 20}px) rotate(-3deg)`,
          textShadow: headingShadow,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          whiteSpace: 'nowrap',
        }}
      >
        <Heart size={40} /> {sub} <Heart size={40} color={C.lavender} />
      </div>
    </TopZone>
  );
};

/** the viewer's question, styled like a pastel live comment */
const QuestionBubble: React.FC<{text: string; tag?: string}> = ({text, tag: tagText = 'soalan dari live'}) => {
  const p = usePop(0, {damping: 14, stiffness: 150, mass: 0.7});
  const tag = usePop(8);
  const fl = useFloat(4, 90);
  const size = text.length > 44 ? 50 : text.length > 30 ? 56 : 62;
  return (
    <TopZone>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          opacity: tag,
          transform: `translateY(${(1 - tag) * -16}px) rotate(-3deg)`,
          fontFamily: serifFont,
          fontStyle: 'italic',
          fontSize: 58,
          color: C.butter,
          textShadow: headingShadow,
        }}
      >
        <Sparkle size={34} /> {tagText} <Sparkle size={26} delay={11} speed={1.3} />
      </div>
      <div
        style={{
          position: 'relative',
          marginTop: 14,
          maxWidth: ZONE_W - 20,
          display: 'flex',
          alignItems: 'flex-start',
          gap: 22,
          padding: '22px 34px 26px 24px',
          borderRadius: 40,
          background: `linear-gradient(180deg, #ffffff 0%, ${C.cream} 100%)`,
          border: '6px solid #fff',
          boxShadow: `0 10px 0 ${C.pink}, 0 16px 34px rgba(40,20,40,0.3)`,
          transform: `translateY(${(1 - p) * 40 + fl}px) scale(${0.6 + 0.4 * p}) rotate(${-1.5 * p}deg)`,
          opacity: Math.min(1, p * 1.4),
        }}
      >
        <div
          style={{
            width: 78,
            height: 78,
            flexShrink: 0,
            borderRadius: 999,
            background: `linear-gradient(160deg, ${C.pink}, ${C.lavender})`,
            border: '4px solid #fff',
            boxShadow: '0 4px 10px rgba(40,20,40,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Heart size={38} color="#fff" />
        </div>
        <div
          style={{
            fontFamily: roundFont,
            fontWeight: 600,
            fontSize: size,
            lineHeight: 1.15,
            color: C.plum,
            paddingTop: 4,
          }}
        >
          {text}
        </div>
      </div>
    </TopZone>
  );
};

const Outro: React.FC<{line: string; pill: string}> = ({line, pill}) => {
  const f = useCurrentFrame();
  const l1 = usePop(2);
  const l2 = usePop(12);
  return (
    <TopZone>
      <div style={{position: 'relative', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div
          style={{
            fontFamily: serifFont,
            fontStyle: 'italic',
            fontSize: 64,
            color: C.butter,
            textShadow: headingShadow,
            opacity: l1,
            transform: `translateY(${(1 - l1) * 20}px) rotate(-2deg)`,
            whiteSpace: 'nowrap',
          }}
        >
          {line}
        </div>
        <div
          style={{
            marginTop: 22,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            padding: '16px 40px 20px',
            borderRadius: 999,
            background: `linear-gradient(180deg, #ffffff 0%, ${C.mint} 55%)`,
            border: '6px solid #fff',
            boxShadow: `0 9px 0 ${C.mint}, 0 14px 30px rgba(40,20,40,0.28)`,
            fontFamily: roundFont,
            fontWeight: 600,
            fontSize: pill.length > 18 ? 58 : 68,
            color: C.plum,
            transform: `scale(${0.5 + 0.5 * l2}) rotate(${-2 + Math.sin(f / 16) * 1.2}deg)`,
            opacity: Math.min(1, l2 * 1.5),
            whiteSpace: 'nowrap',
          }}
        >
          <Check size={64} /> {pill}
        </div>
        <Sparkle size={50} style={{position: 'absolute', left: 0, top: -6}} delay={5} />
        <Sparkle size={34} style={{position: 'absolute', right: 10, top: 100}} delay={20} speed={1.3} />
      </div>
    </TopZone>
  );
};

const FloatingHearts: React.FC = () => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const items = [
    {x: 110, d: 0, s: 38, c: C.rose},
    {x: 820, d: 8, s: 30, c: C.lavender},
    {x: 190, d: 16, s: 26, c: C.pink},
    {x: 760, d: 22, s: 38, c: C.rose},
  ];
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {items.map((it, i) => {
        const lf = f - it.d;
        if (lf < 0) return null;
        const y = interpolate(lf, [0, durationInFrames], [1150, 700]);
        const o = interpolate(lf, [0, 10, durationInFrames - 30, durationInFrames - 10], [0, 0.9, 0.9, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        return (
          <div key={i} style={{position: 'absolute', left: it.x + Math.sin(lf / 14 + i) * 16, top: y, opacity: o}}>
            <Heart size={it.s} color={it.c} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------------- camera: smooth zooms, dissolves over the jump cuts ---------------- */
const DISSOLVE_FRAMES = 6;
const ORIGIN = '50% 36%';
const makeZoom = (cuts: number[], duration: number, emphasis: [number, number, number][]) => {
  const edges = [0, ...cuts, duration];
  return (t: number) => {
    let i = 0;
    while (i < edges.length - 2 && t >= edges[i + 1]) i++;
    const u = clamp01((t - edges[i]) / Math.max(0.01, edges[i + 1] - edges[i]));
    const base = i % 2 === 0 ? 1 + 0.04 * ease(u) : 1.04 - 0.04 * ease(u);
    let emph = 1;
    for (const [s, e, z] of emphasis) {
      if (t > s - 0.01 && t < e + 0.8) {
        emph = 1 + (z - 1) * ease(clamp01((t - s) / 0.5)) * (1 - ease(clamp01((t - e) / 0.8)));
      }
    }
    const intro = 1 + 0.07 * (1 - ease(clamp01(t / 1.4)));
    return base * emph * intro;
  };
};

const Footage: React.FC<{src: string; scale: number}> = ({src, scale}) => {
  const {speed} = useClip();
  return (
    <AbsoluteFill style={{transform: `scale(${scale.toFixed(5)})`, transformOrigin: ORIGIN}}>
      <OffthreadVideo src={staticFile(src)} playbackRate={speed} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
  );
};

const Camera: React.FC<{data: ClipData; design: ClipDesign}> = ({data, design}) => {
  const frame = useCurrentFrame();
  const {sec, srcTime} = useClip();
  const zoom = useMemo(() => makeZoom(data.cuts, data.duration, design.emphasis), [data, design]);
  const src = `live/${data.id}.mp4`;
  const cut = data.cuts.map((c) => sec(c)).find((c) => frame >= c && frame < c + DISSOLVE_FRAMES);
  const k = cut === undefined ? 0 : frame - cut;
  const op = 1 - interpolate(k, [0, DISSOLVE_FRAMES], [0, 1], {easing: Easing.inOut(Easing.sin), extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#000'}}>
      <Footage src={src} scale={zoom(srcTime(frame))} />
      {cut !== undefined && (
        <AbsoluteFill style={{opacity: op}}>
          <Freeze frame={cut - 1}>
            <Footage src={src} scale={zoom(srcTime(cut - 1))} />
          </Freeze>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ---------------- captions (identical look to src/Captions.tsx) ---------------- */
const CAPTION_CENTER_Y = 1330;
const CAPTION_WIDTH = 820;
const LiveCaptions: React.FC<{chunks: Chunk[]}> = ({chunks}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {sec, srcTime} = useClip();
  const t = srcTime(frame);
  const chunk = chunks.find((c) => t >= c.start - 0.05 && t < c.end);
  if (!chunk) return null;
  const local = frame - sec(chunk.start - 0.05);
  const enter = spring({frame: local, fps, config: {damping: 14, stiffness: 180, mass: 0.6}});
  const exit = interpolate(sec(chunk.end - t), [0, 3], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: SAFE_CENTER_X - CAPTION_WIDTH / 2,
          width: CAPTION_WIDTH,
          top: CAPTION_CENTER_Y - 60,
          minHeight: 120,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          opacity: Math.min(enter, exit),
          transform: `translateY(${(1 - enter) * 18}px) scale(${0.94 + enter * 0.06})`,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            columnGap: 16,
            padding: '6px 30px 12px',
            borderRadius: 30,
            background: 'rgba(72,50,56,0.52)',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 6px 22px rgba(40,25,30,0.25), inset 0 0 0 2px rgba(255,240,166,0.18)',
          }}
        >
          {chunk.words.map((w, i) => {
            const active = t >= w.start - 0.04 && t < w.end + 0.06;
            const said = t >= w.start - 0.04;
            const wf = frame - sec(w.start - 0.04);
            const bump = active ? spring({frame: wf, fps, config: {damping: 10, stiffness: 260, mass: 0.4}}) : 0;
            return (
              <span
                key={i}
                style={{
                  fontFamily: captionFont,
                  fontWeight: 400,
                  fontSize: 70,
                  lineHeight: 1.15,
                  letterSpacing: 0.5,
                  color: active ? C.cream : C.butter,
                  opacity: said ? 1 : 0.82,
                  display: 'inline-block',
                  transform: `translateY(${-bump * 4}px) scale(${1 + bump * 0.06})`,
                  textShadow:
                    '0 2px 0 rgba(91,70,54,0.85), 0 -1px 0 rgba(91,70,54,0.5), 1px 0 0 rgba(91,70,54,0.5), -1px 0 0 rgba(91,70,54,0.5), 0 4px 14px rgba(40,25,30,0.55)',
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- audio ---------------- */
const AudioMix: React.FC<{data: ClipData; design: ClipDesign}> = ({data, design}) => {
  const {sec, speed, total} = useClip();
  const vol = useMemo(() => {
    const speaking = new Array(total).fill(0);
    data.captions.forEach((c) =>
      c.words.forEach((w) => {
        for (let f = sec(w.start - 0.15); f <= sec(w.end + 0.25); f++) if (f >= 0 && f < total) speaking[f] = 1;
      }),
    );
    const out = new Array(total).fill(0);
    const W = 12;
    for (let f = 0; f < total; f++) {
      let s = 0;
      let k = 0;
      for (let j = f - W; j <= f + W; j++) {
        if (j >= 0 && j < total) {
          s += speaking[j];
          k++;
        }
      }
      const sp = s / k;
      out[f] = 0.07 * sp + 0.15 * (1 - sp);
    }
    return out;
  }, [data, sec, total]);

  // section whooshes + card pops + notes, then the design's extra SFX
  const sfx: [number, string, number][] = [
    [0.1, 'sparkle', 0.22],
    [0.3, 'pop', 0.18],
    [design.hookEnd - 0.3, 'whoosh', 0.14],
    [design.hookEnd + 0.05, 'pop', 0.2],
    ...design.cards.flatMap((c) => [
      [c.from - 0.35, 'whoosh', 0.14] as [number, string, number],
      [c.from + 0.15, 'pop', 0.2] as [number, string, number],
      [c.from + 0.45, 'pop', 0.16] as [number, string, number],
      ...c.notes.map((n) => [n.at, n.icon === 'warn' ? 'oops' : 'pop', n.icon === 'warn' ? 0.18 : 0.14] as [number, string, number]),
    ]),
    [design.outro.at - 0.3, 'whoosh', 0.14],
    [design.outro.at, 'sparkle', 0.2],
    [design.outro.at + 0.4, 'ding', 0.17],
    ...design.sfx,
  ];
  return (
    <>
      <Audio src={staticFile(`live/${data.id}.wav`)} volume={1} playbackRate={speed} />
      <Audio
        src={staticFile('audio/music.wav')}
        volume={(f) =>
          vol[Math.min(f, vol.length - 1)] *
          interpolate(f, [total - 45, total], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
        }
      />
      {sfx.map(([at, name, v], i) => (
        <Sequence key={i} from={Math.max(0, sec(at))} durationInFrames={48} layout="none">
          <Audio src={staticFile(`audio/${name}.wav`)} volume={v} />
        </Sequence>
      ))}
    </>
  );
};

const Fades: React.FC = () => {
  const f = useCurrentFrame();
  const {total} = useClip();
  const o = interpolate(f, [0, 8, total - 12, total], [1, 0, 0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#FFF6EC', opacity: o * 0.9}} />;
};

/* ---------------- timeline ---------------- */
export const LiveClip: React.FC<{data: ClipData; design: ClipDesign}> = ({data, design}) => {
  const ctx = useMemo<Ctx>(() => {
    const speed = design.speed;
    return {
      speed,
      sec: (s: number) => Math.round((s * FPS) / speed),
      srcTime: (f: number) => (f / FPS) * speed,
      total: clipFrames(data, design),
      // clips that keep the live's FREE BOWL banner (baked into the cut, top of frame) push the graphics below it
      topY: design.banner ? BANNER_BOTTOM + 14 : TOP_ZONE_Y,
      topScale: design.banner ? 0.86 : 1,
    };
  }, [data, design]);
  const {sec} = ctx;
  const S: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => (
    <Sequence from={sec(from)} durationInFrames={Math.max(1, sec(to) - sec(from))} layout="none">
      {children}
    </Sequence>
  );
  const firstCard = design.cards.length ? design.cards[0].from : design.outro.at;
  const sweeps = [design.hookEnd, ...design.cards.map((c) => c.from), design.outro.at];
  return (
    <ClipCtx.Provider value={ctx}>
      <AbsoluteFill style={{backgroundColor: '#000'}}>
        <Camera data={data} design={design} />
        <S from={0.1} to={design.hookEnd}>
          <HookTitle lines={design.hook} sub={design.hookSub} />
        </S>
        {Math.min(design.questionEnd, firstCard - 0.05) - design.hookEnd > 0.4 && (
          <S from={design.hookEnd + 0.05} to={Math.min(design.questionEnd, firstCard - 0.05)}>
            <QuestionBubble text={design.question} tag={design.questionTag} />
          </S>
        )}
        {design.cards.map((c, i) => (
          <S key={i} from={c.from} to={c.to}>
            {c.kind === 'stairs' ? <StairsCard card={c} /> : <CardView card={c} />}
          </S>
        ))}
        {(design.hearts ?? []).map((h) => (
          <S key={h} from={h} to={h + 2.2}>
            <FloatingHearts />
          </S>
        ))}
        <S from={design.outro.at} to={data.duration + 1}>
          <Outro line={design.outro.line} pill={design.outro.pill} />
        </S>
        {sweeps.map((s) => (
          <S key={s} from={s - 0.4} to={s + 0.45}>
            <SparkleSweep />
          </S>
        ))}
        <LiveCaptions chunks={data.captions} />
        <Fades />
        <AudioMix data={data} design={design} />
      </AbsoluteFill>
    </ClipCtx.Provider>
  );
};
