import React from 'react';
import {AbsoluteFill, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, DrawArrow, Droplet, Flash, HandText, inE, OilDrop, out, Sticker, useWindow} from './Kit';
import {FREEZE} from './Stage';
import {useHasMemes, useIsV3} from './variant';
import {MemeLayer} from './Memes';
import {StepsCard as V1StepsCard} from '../cherpaire/Cards';
import {C, condensed, dropShadow, emoji, f, hand, heavy, outlineShadow, sans, serif} from './theme';

/* =================================================================== 0–2 s  hook extras */
const Hook: React.FC = () => {
  const memes = useHasMemes();
  return (
  <>
    <HandText text={<>setiap malam ke? <span style={{fontFamily: emoji, fontSize: 52}}>🌙</span></>} start={0.82} end={1.98} x={712} y={672} size={62} rot={-6} />
    {!memes && <Sticker char="🤔" start={1.3} end={1.98} x={70} y={640} size={150} rot={-8} />}
  </>
  );
};

/* =================================================================== 2.06–2.8  suspense */
const Suspense: React.FC = () => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [f(2.45), f(2.79)], [0, 1], clamp);
  const typed = 'the answer is...';
  const n = Math.round(interpolate(frame, [f(2.48), f(2.7)], [0, typed.length], clamp));
  if (frame < f(2.45) || frame >= f(2.8)) return null;
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 45% 42%, transparent 38%, rgba(20,10,10,0.55) 100%)', opacity: v}} />
      <div style={{position: 'absolute', left: 80, top: 200, fontFamily: hand, fontWeight: 700, fontSize: 84, color: C.white, textShadow: dropShadow, transform: 'rotate(-5deg)'}}>
        {typed.slice(0, n)}
      </div>
    </>
  );
};

/* =================================================================== 2.8–4.1  YES extras */
const YesExtras: React.FC = () => (
  <>
    <Flash at={2.8} strength={0.9} dur={4} />
    <Sticker char="✨" start={2.88} end={4.05} x={60} y={180} size={120} rot={-12} wobble={10} />
    <Sticker char="✨" start={2.96} end={4.05} x={880} y={590} size={96} rot={10} wobble={10} />
    <Flash at={3.45} strength={0.7} dur={4} />
  </>
);

/* =================================================================== 4.16–4.9  step 1 / step 2 */
const Polaroid: React.FC = () => {
  const {frame, sp, ex, on} = useWindow(4.16, 4.93);
  if (!on) return null;
  const box = 300;
  const s = 0.49;
  return (
    <div
      style={{
        position: 'absolute',
        left: 700,
        top: 168,
        width: box + 28,
        padding: '14px 14px 52px',
        background: '#FFFDF8',
        boxShadow: '0 14px 34px rgba(0,0,0,0.35)',
        transform: `translateY(${(1 - sp) * -80}px) rotate(${7 - 3 * sp}deg) scale(${1 - ex * 0.3})`,
        opacity: Math.min(1, sp * 2) * (1 - ex),
      }}
    >
      {/* washi tape */}
      <div style={{position: 'absolute', top: -16, left: 104, width: 120, height: 34, background: 'rgba(255,182,209,0.85)', transform: 'rotate(-6deg)'}} />
      <div style={{width: box, height: box, overflow: 'hidden', position: 'relative', background: '#000'}}>
        <Sequence from={f(4.16)} layout="none">
          <OffthreadVideo
            src={staticFile('cherpaire/broll_demo.mp4')}
            startFrom={f(0.4)}
            muted
            style={{position: 'absolute', width: 1080 * s, height: 1920 * s, left: -88, top: -282}}
          />
        </Sequence>
      </div>
      <div style={{position: 'absolute', bottom: 8, left: 0, width: '100%', textAlign: 'center', fontFamily: hand, fontWeight: 700, fontSize: 40, color: C.cocoa}}>
        step 1: balm / oil
      </div>
    </div>
  );
};

const Steps: React.FC = () => (
  <>
    <Polaroid />
    <HandText text={<>step 2 → cleanser <span style={{fontFamily: emoji, fontSize: 48}}>🫧</span></>} start={4.5} end={4.93} x={56} y={240} size={74} rot={-5} />
  </>
);

