/*
 * Yellow OTMS overlays — built in the SAME visual language as the approved edit (src/Overlays.tsx):
 * Pixelify hook title with rose drop-shadow, Playfair italic butter labels with twinkles, Fredoka 3D pills
 * with white borders, white-outlined stickers, +/✕ operators, floating hearts and sparkle sweeps on cuts.
 * Difference: everything is centred on the FULL canvas (X = 540) and sized to the measured TikTok safe zone.
 */
import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Check, Cross, Droplet, Heart, Plus, Sparkle} from '../Icons';
import {C, pixelFont, roundFont, serifFont} from '../theme';
import {Aloe, Bottle, Cup, HoneyPot} from './Icons';
import {CX, Deco, sec, Txt} from './theme';

/* ---------- animation helpers (same springs as the approved edit) ---------- */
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
const useFloat = (amp = 4, period = 80, phase = 0) => {
  const f = useCurrentFrame();
  return Math.sin((f + phase) / (period / (2 * Math.PI))) * amp;
};
/** frames since `s` (seconds, absolute) inside a Sequence that started at `start` */
const at = (s: number, start: number) => sec(s) - sec(start);

const headingShadow = '0 3px 0 rgba(91,70,54,0.75), 0 6px 22px rgba(40,25,30,0.5)';

/* ---------- top zone: centred on X=540, starts under TikTok's top bar ---------- */
const TOP_Y = 236;
const TopZone: React.FC<{children: React.ReactNode; width?: number}> = ({children, width = 900}) => {
  const ex = useExit();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: TOP_Y,
          left: CX - width / 2,
          width,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity: ex,
          transform: `scale(${0.92 + 0.08 * ex})`,
          transformOrigin: '50% 0%',
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- building blocks (approved style) ---------- */
const Pill: React.FC<{text: string; bg: string; delay: number; size: number; icon?: React.ReactNode; tilt?: number}> = ({text, bg, delay, size, icon, tilt = 0}) => {
  const p = usePop(delay);
  const fl = useFloat(4, 80, delay * 9);
  return (
    <div style={{transform: `translateY(${(1 - p) * 30 + fl}px) scale(${0.6 + 0.4 * p}) rotate(${tilt * p}deg)`, opacity: Math.min(1, p * 1.4)}}>
      <Txt
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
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
        }}
      >
        {icon && <Deco style={{display: 'flex'}}>{icon}</Deco>}
        {text}
      </Txt>
    </div>
  );
};

const Operator: React.FC<{kind: 'bad' | 'good'; delay: number; size?: number}> = ({kind, delay, size = 76}) => {
  const p = usePop(delay, {damping: 12, stiffness: 160, mass: 0.7});
  return (
    <Deco style={{transform: `scale(${p}) rotate(${(1 - p) * -120}deg)`, flexShrink: 0, display: 'flex'}}>
      {kind === 'bad' ? <Cross size={size} /> : <Plus size={size} />}
    </Deco>
  );
};

const Label: React.FC<{text: string; delay?: number; size?: number}> = ({text, delay = 0, size = 68}) => {
  const p = usePop(delay);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 14, opacity: p, transform: `translateY(${(1 - p) * 16}px)`}}>
      <Deco style={{display: 'flex'}}>
        <Sparkle size={34} delay={delay} />
      </Deco>
      <Txt style={{fontFamily: serifFont, fontStyle: 'italic', fontSize: size, lineHeight: 1.12, color: C.butter, textShadow: headingShadow, transform: 'rotate(-3deg)', whiteSpace: 'nowrap'}}>
        {text}
      </Txt>
      <Deco style={{display: 'flex'}}>
        <Sparkle size={34} delay={delay + 13} speed={1.3} />
      </Deco>
    </div>
  );
};

const Sticker: React.FC<{text: string; color: string; delay: number; size?: number; icon?: React.ReactNode; tilt?: number}> = ({text, color, delay, size = 48, icon, tilt = 0}) => {
  const p = usePop(delay, {damping: 14, stiffness: 170, mass: 0.7});
  return (
    <div style={{transform: `scale(${0.5 + 0.5 * p}) rotate(${tilt * p}deg)`, opacity: Math.min(1, p * 1.5)}}>
      <Txt
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 26px 11px',
          borderRadius: 26,
          background: color,
          border: '5px solid #fff',
          boxShadow: '0 10px 26px rgba(40,20,40,0.28)',
          fontFamily: roundFont,
          fontWeight: 500,
          fontSize: size,
          lineHeight: 1.1,
          color: C.plum,
          whiteSpace: 'nowrap',
        }}
      >
        {icon && <Deco style={{display: 'flex'}}>{icon}</Deco>}
        {text}
      </Txt>
    </div>
  );
};

