// One clock (04 §4.1): GSAP ticker drives Lenis and every timeline.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
export const khataOut = CustomEase.create('khataOut', '0.23,1,0.32,1');
export const khataInOut = CustomEase.create('khataInOut', '0.77,0,0.175,1');

export const H = document.documentElement;
/** Motion mode: set by the head script (no reduced motion, no Save-Data). */
export const motion = () => H.classList.contains('m');
export const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const lang = (H.lang === 'bn' ? 'bn' : 'en') as 'en' | 'bn';
export const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T;
export const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[];

/** Lenis only on fine pointers in motion mode; touch, reduced motion and Save-Data keep native scroll. */
export let lenis: Lenis | null = null;
if (motion() && fine) {
  (window as any).__motion = true;
  lenis = new Lenis({ autoRaf: false, lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
} else if (motion()) {
  (window as any).__motion = true;
}

export { gsap, ScrollTrigger, SplitText };