/* =================================================================== 4.95–5.45  freeze-frame meme */
const FreezeMeme: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < f(FREEZE[0]) || frame >= f(FREEZE[1])) return null;
  return (
    <>
      <HandText text={<>walaupun penat... <span style={{fontFamily: emoji, fontSize: 64}}>🫠</span></>} start={4.98} end={5.45} x={70} y={190} size={78} color={C.cocoa} rot={-5} writeDur={0.18} />
      <HandText text={<>walaupun malas... <span style={{fontFamily: emoji, fontSize: 64}}>😴</span></>} start={5.14} end={5.45} x={330} y={300} size={78} color={C.cocoa} rot={-3} writeDur={0.18} />
      <div
        style={{
          position: 'absolute',
          left: 60,
          top: 1180,
          fontFamily: condensed,
          fontSize: 150,
          lineHeight: 1,
          color: C.raspberry,
          textShadow: `6px 6px 0 ${C.white}`,
          transform: `rotate(-6deg) scale(${interpolate(frame, [f(5.02), f(5.02) + 4], [1.8, 1], {...clamp, easing: out})})`,
          opacity: frame >= f(5.02) ? 1 : 0,
        }}
      >
        TETAP!
      </div>
      <Flash at={4.95} strength={1} dur={5} />
    </>
  );
};

/* =================================================================== 6.1–7.6  balm vs oil */
const OilBottle: React.FC = () => (
  <svg width={200} height={300} viewBox="0 0 200 300">
    <rect x="86" y="8" width="28" height="40" rx="6" fill="#2B1E1A" />
    <rect x="60" y="2" width="58" height="16" rx="6" fill="#2B1E1A" />
    <rect x="76" y="46" width="48" height="28" rx="6" fill="#E9E2D6" />
    <path d="M58 74 h84 a18 18 0 0 1 18 18 v170 a28 28 0 0 1 -28 28 h-64 a28 28 0 0 1 -28 -28 v-170 a18 18 0 0 1 18 -18z" fill="rgba(255,255,255,0.55)" stroke="#fff" strokeWidth="4" />
    <path d="M44 150 q56 -14 112 0 v112 a24 24 0 0 1 -24 24 h-64 a24 24 0 0 1 -24 -24z" fill="#F4B93E" opacity="0.92" />
    <rect x="62" y="176" width="76" height="62" rx="8" fill="#FFF8EC" />
    <text x="100" y="216" textAnchor="middle" fontFamily="V2Hand" fontWeight="700" fontSize="34" fill="#2B1E1A">oil</text>
    <path d="M62 100 v40" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity="0.8" />
  </svg>
);

const BalmOrOil: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const start = 6.14;
  const end = 7.6;
  if (frame < f(start) || frame >= f(end)) return null;
  const ex = interpolate(frame, [f(end) - 5, f(end)], [0, 1], {...clamp, easing: inE});
  // product cut-out flies in from the left
  const sp = spring({frame: frame - f(start), fps, config: {damping: 13, stiffness: 120, mass: 0.8}});
  const bob = Math.sin((frame - f(start)) / 7) * 7;
  // texture bubble
  const tb = spring({frame: frame - f(6.36), fps, config: {damping: 12, stiffness: 170, mass: 0.6}});
  // oil bottle
  const ob = spring({frame: frame - f(7.04), fps, config: {damping: 11, stiffness: 170, mass: 0.7}});
  const drip = ((frame - f(7.1)) % 24) / 24;
  const orIn = interpolate(frame, [f(6.66), f(6.66) + 6], [0, 1], {...clamp, easing: out});
  return (
    <AbsoluteFill style={{opacity: 1 - ex, transform: `translateY(${-ex * 60}px)`}}>
      {/* official product photo, background removed */}
      <div style={{position: 'absolute', left: 40 + (1 - sp) * -420, top: 186 + bob, transform: `rotate(${(1 - sp) * 25 - 6}deg)`}}>
        <Img src={staticFile('cherpaire/product_cutout.png')} style={{width: 300, filter: 'drop-shadow(0 18px 24px rgba(43,30,26,0.35))'}} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 46,
          top: 470,
          fontFamily: sans,
          fontWeight: 800,
          fontSize: 34,
          lineHeight: 1.05,
          color: C.white,
          textShadow: outlineShadow,
          opacity: interpolate(frame, [f(6.3), f(6.3) + 6], [0, 1], clamp),
        }}
      >
        <div style={{fontSize: 20, letterSpacing: 6, fontWeight: 700}}>TATAGALTIER</div>
        Cherpaire
        <br />
        Cleansing Balm
      </div>
      {/* texture bubble (real texture footage) */}
      <div
        style={{
          position: 'absolute',
          left: 360,
          top: 170,
          width: 210,
          height: 210,
          borderRadius: '50%',
          overflow: 'hidden',
          border: `7px solid ${C.white}`,
          boxShadow: '0 12px 28px rgba(0,0,0,0.35)',
          transform: `scale(${tb})`,
        }}
      >
        <Sequence from={f(6.36)} layout="none">
          <OffthreadVideo src={staticFile('cherpaire/broll_texture.mp4')} startFrom={f(5.0)} muted style={{position: 'absolute', width: 380, height: 676, left: -110, top: -250}} />
        </Sequence>
      </div>
      <HandText text="texture ✨" start={6.5} end={7.6} x={392} y={384} size={46} rot={-3} />
      {/* "or" */}
      <div
        style={{
          position: 'absolute',
          left: 590,
          top: 222,
          fontFamily: serif,
          fontStyle: 'italic',
          fontSize: 120,
          lineHeight: 1,
          color: C.blush,
          textShadow: dropShadow,
          opacity: orIn,
          transform: `scale(${0.6 + 0.4 * orIn})`,
        }}
      >
        or
      </div>
      {/* cleansing oil (simple illustration — no specific product) */}
      <div style={{position: 'absolute', left: 760, top: 150, transform: `scale(${ob * 1.12}) rotate(${(1 - ob) * 20 + 6}deg)`, transformOrigin: '50% 80%'}}>
        <OilBottle />
        {frame >= f(7.1) && (
          <div style={{position: 'absolute', left: 150, top: 240 + drip * 90, opacity: 1 - drip}}>
            <OilDrop size={30} />
          </div>
        )}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 742,
          top: 470,
          width: 230,
          textAlign: 'center',
          fontFamily: sans,
          fontWeight: 800,
          fontSize: 34,
          color: C.white,
          textShadow: outlineShadow,
          opacity: interpolate(frame, [f(7.1), f(7.1) + 6], [0, 1], clamp),
        }}
      >
        cleansing oil
      </div>
      {/* point at the real jar in her hand */}
      <HandText text="ni dia ✨" start={6.5} end={7.6} x={752} y={730} size={58} rot={-8} />
      <DrawArrow d="M 850 800 C 880 840, 870 880, 836 912" head={[836, 912, 125]} start={6.6} end={7.6} />
    </AbsoluteFill>
  );
};

