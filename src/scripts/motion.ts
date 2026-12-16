import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { fixWidows } from './widows';

// 어색한 줄바꿈 방지 (애니메이션용 글자 나누기보다 먼저)
fixWidows();

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const $$ = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel));

let lenisRef: Lenis | null = null;

// ---------- 3D 지구본 (three.js 는 필요할 때만 불러옴) ----------
let globeScroll: ((p: number) => void) | null = null;
const globeHost = document.querySelector<HTMLElement>('[data-globe]');
if (globeHost) {
  const boot = async () => {
    try {
      const { createGlobe } = await import('./globe');
      const labelsWrap = globeHost.querySelector<HTMLElement>('[data-globe-labels]');
      const labels = labelsWrap ? $$('.globe-label', labelsWrap) : [];
      const globe = createGlobe(globeHost, labels, { animate: !reduced });
      if (!globe) return; // WebGL 미지원: 거점 목록을 그대로 둡니다.
      labelsWrap?.classList.remove('hidden');
      globeHost.classList.add('globe-ready');
      globeScroll = globe.setScroll;
    } catch (e) {
      console.warn('globe disabled', e);
    }
  };
  if ('requestIdleCallback' in window) requestIdleCallback(boot, { timeout: 800 });
  else setTimeout(boot, 200);
}

