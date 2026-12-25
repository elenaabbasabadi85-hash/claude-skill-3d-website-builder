import site from './site.config.js';
const c = site.contact, NAMES = { telegram: ['تلگرام', 'Telegram'], whatsapp: ['واتساپ', 'WhatsApp'], phone: ['تلفن', 'Phone'], email: ['ایمیل', 'Email'], instagram: ['اینستاگرام', 'Instagram'], linkedin: ['لینکدین', 'LinkedIn'], website: ['سایت', 'Website'] };
const full = (v, base) => /^https?:/.test(v) ? v : base + v;
export function channels(lang) {
  const m = encodeURIComponent(site.message[lang] || '');
  const url = { telegram: v => `https://t.me/${v.replace(/^@/, '')}?text=${m}`, whatsapp: v => `https://wa.me/${v.replace(/\D/g, '')}?text=${m}`, phone: v => `tel:${v}`, email: v => `mailto:${v}`, instagram: v => full(v, 'https://instagram.com/'), linkedin: v => full(v, 'https://www.linkedin.com/in/'), website: v => full(v, 'https://') };
  return Object.keys(url).filter(k => c[k]).map(k => ({ key: k, label: NAMES[k][lang === 'fa' ? 0 : 1], href: url[k](c[k]) }));
}
export const main = lang => channels(lang)[0] || null;