/* =================================================================== 7.64–9.42  emulsify (demo footage) */
const DROPS = [
  {x: 70, delay: 0.0, size: 44},
  {x: 935, delay: 0.18, size: 36},
  {x: 165, delay: 0.42, size: 30},
  {x: 990, delay: 0.62, size: 42},
  {x: 110, delay: 0.95, size: 36},
  {x: 900, delay: 1.12, size: 30},
  {x: 60, delay: 1.2, size: 26},
];
const Emulsify: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < f(7.64) || frame >= f(9.42)) return null;
  const burst = interpolate(frame, [f(8.86), f(8.86) + 10], [0, 1], clamp);
  return (
    <>
      {DROPS.map((d, i) => {
        const t0 = 7.72 + d.delay;
        const p = interpolate(frame, [f(t0), f(t0 + 0.75)], [0, 1], clamp);
        if (p <= 0 || p >= 1) return null;
        return (
          <div key={i} style={{position: 'absolute', left: d.x, top: 160 + p * p * 900, opacity: 1 - Math.max(0, p - 0.75) * 4}}>
            <Droplet size={d.size} />
          </div>
        );
      })}
      {/* keyword burst on "emulsify" */}
      {burst > 0 && burst < 1 &&
        [0, 60, 120, 180, 240, 300].map((a) => (
          <div
            key={a}
            style={{
              position: 'absolute',
              left: 540 + Math.cos((a * Math.PI) / 180) * 380 * burst - 15,
              top: 330 + Math.sin((a * Math.PI) / 180) * 220 * burst,
              opacity: 1 - burst,
            }}
          >
            <Droplet size={30} />
          </div>
        ))}
      <HandText text={<>+ air <span style={{fontFamily: emoji, fontSize: 56}}>💧</span></>} start={7.8} end={8.45} x={80} y={1170} size={76} rot={-6} />
      <HandText text="jadi milky ✨" start={8.0} end={8.45} x={560} y={1250} size={76} rot={-4} />
      <DrawArrow d="M 690 1236 C 700 1120, 660 1000, 610 900" head={[610, 900, -115]} start={8.04} end={8.45} />
    </>
  );
};

/* =================================================================== 9.42–12.3  minyak & kekotoran out */
const SPECKS = Array.from({length: 16}, (_, i) => {
  const side = i % 2 === 0 ? -1 : 1;
  return {
    x: side < 0 ? 40 + ((i * 53) % 200) : 760 + ((i * 47) % 230),
    y: 560 + ((i * 97) % 520),
    r: 18 + ((i * 7) % 18),
    rot: (i * 41) % 360,
    ang: side < 0 ? Math.PI + ((i % 5) - 2) * 0.25 : ((i % 5) - 2) * 0.25,
  };
});

