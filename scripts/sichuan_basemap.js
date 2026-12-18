// Render the label-free vector basemap for the Sichuan route video.
// OpenFreeMap "liberty" style (OpenStreetMap data, no API key) drawn with
// MapLibre GL in headless Chromium, one 2048px chunk at a time, on the same
// pixel grid as scripts/sichuan_map.py (MapLibre zoom 11 == 512px tiles at z11).
//
//   node scripts/sichuan_basemap.js <outdir>     (then python3 scripts/sichuan_map.py <outdir>)
const {chromium} = require('playwright');
const fs = require('fs');
const path = require('path');

const X0 = 1607, Y0 = 832, TILES = 16, CHUNK = 2048, Z = 11;
const out = process.argv[2] || 'basemap';
fs.mkdirSync(out, {recursive: true});

const toLngLat = (gx, gy) => {
  const n = 512 * 2 ** Z;
  const lng = (gx / n) * 360 - 180;
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * gy) / n))) * 180) / Math.PI;
  return [lng, lat];
};

(async () => {
  const style = await (await fetch('https://tiles.openfreemap.org/styles/liberty')).json();
  // labels / icons are drawn by the video in English, so drop every symbol layer
  style.layers = style.layers.filter((l) => l.type !== 'symbol');
  const js = fs.readFileSync(require.resolve('maplibre-gl/dist/maplibre-gl.js'), 'utf8');
  const css = fs.readFileSync(require.resolve('maplibre-gl/dist/maplibre-gl.css'), 'utf8');

  const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
  const page = await browser.newPage({viewport: {width: CHUNK, height: CHUNK}, deviceScaleFactor: 1});
  page.on('console', (m) => m.type() === 'error' && console.error('page:', m.text()));
  await page.setContent(`<html><head><style>${css} html,body,#m{margin:0;width:${CHUNK}px;height:${CHUNK}px}</style></head><body><div id="m"></div></body></html>`);
  await page.addScriptTag({content: js});
  await page.evaluate((style) => {
    window.map = new maplibregl.Map({container: 'm', style, center: [104, 30.6], zoom: 11,
      interactive: false, attributionControl: false, fadeDuration: 0, preserveDrawingBuffer: true, pixelRatio: 1});
    return new Promise((r) => window.map.once('load', r));
  }, style);

  const n = (TILES * 512) / CHUNK;
  for (let cx = 0; cx < n; cx++) {
    for (let cy = 0; cy < n; cy++) {
      const center = toLngLat(X0 * 512 + cx * CHUNK + CHUNK / 2, Y0 * 512 + cy * CHUNK + CHUNK / 2);
      await page.evaluate((center) => new Promise((resolve) => {
        window.map.jumpTo({center, zoom: 11});
        const done = () => (window.map.areTilesLoaded() ? resolve() : setTimeout(() => window.map.once('idle', done), 50));
        window.map.once('idle', done);
      }), center);
      await page.screenshot({path: path.join(out, `${cx}_${cy}.png`)});
      console.log('chunk', cx, cy);
    }
  }
  await browser.close();
})();
