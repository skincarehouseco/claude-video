import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, SANS, SERIF} from '../theme';
import {ESSENTIALS, ESSENTIALS_PHOTO, OPTIONALS, TRIP, creditLine} from '../data';
import {Photo} from '../components/Photo';
import {Credit, Eyebrow} from '../components/ui';
import {Icon, IconName} from '../components/Icons';
import {Fonts} from '../fonts';

const ICONS: Record<string, IconName> = {
  transport: 'car', winter: 'thermo', topmountain: 'cablecar', prices: 'coin', halal: 'food', altitude: 'altitude', prayer: 'prayer',
};
const ORDER = ['winter', 'transport', 'halal', 'prayer', 'altitude', 'topmountain', 'prices'];

export const EssentialsPoster: React.FC = () => {
  const items = ORDER.map((k) => ESSENTIALS.find((e) => e.key === k)!);
  return (
    <AbsoluteFill style={{background: C.snow}}>
      <Fonts />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 300}}>
        <Photo id={ESSENTIALS_PHOTO} style={{width: '100%', height: '100%'}} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(14,22,30,0.5) 0%, rgba(14,22,30,0.25) 50%, rgba(14,22,30,0.7) 100%)'}} />
        <div style={{position: 'absolute', left: 56, top: 40, fontFamily: SANS, fontWeight: 600, fontSize: 17, letterSpacing: 5, textTransform: 'uppercase', color: '#fff'}}>
          {TRIP.title} · {TRIP.option}
        </div>
        <div style={{position: 'absolute', left: 56, bottom: 36, color: '#fff'}}>
          <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 84, lineHeight: 0.95}}>Travel Essentials</div>
          <div style={{fontFamily: SANS, fontSize: 22, marginTop: 12, opacity: 0.92}}>Travel notes & checklist · {TRIP.datesShort}</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 48, right: 48, top: 326, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14}}>
        {items.map((e) => (
          <div key={e.key} style={{background: '#fff', borderRadius: 20, border: `1.5px solid ${C.line}`, padding: '18px 20px', display: 'flex', gap: 14,
            gridColumn: e.key === 'prices' ? '1 / span 2' : undefined}}>
            <div style={{width: 48, height: 48, borderRadius: 24, background: '#EAF2F8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
              <Icon name={ICONS[e.key]} size={27} color={C.iceDeep} stroke={1.7} />
            </div>
            <div>
              <div style={{fontFamily: SERIF, fontSize: 30, fontWeight: 700, color: C.ink, lineHeight: 1.05}}>{e.title}</div>
              <div style={{fontFamily: SANS, fontSize: 19.5, lineHeight: 1.38, color: C.inkSoft, marginTop: 6}}>{e.text}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 48, right: 48, bottom: 40, background: '#F8F2E6', border: '1.5px solid #E5D5B3', borderRadius: 20, padding: '18px 22px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
          <Icon name="alert" size={24} color={C.champagne} stroke={1.8} />
          <Eyebrow size={16} color="#7A5E2C">Optional & conditional activities — not guaranteed inclusions</Eyebrow>
        </div>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 22, rowGap: 6, marginTop: 10}}>
          {OPTIONALS.map((o) => (
            <div key={o.day} style={{fontFamily: SANS, fontSize: 17.5, lineHeight: 1.36, color: C.inkSoft}}>
              <span style={{fontWeight: 700, color: '#7A5E2C'}}>Day {o.day} · </span>{o.text}
            </div>
          ))}
        </div>
      </div>
      <div style={{position: 'absolute', left: 48, right: 48, bottom: 14}}>
        <Credit text={creditLine([ESSENTIALS_PHOTO])} size={11} />
      </div>
    </AbsoluteFill>
  );
};
