import React from 'react';
import {Easing} from 'remotion';
import {CHAPTERS, T, isManual, travel} from './journey';
import {ACCENT, FONT, Flag, INK, SCRIPT, SOFT, fmt, inOut, ramp} from './style';

const {totals} = travel;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const shadow = '0 2px 22px rgba(0,0,0,.55)';
const Block: React.FC<{o: number; top: number; children: React.ReactNode; style?: React.CSSProperties; rise?: number}> = ({o, top, children, style, rise = 34}) =>
  o <= 0.005 ? null : <div style={{position: 'absolute', left: 170, width: 740, top, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * rise}px)`, fontFamily: FONT, color: INK, ...style}}>{children}</div>;
const Num: React.FC<{v: number; size: number; style?: React.CSSProperties}> = ({v, size, style}) => <span style={{fontSize: size, fontWeight: 760, letterSpacing: -size * 0.045, fontVariantNumeric: 'tabular-nums', lineHeight: 1, ...style}}>{fmt(v)}</span>;
const Label: React.FC<{children: React.ReactNode; size?: number}> = ({children, size = 40}) => <div style={{fontSize: size, fontWeight: 560, letterSpacing: -0.5, lineHeight: 1.25}}>{children}</div>;
const count = (t: number, a: number, v: number, d = 1.1) => Math.round(v * ramp(t, a, a + d, Easing.out(Easing.cubic)));

export const Opening: React.FC<{t: number}> = ({t}) => {
  const out = 1 - ramp(t, 2.75, 3.25, Easing.in(Easing.quad));
  const w = (a: number) => ramp(t, a, a + 0.55);
  if (out <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 120, width: 840, top: 215, textAlign: 'center', opacity: out, transform: `translateY(${(1 - out) * -50}px)`, color: INK, fontFamily: FONT}}>
      <div style={{fontFamily: SCRIPT, fontSize: 104, lineHeight: 1, color: ACCENT, opacity: w(0.05), transform: `rotate(-4deg) translateY(${(1 - w(0.05)) * 20}px)`}}>my 2026</div>
      <div style={{fontSize: 132, fontWeight: 800, letterSpacing: -6, lineHeight: 0.96, marginTop: 6, textShadow: shadow}}>
        {['Travel', 'Wrapped'].map((s, i) => <div key={s} style={{opacity: w(0.28 + i * 0.16), transform: `translateY(${(1 - w(0.28 + i * 0.16)) * 46}px)`}}>{s}</div>)}
      </div>
    </div>
  );
};

export const JourneyHud: React.FC<{t: number}> = ({t}) => {
  const o = inOut(t, T.journey + 0.1, T.countries, 0.4, 0.35);
  if (o <= 0.005) return null;
  const cur = [...CHAPTERS].reverse().find((c) => t >= c.t - 0.25);
  const month = cur?.leg.month ?? 'Jan', mi = MONTHS.indexOf(month);
  const since = cur ? ramp(t, cur.t - 0.25, cur.t + 0.2) : 1;
  const prev = cur ? CHAPTERS[CHAPTERS.indexOf(cur) - 1] : undefined;
  const fresh = Boolean(prev) && prev!.leg.month !== month;
  const head = (prev ? MONTHS.indexOf(prev.leg.month) : 0) * (1 - since) + mi * since;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o, fontFamily: FONT, color: INK}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 430, background: 'linear-gradient(rgba(20,21,25,.72),rgba(20,21,25,0))'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1130, height: 500, background: 'radial-gradient(closest-side, rgba(8,14,28,.55), rgba(8,14,28,0))'}} />
      <div style={{position: 'absolute', left: 170, width: 740, top: 168, textAlign: 'center'}}>
        <div style={{fontSize: 92, fontWeight: 780, letterSpacing: -4, lineHeight: 1, textShadow: shadow, opacity: fresh ? since : 1, transform: `translateY(${fresh ? (1 - since) * 22 : 0}px)`}}>{month} <span style={{fontWeight: 400, color: SOFT}}>2026</span></div>
        <div style={{position: 'relative', height: 10, margin: '26px 70px 0'}}>
          {MONTHS.map((m, i) => <div key={m} style={{position: 'absolute', left: `${(i / 11) * 100}%`, top: 0, width: 10, height: 10, marginLeft: -5, borderRadius: 5, background: i <= head + 0.05 ? ACCENT : 'rgba(255,255,255,.42)'}} />)}
          <div style={{position: 'absolute', left: 0, top: 3, height: 4, width: `${(head / 11) * 100}%`, background: ACCENT, borderRadius: 2}} />
        </div>
      </div>
      {CHAPTERS.map((c, i) => {
        const end = CHAPTERS[i + 1] ? CHAPTERS[i + 1].t - 0.02 : T.countries;
        const same = CHAPTERS[i - 1]?.place.iso === c.place.iso, sameNext = CHAPTERS[i + 1]?.place.iso === c.place.iso;
        const wipe = same ? 1 : ramp(t, c.t, c.t + 0.4), gone = sameNext ? (t >= CHAPTERS[i + 1].t ? 1 : 0) : ramp(t, end - 0.22, end);
        if (t < c.t || gone >= 1) return null;
        const mask = `linear-gradient(90deg, transparent ${gone * 120 - 20}%, #000 ${gone * 120}%, #000 ${wipe * 120 - 20}%, transparent ${wipe * 120}%)`;
        return (
          <div key={i} style={{position: 'absolute', left: 170, width: 740, top: 1296, textAlign: 'center', textShadow: shadow}}>
            {c.leg.km ? <div style={{fontSize: 46, fontWeight: 640, letterSpacing: -1, fontVariantNumeric: 'tabular-nums', opacity: Math.min(ramp(t, c.t + 0.05, c.t + 0.3), 1 - gone), marginBottom: 18}}>+{fmt(count(t, c.t, c.leg.km, 0.5))} <span style={{fontSize: 30, color: SOFT}}>km</span></div> : <div style={{height: 74}} />}
            <div style={{display: 'inline-flex', alignItems: 'center', gap: 20, fontSize: 64, fontWeight: 680, letterSpacing: -2, lineHeight: 1.15, padding: '0 20px', WebkitMaskImage: mask, maskImage: mask}}><Flag iso={c.place.iso} h={46} />{c.place.country}</div>
          </div>
        );
      })}
    </div>
  );
};

