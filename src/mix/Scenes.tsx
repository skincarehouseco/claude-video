import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, useCurrentFrame} from 'remotion';
import {Abs, Card, Chip, display, Emoji, Explain, headline, MemePop, Tick, useIn, useOut, useSpring, Word} from './kit';
import {C, DISPLAY, meme, SAFE, SAFE_W, SANS, TEXT_SHADOW} from './theme';

/* All frame numbers are absolute composition frames (30 fps) taken from the word-level transcript.
   BEHIND = rendered between the footage/background and the masked talent (text sits behind her head).
   FRONT  = rendered over the talent. */

const inRange = (fr: number, a: number, b: number) => fr >= a && fr < b;

/* =============================== BEHIND THE TALENT =============================== */

// 0-27  "Korang tahu tak?"  (hook close-up; head top ~y384)
const HookTitle: React.FC = () => {
  const fr = useCurrentFrame();
  if (!inRange(fr, 0, 21)) return null;
  return (
    <Abs y={232}>
      <div style={{display: 'flex', gap: 24}}>
        <Word at={0} style={headline(94)}>Korang</Word>
        <Word at={7} style={headline(94)}>tahu</Word>
      </div>
      <Word at={11} style={{...display(250), marginTop: 2}}>tak?</Word>
    </Abs>
  );
};

// 33-85  "Semua ingredients boleh mix together?" (baked grey 'myth' shot)
const MythTitle: React.FC = () => {
  const fr = useCurrentFrame();
  const o = useOut(85, 3);
  const rowOut = useOut(58, 2);
  if (!inRange(fr, 21, 85)) return null;
  // she lifts her head in this shot (head top ~y370), so with the 220 px top margin the line swaps in place:
  // SEMUA INGREDIENTS BOLEH -> MIX? (same slot, behind her head, ~75% of the word stays visible)
  if (fr < 58) {
    return (
      <Abs y={236} style={{opacity: rowOut}}>
        <div style={{display: 'flex', gap: 14}}>
          <Word at={21} style={headline(50)}>Semua</Word>
          <Word at={35} style={headline(50)}>ingredients</Word>
          <Word at={46} style={headline(50)}>boleh</Word>
        </div>
      </Abs>
    );
  }
  return (
    <Abs y={228} style={{opacity: o}}>
      <Word at={58} style={display(210)}>mix?</Word>
    </Abs>
  );
};

// 133-218  "Some skincare ingredients should NEVER be mixed together."
const NeverTitle: React.FC = () => {
  const fr = useCurrentFrame();
  const o = useOut(218, 4);
  if (!inRange(fr, 133, 218)) return null;
  return (
    <Abs y={232} style={{opacity: o}}>
      <div style={{display: 'flex', gap: 16}}>
        <Word at={133} style={headline(50)}>Some</Word>
        <Word at={151} style={headline(50)}>ingredients</Word>
        <Word at={163} style={headline(50)}>should</Word>
      </div>
      <Word at={180} style={{...display(250, C.pink), marginTop: 2}}>never</Word>
    </Abs>
  );
};

// 332-395  "First, vitamin C and retinol."  -> number left, pair stacked right
const Sec01: React.FC = () => {
  const fr = useCurrentFrame();
  const o = useOut(395, 3);
  if (!inRange(fr, 332, 395)) return null;
  return (
    <AbsoluteFill style={{opacity: o}}>
      <div style={{position: 'absolute', left: 92, top: 236}}>
        <Word at={332} style={display(320)}>01</Word>
      </div>
      <div style={{position: 'absolute', left: 404, top: 270, display: 'flex', flexDirection: 'column', gap: 10}}>
        <Word at={345} style={headline(78)}>Vitamin C</Word>
        <Word at={376} style={headline(78, C.yellow)}>+ Retinol</Word>
      </div>
    </AbsoluteFill>
  );
};

