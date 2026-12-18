import React from 'react';
import {C, SANS, SERIF} from '../theme';
import {Icon, IconName, transportIcon} from './Icons';
import type {Day, Row} from '../data';

/* ---------- TransportBadge ---------- */
export const TransportBadge: React.FC<{label: string; size?: 'sm' | 'md' | 'lg'; dark?: boolean}> = ({label, size = 'md', dark}) => {
  const s = {sm: {fs: 17, ic: 19, px: 11, h: 30}, md: {fs: 19, ic: 22, px: 13, h: 38}, lg: {fs: 30, ic: 34, px: 20, h: 58}}[size];
  const flight = label === 'Flight';
  const fg = dark ? '#fff' : flight ? '#7A5E2C' : C.iceDeep;
  const bg = dark ? 'rgba(255,255,255,0.14)' : flight ? C.champagneSoft : '#EAF2F8';
  const bd = dark ? 'rgba(255,255,255,0.35)' : flight ? '#DCC9A3' : '#C9DBE8';
  return (
    <div style={{display: 'inline-flex', alignItems: 'center', gap: s.px * 0.55, height: s.h, padding: `0 ${s.px}px 0 ${s.px * 0.8}px`,
      borderRadius: s.h / 2, background: bg, border: `1.5px solid ${bd}`, color: fg, fontFamily: SANS, fontWeight: 600,
      fontSize: s.fs, letterSpacing: 0.2, whiteSpace: 'nowrap', backdropFilter: dark ? 'blur(8px)' : undefined}}>
      <Icon name={transportIcon(label)} size={s.ic} stroke={1.8} />
      {label}
    </div>
  );
};

/* ---------- Timeline (posters: full exact schedule) ---------- */
export const Timeline: React.FC<{rows: Row[]; fs?: number; gap?: number}> = ({rows, fs = 25, gap = 9}) => {
  const lh = Math.round(fs * 1.28);
  return (
    <div style={{position: 'relative'}}>
      <div style={{position: 'absolute', left: 247, top: lh / 2, bottom: lh / 2, width: 2, background: C.line}} />
      {rows.map((r, i) => (
        <div key={i} style={{display: 'flex', alignItems: 'flex-start', padding: `${gap / 2}px 0`, position: 'relative'}}>
          <div style={{width: 232, flexShrink: 0, textAlign: 'right', fontFamily: SANS, fontWeight: 600, fontSize: fs - 2,
            color: C.ink, lineHeight: `${lh}px`, fontVariantNumeric: 'tabular-nums', letterSpacing: -0.2, whiteSpace: 'nowrap'}}>
            {r.time}
          </div>
          <div style={{width: 32, flexShrink: 0, display: 'flex', justifyContent: 'center', paddingTop: lh / 2 - 6}}>
            <div style={{width: 12, height: 12, borderRadius: 6, background: r.conditional ? C.snow : C.iceDeep,
              border: r.conditional ? `2.5px solid ${C.champagne}` : 'none', boxSizing: 'border-box'}} />
          </div>
          <div style={{flex: 1, paddingLeft: 12, fontFamily: SANS, fontWeight: 400, fontSize: fs, color: C.inkSoft, lineHeight: `${lh}px`}}>
            <span>{r.activity}</span>
            {r.conditional && (
              <span style={{fontSize: fs - 10, fontWeight: 700, color: '#8A6B33', letterSpacing: 1.4, textTransform: 'uppercase', marginLeft: 10, whiteSpace: 'nowrap'}}>Conditional</span>
            )}
            {r.transport.map((t) => (
              <span key={t} style={{display: 'inline-block', marginLeft: 12, verticalAlign: 'top', height: lh, paddingTop: (lh - 30) / 2, lineHeight: 0}}><TransportBadge label={t} size="sm" /></span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

/* ---------- DayHeader (poster, sits over hero photo) ---------- */
export const DayHeader: React.FC<{d: Day}> = ({d}) => (
  <div style={{color: '#fff', textShadow: '0 2px 18px rgba(10,20,30,0.45)'}}>
    <div style={{display: 'flex', alignItems: 'flex-end', gap: 26}}>
      <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 150, lineHeight: 0.78, letterSpacing: -2, fontVariantNumeric: 'lining-nums', fontFeatureSettings: '"lnum" 1'}}>
        {String(d.day).padStart(2, '0')}
      </div>
      <div style={{paddingBottom: 6}}>
        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 21, letterSpacing: 7, textTransform: 'uppercase', opacity: 0.92}}>
          Day {d.day} · {d.weekday}
        </div>
        <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 46, lineHeight: 1.0, marginTop: 6, fontFeatureSettings: '"lnum" 1'}}>{d.date}</div>
      </div>
    </div>
    <div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 42, marginTop: 18, lineHeight: 1.08}}>
      {d.title}
    </div>
  </div>
);

