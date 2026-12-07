// Every page: header, menu, language switch, page turn, button fill side, section entrances.
import { gsap, ScrollTrigger, SplitText, lenis, motion, $, $$, khataInOut, H, lang } from './engine';

const hdr = $('#hdr');
/* header: paper + blur after 24px, steps aside past 400px going down, back on any upward scroll */
ScrollTrigger.create({
  start: 0, end: 'max',
  onUpdate: (s) => {
    const y = s.scroll();
    hdr.classList.toggle('scrolled', y > 24);
    hdr.classList.toggle('away', y > 400 && s.direction === 1 && !hdr.contains(document.activeElement));
  },
});
hdr.addEventListener('focusin', () => hdr.classList.remove('away'));

/* phone menu: <details> works without JS; JS adds Escape, focus trap, close on navigation */
const menu = $<HTMLDetailsElement>('#menu');
menu.addEventListener('keydown', (e) => {
  if (!menu.open) return;
  if (e.key === 'Escape') { menu.open = false; $('summary', menu).focus(); return; }
  if (e.key !== 'Tab') return;
  const f = $$<HTMLElement>('summary, a', menu); const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
document.addEventListener('click', (e) => { if (menu.open && !menu.contains(e.target as Node)) menu.open = false; });

/* primary CTA fill sweeps from the pointer's side */
document.addEventListener('pointerover', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('.btn-p'); if (!b) return;
  const r = b.getBoundingClientRect(); b.style.setProperty('--fx', ((e.clientX - r.left) / r.width) * 100 + '%');
});

/* language: remember the choice; first-visit bar on EN pages for Bangla browsers (no redirect) */
const store = (k: string, v?: string) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };
const bar = document.getElementById('langbar');
if (bar && !store('ch_lang') && !store('ch_langbar') && (navigator.languages || [navigator.language]).some((l) => /^bn\b/i.test(l))) {
  bar.hidden = false;
  $('#langbarX').addEventListener('click', () => { bar.hidden = true; store('ch_langbar', '1'); });
}

/* page turn between pages (04 §4.4, 07 §7): ruled panel wipes in from the right, the next page loads under it */
const turn = $('#turn'), turnT = $('#turnT');
const TURN_TXT = { en: 'Reading in English', bn: 'বাংলায় পড়ুন' };
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]');
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
  const to = new URL(a.href, location.href);
  const langTo = a.dataset.lang as 'en' | 'bn' | undefined;
  if (langTo) store('ch_lang', langTo);
  if (to.origin !== location.origin) return;
  if (to.pathname === location.pathname && to.hash) {
    // in-page anchors scroll with Lenis (duration 1.0, khataInOut); native otherwise
    if (!lenis) return;
    const target = to.hash === '#top' ? 0 : document.querySelector<HTMLElement>(decodeURIComponent(to.hash));
    if (target === null) return;
    e.preventDefault(); lenis.scrollTo(target as any, { duration: 1.0, easing: khataInOut });
    return;
  }
  if (!motion() || to.pathname === location.pathname) return;
  e.preventDefault();
  const l = langTo || lang;
  const txt = langTo ? TURN_TXT[langTo] : (a.textContent || '').trim();
  try { sessionStorage.setItem('ch_turn', JSON.stringify({ t: txt, l })); } catch {}
  turnT.textContent = txt; turnT.lang = l;
  if (langTo) $('.lang')?.setAttribute('data-on', langTo);
  gsap.fromTo(turn, { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', duration: 0.45, ease: 'khataInOut', onComplete: () => { location.href = to.href; } });
});
if (H.classList.contains('turning')) {
  try { sessionStorage.removeItem('ch_turn'); } catch {}
  gsap.timeline({ onComplete: () => { H.classList.remove('turning'); gsap.set(turn, { clearProps: 'clipPath' }); } })
    .set(turn, { clipPath: 'inset(0 0 0 0%)' })
    .to(turn, { clipPath: 'inset(0 100% 0 0)', duration: 0.45, ease: 'khataInOut', delay: 0.15 });
}
// back/forward cache restores the page with the panel still drawn
addEventListener('pageshow', (e) => { if (e.persisted) { gsap.set(turn, { clearProps: 'clipPath' }); H.classList.remove('turning'); } });

/* section entrances (04 §5.2, 07 §4): pen stroke + settle for headings, fade + rise for support */
if (motion()) {
  const pageH1 = $('.page h1');
  if (pageH1) {
    const s = new SplitText(pageH1, { type: 'lines' });
    gsap.from(s.lines, { clipPath: 'inset(0 100% 0 0)', y: -6, duration: 0.75, stagger: 0.09, ease: 'khataOut', delay: 0.1 });
    gsap.from('.page .lead', { autoAlpha: 0, y: 10, duration: 0.55, ease: 'khataOut', delay: 0.45 });
  }
  $$('.ch:not(.hero) h2, .sec h2, .front h2, .page h2').forEach((h) => gsap.from(h, { clipPath: 'inset(0 100% 0 0)', y: -6, duration: 0.8, ease: 'khataOut', scrollTrigger: { trigger: h, start: 'top 84%', toggleActions: 'play none none reverse' } }));
  $$('[data-reveal]').forEach((el) => gsap.from(el, { autoAlpha: 0, y: 12, duration: 0.6, ease: 'khataOut', scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' } }));
  $$<HTMLElement>('mark.hl[data-hl]').forEach((m) => gsap.fromTo(m, { backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%', duration: 0.6, ease: 'khataOut', scrollTrigger: { trigger: m, start: 'top 80%', toggleActions: 'play none none reverse' } }));
  $$('.notice table').forEach((tb) => gsap.from($$('tbody tr', tb), { clipPath: 'inset(0 100% 0 0)', duration: 0.6, ease: 'khataOut', stagger: 0.12, scrollTrigger: { trigger: tb, start: 'top 78%' } }));
  gsap.from('#mline', { scaleY: 0, duration: 1.6, ease: 'khataInOut' });
}