// 480-608  background swap: PAGI (sunrise) -> MALAM (night)
export const DayNightBg: React.FC = () => {
  const fr = useCurrentFrame();
  if (!inRange(fr, 478, 608)) return null;
  const wipe = interpolate(fr, [478, 490], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const night = interpolate(fr, [540, 550], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const sunY = interpolate(fr, [478, 500, 540, 552], [520, 380, 380, 760], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const moonY = interpolate(fr, [540, 560], [700, 360], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const stars = [
    [130, 260], [260, 170], [960, 250], [880, 600], [180, 560], [560, 140], [990, 470], [70, 420], [700, 220], [380, 300],
  ];
  return (
    <AbsoluteFill style={{clipPath: `circle(${wipe * 130}% at 50% 30%)`}}>
      {/* morning */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#FFE7BF 0%,#FFD0AE 38%,#F9C9B8 62%,#F2D9CC 100%)'}}>
        <div style={{position: 'absolute', left: 820 - 150, top: sunY - 150, width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle,#FFF4C9 0%,#FFD98A 55%,rgba(255,200,120,0) 72%)'}} />
        <div style={{position: 'absolute', left: 60, top: 330, width: 260, height: 70, borderRadius: 999, background: 'rgba(255,255,255,0.55)', filter: 'blur(2px)'}} />
        <div style={{position: 'absolute', left: 700, top: 560, width: 220, height: 60, borderRadius: 999, background: 'rgba(255,255,255,0.45)', filter: 'blur(2px)'}} />
      </AbsoluteFill>
      {/* night */}
      <AbsoluteFill style={{opacity: night, background: 'linear-gradient(180deg,#1C2550 0%,#2E3466 45%,#4B4579 75%,#5E5283 100%)'}}>
        {stars.map(([x, y], i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: 10,
              height: 10,
              borderRadius: 5,
              background: '#FFF6D8',
              boxShadow: '0 0 12px 3px rgba(255,240,200,0.6)',
              opacity: 0.55 + 0.45 * Math.abs(Math.sin((fr + i * 11) / 14)),
            }}
          />
        ))}
        <div style={{position: 'absolute', left: 820 - 110, top: moonY - 110, width: 220, height: 220, borderRadius: '50%', background: '#FFF1C4', boxShadow: '0 0 60px 18px rgba(255,236,180,0.35)'}}>
          <div style={{position: 'absolute', left: 62, top: -22, width: 210, height: 210, borderRadius: '50%', background: '#2C3264'}} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const DayNightWord: React.FC = () => {
  const fr = useCurrentFrame();
  if (!inRange(fr, 489, 608)) return null;
  const isNight = fr >= 544;
  return (
    <Abs y={232} key={isNight ? 'n' : 'd'}>
      <Word at={isNight ? 544 : 489} style={display(280, isNight ? C.yellow : C.white)}>
        {isNight ? 'malam' : 'pagi'}
      </Word>
    </Abs>
  );
};

// 639-690  "So kalau vitamin C and niacinamide"  -> centred stack, small number chip
const Sec02: React.FC = () => {
  const fr = useCurrentFrame();
  if (!inRange(fr, 639, 690)) return null;
  return (
    <Abs y={232}>
      <Word at={639} style={{marginBottom: 12}}>
        <Chip bg={C.yellow} color={C.ink} size={34}>02</Chip>
      </Word>
      <Word at={647} style={headline(112)}>Vitamin C</Word>
      <Word at={673} style={{...headline(92, C.yellow), marginTop: 8}}>+ Niacinamide</Word>
    </Abs>
  );
};

// 690-723 (1.1 s) Leo cheers on "a very good combo": big, centred over her face
const LeoCard: React.FC = () => <MemePop src={meme('leo_cheers')} at={690} end={723} w={720} h={480} y={540} rot={-1.5} />;

// 833-872  "Retinol and BHA" -> warning variant, number right
const Sec03: React.FC = () => {
  const fr = useCurrentFrame();
  if (!inRange(fr, 833, 872)) return null;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 566, top: 236}}>
        <Word at={833} style={display(320, C.pink)}>03</Word>
      </div>
      <div style={{position: 'absolute', left: 96, top: 262, display: 'flex', flexDirection: 'column', gap: 8}}>
        <Word at={833} style={headline(96)}>Retinol</Word>
        <Word at={853} style={{...headline(96, C.pink), display: 'flex', alignItems: 'center', gap: 14}}>
          + BHA <Emoji name="warn" size={80} />
        </Word>
      </div>
    </AbsoluteFill>
  );
};

// 969-1014  "Retinol and niacinamide, yes."
const Sec04: React.FC = () => {
  const fr = useCurrentFrame();
  if (!inRange(fr, 969, 1014)) return null;
  return (
    <Abs y={232}>
      <Word at={969} style={{marginBottom: 10}}>
        <Chip bg={C.white} color={C.ink} size={34}>04</Chip>
      </Word>
      <Word at={969} style={headline(104)}>Retinol</Word>
      <Word at={981} style={{...headline(92, C.yellow), marginTop: 8}}>+ Niacinamide</Word>
    </Abs>
  );
};

// 1124-1222  "And last, hyaluronic acid. Yang ni you boleh mix with anything."
//   -> playful kinetic swap: HYALURONIC ACID  ->  HA + VIT C ✓ -> HA + RETINOL ✓ -> HA + BHA ✓ -> HA + ANYTHING ✓
const Sec05: React.FC = () => {
  const fr = useCurrentFrame();
  const o = useOut(1222, 4);
  if (!inRange(fr, 1124, 1222)) return null;
  const swaps: [number, string][] = [
    [1190, 'Vitamin C'],
    [1196, 'Retinol'],
    [1202, 'BHA'],
    [1208, 'anything'],
  ];
  const cur = [...swaps].reverse().find(([at]) => fr >= at);
  if (!cur) {
    return (
      <Abs y={232} style={{opacity: o}}>
        <Word at={1130} style={{marginBottom: 12}}>
          <Chip bg={C.pink} size={34} style={{transform: 'rotate(-3deg)'}}>05 · last!</Chip>
        </Word>
        <Word at={1142} style={headline(104)}>Hyaluronic</Word>
        <Word at={1158} style={{...display(170, C.yellow), display: 'flex', alignItems: 'center', gap: 16}}>
          acid <Emoji name="drop" size={120} />
        </Word>
      </Abs>
    );
  }
  const big = cur[1] === 'anything';
  return (
    <Abs y={232} style={{opacity: o}}>
      <div style={{...headline(96), display: 'flex', alignItems: 'center', gap: 14}}>
        HA <span style={{color: C.yellow}}>+</span>
      </div>
      <Word at={cur[0]} key={cur[1]} style={{...(big ? display(180, C.yellow) : headline(96, C.yellow)), display: 'flex', alignItems: 'center', gap: 16, marginTop: 6}}>
        {cur[1]} <Tick ok="yes" size={big ? 96 : 80} />
      </Word>
    </Abs>
  );
};

// 1604-1629 "Bye!"
const ByeWord: React.FC = () => {
  const fr = useCurrentFrame();
  if (!inRange(fr, 1604, 1629)) return null;
  return (
    <Abs y={232}>
      <Word at={1604} style={display(330, C.yellow)}>bye!</Word>
    </Abs>
  );
};

export const Behind: React.FC<{qc?: boolean}> = () => (
  <AbsoluteFill>
    <HookTitle />
    <MythTitle />
    <NeverTitle />
    <Sec01 />
    <DayNightWord />
    <Sec02 />
    <Sec03 />
    <Sec04 />
    <Sec05 />
    <ByeWord />
  </AbsoluteFill>
);

// frames where the masked talent must be composited on top
export const SUBJECT_RANGES: [number, number][] = [
  [0, 27],
  [21, 85],
  [133, 218],
  [332, 395],
  [478, 608],
  [639, 723],
  [833, 872],
  [969, 1014],
  [1124, 1222],
  [1604, 1629],
];

/* ================================ IN FRONT ================================ */

const Sticker: React.FC<{at: number; end: number; x: number; y: number; children: React.ReactNode; rot?: number}> = ({at, end, x, y, children, rot = 0}) => {
  const fr = useCurrentFrame();
  const p = useSpring(at, 12);
  const o = useOut(end, 4);
  if (fr < at || fr >= end) return null;
  return <div style={{position: 'absolute', left: x, top: y, opacity: Math.min(1, p * 2) * o, transform: `scale(${p}) rotate(${rot * p}deg)`}}>{children}</div>;
};

// stamp: lands big -> settles (used sparingly for punchlines)
const Stamp: React.FC<{at: number; end: number; x?: number; y: number; w?: number; rot: number; children: React.ReactNode}> = ({at, end, x = SAFE.left, y, w = SAFE_W, rot, children}) => {
  const fr = useCurrentFrame();
  // lands from 1.12x (was 1.5x) so even the first frames stay inside the strict safe zone
  const s = interpolate(fr, [at, at + 5], [1.12, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.4))});
  const o = useOut(end, 4) * interpolate(fr, [at, at + 2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (fr < at || fr >= end) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: 'center', opacity: o, transform: `scale(${s}) rotate(${rot}deg)`}}>{children}</div>
  );
};

// 425-445 freeze-frame snap-zoom overlay "HARSH"
const HarshFreeze: React.FC<{qc?: boolean}> = ({qc}) => {
  const fr = useCurrentFrame();
  if (!inRange(fr, 425, 446)) return null;
  return (
    <AbsoluteFill>
      {/* full-bleed vignette = background treatment, excluded from the bounds check */}
      {!qc && <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 40%, rgba(60,0,10,0.55) 100%)'}} />}
      <Stamp at={427} end={446} y={258} rot={-4}>
        <div style={{...display(180, C.pink), WebkitTextStroke: '10px #FFFCF6', paintOrder: 'stroke fill', display: 'flex', alignItems: 'center', gap: 10}}>
          harsh! <Emoji name="fire" size={140} />
        </div>
      </Stamp>
    </AbsoluteFill>
  );
};

// 612-639 baked face-warp gag
const SeparatelyStamp: React.FC = () => (
  <Stamp at={612} end={639} y={820} rot={-6}>
    <div style={{...display(146, C.yellow), WebkitTextStroke: '10px #2B1D21', paintOrder: 'stroke fill'}}>separately!</div>
  </Stamp>
);

// 489-608 pagi / malam chips (sequential, never overlapping)
const DayNightChips: React.FC = () => {
  const fr = useCurrentFrame();
  if (!inRange(fr, 498, 606)) return null;
  const night = fr >= 548;
  const at = night ? 548 : 498;
  return (
    <Sticker key={night ? 'n' : 'd'} at={at} end={night ? 606 : 545} x={124} y={1176}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 22,
          padding: '20px 36px',
          borderRadius: 30,
          width: 640, // + padding = 712 px: inside x 80..880 even with the spring overshoot
          background: night ? 'rgba(36,40,84,0.92)' : 'rgba(255,248,238,0.95)',
          boxShadow: '0 16px 40px rgba(20,10,30,0.3)',
          fontFamily: SANS,
        }}
      >
        <Emoji name={night ? 'moon' : 'sun'} size={86} />
        <div style={{display: 'flex', flexDirection: 'column'}}>
          <span style={{fontWeight: 700, fontSize: 30, letterSpacing: 3, textTransform: 'uppercase', color: night ? C.rose : C.inkSoft}}>
            {night ? 'waktu malam' : 'waktu pagi'}
          </span>
          <span style={{fontWeight: 900, fontSize: 60, color: night ? C.yellow : C.ink, textTransform: 'uppercase', lineHeight: 1}}>{night ? 'Retinol' : 'Vitamin C'}</span>
        </div>
      </div>
    </Sticker>
  );
};

