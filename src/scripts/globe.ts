// 히어로 3D 지구본: 송도 본사 → 홍콩 · 상하이 지사를 잇는 루트를 보여 줍니다.
// three.js 는 이 파일을 동적 import 할 때만 내려받습니다(첫 화면 로딩에 영향 없음). 외부 CDN 없음.
import {
  AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, Color, Group, Mesh,
  MeshBasicMaterial, PerspectiveCamera, Points, QuadraticBezierCurve3, RingGeometry,
  Scene, ShaderMaterial, SphereGeometry, TubeGeometry, Vector3, WebGLRenderer,
} from 'three';
import landDots from './land-dots';

type Site = { lat: number; lon: number; main?: boolean };
// 거점 좌표: 인천 송도, 홍콩, 상하이
const SITES: Site[] = [
  { lat: 37.39, lon: 126.64, main: true },
  { lat: 22.32, lon: 114.17 },
  { lat: 31.23, lon: 121.47 },
];
// 루트: 송도→홍콩, 홍콩→상하이, 송도→상하이
const ROUTES: [number, number][] = [[0, 1], [1, 2], [0, 2]];
// 세 거점(위도 22~37°)의 가운데쯤이 지구본 정면 중앙에 오도록 맞춤
const FOCUS = { lat: 27, lon: 120 };
const CAM_Z_WIDE = 3.1; // 데스크톱: 지구본을 크게(화면 밖으로 일부 잘림)
const CAM_Z_SQUARE = 3.7; // 모바일: 지구본 전체가 보이게

const ORANGE = new Color('#f5a623');
const BRAND = new Color('#ff5a2c');
const BLUE = new Color('#5aa9ff');

function toVec(lat: number, lon: number, r = 1) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

function decodeDots(b64: string) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Int16Array(bytes.buffer);
}

export interface Globe {
  setScroll(p: number): void;
  destroy(): void;
}

