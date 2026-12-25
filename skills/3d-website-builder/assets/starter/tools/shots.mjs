/* Needs the dev server running. npm run shots -> shots/*.jpg on desktop and phone, all languages, plus errors found.
   npm run clay -> shots/clay.png, the grey guide picture for making the building photo.
   URL=http://localhost:4321 (the address npm run dev printed)  CHROME=path/to/chrome  (otherwise the installed Chrome or Edge is used) */
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import site from '../src/site.config.js';
const URL_ = process.env.URL || 'http://localhost:4321', args = ['--use-angle=default', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'];
let b; for (const o of process.env.CHROME ? [{ executablePath: process.env.CHROME }] : [{ channel: 'chrome' }, { channel: 'msedge' }, {}]) { try { b = await chromium.launch({ ...o, args }); break; } catch {} }
if (!b) { console.log('No browser found. Install Chrome, or run: npx playwright-core install chromium'); process.exit(1); }
fs.mkdirSync('shots', { recursive: true });
let errors = 0; const say = x => { errors++; console.log(x); };
const open = async (w, h, path) => { const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => say('ERROR ' + e.message)); p.on('console', m => m.type() === 'error' && say('ERROR ' + m.text().slice(0, 300))); p.on('request', r => /^https?:/.test(r.url()) && !r.url().startsWith(URL_) && say('OUTSIDE REQUEST ' + r.url())); await p.goto(URL_ + path); return p; };
{ const p = await open(800, 450, '/'), t = await p.title(); await p.close(); if (t !== site.title[site.languages[0]]) { console.log(`${URL_} is showing another site ("${t}"). Use the address that "npm run dev" printed: URL=http://localhost:PORT npm run shots`); await b.close(); process.exit(1); } }
const ready = async p => { await p.waitForFunction('window.pageReady===true', null, { timeout: 60000 }); await p.waitForTimeout(900); };
if (process.argv[2] === 'clay') {
  const p = await open(1920, 1080, '/'); await ready(p); await p.addStyleTag({ content: '#stage>*:not(canvas){display:none!important}' });
  await p.evaluate(() => clay()); await p.waitForTimeout(500); await p.screenshot({ path: 'shots/clay.png' }); console.log('shots/clay.png');
} else {
  const { UNITS } = await import('../src/data/content.js'), mid = UNITS.length >> 1;
  const M = { start: [0], hall: [.26], wire: [.58], reveal: [.69], end: [1], hover: [1, 4, 0, 0, mid], inside: [1, 4, 1, mid] };
  for (const [i, l] of site.languages.entries()) for (const [n, w, h] of [['desktop', 1440, 810], ['phone', 390, 844]]) {
    const pre = i ? `/${l}/` : '/', p = await open(w, h, pre); await ready(p);
    for (const k in M) { if (i && !/end|inside/.test(k)) continue; await p.evaluate(a => shot(...a), M[k]); await p.waitForTimeout(700); await p.screenshot({ path: `shots/${l}-${n}-${k}.jpg`, type: 'jpeg', quality: 86 }); }
    for (const [k, u] of [['unit', `units/${UNITS[mid].slug}/`], ['about', 'about/']]) { await p.goto(URL_ + pre + u); await p.waitForTimeout(500); if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) say(`SIDEWAYS SCROLL ${l} ${n} ${u}`); await p.screenshot({ path: `shots/${l}-${n}-${k}.jpg`, type: 'jpeg', quality: 86, fullPage: true }); }
    await p.close();
  }
  console.log(errors ? `${errors} problem(s)` : 'no errors', '- look at every picture in shots/');
}
await b.close();
