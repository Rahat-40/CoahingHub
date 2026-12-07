// Home: demos (P04) and the register story (P05, 07). Port of docs/design/prototype/index.html.
import { gsap, ScrollTrigger, SplitText, motion, fine, $, $$, H } from './engine';
import { num, money, toLatin } from '../lib/format';

const T = JSON.parse($('#homeT').textContent || '{}');
const L = T.lang as 'en' | 'bn';
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));
const anim = () => motion();

/* ---------------- attendance demo ---------------- */
const BASE: Record<string, number> = { P: 22, A: 2, L: 0, E: 0 };
const rowsEl = $('#rows');
const counts = () => { const c = { ...BASE }; $$('#rows .row').forEach((r) => c[r.dataset.s!]++); return c; };
function roll(el: HTMLElement, v: number) {
  const s = num(L, v); if (el.textContent === s) return;
  if (!anim()) { el.textContent = s; return; }
  gsap.timeline().to(el, { yPercent: -100, duration: 0.14, ease: 'power1.out' }).set(el, { textContent: s, yPercent: 100 }).to(el, { yPercent: 0, duration: 0.26, ease: 'khataOut' });
}
function setRow(row: HTMLElement, k: string) {
  row.dataset.s = k; $$('button', row).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
  const nm = $('.nm', row), n = nm.textContent || '';
  nm.replaceChildren(k === 'A' ? Object.assign(document.createElement('mark'), { className: 'hl', textContent: n }) : n);
}
const refreshCounts = () => { const c = counts(); $$('[data-cnt]', $('#Latt')).forEach((el) => roll(el, c[el.dataset.cnt!])); };
let saveT: number;
rowsEl.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('button[data-k]'); if (!b) return;
  setRow(b.closest('.row')!, b.dataset.k!); refreshCounts();
  $('#savedT').textContent = T.att.saving; clearTimeout(saveT);
  saveT = window.setTimeout(() => {
    $('#savedT').textContent = T.att.saved;
    if (anim()) gsap.fromTo('#savedTick', { strokeDasharray: 30, strokeDashoffset: 30 }, { strokeDashoffset: 0, duration: 0.26, ease: 'khataOut' });
  }, 600);
});
$('#reset').addEventListener('click', () => { $$('#rows .row').forEach((r) => setRow(r, r.dataset.s0!)); refreshCounts(); $('#attMsg').textContent = T.att.sample; });
$('#attSubmit').addEventListener('click', () => { $('#attMsg').textContent = T.att.submitted; });

/* ---------------- due list: record payment (mini form) and copy reminder ---------------- */
const dueMsg = $('#dueMsg');
const rAmtNow = { v: 2000 };
$('#dues').addEventListener('click', async (e) => {
  const tgt = e.target as Element, row = tgt.closest<HTMLElement>('.due'); if (!row) return;
  const n = row.dataset.n!, a = +row.dataset.a!;
  if (tgt.closest('[data-copy]')) {
    const txt = fill(T.s3.reminder, { name: n, amt: money(L, a) });
    try { await navigator.clipboard.writeText(txt); dueMsg.textContent = T.s3.copied; } catch { dueMsg.textContent = T.s3.copyBlocked; }
  }
  if (tgt.closest('[data-rec]')) {
    $$('.payf').forEach((f) => f.remove());
    const f = ($<HTMLTemplateElement>('#payTpl').content.firstElementChild as HTMLFormElement).cloneNode(true) as HTMLFormElement;
    const inp = $<HTMLInputElement>('input[name=amt]', f); inp.value = num(L, a).replace(/,/g, '');
    row.append(f); inp.focus(); inp.select();
  }
  if (tgt.closest('[data-cancel]')) { tgt.closest('.payf')!.remove(); $<HTMLElement>('[data-rec]', row).focus(); }
});
$('#dues').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target as HTMLFormElement, row = f.closest<HTMLElement>('.due')!;
  const v = +toLatin($<HTMLInputElement>('input[name=amt]', f).value.replace(/[,\s৳]/g, ''));
  if (!(v > 0) || !Number.isFinite(v)) { $('.err', f).textContent = T.s3.badAmount; return; }
  const m = ($<HTMLInputElement>('input[name=m]:checked', f) || { value: 'cash' }).value;
  const n = row.dataset.n!;
  f.remove(); row.classList.add('paid');
  const rec = $<HTMLButtonElement>('[data-rec]', row); rec.disabled = true; rec.textContent = T.s3.paid;
  $('#rWho').textContent = `${n}, ${row.dataset.b}`;
  $('#rMethod').textContent = fill(T.fee.methodVal, { method: T.s3.methods[m] });
  $('#rTrx').hidden = $('#rTrxK').hidden = m === 'cash';
  rAmtNow.v = v; $('#rAmt').textContent = num(L, v);
  dueMsg.textContent = fill(T.s3.recorded, { amt: money(L, v), name: n });
  if (anim()) gsap.fromTo('#Lfee .pr', { y: -14, autoAlpha: 0.4 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: 'khataOut' });
});

