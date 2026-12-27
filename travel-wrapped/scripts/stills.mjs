// QA: node scripts/stills.mjs <outDir> <scale> t1 t2 t3 ...   (seconds) -> one PNG per timestamp
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
const [out, scale, ...times] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const chromiumOptions = {gl: 'swangle'}, browserExecutable = process.env.BROWSER || undefined;
const browser = await openBrowser('chrome', {browserExecutable, chromiumOptions});
const common = {serveUrl, puppeteerInstance: browser, chromiumOptions, browserExecutable, timeoutInMilliseconds: 120000};
const composition = await selectComposition({...common, id: 'TravelWrapped'});
const queue = [...times];
await Promise.all([0, 1, 2].map(async () => {
  while (queue.length) {
    const t = Number(queue.shift());
    await renderStill({...common, composition, frame: Math.min(composition.durationInFrames - 1, Math.round(t * composition.fps)), scale: Number(scale), output: path.join(out, `${t.toFixed(2).padStart(5, '0')}.png`)});
  }
}));
await browser.close({silent: true});
