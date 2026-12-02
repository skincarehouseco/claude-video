// Render QC stills for given frames in one bundle: node scripts/mix/stills.mjs outdir 15,60,...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const [out, frames, overlay] = process.argv.slice(2);
// 3rd arg 'safe' draws the temporary safe-zone overlay (QC previews only)
const inputProps = {showSafeZone: overlay === 'safe', qc: false};
const browserExecutable = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: 'MixEdit', inputProps, browserExecutable});
for (const f of frames.split(',').map(Number)) {
  await renderStill({composition, serveUrl, inputProps, frame: f, output: `${out}/f${String(f).padStart(4, '0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 85, browserExecutable, timeoutInMilliseconds: 120000});
  process.stdout.write(f + ' ');
}