/* ---------------- marks grid ---------------- */
const MAX = [30, 50, 20];
const NROWS = $$('#mg .mg-r').length;
function mgCalc() {
  let n = 0, err = '';
  for (let i = 0; i < NROWS; i++) {
    let t = 0, full = true;
    $$<HTMLInputElement>(`#mg input[data-r="${i}"]`).forEach((inp) => {
      const raw = toLatin(inp.value.trim()), c = +inp.dataset.c!;
      const bad = raw !== '' && (isNaN(+raw) || +raw < 0 || +raw > MAX[c]);
      inp.classList.toggle('bad', bad); inp.setAttribute('aria-invalid', String(bad));
      if (bad) err = fill(T.exam.max, { max: num(L, MAX[c]) });
      if (raw === '') full = false; else { n++; if (!bad) t += +raw; }
    });
    $(`#mg [data-tot="${i}"]`).textContent = full ? num(L, t) : '';
  }
  $('#mgCount').textContent = fill(T.exam.entered, { n: num(L, n) });
  $('#mgErr').textContent = err;
}
$('#mg').addEventListener('input', mgCalc);
$('#mg').addEventListener('keydown', (e) => {
  const i = (e.target as Element).closest<HTMLInputElement>('input'); if (!i) return;
  const r = +i.dataset.r!, c = +i.dataset.c!; let nr = r, nc = c;
  if (e.key === 'ArrowDown' || e.key === 'Enter') nr++;
  else if (e.key === 'ArrowUp') nr--;
  else if (e.key === 'ArrowRight' && i.selectionStart === i.value.length) nc++;
  else if (e.key === 'ArrowLeft' && i.selectionStart === 0) nc--;
  else return;
  const t = $<HTMLInputElement>(`#mg input[data-r="${nr}"][data-c="${nc}"]`);
  if (t) { e.preventDefault(); t.focus(); t.select(); }
});
// paste a block from Excel: tab-separated columns, newline-separated rows
$('#mg').addEventListener('paste', (e) => {
  const i = (e.target as Element).closest<HTMLInputElement>('input'); const txt = e.clipboardData?.getData('text') || '';
  if (!i || !/[\t\n]/.test(txt)) return;
  e.preventDefault();
  txt.trim().split(/\r?\n/).forEach((line, dr) => line.split('\t').forEach((v, dc) => {
    const t = $<HTMLInputElement>(`#mg input[data-r="${+i.dataset.r! + dr}"][data-c="${+i.dataset.c! + dc}"]`); if (t) t.value = v.trim();
  }));
  mgCalc();
});

/* ---------------- address preview drives the phone (no network calls) ---------------- */
const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 40).replace(/-$/, '');
$('#tryF').addEventListener('submit', (e) => e.preventDefault());
const tryI = $<HTMLInputElement>('#tryI');
function addr() {
  const v = tryI.value.trim(), s = slugify(v), out = $('#slugOut'), note = $('#tryNote');
  const take = $<HTMLAnchorElement>('#takeA');
  take.href = `${T.signup}?name=${encodeURIComponent(v)}`;
  if (s.length < 3) { out.textContent = T.s6.fallbackSlug; note.textContent = T.s6.short; return; }
  if (T.reserved.includes(s)) { out.textContent = s; note.textContent = fill(T.s6.reserved, { s }); return; }
  out.textContent = s; note.textContent = T.s6.note;
  $('#phBar').textContent = `${s}.coachinghub.com`;
  $('#phName').textContent = v || T.s6.fallbackName;
  $('#phLogo').textContent = (v.split(/\s+/).map((w) => w[0]).join('').slice(0, 2) || 'YC').toUpperCase();
}
tryI.addEventListener('input', addr);