const Dirt: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < f(9.98) || frame >= f(12.0)) return null;
  const blast = interpolate(frame, [f(11.36), f(11.36) + 9], [0, 1], {...clamp, easing: inE});
  // MINYAK (on the rinse footage)
  const m = spring({frame: frame - f(9.98), fps, config: {damping: 12, stiffness: 160, mass: 0.7}});
  const k = spring({frame: frame - f(10.9), fps, config: {damping: 12, stiffness: 160, mass: 0.7}});
  return (
    <>
      {frame < f(10.85) && (
        <div style={{position: 'absolute', top: 250, left: 0, width: 1040, textAlign: 'center', transform: `scale(${m})`}}>
          <span style={{fontFamily: heavy, fontWeight: 900, fontSize: 168, color: C.honey, textShadow: outlineShadow, letterSpacing: -2}}>MINYAK</span>
          {[0, 1, 2].map((i) => {
            const p = ((frame - f(10.1) - i * 8) % 30) / 30;
            return frame > f(10.1) + i * 8 ? (
              <div key={i} style={{position: 'absolute', left: 330 + i * 190, top: 170 + p * 160, opacity: 1 - p}}>
                <OilDrop size={34} />
              </div>
            ) : null;
          })}
        </div>
      )}
      {frame >= f(10.88) && (
        <>
          <div
            style={{
              position: 'absolute',
              top: 196,
              left: 0,
              width: 1040,
              textAlign: 'center',
              fontFamily: condensed,
              fontSize: 210,
              lineHeight: 1,
              color: C.white,
              textShadow: outlineShadow,
              transform: `translateY(${-blast * 500}px) scale(${(0.7 + 0.3 * k) * (1 + blast * 0.4)}) rotate(${blast * -8}deg)`,
              opacity: Math.min(1, k * 2) * (1 - blast),
              filter: blast > 0 ? `blur(${blast * 10}px)` : undefined,
            }}
          >
            KEKOTORAN
          </div>
          {SPECKS.map((s, i) => {
            const appear = interpolate(frame, [f(10.9) + (i % 6), f(10.9) + (i % 6) + 5], [0, 1], clamp);
            const dist = blast * 900;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: s.x + Math.cos(s.ang) * dist,
                  top: s.y + Math.sin(s.ang) * dist * 0.4 + Math.sin((frame + i * 9) / 6) * 6,
                  width: s.r * 2,
                  height: s.r * 1.6,
                  borderRadius: '45% 55% 40% 60%',
                  background: i % 3 === 0 ? 'rgba(104,78,62,0.95)' : i % 3 === 1 ? 'rgba(70,64,60,0.9)' : 'rgba(244,185,62,0.95)',
                  border: '3px solid rgba(255,255,255,0.85)',
                  transform: `rotate(${s.rot}deg) scale(${appear})`,
                  boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
                  opacity: 1 - blast * 0.6,
                }}
              />
            );
          })}
          <HandText text="terkeluar!" start={11.38} end={12.0} x={620} y={300} size={86} rot={-6} color={C.butter} writeDur={0.2} />
        </>
      )}
    </>
  );
};

/* =================================================================== 13.84–15.3  tiny bumps & jerawat */
const TinyBumps: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < f(13.84) || frame >= f(14.62)) return null;
  const grow = interpolate(frame, [f(14.0), f(14.22)], [0, 1], {...clamp, easing: out});
  const lens = spring({frame: frame - f(13.96), fps, config: {damping: 14, stiffness: 150, mass: 0.7}});
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: 770,
          top: 790,
          fontFamily: heavy,
          fontWeight: 900,
          fontSize: 24 + grow * 54,
          lineHeight: 1,
          color: C.white,
          textShadow: outlineShadow,
          transform: 'rotate(-4deg)',
        }}
      >
        tiny
        <br />
        bumps
      </div>
      <div style={{position: 'absolute', left: 860 + (1 - lens) * 300, top: 640, fontFamily: emoji, fontSize: 150, lineHeight: 1, transform: `rotate(${-18 + (1 - lens) * 40}deg)`, filter: 'drop-shadow(0 10px 16px rgba(0,0,0,0.3))'}}>
        🔍
      </div>
    </>
  );
};

const Jerawat: React.FC = () => (
  <>
    <Sticker char="🙅‍♀️" start={14.74} end={15.4} x={36} y={860} size={170} rot={-6} wobble={5} />
    <HandText text="NOPE." start={14.95} end={15.4} x={34} y={736} size={78} color={C.butter} rot={-12} writeDur={0.16} />
  </>
);

/* =================================================================== */
export const FrontLayer: React.FC = () => {
  const v3 = useIsV3();
  return (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <Hook />
    <Suspense />
    <YesExtras />
    {useHasMemes() && <MemeLayer />}
    {v3 ? <V1StepsCard /> : (
      <>
        <Steps />
        <FreezeMeme />
      </>
    )}
    <BalmOrOil />
    <Emulsify />
    <Dirt />
    <TinyBumps />
    <Jerawat />
  </AbsoluteFill>
  );
};
