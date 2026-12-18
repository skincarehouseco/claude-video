import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, SANS, SERIF} from '../theme';
import {ACCOM, COVER, PHOTOS, TRIP, creditLine} from '../data';
import {Photo} from '../components/Photo';
import {LocationMap} from '../components/LocationMap';
import {Credit, Eyebrow} from '../components/ui';
import {Icon} from '../components/Icons';
import {Fonts} from '../fonts';

export const CoverPoster: React.FC = () => {
  const ids = [COVER.hero, ...COVER.highlights.map((h) => h.photo)];
  return (
    <AbsoluteFill style={{background: C.snow}}>
      <Fonts />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 600}}>
        <Photo id={COVER.hero} style={{width: '100%', height: '100%'}} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(14,22,30,0.55) 0%, rgba(14,22,30,0.12) 45%, rgba(247,249,251,0) 70%, rgba(247,249,251,1) 100%)'}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 64, textAlign: 'center', color: '#fff', textShadow: '0 2px 22px rgba(10,20,30,0.5)'}}>
        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 20, letterSpacing: 9, textTransform: 'uppercase', opacity: 0.95}}>{TRIP.option} · {TRIP.tagline}</div>
        <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 104, lineHeight: 0.95, marginTop: 22, letterSpacing: 2}}>Sichuan</div>
        <div style={{fontFamily: SERIF, fontWeight: 500, fontStyle: 'italic', fontSize: 64, lineHeight: 1, marginTop: 2}}>Winter Trip</div>
        <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, marginTop: 26, fontFamily: SANS, fontSize: 24, fontWeight: 500, letterSpacing: 1}}>
          <span>{TRIP.dates}</span>
          <span style={{width: 6, height: 6, borderRadius: 3, background: '#E7D6B2'}} />
          <span style={{fontWeight: 700}}>{TRIP.duration}</span>
        </div>
      </div>

      {/* map + hotel nights */}
      <div style={{position: 'absolute', left: 48, right: 48, top: 452, height: 560, display: 'flex', gap: 22}}>
        <div style={{width: 560, background: 'rgba(255,255,255,0.86)', borderRadius: 26, border: `1.5px solid ${C.line}`, boxShadow: '0 18px 50px rgba(30,50,70,0.12)', padding: '24px 26px 16px', position: 'relative', overflow: 'hidden'}}>
          <Eyebrow size={16}>The Route</Eyebrow>
          <div style={{position: 'absolute', left: 6, top: 52}}>
            <LocationMap w={548} h={440} labelSize={23} />
          </div>
          <div style={{position: 'absolute', left: 26, bottom: 14, fontFamily: SANS, fontSize: 13, color: C.mist}}>Stylised map · not to scale · lines indicate order of travel, not exact roads</div>
        </div>
        <div style={{flex: 1, background: C.ink, borderRadius: 26, padding: '24px 26px', color: '#fff', display: 'flex', flexDirection: 'column'}}>
          <Eyebrow size={16} color="#E7D6B2">Where we sleep</Eyebrow>
          <div style={{marginTop: 14, display: 'flex', flexDirection: 'column'}}>
            {ACCOM.map((a, i) => (
              <div key={i} style={{padding: '13px 0', borderBottom: i < ACCOM.length - 1 ? '1px solid rgba(255,255,255,0.14)' : 'none', display: 'flex', gap: 12}}>
                <div style={{flex: 1}}>
                  <div style={{fontFamily: SANS, fontSize: 16, fontWeight: 600, color: '#9FB3C3', letterSpacing: 1.5, textTransform: 'uppercase'}}>{a.date}</div>
                  <div style={{fontFamily: SERIF, fontSize: 27, fontWeight: 600, lineHeight: 1.08, marginTop: 3}}>{a.location}</div>
                </div>
                <div style={{textAlign: 'right', minWidth: 54}}>
                  <div style={{fontFamily: SERIF, fontSize: 40, fontWeight: 600, lineHeight: 1, color: '#E7D6B2'}}>{a.nights}</div>
                  <div style={{fontFamily: SANS, fontSize: 13, color: '#9FB3C3', letterSpacing: 1, textTransform: 'uppercase', marginTop: 2}}>{a.nights === '—' ? 'flight' : a.nights === '1' ? 'night' : 'nights'}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* route line */}
      <div style={{position: 'absolute', left: 48, right: 48, top: 1034, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontFamily: SERIF, fontSize: 30, fontWeight: 600, color: C.ink}}>
        {TRIP.route.map((r, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span style={{color: C.champagne, fontFamily: SANS, fontSize: 22}}>→</span>}
            <span>{r}</span>
          </React.Fragment>
        ))}
      </div>

      {/* highlights */}
      <div style={{position: 'absolute', left: 48, right: 48, top: 1094, display: 'flex', gap: 16}}>
        {COVER.highlights.map((h) => (
          <div key={h.photo} style={{flex: 1, position: 'relative', height: 150, borderRadius: 18, overflow: 'hidden'}}>
            <Photo id={h.photo} label style={{width: '100%', height: '100%'}} />
            <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(12,20,28,0.72) 100%)'}} />
            <div style={{position: 'absolute', left: 14, right: 10, bottom: 11, color: '#fff'}}>
              <div style={{fontFamily: SANS, fontSize: 13, fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', opacity: 0.85}}>{h.day}</div>
              <div style={{fontFamily: SERIF, fontSize: 25, fontWeight: 600, lineHeight: 1.05}}>{h.label}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 48, right: 48, top: 1262, display: 'flex', gap: 12, alignItems: 'flex-start'}}>
        <Icon name="peak" size={22} color={C.champagne} stroke={1.8} />
        <div style={{fontFamily: SANS, fontSize: 16, lineHeight: 1.35, color: C.inkSoft}}>{TRIP.planningChange}</div>
      </div>
      <div style={{position: 'absolute', left: 48, right: 48, bottom: 14}}>
        <Credit text={creditLine(ids)} size={11} />
      </div>
    </AbsoluteFill>
  );
};

export const coverPhotoPlaces = () => Object.keys(PHOTOS);
