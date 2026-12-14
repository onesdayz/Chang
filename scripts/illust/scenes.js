// 로우폴리 일러스트 장면 정의. render.mjs 가 브라우저에서 장면별로 그려 PNG 로 저장합니다.
// 팔레트: 그레이 베이스 + 블루·오렌지 포인트
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const C = {
  g0: '#f5f6f8', g1: '#e6e9ed', g2: '#d3d7dd', g3: '#b9bec6', g4: '#959ca7', g5: '#6b727d', g6: '#454b54', g7: '#2b3037',
  blue: '#2f6bec', blueL: '#7ea6f7', blueD: '#1f4fb8',
  orange: '#ff6b2c', orangeL: '#ffa06e', orangeD: '#e2501a',
};

let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.82, metalness: 0, ...o });

function jitter(geo, amt, keepTop = false) {
  const g = mergeVertices(geo.toNonIndexed().deleteAttribute('normal').deleteAttribute('uv') && geo);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    if (keepTop && p.getY(i) > 0) continue;
    p.setXYZ(i, p.getX(i) + (rand() - 0.5) * amt, p.getY(i) + (rand() - 0.5) * amt, p.getZ(i) + (rand() - 0.5) * amt);
  }
  g.computeVertexNormals();
  return g;
}

function mesh(geo, color, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(geo, typeof color === 'string' ? mat(color, o) : color);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
const box = (w, h, d, c, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z);

// 떠 있는 섬(플랫폼)
function island(r = 4, sides = 7) {
  const g = new THREE.Group();
  const top = mesh(new THREE.CylinderGeometry(r, r * 0.96, 0.5, sides), C.g1, 0, -0.25, 0);
  const rim = mesh(new THREE.CylinderGeometry(r * 0.96, r * 0.9, 0.35, sides), C.g3, 0, -0.67, 0);
  const rock = mesh(jitter(new THREE.ConeGeometry(r * 0.9, r * 0.7, sides, 2), r * 0.1), C.g4, 0, -0.85 - r * 0.35, 0);
  rock.rotation.x = Math.PI;
  rock.receiveShadow = false;
  g.add(top, rim, rock);
  return g;
}

function tree(x, z, s = 1, c = C.g3) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.06 * s, 0.08 * s, 0.4 * s, 5), C.g5, 0, 0.2 * s, 0));
  g.add(mesh(jitter(new THREE.ConeGeometry(0.42 * s, 0.9 * s, 6), 0.06 * s), c, 0, 0.75 * s, 0));
  g.add(mesh(jitter(new THREE.ConeGeometry(0.32 * s, 0.7 * s, 6), 0.05 * s), c, 0, 1.15 * s, 0));
  g.position.set(x, 0, z);
  return g;
}

function rock(x, z, s = 0.4, c = C.g3) {
  const m = mesh(jitter(new THREE.IcosahedronGeometry(s, 0), s * 0.3), c, x, s * 0.5, z);
  m.scale.y = 0.7;
  return m;
}

function wheel(x, y, z, r = 0.28) {
  const m = mesh(new THREE.CylinderGeometry(r, r, 0.22, 8), C.g7, x, y, z);
  m.rotation.x = Math.PI / 2;
  return m;
}

function phone(w, h, screenColor = C.g0) {
  const g = new THREE.Group();
  g.add(box(w, h, 0.22, C.g7, 0, 0, 0));
  g.add(box(w * 0.88, h * 0.9, 0.02, screenColor, 0, h * 0.05, 0.12));
  return g;
}

function arc(a, b, lift, color = C.orange, r = 0.06) {
  const mid = a.clone().add(b).multiplyScalar(0.5);
  mid.y += lift;
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  return mesh(new THREE.TubeGeometry(curve, 40, r, 6), mat(color, { emissive: color, emissiveIntensity: 0.25 }));
}