/* ---------------- roles tabs drive the phone screen ---------------- */
const tabs = $$<HTMLButtonElement>('#tabs [role=tab]');
const phone = $('#phone');
function showRole(r: string, focus = false) {
  tabs.forEach((t) => { const on = t.dataset.r === r; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
  $('#tp').textContent = T.s7[r]; $('#tp').setAttribute('aria-labelledby', 't-' + r);
  setScreen(r);
}
function setScreen(v: string) {
  phone.classList.toggle('roles', v !== 'site');
  $$('.scrv').forEach((el) => {
    const on = el.dataset.v === v;
    if (anim()) gsap.to(el, { autoAlpha: on ? 1 : 0, x: on ? 0 : -10, duration: 0.3, ease: 'khataOut' });
    else gsap.set(el, { autoAlpha: on ? 1 : 0, x: 0 });
  });
}
$('#tabs').addEventListener('click', (e) => { const t = (e.target as Element).closest<HTMLElement>('[role=tab]'); if (t) showRole(t.dataset.r!); });
$('#tabs').addEventListener('keydown', (e) => {
  const i = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
  let n = ({ ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 } as Record<string, number>)[e.key];
  if (n == null) return; e.preventDefault(); n = (n + tabs.length) % tabs.length; showRole(tabs[n].dataset.r!, true);
});
// the small EN | বাং switch on the phone flips the role screens in place
phone.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-ml-btn]'); if (!b) return;
  phone.dataset.mlOn = b.dataset.mlBtn; $$('[data-ml-btn]', phone).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
});

/* ================= register story ================= */
const LAYERS = { att: '#Latt', fee: '#Lfee', exam: '#Lexam', result: '#Lresult', roles: '#Lphone' } as Record<string, string>;
const homeSlots = () => { for (const k in LAYERS) $(`[data-slot="${k}"]`).appendChild($(LAYERS[k])); };

if (!motion()) {
  // reduced motion, Save-Data, no motion module: each page sits under its chapter in its interface state
  showRole('owner');
} else {
  ready();
}

