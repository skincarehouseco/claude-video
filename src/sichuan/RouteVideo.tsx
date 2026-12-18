// "Route on a map" travel edit for the Sichuan winter trip (Option B itinerary):
// tilted 3D map, red route line drawn behind a car, live km counter, the day's
// stops popping up as cards, then a pull-back to the whole route.
import React from 'react';
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  Easing,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {cameraAt, overviewWeight, PERSPECTIVE, project, TILT, Cam} from './camera';
import {
  carAt,
  Card,
  DAYS,
  labels,
  legLength,
  legs,
  MAP,
  places,
  pointOnLeg,
  Pt,
  segAt,
  segs,
  TOTAL_FRAMES,
  TOTAL_KM,
  W,
} from './timeline';

// ---------------------------------------------------------------- fonts
const FONT = 'TripRound';
if (typeof window !== 'undefined' && 'FontFace' in window) {
  const handle = delayRender('Loading trip font', {timeoutInMilliseconds: 120000, retries: 2});
  new FontFace(FONT, `url(${staticFile('fonts/Fredoka.ttf')})`, {weight: '300 700'})
    .load()
    .then((f) => document.fonts.add(f))
    .catch((e) => console.error(e))
    .finally(() => continueRender(handle));
}

const NAVY = '#1F2A33';
const SLATE = '#5B7F9E';
const GOLD = '#B89B6A';
const RED = '#E8322B';
const TITLE_BLUE = '#3B86D8';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// ---------------------------------------------------------------- map plane
const chunks: {x: number; y: number; file: string}[] = [];
for (let cx = 0; cx * MAP.chunk < MAP.width; cx++)
  for (let cy = 0; cy * MAP.chunk < MAP.height; cy++)
    chunks.push({x: cx * MAP.chunk, y: cy * MAP.chunk, file: `sichuan/map/${cx}_${cy}.jpg`});

const planeStyle = (cam: Cam): React.CSSProperties => ({
  position: 'absolute',
  left: 0,
  top: 0,
  width: MAP.width,
  height: MAP.height,
  transformOrigin: '0 0',
  transform: `translate(${W / 2}px, ${cam.oy}px) rotateX(${cam.tilt}deg) scale(${cam.s}) translate(${-cam.cx}px, ${-cam.cy}px)`,
});

const EDGE = 900;
const LAND = '#EEF1F0';

const MapPlane: React.FC<{cam: Cam}> = ({cam}) => (
  <div style={planeStyle(cam)}>
    {chunks.map((c) => (
      <Img
        key={c.file}
        src={staticFile(c.file)}
        style={{position: 'absolute', left: c.x, top: c.y, display: 'block'}}
      />
    ))}
    {/* fade the map's edges into the winter haze */}
    <div style={{position: 'absolute', left: 0, top: 0, width: MAP.width, height: EDGE, background: `linear-gradient(${LAND}, transparent)`}} />
    <div style={{position: 'absolute', left: 0, bottom: 0, width: MAP.width, height: EDGE, background: `linear-gradient(transparent, ${LAND})`}} />
    <div style={{position: 'absolute', left: 0, top: 0, width: EDGE, height: MAP.height, background: `linear-gradient(90deg, ${LAND}, transparent)`}} />
    <div style={{position: 'absolute', right: 0, top: 0, width: EDGE, height: MAP.height, background: `linear-gradient(90deg, transparent, ${LAND})`}} />
  </div>
);

