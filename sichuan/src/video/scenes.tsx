import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {ACCOM, DAY_PHOTOS, Day, TRIP, VIDEO_PHOTOS} from '../data';
import {Icon, transportIcon} from '../components/Icons';
import {LocationMap} from '../components/LocationMap';
import {C, Glass, Grad, KenBurns, KineticText, PhotoCredit, PhotoSequence, Pill, SAFE, SANS, SERIF, Snow, currentPhoto, ease, fadeIn, rise} from './parts';

const W = 1080 - SAFE.left - SAFE.right; // 830px usable width

/* ---------------- 0–5 s: snowfall, peak, title ---------------- */
export const IntroScene: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <AbsoluteFill style={{opacity: fadeIn(f, 0, 30)}}>
        <KenBurns id={VIDEO_PHOTOS.intro} dur={dur} zoom={[1.25, 1.1]} />
      </AbsoluteFill>
      <Grad top={0.75} bottom={0.55} topH={1100} />
      <Snow count={150} />
      <div style={{position: 'absolute', left: SAFE.left, width: W, top: 330, color: '#fff', textAlign: 'left'}}>
        <div style={{fontFamily: SANS, fontSize: 28, fontWeight: 600, letterSpacing: 11, color: '#E9D8B4', opacity: fadeIn(f, 18, 24), textTransform: 'uppercase'}}>{TRIP.option}</div>
        <KineticText text="Sichuan" start={26} style={{fontFamily: SERIF, fontWeight: 600, fontSize: 190, lineHeight: 0.95, marginTop: 18, letterSpacing: 2}} />
        <KineticText text="Winter Trip" start={38} style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 124, lineHeight: 1}} />
        <div style={{width: interpolate(f, [60, 100], [0, 220], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease}), height: 2, background: '#E9D8B4', marginTop: 40}} />
        <div style={{fontFamily: SANS, fontSize: 36, fontWeight: 500, marginTop: 30, opacity: fadeIn(f, 72), transform: `translateY(${rise(f, 72, 20)}px)`}}>{TRIP.dates}</div>
      </div>
      <div style={{position: 'absolute', left: SAFE.left, bottom: SAFE.bottom + 10, opacity: fadeIn(f, 40) * 0.9}}><PhotoCredit id={VIDEO_PHOTOS.intro} /></div>
    </AbsoluteFill>
  );
};

