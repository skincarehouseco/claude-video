import React, {useEffect, useMemo} from 'react';
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {clamp, DrawArrow, Flash, HandText, inE, out, Sticker} from '../cherpaire2/Kit';
import {C, condensed, dropShadow, emoji, f, hand, heavy, outlineShadow, sans, serif} from '../cherpaire2/theme';
import {BehindWord, ClipSpec, Ev} from './types';
import {SkinInfo} from './SkinInfo';
import {FaceDots, PeaHand, useRipple, WaterFx} from './Water';
import '../cherpaire2/theme'; // font loading side effect

const smooth = Easing.bezier(0.45, 0, 0.55, 1);
const YC = {
  yellow: '#FFC93C',
  orange: '#FF8A1F',
  turmeric: '#F5B700',
  cream: 'rgba(255, 249, 238, 0.95)',
  cocoa: '#2B1E1A',
  rose: '#E25C7A',
};

/* ------------------------------------------------------------------ camera */
const useCamera = (spec: ClipSpec) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const punch = spec.punch ?? 1.08;
  // alternate framing on each jump cut so cuts read as intentional punch-ins
  let seg = 0;
  for (const c of spec.data.cuts) if (t >= c) seg++;
  let z = seg % 2 === 1 ? punch : 1.0;
  // extra keyed zooms multiply on top
  const keys = spec.zoom ?? [];
  if (keys.length) {
    let k = keys[keys.length - 1][1];
    if (t < keys[0][0]) k = keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const [t0, z0] = keys[i];
      const [t1, z1] = keys[i + 1];
      if (t >= t0 && t < t1) {
        const p = (t - t0) / (t1 - t0);
        k = z0 + (z1 - z0) * (t1 - t0 < 0.2 ? out(p) : smooth(p));
        break;
      }
    }
    z *= k;
  }
  let sx = 0;
  let sy = 0;
  for (const at of spec.shakes ?? []) {
    const d = t - at;
    if (d >= 0 && d < 0.3) {
      sx += Math.sin(d * 70) * 13 * (1 - d / 0.3);
      sy += Math.sin(d * 55 + 1) * 8 * (1 - d / 0.3);
    }
  }
  // camera roll
  let rot = 0;
  const tk = spec.tilts ?? [];
  if (tk.length) {
    rot = t < tk[0][0] ? tk[0][1] : tk[tk.length - 1][1];
    for (let i = 0; i < tk.length - 1; i++) {
      const [t0, r0] = tk[i];
      const [t1, r1] = tk[i + 1];
      if (t >= t0 && t < t1) {
        const p = (t - t0) / (t1 - t0);
        rot = r0 + (r1 - r0) * (t1 - t0 < 0.2 ? out(p) : smooth(p));
        break;
      }
    }
  }
  // zoom-blur transition pulses
  let blur = 0;
  for (const at of spec.blurs ?? []) {
    const d = Math.abs(t - at);
    if (d < 0.12) blur = Math.max(blur, 1 - d / 0.12);
  }
  z *= 1 + 0.07 * blur;
  const o = spec.origin ?? {x: 540, y: 820};
  return {
    transform: `translate(${sx}px, ${sy}px) scale(${z}) rotate(${rot}deg)`,
    transformOrigin: `${o.x}px ${o.y}px`,
    blur: blur > 0.01 ? `blur(${(blur * 14).toFixed(1)}px)` : '',
  };
};

const useGrade = (spec: ClipSpec) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  let k = 0;
  for (const g of spec.grades ?? []) {
    const a = g.amount ?? 1;
    k = Math.max(k, a * Math.min(clamp01((t - g.start) / 0.3), clamp01((g.end - t) / 0.3)));
  }
  return k > 0 ? `grayscale(${k}) contrast(${1 + 0.25 * k}) brightness(${1 - 0.08 * k})` : undefined;
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/* ------------------------------------------------------------------ masks */
const useMaskReady = (src: string | null) => {
  const handle = useMemo(() => (src ? delayRender(`mask ${src}`, {timeoutInMilliseconds: 60000}) : null), [src]);
  useEffect(() => {
    if (!src || handle === null) return;
    const img = new Image();
    const done = () => requestAnimationFrame(() => requestAnimationFrame(() => continueRender(handle)));
    img.onload = () => {
      img.decode().then(done, done);
    };
    img.onerror = done;
    img.src = src;
  }, [handle, src]);
};

