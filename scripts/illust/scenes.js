// 보조 그래픽(3D 아이콘) 장면 정의. render.mjs 가 브라우저에서 장면별로 그려 PNG 로 저장합니다.
// 팔레트: 그레이 베이스 + 블루·오렌지 포인트. 주제마다 다른 실루엣(트럭·쇼핑백·메가폰·의료 배지·핀·계단·종이비행기).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const C = {
  g0: '#f7f8fa', g1: '#e8ebef', g2: '#d5dae1', g3: '#b8bec8', g4: '#8e96a3', g5: '#646c78', g6: '#3f454e', g7: '#262a30',
  blue: '#2f6bec', blueL: '#8fb2f8', blueD: '#1d4fc4', glass: '#24324d',
  orange: '#ff6b2c', orangeL: '#ffb08a', orangeD: '#d9480f',
};

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.02, ...o });

function add(parent, geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, typeof material === 'string' ? std(material) : material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
// 모서리가 둥근 상자 (y 는 바닥 기준)
const rbox = (p, w, h, d, r, mat, x = 0, y = 0, z = 0) =>
  add(p, new RoundedBoxGeometry(w, h, d, 4, Math.max(0.001, Math.min(r, w / 2, h / 2, d / 2) - 1e-4)), mat, x, y + h / 2, z);
const cyl = (p, rt, rb, h, mat, x = 0, y = 0, z = 0, seg = 48) => add(p, new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z);
const ball = (p, r, mat, x, y, z, detail = 3) => add(p, new THREE.IcosahedronGeometry(r, detail), mat, x, y, z);

function wheel(p, x, y, z, r = 0.3) {
  const g = new THREE.Group();
  cyl(g, r, r, 0.26, std(C.g7, { roughness: 0.8 })).rotation.x = Math.PI / 2;
  cyl(g, r * 0.52, r * 0.52, 0.27, std(C.g3, { metalness: 0.4, roughness: 0.3 })).rotation.x = Math.PI / 2;
  cyl(g, r * 0.2, r * 0.2, 0.29, C.g5).rotation.x = Math.PI / 2;
  g.position.set(x, y, z);
  p.add(g);
}

function dotsAlong(p, curve, n, mat, r0 = 0.05, r1 = 0.02) {
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const v = curve.getPoint(t);
    ball(p, r0 + (r1 - r0) * t, mat, v.x, v.y, v.z, 2);
  }
}

function heart(p, s, mat, x, y, z) {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.5);
  shape.bezierCurveTo(-0.15, -0.35, -0.6, -0.1, -0.6, 0.18);
  shape.bezierCurveTo(-0.6, 0.45, -0.38, 0.6, -0.2, 0.6);
  shape.bezierCurveTo(-0.08, 0.6, 0, 0.5, 0, 0.42);
  shape.bezierCurveTo(0, 0.5, 0.08, 0.6, 0.2, 0.6);
  shape.bezierCurveTo(0.38, 0.6, 0.6, 0.45, 0.6, 0.18);
  shape.bezierCurveTo(0.6, -0.1, 0.15, -0.35, 0, -0.5);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 6, curveSegments: 24 });
  geo.center();
  const m = add(p, geo, mat, x, y, z);
  m.scale.setScalar(s);
  return m;
}

function bubble(p, s, mat, x, y, z) {
  const g = new THREE.Group();
  rbox(g, 1.3, 0.85, 0.28, 0.3, mat, 0, -0.42, 0);
  const tail = add(g, new THREE.ConeGeometry(0.16, 0.34, 24), mat, -0.35, -0.5, 0);
  tail.rotation.z = Math.PI * 0.85;
  [-0.32, 0, 0.32].forEach((dx) => ball(g, 0.08, C.g0, dx, 0, 0.15));
  g.scale.setScalar(s);
  g.position.set(x, y, z);
  p.add(g);
  return g;
}