if (!reduced) {
  gsap.registerPlugin(ScrollTrigger);

  const lenis = new Lenis({ anchors: { offset: -72 }, lerp: 0.09 });
  lenisRef = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // ---------- 스크롤 진행 막대 + 헤더 숨김/표시 ----------
  const bar = document.querySelector<HTMLElement>('.scroll-progress');
  const header = document.querySelector<HTMLElement>('header');
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      if (bar) bar.style.transform = `scaleX(${self.progress})`;
      if (header) {
        const hide = self.direction === 1 && self.scroll() > 400;
        header.style.transform = hide ? 'translateY(-100%)' : '';
      }
    },
  });
  if (header) header.style.transition = 'transform .4s cubic-bezier(.2,.7,.2,1)';

  // ---------- 히어로: 등장 + 스크롤하면 깊이감 있게 빠짐 ----------
  // ---------- 로딩 화면: 00 → 100 카운트 후 위로 걷힘 ----------
  const pre = document.querySelector<HTMLElement>('[data-preloader]');
  const preOn = !!pre && document.documentElement.classList.contains('is-preloading');
  let introDelay = 0;
  if (pre && preOn) {
    const count = pre.querySelector<HTMLElement>('[data-preloader-count]');
    const pbar = pre.querySelector<HTMLElement>('[data-preloader-bar]');
    const n = { v: 0 };
    introDelay = 1.55;
    gsap.timeline({ onComplete: () => { document.documentElement.classList.remove('is-preloading'); sessionStorage.setItem('chang-pre', '1'); } })
      .to(n, { v: 100, duration: 1.1, ease: 'power2.inOut', onUpdate: () => {
        if (count) count.textContent = String(Math.round(n.v)).padStart(2, '0');
        if (pbar) pbar.style.transform = `scaleX(${n.v / 100})`;
      } })
      .to(pre, { yPercent: -100, duration: 0.8, ease: 'power4.inOut' }, '+=0.1');
  }

  const intro = gsap.timeline({ defaults: { ease: 'power4.out' }, delay: introDelay });
  intro
    .from('[data-hero-line]', { yPercent: 110, rotate: 3, duration: 1.2, stagger: 0.12 })
    .from('[data-hero]', { opacity: 0, y: 30, duration: 0.9, stagger: 0.08, ease: 'power3.out' }, '-=0.8');

  const heroSection = document.querySelector('[data-hero-section]');
  if (heroSection) {
    gsap.to('[data-hero-inner] > div:first-child', {
      yPercent: -18, opacity: 0.2, ease: 'none',
      scrollTrigger: { trigger: heroSection, start: 'top top', end: 'bottom top', scrub: true },
    });
    gsap.to('[data-globe]', {
      scale: 1.12, yPercent: 8, ease: 'none',
      scrollTrigger: {
        trigger: heroSection, start: 'top top', end: 'bottom top', scrub: true,
        onUpdate: (self) => globeScroll?.(self.progress),
      },
    });
  }

  // ---------- 키네틱 타이포 띠: 스크롤 방향과 상관없이 항상 오른쪽으로 흐름 ----------
  // 평소에는 천천히 오른쪽으로 흐르고, 스크롤하면(위·아래 모두) 스크롤 속도만큼 빨라짐.
  // 같은 문구 8번 반복이므로 한 묶음 폭(scrollWidth / 8)만큼 가면 처음 위치로 되돌려 끊김 없이 이어짐.
  $$('[data-marquee]').forEach((el) => {
    const unit = () => el.scrollWidth / 8;
    let x = -unit() * 2;
    let boost = 0;
    const setX = gsap.quickSetter(el, 'x', 'px');
    const st = ScrollTrigger.create({
      trigger: el, start: 'top bottom', end: 'bottom top',
      onUpdate: (self) => { boost = Math.min(Math.abs(self.getVelocity()) / 60, 40); },
    });
    gsap.ticker.add((_t, dt) => {
      if (!st.isActive) return;
      const u = unit();
      x += (0.6 + boost) * (dt / 16.67);
      boost *= 0.9;
      if (x >= -u) x -= u;
      setX(x);
    });
  });

  // ---------- 대형 윤곽 글자: 스크롤에 따라 크게 가로 이동 ----------
  $$('[data-ghost]').forEach((el) => {
    const dir = Number(el.dataset.ghost) || 1;
    gsap.fromTo(el, { xPercent: dir > 0 ? 8 : -22 }, {
      xPercent: dir > 0 ? -22 : 8, ease: 'none',
      scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
    });
  });

  // ---------- 어두운 띠: 둥근 카드에서 전체 화면 폭으로 펼쳐짐 ----------
  $$('[data-bleed]').forEach((el) => {
    gsap.fromTo(el, { clipPath: 'inset(0% 6% 0% 6% round 2.5rem)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 0rem)', ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 35%', scrub: 0.5 },
    });
  });

  // ---------- 지명 띠: 스크롤 속도만큼 진행 방향(오른쪽)으로 기울어짐 ----------
  $$('[data-marquee]').forEach((el) => {
    const skew = gsap.quickTo(el, 'skewX', { duration: 0.5, ease: 'power3' });
    ScrollTrigger.create({
      trigger: el, start: 'top bottom', end: 'bottom top',
      onUpdate: (self) => skew(-gsap.utils.clamp(0, 12, Math.abs(self.getVelocity()) / 150)),
      onLeave: () => skew(0), onLeaveBack: () => skew(0),
    });
  });

  // ---------- 섹션 제목: 마스크 안에서 위로 올라오기 ----------
  $$('.section-title').forEach((title) => {
    const inner = document.createElement('span');
    inner.className = 'block';
    inner.append(...Array.from(title.childNodes));
    const mask = document.createElement('span');
    mask.className = 'line-mask';
    mask.append(inner);
    title.append(mask);
    gsap.from(inner, {
      yPercent: 110, rotate: 2, duration: 1, ease: 'power4.out',
      scrollTrigger: { trigger: title, start: 'top 88%', once: true },
    });
  });

  // ---------- 요소 등장 (일반 / 3D 뒤집기) ----------
  // 깜빡임 방지: 시작 상태(숨김)를 미리 지정해 두고, 화면에 들어오면 보이게만 합니다.
  // (예전에는 화면에 들어온 순간 '보임 → 숨김 → 보임' 으로 바뀌어 깜빡였음)
  const plain = $$('[data-reveal]:not([data-reveal="flip"])');
  const flips = $$('[data-reveal="flip"]');
  gsap.set(plain, { autoAlpha: 0, y: 40 });
  gsap.set(flips, { autoAlpha: 0, y: 60, rotateX: -25, transformPerspective: 900, transformOrigin: '50% 100%' });
  ScrollTrigger.batch(plain, {
    start: 'top 90%',
    once: true,
    onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.07, overwrite: true }),
  });
  ScrollTrigger.batch(flips, {
    start: 'top 92%',
    once: true,
    onEnter: (els) => gsap.to(els, {
      autoAlpha: 1, y: 0, rotateX: 0, duration: 1, ease: 'power3.out', stagger: 0.08, overwrite: true,
      clearProps: 'transform,transformPerspective,transformOrigin',
    }),
  });
  // ---------- 협업 브랜드: 카드가 아래에서 접혀 올라오고 → 로고가 또렷해짐 ----------
  $$('[data-pop-group]').forEach((group) => {
    const cards = $$('[data-pop]', group);
    const logos = cards.map((c) => c.querySelector('img')).filter(Boolean) as HTMLElement[];
    gsap.set(cards, { autoAlpha: 0, y: 70, rotateX: -75, transformPerspective: 900, transformOrigin: '50% 100%' });
    gsap.set(logos, { autoAlpha: 0, scale: 0.55, filter: 'blur(10px)' });
    ScrollTrigger.create({
      trigger: group, start: 'top 85%', once: true,
      onEnter: () => {
        gsap.timeline()
          .to(cards, { autoAlpha: 1, y: 0, rotateX: 0, duration: 1, ease: 'power3.out', stagger: { each: 0.08, from: 'start' }, clearProps: 'transform,transformPerspective,transformOrigin' })
          .to(logos, { autoAlpha: 1, scale: 1, filter: 'blur(0px)', duration: 0.8, ease: 'back.out(2.2)', stagger: 0.08, clearProps: 'filter' }, 0.3);
      },
    });
  });

  // ---------- 패럴랙스 (data-depth: 양수=느리게, 음수=반대로) ----------
  $$('[data-depth]').forEach((el) => {
    const d = Number(el.dataset.depth) || 0.2;
    gsap.fromTo(el, { yPercent: -d * 60 }, {
      yPercent: d * 60, ease: 'none',
      scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  // ---------- 문장 띠: 스크롤에 따라 단어가 차례로 밝아짐 ----------
  const stairSteps = $$('[data-stair-step]');
  $$('[data-words]').forEach((el) => {
    const words = $$('.word', el);
    ScrollTrigger.create({
      trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true,
      onUpdate: (self) => {
        const k = Math.round(self.progress * words.length);
        words.forEach((w, i) => w.classList.toggle('is-lit', i < k));
        // 문장이 밝아지는 만큼 계단 단계도 차례로 켜짐
        const on = Math.round(self.progress * stairSteps.length);
        stairSteps.forEach((st, i) => st.classList.toggle('is-on', i < on));
      },
    });
  });

  // ---------- 계단 그래픽: 마우스 위치에 따라 기울고 층마다 다른 깊이로 움직임 ----------
  const stair = document.querySelector<HTMLElement>('[data-stair]');
  const band = stair?.closest('section');
  if (stair && band && finePointer) {
    const svg = stair.querySelector<SVGElement>('svg');
    const layers = Array.from(stair.querySelectorAll<SVGGElement>('[data-stair-layer]'));
    band.addEventListener('pointermove', (e) => {
      const r = band.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      svg?.style.setProperty('--ry', `${x * 14}deg`);
      svg?.style.setProperty('--rx', `${-y * 10}deg`);
      layers.forEach((l) => { const z = Number(l.dataset.z) || 1; l.style.transform = `translate(${x * z * 5}px, ${y * z * 4}px)`; });
    });
    band.addEventListener('pointerleave', () => {
      svg?.style.setProperty('--ry', '0deg'); svg?.style.setProperty('--rx', '0deg');
      layers.forEach((l) => { l.style.transform = ''; });
    });
  }

  // ---------- 숫자 카운터: 화면에 들어오면 0부터 올라감 ----------
  $$('[data-count]').forEach((el) => {
    const to = Number(el.dataset.count) || 0;
    const n = { v: 0 };
    el.textContent = '0';
    gsap.to(n, {
      v: to, duration: 1.6, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      onUpdate: () => { el.textContent = String(Math.round(n.v)); },
    });
  });

  // ---------- 협업 프로세스: 데스크톱에서는 스크롤에 따라 길이 이어지며 단계가 켜짐 ----------
  // 예전에는 화면을 고정(pin)했는데, 스크롤이 그 구간에서 멈춘 듯 걸려 렉처럼 느껴져서
  // 화면은 그대로 흘러가고 선과 단계만 스크롤 위치에 맞춰 채워지게 바꿈
  const fill = document.querySelector<HTMLElement>('[data-process-fill]');
  const steps = $$('[data-step]');
  const lightUp = (p: number) => steps.forEach((s, i) => s.classList.toggle('is-on', p >= i / (steps.length - 1) - 0.02));
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1024px)', () => {
    const sec = document.getElementById('process');
    if (!fill || !sec) return;
    document.documentElement.classList.add('process-pinned');
    gsap.fromTo(fill, { scaleX: 0 }, {
      scaleX: 1, ease: 'none',
      scrollTrigger: { trigger: sec.querySelector('.process-track') ?? sec, start: 'top 85%', end: 'bottom 70%', scrub: 0.4, onUpdate: (self) => lightUp(self.progress) },
    });
    return () => document.documentElement.classList.remove('process-pinned');
  });
  mm.add('(max-width: 1023px)', () => {
    // 세로 타임라인: 단계가 화면 가운데쯤 오면 차례로 켜짐
    const sts = steps.map((st) => ScrollTrigger.create({ trigger: st, start: 'top 72%', onEnter: () => st.classList.add('is-on'), onLeaveBack: () => st.classList.remove('is-on') }));
    return () => sts.forEach((t) => t.kill());
  });
  $$('[data-step] .step-node').forEach((s) => {
    gsap.from(s, { scale: 0.3, duration: 0.8, ease: 'back.out(2)', scrollTrigger: { trigger: s, start: 'top 88%', once: true } });
  });

  // ---------- 3D 기울기 카드 (마우스 사용 시) ----------
  if (finePointer) {
    $$('[data-tilt]').forEach((card) => {
      if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
      const glare = document.createElement('span');
      glare.className = 'tilt-glare';
      card.append(glare);
      const rx = gsap.quickTo(card, 'rotateX', { duration: 0.5, ease: 'power3.out' });
      const ry = gsap.quickTo(card, 'rotateY', { duration: 0.5, ease: 'power3.out' });
      gsap.set(card, { transformPerspective: 900 });
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        ry((px - 0.5) * 12);
        rx((0.5 - py) * 10);
        card.style.setProperty('--gx', `${px * 100}%`);
        card.style.setProperty('--gy', `${py * 100}%`);
      });
      card.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });

    // 자석 버튼
    $$('[data-magnetic]').forEach((btn) => {
      const x = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3.out' });
      const y = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3.out' });
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        x((e.clientX - r.left - r.width / 2) * 0.25);
        y((e.clientY - r.top - r.height / 2) * 0.35);
      });
      btn.addEventListener('pointerleave', () => { x(0); y(0); });
    });
  }
}

