import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Aloe, CheckBadge, Drop, Honey, Jar, Leaf, Sun, Twinkle, Yogurt} from './Icons';
import {C, CX, Deco, display, round, sec, serif, Txt} from './theme';

/* ---------------- animation helpers ---------------- */
const SOFT = {damping: 15, stiffness: 150, mass: 0.7};
const SNAP = {damping: 12, stiffness: 220, mass: 0.55};
export const useSpringAt = (atFrame: number, cfg = SOFT) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - atFrame, fps, config: cfg});
};
/** 1 -> 0 over the last `len` frames before `endFrame` */
const useOut = (endFrame: number, len = 8) => {
  const f = useCurrentFrame();
  return interpolate(f, [endFrame - len, endFrame], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
};

/** Absolutely positioned block, horizontally centred on the full canvas (X = 540). */
const Centered: React.FC<{top: number; width: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
  top,
  width,
  children,
  style,
}) => (
  <div
    style={{
      position: 'absolute',
      top,
      left: CX - width / 2,
      width,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      ...style,
    }}
  >
    {children}
  </div>
);

type Seg = {text: string; color: string; stroke?: string};
/**
 * Oversized Anton statement. Letters rise in one by one (staggered), with a soft settle.
 * Letters rise from below, so when this sits behind the speaker they appear to come up from behind her head.
 */
const BigWord: React.FC<{
  segs: Seg[];
  size: number;
  at: number;
  out: number;
  shadow?: string;
  stagger?: number;
  tracking?: number;
}> = ({segs, size, at, out, shadow, stagger = 1.4, tracking = 1}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const o = useOut(out, 7);
  const total = segs.reduce((a, s) => a + s.text.length, 0);
  let k = 0;
  return (
    // overflow hidden: letters rise out of their own line box, so no letter ever leaves it (safe-zone)
    <Txt style={{display: 'flex', whiteSpace: 'pre', overflow: 'hidden', height: size, paddingLeft: 8, paddingRight: 8, opacity: o, transform: `translateY(${(1 - o) * -30}px)`}}>
      {segs.map((s, si) => (
        <span key={si} style={{display: 'inline-flex'}}>
          {s.text.split('').map((ch) => {
            const i = k++;
            // reveal from the centre outwards so the word stays balanced on X=540 while animating
            const order = Math.abs(i - (total - 1) / 2);
            const p = spring({frame: f - at - order * stagger, fps, config: {damping: 14, stiffness: 170, mass: 0.6}});
            return (
              <span
                key={i}
                style={{
                  fontFamily: display,
                  fontSize: size,
                  lineHeight: 1,
                  letterSpacing: tracking,
                  color: s.color,
                  display: 'inline-block',
                  WebkitTextStroke: s.stroke ? `${Math.round(size / 36)}px ${s.stroke}` : undefined,
                  paintOrder: 'stroke fill',
                  textShadow: shadow,
                  transform: `translateY(${(1 - p) * size * 0.55}px)`,
                  opacity: Math.min(1, p * 1.6),
                }}
              >
                {ch}
              </span>
            );
          })}
        </span>
      ))}
    </Txt>
  );
};

const Chip: React.FC<{text: string; size?: number; bg?: string; color?: string; at: number; tilt?: number; icon?: React.ReactNode}> = ({
  text,
  size = 36,
  bg = C.white,
  color = C.ink,
  at,
  tilt = 0,
  icon,
}) => {
  const p = useSpringAt(at, SNAP);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        transform: `translateY(${(1 - p) * 20}px) scale(${0.6 + 0.4 * p}) rotate(${tilt}deg)`,
        opacity: Math.min(1, p * 1.5),
      }}
    >
      {icon && <Deco>{icon}</Deco>}
      <Txt
        style={{
          fontFamily: round,
          fontWeight: 600,
          fontSize: size,
          lineHeight: 1.1,
          color,
          background: bg,
          padding: `${size * 0.22}px ${size * 0.55}px ${size * 0.26}px`,
          borderRadius: 999,
          border: `4px solid ${C.ink}`,
          boxShadow: `0 6px 0 ${C.ink}`,
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </Txt>
    </div>
  );
};

const POP_IN = (p: number, from = 0.4) => `scale(${from + (1 - from) * p})`;
const softGlow = '0 0 26px rgba(255,248,239,0.85), 0 0 8px rgba(255,248,239,0.9)';

/* ======================================================================
 * BEHIND-THE-HEAD typography (rendered between background and speaker)
 * ====================================================================== */
