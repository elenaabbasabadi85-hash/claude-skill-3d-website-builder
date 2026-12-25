/* Turns the five colours of site.config.js into shader colours and CSS variables. */
import site from './site.config.js';
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const hex = c => '#' + c.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
const lum = c => { const [r, g, b] = c.map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const T = Object.fromEntries(['bg', 'ink', 'deep', 'mid', 'light'].map(k => [k, rgb(site.theme[k])]));
const f = c => `vec3(${c.map(v => v.toFixed(4)).join(',')})`;
/* heat 0 = outer edge of the light, 1 = its core */
export function heat(t, power = 1) {
  const c = t < .4 ? mix(T.deep, T.mid, t / .4) : t < .8 ? mix(T.mid, T.light, (t - .4) / .4) : mix(T.light, [1, 1, 1], (t - .8) / .2 * .5);
  return f(c.map(v => v * power));
}
export const bg3 = T.bg.map((v, i) => v * .8 + T.deep[i] * .009);
export const bgGl = f(bg3);
export const css3 = t => hex(t < .5 ? mix(T.deep, T.mid, t * 2) : mix(T.mid, T.light, t * 2 - 1));
/* hue turn for draft photos */
const a = (site.theme.photoHue || 0) * Math.PI / 180, C = Math.cos(a), S = Math.sin(a), k = (1 - C) / 3, s = S / Math.sqrt(3);
export const hueGl = `mat3(${[C + k, k + s, k - s, k - s, C + k, k + s, k + s, k - s, C + k].map(v => v.toFixed(5)).join(',')})`;
/* button colour: the theme's own, darkened until white text is readable */
let strong = mix(T.deep, T.mid, .35); while (contrast(strong, [1, 1, 1]) < 4.8) strong = strong.map(v => v * .96);
export const cssVars = `--bg:${site.theme.bg};--ink:${site.theme.ink};--soft:${hex(mix(mix(T.ink, T.light, .25), T.bg, .16))};--accent:${site.theme.light};--glow:${site.theme.mid};--deep:${site.theme.deep};--strong:${hex(strong)};--strong2:${hex(strong.map(v => v * .85))};--plate:${hex(mix(T.bg, strong, .4))};--plate2:${hex(mix(T.bg, strong, .16))};--hue:${site.theme.photoHue || 0}deg`;
export const palette = T;