// 727-830 benefits card (Vit C + Niacinamide)
const SpotIcon: React.FC<{fade: number; kind: 'spots' | 'scars'}> = ({fade, kind}) => {
  const dots = kind === 'spots' ? [[30, 34, 14], [58, 52, 10], [40, 66, 8]] : [[28, 40, 9], [52, 30, 7], [60, 58, 10], [36, 62, 6]];
  return (
    <div style={{width: 80, height: 80, borderRadius: 40, background: 'radial-gradient(circle at 40% 35%,#F7D2B8,#E9B593)', position: 'relative', flexShrink: 0}}>
      {dots.map(([x, y, r], i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: x - r,
            top: y - r,
            width: r * 2,
            height: r * 2,
            borderRadius: r,
            background: kind === 'spots' ? '#8A5A3C' : '#C9666B',
            opacity: 0.85 - 0.6 * fade,
            filter: `blur(${fade * 2}px)`,
          }}
        />
      ))}
    </div>
  );
};
const BenefitsCard: React.FC = () => {
  const fr = useCurrentFrame();
  const r1 = useIn(731, 6);
  const r2 = useIn(783, 6);
  const f1 = interpolate(fr, [740, 775], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
  const f2 = interpolate(fr, [792, 822], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
  const row = (p: number): React.CSSProperties => ({display: 'flex', alignItems: 'center', gap: 24, opacity: p, transform: `translateX(${(1 - p) * 30}px)`});
  return (
    <Card at={724} end={831} y={1072} h={244}>
      <div style={{padding: '18px 36px', display: 'flex', flexDirection: 'column', gap: 10}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
          <Chip bg={C.yellow} color={C.ink} size={26}>Vit C + Niacinamide</Chip>
          <Tick ok="yes" size={40} />
        </div>
        <div style={row(r1)}>
          <SpotIcon fade={f1} kind="spots" />
          <span style={{fontWeight: 800, fontSize: 44, lineHeight: 1.05}}>Brighten <span style={{color: C.pink}}>dark spots</span></span>
        </div>
      </div>
      <div style={{position: 'absolute', left: 36, top: 152, ...row(r2)}}>
        <SpotIcon fade={f2} kind="scars" />
        <span style={{fontWeight: 800, fontSize: 44, lineHeight: 1.05}}>Pudarkan <span style={{color: C.pink}}>parut jerawat</span></span>
      </div>
    </Card>
  );
};

// 872-911 monkey-puppet side-eye ("kena berjaga-jaga")
const MonkeyEye: React.FC = () => {
  const fr = useCurrentFrame();
  if (!inRange(fr, 872, 911)) return null;
  // panel 1 (looks away) -> hard cut to panel 2 (side-eye) on "berjaga-jaga"; only the first entrance pops
  const second = fr >= 887;
  return <MemePop key={second ? 'b' : 'a'} src={meme(second ? 'monkey_2' : 'monkey_1')} at={second ? 885 : 872} end={911} w={600} h={658} y={470} />;
};

// 911-968 over-exfoliate diagram
const ExfoliateCard: React.FC = () => {
  const fr = useCurrentFrame();
  const strip = interpolate(fr, [924, 950], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const arrows = useIn(916, 6);
  const layers = ['#F6D3BD', '#F1C2A6', '#E8AE90', '#DC9A7E'];
  return (
    <Card at={912} end={968} y={1072} h={244}>
      <div style={{position: 'absolute', left: 36, top: 22, width: 330, height: 200}}>
        {/* two "scrubbing" actives pushing on the top layer */}
        <div style={{position: 'absolute', left: 0, top: 0, display: 'flex', gap: 14, opacity: arrows, transform: `translateY(${(1 - arrows) * -14 + strip * 10}px)`}}>
          <Chip bg={C.ink} size={22}>Retinol ↓</Chip>
          <Chip bg={C.pink} size={22}>BHA ↓</Chip>
        </div>
        {layers.map((c, i) => {
          const top = i === 0;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 0,
                top: 70 + i * 32,
                width: 330,
                height: 28,
                borderRadius: 10,
                background: c,
                opacity: top ? 1 - strip * 0.85 : 1,
                transform: top ? `translateX(${strip * 60}px) rotate(${strip * 6}deg)` : undefined,
                boxShadow: top && strip > 0.3 ? `0 0 0 3px rgba(255,111,134,${strip * 0.6})` : undefined,
              }}
            />
          );
        })}
        {/* irritated surface after stripping */}
        <div style={{position: 'absolute', left: 0, top: 100, width: 330, height: 6, borderRadius: 3, background: C.pink, opacity: strip}} />
      </div>
      <div style={{position: 'absolute', left: 396, top: 40, width: 380, display: 'flex', flexDirection: 'column', gap: 8}}>
        <span style={{display: 'flex', alignItems: 'center', gap: 10, fontWeight: 900, fontSize: 46, color: C.pink, textTransform: 'uppercase', lineHeight: 1}}>
          <Emoji name="warn" size={52} /> Over-
        </span>
        <span style={{fontWeight: 900, fontSize: 46, color: C.pink, textTransform: 'uppercase', lineHeight: 1}}>exfoliate</span>
        <span style={{fontWeight: 600, fontSize: 32, color: C.inkSoft, marginTop: 6}}>terlalu banyak "kikis" lapisan kulit</span>
      </div>
    </Card>
  );
};

// 1003-1014 YES stamp
const YesStamp: React.FC = () => (
  <Stamp at={1003} end={1014} x={506} y={560} w={360} rot={7}>
    <div style={{...display(150, C.yellow), WebkitTextStroke: '8px #2B1D21', paintOrder: 'stroke fill', display: 'flex', alignItems: 'center', gap: 8}}>
      yes <Tick ok="yes" size={96} />
    </div>
  </Stamp>
);

// 1016-1122 skin-barrier diagram (niacinamide calms + protects)
const BarrierCard: React.FC = () => {
  const fr = useCurrentFrame();
  const calm = interpolate(fr, [1054, 1080], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
  const shield = useSpring(1090, 16);
  const r1 = useIn(1054, 6);
  const r2 = useIn(1090, 6);
  const bricks: [number, number][] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) bricks.push([c * 64 + (r % 2 ? 32 : 0), 96 + r * 34]);
  return (
    <Card at={1016} end={1122} y={1072} h={244}>
      <div style={{position: 'absolute', left: 30, top: 12, width: 360, height: 230}}>
        <Chip bg={C.yellow} color={C.ink} size={24}>Niacinamide</Chip>
        {/* irritation zig-zags above the barrier calm down */}
        {[40, 150, 260].map((x, i) => (
          <svg key={i} width="70" height="40" style={{position: 'absolute', left: x, top: 52, opacity: 1 - calm * 0.9}}>
            <polyline points="2,30 14,8 26,30 38,8 50,30 62,8" fill="none" stroke={C.pink} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" transform={`scale(1,${1 - calm * 0.75}) translate(0,${calm * 10})`} />
          </svg>
        ))}
        {bricks.map(([x, y], i) => (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: 58, height: 28, borderRadius: 7, background: i % 3 ? '#F0C4A8' : '#E9B496'}} />
        ))}
        {/* shield */}
        <div
          style={{
            position: 'absolute',
            left: -6,
            top: 86,
            width: 356,
            height: 120,
            borderRadius: 22,
            border: `6px solid ${C.green}`,
            background: 'rgba(59,170,107,0.12)',
            opacity: shield,
            transform: `scale(${0.85 + 0.15 * shield})`,
          }}
        />
      </div>
      <div style={{position: 'absolute', left: 420, top: 34, display: 'flex', flexDirection: 'column', gap: 22}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, opacity: r1, transform: `translateX(${(1 - r1) * 24}px)`}}>
          <Emoji name="relieved" size={60} />
          <span style={{fontWeight: 800, fontSize: 38, lineHeight: 1.05}}>
            Calmkan
            <br />
            <span style={{color: C.pink}}>irritation</span>
          </span>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, opacity: r2, transform: `translateX(${(1 - r2) * 24}px)`}}>
          <Emoji name="shield" size={60} />
          <span style={{fontWeight: 800, fontSize: 38, lineHeight: 1.05}}>
            Protect
            <br />
            <span style={{color: C.green}}>skin barrier</span>
          </span>
        </div>
      </div>
    </Card>
  );
};