export const BehindText: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {/* HOOK: "YELLOW OTMS" — caps span y≈341-507, width 880 (<900, above the rail) */}
      {f < sec(3.47) && (
        <Centered top={330} width={900}>
          <BigWord
            at={2}
            out={sec(3.47)}
            size={170}
            segs={[
              {text: 'YELLOW ', color: C.ink},
              {text: 'OTMS', color: C.yellow, stroke: C.ink},
            ]}
            shadow="0 10px 30px rgba(42,35,38,0.18)"
          />
        </Centered>
      )}
      {/* "SELAIN AIR" — width 742, caps y≈342-506 */}
      {f >= sec(8.2) && f < sec(10.05) && (
        <Centered top={331} width={900}>
          <BigWord
            at={sec(8.24)}
            out={sec(10.05)}
            size={190}
            segs={[
              {text: 'SELAIN ', color: C.ink},
              {text: 'AIR', color: C.sky, stroke: C.ink},
            ]}
            shadow={softGlow}
          />
        </Centered>
      )}
      {/* "TONER ESSENCE" — width 845, caps y≈350-479 */}
      {f >= sec(14.7) && f < sec(15.95) && (
        <Centered top={340} width={900}>
          <BigWord
            at={sec(14.74)}
            out={sec(15.95)}
            size={150}
            stagger={1}
            segs={[
              {text: 'TONER ', color: C.ink},
              {text: 'ESSENCE', color: C.blush, stroke: C.ink},
            ]}
            shadow={softGlow}
          />
        </Centered>
      )}
      {/* "ACID" — width ≈420 (<600, so it may extend into the rail band), caps y≈304-519 */}
      {f >= sec(21.0) && (
        <Centered top={288} width={600}>
          <BigWord at={sec(21.0)} out={9999} size={250} stagger={2} tracking={4} segs={[{text: 'ACID', color: C.red, stroke: C.white}]} shadow="0 12px 30px rgba(42,35,38,0.3)" />
        </Centered>
      )}
    </>
  );
};

/* ======================================================================
 * FRONT graphics
 * ====================================================================== */

/* Hook sticker under the title: "+ AIR BIASA" (y≈470-538) */
const HookSticker: React.FC = () => {
  const o = useOut(sec(3.47), 6);
  return (
    <Centered top={466} width={600} style={{opacity: o}}>
      <Chip at={sec(1.66)} text="+ AIR BIASA" size={46} tilt={-3} bg={C.white} icon={<Drop size={64} />} />
    </Centered>
  );
};

