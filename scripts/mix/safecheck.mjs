// Automated safe-zone check: renders every frame of MixEdit in `qc` mode (graphics only, transparent bg)
// to PNG, then scripts/mix/safecheck.py reports any opaque pixel outside the strict safe zone.
// usage: node scripts/mix/safecheck.mjs <outdir> [from] [to] [everyNth]
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';
import path from 'path';
const [out, from = '0', to = '1628', nth = '1'] = process.argv.slice(2);
const browserExecutable = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const inputProps = {qc: true, showSafeZone: false};
const composition = await selectComposition({serveUrl, id: 'MixEdit', inputProps, browserExecutable});
await renderFrames({
  composition, serveUrl, inputProps, browserExecutable, outputDir: out, imageFormat: 'png',
  frameRange: [Number(from), Number(to)], everyNthFrame: Number(nth), concurrency: 3,
  timeoutInMilliseconds: 120000, onStart: () => {}, onFrameUpdate: () => {},
});
console.log('rendered');
