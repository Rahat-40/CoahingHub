import en from '../i18n/en.json';
import bn from '../i18n/bn.json';
import type { Lang } from './format';

const dict: Record<Lang, any> = { en, bn };
export const langs: Lang[] = ['en', 'bn'];
export const other = (l: Lang): Lang => (l === 'en' ? 'bn' : 'en');

/** Raw value (string, array or object). Missing keys fail the build on purpose. */
export function get(l: Lang, key: string): any {
  const v = key.split('.').reduce((o: any, k) => o?.[k], dict[l]);
  if (v === undefined) throw new Error(`i18n: missing "${key}" in ${l}.json`);
  return v;
}
export function useT(l: Lang) {
  return (key: string, vars: Record<string, string | number> = {}) =>
    String(get(l, key)).replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
}
/** Trusted JSON copy may hold <br>, <strong>, <a>, <mark>. Placeholders become marked spans. */
export const rich = (s: string) => s.replace(/\[([A-Z0-9][A-Z0-9 ]*)\]/g, '<span data-placeholder>[$1]</span>');
/** '/features/' -> '/bn/features/' for Bangla. */
export const path = (l: Lang, p: string) => (l === 'bn' ? `/bn${p}` : p);
/** The same page in the other language. */
export const swapPath = (l: Lang, pathname: string) =>
  l === 'bn' ? pathname.replace(/^\/bn(\/|$)/, '/') : `/bn${pathname === '/' ? '/' : pathname}`;
