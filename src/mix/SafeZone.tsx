import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SAFE} from './theme';

/* Temporary QC overlay (never in the final export: MixEdit only renders it when the
   `showSafeZone` input prop is true). Shades everything outside the strict safe zone and
   sketches where TikTok's own UI sits. */
const shade = 'rgba(255,0,60,0.28)';
const ui = 'rgba(0,0,0,0.38)';
const lbl: React.CSSProperties = {position: 'absolute', fontFamily: 'sans-serif', fontSize: 22, fontWeight: 700, color: '#fff', textShadow: '0 1px 3px #000'};
export const SafeZoneOverlay: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: SAFE.top, background: shade}} />
    <div style={{position: 'absolute', left: 0, top: SAFE.bottom, width: 1080, height: 1920 - SAFE.bottom, background: shade}} />
    <div style={{position: 'absolute', left: 0, top: SAFE.top, width: SAFE.left, height: SAFE.bottom - SAFE.top, background: shade}} />
    <div style={{position: 'absolute', left: SAFE.right, top: SAFE.top, width: 1080 - SAFE.right, height: SAFE.bottom - SAFE.top, background: shade}} />
    <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top, width: SAFE.right - SAFE.left, height: SAFE.bottom - SAFE.top, outline: '4px dashed #00F0FF'}} />
    {/* TikTok UI sketch */}
    <div style={{position: 'absolute', left: 940, top: 760, width: 110, height: 700, borderRadius: 30, background: ui}} />
    <span style={{...lbl, left: 905, top: 1470}}>like / comment / share</span>
    <div style={{position: 'absolute', left: 30, top: 1500, width: 520, height: 70, borderRadius: 14, background: 'rgba(255,200,0,0.55)'}} />
    <span style={{...lbl, left: 44, top: 1520}}>TikTok Shop basket / product anchor</span>
    <div style={{position: 'absolute', left: 30, top: 1600, width: 860, height: 190, borderRadius: 14, background: ui}} />
    <span style={{...lbl, left: 44, top: 1615}}>@username · description · sound</span>
    <div style={{position: 'absolute', left: 0, top: 60, width: 1080, height: 100, background: ui}} />
    <span style={{...lbl, left: 380, top: 95}}>Following | For You  (search)</span>
  </AbsoluteFill>
);