/* ---------------- 5–12 s: route map, dates, 8D7N, nights ---------------- */
export const MapScene: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const prog = interpolate(f, [20, dur - 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: `radial-gradient(120% 80% at 50% 20%, #26323E 0%, ${C.ink} 60%, #11171D 100%)`}}>
      <AbsoluteFill style={{opacity: 0.16}}><KenBurns id={VIDEO_PHOTOS.map} dur={dur} /></AbsoluteFill>
      <Snow count={70} opacity={0.6} />
      <div style={{position: 'absolute', left: SAFE.left, width: W, top: SAFE.top + 10, color: '#fff'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22, opacity: fadeIn(f, 4)}}>
          <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 110, lineHeight: 0.9, color: '#E9D8B4'}}>{TRIP.durationShort}</div>
          <div>
            <div style={{fontFamily: SANS, fontSize: 30, fontWeight: 600, letterSpacing: 2}}>{TRIP.duration}</div>
            <div style={{fontFamily: SANS, fontSize: 28, color: '#B9C7D2', marginTop: 4}}>{TRIP.datesShort}</div>
          </div>
        </div>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 44, marginTop: 26, opacity: fadeIn(f, 14), lineHeight: 1.2}}>
          {TRIP.route.join('  →  ')}
        </div>
      </div>
      <div style={{position: 'absolute', left: SAFE.left - 10, top: 560, opacity: fadeIn(f, 10, 24)}}>
        <LocationMap w={W + 20} h={640} dark progress={prog} labelSize={34} pinScale={1.2} pulse={(f % 45) / 45} />
      </div>
      <div style={{position: 'absolute', left: SAFE.left, width: W, top: 1230, display: 'flex', flexWrap: 'wrap', gap: 12}}>
        {ACCOM.map((a, i) => (
          <div key={i} style={{opacity: fadeIn(f, 60 + i * 12), transform: `translateY(${rise(f, 60 + i * 12, 24)}px)`}}>
            <Pill size={22} gold={a.nights === '—'}>
              <span style={{opacity: 0.75}}>{a.date}</span>
              <span>{a.location.replace('Chengdu – ', '')}</span>
              {a.nights !== '—' && <span style={{color: '#E9D8B4'}}>{a.nights}N</span>}
            </Pill>
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: SAFE.left, top: 1460, fontFamily: SANS, fontSize: 18, color: 'rgba(255,255,255,0.55)', opacity: fadeIn(f, 40)}}>
        Stylised map · not to scale · lines show order of travel, not exact roads
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- Day segments ---------------- */
export const DayScene: React.FC<{d: Day; dur: number}> = ({d, dur}) => {
  const f = useCurrentFrame();
  const ids = DAY_PHOTOS[String(d.day)].video;
  const v = d.video;
  const rowStart = 52;
  const rowGap = Math.min(40, (dur - 150 - rowStart) / v.highlights.length);
  const photoNow = currentPhoto(ids, dur, f);
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.ink} 0%, #16202A 60%, #0F151B 100%)`}} />
      <PhotoSequence ids={ids} dur={dur} windowH={1180} />
      <Grad top={0.78} bottom={0} topH={760} bottomH={0} />
      <Snow count={d.day >= 2 && d.day <= 5 ? 140 : 70} opacity={d.day >= 2 && d.day <= 5 ? 1 : 0.55} />
      {/* header */}
      <div style={{position: 'absolute', left: SAFE.left, width: W, top: SAFE.top + 6, color: '#fff'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18, opacity: fadeIn(f, 2)}}>
          <div style={{fontFamily: SANS, fontSize: 26, fontWeight: 700, letterSpacing: 9, color: '#E9D8B4'}}>DAY {String(d.day).padStart(2, '0')}</div>
          <div style={{width: interpolate(f, [4, 30], [0, 70], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease}), height: 2, background: '#E9D8B4'}} />
          <div style={{fontFamily: SANS, fontSize: 26, fontWeight: 500, letterSpacing: 3, textTransform: 'uppercase'}}>{d.weekday}</div>
        </div>
        <KineticText text={d.date} start={6} style={{fontFamily: SERIF, fontWeight: 600, fontSize: 84, lineHeight: 1, marginTop: 14}} />
        <KineticText text={v.location} start={14} stagger={3} style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 64, lineHeight: 1.08, marginTop: 10, color: '#EAF1F6'}} />
        <div style={{display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 26}}>
          {v.transport.map((t, i) => (
            <div key={t} style={{opacity: fadeIn(f, 26 + i * 6), transform: `translateY(${rise(f, 26 + i * 6, 16)}px)`}}>
              <Pill size={24}><Icon name={transportIcon(t)} size={30} stroke={1.8} />{t}</Pill>
            </div>
          ))}
        </div>
      </div>
      {/* timeline card */}
      <div style={{position: 'absolute', left: SAFE.left, width: W, bottom: SAFE.bottom + 56}}>
        <div style={{opacity: fadeIn(f, 36, 20), transform: `translateY(${rise(f, 36, 20)}px)`, marginBottom: 18}}>
          <Pill gold size={25}><Icon name="snow" size={28} stroke={1.8} />{v.special}</Pill>
        </div>
        <Glass style={{padding: '30px 34px 26px', opacity: fadeIn(f, rowStart - 14, 20)}}>
          <div style={{position: 'relative'}}>
            <div style={{position: 'absolute', left: 183, top: 46, bottom: 46, width: 2, background: 'rgba(255,255,255,0.25)', transformOrigin: 'top',
              transform: `scaleY(${interpolate(f, [rowStart, rowStart + v.highlights.length * rowGap], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})})`}} />
            {v.highlights.map((h, i) => {
              const s = rowStart + i * rowGap;
              return (
                <div key={i} style={{display: 'flex', alignItems: 'center', minHeight: 92, padding: '9px 0', opacity: fadeIn(f, s, 16), transform: `translateX(${rise(f, s, -30, 22)}px)`}}>
                  <div style={{width: 160, textAlign: 'right', fontFamily: SANS, fontWeight: 600, fontSize: 32, color: '#E9D8B4', whiteSpace: 'nowrap'}}>{h.time}</div>
                  <div style={{width: 48, display: 'flex', justifyContent: 'center'}}>
                    <div style={{width: 16, height: 16, borderRadius: 8, background: h.tag ? 'transparent' : '#fff', border: h.tag ? '3px solid #E9D8B4' : 'none', boxSizing: 'border-box'}} />
                  </div>
                  <Icon name={h.icon} size={40} color="#fff" stroke={1.5} style={{marginRight: 16}} />
                  <div style={{flex: 1}}>
                    <div style={{fontFamily: SANS, fontSize: 33, fontWeight: 500, color: '#fff', lineHeight: 1.18}}>{h.text}</div>
                    {h.tag && <div style={{fontFamily: SANS, fontSize: 21, fontWeight: 700, color: '#E9D8B4', letterSpacing: 2.2, textTransform: 'uppercase', marginTop: 4}}>{h.tag}</div>}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{marginTop: 16, paddingTop: 18, borderTop: '1px solid rgba(255,255,255,0.16)', display: 'flex', alignItems: 'center', gap: 16, opacity: fadeIn(f, rowStart + v.highlights.length * rowGap - 6)}}>
            <Icon name={d.hotel ? 'bed' : 'plane'} size={34} color="#E9D8B4" stroke={1.6} />
            <div style={{fontFamily: SERIF, fontSize: 36, fontWeight: 600, color: '#fff', lineHeight: 1.1, flex: 1}}>
              {d.hotel ?? d.footer}
              {d.hotelNameNote && <span style={{fontFamily: SANS, fontSize: 20, fontWeight: 400, color: '#B9C7D2'}}>  · hotel name TBC</span>}
            </div>
            {d.night && <div style={{fontFamily: SANS, fontSize: 22, fontWeight: 600, color: C.ink, background: '#E9D8B4', padding: '6px 16px', borderRadius: 999, whiteSpace: 'nowrap'}}>{d.night}</div>}
          </div>
        </Glass>
      </div>
      <div style={{position: 'absolute', left: SAFE.left, width: W, bottom: SAFE.bottom + 10}}><PhotoCredit id={photoNow} /></div>
    </AbsoluteFill>
  );
};

/* ---------------- Day 8: transfer + flight ---------------- */
export const Day8Scene: React.FC<{d: Day; dur: number}> = ({d, dur}) => {
  const f = useCurrentFrame();
  const ids = DAY_PHOTOS['8'].video;
  const prog = interpolate(f, [70, dur - 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.ink} 0%, #16202A 60%, #0F151B 100%)`}} />
      <PhotoSequence ids={ids} dur={dur} windowH={1180} />
      <Grad top={0.8} bottom={0} topH={760} bottomH={0} />
      <Snow count={50} opacity={0.4} />
      <div style={{position: 'absolute', left: SAFE.left, width: W, top: SAFE.top + 6, color: '#fff'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18, opacity: fadeIn(f, 2)}}>
          <div style={{fontFamily: SANS, fontSize: 26, fontWeight: 700, letterSpacing: 9, color: '#E9D8B4'}}>DAY 08</div>
          <div style={{width: 70, height: 2, background: '#E9D8B4'}} />
          <div style={{fontFamily: SANS, fontSize: 26, fontWeight: 500, letterSpacing: 3, textTransform: 'uppercase'}}>{d.weekday}</div>
        </div>
        <KineticText text={d.date} start={6} style={{fontFamily: SERIF, fontWeight: 600, fontSize: 84, lineHeight: 1, marginTop: 14}} />
        <KineticText text="Homeward" start={14} style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 64, marginTop: 10, color: '#EAF1F6'}} />
        <div style={{display: 'flex', gap: 12, marginTop: 26}}>
          {d.video.transport.map((t, i) => (
            <div key={t} style={{opacity: fadeIn(f, 26 + i * 6)}}><Pill size={24}><Icon name={transportIcon(t)} size={30} stroke={1.8} />{t}</Pill></div>
          ))}
        </div>
      </div>
      <div style={{position: 'absolute', left: SAFE.left, width: W, bottom: SAFE.bottom + 56}}>
        <Glass style={{padding: '34px 36px', opacity: fadeIn(f, 34)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, fontFamily: SANS, fontSize: 30, color: '#fff', opacity: fadeIn(f, 40)}}>
            <span style={{color: '#E9D8B4', fontWeight: 600, width: 150, whiteSpace: 'nowrap'}}>5:00 AM</span>
            <Icon name="car" size={36} color="#fff" stroke={1.5} /> Private transfer to the airport
          </div>
          <div style={{display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 34, color: '#fff'}}>
            <div style={{opacity: fadeIn(f, 54)}}>
              <div style={{fontFamily: SANS, fontSize: 20, letterSpacing: 4, color: '#B9C7D2'}}>DEPART</div>
              <div style={{fontFamily: SERIF, fontSize: 76, fontWeight: 600, lineHeight: 1}}>9:20 AM</div>
              <div style={{fontFamily: SANS, fontSize: 28, marginTop: 6}}>Chengdu</div>
            </div>
            <div style={{textAlign: 'right', opacity: fadeIn(f, 80)}}>
              <div style={{fontFamily: SANS, fontSize: 20, letterSpacing: 4, color: '#B9C7D2'}}>ARRIVE (EST.)</div>
              <div style={{fontFamily: SERIF, fontSize: 76, fontWeight: 600, lineHeight: 1}}>2:10 PM</div>
              <div style={{fontFamily: SANS, fontSize: 28, marginTop: 6}}>Kuala Lumpur</div>
            </div>
          </div>
          <div style={{position: 'relative', height: 60, marginTop: 26}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 29, borderTop: '2px dashed rgba(255,255,255,0.35)'}} />
            <div style={{position: 'absolute', left: 0, top: 29, height: 2, width: `${prog * 100}%`, background: '#E9D8B4'}} />
            <div style={{position: 'absolute', left: `calc(${prog * 100}% - 26px)`, top: 4}}>
              <Icon name="plane" size={52} color="#E9D8B4" stroke={1.5} style={{transform: 'rotate(45deg)'}} />
            </div>
          </div>
        </Glass>
      </div>
      <div style={{position: 'absolute', left: SAFE.left, width: W, bottom: SAFE.bottom + 10}}><PhotoCredit id={currentPhoto(ids, dur, f)} /></div>
    </AbsoluteFill>
  );
};