function dots(points, color = C.orange, r = 0.07) {
  const g = new THREE.Group();
  points.forEach((p) => g.add(mesh(new THREE.IcosahedronGeometry(r, 0), color, p.x, p.y, p.z)));
  return g;
}

function gem(x, y, z, s, c) {
  const m = mesh(new THREE.OctahedronGeometry(s, 0), c, x, y, z);
  m.rotation.set(0.4, 0.6, 0.2);
  return m;
}

function heart(x, y, z, s, c = C.orange) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.IcosahedronGeometry(0.5, 0), c, -0.32, 0.25, 0));
  g.add(mesh(new THREE.IcosahedronGeometry(0.5, 0), c, 0.32, 0.25, 0));
  const t = mesh(new THREE.ConeGeometry(0.72, 1.0, 4), c, 0, -0.35, 0);
  t.rotation.set(Math.PI, Math.PI / 4, 0);
  g.add(t);
  g.scale.setScalar(s);
  g.position.set(x, y, z);
  return g;
}

function bubble(x, y, z, s, c = C.blue) {
  const g = new THREE.Group();
  g.add(box(1.4, 0.9, 0.3, c, 0, 0, 0));
  const tail = mesh(new THREE.ConeGeometry(0.2, 0.4, 3), c, -0.4, -0.12, 0);
  tail.rotation.z = Math.PI;
  g.add(tail);
  [-0.35, 0, 0.35].forEach((dx) => g.add(mesh(new THREE.IcosahedronGeometry(0.09, 0), C.g0, dx, 0.45, 0.17)));
  g.scale.setScalar(s);
  g.position.set(x, y, z);
  return g;
}