/* ---------- HotelFooter ---------- */
export const HotelFooter: React.FC<{d: Day}> = ({d}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 20, padding: '20px 30px', background: C.ink, borderRadius: 22, color: '#fff'}}>
    <div style={{width: 58, height: 58, borderRadius: 29, border: '1.5px solid rgba(255,255,255,0.3)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', color: '#E7D6B2'}}>
      <Icon name={d.hotel ? 'bed' : 'plane'} size={30} stroke={1.6} />
    </div>
    <div style={{flex: 1}}>
      <div style={{fontFamily: SANS, fontSize: 17, fontWeight: 600, letterSpacing: 4, textTransform: 'uppercase', color: '#B9C7D2'}}>
        {d.hotel ? 'Hotel tonight' : 'Final day'}
      </div>
      <div style={{fontFamily: SERIF, fontSize: 38, fontWeight: 600, lineHeight: 1.1, marginTop: 2}}>
        {d.hotel ?? d.footer}
        {d.hotelNameNote && (
          <span style={{fontFamily: SANS, fontSize: 18, fontWeight: 400, color: '#B9C7D2', marginLeft: 14, letterSpacing: 0.2}}>
            ({d.hotelNameNote.replace(' in itinerary', '')})
          </span>
        )}
      </div>
    </div>
    {d.night && (
      <div style={{fontFamily: SANS, fontSize: 21, fontWeight: 600, color: C.ink, background: '#E7D6B2', padding: '10px 18px',
        borderRadius: 999, whiteSpace: 'nowrap'}}>{d.night}</div>
    )}
  </div>
);

/* ---------- NoteCard ---------- */
export const NoteCard: React.FC<{text: string; title?: string; icon?: IconName; tone?: 'ice' | 'gold'; fs?: number}> = ({
  text, title = 'Please note', icon = 'info', tone = 'ice', fs = 22,
}) => (
  <div style={{display: 'flex', gap: 18, padding: '18px 24px', borderRadius: 18,
    background: tone === 'gold' ? '#F8F2E6' : '#EDF3F7', border: `1.5px solid ${tone === 'gold' ? '#E5D5B3' : '#D2E0EA'}`}}>
    <Icon name={icon} size={28} color={tone === 'gold' ? C.champagne : C.iceDeep} stroke={1.8} style={{marginTop: 2}} />
    <div style={{fontFamily: SANS, fontSize: fs, lineHeight: 1.38, color: C.inkSoft}}>
      <span style={{fontWeight: 700, color: tone === 'gold' ? '#7A5E2C' : C.iceDeep, letterSpacing: 0.3}}>{title} </span>
      {text}
    </div>
  </div>
);

/* ---------- small helpers ---------- */
export const Eyebrow: React.FC<{children: React.ReactNode; color?: string; size?: number}> = ({children, color = C.iceDeep, size = 18}) => (
  <div style={{fontFamily: SANS, fontWeight: 600, fontSize: size, letterSpacing: size * 0.32, textTransform: 'uppercase', color}}>{children}</div>
);

export const Credit: React.FC<{text: string; color?: string; size?: number}> = ({text, color = C.mist, size = 13}) => (
  <div style={{fontFamily: SANS, fontSize: size, color, lineHeight: 1.35, letterSpacing: 0.1}}>{text}</div>
);