export function createGlobe(host: HTMLElement, labels: HTMLElement[], opts: { animate: boolean }): Globe | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch {
    return null;
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';
  host.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 100);
  let camZ = CAM_Z_WIDE;
  camera.position.set(0, 0, camZ);

  // tilt(위도 맞춤) → spin(경도 맞춤) 순서로 중국 동부가 정면에 오도록 돌립니다.
  const tilt = new Group();
  const spin = new Group();
  tilt.add(spin);
  scene.add(tilt);
  const focus = toVec(FOCUS.lat, FOCUS.lon);
  const baseSpin = -Math.atan2(focus.x, focus.z);
  const baseTilt = (FOCUS.lat * Math.PI) / 180;
  spin.rotation.y = baseSpin;
  tilt.rotation.x = baseTilt;

  // 바다(속이 찬 구) — 뒤쪽 점을 가립니다.
  spin.add(new Mesh(new SphereGeometry(0.985, 64, 48), new MeshBasicMaterial({ color: '#082a50' })));

  // 대기 글로우
  const atmosphere = new Mesh(
    new SphereGeometry(1.12, 64, 48),
    new ShaderMaterial({
      side: BackSide, transparent: true, blending: AdditiveBlending, depthWrite: false,
      uniforms: { uColor: { value: new Color('#3b8cff') } },
      vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 uColor; varying vec3 vN; void main(){ float i = pow(clamp(0.62 - dot(vN, vec3(0.0,0.0,1.0)), 0.0, 1.0), 2.4); gl_FragColor = vec4(uColor * i * 1.1, i); }`,
    }),
  );
  scene.add(atmosphere);

  // 육지 점
  const raw = decodeDots(landDots);
  const count = raw.length / 2;
  const pos = new Float32Array(count * 3);
  const glow = new Float32Array(count);
  const eastAsia = toVec(31, 121);
  for (let i = 0; i < count; i++) {
    const v = toVec(raw[i * 2] / 100, raw[i * 2 + 1] / 100);
    pos.set([v.x, v.y, v.z], i * 3);
    // 한·중 지역은 더 밝게
    glow[i] = Math.max(0, (v.dot(eastAsia) - 0.94) / 0.06);
  }
  const dotsGeo = new BufferGeometry();
  dotsGeo.setAttribute('position', new BufferAttribute(pos, 3));
  dotsGeo.setAttribute('aGlow', new BufferAttribute(glow, 1));
  const dotsMat = new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uSize: { value: 2.4 * dpr }, uReveal: { value: opts.animate ? 0 : 1 } },
    vertexShader: `
      attribute float aGlow; uniform float uSize; uniform float uReveal;
      varying float vGlow; varying float vFace;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        vec3 n = normalize(normalMatrix * position);
        vFace = smoothstep(-0.05, 0.5, n.z) * smoothstep(0.0, 1.0, uReveal * 1.6 - (1.0 - n.z) * 0.6);
        vGlow = aGlow;
        gl_PointSize = uSize * (1.0 + aGlow * 0.6) * (3.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying float vGlow; varying float vFace;
      void main(){
        vec2 c = gl_PointCoord - 0.5; if (dot(c,c) > 0.25) discard;
        vec3 col = mix(vec3(0.36,0.55,0.80), vec3(1.0,0.93,0.82), vGlow);
        gl_FragColor = vec4(col, (0.45 + vGlow * 0.5) * vFace);
      }`,
  });
  spin.add(new Points(dotsGeo, dotsMat));

  // 루트(아치)
  const arcMats: ShaderMaterial[] = [];
  ROUTES.forEach(([a, b], idx) => {
    const va = toVec(SITES[a].lat, SITES[a].lon, 1.005);
    const vb = toVec(SITES[b].lat, SITES[b].lon, 1.005);
    const lift = 1 + va.distanceTo(vb) * 1.25;
    const mid = va.clone().add(vb).normalize().multiplyScalar(lift);
    const curve = new QuadraticBezierCurve3(va, mid, vb);
    const mat = new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending,
      uniforms: {
        uDraw: { value: opts.animate ? 0 : 1 }, uTime: { value: 0 }, uOffset: { value: idx * 0.33 },
        uColor: { value: ORANGE },
      },
      vertexShader: `varying float vU; void main(){ vU = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        uniform float uDraw; uniform float uTime; uniform float uOffset; uniform vec3 uColor; varying float vU;
        void main(){
          if (vU > uDraw) discard;
          float head = fract(uTime * 0.35 + uOffset);
          float d = vU - head;
          float pulse = exp(-d * d * 260.0);
          gl_FragColor = vec4(uColor * (0.55 + pulse * 2.2), 0.55 + pulse * 0.45);
        }`,
    });
    arcMats.push(mat);
    spin.add(new Mesh(new TubeGeometry(curve, 96, 0.0055, 8, false), mat));
  });

  // 거점 마커 + 퍼지는 링
  const rings: Mesh[] = [];
  const anchors: Vector3[] = [];
  SITES.forEach((s) => {
    const p = toVec(s.lat, s.lon, 1.006);
    anchors.push(p);
    const color = s.main ? BRAND : BLUE;
    const dot = new Mesh(new SphereGeometry(s.main ? 0.022 : 0.017, 16, 12), new MeshBasicMaterial({ color }));
    dot.position.copy(p);
    spin.add(dot);
    for (let k = 0; k < 2; k++) {
      const ring = new Mesh(
        new RingGeometry(0.03, 0.036, 40),
        new MeshBasicMaterial({ color, transparent: true, depthWrite: false, blending: AdditiveBlending }),
      );
      ring.position.copy(p);
      ring.lookAt(p.clone().multiplyScalar(2));
      ring.userData.phase = k * 0.5;
      spin.add(ring);
      rings.push(ring);
    }
  });

  // 크기
  let w = 0, h = 0;
  const resize = () => {
    w = host.clientWidth; h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camZ = w / h < 1.15 ? CAM_Z_SQUARE : CAM_Z_WIDE;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(() => { resize(); if (!running) render(0); });
  ro.observe(host);
  resize();

  // 포인터 패럴랙스(마우스만)
  let tx = 0, ty = 0, cx = 0, cy = 0;
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    tx = (e.clientX / window.innerWidth - 0.5) * 0.35;
    ty = (e.clientY / window.innerHeight - 0.5) * 0.2;
  };
  if (opts.animate) window.addEventListener('pointermove', onPointer, { passive: true });

  let scrollP = 0;
  const tmp = new Vector3();
  const start = performance.now();

  const cards = labels.map((el) => el.querySelector<HTMLElement>('.globe-label__card'));
  let hostLeft = host.getBoundingClientRect().left;
  window.addEventListener('resize', () => { hostLeft = host.getBoundingClientRect().left; }, { passive: true });

  function placeLabels() {
    labels.forEach((el, i) => {
      const a = anchors[i];
      if (!a) return;
      tmp.copy(a);
      spin.localToWorld(tmp);
      const facing = tmp.clone().normalize().dot(camera.position.clone().normalize());
      tmp.project(camera);
      const x = (tmp.x * 0.5 + 0.5) * w;
      const y = (-tmp.y * 0.5 + 0.5) * h;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      // 좁은 화면: 이름표 카드가 화면 밖으로 잘리지 않게 안쪽으로 밀어 넣음 (점 위치는 그대로)
      const card = cards[i];
      if (card) {
        const cw = card.offsetWidth;
        const side = el.dataset.side;
        const left = hostLeft + x + (side === 'left' ? -14 - cw : side === 'up' ? -cw / 2 : 14);
        const shift = Math.min(0, window.innerWidth - 8 - (left + cw)) + Math.max(0, 8 - left);
        card.style.translate = shift ? `${shift.toFixed(1)}px 0` : '';
      }
      el.style.opacity = String(Math.max(0, Math.min(1, (facing - 0.2) * 4)) * labelAlpha);
    });
  }

  let labelAlpha = opts.animate ? 0 : 1;
  function render(now: number) {
    const t = (now - start) / 1000;
    if (opts.animate) {
      // 등장: 점이 퍼지고 → 루트가 그려지고 → 라벨 표시
      const intro = Math.min(1, t / 2.2);
      dotsMat.uniforms.uReveal.value = 1 - Math.pow(1 - intro, 3);
      arcMats.forEach((m, i) => {
        m.uniforms.uDraw.value = Math.min(1, Math.max(0, (t - 1.2 - i * 0.35) / 1.1));
        m.uniforms.uTime.value = t;
      });
      labelAlpha = Math.min(1, Math.max(0, (t - 2.2) / 0.6));
      rings.forEach((r) => {
        const k = (t * 0.6 + r.userData.phase) % 1;
        r.scale.setScalar(1 + k * 1.8);
        (r.material as MeshBasicMaterial).opacity = (1 - k) * 0.8;
      });
      cx += (tx - cx) * 0.05;
      cy += (ty - cy) * 0.05;
      const introSpin = (1 - Math.pow(1 - Math.min(1, t / 2.6), 3)) * 0.9;
      spin.rotation.y = baseSpin - 0.9 + introSpin + Math.sin(t * 0.15) * 0.08 + cx + scrollP * 0.5;
      tilt.rotation.x = baseTilt + cy - scrollP * 0.25;
    } else {
      spin.rotation.y = baseSpin;
    }
    camera.position.z = camZ - scrollP * 0.9;
    renderer.render(scene, camera);
    placeLabels();
  }

  // 화면에 보일 때만 그립니다(배터리·성능).
  let running = false, raf = 0, inView = true;
  const loop = (now: number) => { render(now); raf = requestAnimationFrame(loop); };
  const update = () => {
    const should = opts.animate && inView && !document.hidden;
    if (should && !running) { running = true; raf = requestAnimationFrame(loop); }
    if (!should && running) { running = false; cancelAnimationFrame(raf); }
  };
  const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; update(); });
  io.observe(host);
  document.addEventListener('visibilitychange', update);
  render(start);
  update();

  return {
    setScroll(p) { scrollP = p; if (!running) render(performance.now()); },
    destroy() {
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', update);
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