const ClipVideo: React.FC<{id: string}> = ({id}) => (
  <OffthreadVideo src={staticFile(`yello/${id}.mp4`)} muted style={{width: 1080, height: 1920}} />
);

const Base: React.FC<{spec: ClipSpec}> = ({spec}) => {
  const cam = useCamera(spec);
  const grade = useGrade(spec);
  const rip = useRipple(spec.ripples);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000', filter: [grade, cam.blur].filter(Boolean).join(' ') || undefined}}>
      {rip.defs}
      <AbsoluteFill style={{transform: cam.transform, transformOrigin: cam.transformOrigin, filter: rip.filter || undefined}}>
        <ClipVideo id={spec.data.id} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Subject: React.FC<{spec: ClipSpec}> = ({spec}) => {
  const frame = useCurrentFrame();
  const cam = useCamera(spec);
  const grade = useGrade(spec);
  const has = spec.matteFrames.some(([a, b]) => frame >= a && frame <= b);
  const src = has ? staticFile(`yello/matte_${spec.data.id}/a_${String(frame).padStart(4, '0')}.png`) : null;
  useMaskReady(src);
  if (!src) return null;
  const mask = {
    filter: [grade, cam.blur].filter(Boolean).join(' ') || undefined,
    WebkitMaskImage: `url(${src})`,
    maskImage: `url(${src})`,
    WebkitMaskSize: '1080px 1920px',
    maskSize: '1080px 1920px',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
  } as React.CSSProperties;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: cam.transform, transformOrigin: cam.transformOrigin}}>
        <div style={{position: 'absolute', inset: 0, ...mask}}>
          <ClipVideo id={spec.data.id} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ behind-the-speaker words */
