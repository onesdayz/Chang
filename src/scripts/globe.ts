// 히어로 3D 로우폴리 지구본: 송도 본사 → 홍콩 · 상하이 지사를 잇는 루트를 보여 줍니다.
// three.js 는 이 파일을 동적 import 할 때만 내려받습니다(첫 화면 로딩에 영향 없음). 외부 CDN 없음.
import {
  BufferAttribute, Color, ConeGeometry, DirectionalLight, DoubleSide, Group, HemisphereLight, IcosahedronGeometry,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, OctahedronGeometry, PerspectiveCamera, QuadraticBezierCurve3,
  RingGeometry, Scene, ShaderMaterial, SRGBColorSpace, TubeGeometry, Vector3, WebGLRenderer,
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
const FOCUS = { lat: 20, lon: 116 };
const CAM_Z_WIDE = 3.3; // 데스크톱: 지구본을 크게(화면 밖으로 일부 잘림)
const CAM_Z_SQUARE = 3.9; // 모바일: 지구본 전체가 보이게

// 팔레트: 그레이 + 블루·오렌지 포인트
const ORANGE = new Color('#ff6b2c');
const BLUE = new Color('#2f6bec');
const SEA = new Color('#a9b3c2');
const LAND = [new Color('#f4f5f7'), new Color('#e9ecf0'), new Color('#dde1e7')];

function toVec(lat: number, lon: number, r = 1) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

// 육지 점 좌표 → 2° 격자 육지 판정표
function landLookup(b64: string) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const raw = new Int16Array(bytes.buffer);
  const set = new Set<number>();
  for (let i = 0; i < raw.length; i += 2) {
    const la = Math.floor(raw[i] / 200), lo = Math.floor(raw[i + 1] / 200);
    set.add(la * 1000 + lo);
  }
  return (lat: number, lon: number) => set.has(Math.floor(lat / 2) * 1000 + Math.floor(lon / 2));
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
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';
  host.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 100);
  let camZ = CAM_Z_WIDE;
  camera.position.set(0, 0, camZ);

  scene.add(new HemisphereLight('#ffffff', '#aab2bf', 2.2));
  const sun = new DirectionalLight('#ffffff', 1.4);
  sun.position.set(-3, 4, 5);
  scene.add(sun);
  const rim = new DirectionalLight('#9dbcff', 1.2);
  rim.position.set(4, -1, -2);
  scene.add(rim);

  // tilt(위도 맞춤) → spin(경도 맞춤) 순서로 중국 동부가 정면에 오도록 돌립니다.
  const tilt = new Group();
  const spin = new Group();
  tilt.add(spin);
  scene.add(tilt);
  const focus = toVec(FOCUS.lat, FOCUS.lon);
  const baseSpin = -Math.atan2(focus.x, focus.z);
  const baseTilt = ((FOCUS.lat * Math.PI) / 180) * 0.85;
  spin.rotation.y = baseSpin;
  tilt.rotation.x = baseTilt;

  // 로우폴리 지구: 정이십면체를 잘게 나눈 뒤, 육지 면은 밝게 + 살짝 솟게
  const isLand = landLookup(landDots);
  const geo = new IcosahedronGeometry(1, 20); // 면마다 독립 정점(non-indexed)
  const pos = geo.attributes.position as BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const a = new Vector3(), b = new Vector3(), c = new Vector3(), m = new Vector3();
  let seed = 3;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i); b.fromBufferAttribute(pos, i + 1); c.fromBufferAttribute(pos, i + 2);
    m.copy(a).add(b).add(c).normalize();
    // toVec 의 역변환
    const lat = (Math.asin(m.y) * 180) / Math.PI;
    let lon = (Math.atan2(m.z, -m.x) * 180) / Math.PI - 180;
    if (lon < -180) lon += 360;
    const land = isLand(lat, lon);
    const hgt = land ? 1.02 + rnd() * 0.005 : 1;
    const col = land ? LAND[Math.floor(rnd() * LAND.length)] : SEA.clone().offsetHSL(0, 0, (rnd() - 0.5) * 0.03);
    [a, b, c].forEach((v, k) => {
      v.multiplyScalar(hgt);
      pos.setXYZ(i + k, v.x, v.y, v.z);
      colors.set([col.r, col.g, col.b], (i + k) * 3);
    });
  }
  geo.setAttribute('color', new BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const earthMat = new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9, metalness: 0 });
  spin.add(new Mesh(geo, earthMat));
  // 솟은 육지 면 사이 틈을 메우는 안쪽 구
  spin.add(new Mesh(new IcosahedronGeometry(0.995, 12), new MeshStandardMaterial({ color: '#8d98a8', flatShading: true, roughness: 1 })));

  // 루트(아치)
  const arcMats: ShaderMaterial[] = [];
  ROUTES.forEach(([ia, ib], idx) => {
    const va = toVec(SITES[ia].lat, SITES[ia].lon, 1.03);
    const vb = toVec(SITES[ib].lat, SITES[ib].lon, 1.03);
    const lift = 1 + va.distanceTo(vb) * 1.25;
    const mid = va.clone().add(vb).normalize().multiplyScalar(lift);
    const curve = new QuadraticBezierCurve3(va, mid, vb);
    const mat = new ShaderMaterial({
      uniforms: {
        uDraw: { value: opts.animate ? 0 : 1 }, uTime: { value: 0 }, uOffset: { value: idx * 0.33 },
        uColor: { value: idx === 2 ? BLUE : ORANGE },
      },
      vertexShader: `varying float vU; void main(){ vU = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        uniform float uDraw; uniform float uTime; uniform float uOffset; uniform vec3 uColor; varying float vU;
        void main(){
          if (vU > uDraw) discard;
          float head = fract(uTime * 0.35 + uOffset);
          float d = vU - head;
          float pulse = exp(-d * d * 260.0);
          gl_FragColor = vec4(mix(uColor, vec3(1.0), pulse * 0.7), 1.0);
        }`,
    });
    arcMats.push(mat);
    spin.add(new Mesh(new TubeGeometry(curve, 96, 0.007, 6, false), mat));
  });

  // 거점 핀(로우폴리 원뿔) + 퍼지는 링
  const rings: Mesh[] = [];
  const anchors: Vector3[] = [];
  const down = new Vector3(0, -1, 0);
  SITES.forEach((s) => {
    const p = toVec(s.lat, s.lon, 1.03);
    anchors.push(p);
    const color = s.main ? ORANGE : BLUE;
    const len = s.main ? 0.1 : 0.08;
    const pin = new Mesh(new ConeGeometry(s.main ? 0.03 : 0.024, len, 5), new MeshStandardMaterial({ color, flatShading: true }));
    pin.position.copy(p.clone().normalize().multiplyScalar(1.03 + len / 2));
    pin.quaternion.setFromUnitVectors(down, p.clone().normalize().negate());
    spin.add(pin);
    for (let k = 0; k < 2; k++) {
      const ring = new Mesh(new RingGeometry(0.03, 0.037, 6), new MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: DoubleSide }));
      ring.position.copy(p);
      ring.lookAt(p.clone().multiplyScalar(2));
      ring.userData.phase = k * 0.5;
      spin.add(ring);
      rings.push(ring);
    }
  });

  // 주위를 떠도는 로우폴리 조각
  const shards: Mesh[] = [];
  ([['#2f6bec', 1.3, 0.6, 0.06], ['#ff6b2c', 1.22, 2.4, 0.045], ['#b9bec6', 1.35, 4.1, 0.07], ['#7ea6f7', 1.25, 5.3, 0.04]] as const).forEach(([col, r, ph, s]) => {
    const g = new Mesh(new OctahedronGeometry(s, 0), new MeshStandardMaterial({ color: col, flatShading: true }));
    g.userData = { r, ph };
    scene.add(g);
    shards.push(g);
  });

  // 크기
  let w = 0, h = 0, lonShift = 0;
  const resize = () => {
    w = host.clientWidth; h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camZ = w < 768 ? CAM_Z_SQUARE : CAM_Z_WIDE;
    lonShift = w < 768 ? -0.18 : 0; // 모바일: 거점이 화면 가운데 오도록
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(() => { resize(); if (!running) render(performance.now()); });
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
  const camDir = new Vector3();
  const start = performance.now();
  let labelAlpha = opts.animate ? 0 : 1;

  function placeLabels() {
    camDir.copy(camera.position).normalize();
    labels.forEach((el, i) => {
      const anchor = anchors[i];
      if (!anchor) return;
      tmp.copy(anchor);
      spin.localToWorld(tmp);
      const facing = tmp.clone().normalize().dot(camDir);
      tmp.project(camera);
      const x = (tmp.x * 0.5 + 0.5) * w;
      const y = (-tmp.y * 0.5 + 0.5) * h;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      el.style.opacity = String(Math.max(0, Math.min(1, (facing - 0.2) * 4)) * labelAlpha);
    });
  }

  function placeShards(t: number) {
    shards.forEach((s, i) => {
      const a2 = s.userData.ph + t * (0.15 + i * 0.03);
      s.position.set(Math.cos(a2) * s.userData.r, Math.sin(a2 * 1.3) * 0.5, Math.sin(a2) * s.userData.r * 0.6);
      s.rotation.set(t * 0.8 + i, t * 0.6 + 0.5, 0);
    });
  }

  function render(now: number) {
    const t = (now - start) / 1000;
    if (opts.animate) {
      // 등장: 지구가 돌며 자리 잡고 → 루트가 그려지고 → 라벨 표시
      arcMats.forEach((mm, i) => {
        mm.uniforms.uDraw.value = Math.min(1, Math.max(0, (t - 1.0 - i * 0.35) / 1.1));
        mm.uniforms.uTime.value = t;
      });
      labelAlpha = Math.min(1, Math.max(0, (t - 2.0) / 0.6));
      rings.forEach((r) => {
        const k = (t * 0.6 + r.userData.phase) % 1;
        r.scale.setScalar(1 + k * 1.8);
        (r.material as MeshBasicMaterial).opacity = (1 - k) * 0.9;
      });
      placeShards(t);
      cx += (tx - cx) * 0.05;
      cy += (ty - cy) * 0.05;
      const introSpin = (1 - Math.pow(1 - Math.min(1, t / 2.6), 3)) * 0.9;
      spin.rotation.y = baseSpin + lonShift - 0.9 + introSpin + Math.sin(t * 0.15) * 0.08 + cx + scrollP * 0.5;
      tilt.rotation.x = baseTilt + cy - scrollP * 0.25;
    } else {
      spin.rotation.y = baseSpin + lonShift;
      placeShards(0);
    }
    camera.position.z = camZ - scrollP * 0.6;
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