// route polylines (completed legs + partial current leg)
const legPath = legs.map((l) => 'M' + l.points.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L'));

const RoutePlane: React.FC<{cam: Cam; frame: number}> = ({cam, frame}) => {
  const car = carAt(frame);
  const width = 9.5 / cam.s;
  const paths: string[] = [];
  for (let i = 0; i < legs.length; i++) {
    if (i < car.leg || (i === car.leg && !car.moving)) paths.push(legPath[i]);
    else if (i === car.leg) {
      const {p, idx} = pointOnLeg(i, car.dist);
      const pts = legs[i].points.slice(0, idx + 1);
      paths.push('M' + [...pts, p].map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('L'));
    }
  }
  return (
    <div style={planeStyle(cam)}>
      <svg width={MAP.width} height={MAP.height} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {paths.map((d, i) => (
          <path key={'c' + i} d={d} fill="none" stroke="#ffffff" strokeWidth={width + 6 / cam.s} strokeLinecap="round" strokeLinejoin="round" />
        ))}
        {paths.map((d, i) => (
          <path key={'r' + i} d={d} fill="none" stroke={RED} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </svg>
    </div>
  );
};

// ---------------------------------------------------------------- overlays
const halo = '0 0 3px #fff, 0 0 6px #fff, 0 0 10px rgba(255,255,255,0.9), 0 0 2px #fff';

const PlaceLabels: React.FC<{cam: Cam; frame: number}> = ({cam, frame}) => {
  const w = cam.tilt / TILT;
  const carQ = project(cam, carAt(frame).p);
  const carVis = 1 - overviewWeight(frame);
  return (
    <>
      {labels.map((l) => {
        const q = project(cam, l.p);
        if (q.behind || q.x < -200 || q.x > W + 200 || q.y < 150 || q.y > 1950) return null;
        const size = (l.rank === 1 ? 46 : l.rank === 2 ? 32 : 25) * Math.min(1.25, Math.max(0.55, q.k));
        // fade into the haze near the horizon
        const nearCar = interpolate(Math.hypot(q.x - carQ.x, q.y - carQ.y), [70, 170], [0.12, 1], clamp);
        const fade =
          interpolate(q.y, [260, 520], [0, 1], clamp) *
          (w > 0.5 || l.rank < 3 ? 1 : 0.0) *
          (1 - carVis + carVis * nearCar);
        if (fade <= 0.01) return null;
        return (
          <div
            key={l.name}
            style={{
              position: 'absolute',
              left: q.x,
              top: q.y,
              transform: 'translate(-50%, -50%)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              opacity: fade,
              fontFamily: FONT,
              fontWeight: l.rank === 1 ? 600 : 500,
              fontSize: size,
              color: l.rank === 1 ? '#262626' : '#4A4A4A',
              textShadow: halo,
              whiteSpace: 'nowrap',
            }}
          >
            {l.rank === 3 ? <div style={{width: size * 0.32, height: size * 0.32, borderRadius: 99, background: '#555', border: '2px solid #fff'}} /> : null}
            {l.name}
          </div>
        );
      })}
    </>
  );
};

// stops that get a pin once reached
const pinStops = segs.filter((s) => s.kind === 'stay' && s.card && s.place !== 'tfu' && s.card.kind !== 'hotel');

const Pins: React.FC<{cam: Cam; frame: number}> = ({cam, frame}) => {
  const {fps} = useVideoConfig();
  const seen = new Set<string>();
  return (
    <>
      {pinStops.map((s) => {
        const key = s.place as string;
        if (frame < s.from || seen.has(key)) return null;
        seen.add(key);
        const q = project(cam, places[key]);
        if (q.behind || q.y < 200) return null;
        const pop = spring({frame: frame - s.from, fps, config: {damping: 11, stiffness: 160}});
        const sz = 54 * Math.min(1.2, Math.max(0.6, q.k)) * pop;
        return (
          <svg key={key} width={sz} height={sz * 1.3} viewBox="0 0 40 52" style={{position: 'absolute', left: q.x - sz / 2, top: q.y - sz * 1.3, overflow: 'visible', filter: 'drop-shadow(0 4px 4px rgba(0,0,0,0.3))'}}>
            <path d="M20 51 C20 51 3 31 3 19 A17 17 0 1 1 37 19 C37 31 20 51 20 51Z" fill={GOLD} stroke="#fff" strokeWidth="3" />
            <circle cx="20" cy="19" r="7" fill="#fff" />
          </svg>
        );
      })}
    </>
  );
};

// top-down car (points to +x)
const CarIcon: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size * 0.56} viewBox="0 0 100 56" style={{overflow: 'visible'}}>
    <ellipse cx="50" cy="31" rx="50" ry="27" fill="rgba(0,0,0,0.25)" />
    <rect x="2" y="3" width="94" height="48" rx="16" fill="#ffffff" stroke={NAVY} strokeWidth="3.5" />
    <rect x="62" y="9" width="17" height="36" rx="6" fill={NAVY} />
    <rect x="16" y="10" width="13" height="34" rx="5" fill={NAVY} opacity="0.85" />
    <rect x="31" y="9" width="29" height="36" rx="5" fill="#E9EEF2" />
    <rect x="88" y="8" width="6" height="10" rx="3" fill="#FFE7A3" />
    <rect x="88" y="36" width="6" height="10" rx="3" fill="#FFE7A3" />
    <rect x="3" y="9" width="4" height="9" rx="2" fill={RED} />
    <rect x="3" y="36" width="4" height="9" rx="2" fill={RED} />
  </svg>
);

const headingAt = (cam: Cam, frame: number) => {
  const car = carAt(frame);
  if (car.leg < 0) {
    const a = project(cam, legs[0].points[0]);
    const b = project(cam, pointOnLeg(0, 60).p);
    return Math.atan2(b.y - a.y, b.x - a.x);
  }
  const L = legLength(car.leg);
  const d0 = Math.max(0, Math.min(L - 80, car.dist - 40));
  const a = project(cam, pointOnLeg(car.leg, d0).p);
  const b = project(cam, pointOnLeg(car.leg, d0 + 80).p);
  return Math.atan2(b.y - a.y, b.x - a.x);
};

const CarMarker: React.FC<{cam: Cam; frame: number}> = ({cam, frame}) => {
  const car = carAt(frame);
  const q = project(cam, car.p);
  const s = segAt(frame);
  // smooth the heading a little (average of unit vectors)
  let hx = 0;
  let hy = 0;
  for (let k = -3; k <= 3; k++) {
    const a = headingAt(cameraAt(frame + k), frame + k);
    hx += Math.cos(a);
    hy += Math.sin(a);
  }
  const ang = (Math.atan2(hy, hx) * 180) / Math.PI;
  let opacity = 1 - overviewWeight(frame);
  if (s.kind === 'plane') opacity *= interpolate(frame - s.from, [0, 10], [1, 0], clamp);
  if (s.kind === 'outro') opacity = 0;
  const size = 82 * Math.min(1.2, Math.max(0.7, q.k));
  return (
    <div style={{position: 'absolute', left: q.x, top: q.y, transform: `translate(-50%, -50%) rotate(${ang}deg)`, opacity, lineHeight: 0}}>
      <CarIcon size={size} />
    </div>
  );
};

const KmPill: React.FC<{frame: number; cam: Cam}> = ({frame, cam}) => {
  const car = carAt(frame);
  const s = segAt(frame);
  const visible = (1 - overviewWeight(frame)) * (s.kind === 'outro' ? 0 : 1);
  return (
    <div
      style={{
        position: 'absolute',
        left: W / 2,
        top: cam.oy + 118,
        transform: 'translateX(-50%)',
        opacity: visible,
        background: RED,
        color: '#fff',
        fontFamily: FONT,
        fontWeight: 600,
        fontSize: 32,
        padding: '6px 20px',
        borderRadius: 14,
        boxShadow: '0 3px 10px rgba(0,0,0,0.2)',
        border: '2px solid rgba(255,255,255,0.9)',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {Math.min(Math.round(car.km), Math.round(TOTAL_KM))} km
    </div>
  );
};

const Haze: React.FC<{cam: Cam}> = ({cam}) => {
  const w = cam.tilt / TILT;
  return (
    <>
      <AbsoluteFill
        style={{
          opacity: w,
          background:
            'linear-gradient(180deg, #A8D2EE 0%, #BFDDF1 9%, rgba(226,238,245,0.97) 17%, rgba(234,241,245,0.7) 23%, rgba(234,241,245,0) 33%)',
        }}
      />
      {/* soft vignette at the bottom so cards sit on a calm background */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, transparent 72%, rgba(255,255,255,0.35) 100%)'}} />
    </>
  );
};

const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const Snow: React.FC<{frame: number}> = ({frame}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {Array.from({length: 70}, (_, i) => {
      const speed = 1.2 + rand(i) * 2.2;
      const size = 3 + rand(i + 99) * 6;
      const y = ((rand(i + 7) * 2100 + frame * speed) % 2100) - 80;
      const x = rand(i + 3) * W + Math.sin(frame / 30 + i) * 18;
      return (
        <div key={i} style={{position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: 99, background: '#fff', opacity: 0.55 + rand(i + 5) * 0.35, boxShadow: '0 0 4px rgba(255,255,255,0.8)'}} />
      );
    })}
  </AbsoluteFill>
);

// ---------------------------------------------------------------- text
const Title: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();
  const pop = spring({frame: frame - 2, fps, config: {damping: 14}});
  return (
    <div style={{position: 'absolute', top: 168, left: 0, width: W, textAlign: 'center', transform: `translateY(${(1 - pop) * -30}px)`, opacity: pop}}>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 76,
          color: TITLE_BLUE,
          WebkitTextStroke: '12px #fff',
          paintOrder: 'stroke fill',
          letterSpacing: 0.5,
          filter: 'drop-shadow(0 3px 6px rgba(30,60,90,0.18))',
        }}
      >
        Sichuan Winter Trip
      </div>
      <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 34, color: SLATE, textShadow: halo, marginTop: 6, opacity: interpolate(frame, [8, 20, segs[0].dur - 14, segs[0].dur - 2], [0, 1, 1, 0], clamp)}}>
        28 Dec 2026 – 4 Jan 2027 · 8 days
      </div>
    </div>
  );
};

