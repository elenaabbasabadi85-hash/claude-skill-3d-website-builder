/* ===== The one file that changes for every client. =====
   Fill it from BRIEF.md. Anything still in [[double brackets]] is unanswered: `npm run check` lists it. */
export default {
  brand: {
    name: { fa: '[[نام برند]]', en: '[[Brand name]]' },
    /* Square-ish SVG or PNG with a transparent background. null = show the name only. */
    logo: '/logo/mark.svg',
    /* Letters shown beside the mark and on the entrance sign. */
    wordmark: '[[brand]]',
  },
  /* First language is the default and lives at "/". One language is fine: ['en'] */
  languages: ['en', 'fa'],
  /* true = made-up company (portfolio piece): shows the "concept" line and demo forms.
     false = real client: every request button opens the real contact below. */
  concept: true,
  /* Five colours run everything: light strands, wireframe, reveal, signs, buttons.
     deep -> mid -> light is how the light burns from its edge to its core. */
  theme: {
    bg: '#0c0405', ink: '#fff1e6',
    deep: '#f22109', mid: '#ff611a', light: '#ffbd80',
    /* Draft only: turns the hue of the sample photos (degrees) until the real ones exist. */
    photoHue: 0,
  },
  /* Real contact. Leave '' to hide a channel. The first filled one, in this order, is the main button. */
  contact: {
    telegram: '',   // username without @
    whatsapp: '',   // international, digits only
    phone: '', email: '', instagram: '', linkedin: '', website: '',
  },
  message: { fa: 'سلام، از سایتتان پیام می‌دهم.', en: 'Hello, I am writing from your website.' },
  cta: { fa: 'درخواست مشاوره', en: 'Get in touch' },
  title: { fa: '[[عنوان صفحه برای گوگل]]', en: '[[Page title for search]]' },
  description: { fa: '[[توضیح یک‌خطی سایت]]', en: '[[One-line description]]' },
  domain: '',       // https://example.com , empty until known
  images: { aisle: '/img/aisle.jpg', building: '/img/building.jpg', racks: '/img/racks.jpg' },
};