const Behind: React.FC<{w: BehindWord}> = ({w}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < f(w.start) - 1 || frame >= f(w.end)) return null;
  const letters = w.text.split('');
  const stagger = w.stagger ?? 0.035;
  return (
    <div
      style={{
        position: 'absolute',
        top: w.top,
        left: 30,
        width: 1020,
        height: w.size * 1.06,
        overflow: w.slam ? 'visible' : 'hidden',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
      }}
    >
      {letters.map((ch, i) => {
        const s = w.start + i * stagger;
        const exitS = w.end - 0.16 - (letters.length - 1 - i) * 0.012;
        const sp = spring({frame: frame - f(s), fps, config: {damping: 14, stiffness: 160, mass: 0.7}});
        const ex = interpolate(frame, [f(exitS), f(exitS) + 5], [0, 1], {...clamp, easing: inE});
        const y = w.slam ? 0 : (1 - sp) * w.size * 1.06 + ex * w.size * 1.06;
        const sc = w.slam ? interpolate(frame, [f(s), f(s) + 5], [2.6, 1], {...clamp, easing: out}) : 1;
        const blur = w.slam ? interpolate(frame, [f(s), f(s) + 5], [14, 0], clamp) : 0;
        const op = w.slam ? (frame >= f(s) ? 1 - ex : 0) : 1;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontFamily: w.font === 'serif' ? serif : condensed,
              fontStyle: w.font === 'serif' ? 'italic' : 'normal',
              fontSize: w.size,
              lineHeight: 1,
              letterSpacing: w.letterSpacing ?? 0,
              color: w.color,
              textShadow: w.shadow ?? '0 10px 40px rgba(43,30,26,0.30)',
              transform: `translateY(${y}px) scale(${sc})`,
              filter: blur ? `blur(${blur}px)` : undefined,
              opacity: op,
              whiteSpace: 'pre',
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ front events */
const useWin = (start: number, end: number) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sp = spring({frame: frame - f(start), fps, config: {damping: 13, stiffness: 150, mass: 0.7}});
  const ex = interpolate(frame, [f(end) - 5, f(end)], [0, 1], {...clamp, easing: inE});
  return {frame, sp, ex, on: frame >= f(start) && frame < f(end)};
};

const Meme: React.FC<{e: Extract<Ev, {type: 'meme'}>}> = ({e}) => {
  const {frame, sp, ex, on} = useWin(e.start, e.end);
  if (!on) return null;
  const bob = Math.sin((frame - f(e.start)) / 5) * 3;
  return (
    <div
      style={{
        position: 'absolute',
        left: e.x,
        top: e.y + bob,
        background: '#fff',
        padding: 10,
        boxShadow: '0 14px 34px rgba(0,0,0,0.38)',
        transform: `scale(${sp * (1 - ex * 0.4)}) rotate(${(e.rot ?? -4) + (1 - sp) * 10}deg)`,
        opacity: 1 - ex,
      }}
    >
      <Img src={staticFile(e.src)} style={{width: e.w, height: e.h, objectFit: 'cover', objectPosition: e.pos ?? '50% 40%', display: 'block'}} />
      {e.caption && (
        <div style={{fontFamily: hand, fontWeight: 700, fontSize: 44, color: YC.cocoa, textAlign: 'center', marginTop: 4, lineHeight: 1, width: e.w}}>{e.caption}</div>
      )}
    </div>
  );
};

const Drake: React.FC<{e: Extract<Ev, {type: 'drake'}>}> = ({e}) => {
  const {frame, sp, ex, on} = useWin(e.start, e.end);
  if (!on) return null;
  const size = e.size;
  const half = size / 2;
  const yes = interpolate(frame, [f(e.yesAt), f(e.yesAt) + 7], [0, 1], clamp);
  const cell: React.CSSProperties = {
    position: 'absolute',
    left: half,
    width: half,
    height: half,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    padding: '0 14px',
    boxSizing: 'border-box',
    fontFamily: sans,
    fontWeight: 800,
    fontSize: size * 0.078,
    lineHeight: 1.12,
    color: '#111',
  };
  return (
    <div style={{position: 'absolute', left: e.x, top: e.y, background: '#fff', padding: 10, boxShadow: '0 14px 34px rgba(0,0,0,0.38)', transform: `scale(${sp * (1 - ex * 0.4)}) rotate(${(e.rot ?? 4) + (1 - sp) * 10}deg)`, opacity: 1 - ex}}>
      <div style={{position: 'relative', width: size, height: size, overflow: 'hidden'}}>
        <Img src={staticFile('cherpaire/memes/drake.jpg')} style={{width: size, height: size, display: 'block'}} />
        <div style={{...cell, top: 0}}>{e.no}</div>
        <div style={{position: 'absolute', left: 0, top: half, width: size, height: half, background: '#fff', opacity: 1 - yes}} />
        <div style={{...cell, top: half, opacity: yes, transform: `scale(${0.85 + 0.15 * yes})`}}>{e.yes}</div>
      </div>
    </div>
  );
};

const Product: React.FC<{e: Extract<Ev, {type: 'product'}>}> = ({e}) => {
  const {frame, sp, ex, on} = useWin(e.start, e.end);
  if (!on) return null;
  const bob = Math.sin((frame - f(e.start)) / 7) * 6;
  return (
    <div style={{position: 'absolute', left: e.x, top: e.y + bob, width: e.w, transform: `scale(${sp * (1 - ex * 0.3)}) rotate(${(e.rot ?? -5) + (1 - sp) * -20}deg)`, opacity: 1 - ex}}>
      <Img src={staticFile('yello/otms_cutout.png')} style={{width: e.w, filter: 'drop-shadow(0 18px 24px rgba(43,30,26,0.35))', display: 'block'}} />
      {e.label !== false && (
        <div style={{textAlign: 'center', fontFamily: sans, fontWeight: 800, fontSize: Math.max(24, e.w * 0.085), lineHeight: 1.05, color: '#fff', textShadow: outlineShadow, marginTop: -6}}>
          <div style={{fontSize: Math.max(16, e.w * 0.055), letterSpacing: 5, fontWeight: 700}}>YELLO</div>
          Oatmeal Turmeric
          <br />
          Mask &amp; Scrub
        </div>
      )}
    </div>
  );
};

/** V1-style infographic card (cream card, numbered/icon rows that build in on the dialogue). */
const Card: React.FC<{e: Extract<Ev, {type: 'card'}>}> = ({e}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < f(e.start) || frame >= f(e.end)) return null;
  const sp = spring({frame: frame - f(e.start), fps, config: {damping: 15, stiffness: 140, mass: 0.8}});
  const exit = interpolate(frame, [f(e.end - 0.22), f(e.end)], [1, 0], {...clamp, easing: inE});
  const cols = e.cols ?? 1;
  const w = e.w ?? 900;
  return (
    <div
      style={{
        position: 'absolute',
        top: e.y,
        left: e.x ?? (1020 - w) / 2,
        width: w,
        background: YC.cream,
        borderRadius: 34,
        boxShadow: '0 10px 34px rgba(46,35,30,0.18), 0 2px 6px rgba(46,35,30,0.10)',
        padding: '20px 30px 24px',
        boxSizing: 'border-box',
        color: YC.cocoa,
        fontFamily: sans,
        opacity: Math.min(1, sp * 1.4) * exit,
        transform: `translateY(${(1 - sp) * -18 + (1 - exit) * -10}px) scale(${0.94 + 0.06 * sp})`,
      }}
    >
      <div style={{fontWeight: 800, fontSize: e.big ? 32 : 26, letterSpacing: 4, color: '#C9867A', textAlign: 'center', marginBottom: 12}}>{e.title}</div>
      <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: '12px 18px'}}>
        {e.rows.map((r, i) => {
          const p = interpolate(frame, [f(r.at), f(r.at) + 9], [0, 1], {...clamp, easing: out});
          return (
            <div key={i} style={{display: 'flex', flexDirection: e.tiles ? 'column' : 'row', alignItems: 'center', textAlign: e.tiles ? 'center' : 'left', gap: e.tiles ? 6 : 12, opacity: p, transform: `translateY(${(1 - p) * 14}px) scale(${0.94 + 0.06 * p})`}}>
              <div
                style={{
                  minWidth: e.tiles ? (e.big ? 104 : 88) : e.big ? 68 : 52,
                  height: e.tiles ? (e.big ? 104 : 88) : e.big ? 68 : 52,
                  borderRadius: 36,
                  background: i % 2 ? '#F2D3CB' : '#F8E08E',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: r.icon ? emoji : serif,
                  fontStyle: r.icon ? 'normal' : 'italic',
                  fontSize: r.icon ? (e.tiles ? (e.big ? 64 : 54) : e.big ? 40 : 30) : 32,
                }}
              >
                {r.icon ?? r.num ?? i + 1}
              </div>
              <div style={{fontWeight: 800, fontSize: e.big ? 40 : e.tiles ? 31 : 32, lineHeight: 1.08}}>
                {r.text}
                {r.sub && <div style={{fontWeight: 600, fontSize: e.tiles ? 26 : 22, color: '#6B5A50', marginTop: 2}}>{r.sub}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Heavy: React.FC<{e: Extract<Ev, {type: 'heavy'}>}> = ({e}) => {
  const {sp, ex, on} = useWin(e.start, e.end);
  if (!on) return null;
  const fam = e.font === 'condensed' ? condensed : e.font === 'serif' ? serif : heavy;
  return (
    <div
      style={{
        position: 'absolute',
        left: e.x,
        top: e.y,
        width: e.width,
        textAlign: e.align ?? 'left',
        fontFamily: fam,
        fontStyle: e.font === 'serif' ? 'italic' : 'normal',
        fontWeight: e.font === 'heavy' || !e.font ? 900 : 400,
        fontSize: e.size,
        lineHeight: 1,
        color: e.color ?? '#fff',
        textShadow: outlineShadow,
        transform: `scale(${sp * (1 - ex * 0.3)}) rotate(${e.rot ?? 0}deg)`,
        opacity: 1 - ex,
        whiteSpace: 'pre',
      }}
    >
      {e.text}
    </div>
  );
};

const Rain: React.FC<{e: Extract<Ev, {type: 'rain'}>}> = ({e}) => {
  const frame = useCurrentFrame();
  if (frame < f(e.start) || frame >= f(e.end)) return null;
  const n = e.count ?? 14;
  const size = e.size ?? 110;
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const x = ((i * 397) % 1000) - 20;
        const delay = ((i * 7) % 10) * 0.06;
        const p = interpolate(frame, [f(e.start + delay), f(e.end)], [0, 1], clamp);
        // keep the rain on the sides so the face stays clear
        if (x > 230 && x < 760) return null;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: -160 + p * 2300 * (0.8 + (i % 3) * 0.12), fontFamily: emoji, fontSize: size, transform: `rotate(${(i % 2 ? 1 : -1) * p * 140}deg)`}}>
            {e.char}
          </div>
        );
      })}
    </>
  );
};