// ---------- 장면 ----------
export const scenes = {
  // 01 B2B 총판·대리점: 배송 트럭 + 상자
  b2b(root) {
    const t = new THREE.Group();
    rbox(t, 3.7, 0.2, 1.05, 0.05, C.g6, 0.35, 0.3, 0); // 섀시
    rbox(t, 2.55, 1.55, 1.32, 0.09, C.g0, -0.35, 0.48, 0); // 화물칸
    rbox(t, 2.57, 0.16, 1.34, 0.05, C.orange, -0.35, 1.72, 0); // 상단 띠
    rbox(t, 0.62, 0.62, 0.02, 0.08, C.blue, -0.35, 0.98, 0.67); // 측면 로고판
    rbox(t, 0.3, 0.3, 0.03, 0.15, C.g0, -0.35, 1.14, 0.68);
    rbox(t, 1.05, 1.2, 1.26, 0.18, C.blue, 1.5, 0.48, 0); // 캐빈
    const glass = std(C.glass, { roughness: 0.12, metalness: 0.3 });
    rbox(t, 0.08, 0.5, 1.04, 0.04, glass, 2.0, 1.02, 0).rotation.z = -0.18; // 앞유리
    rbox(t, 0.46, 0.42, 0.02, 0.06, glass, 1.55, 1.08, 0.64); // 옆창
    rbox(t, 0.18, 0.24, 1.22, 0.08, C.g6, 2.04, 0.36, 0); // 범퍼
    [-0.42, 0.42].forEach((z) => { cyl(t, 0.08, 0.08, 0.06, std('#ffd9a0', { emissive: '#ffb36b', emissiveIntensity: 0.6 }), 2.03, 0.72, z, 24).rotation.z = Math.PI / 2; });
    rbox(t, 0.06, 0.2, 0.14, 0.03, C.g6, 1.7, 1.25, 0.72); // 사이드미러
    [-1.2, -0.25, 1.5].forEach((x) => { wheel(t, x, 0.3, 0.6); wheel(t, x, 0.3, -0.6); });
    t.rotation.y = -0.5;
    root.add(t);
    // 상자 더미
    const boxes = new THREE.Group();
    const carton = (x, y, z, s, ry) => {
      const b = new THREE.Group();
      rbox(b, s, s * 0.8, s, 0.04, std('#d9c7b2', { roughness: 0.75 }), 0, 0, 0);
      rbox(b, s * 0.18, 0.012, s + 0.004, 0.005, C.orange, 0, s * 0.8, 0);
      b.position.set(x, y, z);
      b.rotation.y = ry;
      boxes.add(b);
    };
    carton(0, 0, 0, 0.8, 0.2);
    carton(0.85, 0, 0.15, 0.65, -0.2);
    carton(0.35, 0.64, 0.05, 0.6, 0.5);
    boxes.position.set(-1.6, 0, 1.7);
    root.add(boxes);
  },

  // 02 중국 온라인 TP: 쇼핑백 + 스마트폰 + 카드
  tp(root) {
    const ph = new THREE.Group();
    rbox(ph, 1.25, 2.5, 0.12, 0.16, std(C.g7, { roughness: 0.25, metalness: 0.4 }), 0, 0, 0);
    rbox(ph, 1.13, 2.36, 0.02, 0.12, C.g0, 0, 0.07, 0.06);
    rbox(ph, 1.0, 0.24, 0.02, 0.06, C.orange, 0, 2.05, 0.07);
    [[-0.26, 1.25], [0.26, 1.25], [-0.26, 0.55], [0.26, 0.55]].forEach(([x, y], i) => {
      rbox(ph, 0.46, 0.6, 0.02, 0.06, i === 1 ? C.blueL : C.g1, x, y, 0.075);
      rbox(ph, 0.3, 0.26, 0.03, 0.05, i === 1 ? C.blue : C.g3, x, y + 0.26, 0.08);
    });
    rbox(ph, 0.9, 0.2, 0.03, 0.1, C.blue, 0, 0.2, 0.075);
    ph.position.set(-0.7, 0.05, -0.6);
    ph.rotation.set(-0.12, 0.42, 0.05);
    root.add(ph);
    // 쇼핑백
    const bag = new THREE.Group();
    rbox(bag, 1.35, 1.55, 0.62, 0.04, std(C.orange, { roughness: 0.55 }), 0, 0, 0);
    rbox(bag, 1.37, 0.16, 0.64, 0.03, C.orangeD, 0, 1.39, 0);
    [-0.2, 0.2].forEach((z) => add(bag, new THREE.TorusGeometry(0.3, 0.035, 16, 48, Math.PI), std(C.g7, { roughness: 0.6 }), 0, 1.55, z));
    rbox(bag, 0.5, 0.5, 0.02, 0.25, C.g0, 0, 0.5, 0.31); // 로고 원
    rbox(bag, 0.24, 0.24, 0.03, 0.12, C.blue, 0, 0.63, 0.32);
    bag.position.set(0.75, 0, 0.35);
    bag.rotation.y = -0.35;
    root.add(bag);
    // 결제 카드
    const card = new THREE.Group();
    rbox(card, 1.1, 0.04, 0.7, 0.06, C.blue, 0, 0, 0);
    rbox(card, 0.2, 0.02, 0.15, 0.03, '#ffd27a', -0.28, 0.04, -0.12);
    rbox(card, 0.6, 0.01, 0.06, 0.02, C.blueL, 0.1, 0.04, 0.18);
    card.position.set(-0.35, 0, 1.15);
    card.rotation.y = 0.5;
    root.add(card);
  },

  // 03 마케팅·홍보: 메가폰 + 음파 + 하트·말풍선
  marketing(root) {
    const mg = new THREE.Group();
    add(mg, new THREE.CylinderGeometry(0.82, 0.3, 1.4, 64, 1, true), std(C.orange, { side: THREE.DoubleSide, roughness: 0.38 }), 0, 0, 0);
    add(mg, new THREE.TorusGeometry(0.82, 0.06, 16, 64), C.g0, 0, 0.7, 0).rotation.x = Math.PI / 2;
    add(mg, new THREE.CircleGeometry(0.42, 48), std(C.g6, { side: THREE.DoubleSide }), 0, -0.2, 0).rotation.x = -Math.PI / 2;
    cyl(mg, 0.34, 0.34, 0.6, C.g0, 0, -0.95, 0);
    cyl(mg, 0.36, 0.36, 0.08, C.g3, 0, -1.25, 0);
    rbox(mg, 0.26, 0.75, 0.3, 0.1, C.g7, 0.32, -1.55, 0).rotation.z = 0.25;
    rbox(mg, 0.1, 0.22, 0.12, 0.04, C.orange, 0.17, -1.2, 0);
    mg.rotation.set(0.25, 0.3, -1.05);
    mg.position.set(-0.4, 1.45, 0);
    root.add(mg);
    // 음파
    const waves = new THREE.Group();
    [0.55, 0.9, 1.25].forEach((r, i) => { add(waves, new THREE.TorusGeometry(r, 0.05, 16, 48, Math.PI * 0.55), i === 1 ? C.blue : C.blueL, 0, 0, 0).rotation.z = -Math.PI * 0.27; });
    waves.position.set(1.05, 1.9, 0.25);
    waves.rotation.y = 0.3;
    root.add(waves);
    heart(root, 0.55, std(C.orange, { roughness: 0.3 }), 1.55, 0.6, 0.9).rotation.set(0.1, -0.4, 0.15);
    bubble(root, 0.7, std(C.blue, { roughness: 0.35 }), -1.4, 2.8, -0.5).rotation.y = 0.4;
  },

  // 04 외국인 환자유치: 의료 배지 + 비행기 궤도 + 캡슐
  medical(root) {
    const badge = new THREE.Group();
    rbox(badge, 1.9, 1.9, 0.38, 0.42, C.g0, 0, 0, 0);
    rbox(badge, 1.6, 1.6, 0.05, 0.32, C.g1, 0, 0.15, 0.18);
    rbox(badge, 1.0, 0.34, 0.22, 0.1, std(C.blue, { roughness: 0.3 }), 0, 0.78, 0.22);
    rbox(badge, 0.34, 1.0, 0.22, 0.1, std(C.blue, { roughness: 0.3 }), 0, 0.45, 0.22);
    badge.position.set(-0.2, 0.2, 0);
    badge.rotation.set(-0.08, 0.35, 0);
    root.add(badge);
    // 비행기
    const pl = new THREE.Group();
    add(pl, new THREE.CapsuleGeometry(0.16, 1.1, 8, 24), C.g0, 0, 0, 0).rotation.z = Math.PI / 2;
    rbox(pl, 0.42, 0.04, 1.7, 0.02, C.g2, 0.05, -0.04, 0);
    rbox(pl, 0.24, 0.04, 0.7, 0.02, C.g2, -0.62, 0.02, 0);
    rbox(pl, 0.26, 0.38, 0.04, 0.03, C.blue, -0.66, 0.05, 0);
    rbox(pl, 0.9, 0.05, 0.02, 0.02, C.blue, 0.05, -0.02, 0.155);
    pl.position.set(1.55, 2.6, -0.6);
    pl.rotation.set(0.2, 0.75, 0.22);
    pl.scale.setScalar(0.9);
    root.add(pl);
    const orbit = new THREE.CatmullRomCurve3([new THREE.Vector3(0.85, 2.15, 0.2), new THREE.Vector3(-0.2, 2.15, 1.0), new THREE.Vector3(-1.4, 1.6, 0.9)]);
    dotsAlong(root, orbit, 7, C.orange, 0.05, 0.025);
    // 캡슐 알약
    const pill = new THREE.Group();
    add(pill, new THREE.CapsuleGeometry(0.17, 0.3, 8, 24), C.orange, 0, 0.16, 0);
    add(pill, new THREE.CapsuleGeometry(0.171, 0.3, 8, 24), C.g0, 0, -0.16, 0);
    pill.rotation.set(0, 0.4, Math.PI / 2.3);
    pill.position.set(1.25, 0.18, 0.9);
    root.add(pill);
  },

  // 회사 소개: 세 거점 핀과 연결선
  hubs(root) {
    rbox(root, 4.4, 0.14, 2.4, 0.07, C.g1, 0, 0, 0);
    rbox(root, 4.2, 0.02, 2.2, 0.01, C.g0, 0, 0.14, 0);
    const pins = [[-1.5, 0.35, 1.5, C.orange], [0.1, -0.5, 1.15, C.blue], [1.55, 0.3, 1.3, C.blue]];
    const heads = [];
    pins.forEach(([x, z, h, col]) => {
      const g = new THREE.Group();
      add(g, new THREE.TorusGeometry(0.26, 0.03, 12, 48), std(col, { transparent: true, opacity: 0.5 }), 0, 0.17, 0).rotation.x = Math.PI / 2;
      const tip = add(g, new THREE.ConeGeometry(0.22, h * 0.55, 48), std(col, { roughness: 0.3 }), 0, 0.16 + h * 0.275, 0);
      tip.rotation.x = Math.PI;
      ball(g, 0.33, std(col, { roughness: 0.3 }), 0, 0.16 + h * 0.62, 0, 5);
      ball(g, 0.13, C.g0, 0, 0.16 + h * 0.62, 0.25, 4);
      g.position.set(x, 0, z);
      root.add(g);
      heads.push(new THREE.Vector3(x, 0.16 + h * 0.62 + 0.35, z));
    });
    const link = (a, b, lift, col) => {
      const mid = a.clone().add(b).multiplyScalar(0.5);
      mid.y += lift;
      add(root, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 64, 0.028, 12), std(col, { roughness: 0.3 }));
    };
    link(heads[0], heads[1], 0.7, C.orange);
    link(heads[1], heads[2], 0.6, C.orange);
    link(heads[0], heads[2], 1.3, C.blueL);
  },

  // 협업 프로세스: 다섯 단계 계단과 목표 깃발
  process(root) {
    const cols = [C.g1, C.g2, C.blueL, C.blue, C.orange];
    cols.forEach((c, i) => {
      const h = 0.35 + i * 0.38;
      rbox(root, 0.82, h, 1.1, 0.1, std(c, { roughness: 0.38 }), -1.7 + i * 0.86, 0, 0);
    });
    const topY = 0.35 + 4 * 0.38;
    cyl(root, 0.03, 0.03, 1.1, C.g6, 1.74, topY + 0.55, -0.2, 16);
    const flag = new THREE.Shape();
    flag.moveTo(0, 0); flag.quadraticCurveTo(0.3, 0.08, 0.62, -0.02); flag.lineTo(0.6, -0.42); flag.quadraticCurveTo(0.3, -0.32, 0, -0.4); flag.lineTo(0, 0);
    add(root, new THREE.ExtrudeGeometry(flag, { depth: 0.03, bevelEnabled: false, curveSegments: 16 }), C.orange, 1.75, topY + 1.08, -0.2);
    ball(root, 0.2, std(C.orange, { roughness: 0.3 }), -0.84, 0.35 + 0.38 + 0.2, 0.15, 5);
    const path = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.7, 0.75, 0.3), new THREE.Vector3(-1.25, 1.25, 0.3), new THREE.Vector3(-0.84, 1.0, 0.3)]);
    dotsAlong(root, path, 5, C.g3, 0.035, 0.02);
  },

  // 문의: 종이비행기 + 궤적
  contact(root) {
    const pl = new THREE.Group();
    const ds = (c) => std(c, { side: THREE.DoubleSide, roughness: 0.5 });
    [
      [[0, 0, 1.7, -1.25, 0.18, -0.95, 0, 0.02, -0.65], ds(C.g0)],
      [[0, 0, 1.7, 0, 0.02, -0.65, 1.25, 0.18, -0.95], ds(C.g1)],
      [[0, 0, 1.7, 0, 0.02, -0.65, -0.08, -0.5, -0.8], ds(C.blue)],
      [[0, 0, 1.7, 0.08, -0.5, -0.8, 0, 0.02, -0.65], ds(C.blueD)],
    ].forEach(([v, m]) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      g.computeVertexNormals();
      add(pl, g, m);
    });
    pl.position.set(0.4, 1.5, 0);
    pl.rotation.set(0.35, 2.5, -0.35);
    root.add(pl);
    const trail = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.2, 1.35, 0.5), new THREE.Vector3(-1.0, 0.95, 0.9), new THREE.Vector3(-1.5, 0.35, 0.6), new THREE.Vector3(-1.1, 0.0, 0.2)]);
    dotsAlong(root, trail, 9, C.orange, 0.06, 0.02);
  },
};

export const views = {
  b2b: { fov: 22, pos: [9, 6.5, 11], target: [0.1, 0.8, 0.2] },
  tp: { fov: 22, pos: [8, 6, 11], target: [0, 1.0, 0.1] },
  marketing: { fov: 22, pos: [8, 6, 11], target: [0.1, 1.3, 0.2] },
  medical: { fov: 22, pos: [8, 6, 11], target: [0.1, 1.2, 0.2] },
  hubs: { fov: 22, pos: [8, 7.5, 11], target: [0, 0.8, 0] },
  process: { fov: 22, pos: [7, 6, 11], target: [0, 1.0, 0] },
  contact: { fov: 22, pos: [8, 6, 11], target: [-0.2, 1.0, 0.2] },
};
