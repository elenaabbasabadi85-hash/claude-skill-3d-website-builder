/* npm run check : unanswered brackets, missing files, unreadable colours, dead ends. Exit 1 if the site is not ready to publish. */
import fs from 'node:fs';
import site from '../src/site.config.js';
import { UNITS, STORY, ABOUT, T } from '../src/data/content.js';
import { VOL } from '../src/data/building.js';
import { contrast, palette as P } from '../src/theme.js';
import { channels } from '../src/contact.js';
const bad = [], warn = [];
const walk = (o, p) => { if (typeof o === 'string') { if (/\[\[.*?\]\]/.test(o)) bad.push(`unanswered: ${p} = ${o}`); } else if (o && typeof o === 'object') for (const k in o) walk(o[k], `${p}.${k}`); };
walk(site, 'site'); walk(UNITS, 'units'); walk(STORY, 'story'); walk(ABOUT, 'about');
for (const l of site.languages) { if (!T[l]) bad.push(`no interface text for language "${l}"`); if (!STORY[l]) bad.push(`no story for "${l}"`); UNITS.forEach(u => { if (!u.name[l] || !u.intro[l] || u.services.some(s => !s.name[l] || !s.text[l] || !s.points[l])) bad.push(`unit "${u.slug}" has no "${l}" text`); }); }
if (UNITS.length !== VOL.length) bad.push(`${UNITS.length} units but the building has ${VOL.length} floors`);
if (new Set(UNITS.map(u => u.slug)).size !== UNITS.length) bad.push('two units share a slug');
for (const f of [site.brand.logo, ...Object.values(site.images), ...UNITS.map(u => u.img)]) if (f && !fs.existsSync('public' + f)) bad.push(`missing file: public${f}`);
if (contrast(P.ink, P.bg) < 7) bad.push('ink on bg is hard to read');
if (contrast(P.light, P.bg) < 4.5) bad.push('light on bg is hard to read');
if (!channels(site.languages[0]).length) (site.concept ? warn : bad).push('no contact channel: visitors cannot reach anyone');
if (site.theme.photoHue) warn.push('photoHue is a draft aid: make photos in the real colours before publishing');
if (!site.domain) warn.push('domain is empty: no canonical address or share image');
else if (!fs.existsSync('public/img/share.jpg')) bad.push('missing public/img/share.jpg (1200x630)');
bad.forEach(x => console.log('FIX  ' + x)); warn.forEach(x => console.log('note ' + x));
console.log(bad.length ? `\n${bad.length} to fix` : '\nready'); process.exit(bad.length ? 1 : 0);