/**
 * A row that stays centred on X=540 while its items arrive one by one.
 * `widths` are the measured item widths (px), `times` the frame each item appears.
 */
const CentredRow: React.FC<{widths: number[]; times: number[]; gap?: number; height: number; children: React.ReactNode[]}> = ({widths, times, gap = 10, height, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const total = widths.reduce((a, b) => a + b, 0) + gap * (widths.length - 1);
  // visible width = items whose time has come, eased by a spring each
  let shift = 0;
  for (let i = 1; i < widths.length; i++) {
    const p = spring({frame: f - times[i] + 2, fps, config: SOFT});
    shift += ((1 - p) * (widths[i] + gap)) / 2;
  }
  return (
    <div style={{position: 'relative', width: total, height, transform: `translateX(${shift}px)`}}>
      {children.map((c, i) => {
        const left = widths.slice(0, i).reduce((a, b) => a + b + gap, 0);
        return (
          <div key={i} style={{position: 'absolute', left, width: widths[i], top: 0, height, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/* Pixel headline (approved hook style): letters drop in with a soft bounce, white with rose shadow */
const PixelLine: React.FC<{text: string; delay: number; size: number; shadow?: string}> = ({text, delay, size, shadow = C.rose}) => {
  const f = useCurrentFrame();
  const n = text.length;
  return (
    <Txt style={{display: 'flex', justifyContent: 'center'}}>
      {text.split('').map((ch, i) => {
        // centre-out order keeps the word balanced on X=540 while it builds
        const order = Math.abs(i - (n - 1) / 2);
        const p = spring({frame: f - delay - order * 1.6, fps: 30, config: {damping: 13, stiffness: 160, mass: 0.6}});
        const bob = Math.sin((f + i * 6) / 14) * 3;
        return (
          <span
            key={i}
            style={{
              fontFamily: pixelFont,
              fontSize: size,
              lineHeight: 1,
              color: '#fff',
              display: 'inline-block',
              whiteSpace: 'pre',
              textShadow: `0 7px 0 ${shadow}, 0 12px 28px rgba(60,20,50,0.45)`,
              // rise from below (never above the top safe line)
              transform: `translateY(${(1 - p) * 40 + bob}px) scale(${0.5 + 0.5 * p})`,
              opacity: Math.min(1, p * 1.5),
            }}
          >
            {ch}
          </span>
        );
      })}
    </Txt>
  );
};

/* ======================================================================
 * Sections
 * ====================================================================== */

/* 0.1 – 3.45  hook */
const START_HOOK = 0.1;
const Hook: React.FC = () => {
  const sub = usePop(at(2.78, START_HOOK));
  return (
    <TopZone>
      <div style={{position: 'relative'}}>
        <PixelLine text="yellow OTMS" delay={2} size={116} />
        <div style={{height: 6}} />
        <PixelLine text="+ air biasa?" delay={at(1.66, START_HOOK)} size={116} />
        <Deco style={{position: 'absolute', left: -46, top: -6}}>
          <Sparkle size={54} delay={0} />
        </Deco>
        <Deco style={{position: 'absolute', right: -40, top: 150}}>
          <Sparkle size={38} delay={14} speed={1.3} />
        </Deco>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 14, opacity: sub, transform: `translateY(${(1 - sub) * 20}px) scale(${0.8 + 0.2 * sub})`}}>
        <Deco style={{display: 'flex'}}>
          <Heart size={42} />
        </Deco>
        <Txt style={{fontFamily: serifFont, fontStyle: 'italic', fontSize: 72, lineHeight: 1.1, color: C.butter, textShadow: headingShadow, transform: 'rotate(-3deg)', whiteSpace: 'nowrap'}}>
          boleh ke?
        </Txt>
        <Deco style={{display: 'flex'}}>
          <Heart size={42} color={C.lavender} />
        </Deco>
      </div>
    </TopZone>
  );
};

/* 3.55 – 8.0  combo no.1: yellow OTMS + air kosong -> boleh je! */
const START_MIX = 3.55;
const MixCombo: React.FC = () => {
  const t = (s: number) => at(s, START_MIX);
  return (
    <TopZone>
      <Label text="combo no.1" delay={2} size={68} />
      <div style={{height: 8}} />
      <CentredRow widths={[383, 76, 316]} times={[t(4.04), t(5.55), t(5.64)]} gap={8} height={104}>
        <Pill text="yellow OTMS" bg={C.butter} delay={t(4.04)} size={54} tilt={-2} />
        <Operator kind="good" delay={t(5.55)} />
        <Pill text="air kosong" bg={C.sky} delay={t(5.64)} size={54} tilt={2} />
      </CentredRow>
      <div style={{height: 14}} />
      <Sticker text="boleh je!" color={C.mint} delay={t(7.28)} size={52} icon={<Check size={50} />} tilt={-2.5} />
    </TopZone>
  );
};

/* 8.2 – 10.0  "selain air" — pixel title BEHIND the speaker's head (see BehindText) */

/* 10.0 – 13.45  combo no.2: aloe vera gel / greek yogurt / madu */
const START_ALT = 10.0;
const AltCombo: React.FC = () => {
  const t = (s: number) => at(s, START_ALT);
  return (
    <TopZone>
      <Label text="boleh juga" delay={0} size={68} />
      <div style={{height: 6}} />
      <Pill text="aloe vera gel" bg={C.mint} delay={t(10.06)} size={52} tilt={-2} icon={<Aloe size={46} />} />
      <div style={{height: 10}} />
      <CentredRow widths={[430, 254]} times={[t(11.16), t(12.48)]} gap={14} height={96}>
        <Pill text="greek yogurt" bg={C.sky} delay={t(11.16)} size={50} tilt={2} icon={<Cup size={46} />} />
        <Pill text="madu" bg={C.butterDeep} delay={t(12.48)} size={50} tilt={-2} icon={<HoneyPot size={46} />} />
      </CentredRow>
    </TopZone>
  );
};

/* 13.6 – 15.95  my fave: toner essence */
const START_FAVE = 13.6;
const Fave: React.FC = () => {
  const t = (s: number) => at(s, START_FAVE);
  return (
    <TopZone>
      <Label text="my fave" delay={t(13.88)} size={74} />
      <div style={{height: 10}} />
      <Pill text="toner essence" bg={C.pink} delay={t(14.78)} size={66} tilt={-2} icon={<Bottle size={58} />} />
    </TopZone>
  );
};

/* 16.2 – 20.75  produk yang ada: hydrating / brightening / soothing */
const START_TYPES = 16.2;
const Types: React.FC = () => {
  const t = (s: number) => at(s, START_TYPES);
  return (
    <TopZone>
      <Label text="produk yang ada" delay={t(16.4)} size={62} />
      <div style={{height: 10}} />
      <CentredRow widths={[355, 398]} times={[t(18.08), t(18.84)]} gap={14} height={96}>
        <Sticker text="hydrating" color={C.sky} delay={t(18.08)} size={50} icon={<Droplet size={36} />} tilt={-2} />
        <Sticker text="brightening" color={C.butter} delay={t(18.84)} size={50} icon={<Sparkle size={42} color="#fff" />} tilt={2} />
      </CentredRow>
      <div style={{height: 6}} />
      <Sticker text="soothing" color={C.mint} delay={t(19.6)} size={50} icon={<Heart size={38} color={C.okGreen} />} tilt={-2} />
    </TopZone>
  );
};

/* 20.85 – end  elak acid: a ✕ badge pops above the behind-head "elak acid!" title */
const START_ACID = 20.85;
const Acid: React.FC = () => {
  const p = usePop(at(21.72, START_ACID), {damping: 11, stiffness: 170, mass: 0.7});
  const wob = Math.sin(useCurrentFrame() / 6) * 4;
  return (
    <TopZone>
      <Deco style={{display: 'flex', transform: `scale(${p}) rotate(${(1 - p) * -120 + wob}deg)`}}>
        <Cross size={84} />
      </Deco>
    </TopZone>
  );
};

/* ---------- floating hearts for happy moments (approved edit) ---------- */
const FloatingHearts: React.FC = () => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const items = [
    {x: 120, d: 0, s: 38, c: C.rose},
    {x: 900, d: 8, s: 30, c: C.lavender},
    {x: 200, d: 16, s: 26, c: C.pink},
    {x: 820, d: 22, s: 36, c: C.rose},
  ];
  return (
    <Deco style={{position: 'absolute', inset: 0}}>
      {items.map((it, i) => {
        const lf = f - it.d;
        if (lf < 0) return null;
        const y = interpolate(lf, [0, durationInFrames], [1150, 720]);
        const o = interpolate(lf, [0, 10, durationInFrames - 30, durationInFrames - 10], [0, 0.9, 0.9, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <div key={i} style={{position: 'absolute', left: it.x + Math.sin(lf / 14 + i) * 16, top: y, opacity: o}}>
            <Heart size={it.s} color={it.c} />
          </div>
        );
      })}
    </Deco>
  );
};

/* ---------- sparkle sweep over the jump cuts (approved edit) ---------- */
const SparkleSweep: React.FC = () => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const p = f / durationInFrames;
  const glow = interpolate(f, [0, durationInFrames / 2, durationInFrames], [0, 0.2, 0], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
  const stars = Array.from({length: 8}).map((_, i) => ({y: 300 + ((i * 197) % 1000), s: 24 + ((i * 13) % 24), lag: (i % 4) * 0.07}));
  return (
    <Deco style={{position: 'absolute', inset: 0}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, rgba(255,248,225,1) 0%, rgba(255,230,240,0.6) 45%, rgba(255,255,255,0) 75%)', opacity: glow}} />
      {stars.map((st, i) => {
        const pp = Easing.inOut(Easing.sin)(Math.min(1, Math.max(0, (p - st.lag) / 0.72)));
        const x = interpolate(pp, [0, 1], [-80, 1160]);
        return (
          <div key={i} style={{position: 'absolute', left: x, top: st.y - pp * 100, opacity: Math.sin(pp * Math.PI)}}>
            <Sparkle size={st.s} delay={i * 7} color={i % 3 === 0 ? C.butter : C.cream} />
          </div>
        );
      })}
    </Deco>
  );
};

/* ======================================================================
 * Behind-the-head pixel titles (drawn between the footage and the speaker cut-out)
 * Shot 3 only: her head top sits at y≈480-500, so the bottom of each word tucks behind the hijab.
 * ====================================================================== */
const BehindTitle: React.FC<{text: string; shadow: string; top: number}> = ({text, shadow, top}) => {
  const ex = useExit(8);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top, left: CX - 450, width: 900, display: 'flex', justifyContent: 'center', opacity: ex, transform: `scale(${0.94 + 0.06 * ex})`}}>
        <PixelLine text={text} delay={1} size={150} shadow={shadow} />
      </div>
    </AbsoluteFill>
  );
};

const S: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => (
  <Sequence from={sec(from)} durationInFrames={sec(to) - sec(from)} layout="none">
    {children}
  </Sequence>
);

export const BehindText: React.FC = () => (
  <>
    <S from={8.22} to={10.0}>
      <BehindTitle text="selain air" shadow={C.rose} top={340} />
    </S>
    <S from={20.98} to={23.4}>
      <BehindTitle text="elak acid!" shadow={C.softRed} top={312} />
    </S>
  </>
);

/* ======================================================================
 * Front timeline
 * ====================================================================== */
export const SWEEP_CUTS = [3.4667, 8.0667];

export const FrontOverlays: React.FC = () => (
  <>
    <S from={START_HOOK} to={3.42}>
      <Hook />
    </S>
    <S from={START_MIX} to={8.0}>
      <MixCombo />
    </S>
    <S from={7.28} to={9.4}>
      <FloatingHearts />
    </S>
    <S from={START_ALT} to={13.45}>
      <AltCombo />
    </S>
    <S from={START_FAVE} to={15.95}>
      <Fave />
    </S>
    <S from={13.9} to={16.0}>
      <FloatingHearts />
    </S>
    <S from={START_TYPES} to={20.75}>
      <Types />
    </S>
    <S from={START_ACID} to={23.4}>
      <Acid />
    </S>
    {SWEEP_CUTS.map((s) => (
      <S key={s} from={s - 0.4} to={s + 0.45}>
        <SparkleSweep />
      </S>
    ))}
  </>
);

