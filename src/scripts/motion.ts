import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduced) {
  gsap.registerPlugin(ScrollTrigger);

  const lenis = new Lenis({ anchors: { offset: -72 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // 첫 화면 요소 순차 등장
  gsap.from('[data-hero]', { opacity: 0, y: 30, duration: 0.9, ease: 'power3.out', stagger: 0.08 });

  // data-reveal 요소를 스크롤 시 서서히 표시
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    once: true,
    onEnter: (els) => gsap.from(els, { opacity: 0, y: 40, duration: 0.8, ease: 'power2.out', stagger: 0.08 }),
  });
}
