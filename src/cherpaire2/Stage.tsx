import React, {useEffect, useMemo} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, Freeze, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, demoMatte, f, hasMainMatte, mainMatte} from './theme';
import {useIsV3} from './variant';

/* ------------------------------------------------------------------ timeline of the base layer */
export const DEMO_IN = 7.64; // full-bleed demo footage (emulsify)
export const RINSE_IN = 9.42; // rinse (slow-mo)
export const DEMO_OUT = 10.85; // back to the speaker
export const YES_BG = [2.8, 3.45] as const; // background replacement #1 (sunburst)
export const FREEZE = [4.95, 5.45] as const; // freeze-frame meme (background replacement #2)
export const FREEZE_FRAME = 149;
const EMULSIFY_SRC = 9.95;
const RINSE_SRC = 12.4;
const RINSE_RATE = 0.68; // keeps the rinse inside the demo clip's caption-free section (ends 13.37 s < 14.0 s)

const smooth = Easing.bezier(0.45, 0, 0.55, 1);
const out = Easing.bezier(0.16, 1, 0.3, 1);

/* ------------------------------------------------------------------ camera */
// [seconds, zoom, easing-into-this-key]
const ZOOM: [number, number][] = [
  [0, 1.0],
  [1.95, 1.03],
  [2.3, 1.0],
  [2.45, 1.0],
  [2.79, 1.08], // suspense creep
  [2.8, 1.15], // YES punch
  [3.15, 1.05],
  [3.45, 1.03],
  [4.1, 1.0],
  [10.85, 1.0],
  [12.3, 1.03],
  [14.6, 1.0],
  [14.7, 1.2], // JERAWAT comedic punch-in
  [15.3, 1.23],
];
export const ORIGIN = {x: 470, y: 820};

export const useCamera = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  let z = ZOOM[ZOOM.length - 1][1];
  for (let i = 0; i < ZOOM.length - 1; i++) {
    const [t0, z0] = ZOOM[i];
    const [t1, z1] = ZOOM[i + 1];
    if (t >= t0 && t < t1) {
      const p = (t - t0) / (t1 - t0);
      const fast = (t1 - t0) < 0.2; // punches use a snappy ease-out
      z = z0 + (z1 - z0) * (fast ? out(p) : smooth(p));
      break;
    }
  }
  // decaying shake on impacts
  const shake = (at: number) => {
    const d = t - at;
    if (d < 0 || d > 0.3) return 0;
    return Math.sin(d * 70) * 14 * (1 - d / 0.3);
  };
  const sx = shake(2.8) + shake(14.62) * 0.7;
  const sy = shake(2.83) * 0.6 + shake(14.65) * 0.5;
  return {transform: `translate(${sx}px, ${sy}px) scale(${z})`, transformOrigin: `${ORIGIN.x}px ${ORIGIN.y}px`, zoom: z};
};

/* ------------------------------------------------------------------ mask preloading */
/** Blocks the frame until the matte PNG is decoded, so the CSS mask is always painted. */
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

const maskStyle = (src: string): React.CSSProperties => ({
  WebkitMaskImage: `url(${src})`,
  maskImage: `url(${src})`,
  WebkitMaskSize: '1080px 1920px',
  maskSize: '1080px 1920px',
  WebkitMaskRepeat: 'no-repeat',
  maskRepeat: 'no-repeat',
});

/* ------------------------------------------------------------------ footage */
const MainVideo: React.FC = () => <OffthreadVideo src={staticFile('cherpaire/main.mp4')} muted style={{width: 1080, height: 1920}} />;

const DemoVideo: React.FC = () => (
  <>
    <Sequence from={f(DEMO_IN)} durationInFrames={f(RINSE_IN) - f(DEMO_IN)} layout="none">
      <OffthreadVideo src={staticFile('cherpaire/broll_demo.mp4')} startFrom={f(EMULSIFY_SRC)} muted style={{position: 'absolute', width: 1080, height: 1920}} />
    </Sequence>
    <Sequence from={f(RINSE_IN)} durationInFrames={f(DEMO_OUT) - f(RINSE_IN)} layout="none">
      <OffthreadVideo
        src={staticFile('cherpaire/broll_demo.mp4')}
        startFrom={f(RINSE_SRC)}
        playbackRate={RINSE_RATE}
        muted
        style={{position: 'absolute', width: 1080, height: 1920}}
      />
    </Sequence>
  </>
);

export const inDemo = (frame: number) => frame >= f(DEMO_IN) && frame < f(DEMO_OUT);
export const inYesBg = (frame: number) => frame >= f(YES_BG[0]) && frame < f(YES_BG[1]);
export const inFreeze = (frame: number) => frame >= f(FREEZE[0]) && frame < f(FREEZE[1]);