// 1341-1376 (1.17 s) Sad Pablo, big + centred over her face, on "...sebenarnya tak berhasil"
const PabloCutaway: React.FC = () => (
  <MemePop
    src={meme('pablo')}
    at={1341}
    end={1376}
    w={720}
    h={350}
    y={540}
    label={
      <>
        skincare aku:&nbsp;<span style={{color: C.pink}}>"tak berhasil"</span>
      </>
    }
  />
);

// 1385-1420 (1.17 s) Roll Safe, big + centred, ("kita je yang kena tahu")
const RollSafe: React.FC = () => (
  <>
    <MemePop src={meme('roll_safe')} at={1385} end={1420} w={740} h={416} y={600} rot={1.5} pos="30% 35%" />
  </>
);

// 1420-1560 recap cheat-sheet (talent reframed higher so nothing covers her face)
const RecapCard: React.FC = () => {
  const fr = useCurrentFrame();
  const rows: [('yes' | 'no' | 'warn'), React.ReactNode][] = [
    ['yes', <>Vitamin C <b style={{color: C.pink}}>+</b> Niacinamide</>],
    ['yes', <>Retinol <b style={{color: C.pink}}>+</b> Niacinamide</>],
    ['yes', <>Hyaluronic acid <b style={{color: C.pink}}>+</b> semua</>],
    ['warn', <>Retinol <b style={{color: C.pink}}>+</b> BHA <span style={{color: C.inkSoft, fontWeight: 600}}>(berjaga-jaga)</span></>],
    ['no', <>Vit C <span style={{color: C.inkSoft, fontWeight: 600}}>pagi</span> · Retinol <span style={{color: C.inkSoft, fontWeight: 600}}>malam</span></>],
  ];
  return (
    <Card at={1422} end={1560} y={982} h={334}>
      <div style={{padding: '16px 36px'}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8}}>
          <span style={{fontWeight: 900, fontSize: 42, letterSpacing: -0.5, textTransform: 'uppercase'}}>
            Boleh <span style={{color: C.pink}}>campur?</span>
          </span>
          <Chip bg={C.ink} size={22}>cheat sheet</Chip>
        </div>
        {rows.map(([ok, label], i) => {
          const p = useIn(1428 + i * 5, 5);
          const icon = i === 4 ? null : <Tick ok={ok} size={38} />;
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, height: 48, borderTop: i ? '2px solid rgba(43,29,33,0.08)' : undefined, opacity: p, transform: `translateX(${(1 - p) * 26}px)`}}>
              {icon ?? (
                <span style={{display: 'flex', gap: 2}}>
                  <Emoji name="sun" size={30} />
                  <Emoji name="moon" size={30} />
                </span>
              )}
              <span style={{fontWeight: 800, fontSize: 34}}>{label}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

// 1562-1604 follow CTA (generic button, no platform branding)
const FollowCTA: React.FC = () => {
  const fr = useCurrentFrame();
  const p = useSpring(1562, 15);
  const o = useOut(1604, 5);
  if (!inRange(fr, 1562, 1604)) return null;
  const pressed = fr >= 1577;
  const press = interpolate(fr, [1577, 1579, 1583], [1, 0.9, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const cursor = interpolate(fr, [1566, 1577], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  return (
    <Abs y={1112} style={{opacity: Math.min(1, p * 1.5) * o, transform: `translateY(${(1 - p) * 24}px)`}}>
      <div
        style={{
          transform: `scale(${press})`,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '20px 54px',
          borderRadius: 999,
          background: pressed ? C.white : C.pink,
          color: pressed ? C.ink : C.white,
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: 58,
          letterSpacing: 1,
          boxShadow: '0 14px 36px rgba(30,10,20,0.35)',
          textTransform: 'uppercase',
        }}
      >
        {pressed ? <Tick ok="yes" size={56} /> : <span style={{fontSize: 64, lineHeight: 0.8}}>+</span>}
        {pressed ? 'Followed' : 'Follow'}
      </div>
      <div style={{marginTop: 18, fontFamily: SANS, fontWeight: 650, fontSize: 40, color: C.white, textShadow: TEXT_SHADOW, display: 'flex', alignItems: 'center', gap: 12}}>
        skincare tips & vouchers <Emoji name="gift" size={46} />
      </div>
      {/* tapping finger */}
      <div style={{position: 'absolute', left: 500 + (1 - cursor) * 120, top: 60 + (1 - cursor) * 110, opacity: cursor > 0 && fr < 1590 ? 1 : 0}}>
        <span style={{fontSize: 0}}>
          <Emoji name="point" size={96} />
        </span>
      </div>
    </Abs>
  );
};

export const Front: React.FC<{qc?: boolean}> = ({qc}) => {
  const fr = useCurrentFrame();
  return (
    <AbsoluteFill>
      {/* 58: thinking emoji on the myth question */}
      <Sticker at={60} end={85} x={716} y={560}>
        <Emoji name="think" size={130} />
      </Sticker>
      {/* 88: wave on "Hello everyone" */}
      <Sticker at={88} end={120} x={90} y={1000} rot={-10}>
        <Emoji name="wave" size={120} />
      </Sticker>
      {/* 180: no-no gesture emoji next to NEVER */}
      <Sticker at={182} end={218} x={736} y={500}>
        <Emoji name="nope" size={120} />
      </Sticker>
      {/* 281-332: baked red error -> explain the warning (reference: red cross + explanatory line) */}
      <Explain at={286} end={332} icon="cross" lines={['layer salah = good ingredients', 'pun boleh jadi masalah']} />
      {/* 398-458 harsh */}
      {!inRange(fr, 425, 446) && <Explain at={400} end={458} icon="fire" lines={['Vit C + Retinol serentak', 'boleh jadi terlalu harsh']} />}
      <HarshFreeze qc={qc} />
      {/* 458-489 to solve */}
      <Sticker at={462} end={496} x={330} y={1200}>
        <Chip bg={C.white} color={C.ink} size={40} style={{display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 10px 30px rgba(20,10,20,0.3)'}}>
          <Emoji name="bulb" size={48} /> to solve:
        </Chip>
      </Sticker>
      <DayNightChips />
      <SeparatelyStamp />
      {/* 690-723 good combo */}
      <Explain at={693} end={723} icon="check" lines={['Vit C + Niacinamide', '= very good combo!']} y={1190} />
      <LeoCard />
      <BenefitsCard />
      <MonkeyEye />
      <Explain at={875} end={911} icon="eyes" lines={['Retinol + BHA?', 'kena berjaga-jaga']} y={1190} />
      <ExfoliateCard />
      <YesStamp />
      <BarrierCard />
      {/* 1222-1292 redness: clean talking head + one explanatory line */}
      <Explain at={1228} end={1290} icon="drop" lines={['Hyaluronic acid bantu balance', 'redness & irritation']} />
      <PabloCutaway />
      <RollSafe />
      <RecapCard />
      <FollowCTA />
      <Sticker at={1606} end={1629} x={700} y={560} rot={12}>
        <Emoji name="wave" size={140} />
      </Sticker>
    </AbsoluteFill>
  );
};