const byCountry = [...new Set(travel.destinations.map((d) => d.iso))].map((iso) => ({iso, country: travel.destinations.find((d) => d.iso === iso)!.country, cities: travel.destinations.filter((d) => d.iso === iso).map((d) => d.name)}));

export const Stats: React.FC<{t: number}> = ({t}) => {
  const a = inOut(t, T.countries + 0.35, T.flights + 0.15), b = inOut(t, T.flights + 0.15, T.trips + 0.1), c = inOut(t, T.trips + 0.15, T.overview + 0.1);
  const max = Math.max(...travel.flights.map((f) => f.km));
  return (
    <>
      <Block o={a} top={1075}>
        <div style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 24}}><Num v={count(t, T.countries + 0.4, totals.countries, 0.9)} size={210} /><span style={{fontSize: 76, fontWeight: 680, letterSpacing: -3}}>countries</span></div>
        <div style={{color: SOFT, marginTop: 8}}><Label size={36}>{totals.countriesAbroad} abroad, plus Malaysia</Label></div>
        <div style={{display: 'flex', justifyContent: 'center', gap: 16, marginTop: 34}}>{byCountry.map((x, i) => { const k = ramp(t, T.countries + 0.5 + i * 0.13, T.countries + 0.85 + i * 0.13); return <Flag key={x.iso} iso={x.iso} h={54} style={{opacity: k, transform: `translateY(${(1 - k) * 20}px)`}} />; })}</div>
      </Block>
      <Block o={b} top={1052}>
        <div><Num v={count(t, T.flights + 0.2, totals.recordedFlightKm)} size={148} /><span style={{fontSize: 56, fontWeight: 640, marginLeft: 14, color: SOFT}}>km</span></div>
        <div style={{marginTop: 22}}><Label size={36}>flown on {totals.recordedFlights} flights Google recorded</Label></div>
        <div style={{marginTop: 26, textAlign: 'left', fontSize: 29, fontWeight: 560}}>
          {travel.flights.map((f, i) => { const k = ramp(t, T.flights + 0.45 + i * 0.12, T.flights + 1.15 + i * 0.12); return (
            <div key={i} style={{display: 'grid', gridTemplateColumns: '322px 1fr 86px', alignItems: 'center', gap: 16, height: 50, opacity: Math.min(1, k * 2)}}>
              <span style={{whiteSpace: 'nowrap', letterSpacing: -0.8}}>{f.from} → {f.to}</span>
              <span style={{height: 12, borderRadius: 6, width: `${(f.km / max) * 100 * k}%`, background: ACCENT}} />
              <span style={{textAlign: 'right', fontVariantNumeric: 'tabular-nums'}}>{fmt(f.km * k)}</span>
            </div>); })}
        </div>
      </Block>
      <Block o={c} top={1078}>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr'}}>
          <div><Num v={count(t, T.trips + 0.2, totals.tripsAbroad, 0.9)} size={170} /><Label size={38}>trips abroad</Label></div>
          <div style={{borderLeft: '2px solid rgba(255,255,255,.18)'}}><Num v={count(t, T.trips + 0.35, totals.uniquePlaces, 0.9)} size={170} /><Label size={38}>unique places</Label></div>
        </div>
        <div style={{display: 'flex', justifyContent: 'center', gap: 10, marginTop: 40}}>{travel.tripsAbroad.map((x, i) => { const k = ramp(t, T.trips + 0.4 + i * 0.07, T.trips + 0.7 + i * 0.07); return <Flag key={i} iso={x.countries[0]} h={36} style={{opacity: k, transform: `scale(${0.5 + 0.5 * k})`}} />; })}</div>
        <div style={{color: SOFT, marginTop: 30}}><Label size={31}>Places: {totals.visits} visits up to 1 Nov, {totals.visits - totals.uniquePlaces} of them repeats</Label></div>
      </Block>
    </>
  );
};