/* Shot 2 infographic: [jar] + [water] = [paste OK]  — all above y=538 so it may use up to 900px */
const MixInfographic: React.FC = () => {
  const f = useCurrentFrame();
  const o = useOut(sec(8.04), 8);
  const jar = useSpringAt(sec(4.04), SNAP);
  const plus = useSpringAt(sec(5.4), SNAP);
  const drop = useSpringAt(sec(5.6), {damping: 9, stiffness: 120, mass: 0.6});
  const eq = useSpringAt(sec(7.05), SNAP);
  const ok = useSpringAt(sec(7.28), {damping: 10, stiffness: 200, mass: 0.6});
  const bob = (ph: number) => Math.sin((f + ph) / 14) * 4;
  // the row re-centres on X=540 as each part of the equation arrives (jar alone -> jar + water -> full row)
  const stepB = useSpringAt(sec(5.3), SOFT);
  const stepC = useSpringAt(sec(6.95), SOFT);
  const shift = 325 - 162.5 * stepB - 162.5 * stepC;
  const Item: React.FC<{x: number; children: React.ReactNode}> = ({x, children}) => (
    <div style={{position: 'absolute', left: x - 150, width: 300, top: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>{children}</div>
  );
  const op = (txt: string, x: number, p: number) => (
    <Txt
      style={{
        position: 'absolute',
        left: x - 40,
        width: 80,
        top: 30,
        textAlign: 'center',
        fontFamily: display,
        fontSize: 84,
        lineHeight: 1,
        color: C.ink,
        transform: `scale(${p}) rotate(${(1 - p) * -90}deg)`,
        opacity: p,
      }}
    >
      {txt}
    </Txt>
  );
  return (
    <div style={{position: 'absolute', left: 0, top: 250, width: 1080, height: 260, opacity: o, transform: `translate(${shift}px, ${(1 - o) * -20}px)`}}>
      <Item x={215}>
        <Deco style={{transform: `${POP_IN(jar)} translateY(${bob(0)}px)`, opacity: Math.min(1, jar * 1.5)}}>
          <Jar size={130} />
        </Deco>
        <Chip at={sec(4.12)} text="YELLOW OTMS" size={34} bg={C.yellow} />
      </Item>
      {op('+', 378, plus)}
      <Item x={540}>
        <Deco style={{transform: `translateY(${(1 - drop) * -160 + bob(20)}px)`, opacity: Math.min(1, drop * 2)}}>
          <Drop size={130} />
        </Deco>
        <Chip at={sec(5.94)} text="AIR KOSONG" size={34} bg={C.sky} />
      </Item>
      {op('=', 702, eq)}
      <Item x={865}>
        <Deco style={{transform: `scale(${0.3 + 0.7 * ok}) rotate(${(1 - ok) * 40}deg)`, opacity: Math.min(1, ok * 1.5)}}>
          <CheckBadge size={130} />
        </Deco>
        <Chip at={sec(7.32)} text="BOLEH!" size={40} bg={C.mint} tilt={-3} />
      </Item>
      {f >= sec(7.28) && (
        <Deco>
          <Twinkle size={46} color={C.yellow} style={{position: 'absolute', left: 940, top: -14}} />
          <Twinkle size={30} color={C.white} delay={12} style={{position: 'absolute', left: 790, top: 4}} />
        </Deco>
      )}
    </div>
  );
};

/* Shot 3: ingredient trio cards (above the rail: x 115-965, y 250-525) */
const Card: React.FC<{x: number; at: number; tilt: number; label: string[]; icon: React.ReactNode; tint: string}> = ({x, at, tilt, label, icon, tint}) => {
  const f = useCurrentFrame();
  const p = useSpringAt(at, {damping: 11, stiffness: 170, mass: 0.6});
  const fl = Math.sin((f + x) / 18) * 3;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - 125,
        top: 0,
        width: 250,
        transform: `translateY(${(1 - p) * 60 + fl}px) scale(${0.5 + 0.5 * p}) rotate(${tilt * p}deg)`,
        opacity: Math.min(1, p * 1.6),
      }}
    >
      <Txt
        style={{
          width: 250,
          height: 262,
          borderRadius: 32,
          background: `linear-gradient(180deg, ${C.white} 0%, ${C.white} 55%, ${tint} 100%)`,
          border: `5px solid ${C.ink}`,
          boxShadow: `0 8px 0 ${C.ink}, 0 16px 30px rgba(42,35,38,0.25)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingBottom: 14,
          boxSizing: 'border-box',
        }}
      >
        {label.map((l, i) => (
          <div key={i} style={{fontFamily: round, fontWeight: 600, fontSize: 38, lineHeight: 1.08, color: C.ink, whiteSpace: 'nowrap'}}>
            {l}
          </div>
        ))}
      </Txt>
      <Deco style={{position: 'absolute', top: label.length > 1 ? 10 : 30, left: 0, width: 250, display: 'flex', justifyContent: 'center'}}>{icon}</Deco>
    </div>
  );
};
const IngredientTrio: React.FC = () => {
  const o = useOut(sec(13.45), 8);
  // cards stay centred on X=540 as they arrive: 1 card -> 2 cards -> 3 cards
  const s2 = useSpringAt(sec(11.08), SOFT);
  const s3 = useSpringAt(sec(12.4), SOFT);
  const shift = 295 - 147.5 * s2 - 147.5 * s3;
  return (
    <div style={{position: 'absolute', left: 0, top: 250, width: 1080, opacity: o, transform: `translate(${shift}px, ${(1 - o) * -24}px)`}}>
      <Card x={245} at={sec(10.04)} tilt={-4} label={['Aloe Vera', 'Gel']} icon={<Aloe size={130} />} tint={C.mint} />
      <Card x={540} at={sec(11.14)} tilt={2} label={['Greek', 'Yogurt']} icon={<Yogurt size={130} />} tint={C.sky} />
      <Card x={835} at={sec(12.46)} tilt={4} label={['Madu']} icon={<Honey size={150} />} tint={C.butter} />
    </div>
  );
};

/* "my fave" serif accent over TONER ESSENCE */
const MyFave: React.FC = () => {
  const p = useSpringAt(sec(13.88), SOFT);
  const o = useOut(sec(15.95), 7);
  return (
    <Centered top={234} width={600} style={{opacity: o}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, transform: `translateY(${(1 - p) * 24}px) rotate(-4deg) scale(${0.7 + 0.3 * p})`, opacity: Math.min(1, p * 1.5)}}>
        <Deco>
          <Twinkle size={40} color={C.rose} />
        </Deco>
        <Txt style={{fontFamily: serif, fontStyle: 'italic', fontSize: 76, lineHeight: 1.1, color: C.rose, WebkitTextStroke: '10px #fff', paintOrder: 'stroke fill', textShadow: '0 6px 18px rgba(42,35,38,0.25)', whiteSpace: 'nowrap', padding: '0 6px'}}>my fave</Txt>
        <Deco>
          <Twinkle size={30} color={C.rose} delay={10} />
        </Deco>
      </div>
    </Centered>
  );
};

/* hydrating / brightening / soothing stack */
const Keyword: React.FC<{text: string; at: number; bg: string; icon: React.ReactNode}> = ({text, at, bg, icon}) => {
  const p = useSpringAt(at, SNAP);
  const bar = interpolate(p, [0, 1], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 14, height: 80, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 26}px)`}}>
      <Deco style={{transform: `scale(${p})`}}>{icon}</Deco>
      <div style={{position: 'relative'}}>
        <Txt
          style={{
            position: 'absolute',
            left: -12,
            right: -12,
            top: 10,
            bottom: 2,
            background: bg,
            borderRadius: 10,
            transformOrigin: 'center center',
            transform: `scaleX(${bar}) skewX(-6deg)`,
          }}
        >
          {' '}
        </Txt>
        <Txt style={{position: 'relative', fontFamily: display, fontSize: 72, lineHeight: 1, color: C.ink, letterSpacing: 1.5, whiteSpace: 'nowrap', padding: '4px 0'}}>{text}</Txt>
      </div>
      {/* balance the icon so the word stays optically centred on X=540 */}
      <div style={{width: 64}} />
    </div>
  );
};
const IngredientTypes: React.FC = () => {
  const o = useOut(sec(20.75), 8);
  return (
    <Centered top={240} width={600} style={{opacity: o, transform: `translateY(${(1 - o) * -20}px)`}}>
      <Chip at={sec(16.4)} text="PRODUK YANG ADA:" size={38} bg={C.white} />
      <div style={{height: 10}} />
      <Keyword text="HYDRATING" at={sec(18.06)} bg={C.sky} icon={<Drop size={64} />} />
      <Keyword text="BRIGHTENING" at={sec(18.82)} bg={C.yellow} icon={<Sun size={64} />} />
      <Keyword text="SOOTHING" at={sec(19.58)} bg={C.mint} icon={<Leaf size={64} />} />
    </Centered>
  );
};

