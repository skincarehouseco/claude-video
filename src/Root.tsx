import React from 'react';
import {Composition} from 'remotion';
import {WhimsyEdit} from './WhimsyEdit';
import {DURATION_IN_FRAMES, FPS} from './theme';
import {YellowEdit} from './yellow/YellowEdit';
import {DURATION as YELLOW_DURATION} from './yellow/theme';
import {OtmsTest, TEST_DURATION} from './otms/TestEdit';
import {OtmsEdit, OTMS_DURATION} from './otms/OtmsEdit';
import {BluMarineEdit, BLUMARINE_DURATION} from './serum/BluMarineEdit';
import {LashEdit, LASH_DURATION} from './lash/LashEdit';
import {Otms2Edit, OTMS2_DURATION} from './otms2/Otms2Edit';
import {Serum2Edit, SERUM2_DURATION} from './serum2/Serum2Edit';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="WhimsyEdit" component={WhimsyEdit} durationInFrames={DURATION_IN_FRAMES} fps={FPS} width={1080} height={1920} />
    {/* Yellow OTMS video (Dec 2026) */}
    <Composition id="YellowEdit" component={YellowEdit} durationInFrames={YELLOW_DURATION} fps={30} width={1080} height={1920} defaultProps={{qc: false}} />
    {/* QC pass: essential text only, white on black — analysed by scripts/yellow/qc_safezone.py */}
    <Composition id="YellowQC" component={YellowEdit} durationInFrames={YELLOW_DURATION} fps={30} width={1080} height={1920} defaultProps={{qc: true}} />
    {/* Reference-study system: 0-8 s test edit + QC */}
    <Composition id="OtmsTest" component={OtmsTest} durationInFrames={TEST_DURATION} fps={30} width={1080} height={1920} defaultProps={{qc: false}} />
    <Composition id="OtmsTestQC" component={OtmsTest} durationInFrames={TEST_DURATION} fps={30} width={1080} height={1920} defaultProps={{qc: true}} />
    {/* Full Yellow OTMS edit (benchmark system) + QC */}
    <Composition id="OtmsEdit" component={OtmsEdit} durationInFrames={OTMS_DURATION} fps={30} width={1080} height={1920} defaultProps={{qc: false}} />
    <Composition id="OtmsEditQC" component={OtmsEdit} durationInFrames={OTMS_DURATION} fps={30} width={1080} height={1920} defaultProps={{qc: true}} />
    {/* Kayman BluMarine tiny-bumps video + QC */}
    <Composition id="BluMarineEdit" component={BluMarineEdit} durationInFrames={BLUMARINE_DURATION} fps={30} width={1080} height={1920} defaultProps={{qc: false}} />
    <Composition id="BluMarineQC" component={BluMarineEdit} durationInFrames={BLUMARINE_DURATION} fps={30} width={1080} height={1920} defaultProps={{qc: true}} />
    {/* Pestana Jelly-Oil lash education video + QC */}
    <Composition id="LashEdit" component={LashEdit} durationInFrames={LASH_DURATION} fps={30} width={1080} height={1920} defaultProps={{qc: false}} />
    <Composition id="LashQC" component={LashEdit} durationInFrames={LASH_DURATION} fps={30} width={1080} height={1920} defaultProps={{qc: true}} />
    {/* Yello OTMS #2 (jerawat, in-store) + QC */}
    <Composition id="Otms2Edit" component={Otms2Edit} durationInFrames={OTMS2_DURATION} fps={30} width={1080} height={1920} defaultProps={{qc: false}} />
    <Composition id="Otms2QC" component={Otms2Edit} durationInFrames={OTMS2_DURATION} fps={30} width={1080} height={1920} defaultProps={{qc: true}} />
    {/* Tatagaltier Celaney serum + QC */}
    <Composition id="Serum2Edit" component={Serum2Edit} durationInFrames={SERUM2_DURATION} fps={30} width={1080} height={1920} defaultProps={{qc: false}} />
    <Composition id="Serum2QC" component={Serum2Edit} durationInFrames={SERUM2_DURATION} fps={30} width={1080} height={1920} defaultProps={{qc: true}} />
  </>
);
