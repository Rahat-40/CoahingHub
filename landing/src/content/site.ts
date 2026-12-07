// Every fact the owner still has to supply is a [PLACEHOLDER] (06 §9).
// `npm run build:release` refuses to build while any remain (scripts/check-placeholders.mjs).

export const contact = {
  placeholder: true,
  email: '[EMAIL]',
  phone: '[PHONE]',
  whatsapp: '[NUMBER]', // digits only, used as https://wa.me/<number>
  address: '[ADDRESS]',
  hours: '[HOURS]',
};

/** Fee chart rows (S9, /pricing/). No highlighted "best" row. */
export const plans = [
  { id: 'starter', students: '[100]', staff: '[LIMIT]', monthly: '[PRICE]', yearly: '[PRICE]', placeholder: true },
  { id: 'growth', students: '[LIMIT]', staff: '[LIMIT]', monthly: '[PRICE]', yearly: '[PRICE]', placeholder: true },
  { id: 'institute', students: '[LIMIT]', staff: '[LIMIT]', monthly: '[PRICE]', yearly: '[PRICE]', placeholder: true },
];

/** Fictional demo students (06 §5 S2). Status: P present, A absent, L late, E excused. */
export const students = [
  { en: 'Rahim Uddin', bn: 'রহিম উদ্দিন', s: 'P' },
  { en: 'Sadia Akter', bn: 'সাদিয়া আক্তার', s: 'P' },
  { en: 'Tanvir Hasan', bn: 'তানভীর হাসান', s: 'A' },
  { en: 'Nusrat Jahan', bn: 'নুসরাত জাহান', s: 'P' },
  { en: 'Arif Hossain', bn: 'আরিফ হোসেন', s: 'L' },
  { en: 'Farzana Islam', bn: 'ফারজানা ইসলাম', s: 'P' },
] as const;
/** The other 24 of the batch of 30, added to the counters. */
export const attendanceBase = { P: 22, A: 2, L: 0, E: 0 };

/** Demo invoices for the S3 due list, oldest first. */
export const dues = [
  { en: 'Mehedi Hasan', bn: 'মেহেদী হাসান', batch: 'hsc', since: 'oct', amount: 3000, hl: true },
  { en: 'Rahim Uddin', bn: 'রহিম উদ্দিন', batch: 'ssc', since: 'nov', amount: 2000, hl: true },
  { en: 'Sumaiya Rahman', bn: 'সুমাইয়া রহমান', batch: 'ssc', since: 'dec', amount: 2500, hl: false },
] as const;

/** S4 marks grid: MCQ /30, Written /50, Practical /20. Empty string = not entered yet. */
export const marksMax = [30, 50, 20];
export const marks: { en: string; bn: string; m: (number | '')[] }[] = [
  { en: 'Sadia Akter', bn: 'সাদিয়া আক্তার', m: [27, 41, 16] },
  { en: 'Rahim Uddin', bn: 'রহিম উদ্দিন', m: [22, 35, 15] },
  { en: 'Nusrat Jahan', bn: 'নুসরাত জাহান', m: [25, 38, ''] },
  { en: 'Arif Hossain', bn: 'আরিফ হোসেন', m: [19, 30, 14] },
  { en: 'Mehedi Hasan', bn: 'মেহেদী হাসান', m: [24, '', 17] },
];

/** Reserved workspace addresses (PRD FR-03). Keep in sync with the app's slug rules. */
export const reservedSlugs = ['www', 'admin', 'api', 'app', 'mail', 'support', 'help', 'status', 'static', 'cdn', 'auth', 'billing', 'docs', 'blog', 'dashboard', 'login', 'signup'];

/** Features index rows (06 §6.1); copy lives in i18n under features.items.<id>. */
export const features = ['students', 'teachers', 'batches', 'attendance', 'fees', 'exams', 'notices', 'reports', 'roles', 'address'];

/** The site has no photos, video or generated images. Real photos, if ever added, go here with placeholder: true. */
export const media: { src: string; alt: string; placeholder: boolean }[] = [];

/** The letter's signature is a drawn placeholder path until the founder's real signature is scanned (07 §3). */
export const signature = { placeholder: true, note: '[SIGNATURE]' };