const DayChip: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();
  const s = segAt(frame);
  const day = s.day;
  if (!day) return null;
  // first frame of this day
  const start = segs.find((x) => x.day === day)?.from ?? 0;
  const pop = spring({frame: frame - start, fps, config: {damping: 13, stiffness: 140}});
  const outro = segs[segs.length - 1];
  const fadeOut = interpolate(frame, [outro.from + 4, outro.from + 20], [1, 0], clamp);
  const info = DAYS[day];
  return (
    <div style={{position: 'absolute', top: 278, left: 0, width: W, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: Math.min(pop, fadeOut), transform: `scale(${0.85 + 0.15 * pop})`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, background: NAVY, color: '#fff', borderRadius: 999, padding: '12px 30px', fontFamily: FONT, fontSize: 36, fontWeight: 600, boxShadow: '0 6px 18px rgba(31,42,51,0.28)'}}>
        <span style={{color: '#E8CF9C', letterSpacing: 2}}>DAY {day}</span>
        <span style={{width: 7, height: 7, borderRadius: 9, background: GOLD}} />
        <span style={{fontWeight: 500}}>{info.date}</span>
      </div>
      <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 31, color: SLATE, textShadow: halo, letterSpacing: 0.3}}>{info.route}</div>
    </div>
  );
};

