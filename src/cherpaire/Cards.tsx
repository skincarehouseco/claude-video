import React from 'react';
import {Easing, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Arrow, Check, Cross, Drop, Moon} from './Icons';
import {BAND, C, f, sans, serif, shadow} from './theme';

const ease = Easing.bezier(0.22, 1, 0.36, 1);
const easeIn = Easing.bezier(0.55, 0, 0.75, 0.3);

/** Soft-spring entrance at `start`, eased exit ending at `end` (seconds). Returns 0..1 visibility + spring value. */
export const useInOut = (start: number, end: number, exitDur = 0.22) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sp = spring({frame: frame - f(start), fps, config: {damping: 15, stiffness: 140, mass: 0.8}});
  const out = interpolate(frame, [f(end - exitDur), f(end)], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeIn});
  const visible = frame >= f(start) && frame < f(end);
  return {sp, out, visible, frame};
};

/** Element that fades/slides in at time `at` (seconds). */
const Reveal: React.FC<{at: number; children: React.ReactNode; dy?: number; style?: React.CSSProperties}> = ({at, children, dy = 14, style}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [f(at), f(at) + 9], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * dy}px) scale(${0.94 + 0.06 * p})`, ...style}}>{children}</div>;
};

const BandBox: React.FC<{start: number; end: number; children: React.ReactNode; height?: number}> = ({start, end, children}) => {
  const {sp, out, visible} = useInOut(start, end);
  if (!visible) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: BAND.top,
        left: 0,
        width: 1020,
        height: BAND.bottom - BAND.top,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: Math.min(1, sp * 1.4) * out,
        transform: `translateY(${(1 - sp) * -18 + (1 - out) * -10}px) scale(${0.94 + 0.06 * sp})`,
      }}
    >
      {children}
    </div>
  );
};

const card: React.CSSProperties = {
  background: C.creamA,
  borderRadius: 34,
  boxShadow: shadow,
  color: C.cocoa,
  fontFamily: sans,
};

/* ---------------------------------------------------------------- 0.0–1.95 hook */
export const HookCard: React.FC = () => (
  <BandBox start={0.07} end={1.97}>
    <div style={{...card, padding: '22px 44px 26px', textAlign: 'center'}}>
      <Reveal at={0.07}>
        <div style={{fontFamily: serif, fontStyle: 'italic', fontWeight: 560, fontSize: 86, lineHeight: 1, letterSpacing: -1.5}}>
          Double <span style={{fontWeight: 700}}>cleanse</span>
        </div>
      </Reveal>
      <Reveal at={0.82} style={{marginTop: 12}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontWeight: 600, fontSize: 40, color: C.cocoaSoft}}>
          <Moon size={36} /> setiap malam ke?
        </div>
      </Reveal>
    </div>
  </BandBox>
);

/* ---------------------------------------------------------------- 2.8–4.05 "the answer is yes" */
export const YesCard: React.FC = () => {
  const frame = useCurrentFrame();
  const hl = interpolate(frame, [f(2.86), f(3.12)], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return (
    <BandBox start={2.76} end={4.06}>
      <div style={{...card, padding: '20px 46px 24px', display: 'flex', alignItems: 'center', gap: 26}}>
        <div style={{fontWeight: 600, fontSize: 38, color: C.cocoaSoft, lineHeight: 1.1}}>
          The answer
          <br />
          is
        </div>
        <div
          style={{
            fontFamily: serif,
            fontStyle: 'italic',
            fontWeight: 700,
            fontSize: 108,
            lineHeight: 1,
            letterSpacing: -2,
            padding: '0 10px',
            backgroundImage: `linear-gradient(${C.butter}, ${C.butter})`,
            backgroundRepeat: 'no-repeat',
            backgroundSize: `${hl}% 42%`,
            backgroundPosition: '0 82%',
          }}
        >
          YES.
        </div>
        <Reveal at={2.92}>
          <Check size={58} />
        </Reveal>
      </div>
    </BandBox>
  );
};

/* ---------------------------------------------------------------- 4.16–5.9 two-step diagram */
const Step: React.FC<{n: number; label: React.ReactNode; at: number; hot?: boolean}> = ({n, label, at, hot}) => (
  <Reveal at={at}>
    <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
      <div
        style={{
          width: 54,
          height: 54,
          borderRadius: 27,
          background: hot ? C.butter : C.blush,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: serif,
          fontStyle: 'italic',
          fontWeight: 700,
          fontSize: 34,
        }}
      >
        {n}
      </div>
      <div style={{fontWeight: 700, fontSize: 38, lineHeight: 1.08}}>{label}</div>
    </div>
  </Reveal>
);

export const StepsCard: React.FC = () => {
  const frame = useCurrentFrame();
  const arrow = interpolate(frame, [f(4.4), f(4.62)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return (
    <BandBox start={4.14} end={5.95}>
      <div style={{...card, padding: '18px 34px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
        <div style={{fontWeight: 800, fontSize: 24, letterSpacing: 4, color: C.rose}}>DOUBLE CLEANSE</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
          <Step n={1} at={4.16} hot label={<>Cleansing<br />balm / oil</>} />
          <Arrow progress={arrow} />
          <Step n={2} at={4.5} label={<>Cleanser</>} />
        </div>
        <Reveal at={4.9}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: C.cocoa,
              color: C.cream,
              borderRadius: 999,
              padding: '7px 20px 8px 14px',
              fontWeight: 700,
              fontSize: 28,
            }}
          >
            <Moon size={28} color={C.butter} /> setiap malam
          </div>
        </Reveal>
      </div>
    </BandBox>
  );
};

/* ---------------------------------------------------------------- 6.1–7.58 balm texture + balm/oil */
export const BalmCard: React.FC = () => {
  const {sp, out, visible, frame} = useInOut(6.1, 7.58);
  if (!visible) return null;
  const chip = (at: number) => interpolate(frame, [f(at), f(at) + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const oil = chip(7.04);
  return (
    <div style={{position: 'absolute', top: BAND.top, left: 74, height: BAND.bottom - BAND.top, display: 'flex', alignItems: 'center', gap: 22, opacity: out}}>
      {/* picture pop-up: real texture footage of the balm (B-roll 1) */}
      <div
        style={{
          width: 420,
          height: 254,
          borderRadius: 30,
          overflow: 'hidden',
          boxShadow: shadow,
          border: `5px solid ${C.cream}`,
          position: 'relative',
          transform: `scale(${0.86 + 0.14 * sp}) rotate(${(1 - sp) * -3}deg)`,
          opacity: Math.min(1, sp * 1.5),
          transformOrigin: '30% 60%',
        }}
      >
        <Sequence from={f(6.1)} layout="none">
          <OffthreadVideo
            src={staticFile('cherpaire/broll_texture.mp4')}
            startFrom={f(5.0)}
            muted
            style={{position: 'absolute', width: 420, height: 747, top: -290, left: 0}}
          />
        </Sequence>
        <div
          style={{
            position: 'absolute',
            left: 14,
            bottom: 12,
            background: 'rgba(255,255,255,0.93)',
            borderRadius: 14,
            padding: '6px 12px 7px',
            fontFamily: sans,
            color: C.cocoa,
          }}
        >
          <div style={{fontSize: 13, fontWeight: 700, letterSpacing: 4.5}}>TATAGALTIER</div>
          <div style={{fontSize: 21, fontWeight: 700, letterSpacing: -0.2}}>Cherpaire Cleansing Balm</div>
        </div>
      </div>
      {/* balm or oil */}
      <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
        <div
          style={{
            ...card,
            borderRadius: 999,
            padding: '12px 22px 12px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontWeight: 800,
            fontSize: 32,
            opacity: chip(6.2),
            transform: `translateX(${(1 - chip(6.2)) * 20}px)`,
          }}
        >
          <Check size={40} /> cleansing balm
        </div>
        <div
          style={{
            ...card,
            borderRadius: 999,
            padding: '12px 22px 12px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontWeight: 800,
            fontSize: 32,
            opacity: oil,
            transform: `translateX(${(1 - oil) * 20}px)`,
          }}
        >
          <Drop size={38} /> cleansing oil
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- 12.3–15.3 why it matters */
export const WhyCard: React.FC = () => {
  const frame = useCurrentFrame();
  const strike = (at: number) => interpolate(frame, [f(at) + 4, f(at) + 12], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const item = (at: number, label: string) => (
    <Reveal at={at}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, fontWeight: 800, fontSize: 38}}>
        <Cross size={44} />
        <span
          style={{
            backgroundImage: `linear-gradient(${C.rose}, ${C.rose})`,
            backgroundRepeat: 'no-repeat',
            backgroundSize: `${strike(at)}% 4px`,
            backgroundPosition: '0 56%',
          }}
        >
          {label}
        </span>
      </div>
    </Reveal>
  );
  return (
    <BandBox start={12.68} end={15.3}>
      <div style={{...card, padding: '18px 40px 22px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
        <div style={{fontFamily: serif, fontStyle: 'italic', fontWeight: 600, fontSize: 46, letterSpacing: -0.5}}>Kenapa penting?</div>
        <div style={{display: 'flex', gap: 34, minHeight: 50}}>
          {item(13.84, 'tiny bumps')}
          {item(14.64, 'jerawat')}
        </div>
      </div>
    </BandBox>
  );
};