const Vignette: React.FC<{e: Extract<Ev, {type: 'vignette'}>}> = ({e}) => {
  const frame = useCurrentFrame();
  if (frame < f(e.start) || frame >= f(e.end)) return null;
  const v = interpolate(frame, [f(e.start), f(e.end)], [0, 1], clamp);
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, transparent 36%, rgba(20,10,10,0.6) 100%)', opacity: v}} />;
};

/* checklist: rows slide in, box pops, green tick draws on */
const Checklist: React.FC<{e: Extract<Ev, {type: 'checklist'}>}> = ({e}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < f(e.start) || frame >= f(e.end)) return null;
  const sp = spring({frame: frame - f(e.start), fps, config: {damping: 15, stiffness: 140, mass: 0.8}});
  const exit = interpolate(frame, [f(e.end - 0.22), f(e.end)], [1, 0], {...clamp, easing: inE});
  return (
    <div
      style={{
        position: 'absolute',
        left: e.x,
        top: e.y,
        width: e.w,
        background: YC.cream,
        borderRadius: 34,
        boxShadow: '0 10px 34px rgba(46,35,30,0.22), 0 2px 6px rgba(46,35,30,0.10)',
        padding: '22px 36px 28px',
        boxSizing: 'border-box',
        color: YC.cocoa,
        fontFamily: sans,
        opacity: Math.min(1, sp * 1.4) * exit,
        transform: `translateY(${(1 - sp) * -18}px) scale(${0.94 + 0.06 * sp})`,
      }}
    >
      {e.title && <div style={{fontWeight: 800, fontSize: 32, letterSpacing: 4, color: '#C9867A', textAlign: 'center', marginBottom: 14}}>{e.title}</div>}
      {e.items.map((it, i) => {
        const p = interpolate(frame, [f(e.start) + 3 + i * 3, f(e.start) + 10 + i * 3], [0, 1], {...clamp, easing: out});
        const box = frame < f(it.at) ? 1 : spring({frame: frame - f(it.at), fps, from: 0.7, to: 1, config: {damping: 8, stiffness: 240, mass: 0.6}});
        const tick = interpolate(frame, [f(it.at) + 4, f(it.at) + 11], [0, 1], {...clamp, easing: out});
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, margin: '10px 0', opacity: p, transform: `translateX(${(1 - p) * -30}px)`}}>
            <div style={{width: 62, height: 62, flex: '0 0 62px', borderRadius: 14, border: `5px solid ${e.mark === 'x' ? '#E0413A' : '#2E9E5B'}`, background: tick > 0 ? (e.mark === 'x' ? '#FBE3E1' : '#E3F6EA') : '#fff', transform: `scale(${box})`, boxSizing: 'border-box', position: 'relative'}}>
              <svg width={62} height={62} viewBox="0 0 62 62" style={{position: 'absolute', left: -5, top: -9, overflow: 'visible'}}>
                {e.mark === 'x' ? (
                  <path d="M16 18 L46 48 M46 18 L16 48" fill="none" stroke="#E0413A" strokeWidth={9} strokeLinecap="round" strokeDasharray={90} strokeDashoffset={90 * (1 - tick)} transform="translate(5 9)" />
                ) : (
                  <path d="M12 32 L26 46 L54 12" fill="none" stroke="#2E9E5B" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={70} strokeDashoffset={70 * (1 - tick)} />
                )}
              </svg>
            </div>
            <div style={{fontWeight: 900, fontSize: 50, lineHeight: 1.05, opacity: 0.55 + 0.45 * tick}}>{it.text}</div>
          </div>
        );
      })}
    </div>
  );
};