// ---------- 장면 ----------
export const scenes = {
  // 01 B2B 총판·대리점: 창고 · 트럭 · 팔레트
  b2b(root) {
    root.add(island(4.3));
    // 창고
    const wh = new THREE.Group();
    wh.add(box(2.6, 1.5, 2.0, C.g0, 0, 0, 0));
    const roof = mesh(new THREE.CylinderGeometry(1.15, 1.15, 2.7, 3), C.blue, 0, 1.5 + 0.55, 0);
    roof.rotation.set(0, 0, Math.PI / 2);
    roof.rotation.order = 'ZYX';
    roof.rotation.y = Math.PI / 2;
    roof.scale.set(1, 1, 1);
    wh.add(roof);
    wh.add(box(1.0, 0.95, 0.05, C.g5, 0, 0, 1.01));
    for (let i = 0; i < 4; i++) wh.add(box(0.9, 0.06, 0.05, C.g4, 0, 0.18 + i * 0.22, 1.04));
    wh.position.set(-1.4, 0, -1.3);
    wh.rotation.y = 0.15;
    root.add(wh);
    // 트럭
    const tr = new THREE.Group();
    tr.add(box(2.4, 1.3, 1.2, C.g0, 0, 0.35, 0));
    tr.add(box(2.42, 0.18, 1.22, C.orange, 0, 0.95, 0));
    tr.add(box(0.9, 1.0, 1.15, C.blue, 1.7, 0.35, 0));
    tr.add(box(0.05, 0.4, 0.9, C.g6, 2.16, 0.85, 0));
    tr.add(box(3.5, 0.18, 1.0, C.g6, 0.5, 0.2, 0));
    [-0.7, 0.3, 1.75].forEach((x) => { tr.add(wheel(x, 0.28, 0.55)); tr.add(wheel(x, 0.28, -0.55)); });
    tr.position.set(0.3, 0, 1.6);
    tr.rotation.y = -0.35;
    root.add(tr);
    // 팔레트 + 박스
    const pl = new THREE.Group();
    pl.add(box(1.8, 0.15, 1.8, C.g4, 0, 0, 0));
    const cols = [C.g2, C.g1, C.g2, C.orangeL];
    let k = 0;
    for (let y = 0; y < 3; y++) for (let x = 0; x < 2; x++) for (let z = 0; z < 2; z++) {
      if (y === 2 && x + z > 1) continue;
      pl.add(box(0.8, 0.7, 0.8, cols[k++ % 4], -0.42 + x * 0.84, 0.15 + y * 0.72, -0.42 + z * 0.84));
      pl.add(box(0.12, 0.02, 0.81, C.orange, -0.42 + x * 0.84, 0.85 + y * 0.72, -0.42 + z * 0.84));
    }
    pl.position.set(2.1, 0, -1.0);
    root.add(pl);
    root.add(tree(-3.0, 1.2, 0.9), tree(-2.6, 2.3, 0.7), tree(3.2, 1.8, 0.8), rock(-0.2, -3.2, 0.35));
    root.add(gem(2.8, 4.1, -2.4, 0.35, C.blue), gem(-3.4, 3.4, 0.6, 0.25, C.orange));
  },

  // 02 중국 온라인 TP: 스마트폰 쇼핑몰 · 쇼핑백 · 택배
  tp(root) {
    root.add(island(4.3));
    const ph = phone(2.3, 4.2);
    // 화면 구성: 상단 바, 상품 카드, 구매 버튼
    ph.add(box(2.0, 0.35, 0.03, C.orange, 0, 3.45, 0.13));
    [[-0.5, 2.25], [0.5, 2.25], [-0.5, 1.05], [0.5, 1.05]].forEach(([x, y], i) => {
      ph.add(box(0.9, 1.05, 0.04, i === 1 ? C.blueL : C.g1, x, y, 0.13));
      ph.add(box(0.55, 0.45, 0.08, i === 1 ? C.blue : C.g3, x, y + 0.42, 0.14));
    });
    ph.add(box(1.6, 0.35, 0.05, C.blue, 0, 0.42, 0.13));
    ph.position.set(-0.6, 0.15, -0.6);
    ph.rotation.set(-0.08, 0.45, 0);
    root.add(ph);
    // 쇼핑백
    const bag = (c, h, x, z, ry) => {
      const g = new THREE.Group();
      g.add(box(1.1, h, 0.55, c, 0, 0, 0));
      const hd = mesh(new THREE.TorusGeometry(0.28, 0.05, 4, 8, Math.PI), C.g6, 0, h, 0);
      g.add(hd);
      g.position.set(x, 0, z);
      g.rotation.y = ry;
      return g;
    };
    root.add(bag(C.orange, 1.3, 1.9, 0.6, -0.3), bag(C.g0, 1.0, 2.6, -0.6, 0.2), bag(C.blue, 0.9, 1.1, 1.8, -0.6));
    // 택배 상자
    root.add(box(0.8, 0.6, 0.8, C.g2, -2.4, 0, 1.4), box(0.6, 0.45, 0.6, C.g1, -2.3, 0.6, 1.4), box(0.5, 0.02, 0.81, C.orange, -2.4, 0.6, 1.4));
    // 떠다니는 코인
    [[2.2, 3.6, -1.6], [3.0, 2.6, 0.4]].forEach(([x, y, z]) => {
      const coin = mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.12, 10), C.orange, x, y, z);
      coin.rotation.set(Math.PI / 2.4, 0.3, 0.3);
      root.add(coin);
    });
    root.add(tree(-3.2, -0.8, 0.8), tree(-1.8, 2.9, 0.6), gem(-3.0, 4.2, -1.8, 0.3, C.blue));
  },

  // 03 마케팅·홍보: 라이브 방송 폰 · 메가폰 · 하트 · 말풍선
  marketing(root) {
    root.add(island(4.3));
    const ph = phone(2.0, 3.8, C.g2);
    ph.add(box(0.8, 0.3, 0.04, C.orange, -0.4, 3.2, 0.13));
    const play = mesh(new THREE.ConeGeometry(0.45, 0.7, 3), C.g0, 0, 1.9, 0.18);
    play.rotation.set(0, 0, -Math.PI / 2);
    ph.add(play);
    ph.add(box(1.5, 0.12, 0.04, C.g4, 0, 0.55, 0.13), box(0.9, 0.12, 0.05, C.blue, -0.3, 0.55, 0.14));
    ph.position.set(-0.4, 0.15, -0.8);
    ph.rotation.set(-0.06, 0.35, 0);
    root.add(ph);
    // 삼각대 링라이트
    const rl = new THREE.Group();
    [0, 2.1, 4.2].forEach((a) => {
      const leg = mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 4), C.g6, Math.cos(a) * 0.35, 1.0, Math.sin(a) * 0.35);
      leg.rotation.set(Math.sin(a) * 0.32, 0, -Math.cos(a) * 0.32);
      rl.add(leg);
    });
    rl.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 4), C.g6, 0, 2.6, 0));
    rl.add(mesh(new THREE.TorusGeometry(0.6, 0.12, 4, 10), C.g0, 0, 3.4, 0));
    rl.position.set(-2.8, 0, 0.6);
    rl.rotation.y = 0.9;
    root.add(rl);
    // 메가폰
    const mg = new THREE.Group();
    mg.add(mesh(new THREE.CylinderGeometry(0.75, 0.3, 1.4, 8, 1, true), mat(C.orange, { side: THREE.DoubleSide }), 0, 0, 0));
    mg.add(mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.5, 8), C.g6, 0, -0.9, 0));
    mg.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.6, 5), C.g5, 0.2, -0.95, 0.3));
    mg.position.set(2.1, 1.1, 1.2);
    mg.rotation.set(0.9, 0, -0.5);
    root.add(mg);
    root.add(heart(2.4, 3.6, -1.2, 0.55), heart(1.5, 4.7, -0.4, 0.32, C.orangeL), bubble(-2.3, 4.4, -0.8, 0.8), bubble(3.1, 2.8, -2.4, 0.55, C.g4));
    root.add(tree(2.9, -1.9, 0.8), rock(-1.0, 2.8, 0.35));
  },

  // 04 외국인 환자유치: 병원 · 비행기 · 항로
  medical(root) {
    root.add(island(4.3));
    const hp = new THREE.Group();
    hp.add(box(2.8, 2.4, 1.8, C.g0, 0, 0, 0));
    hp.add(box(1.4, 1.5, 1.6, C.g1, 2.0, 0, 0.1));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) hp.add(box(0.42, 0.32, 0.05, C.blueL, -1.0 + c * 0.66, 0.55 + r * 0.6, 0.91));
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) hp.add(box(0.38, 0.3, 0.05, C.blueL, 1.7 + c * 0.6, 0.45 + r * 0.55, 0.91));
    hp.add(box(1.1, 0.12, 0.6, C.orange, 0, 0.9, 1.15), box(0.8, 0.8, 0.05, C.g6, 0, 0, 0.92));
    // 옥상 십자 사인
    hp.add(box(1.1, 1.1, 0.12, C.g0, 0, 2.4, 0), box(0.8, 0.24, 0.16, C.blue, 0, 2.83, 0), box(0.24, 0.8, 0.16, C.blue, 0, 2.55, 0));
    hp.position.set(-0.9, 0, -0.7);
    hp.rotation.y = 0.2;
    root.add(hp);
    // 비행기
    const pl = new THREE.Group();
    const body = mesh(new THREE.CylinderGeometry(0.28, 0.22, 2.6, 8), C.g0, 0, 0, 0);
    body.rotation.z = Math.PI / 2;
    const nose = mesh(new THREE.ConeGeometry(0.28, 0.6, 8), C.g0, 1.6, 0, 0);
    nose.rotation.z = -Math.PI / 2;
    pl.add(body, nose, box(0.7, 0.06, 2.8, C.g2, 0, -0.05, 0), box(0.45, 0.05, 1.0, C.g2, -1.15, 0.05, 0), box(0.45, 0.6, 0.06, C.blue, -1.15, 0.1, 0), box(2.0, 0.08, 0.3, C.blue, 0.1, 0.0, 0).translateY(-0.05));
    pl.children[pl.children.length - 1].scale.set(1, 1, 1.9);
    pl.position.set(1.4, 4.4, -1.4);
    pl.rotation.set(0.15, 0.6, 0.18);
    root.add(pl);
    root.add(dots([new THREE.Vector3(-0.2, 4.0, -0.3), new THREE.Vector3(-0.9, 3.6, 0.4), new THREE.Vector3(-1.5, 3.1, 1.1), new THREE.Vector3(-2.0, 2.5, 1.8)], C.orange, 0.1));
    root.add(tree(2.6, 1.8, 0.9), tree(3.2, 0.6, 0.7), tree(-3.0, 1.6, 0.8), rock(0.8, 2.6, 0.3));
    // 구급차
    const amb = new THREE.Group();
    amb.add(box(1.5, 0.8, 0.8, C.g0, 0, 0.2, 0), box(0.5, 0.6, 0.78, C.g0, 0.95, 0.2, 0), box(1.52, 0.12, 0.82, C.orange, 0, 0.55, 0), box(0.3, 0.12, 0.3, C.blue, 0, 1.0, 0));
    [-0.45, 0.85].forEach((x) => { amb.add(wheel(x, 0.2, 0.4, 0.2)); amb.add(wheel(x, 0.2, -0.4, 0.2)); });
    amb.position.set(1.4, 0, 2.3);
    amb.rotation.y = -0.5;
    root.add(amb);
  },

  // 회사 소개: 송도 · 홍콩 · 상하이 세 섬을 잇는 루트
  hubs(root) {
    const mk = (x, z, r) => { const g = island(r, 6); g.position.set(x, 0, z); g.scale.setScalar(1); return g; };
    const songdo = mk(-4.2, 0.8, 2.0), hk = mk(0.2, 2.4, 1.8), sh = mk(3.8, -1.2, 2.0);
    // 송도: 유리 타워
    [[0, 0, 3.4, C.blueL], [0.9, 0.4, 2.4, C.g0], [-0.8, 0.5, 1.8, C.g1], [0.3, -0.9, 2.0, C.blue]].forEach(([x, z, h, c]) => songdo.add(box(0.75, h, 0.75, c, x, 0, z)));
    songdo.add(box(0.5, 0.12, 0.5, C.orange, 0, 3.4, 0));
    // 홍콩: 스카이라인
    [[-0.7, 0.2, 1.6], [0, -0.2, 2.6], [0.7, 0.3, 1.9], [0.1, 0.8, 1.1]].forEach(([x, z, h], i) => hk.add(box(0.6, h, 0.6, i === 1 ? C.g0 : C.g2, x, 0, z)));
    const hkTop = mesh(new THREE.ConeGeometry(0.3, 0.7, 4), C.blue, 0, 2.95, -0.2);
    hk.add(hkTop);
    // 상하이: 동방명주 형태
    sh.add(mesh(new THREE.CylinderGeometry(0.1, 0.16, 3.8, 6), C.g2, 0, 1.9, 0));
    sh.add(mesh(new THREE.IcosahedronGeometry(0.55, 1), C.orange, 0, 1.2, 0), mesh(new THREE.IcosahedronGeometry(0.38, 1), C.orange, 0, 2.7, 0));
    sh.add(box(0.6, 1.4, 0.6, C.g1, 1.0, 0, 0.5), box(0.55, 2.0, 0.55, C.g0, -0.9, 0, -0.4));
    root.add(songdo, hk, sh);
    const P = (g, y) => new THREE.Vector3(g.position.x, y, g.position.z);
    root.add(arc(P(songdo, 3.6), P(hk, 3.0), 2.2), arc(P(hk, 3.0), P(sh, 4.1), 2.0), arc(P(songdo, 3.6), P(sh, 4.1), 3.4, C.blue, 0.045));
    [songdo, hk, sh].forEach((g) => g.add(tree(g === hk ? 1.0 : -1.2, g === hk ? -0.9 : 1.0, 0.55)));
  },

  // 협업 프로세스: 다섯 계단과 깃발
  process(root) {
    const base = island(4.6, 8);
    base.scale.set(1.25, 1, 0.75);
    root.add(base);
    const cols = [C.g2, C.g1, C.blueL, C.blue, C.orange];
    cols.forEach((c, i) => {
      const h = 0.5 + i * 0.55;
      root.add(box(1.2, h, 1.6, c, -3.4 + i * 1.35, 0, 0));
      root.add(box(1.22, 0.06, 1.62, C.g0, -3.4 + i * 1.35, h - 0.06, 0));
    });
    root.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 4), C.g6, 2.0, 2.75 + 0.8, 0));
    const flag = mesh(new THREE.ConeGeometry(0.4, 0.9, 3), C.orange, 2.42, 4.05, 0);
    flag.rotation.set(0, 0, -Math.PI / 2);
    flag.scale.set(1, 1, 0.25);
    root.add(flag);
    root.add(mesh(new THREE.IcosahedronGeometry(0.28, 1), C.orange, -2.05, 1.33, 0.2));
    root.add(tree(-4.6, -0.9, 0.7), tree(4.0, 0.9, 0.6), gem(-3.6, 3.4, -0.6, 0.3, C.blue));
  },

  // 문의: 종이비행기와 편지
  contact(root) {
    root.add(island(3.2, 6));
    const env = new THREE.Group();
    env.add(box(2.2, 1.4, 0.18, C.g0, 0, 0, 0));
    const v1 = box(1.35, 0.1, 0.04, C.orange, -0.5, 0.95, 0.1);
    v1.rotation.z = -0.62;
    const v2 = box(1.35, 0.1, 0.04, C.orange, 0.5, 0.95, 0.1);
    v2.rotation.z = 0.62;
    env.add(v1, v2, mesh(new THREE.IcosahedronGeometry(0.16, 0), C.blue, 0, 0.62, 0.14));
    env.position.set(-0.5, 0.05, 0.3);
    env.rotation.set(-0.1, 0.55, 0);
    root.add(env);
    // 종이비행기: 양 날개 + 용골
    const tri = (pts, c) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      g.computeVertexNormals();
      return mesh(g, mat(c, { side: THREE.DoubleSide }));
    };
    const pl = new THREE.Group();
    pl.add(tri([0, 0, 1.6, -1.2, 0.15, -0.9, 0, 0, -0.6], C.g0), tri([0, 0, 1.6, 0, 0, -0.6, 1.2, 0.15, -0.9], C.g1), tri([0, 0, 1.6, 0, 0, -0.6, 0, -0.5, -0.75], C.blue));
    pl.position.set(1.5, 3.5, -0.6);
    pl.rotation.set(-0.35, 1.9, 0.2);
    pl.scale.setScalar(1.25);
    root.add(pl);
    root.add(dots([new THREE.Vector3(0.6, 3.0, 0.3), new THREE.Vector3(-0.1, 2.55, 0.9), new THREE.Vector3(-0.7, 2.2, 1.5)], C.orange, 0.09));
    root.add(tree(1.9, 1.0, 0.7), tree(-2.2, -0.6, 0.6), gem(-2.0, 3.2, -1.0, 0.28, C.blue));
  },
};

export const views = {
  b2b: { size: 11, y: 1.0 },
  tp: { size: 11, y: 1.0 },
  marketing: { size: 11, y: 1.0 },
  medical: { size: 11, y: 1.0 },
  hubs: { size: 9.5, y: 1.6, aspect: 16 / 9 },
  process: { size: 8.5, y: 0.8, aspect: 16 / 9 },
  contact: { size: 8.5, y: 1.0 },
};