/* ------------------------------------------------------------------ replacement backgrounds */
const Sunburst: React.FC = () => {
  const frame = useCurrentFrame();
  const rot = (frame - f(YES_BG[0])) * 0.8;
  const rays = Array.from({length: 16}, (_, i) => i);
  return (
    <AbsoluteFill style={{background: C.butter, overflow: 'hidden'}}>
      <svg width={1080} height={1920} viewBox="-540 -960 1080 1920" style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(-70 -260) rotate(${rot})`}>
          {rays.map((i) => (
            <path key={i} d="M0 0 L-140 -2400 L140 -2400 Z" fill={i % 2 ? '#FFD34E' : '#FFEFA8'} transform={`rotate(${i * 22.5})`} />
          ))}
        </g>
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 44% 32%, rgba(255,255,255,0.0) 35%, rgba(236,77,140,0.18) 100%)'}} />
    </AbsoluteFill>
  );
};

const Halftone: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle, rgba(236,77,140,0.22) 3.2px, transparent 3.6px) 0 0 / 26px 26px, linear-gradient(160deg, ${C.blush}, #FFD7E6 60%, ${C.butter})`,
    }}
  />
);

/* ------------------------------------------------------------------ layers */
export const BaseLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const v3 = useIsV3();
  const cam = useCamera();
  if (inYesBg(frame)) return <Sunburst />;
  if (!v3 && inFreeze(frame)) return <Halftone />;
  if (inDemo(frame)) {
    // whip-in to the demo: quick zoom settle + blur
    const p = interpolate(frame, [f(DEMO_IN), f(DEMO_IN) + 7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: out});
    const back = interpolate(frame, [f(DEMO_OUT) - 5, f(DEMO_OUT)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return (
      <AbsoluteFill style={{overflow: 'hidden', background: C.cocoa}}>
        <AbsoluteFill style={{transform: `scale(${1.14 - 0.14 * p + back * 0.08})`, filter: `blur(${(1 - p) * 10 + back * 8}px)`}}>
          <DemoVideo />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }
  const back = frame >= f(DEMO_OUT) ? interpolate(frame, [f(DEMO_OUT), f(DEMO_OUT) + 6], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.cocoa}}>
      <AbsoluteFill style={{transform: cam.transform, transformOrigin: cam.transformOrigin, filter: back > 0 ? `blur(${back * 8}px)` : undefined}}>
        <MainVideo />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Foreground subject: the same footage, masked by the subject matte, drawn ABOVE the behind-text layer. */
export const SubjectLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = useCamera();
  const demo = inDemo(frame) && frame < f(RINSE_IN);
  const demoSrcFrame = f(EMULSIFY_SRC) + (frame - f(DEMO_IN));
  const freeze = !useIsV3() && inFreeze(frame);
  const mainFrame = freeze ? FREEZE_FRAME : frame;
  const src = demo
    ? demoSrcFrame >= 299 && demoSrcFrame <= 353
      ? demoMatte(demoSrcFrame)
      : null
    : !inDemo(frame) && hasMainMatte(mainFrame)
      ? mainMatte(mainFrame)
      : null;
  useMaskReady(src);
  if (!src) return null;

  if (demo) {
    const p = interpolate(frame, [f(DEMO_IN), f(DEMO_IN) + 7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: out});
    return (
      <AbsoluteFill style={{overflow: 'hidden'}}>
        <AbsoluteFill style={{transform: `scale(${1.14 - 0.14 * p})`, filter: `blur(${(1 - p) * 10}px)`}}>
          <div style={{position: 'absolute', inset: 0, ...maskStyle(src)}}>
            <Sequence from={f(DEMO_IN)} durationInFrames={f(RINSE_IN) - f(DEMO_IN)} layout="none">
              <OffthreadVideo src={staticFile('cherpaire/broll_demo.mp4')} startFrom={f(EMULSIFY_SRC)} muted style={{position: 'absolute', width: 1080, height: 1920}} />
            </Sequence>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (freeze) {
    // freeze-frame meme: the speaker becomes a die-cut sticker
    const p = interpolate(frame, [f(FREEZE[0]), f(FREEZE[0]) + 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: out});
    const o = 7;
    const outline = [`${o}px 0`, `-${o}px 0`, `0 ${o}px`, `0 -${o}px`, `${o * 0.7}px ${o * 0.7}px`, `-${o * 0.7}px ${o * 0.7}px`, `${o * 0.7}px -${o * 0.7}px`, `-${o * 0.7}px -${o * 0.7}px`]
      .map((s) => `drop-shadow(${s} 0 #fff)`)
      .join(' ');
    return (
      <AbsoluteFill style={{transform: `rotate(${-3.5 * p}deg) scale(${1 + 0.0 * p})`, transformOrigin: '50% 60%'}}>
        <AbsoluteFill style={{filter: `${outline} drop-shadow(0 18px 30px rgba(43,30,26,0.35))`}}>
          <div style={{position: 'absolute', inset: 0, ...maskStyle(src)}}>
            <Freeze frame={FREEZE_FRAME}>
              <MainVideo />
            </Freeze>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: cam.transform, transformOrigin: cam.transformOrigin}}>
        <div style={{position: 'absolute', inset: 0, ...maskStyle(src)}}>
          <MainVideo />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