function ready() {
  const drawPrep = (p: SVGGeometryElement) => { const l = p.getTotalLength(); gsap.set(p, { strokeDasharray: l, strokeDashoffset: l }); return l; };
  const marks = $$<SVGPathElement>('#Latt .mk path'); marks.forEach(drawPrep);
  drawPrep($<SVGPathElement>('#sigP'));
  drawPrep($<SVGRectElement>('#phRect'));
  gsap.set('#phRect', { fillOpacity: 0 });
  const cnt = $$('#Latt [data-cnt]');

  function attTL() {
    const tl = gsap.timeline({ defaults: { ease: 'none' } });
    $$('#Latt .row').forEach((row, i) => {
      const t = 0.1 + i * 0.07;
      tl.to($('.hw', row), { clipPath: 'inset(0 0 0 100%)', autoAlpha: 0, duration: 0.16 }, t)
        .to($('.nm', row), { clipPath: 'inset(0 0% 0 0)', duration: 0.16 }, t + 0.04)
        .fromTo($('.nm', row), { y: -4 }, { y: 0, duration: 0.16, ease: 'khataOut' }, t + 0.04)
        .to($('.mk path', row), { strokeDashoffset: (_: number, el: SVGPathElement) => el.getTotalLength(), duration: 0.12 }, t + 0.02)
        .to($('.seg', row), { clipPath: 'inset(0 0% 0 0)', duration: 0.18 }, t + 0.06)
        .fromTo(row, { borderBottomColor: 'var(--rule-blue)' }, { borderBottomColor: 'var(--line)', duration: 0.1 }, t);
    });
    const c = counts(), proxy = { v: 0 };
    tl.to('#Latt .hwhead', { clipPath: 'inset(0 0 0 100%)', autoAlpha: 0, duration: 0.12 }, 0.48)
      .to('#Latt .paper', { autoAlpha: 0, duration: 0.3 }, 0.45)
      .to('#Latt .stack .pr', { clipPath: 'inset(0 0% 0 0)', duration: 0.18 }, 0.62)
      .from('#Latt .tile', { autoAlpha: 0, y: 6, duration: 0.1, stagger: 0.03, ease: 'khataOut' }, 0.74)
      .fromTo(proxy, { v: 0 }, { v: 1, duration: 0.16, onUpdate: () => cnt.forEach((el) => { el.textContent = num(L, Math.round(c[el.dataset.cnt!] * proxy.v)); }) }, 0.74)
      .to('#Latt .demo-n', { clipPath: 'inset(0 0% 0 0)', duration: 0.1 }, 0.86)
      .fromTo('#savedTick', { strokeDasharray: 30, strokeDashoffset: 30 }, { strokeDashoffset: 0, duration: 0.08 }, 0.9)
      .to({}, { duration: 0.1 });
    return tl;
  }
  const amt = { v: 1 };
  function feeTL() {
    return gsap.timeline({ defaults: { ease: 'none' } })
      .to('#Lfee .hw', { clipPath: 'inset(0 0 0 100%)', autoAlpha: 0, duration: 0.45, stagger: 0.05 }, 0.05)
      .to('#stampC', { strokeDashoffset: 330, duration: 0.3 }, 0.1)
      .to('#Lfee .paper', { autoAlpha: 0, duration: 0.35 }, 0.35)
      .to('#Lfee .pr', { clipPath: 'inset(0 0% 0 0)', duration: 0.4 }, 0.45)
      .fromTo(amt, { v: 0 }, { v: 1, duration: 0.35, onUpdate: () => { $('#rAmt').textContent = num(L, Math.round((rAmtNow.v * amt.v) / 50) * 50); } }, 0.5)
      .to({}, { duration: 0.15 });
  }
  const examTL = () => gsap.timeline({ defaults: { ease: 'none' } }).from('#mg input', { autoAlpha: 0, y: 6, stagger: 0.04, duration: 0.2 }, 0).from('#mg [data-tot]', { autoAlpha: 0, duration: 0.2, stagger: 0.04 }, 0.4);
  const resTL = () => gsap.timeline({ defaults: { ease: 'none' } })
    .to('#Lresult .hw', { clipPath: 'inset(0 0 0 100%)', autoAlpha: 0, duration: 0.4 }, 0.05)
    .to('#resInv', { clipPath: 'inset(0% round 20px)', duration: 0.45, ease: 'khataInOut' }, 0.2)
    .to('#Lresult .paper', { autoAlpha: 0, duration: 0.2 }, 0.5)
    .to('#Lresult .pr', { clipPath: 'inset(0 0% 0 0)', duration: 0.35 }, 0.5)
    .fromTo('#Lresult .grade', { scale: 1.5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.15, ease: 'back.out(1.7)' }, 0.72)
    .to({}, { duration: 0.1 });

  gsap.set('#Lfee .pr, #Latt .demo-n', { clipPath: 'inset(0 100% 0 0)' });
  drawPrep($<SVGCircleElement>('#stampC')); gsap.set('#stampC', { strokeDashoffset: 0 });

  /* ---- hero intro (07 §5, time-based, once; nothing waits for it) ---- */
  const heroSplit = new SplitText('#h1', { type: 'lines' });
  gsap.set('#Latt .row .hw, #Latt .hwhead', { clipPath: 'inset(0 100% 0 0)' });
  gsap.timeline({ defaults: { ease: 'khataOut' } })
    .from(heroSplit.lines, { clipPath: 'inset(0 100% 0 0)', y: -6, duration: 0.75, stagger: 0.09 }, 0.1)
    .from('.hero .sub, .hero .ctas, .hero .small', { autoAlpha: 0, y: 10, duration: 0.55, stagger: 0.08 }, 0.45)
    .from('.leaf', { autoAlpha: 0, y: -8, duration: 0.5 }, 0.3)
    .from('#Latt', { autoAlpha: 0, y: -12, scale: 0.985, duration: 0.7 }, 0.25)
    .to('#Latt .hwhead', { clipPath: 'inset(0 0% 0 0)', duration: 0.5, ease: 'none' }, 0.7)
    .to('#Latt .row .hw', { clipPath: 'inset(0 0% 0 0)', duration: 0.36, ease: 'none', stagger: 0.16 }, 1.0)
    .to(marks, { strokeDashoffset: 0, duration: 0.22, ease: 'power1.out', stagger: 0.16 }, 1.2)
    .from('#railNote', { autoAlpha: 0, duration: 0.4 }, 1.8);

  /* ---- the desk calendar leaf ---- */
  let leafNow = T.leaf.month;
  function flipLeaf(txt: string) {
    if (txt === leafNow) return; leafNow = txt;
    gsap.timeline().to('#leaf', { rotationX: -90, duration: 0.2, ease: 'power2.in' }).set('#leafT', { textContent: txt }).fromTo('#leaf', { rotationX: 90 }, { rotationX: 0, duration: 0.35, ease: 'khataOut' });
  }

  const mm = gsap.matchMedia();
  /* ================== desktop: one sticky register turns its pages ================== */
  mm.add('(min-width: 1000px)', () => {
    const box = $('#box');
    ['roles', 'result', 'exam', 'fee', 'att'].forEach((k) => box.appendChild($(LAYERS[k]))); // stacking order, att on top
    const fit = () => gsap.set(box, { scale: Math.min(1, (innerHeight - 190) / 580) });
    fit(); addEventListener('resize', fit);
    if (fine) {
      const rx = gsap.quickTo(box, 'rotationY', { duration: 0.9, ease: 'power3' }), ry = gsap.quickTo(box, 'rotationX', { duration: 0.9, ease: 'power3' });
      gsap.set('.rail-in', { perspective: 1600 });
      const lean = (e: PointerEvent) => { if (scrollY > innerHeight * 0.5) { rx(0); ry(0); return; } rx((e.clientX / innerWidth - 0.5) * 5); ry(-(e.clientY / innerHeight - 0.5) * 4); };
      addEventListener('pointermove', lean);
      var unlean = () => removeEventListener('pointermove', lean);
    }
    const st = (ch: string, start: string, end: string) => ({ trigger: `[data-ch="${ch}"]`, start, end, scrub: 0.6 });
    const turn = (sel: string, next: string) => gsap.timeline({ defaults: { ease: 'none' } })
      .fromTo(next, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.02 }, 0)
      .to(sel, { rotationY: -96, duration: 1, ease: 'khataInOut' }, 0)
      .to(`${sel} .shade`, { opacity: 1, duration: 0.6 }, 0)
      .set(sel, { autoAlpha: 0 });
    gsap.set('#Lexam, #Lresult, #Lphone', { autoAlpha: 0 });

    gsap.timeline({ scrollTrigger: st('att', 'top 75%', 'center 30%') }).add(attTL());
    gsap.timeline({ scrollTrigger: st('att', 'top 75%', 'top 45%') }).to('#railNote', { autoAlpha: 0, duration: 0.5 }).set('#railNote', { textContent: T.notes.this }).to('#railNote', { autoAlpha: 1, duration: 0.5 });
    gsap.timeline({ scrollTrigger: st('fee', 'top 95%', 'top 55%') }).add(turn('#Latt', '#Lfee')).to('#railNote', { autoAlpha: 0, duration: 0.3 }, 0);
    gsap.timeline({ scrollTrigger: st('fee', 'top 55%', 'center 45%') }).add(feeTL());
    gsap.timeline({ scrollTrigger: st('exam', 'top 95%', 'top 55%') }).add(turn('#Lfee', '#Lexam'));
    gsap.timeline({ scrollTrigger: st('exam', 'top 60%', 'top 25%') }).add(examTL());
    gsap.timeline({ scrollTrigger: st('result', 'top 95%', 'top 55%') }).add(turn('#Lexam', '#Lresult'));
    gsap.timeline({ scrollTrigger: st('result', 'top 55%', 'center 45%') }).add(resTL());
    gsap.set('#phone', { autoAlpha: 0, scale: 0.9 }); gsap.set('#phone .scr', { autoAlpha: 0 });
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: st('addr', 'top 95%', 'top 35%') })
      .fromTo('#Lphone', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.02 }, 0)
      .to('#Lresult', { scale: 0.5, autoAlpha: 0, duration: 0.5, ease: 'khataInOut' }, 0)
      .to('#phone', { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'khataOut' }, 0.2)
      .to('#phRect', { strokeDashoffset: 0, duration: 0.5 }, 0.2)
      .to('#phRect', { fillOpacity: 1, duration: 0.2 }, 0.6)
      .to('#phone .scr', { autoAlpha: 1, duration: 0.25 }, 0.7);
    ScrollTrigger.create({ trigger: '[data-ch="roles"]', start: 'top 55%', onEnter: () => showRole($('#tabs [aria-selected=true]').dataset.r!), onLeaveBack: () => setScreen('site') });
    /* leaf + which page is on top; pages underneath are inert */
    const PAGE: Record<string, string> = { att: '#Latt', fee: '#Lfee', exam: '#Lexam', result: '#Lresult', addr: '#Lphone', roles: '#Lphone' };
    const current = (k: string) => $$('#box .layer').forEach((l) => { (l as any).inert = l !== $(PAGE[k]); });
    current('att');
    $$('[data-leaf]').forEach((ch) => ScrollTrigger.create({
      trigger: ch, start: 'top 55%', end: 'bottom 55%',
      onToggle: (s) => { if (s.isActive) { flipLeaf(ch.dataset.leaf!); current(ch.dataset.ch!); } },
      onLeaveBack: () => { const p = ch.previousElementSibling as HTMLElement | null; flipLeaf(p?.dataset.leaf || T.leaf.month); current(p?.dataset.ch || 'att'); },
    }));
    return () => { removeEventListener('resize', fit); unlean?.(); $$('.layer').forEach((l) => { (l as any).inert = false; }); homeSlots(); };
  });

  /* ================== phones and tablets: each page under its chapter, plays once ================== */
  mm.add('(max-width: 999px)', () => {
    gsap.set('#phone, #phone .scr', { autoAlpha: 1 }); gsap.set('#phRect', { strokeDashoffset: 0, fillOpacity: 1 });
    showRole('owner');
    const once = (el: string, tl: gsap.core.Timeline, dur: number) => { tl.pause(0); ScrollTrigger.create({ trigger: el, start: 'top 65%', once: true, onEnter: () => { gsap.to(tl, { progress: 1, duration: dur, ease: 'none' }); } }); };
    once('#Latt', attTL(), 2.4); once('#Lfee', feeTL(), 1.8); once('#Lexam', examTL(), 1.2); once('#Lresult', resTL(), 1.8);
  });

  /* ---- the letter writes itself as you read; the signature is drawn at the end ---- */
  $$('.lp').forEach((p) => { const s = new SplitText(p, { type: 'lines' }); gsap.from(s.lines, { clipPath: 'inset(0 100% 0 0)', ease: 'none', stagger: 0.25, scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 62%', scrub: 0.5 } }); });
  gsap.to('#sigP', { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.sig', start: 'top 80%', end: 'top 55%', scrub: 0.5 } });
  gsap.from('#letterSheet', { y: 24, autoAlpha: 0, duration: 0.8, ease: 'khataOut', scrollTrigger: { trigger: '#letterSheet', start: 'top 85%' } });

  /* ---- the khata closes; the cover becomes the last call to action ---- */
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#close', start: 'top top', end: 'bottom bottom', scrub: 0.7 } })
    .fromTo('#cover', { rotationY: -172 }, { rotationY: 0, duration: 1, ease: 'khataInOut' })
    .fromTo('#bshade', { opacity: 0 }, { opacity: 1, duration: 0.9 }, 0)
    .to('.front .cta-in', { opacity: 1, duration: 0.25 }, 0.95)
    .to({}, { duration: 0.3 });

  document.fonts.ready.then(() => ScrollTrigger.refresh());
  void H;
}