// ---------- 사업 분야: 누른 카드 자체가 펼쳐짐 (한 번에 하나) ----------
{
  const acc = document.querySelector<HTMLElement>('[data-biz-accordion]');
  const items = $$('[data-biz-item]');
  const btnOf = (it: HTMLElement) => it.querySelector<HTMLButtonElement>('[data-biz-toggle]')!;
  const panelOf = (it: HTMLElement) => it.querySelector<HTMLElement>('[data-biz-panel]')!;
  const wide = () => window.matchMedia('(min-width: 1024px)').matches;
  const setOpen = (it: HTMLElement, open: boolean) => {
    if (it.classList.contains('is-open') === open) return;
    const panel = panelOf(it);
    btnOf(it).setAttribute('aria-expanded', String(open));
    if (!wide() && !reduced) {
      // 모바일: 카드 안에서 높이가 늘어나며 펼쳐짐
      if (open) {
        it.classList.add('is-open');
        const h = panel.scrollHeight;
        panel.animate([{ height: '0px', opacity: 0 }, { height: `${h}px`, opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.7,.2,1)' });
      } else {
        const h = panel.scrollHeight;
        const a = panel.animate([{ height: `${h}px`, opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 360, easing: 'cubic-bezier(.2,.7,.2,1)' });
        a.onfinish = () => it.classList.remove('is-open');
      }
    } else {
      it.classList.toggle('is-open', open);
    }
  };
  const sync = () => acc?.classList.toggle('has-open', items.some((it) => btnOf(it).getAttribute('aria-expanded') === 'true'));
  items.forEach((it) => btnOf(it).addEventListener('click', () => {
    const willOpen = btnOf(it).getAttribute('aria-expanded') !== 'true';
    items.forEach((o) => o !== it && setOpen(o, false));
    setOpen(it, willOpen);
    sync();
    setTimeout(() => { if (typeof ScrollTrigger !== 'undefined') { ScrollTrigger.sort(); ScrollTrigger.refresh(); } }, 900);
  }));
  const fromHash = () => {
    const it = items.find((x) => `#${x.id}` === location.hash);
    if (it) { items.forEach((o) => setOpen(o, o === it)); sync(); }
  };
  fromHash();
  window.addEventListener('hashchange', fromHash);
}

// ---------- 그룹 네트워크 카드 그래픽: 마우스를 따라 층별로 움직이고, 터치하면 들어 올림 ----------
if (!reduced) {
  $$('[data-node-card]').forEach((card) => {
    const reset = () => { card.style.setProperty('--px', '0'); card.style.setProperty('--py', '0'); };
    card.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--px', (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
      card.style.setProperty('--py', (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
    });
    card.addEventListener('pointerleave', reset);
    card.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'mouse') return;
      $$('[data-node-card].is-active').forEach((c) => c !== card && c.classList.remove('is-active'));
      card.classList.toggle('is-active');
    });
  });
}

// 이미지·폰트가 다 불러와진 뒤 효과의 시작 위치를 화면 순서대로 다시 계산
if (!reduced) {
  const resort = () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); };
  resort();
  window.addEventListener('load', resort, { once: true });
}

// 동작 줄이기: 계단 단계를 처음부터 모두 켠 상태로 보여줌
if (reduced) document.querySelectorAll('[data-stair-step]').forEach((e) => e.classList.add('is-on'));