const StopCard: React.FC<{card: Card; local: number; dur: number}> = ({card, local, dur}) => {
  const {fps} = useVideoConfig();
  const pop = spring({frame: local, fps, config: {damping: 13, stiffness: 150}});
  const out = interpolate(local, [dur - 7, dur], [1, 0], clamp);
  const dark = card.kind === 'hotel' || card.kind === 'flight';
  return (
    <div style={{position: 'absolute', left: 0, width: W, bottom: 478, display: 'flex', justifyContent: 'center', opacity: Math.min(pop, out)}}>
      <div
        style={{
          width: 780,
          background: dark ? NAVY : 'rgba(255,255,255,0.97)',
          borderRadius: 34,
          padding: '26px 34px 28px 40px',
          boxShadow: '0 16px 40px rgba(31,42,51,0.25)',
          borderLeft: `10px solid ${GOLD}`,
          transform: `translateY(${(1 - pop) * 60}px) scale(${0.9 + 0.1 * pop})`,
          fontFamily: FONT,
        }}
      >
        {card.time ? (
          <div style={{fontSize: 26, fontWeight: 600, letterSpacing: 2.5, color: dark ? '#E8CF9C' : SLATE, textTransform: 'uppercase'}}>
            {card.kind === 'hotel' ? `Tonight's hotel · ${card.time}` : card.kind === 'flight' ? `Flight · ${card.time}` : card.time}
          </div>
        ) : null}
        <div style={{fontSize: 52, fontWeight: 600, color: dark ? '#fff' : NAVY, lineHeight: 1.12, marginTop: 4}}>{card.title}</div>
        {card.sub ? <div style={{fontSize: 33, fontWeight: 400, color: dark ? '#C9D3DB' : '#55626D', marginTop: 6}}>{card.sub}</div> : null}
        {card.list ? (
          <div style={{marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6}}>
            {card.list.map((item, i) => {
              const p = spring({frame: local - 6 - i * 5, fps, config: {damping: 14}});
              return (
                <div key={item} style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 34, color: '#3C4852', opacity: p, transform: `translateX(${(1 - p) * 30}px)`}}>
                  <div style={{width: 12, height: 12, borderRadius: 99, background: GOLD}} />
                  {item}
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
};

const Cards: React.FC<{frame: number}> = ({frame}) => {
  const s = segAt(frame);
  if (!s.card || s.kind === 'intro') return null;
  return <StopCard card={s.card} local={frame - s.from} dur={s.dur} />;
};

// plane taking off from Tianfu Airport
const planeSeg = segs.find((s) => s.kind === 'plane')!;
const PlaneIcon: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 64 64" style={{overflow: 'visible', filter: 'drop-shadow(0 8px 6px rgba(0,0,0,0.25))'}}>
    <path d="M60 32c0-2.2-1.8-3.5-4-3.5H40L27 8h-6l7 20.5H14L9 22H4l3 10-3 10h5l5-6.5h14L21 56h6l13-20.5h16c2.2 0 4-1.3 4-3.5z" fill="#fff" stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />
  </svg>
);
const Plane: React.FC<{frame: number; cam: Cam}> = ({frame, cam}) => {
  const local = frame - planeSeg.from;
  if (local < 0 || local > planeSeg.dur + 30) return null;
  const start = project(cam, places.tfu);
  const t = interpolate(local, [6, planeSeg.dur + 10], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const end = {x: W + 260, y: 120};
  const x = start.x + (end.x - start.x) * t;
  const y = start.y + (end.y - start.y) * t - Math.sin(t * Math.PI) * 120;
  const ang = (Math.atan2(end.y - start.y - 120 * Math.PI * Math.cos(t * Math.PI), end.x - start.x) * 180) / Math.PI;
  const size = 70 + 120 * t;
  const appear = interpolate(local, [0, 6], [0, 1], clamp);
  return (
    <>
      <svg width={W} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={`M${start.x} ${start.y} Q ${(start.x + x) / 2} ${Math.min(start.y, y) - 60 * t} ${x} ${y}`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeDasharray="2 14" opacity={0.95 * appear} />
      </svg>
      <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${ang}deg)`, opacity: appear}}>
        <PlaneIcon size={size} />
      </div>
    </>
  );
};

const outroSeg = segs[segs.length - 1];
const Outro: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();
  const local = frame - outroSeg.from - 58;
  if (local < 0) return null;
  const pop = spring({frame: local, fps, config: {damping: 13}});
  const km = Math.round(interpolate(local, [0, 34], [0, TOTAL_KM], {...clamp, easing: Easing.out(Easing.cubic)}));
  return (
    <div style={{position: 'absolute', left: 0, width: W, bottom: 478, display: 'flex', justifyContent: 'center', opacity: pop}}>
      <div style={{background: 'rgba(255,255,255,0.97)', borderRadius: 36, padding: '26px 46px', boxShadow: '0 16px 40px rgba(31,42,51,0.22)', textAlign: 'center', fontFamily: FONT, transform: `scale(${0.88 + 0.12 * pop})`}}>
        <div style={{fontSize: 27, letterSpacing: 3, fontWeight: 600, color: SLATE}}>8 DAYS · 7 NIGHTS · ON THE ROAD</div>
        <div style={{fontSize: 96, fontWeight: 600, color: RED, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums'}}>{km} km</div>
        <div style={{fontSize: 30, color: '#55626D'}}>Chengdu · Dujiangyan · Xiling · Bipenggou</div>
      </div>
    </div>
  );
};

const Credit: React.FC = () => (
  <div style={{position: 'absolute', left: 0, width: W, textAlign: 'center', bottom: 438, fontFamily: FONT, fontSize: 17, color: 'rgba(40,50,60,0.55)', textShadow: halo}}>
    Map data © OpenStreetMap contributors · OpenFreeMap · Mapzen terrain
  </div>
);

// ---------------------------------------------------------------- audio
const popFrames = segs.filter((s) => s.card && s.kind !== 'intro').map((s) => s.from);
const dayStarts = Object.keys(DAYS).map((d) => segs.find((s) => s.day === Number(d))!.from);

const Sound: React.FC = () => (
  <>
    <Audio
      src={staticFile('sichuan/music.mp3')}
      volume={(f) => interpolate(f, [0, 8, TOTAL_FRAMES - 40, TOTAL_FRAMES], [0, 0.85, 0.85, 0], clamp)}
    />
    <Sequence from={18} durationInFrames={40}>
      <Audio src={staticFile('audio/whoosh.wav')} volume={0.45} />
    </Sequence>
    {popFrames.map((f) => (
      <Sequence key={'p' + f} from={f} durationInFrames={20}>
        <Audio src={staticFile('audio/pop.wav')} volume={0.4} />
      </Sequence>
    ))}
    {dayStarts.map((f) => (
      <Sequence key={'d' + f} from={f} durationInFrames={30}>
        <Audio src={staticFile('audio/ding.wav')} volume={0.22} />
      </Sequence>
    ))}
    <Sequence from={planeSeg.from + 4} durationInFrames={50}>
      <Audio src={staticFile('audio/whoosh.wav')} volume={0.55} />
    </Sequence>
    <Sequence from={outroSeg.from + 58} durationInFrames={40}>
      <Audio src={staticFile('audio/sparkle.wav')} volume={0.4} />
    </Sequence>
  </>
);

// ---------------------------------------------------------------- main
export const SichuanRoute: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = cameraAt(frame);
  return (
    <AbsoluteFill style={{background: LAND, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: LAND, perspective: `${PERSPECTIVE}px`, perspectiveOrigin: `${W / 2}px ${cam.oy}px`}}>
        <MapPlane cam={cam} />
        <RoutePlane cam={cam} frame={frame} />
      </AbsoluteFill>
      <PlaceLabels cam={cam} frame={frame} />
      <Pins cam={cam} frame={frame} />
      <Haze cam={cam} />
      <CarMarker cam={cam} frame={frame} />
      <KmPill frame={frame} cam={cam} />
      <Plane frame={frame} cam={cam} />
      <Snow frame={frame} />
      <Title frame={frame} />
      <DayChip frame={frame} />
      <Cards frame={frame} />
      <Outro frame={frame} />
      <Credit />
      <Sound />
    </AbsoluteFill>
  );
};