export const Overview: React.FC<{t: number}> = ({t}) => {
  const o = inOut(t, T.overview + 0.2, T.timeline + 0.1);
  return (
    <Block o={o} top={225}>
      <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 22}}><Num v={count(t, T.overview + 0.25, totals.cities, 0.8)} size={170} /><span style={{fontSize: 62, fontWeight: 680, letterSpacing: -2.4}}>cities &amp; islands</span></div>
      <div style={{marginTop: 48, textAlign: 'left'}}>
        {byCountry.map((x, i) => { const k = ramp(t, T.overview + 0.4 + i * 0.09, T.overview + 0.85 + i * 0.09); return (
          <div key={x.iso} style={{display: 'flex', gap: 28, alignItems: 'center', height: 128, borderTop: i ? '1px solid rgba(255,255,255,.14)' : 'none', opacity: k, transform: `translateY(${(1 - k) * 26}px)`}}>
            <Flag iso={x.iso} h={58} />
            <div><div style={{fontSize: 42, fontWeight: 700, letterSpacing: -1.2, lineHeight: 1.2}}>{x.country}</div><div style={{fontSize: 32, color: SOFT, fontWeight: 500, letterSpacing: -0.6, marginTop: 4}}>{x.cities.join(', ')}</div></div>
          </div>); })}
      </div>
    </Block>
  );
};