const Event: React.FC<{e: Ev}> = ({e}) => {
  switch (e.type) {
    case 'hand':
      return (
        <HandText
          text={
            e.emoji ? (
              <>
                {e.text} <span style={{fontFamily: emoji, fontSize: (e.size ?? 64) * 0.85}}>{e.emoji}</span>
              </>
            ) : (
              e.text
            )
          }
          start={e.start}
          end={e.end}
          x={e.x}
          y={e.y}
          size={e.size ?? 64}
          color={e.color ?? '#fff'}
          rot={e.rot ?? -5}
        />
      );
    case 'sticker':
      return <Sticker char={e.char} start={e.start} end={e.end} x={e.x} y={e.y} size={e.size ?? 140} rot={e.rot ?? 0} />;
    case 'meme':
      return <Meme e={e} />;
    case 'drake':
      return <Drake e={e} />;
    case 'product':
      return <Product e={e} />;
    case 'card':
      return <Card e={e} />;
    case 'heavy':
      return <Heavy e={e} />;
    case 'arrow':
      return <DrawArrow d={e.d} head={e.head} start={e.start} end={e.end} color={e.color ?? '#fff'} />;
    case 'rain':
      return <Rain e={e} />;
    case 'checklist':
      return <Checklist e={e} />;
    case 'skin':
      return <SkinInfo start={e.start} end={e.end} lockAt={e.lockAt} sealAt={e.sealAt} />;
    case 'water':
      return <WaterFx start={e.start} end={e.end} from={e.from} dir={e.dir} />;
    case 'peahand':
      return <PeaHand start={e.start} end={e.end} dropAt={e.dropAt} x={e.x} y={e.y} />;
    case 'dots':
      return <FaceDots start={e.start} end={e.end} spreadAt={e.spreadAt} data={e.data} />;
    case 'vignette':
      return <Vignette e={e} />;
    case 'flash':
      return <Flash at={e.at} strength={e.strength ?? 0.8} dur={5} />;
  }
};

