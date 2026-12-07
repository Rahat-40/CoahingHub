export type Lang = 'en' | 'bn';
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
export const num = (l: Lang, n: number) => new Intl.NumberFormat(l === 'bn' ? 'bn-BD' : 'en-US').format(n);
export const money = (l: Lang, n: number) => (l === 'bn' ? '৳' : 'BDT ') + num(l, n);
/** Localise the digits inside a string (codes, times), keeping everything else. */
export const digits = (l: Lang, s: string | number) => (l === 'bn' ? String(s).replace(/\d/g, (d) => BN_DIGITS[+d]) : String(s));
/** Bangla digits typed into a numeric input count as numbers too. */
export const toLatin = (s: string) => s.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
