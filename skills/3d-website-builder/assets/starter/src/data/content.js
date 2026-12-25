/* Departments (or services, collections, products): bottom floor first. Any language in site.config.js needs its key here. */
const unit = (slug, img, fa, en) => ({
  slug, img, name: { fa, en },
  intro: { fa: '[[یک جمله: این بخش چه کاری برای مشتری می‌کند]]', en: '[[One sentence: what this part does for the customer]]' },
  services: [1, 2, 3].map(n => ({
    name: { fa: `[[خدمت ${'۰۱۲۳'[n]}]]`, en: `[[Service ${n}]]` },
    text: { fa: '[[دو جمله: برای چه کسی است و چه چیزی تحویل می‌گیرد]]', en: '[[Two sentences: who it is for and what they receive]]' },
    points: { fa: ['[[نکتهٔ کوتاه]]', '[[نکتهٔ کوتاه]]'], en: ['[[Short point]]', '[[Short point]]'] },
  })),
});
export const UNITS = [
  unit('one', '/img/room1.jpg', '[[بخش ۱]]', '[[Unit 1]]'),
  unit('two', '/img/room2.jpg', '[[بخش ۲]]', '[[Unit 2]]'),
  unit('three', '/img/room3.jpg', '[[بخش ۳]]', '[[Unit 3]]'),
  unit('four', '/img/room4.jpg', '[[بخش ۴]]', '[[Unit 4]]'),
  unit('five', '/img/room5.jpg', '[[بخش ۵]]', '[[Unit 5]]'),
];
/* The three lines of the journey: opening, passage, construction. */
export const STORY = {
  fa: ['[[جملهٔ شروع]]', '[[جملهٔ مسیر]]', '[[جملهٔ ساخته‌شدن]]'],
  en: ['[[Opening line]]', '[[Passage line]]', '[[Construction line]]'],
};
/* The about page. For a concept piece this page sells the designer; for a client it tells the company's story. */
export const ABOUT = {
  title: { fa: '[[عنوان صفحهٔ معرفی]]', en: '[[About title]]' },
  link: { fa: 'دربارهٔ ما', en: 'About us' },
  paragraphs: { fa: ['[[معرفی دوخطی]]'], en: ['[[Two-line introduction]]'] },
};
export const T = {
 fa:{hint:'برای حرکت، به پایین اسکرول کن',pick:'برای ورود، روی هر طبقه کلیک کن',skip:'رفتن به ساختمان',again:'از اول ببین',back:'بازگشت به ساختمان',up:'طبقهٔ بالاتر',down:'طبقهٔ پایین‌تر',floor:'طبقهٔ',more:'صفحهٔ کامل این بخش',ask:'ثبت درخواست برای این بخش',name:'نام',contact:'تلفن یا ایمیل',note:'چه چیزی لازم دارید؟',send:'ثبت',cancel:'انصراف',done:'این نسخه نمایشی است و چیزی ارسال نشد.',need:'نام و راه تماس را بنویسید.',concept:'نمونه مفهومی؛ شرکت و اطلاعات فرضی است',list:'بخش‌ها',home:'صفحهٔ اصلی',reach:'راه‌های تماس',lost:'این صفحه پیدا نشد',other:'فارسی'},
 en:{hint:'Scroll down to move',pick:'Select a floor to enter',skip:'Go to the building',again:'Watch again',back:'Back to the building',up:'Floor up',down:'Floor down',floor:'Floor',more:'Full page for this part',ask:'Send a request to this part',name:'Name',contact:'Phone or email',note:'What do you need?',send:'Submit',cancel:'Cancel',done:'This is a demo. Nothing was sent.',need:'Please add a name and a contact.',concept:'Concept piece; company and details are fictional',list:'Parts',home:'Home',reach:'Contact',lost:'This page was not found',other:'English'},
};
export const num = (n, l) => l === 'fa' ? String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]) : String(n);
export const isRtl = l => /^(fa|ar|he|ur|ku|ps)/.test(l);