/* ------------------------------------------------------------------ B-roll cutaways */
const BRoll: React.FC<{b: NonNullable<ClipSpec['broll']>[number]}> = ({b}) => {
  const frame = useCurrentFrame();
  const len = f(b.end) - f(b.start);
  const k = frame / Math.max(1, len);
  const [z0, z1] = b.zoom ?? [1.06, 1.0];
  const pin = interpolate(frame, [0, 5], [0, 1], {...clamp, easing: out});
  const pout = interpolate(frame, [len - 4, len], [0, 1], {...clamp, easing: inE});
  return (
    <AbsoluteFill style={{overflow: 'hidden', opacity: pin * (1 - pout)}}>
      <AbsoluteFill style={{transform: `scale(${(z0 + (z1 - z0) * k) * (1.08 - 0.08 * pin)})`}}>
        <OffthreadVideo src={staticFile(b.src)} startFrom={f(b.from ?? 0)} muted style={{width: 1080, height: 1920, objectFit: 'cover'}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ captions (reference style) */
const stroke = ['0 0 3px rgba(43,30,26,0.9)', '0 0 1px rgba(43,30,26,1)', '0 4px 0 rgba(43,30,26,0.55)', '0 8px 18px rgba(0,0,0,0.35)'].join(', ');
const Captions: React.FC<{spec: ClipSpec}> = ({spec}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const ch = spec.data.chunks;
  const idx = ch.findIndex((c, i) => t >= c[0].s && t < (i === ch.length - 1 ? c[c.length - 1].e + 0.6 : Math.min(ch[i + 1][0].s, c[c.length - 1].e + 1.2)));
  if (idx < 0) return null;
  const chunk = ch[idx];
  const lift = spec.captionLift?.find((l) => t >= l.start && t < l.end);
  return (
    <div style={{position: 'absolute', left: 110, width: 820, bottom: 1920 - (lift ? lift.bottom : 1488), display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-end', columnGap: 16}}>
      {chunk.map((w, i) => {
        const p = interpolate(t, [w.s - 0.03, w.s + 0.09], [0, 1], clamp);
        return (
          <span
            key={i}
            style={{
              fontFamily: heavy,
              fontWeight: 900,
              fontSize: w.key ? 66 : 56,
              lineHeight: 1.1,
              textTransform: 'uppercase',
              color: w.key ? '#FFE27A' : '#fff',
              textShadow: stroke,
              opacity: t >= w.s - 0.03 ? 1 : 0,
              transform: `translateY(${(1 - p) * 12}px) scale(${0.8 + 0.2 * p})`,
              display: 'inline-block',
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ composition */
export const YelloClip: React.FC<{spec: ClipSpec}> = ({spec}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <Base spec={spec} />
    <AbsoluteFill>
      {spec.behind.map((w, i) => (
        <Behind key={i} w={w} />
      ))}
    </AbsoluteFill>
    <Subject spec={spec} />
    {(spec.broll ?? []).map((b, i) => (
      <Sequence key={i} from={f(b.start)} durationInFrames={f(b.end) - f(b.start)} layout="none">
        <BRoll b={b} />
      </Sequence>
    ))}
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {spec.events.map((e, i) => (
        <Event key={i} e={e} />
      ))}
    </AbsoluteFill>
    <Captions spec={spec} />
    <Audio src={staticFile(`yello/${spec.data.id}_voice.wav`)} />
    <Audio src={staticFile(spec.music ?? 'cherpaire/audio2/music.wav')} volume={spec.musicVolume ?? 0.05} loop />
    {spec.sfx.map(([s, name, vol], i) => (
      <Sequence key={i} from={f(s)} durationInFrames={45} layout="none">
        <Audio src={staticFile(`cherpaire/audio2/${name}.wav`)} volume={vol} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export {YC, C, dropShadow};