/* ---------------- closing montage + title ---------------- */
export const OutroScene: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const ids = VIDEO_PHOTOS.outro;
  const montage = 100;
  const titleIn = montage - 10;
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <PhotoSequence ids={ids} dur={montage + 140} xfade={14} />
      <AbsoluteFill style={{background: `rgba(12,18,26,${interpolate(f, [titleIn, titleIn + 40], [0.15, 0.62], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})})`}} />
      <Snow count={160} />
      <div style={{position: 'absolute', left: SAFE.left, width: W, top: 640, color: '#fff', textAlign: 'center'}}>
        <KineticText text="A Winter Journey" start={titleIn} stagger={5} style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 96, lineHeight: 1.05}} />
        <KineticText text="Through Sichuan" start={titleIn + 14} stagger={5} style={{fontFamily: SERIF, fontWeight: 600, fontSize: 112, lineHeight: 1.05}} />
        <div style={{margin: '36px auto 0', width: interpolate(f, [titleIn + 30, titleIn + 70], [0, 200], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease}), height: 2, background: '#E9D8B4'}} />
        <div style={{fontFamily: SANS, fontSize: 30, marginTop: 30, letterSpacing: 2, opacity: fadeIn(f, titleIn + 40)}}>{TRIP.datesShort} · {TRIP.durationShort}</div>
        <div style={{fontFamily: SANS, fontSize: 22, marginTop: 14, letterSpacing: 8, color: '#E9D8B4', opacity: fadeIn(f, titleIn + 50)}}>{TRIP.title} · {TRIP.option}</div>
      </div>
      <div style={{position: 'absolute', left: SAFE.left, width: W, bottom: SAFE.bottom + 10, fontFamily: SANS, fontSize: 18, color: 'rgba(255,255,255,0.6)', lineHeight: 1.4, opacity: fadeIn(f, titleIn + 60)}}>
        Photos: Wikimedia Commons & Flickr contributors (CC BY / CC BY-SA / CC0) — full credits in CREDITS.md. Music: original composition.
      </div>
    </AbsoluteFill>
  );
};
