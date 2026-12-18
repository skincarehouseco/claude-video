import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, SANS, SERIF} from '../theme';
import {DAY_PHOTOS, Day, PHOTOS, TRIP, creditLine} from '../data';
import {Photo} from '../components/Photo';
import {Credit, DayHeader, HotelFooter, NoteCard, Timeline} from '../components/ui';
import {Fonts} from '../fonts';
import {Icon} from '../components/Icons';

// Day 8 summary built only from the PDF's Day 8 rows (9:20 AM departure, 2:10 PM estimated arrival).
const FlightCard: React.FC = () => (
  <div style={{marginTop: 34, background: '#fff', border: `1.5px solid ${C.line}`, borderRadius: 24, padding: '30px 40px', display: 'flex', alignItems: 'center', gap: 28}}>
    <div style={{flex: 1}}>
      <div style={{fontFamily: SANS, fontSize: 16, fontWeight: 600, letterSpacing: 4, color: C.mist, textTransform: 'uppercase'}}>Depart</div>
      <div style={{fontFamily: SERIF, fontSize: 54, fontWeight: 600, color: C.ink, lineHeight: 1.05}}>9:20 AM</div>
      <div style={{fontFamily: SANS, fontSize: 21, color: C.inkSoft, marginTop: 4}}>Chengdu</div>
    </div>
    <div style={{flex: 1.2, display: 'flex', alignItems: 'center', gap: 12, color: C.champagne}}>
      <div style={{flex: 1, height: 0, borderTop: `2px dashed ${C.iceMid}`}} />
      <Icon name="plane" size={44} stroke={1.5} style={{transform: 'rotate(45deg)'}} />
      <div style={{flex: 1, height: 0, borderTop: `2px dashed ${C.iceMid}`}} />
    </div>
    <div style={{flex: 1, textAlign: 'right'}}>
      <div style={{fontFamily: SANS, fontSize: 16, fontWeight: 600, letterSpacing: 4, color: C.mist, textTransform: 'uppercase'}}>Arrive (est.)</div>
      <div style={{fontFamily: SERIF, fontSize: 54, fontWeight: 600, color: C.ink, lineHeight: 1.05}}>2:10 PM</div>
      <div style={{fontFamily: SANS, fontSize: 21, color: C.inkSoft, marginTop: 4}}>Kuala Lumpur</div>
    </div>
  </div>
);

export type PosterLayout = {hero: number; fs: number; gap: number; noteFs: number; photoLeft: number; headerWidth: number; thumbs: number; thumbW: number};
export const DEFAULT_LAYOUT: PosterLayout = {hero: 400, fs: 25, gap: 8, noteFs: 20, photoLeft: 380, headerWidth: 520, thumbs: 2, thumbW: 150};

export const DayPoster: React.FC<{d: Day; layout?: Partial<PosterLayout>; part?: string}> = ({d, layout, part}) => {
  const L = {...DEFAULT_LAYOUT, ...layout};
  const ph = DAY_PHOTOS[String(d.day)];
  const ids = [ph.hero, ...ph.support.slice(0, L.thumbs)];
  return (
    <AbsoluteFill style={{background: C.snow}}>
      <Fonts />
      {/* hero: photo on the right, ink panel on the left so type never sits on the subject */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: L.hero, background: C.ink, overflow: 'hidden'}}>
        <Photo id={ph.hero} label tagSize={13} style={{position: 'absolute', left: L.photoLeft, top: 0, right: 0, bottom: 0}} />
        <div style={{position: 'absolute', left: L.photoLeft - 2, top: 0, bottom: 0, width: 300,
          background: `linear-gradient(90deg, ${C.ink} 0%, rgba(29,36,44,0.75) 40%, rgba(29,36,44,0) 100%)`}} />
        <div style={{position: 'absolute', left: 56, top: 40, display: 'flex', alignItems: 'center', gap: 14, color: '#fff'}}>
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 16, letterSpacing: 5, textTransform: 'uppercase'}}>{TRIP.title}</div>
          <div style={{width: 24, height: 1.5, background: '#E7D6B2'}} />
          <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 16, letterSpacing: 5, textTransform: 'uppercase', color: '#E7D6B2'}}>{TRIP.option}</div>
        </div>
        <div style={{position: 'absolute', left: 56, width: L.headerWidth, bottom: 38}}>
          <DayHeader d={d} />
        </div>
        {part && (
          <div style={{position: 'absolute', right: 40, top: 36, fontFamily: SANS, fontSize: 18, fontWeight: 600, color: '#fff', letterSpacing: 3,
            textTransform: 'uppercase', background: 'rgba(20,28,36,0.55)', padding: '8px 14px', borderRadius: 999}}>{part}</div>
        )}
      </div>
      {/* body */}
      <div style={{position: 'absolute', left: 56, right: 56, top: L.hero + 24, bottom: 22, display: 'flex', flexDirection: 'column'}}>
        <Timeline rows={d.schedule} fs={L.fs} gap={L.gap} />
        {d.day === 8 && <FlightCard />}
        <div style={{flex: 1}} />
        <div style={{display: 'flex', flexDirection: 'column', gap: 12}}>
          {d.conditionNote && <NoteCard text={d.conditionNote} title="Optional / conditional:" icon="alert" tone="gold" fs={L.noteFs} />}
          <div style={{display: 'flex', gap: 12, alignItems: 'stretch'}}>
            <div style={{flex: 1, display: 'flex'}}><div style={{flex: 1}}><NoteCard text={d.note} title="Please note:" fs={L.noteFs} /></div></div>
            {ph.support.slice(0, L.thumbs).map((id) => (
              <div key={id} style={{width: L.thumbW, position: 'relative', borderRadius: 16, overflow: 'hidden', minHeight: 112}}>
                <Photo id={id} label tagSize={10} style={{position: 'absolute', inset: 0}} />
                <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(10,18,26,0.75) 100%)'}} />
                <div style={{position: 'absolute', left: 9, right: 7, bottom: 7, fontFamily: SANS, fontSize: 13, fontWeight: 600, color: '#fff', lineHeight: 1.15}}>{PHOTOS[id].place}</div>
              </div>
            ))}
          </div>
          <HotelFooter d={d} />
          <Credit text={creditLine(ids)} size={11.5} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
