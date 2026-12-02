import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import captions from '../yellow/captions.json';
import {QCContext, Txt, Deco, useQC} from '../yellow/theme';

/*
 * Skincarehouse editing system (reference study, Dec 2026), Main 01 / Main 02 grammar:
 *  - every graphic enters on its word's onset frame, 0-frame entrance, hard-cut exit
 *  - Rubik 800 capitals, white, one coloured word; captions = one word at a time
 *  - real photos in a 6 px frame; one emoji per beat; no ambient decoration; no music
 *  - everything centred on X = 540 inside the TikTok safe zone (top 223, bottom 1581, rail x>852 from y 538)
 */

const FONT = 'SHRubik';
const EMOJI = '"Noto Color Emoji"';
if (typeof window !== 'undefined' && 'FontFace' in window) {
  const h = delayRender('rubik', {timeoutInMilliseconds: 60000});
  Promise.all(
    [
      ['yellow/assets/Rubik-500.ttf', '500'],
      ['yellow/assets/Rubik-800.ttf', '800'],
    ].map(([f, w]) => new FontFace(FONT, `url(${staticFile(f)})`, {weight: w}).load().then((ff) => document.fonts.add(ff))),
  )
    .then(() => continueRender(h))
    .catch(() => continueRender(h));
}

export const TEST_DURATION = 242; // 0.00-8.07 s: shot 1 + shot 2, untouched speech
const CX = 540;
const YELLOW = '#F6D23A';
const RED = '#C8232C';
const f = (s: number) => Math.round(s * 30);
const on = (t: number, a: number, b: number) => t >= a - 1 / 60 && t < b - 1 / 60;

/* ---------------- beats (seconds = word onsets from Whisper, verified) ---------------- */
const PUNCH: [number, number][] = [[7.28, 8.07]]; // "boleh je tau"
const WALL: [number, number] = [5.64, 6.56]; // "air kosong" -> water-drop wall behind her
const PHOTO: [number, number] = [6.56, 8.07]; // glass of water, framed, above the head
const POPS = [0.0, 2.1, 2.8, 5.64, 6.56, 7.28];

/* ---------------- shared text styles ---------------- */
const heavy = (size: number, color = '#fff'): React.CSSProperties => ({
  fontFamily: `${FONT}, ${EMOJI}`,
  fontWeight: 800,
  fontSize: size,
  lineHeight: 1.0,
  letterSpacing: '0.01em',
  textTransform: 'uppercase',
  color,
  WebkitTextStroke: '6px rgba(20,18,16,0.55)',
  paintOrder: 'stroke fill',
  textShadow: '0 4px 12px rgba(0,0,0,0.45)',
  whiteSpace: 'nowrap',
});

const Row: React.FC<{top: number; width: number; children: React.ReactNode}> = ({top, width, children}) => (
  <div style={{position: 'absolute', top, left: CX - width / 2, width, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>{children}</div>
);

/* ---------------- layer 1: footage with hard punch-in ---------------- */
const Footage: React.FC = () => {
  const t = useCurrentFrame() / 30;
  if (useQC()) return <AbsoluteFill style={{background: '#000'}} />;
  const z = PUNCH.some(([a, b]) => on(t, a, b)) ? 1.15 : 1;
  return (
    <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 34%'}}>
      <OffthreadVideo src={staticFile('yellow/main.mp4')} muted style={{width: 1080, height: 1920}} />
    </AbsoluteFill>
  );
};

/* ---------------- layer 2 + 4: contextual background (emoji wall) + speaker matte ---------------- */
const DropWall: React.FC = () => {
  const t = useCurrentFrame() / 30;
  if (useQC() || !on(t, ...WALL)) return null;
  const cells = [];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 5; c++) cells.push([c * 230 + (r % 2 ? 115 : 0) - 40, r * 225 - 30]);
  return (
    <AbsoluteFill>
      {cells.map(([x, y], i) => (
        <div key={i} style={{position: 'absolute', left: x, top: y, fontFamily: EMOJI, fontSize: 150, lineHeight: 1}}>💧</div>
      ))}
    </AbsoluteFill>
  );
};
const Matte: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  if (useQC() || !on(t, ...WALL)) return null;
  return (
    <AbsoluteFill>
      <Img src={staticFile(`yellow/cut/c_${String(frame).padStart(4, '0')}.webp`)} style={{width: 1080, height: 1920}} />
    </AbsoluteFill>
  );
};