/* ELAK! stamp + strike-through across ACID (front layer) */
const AvoidAcid: React.FC = () => {
  const f = useCurrentFrame();
  const stamp = useSpringAt(sec(21.0), {damping: 10, stiffness: 240, mass: 0.6});
  const strike = interpolate(f, [sec(21.72), sec(21.72) + 7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const shake = f >= sec(21.72) && f < sec(21.72) + 8 ? Math.sin(f * 2.2) * 2 * (1 - (f - sec(21.72)) / 8) : 0;
  return (
    <>
      <Centered top={250} width={600}>
        <Txt
          style={{
            fontFamily: display,
            fontSize: 76,
            lineHeight: 1,
            color: C.white,
            background: C.ink,
            padding: '8px 30px 12px',
            borderRadius: 16,
            transform: `scale(${0.4 + 0.6 * stamp}) rotate(${-5 + shake}deg)`,
            opacity: Math.min(1, stamp * 2),
            boxShadow: '0 10px 24px rgba(42,35,38,0.35)',
            whiteSpace: 'nowrap',
          }}
        >
          ELAK!
        </Txt>
      </Centered>
      {/* strike bar: x 270-810, through the middle of ACID */}
      <Txt
        style={{
          position: 'absolute',
          left: CX - 270,
          width: 540,
          top: 400,
          height: 26,
          borderRadius: 13,
          background: C.red,
          border: `4px solid ${C.white}`,
          transformOrigin: 'center center',
          transform: `rotate(-6deg) scaleX(${strike})`,
          boxShadow: '0 6px 16px rgba(42,35,38,0.3)',
        }}
      >
        {' '}
      </Txt>
      {f >= sec(22.74) && (
        <Deco>
          <Twinkle size={44} color={C.yellow} style={{position: 'absolute', left: 230, top: 250}} />
          <Twinkle size={32} color={C.white} delay={9} style={{position: 'absolute', left: 800, top: 300}} />
        </Deco>
      )}
    </>
  );
};

export const FrontOverlays: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {f < sec(3.47) && <HookSticker />}
      {f >= sec(4.0) && f < sec(8.07) && <MixInfographic />}
      {f >= sec(10.0) && f < sec(13.45) && <IngredientTrio />}
      {f >= sec(13.8) && f < sec(15.95) && <MyFave />}
      {f >= sec(16.35) && f < sec(20.75) && <IngredientTypes />}
      {f >= sec(20.95) && <AvoidAcid />}
    </>
  );
};