export const Timeline: React.FC<{t: number}> = ({t}) => {
  const o = inOut(t, T.timeline + 0.2, T.end + 0.08);
  const H = 91, grow = ramp(t, T.timeline + 0.35, T.timeline + 1.7, Easing.inOut(Easing.quad)) * 11;
  return (
    <Block o={o} top={205}>
      <div style={{fontSize: 76, fontWeight: 760, letterSpacing: -3.4, lineHeight: 1.1}}>Month by month</div>
      <div style={{position: 'relative', marginTop: 40, textAlign: 'left'}}>
        <div style={{position: 'absolute', left: 115, top: H / 2, width: 4, borderRadius: 2, height: 11 * H, background: 'rgba(255,255,255,.14)'}} />
        <div style={{position: 'absolute', left: 115, top: H / 2, width: 4, borderRadius: 2, height: grow * H, background: ACCENT}} />
        {MONTHS.map((m, i) => {
          const here = travel.destinations.filter((d) => d.months.includes(m) && d.name !== 'Kuala Lumpur');
          const groups = [...new Set(here.map((d) => d.iso))].map((iso) => ({iso, names: here.filter((d) => d.iso === iso).map((d) => d.name)}));
          const k = ramp(t, T.timeline + 0.3 + i * 0.115, T.timeline + 0.65 + i * 0.115), byHand = here.length > 0 && here.every((d) => isManual(d.name));
          return (
            <div key={m} style={{height: H, display: 'flex', alignItems: 'center', opacity: k}}>
              <div style={{width: 94, fontSize: 36, fontWeight: 700, letterSpacing: -0.8, color: INK}}>{m}</div>
              <div style={{width: 22, height: 22, borderRadius: 11, marginRight: 30, marginLeft: 12, zIndex: 1, background: byHand ? '#17181c' : ACCENT, border: `5px solid ${ACCENT}`, boxSizing: 'border-box', boxShadow: `0 0 16px ${ACCENT}88`, transform: `scale(${k})`}} />
              <div style={{display: 'flex', gap: 26, fontSize: 32, fontWeight: 560, letterSpacing: -0.9}}>
                {groups.length === 0 ? <span style={{display: 'flex', alignItems: 'center', gap: 13}}><Flag iso="MYS" h={27} />Malaysia</span>
                  : groups.map((g) => <div key={g.iso} style={{display: 'flex', alignItems: 'center', gap: 13, whiteSpace: 'nowrap'}}><Flag iso={g.iso} h={27} />{g.names.join(', ')}</div>)}
                {byHand ? <span style={{color: SOFT, fontWeight: 480}}>added by me</span> : null}
              </div>
            </div>
          );
        })}
      </div>
    </Block>
  );
};

export const Ending: React.FC<{t: number}> = ({t}) => {
  const e = T.end, s = (d: number) => ramp(t, e + d, e + d + 0.6);
  if (t < e) return null;
  const cells: [number, string][] = [[totals.countries, 'countries'], [totals.cities, 'cities & islands'], [totals.tripsAbroad, 'trips abroad'], [totals.recordedFlightKm, 'flight km']];
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 560, background: 'linear-gradient(rgba(20,21,25,.82),rgba(20,21,25,0))', opacity: s(0.4)}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 800, background: 'linear-gradient(rgba(20,21,25,0),rgba(20,21,25,.92) 34%)', opacity: s(0.4)}} />
      <Block o={s(1.2)} top={186} style={{fontFamily: SCRIPT, fontSize: 88, lineHeight: 0.98, color: ACCENT, textShadow: shadow, left: 120, width: 840}}>Collecting moments,<br />not things.</Block>
      <Block o={s(0.6)} top={1262}>
        <div style={{display: 'grid', gridTemplateColumns: '150px 210px 170px 210px'}}>
          {cells.map(([v, l], i) => <div key={l}><Num v={count(t, e + 0.6 + i * 0.08, v, 0.9)} size={64} /><div style={{fontSize: 25, fontWeight: 540, color: SOFT, marginTop: 10}}>{l}</div></div>)}
        </div>
      </Block>
      <Block o={s(1.1)} top={1408} style={{fontSize: 28, lineHeight: 1.4, color: SOFT, fontWeight: 500}}>
        Google Timeline, {travel.coverage.from.replace(' 2026', '')} to {travel.coverage.to}, with gaps.<br />December added by me. Routes are approximate.
      </Block>
    </>
  );
};