/* ---------------- layer 5: top zone (hook, emoji, framed photo) ---------------- */
const TopZone: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <>
      {on(t, 0, 2.8) && (
        <Row top={236} width={900}>
          <Txt style={heavy(104, YELLOW)}>Yellow OTMS</Txt>
          {t >= 2.1 - 1 / 60 && <Txt style={heavy(104)}>+ air biasa?</Txt>}
        </Row>
      )}
      {on(t, 2.8, 3.47) && (
        <Row top={236} width={900}>
          {/* text alone is centred on X=540; the emoji hangs off its right end (Main 01: emoji beside, not inside, the centred text) */}
          <div style={{position: 'relative'}}>
            <Txt style={heavy(104)}>Boleh ke?</Txt>
            <Deco style={{position: 'absolute', left: '100%', top: -6, marginLeft: 14, fontFamily: EMOJI, fontSize: 110, lineHeight: 1}}>🤔</Deco>
          </div>
        </Row>
      )}
      {on(t, ...PHOTO) && (
        <Deco style={{position: 'absolute', top: 236, left: CX - 300, width: 600, height: 338, border: '6px solid #fff', boxShadow: '0 6px 18px rgba(0,0,0,0.35)', overflow: 'hidden', background: '#fff'}}>
          <Img src={staticFile('yellow/assets/water.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 55%'}} />
        </Deco>
      )}
    </>
  );
};

/* ---------------- layer 7: chest info block ---------------- */
const ChestBlock: React.FC = () => {
  const t = useCurrentFrame() / 30;
  if (!on(t, 5.64, 8.07)) return null;
  return (
    <Row top={1196} width={600}>
      <Txt style={{...heavy(68), WebkitTextStroke: `10px ${RED}`, textShadow: '0 3px 8px rgba(0,0,0,0.35)'}}>#1 Air kosong</Txt>
      {t >= 7.28 - 1 / 60 && (
        <Txt style={{fontFamily: `${FONT}, ${EMOJI}`, fontWeight: 500, fontSize: 56, lineHeight: 1.2, color: '#fff', marginTop: 10, textShadow: '0 2px 3px rgba(0,0,0,0.6), 0 4px 14px rgba(0,0,0,0.45)', whiteSpace: 'nowrap'}}>
          ✅ boleh je tau!
        </Txt>
      )}
    </Row>
  );
};

/* ---------------- layer 8: one-word captions ---------------- */
type W = {text: string; start: number; end: number};
const WORDS: W[] = (captions as {words: W[]}[]).flatMap((c) => c.words);
const Caption: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const i = WORDS.findIndex((w, k) => t >= w.start - 1 / 30 && t < Math.min(WORDS[k + 1]?.start ?? 99, w.end + 0.35) - 1 / 30);
  if (i < 0) return null;
  return (
    <div style={{position: 'absolute', top: 1520 - 30, left: CX - 300, width: 600, display: 'flex', justifyContent: 'center'}}>
      <Txt style={{...heavy(50), letterSpacing: '0.04em', WebkitTextStroke: '6px #1a1a1a', textShadow: '0 3px 8px rgba(0,0,0,0.4)', lineHeight: 1.2}}>{WORDS[i].text}</Txt>
    </div>
  );
};

/* ---------------- audio: voice + one soft pop per graphic entrance, no music ---------------- */
const Sound: React.FC = () => (
  <>
    <Audio src={staticFile('yellow/voice.wav')} />
    {POPS.map((s, i) => (
      <Sequence key={i} from={f(s)} durationInFrames={20} layout="none">
        <Audio src={staticFile('audio/pop.wav')} volume={0.12} />
      </Sequence>
    ))}
  </>
);

export const OtmsTest: React.FC<{qc?: boolean}> = ({qc = false}) => (
  <QCContext.Provider value={qc}>
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Footage />
      <DropWall />
      <Matte />
      <TopZone />
      <ChestBlock />
      <Caption />
      {!qc && <Sound />}
    </AbsoluteFill>
  </QCContext.Provider>
);
