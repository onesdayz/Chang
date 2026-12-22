/* CHANG TRADE VOYAGE — 3D 공간
   인천 송도(항만·본사·그룹 애비뉴) → 비즈니스 센터 → 홍콩(프로젝트 오피스·브랜드 몰) → 등대 해역 → 상하이 로 이어지는 하나의 세계.
   항만·선박은 world.js, 도심의 건물과 실내 공간은 places.js 가 짓고, 밤 → 새벽 → 해돋이로 시간이 흐릅니다. */
(function () {
  'use strict';
  var G = window.VG, W = (window.Voyage = { ok: false });
  var PI = Math.PI, E = {}, lin = G.lin, sc3 = G.sc3, mix = G.mix, mix3 = G.mix3, key3 = G.key3, key1 = G.key1, norm3 = G.norm3, rng = G.rng,
    mul = G.mul, trs = G.trs, xf = G.xf, frame = G.frame, P3 = G.P3, PM = G.PM, L = G.L, SRC = G.SRC;

  var D_HK = G.D_HK, QR = 50, QL = -66, QY = 2.4; // 부두 가장자리(오른쪽·왼쪽)와 부두 높이
  var K = W.K = {
    L: L, hk: D_HK,
    berth: 70, berthLat: QR - 15.5,
    cont: [520, 546, 572, 598], contLat: QL - 19, dock: 735, dockLat: QL + 15.5,
    gates: [1150, 1290, 1430, 1570, 1710],
    lights: [D_HK + 260, D_HK + 370, D_HK + 480, D_HK + 590], lightSide: [-1, 1, -1, 1],
    hkShip: D_HK, whyShip: D_HK + 190, shShip: L - 140,
    hubD: [0, D_HK, L]
  };
  W.route = function () { var o = [], i, RT = G.RT; for (i = 0; i < RT.length; i += 6) o.push(RT[i]); o.push(RT[RT.length - 1]); return o; };
  W.frame = function (d) { return frame(d, {}); };

  /* ───────── 색 (모두 선형 공간) ───────── */
  var C = {
    hull: lin('#1b3157'), hullUp: lin('#24406e'), deck: lin('#4a2a22'), white: lin('#cfd4d8'), steel: lin('#4a5360'), dark: lin('#15181d'), tire: lin('#0b0c0e'),
    craneR: lin('#a04a2a'), craneW: lin('#b4bac0'), craneB: lin('#2d5f93'), craneY: lin('#c79a1e'),
    quay: [0.135, 0.135, 0.13], land: [0.055, 0.06, 0.066], rock: [0.06, 0.066, 0.06], concrete: [0.3, 0.3, 0.28],
    funnel: lin('#c8330f'), orange: lin('#d9601a'), rope: [0.22, 0.2, 0.14], card: [0.5, 0.35, 0.2], liner: [0.42, 0.43, 0.42],
    svc: [lin('#d53a12'), lin('#1f6fc0'), lin('#e39a1c'), lin('#19978c')]
  };
  var CONT = [lin('#8a3324'), lin('#7a2e22'), lin('#1f3f73'), lin('#5f7f95'), lin('#1f6b4a'), lin('#c85a1e'), lin('#b9bdc0'), lin('#c9a227'), lin('#1c7c86'), lin('#5b3a2a'), lin('#2f5f9a')];
  var BLD = [lin('#2a3038'), lin('#3b4046'), lin('#22303f'), lin('#4a4640'), lin('#1c2733'), lin('#55504a'), lin('#303a44')];
  var LC = { sod: [1.0, 0.56, 0.19], cool: [0.74, 0.87, 1.0], warm: [1.0, 0.8, 0.56], red: [1.0, 0.1, 0.05], green: [0.1, 1.0, 0.42], pink: [1.0, 0.25, 0.62], cyan: [0.3, 0.8, 1.0], amber: [1.0, 0.62, 0.16] };
  var SIGN = [[1.0, 0.16, 0.1], [0.2, 0.6, 1.0], [1.0, 0.7, 0.2], [0.3, 1.0, 0.7], [1.0, 0.3, 0.7]];
  var HUB_COL = [[1.0, 0.36, 0.14], [1.0, 0.66, 0.2], [0.3, 0.8, 1.0]];

  /* ───────── 장면 데이터 ───────── */
  var gl, canvas, P = {}, MESH = {}, MK = ['box', 'cyl', 'sph', 'cone', 'hull'];
  var S, D, bS, bD, lights = [], plights = [], gStatic, gDyn, beamS, beamD, shS, shD, ribbon, waterVao, atlas;
  var shipParts = [], shipLights = [], PL = null;
  var R = rng(20270101);
  W.anchors = { hub: [], tower: [], cont: [], gate: [], light: [], city: {} };

  function cont(r) { r = r || R; var c = CONT[Math.floor(r() * r() * CONT.length * 0.999 + r() * 2) % CONT.length], k = 0.82 + r() * 0.36; return [c[0] * k, c[1] * k, c[2] * k]; }
  function glow(b, x, y, z, col, size, o) {
    var p = b.pt(x, y, z); o = o || E;
    lights.push({ x: p[0], y: p[1], z: p[2], c: col, s: size, blink: o.blink || 0, ph: R(), pl: o.pl || 0, pc: o.pc || col });
  }
  function shadow(b, lx, lz, hx, hz, k) { var p = b.pt(lx, 0, lz), m = b.top(); shS.push(p[0], QY + 0.05, p[2], Math.atan2(m[8], m[10]), hx, hz, k); }

  function land(b, d0, d1, latA, latB, col, y, edge) {
    var f = {}, d, w = Math.abs(latB - latA), c = (latA + latB) / 2, n = 0;
    for (d = d0; d < d1; d += 50) {
      frame(d + 25, f); n++;
      b.add('box', f.x + f.rx * c, (y || 2) - 3 + (n % 2) * 0.012, f.z + f.rz * c, w, 6, 56, col, { ry: f.yaw, kind: 4, p1: edge != null ? edge - c : 0, p2: edge != null ? 1 : 0 });
    }
  }
  function quayEdge(b, d0, d1, edge, sgn) { // 계선주와 방현재
    var f = {}, d;
    for (d = d0; d < d1; d += 17) {
      frame(d, f);
      b.add('cyl', f.x + f.rx * (edge + sgn * 1.3), QY + 0.45, f.z + f.rz * (edge + sgn * 1.3), 0.9, 0.9, 0.9, C.craneY);
      b.add('cyl', f.x + f.rx * (edge + sgn * 1.3), QY + 1.0, f.z + f.rz * (edge + sgn * 1.3), 1.3, 0.3, 1.3, C.dark);
      b.add('box', f.x + f.rx * (edge - sgn * 0.5), 1.0, f.z + f.rz * (edge - sgn * 0.5), 1.0, 2.6, 1.8, C.tire, { ry: f.yaw });
    }
  }
  function mast(b, d, lat, h) { // 부두 조명탑(나트륨등)
    var p = P3(d, lat, QY);
    b.add('cyl', p[0], QY + h / 2, p[2], 0.9, h, 0.9, C.steel);
    b.add('cyl', p[0], QY + h + 0.3, p[2], 4.6, 0.7, 4.6, C.dark);
    b.add('cyl', p[0], QY + h - 0.2, p[2], 3.8, 0.3, 3.8, LC.sod, { kind: 3, em: 12 });
    lights.push({ x: p[0], y: QY + h - 0.9, z: p[2], c: sc3(LC.sod, 12), s: 3.4, blink: 0, ph: R(), pl: 130, pc: sc3(LC.sod, 3.0) });
    beamS.push(p[0], QY + h - 0.6, p[2], 1.8, p[0], QY, p[2], 27, LC.sod[0], LC.sod[1], LC.sod[2], 0.045);
  }
  function crane(b, d, lat, flip, o) { // 안벽 크레인(STS): 다리 4개·붐·A프레임·트롤리
    o = o || E; var cl = o.leg || C.craneR, cb = o.boom || C.craneW, x, z, GA = 15, ZH = 11, HT = 46;
    b.push(PM(d, lat, QY, flip ? PI : 0));
    for (x = -GA; x <= GA; x += 2 * GA) {
      for (z = -ZH; z <= ZH; z += 2 * ZH) { b.add('box', x, HT / 2, z, 1.9, HT, 1.9, cl); b.add('box', x, 1.1, z, 3.2, 2.2, 5.4, C.dark); }
      b.add('box', x, 3.3, 0, 2.1, 2.2, 2 * ZH, cl); b.add('box', x, 19, 0, 1.6, 1.6, 2 * ZH, cl); b.add('box', x, HT, 0, 2.2, 2.4, 2 * ZH + 2, cl);
      b.rod(x, 19, -ZH, x, HT, ZH, 0.9, cl); b.rod(x, 19, ZH, x, HT, -ZH, 0.9, cl);
      shadow(b, x, 0, 1.6, ZH + 2.5, 0.45);
    }
    for (z = -ZH; z <= ZH; z += 2 * ZH) { b.add('box', 0, 19, z, 2 * GA, 1.8, 1.8, cl); b.add('box', 0, HT, z, 2 * GA, 2.2, 2.2, cl); b.rod(-GA, 19, z, GA, HT, z, 1.0, cl); }
    for (z = -3.2; z <= 3.2; z += 6.4) {
      b.add('box', -12, 49.2, z, 96, 3.2, 1.6, cb);
      b.rod(-GA, 50, z, -11, 80, z * 0.4, 1.3, cl); b.rod(8, 50, z, -11, 80, z * 0.4, 1.3, cl);
      b.rod(-11, 80, z * 0.4, -36, 50.6, z, 0.5, cl); b.rod(-11, 80, z * 0.4, -58, 50.6, z, 0.5, cl); b.rod(-11, 80, z * 0.4, 34, 50.6, z, 0.5, cl);
    }
    for (x = -58; x <= 34; x += 11.5) b.add('box', x, 50.2, 0, 0.8, 0.8, 6.4, cb);
    b.add('box', -11, 80, 0, 1.6, 1.6, 3.4, cl);
    b.add('box', 24, 54.7, 0, 20, 7.6, 9, cb); b.add('box', 24, 58.7, 0, 20.6, 0.5, 9.6, C.dark);
    var tx = o.tx != null ? o.tx : -22 - R() * 28, hy = o.hy != null ? o.hy : 17 + R() * 18, sx, sz;
    b.add('box', tx, 46.7, 0, 6, 2, 7.6, C.dark);
    b.add('box', tx + 5.5, 44.3, 0, 3.4, 3.2, 3.4, C.white); b.add('box', tx + 5.5, 44, 0, 3.5, 1.3, 3.5, LC.cool, { kind: 3, em: 0.9 });
    for (sx = -1; sx <= 1; sx += 2) for (sz = -1; sz <= 1; sz += 2) b.rod(tx + sx * 1.4, 45.7, sz * 5.4, tx + sx * 1.4, hy + 0.6, sz * 5.4, 0.14, C.dark);
    b.add('box', tx, hy + 0.3, 0, 3.4, 0.6, 13.6, C.craneY);
    if (o.load) b.add('box', tx, hy - 1.65, 0, 3.3, 3.3, 13.4, cont(), { kind: 2, seed: R() * 9 });
    glow(b, -56, 47.2, 0, sc3(LC.cool, 10), 2.6, { pl: 110, pc: sc3(LC.cool, 2.6) });
    glow(b, -30, 47.2, 0, sc3(LC.cool, 10), 2.6, { pl: 110, pc: sc3(LC.cool, 2.6) });
    glow(b, tx, 45.3, 0, sc3(LC.warm, 7), 2.0);
    glow(b, -GA - 1.4, 19.4, ZH, sc3(LC.sod, 6), 1.7, { pl: 62, pc: sc3(LC.sod, 1.7) });
    glow(b, GA + 1.4, 19.4, -ZH, sc3(LC.sod, 6), 1.7);
    for (x = -54; x <= 30; x += 21) glow(b, x, 51.5, 3.7, sc3(LC.warm, 1.8), 0.8);
    glow(b, -11, 81.6, 0, sc3(LC.red, 7), 1.6, { blink: 1 }); glow(b, -60.5, 50, 0, sc3(LC.red, 5), 1.3, { blink: 1 });
    b.pop();
  }
  function rtg(b, d, lat, span) { // 야드 크레인
    var hs = span / 2, x, z, tx = (R() - 0.5) * span * 0.6;
    b.push(PM(d, lat, QY, 0));
    for (x = -hs; x <= hs; x += span) { for (z = -5; z <= 5; z += 10) b.add('box', x, 11.5, z, 1.2, 23, 1.2, C.craneY); b.add('box', x, 1.2, 0, 1.6, 2.4, 14, C.dark); b.add('box', x, 22, 0, 1.4, 1.4, 10, C.craneY); }
    for (z = -3; z <= 3; z += 6) b.add('box', 0, 23.6, z, span + 2, 1.8, 1.4, C.craneY);
    b.add('box', tx, 22.3, 0, 4, 2.2, 7, C.dark); b.add('box', tx + 3, 20.5, 3.6, 2.6, 2.6, 2.6, C.white);
    glow(b, tx, 21, 0, sc3(LC.warm, 6), 1.8, { pl: 58, pc: sc3(LC.warm, 1.6) }); glow(b, -hs, 24.8, 0, sc3(LC.red, 4), 1.1, { blink: 1 });
    b.pop();
  }
  function truck(b, d, lat, yaw, loaded) { // 야드 트랙터 + 섀시
    b.push(PM(d, lat, QY, yaw || 0));
    b.add('box', 0, 2.2, -7.6, 3.0, 3.2, 3.0, R() < 0.5 ? C.white : C.craneY);
    b.add('box', 0, 2.9, -9.12, 2.6, 1.1, 0.1, LC.cool, { kind: 3, em: 0.12 });
    b.add('box', 0, 1.3, 0.8, 2.6, 0.5, 14.4, C.dark);
    [-7.4, 3.6, 5.4, 7.2].forEach(function (z) { b.add('box', 0, 0.6, z, 3.1, 1.2, 1.3, C.tire); });
    if (loaded) b.add('box', 0, 1.55 + 1.65, 1.0, 3.3, 3.3, 13.4, cont(), { kind: 2, seed: R() * 9, p2: R() < 0.3 ? 1 : 0 });
    glow(b, -1.1, 1.5, -9.3, sc3(LC.warm, 6), 0.9); glow(b, 1.1, 1.5, -9.3, sc3(LC.warm, 6), 0.9, { pl: 28, pc: sc3(LC.warm, 1.6) });
    glow(b, -1.2, 1.4, 8.1, sc3(LC.red, 2.5), 0.6); glow(b, 1.2, 1.4, 8.1, sc3(LC.red, 2.5), 0.6);
    shadow(b, 0, 0.2, 1.8, 8.6, 0.6);
    b.pop();
  }
  function yard(b, d0, d1, latA, latB) { // 컨테이너 야드: 6열 블록과 통로
    var d, lat, k, f = {}, bay = 0, row;
    for (d = d0; d < d1; d += 14.1) {
      bay++; if (bay % 9 === 0) { d += 10; continue; }
      frame(d, f);
      var bh = 1 + Math.floor(R() * 4.4);
      row = 0;
      for (lat = latA; lat < latB - 1; lat += 3.55) {
        row++; if (row % 7 === 0) { lat += 8; continue; }
        var h = Math.max(0, Math.min(5, bh + Math.floor(R() * 3) - 1)); if (R() < 0.08) h = 0;
        for (k = 0; k < h; k++) b.add('box', f.x + f.rx * lat, QY + 1.65 + k * 3.3, f.z + f.rz * lat, 3.3, 3.3, 13.4, cont(), { ry: f.yaw, kind: 2, seed: R() * 20, p2: R() < 0.1 ? (R() < 0.5 ? 1 : 6) : 0 });
      }
    }
  }
  function tower(b, d, lat, w, dp, h, o) {
    o = o || E; b.push(PM(d, lat, 2, o.yaw != null ? o.yaw : (R() - 0.5) * 0.3));
    var col = o.col || BLD[Math.floor(R() * BLD.length)], t = R();
    var fa = { kind: 1, seed: o.seed != null ? o.seed : R() * 100, p1: 2.6 + R() * 1.4, p2: 3.4 + R() * 0.9, em: o.em || 0 };
    if (o.plain || t < 0.45 || h < 50) b.add('box', 0, h / 2, 0, w, h, dp, col, fa);
    else if (t < 0.75) { b.add('box', 0, h * 0.3, 0, w, h * 0.6, dp, col, fa); b.add('box', 0, h * 0.75, 0, w * 0.8, h * 0.3 + 0.2, dp * 0.8, col, fa); b.add('box', 0, h * 0.95, 0, w * 0.56, h * 0.1 + 0.2, dp * 0.56, col, fa); }
    else { b.add('box', 0, 7, 0, w * 1.45, 14, dp * 1.4, col, fa); b.add('box', 0, h / 2 + 7, 0, w, h - 14, dp, col, fa); }
    if (R() < 0.6) b.add('box', (R() - 0.5) * w * 0.2, h + 2, 0, w * 0.42, 4, dp * 0.42, C.dark);
    if (h > 110 && R() < 0.5) { b.add('box', 0, h + 12, 0, 0.8, 22, 0.8, C.steel); glow(b, 0, h + 23.6, 0, sc3(LC.red, 6), 1.5, { blink: 1 }); }
    else if (h > 80 && R() < 0.5) glow(b, w * 0.4, h + 1.2, dp * 0.4, sc3(LC.red, 4), 1.1, { blink: 1 });
    if (o.crown) { b.add('box', 0, h - 2.2, 0, w + 0.5, 3.2, dp + 0.5, o.crown, { kind: 3, em: 4.5 }); glow(b, 0, h + 3, 0, sc3(o.crown, 4), 5); }
    else if (h > 60 && R() < (o.sign || 0.08)) b.add('box', 0, h - 2.6, 0, w + 0.5, 2.6, dp + 0.5, SIGN[Math.floor(R() * SIGN.length)], { kind: 3, em: 2.6 });
    b.pop();
  }
  function skyline(b, d0, d1, lat0, lat1, n, hMin, hMax, o) {
    o = o || E;
    for (var i = 0; i < n; i++) {
      var d = mix(d0, d1, R()), lat = mix(lat0, lat1, R()), wp = P3(d, lat, 0); if ((o.skip && o.skip(d, lat)) || (PL && PL.blocked(wp[0], wp[2], 24))) continue;
      var near = 1 - Math.abs((lat - lat0) / (lat1 - lat0) - 0.35), h = hMin + Math.pow(R(), 2.2) * (hMax - hMin) * (0.5 + near * 0.6), slab = R() < 0.35;
      tower(b, d, lat, slab ? 26 + R() * 16 : 15 + R() * 20, slab ? 10 + R() * 5 : 15 + R() * 20, h, { sign: o.sign, yaw: slab ? (R() < 0.5 ? 0 : PI / 2) + (R() - 0.5) * 0.2 : null });
    }
  }
  function shed(b, d, lat, flipDecal) { // 물류 창고
    b.push(PM(d, lat, QY, 0));
    b.add('box', 0, 8, 0, 40, 16, 64, lin('#8d9296'), { kind: 2, seed: R() * 9, p1: 2.1, p2: 6 });
    b.add('box', 0, 16.6, 0, 41.5, 1.2, 65.5, lin('#3a4048'));
    glow(b, flipDecal * 20.6, 13, -20, sc3(LC.cool, 5), 1.6, { pl: 60, pc: sc3(LC.cool, 2.4) }); glow(b, flipDecal * 20.6, 13, 20, sc3(LC.cool, 5), 1.6);
    b.pop();
  }

  /* 컨테이너선: 선체 + 갑판 적재 + 거주구·연돌·마스트 */
  function buildShip() {
    var list = [], set = {}, b, r = rng(77), i, k, ci, s, DK = G.HULL.top;
    MK.forEach(function (key) { set[key] = { push: function (m, col, em, kind, seed, p1, p2) { list.push({ mesh: key, m: new Float32Array(m), col: col, em: em, kind: kind, seed: seed, p1: p1, p2: p2 }); } }; });
    b = new G.Builder(set);
    b.add('hull', 0, 0, 0, 1, 1, 1, C.hull, { kind: 5 });
    b.add('box', 0, DK + 1.7, -66, 16, 3.2, 0.5, C.hullUp); b.add('box', 0, DK + 6.5, -75, 0.5, 10, 0.5, C.steel);
    for (s = -1; s <= 1; s += 2) b.add('cyl', s * 4, DK + 1.1, -71, 2.2, 3, 2.2, C.dark, { rz: PI / 2 });
    var bays = [-58, -43.6, -29.2, -14.8, -0.4, 14, 28.4, 42.8, 78], rows = [6, 8, 8, 8, 8, 8, 8, 8, 6], tier = [3, 4, 5, 6, 6, 6, 5, 5, 3];
    for (i = 0; i < bays.length; i++) {
      b.add('box', 0, DK + 0.5, bays[i], rows[i] * 3.4 + 0.6, 1.0, 13.8, C.steel);
      for (ci = 0; ci < rows[i]; ci++) {
        var h = tier[i] - (r() < 0.25 ? 1 : 0) - (r() < 0.08 ? 1 : 0);
        for (k = 0; k < h; k++) b.add('box', (ci - (rows[i] - 1) / 2) * 3.4, DK + 1.0 + 1.65 + k * 3.3, bays[i], 3.3, 3.3, 13.4, cont(r), { kind: 2, seed: r() * 20, p2: r() < 0.1 ? 1 : 0 });
      }
      if (i > 0 && i < 8) b.add('box', 0, DK + 6.5, bays[i] - 7.2, rows[i] * 3.4 + 1.4, 12, 0.45, C.steel);
    }
    b.add('box', 0, DK + 13.5, 56, 25, 27, 11, C.white, { kind: 1, seed: 5, p1: 1.9, p2: 3.0 });
    b.add('box', 0, DK + 28.6, 55, 31, 3.2, 8, C.white);
    b.add('box', 0, DK + 28.9, 50.9, 24, 1.5, 0.2, LC.cool, { kind: 3, em: 0.3 });
    b.add('box', 0, DK + 31, 56, 10, 1.6, 6, C.white);
    b.add('box', 0, DK + 36.4, 57, 0.6, 9.6, 0.6, C.steel); b.add('box', 0, DK + 38.6, 57, 7, 0.4, 0.4, C.steel); b.add('box', 0, DK + 34.4, 56.2, 4.6, 0.5, 0.9, C.white);
    b.add('box', 0, DK + 6, 67, 22, 12, 9, C.white, { kind: 1, seed: 16.4, p1: 1.9, p2: 3.0 });
    b.add('box', 0, DK + 21, 67, 8, 18, 8.5, C.funnel); b.add('box', 0, DK + 24, 67, 8.2, 3, 8.7, C.white); b.add('box', 0, DK + 29.2, 67, 8.3, 2.6, 8.8, C.dark);
    for (s = -1; s <= 1; s += 2) { b.add('box', s * 13.3, DK + 15, 57, 2.4, 2.6, 7.4, C.orange); b.add('box', s * 13.75, DK + 0.8, 13.5, 0.2, 1.6, 117, C.hullUp); }
    b.add('box', 0, DK + 1.3, 87.5, 17, 2.6, 0.4, C.hullUp);
    shipParts = list;
    // [x, y, z, 색, 크기, 주변을 비추는 반경]
    shipLights = [
      [-15.6, DK + 29.6, 53, sc3(LC.red, 6), 1.3, 0], [15.6, DK + 29.6, 53, sc3(LC.green, 6), 1.3, 0], [0, DK + 41.6, 57, sc3(LC.cool, 8), 1.5, 0],
      [0, DK + 12, -75, sc3(LC.cool, 6), 1.2, 0], [0, DK + 3.4, 88.4, sc3(LC.cool, 6), 1.2, 0],
      [0, DK + 26.6, 49.6, sc3(LC.warm, 12), 2.6, 96], [-10, DK + 26.6, 49.6, sc3(LC.warm, 8), 1.8, 0], [10, DK + 26.6, 49.6, sc3(LC.warm, 8), 1.8, 0],
      [-12.8, DK + 5, 56, sc3(LC.warm, 3), 0.9, 0], [12.8, DK + 5, 56, sc3(LC.warm, 3), 0.9, 0], [-12.8, DK + 13, 60, sc3(LC.warm, 3), 0.9, 0], [12.8, DK + 13, 60, sc3(LC.warm, 3), 0.9, 0],
      [0, DK + 9, 74, sc3(LC.warm, 7), 1.6, 46], [0, DK + 8, -64, sc3(LC.warm, 5), 1.3, 0]
    ];
  }

  function buildWorld() {
    var b = bS, i, f = {}, d, s, x, z;
    PL = window.VoyagePlaces({ b: bS, C: C, LC: LC, R: R, K: K, glow: glow, shadow: shadow, lights: lights, anchors: W.anchors, QY: QY, land: land, Q: Q,
      pshadow: function (b, r, k) { var p = b.pt(0, 0, 0); shS.push(p[0], p[1] + 0.035, p[2], 0, r, r, 1 + k); },
      dshadow: function (x, y, z, r, k) { shD.push(x, y + 0.035, z, 0, r, r, 1 + k); } });

    /* ── 인천 송도항(오른쪽): 안벽·크레인·야드·도시 ── */
    land(b, -300, 560, QR, 215, C.quay, QY, QR);
    land(b, -300, 600, 215, 1100, C.land, 2.0);
    quayEdge(b, -280, 540, QR, 1);
    [[2, { tx: -28, hy: 34, load: 1 }], [66, { tx: -40, hy: 27 }], [134, { tx: -24, hy: 38, load: 1 }], [262, {}], [330, { load: 1 }]].forEach(function (c) { crane(b, c[0], QR + 18, false, c[1]); });
    yard(b, -150, 470, 98, 208);
    [[-60, 126], [120, 126], [300, 126], [30, 165], [210, 165], [390, 165]].forEach(function (c) { rtg(b, c[0], c[1], 25); });
    for (d = -130; d < 500; d += 84) { mast(b, d, 91, 34); mast(b, d + 42, 212, 34); }
    truck(b, 96, 61, 0, true); truck(b, 30, 72, PI, false); truck(b, 190, 66, 0, true); truck(b, -40, 70, PI, true);
    skyline(b, -320, 620, 250, 900, 190, 34, 200);

    /* ── 비즈니스 지구(왼쪽): 수변 광장과 도심 — 건물은 places.js ── */
    land(b, 420, 900, QL, -240, C.quay, QY);
    land(b, 400, 920, -240, -800, C.land, 2.0);
    skyline(b, 430, 900, -330, -96, 46, 22, 96);
    skyline(b, 420, 900, -700, -360, 30, 26, 110);
    for (i = 440; i < 890; i += 46) { f = frame(i, {}); x = f.x + f.rx * -71; z = f.z + f.rz * -71; b.add('box', x, QY + 4.5, z, 0.3, 9, 0.3, C.steel); lights.push({ x: x, y: QY + 9.3, z: z, c: sc3(LC.warm, 7), s: 1.6, blink: 0, ph: R(), pl: 56, pc: sc3(LC.warm, 1.8) }); }

    /* ── 항로 표지 5쌍: 좌현 홍색·우현 녹색 등표 ── */
    K.gates.forEach(function (gd) {
      for (s = -1; s <= 1; s += 2) {
        var mc = s < 0 ? lin('#a8261a') : lin('#1c7a3e'), lc = s < 0 ? LC.red : LC.green, cx, cz, yy;
        b.push(PM(gd, s * 46, 0, 0));
        b.add('cyl', 0, 1.3, 0, 7.4, 5.6, 7.4, C.concrete); b.add('cyl', 0, 4.25, 0, 8.4, 0.5, 8.4, C.dark);
        for (cx = -1; cx <= 1; cx += 2) for (cz = -1; cz <= 1; cz += 2) b.rod(cx * 2.3, 4.4, cz * 2.3, cx * 0.7, 21, cz * 0.7, 0.36, mc);
        for (yy = 9; yy < 21; yy += 5) { var w = 2.3 - (yy - 4.4) / 16.6 * 1.6; b.add('box', 0, yy, w, 2 * w, 0.26, 0.26, mc); b.add('box', 0, yy, -w, 2 * w, 0.26, 0.26, mc); b.add('box', w, yy, 0, 0.26, 0.26, 2 * w, mc); b.add('box', -w, yy, 0, 0.26, 0.26, 2 * w, mc); }
        b.add('box', 0, 16.8, 0, 3.6, 4.6, 0.25, mc); b.add('box', 0, 16.8, 0, 0.25, 4.6, 3.6, mc);
        b.add('cyl', 0, 21.4, 0, 2.6, 0.4, 2.6, C.dark); b.add('cyl', 0, 22.4, 0, 1.3, 1.6, 1.3, lc, { kind: 3, em: 1.6 });
        glow(b, 0, 22.5, 0, sc3(lc, 12), 2.4, { blink: 2 });
        b.pop();
      }
    });

    /* ── 홍콩: 양안 스카이라인과 산 ── */
    d = K.hk;
    land(b, d - 470, d + 470, 110, 190, C.quay, QY, 110);
    land(b, d - 530, d + 530, 190, 1150, C.land, 2.0);
    land(b, d - 390, d + 390, -150, -950, C.land, 2.0);
    quayEdge(b, d - 450, d + 450, 110, 1);
    [[d + 40, 780, 1150, 540, 640], [d - 400, 660, 740, 340, 500], [d + 520, 700, 600, 280, 460], [d + 100, -780, 1050, 310, 620], [d - 300, -700, 600, 220, 420]].forEach(function (m) {
      var p = P3(m[0], m[1], 0); b.add('sph', p[0], -30, p[2], m[2], m[3], m[4], C.rock, { kind: 6, ry: R() });
      for (i = 0; i < 26; i++) { var a = R() * 6.283, rr = 0.25 + R() * 0.2; lights.push({ x: p[0] + Math.cos(a) * m[2] * rr, y: 12 + R() * m[3] * 0.16, z: p[2] + Math.sin(a) * m[4] * rr, c: sc3(LC.warm, 2.2), s: 1.2, blink: 0, ph: R(), pl: 0 }); }
    });
    skyline(b, d - 440, d + 440, 160, 540, 185, 60, 290, { sign: 0.3 });
    skyline(b, d - 350, d + 350, -175, -540, 80, 30, 160, { sign: 0.25 });
    b.push(PM(d + 70, 222, 2, 0.2));
    b.add('box', 0, 110, 0, 34, 220, 34, BLD[2], { kind: 1, seed: 1.7, p1: 2.6, p2: 3.4 }); b.add('box', 0, 240, 0, 25, 40, 25, BLD[2], { kind: 1, seed: 1.9, p1: 2.6, p2: 3.4 });
    b.add('box', 0, 272, 0, 15, 24, 15, BLD[4], { kind: 1, seed: 2.2 }); b.add('box', 0, 300, 0, 1, 32, 1, C.steel);
    b.add('box', 0, 258.6, 0, 25.6, 2.4, 25.6, LC.cool, { kind: 3, em: 3.5 });
    glow(b, 0, 317, 0, sc3(LC.red, 7), 1.8, { blink: 1 });
    b.pop();
    for (i = d - 440; i < d + 440; i += 62) { f = frame(i, {}); x = f.x + f.rx * 114; z = f.z + f.rz * 114; b.add('box', x, QY + 6, z, 0.4, 12, 0.4, C.steel); lights.push({ x: x, y: QY + 12.4, z: z, c: sc3(LC.warm, 7), s: 1.7, blink: 0, ph: R(), pl: 70, pc: sc3(LC.warm, 1.9) }); }

    /* ── 등대 4기 (왜 창인가) ── */
    K.lights.forEach(function (ld, n) {
      var lat = K.lightSide[n] * 96;
      b.push(PM(ld, lat, 0, R() * 3));
      b.add('sph', 0, 0.2, 0, 52, 15, 44, C.rock, { kind: 6 }); b.add('sph', 12, -0.5, 9, 30, 10, 24, C.rock, { kind: 6 }); b.add('sph', -14, -1, -8, 26, 8, 30, C.rock, { kind: 6 });
      b.add('cyl', 0, 8, 0, 9.4, 3.4, 9.4, C.concrete);
      b.add('cyl', 0, 13.5, 0, 7.0, 8, 7.0, C.white); b.add('cyl', 0, 21, 0, 6.4, 7, 6.4, lin('#b02a18')); b.add('cyl', 0, 28, 0, 5.8, 7, 5.8, C.white);
      b.add('cyl', 0, 31.8, 0, 9, 0.6, 9, C.dark); b.add('cyl', 0, 34.1, 0, 4.0, 4.0, 4.0, LC.warm, { kind: 3, em: 2.4, p1: 1.4, seed: n * 0.25 });
      b.add('cone', 0, 37.6, 0, 5.4, 3.0, 5.4, lin('#7a1d12'));
      b.pop();
      W.anchors.light.push(P3(ld, lat, 44));
    });

    /* ── 상하이: 푸둥(오른쪽)·와이탄(왼쪽) ── */
    d = L;
    land(b, d - 300, d + 540, 105, 170, C.quay, QY, 105); land(b, d - 340, d + 620, 170, 1150, C.land, 2.0);
    land(b, d - 300, d + 540, -105, -170, C.quay, QY, -105); land(b, d - 340, d + 620, -170, -1050, C.land, 2.0);
    quayEdge(b, d - 280, d + 500, 105, 1); quayEdge(b, d - 280, d + 500, -105, -1);
    skyline(b, d - 290, d + 580, 200, 680, 165, 60, 260, { sign: 0.2, skip: function (dd, lat) { return lat < 372 && dd > d - 20 && dd < d + 226; } });
    for (i = 0; i < 46; i++) tower(b, mix(d - 280, d + 560, R()), -128 - R() * 34, 22 + R() * 26, 16 + R() * 10, 16 + R() * 26, { plain: 1, yaw: (R() - 0.5) * 0.1, col: lin('#8a7a62'), em: 0.5 + R() * 0.5, seed: 4.9 + Math.floor(R() * 6) * 5.78 });
    skyline(b, d - 280, d + 560, -190, -600, 100, 20, 96);
    b.push(PM(d + 30, 172, QY, 0)); // 구슬 탑
    for (i = 0; i < 3; i++) b.add('cyl', Math.cos(i * 2.094) * 16, 22, Math.sin(i * 2.094) * 16, 5, 50, 5, C.craneW, { rz: -Math.cos(i * 2.094) * 0.32, rx: Math.sin(i * 2.094) * 0.32 });
    b.add('cyl', 0, 70, 0, 9, 140, 9, C.craneW);
    var pearl = lin('#b9778f'); b.add('sph', 0, 50, 0, 44, 44, 44, pearl, { em: 0.22 }); b.add('sph', 0, 128, 0, 32, 32, 32, pearl, { em: 0.22 }); b.add('sph', 0, 160, 0, 12, 12, 12, pearl, { em: 0.22 });
    glow(b, 0, 50, 0, sc3(LC.pink, 2.2), 9); glow(b, 0, 128, 0, sc3(LC.pink, 2.2), 7);
    b.add('cyl', 0, 195, 0, 3, 64, 3, C.craneW); b.add('box', 0, 240, 0, 0.9, 30, 0.9, C.steel);
    glow(b, 0, 256, 0, sc3(LC.red, 7), 1.6, { blink: 1 });
    b.pop();
    b.push(PM(d + 150, 262, 2, 0)); // 비틀린 초고층
    for (i = 0; i < 9; i++) b.add('box', 0, 18 + i * 36, 0, 46 - i * 2.6, 36.4, 46 - i * 2.6, BLD[(i % 2) * 2 + 2], { ry: i * 0.16, kind: 1, seed: 1.2 + i * 0.05, p1: 2.6, p2: 3.6 });
    b.add('box', 0, 334, 0, 16, 20, 16, LC.cool, { kind: 3, em: 1.6, ry: 1.4 });
    b.pop();
    b.push(PM(d + 95, 332, 2, 0.3)); // 병따개 모양
    b.add('box', 0, 125, 0, 42, 250, 30, BLD[2], { kind: 1, seed: 1.4, p1: 2.6, p2: 3.6 });
    b.add('box', -17, 268, 0, 8, 36, 30, BLD[2], { kind: 1, seed: 1.5 }); b.add('box', 17, 268, 0, 8, 36, 30, BLD[2], { kind: 1, seed: 1.6 });
    b.add('box', 0, 289, 0, 42, 6, 30, BLD[4]); glow(b, 0, 296, 0, sc3(LC.red, 7), 1.6, { blink: 1 });
    b.pop();
    b.push(PM(d + 60, 274, 2, 0.1)); // 층층이 좁아지는 탑
    for (i = 0; i < 6; i++) b.add('box', 0, 20 + i * 40, 0, 38 - i * 4.5, 40.4, 38 - i * 4.5, BLD[3], { kind: 1, seed: 6.1 + i * 0.03, p1: 2.4, p2: 3.2 });
    b.add('box', 0, 256, 0, 2, 34, 2, C.steel); b.add('box', 0, 240.6, 0, 16.5, 1.6, 16.5, LC.amber, { kind: 3, em: 3 });
    b.pop();
    crane(b, d - 236, 123, false, { load: 1, leg: C.craneB }); crane(b, d - 170, 123, false, { leg: C.craneB }); crane(b, d - 104, 123, false, { load: 1, leg: C.craneB });
    for (s = -1; s <= 1; s += 2) for (i = d - 280; i < d + 520; i += 58) { f = frame(i, {}); x = f.x + f.rx * s * 109; z = f.z + f.rz * s * 109; b.add('box', x, QY + 6, z, 0.4, 12, 0.4, C.steel); lights.push({ x: x, y: QY + 12.4, z: z, c: sc3(LC.warm, 7), s: 1.7, blink: 0, ph: R(), pl: 70, pc: sc3(LC.warm, 1.9) }); }
    W.anchors.city.sh = P3(d + 30, 172, 210);

    /* ── 먼 섬들 ── */
    for (i = 0; i < 18; i++) {
      d = 760 + R() * 2100; if (Math.abs(d - K.hk) < 640) continue;
      var lat = (R() < 0.5 ? -1 : 1) * (560 + R() * 1100), p = P3(d, lat, 0), rw = 160 + R() * 380;
      b.add('sph', p[0], -4, p[2], rw, 30 + R() * 70, rw * (0.5 + R() * 0.5), C.rock, { kind: 6, ry: R() * 3 });
      lights.push({ x: p[0], y: 20, z: p[2], c: sc3(LC.warm, 3), s: 1.4, blink: 0, ph: R(), pl: 0 });
    }

    [P3(60, 150, 0), P3(K.hk + 40, 200, 0), P3(L + 80, 190, 0)].forEach(function (hp) { W.anchors.hub.push([hp[0], 400, hp[2]]); });

    PL.build();

    MK.forEach(function (k) { S[k].upload(); });
    lights.forEach(function (l) { if (l.s > 0) gStatic.push(l.x, l.y, l.z, l.c[0], l.c[1], l.c[2], l.s, l.blink, l.ph); if (l.pl) plights.push(l); });
    gStatic.upload(); beamS.upload(); shS.upload();
  }

  /* 컨테이너·선체에 칠해지는 글자(캔버스로 그려 텍스처로 올림) */
  function makeAtlas() {
    var cv = document.createElement('canvas'), x = cv.getContext('2d'), i, F = '"Arial Black", "Segoe UI Black", "Helvetica Neue", Arial, sans-serif';
    cv.width = 1024; cv.height = 2048;
    x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 2048); x.fillStyle = '#fff'; x.textBaseline = 'middle';
    function cell(n, fn) { x.save(); x.translate((n % 2) * 512, Math.floor(n / 2) * 128); x.beginPath(); x.rect(8, 8, 496, 112); x.clip(); fn(); x.restore(); }
    function word(n, t, px) { cell(n, function () { x.font = '900 ' + (px || 84) + 'px ' + F; x.textAlign = 'center'; x.fillText(t, 256, 68, 472); }); }
    function numbered(n, no, t) { cell(n, function () { x.textAlign = 'left'; x.font = '900 96px ' + F; x.fillText(no, 14, 68, 132); x.fillRect(160, 26, 8, 76); x.font = '900 62px ' + F; x.fillText(t, 186, 68, 310); }); }
    word(0, 'CHANG', 108);
    ['B2B', 'ONLINE TP', 'MARKETING', 'MEDICAL'].forEach(function (t, i) { numbered(1 + i, '0' + (i + 1), t); });
    word(5, 'CHANG LINE', 72); word(6, 'CHANG VOYAGE', 78);
    word(7, 'HOTEL REGEN', 72); word(8, 'VANTERRA', 86); word(9, 'KNB HK', 92); word(10, 'CHANGYUN', 80);
    cell(11, function () { x.beginPath(); x.arc(96, 64, 30, 0, 6.3); x.fill(); x.font = '900 100px ' + F; x.textAlign = 'left'; x.fillText('LIVE', 156, 68, 320); });
    cell(12, function () { x.fillRect(40, 48, 84, 32); x.fillRect(66, 22, 32, 84); x.font = '900 84px ' + F; x.textAlign = 'left'; x.fillText('CLINIC', 156, 68, 330); });
    word(13, 'DUTY FREE', 76); word(14, 'K-BRAND AVENUE', 60);
    for (i = 0; i < 5; i++) word(16 + i, 'STEP 0' + (i + 1), 84);
    atlas = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, atlas);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    var an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }

  /* ───────── 초기화 ───────── */
  var Q = { dpr: 1.5, ms: 4, nl: 18, refl: 2, scale: 1, lvl: 0 }, HDR = false;
  W.Q = Q; W.stat = function () { var o = { lights: lights.length, pl: plights.length }; MK.forEach(function (k) { o[k] = S[k].n + '+' + D[k].n; }); return o; };
  W.init = function (cv) {
    canvas = cv;
    try {
      gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
      if (!gl) return false;
      HDR = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
      gl.getExtension('OES_texture_float_linear');
      G.setGL(gl, HDR);
      P.sky = G.program(SRC.vsFS, SRC.fsSky); P.water = G.program(SRC.vsWater, SRC.fsWater); P.mesh = G.program(SRC.vsMesh, SRC.fsMesh);
      P.glow = G.program(SRC.vsGlow, SRC.fsGlow); P.beam = G.program(SRC.vsBeam, SRC.fsBeam); P.rib = G.program(SRC.vsRib, SRC.fsRib); P.shadow = G.program(SRC.vsShadow, SRC.fsShadow);
      G.initPost(HDR);
    } catch (e) { if (window.console) console.error('[voyage] ' + e.message); return false; }
    var ua = navigator.userAgent || '';
    if (/Mobi|Android|iPhone|iPad/i.test(ua) || (navigator.hardwareConcurrency || 8) <= 4) { Q.dpr = 1.25; Q.ms = 0; Q.nl = 12; Q.lvl = 2; }
    Q.ms = Math.min(Q.ms, gl.getParameter(gl.MAX_SAMPLES) || 0);

    MESH.box = G.boxMesh(); MESH.cyl = G.cylMesh(false); MESH.cone = G.cylMesh(true); MESH.sph = G.sphMesh(); MESH.hull = G.hullMesh();
    S = {}; D = {}; MK.forEach(function (k) { S[k] = new G.Batch(MESH[k], false); D[k] = new G.Batch(MESH[k], true); });
    bS = new G.Builder(S); bD = new G.Builder(D);

    function vbo2(arr) { var v = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); return v; }
    waterVao = gl.createVertexArray(); gl.bindVertexArray(waterVao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo2([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0); gl.bindVertexArray(null);
    var beamQuad = vbo2([-1, 0, 1, 0, 1, 1, -1, 0, 1, 1, -1, 1]), sqQuad = vbo2([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]);
    gStatic = new G.Stream(9, false).layout([3, 3, 3]); gDyn = new G.Stream(9, true).layout([3, 3, 3]);
    beamS = new G.Stream(12, false).layout([4, 4, 4], beamQuad); beamD = new G.Stream(12, true).layout([4, 4, 4], beamQuad);
    shS = new G.Stream(7, false).layout([4, 3], sqQuad); shD = new G.Stream(7, true).layout([4, 3], sqQuad);

    var rb = [], i, f = {}; // 지도 화면의 항로 선
    for (i = 0; i <= Math.floor(L / 8); i++) { frame(i * 8, f); rb.push(f.x, f.z, f.rx, f.rz, -1, i * 8, f.x, f.z, f.rx, f.rz, 1, i * 8); }
    ribbon = { vao: gl.createVertexArray(), n: rb.length / 6 };
    gl.bindVertexArray(ribbon.vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo2(rb));
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16); gl.bindVertexArray(null);

    makeAtlas(); buildShip(); buildWorld();
    W.ok = true; W.resize();
    return true;
  };

  W.resize = function () {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, Q.dpr) * Q.scale, w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    W.w = w; W.h = h; W.asp = w / h;
    var pw = Math.max(2, Math.round(w * dpr)), ph = Math.max(2, Math.round(h * dpr));
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    if (W.ok) G.resizeTargets(pw, ph, Q.ms, Q.refl);
  };
  /* 느린 기기에서는 해상도·조명 수를 단계적으로 낮춤 */
  W.perf = function (ms) { // 평균 프레임 시간(ms)을 받아 한 단계씩 낮춤. 낮췄으면 true
    if (!W.ok || ms < 24 || Q.lvl >= 5) return false;
    Q.lvl++;
    if (Q.lvl === 1) Q.nl = 12;
    else if (Q.lvl === 2) Q.ms = 0;
    else if (Q.lvl === 3) { Q.scale = 0.82; Q.refl = 3; }
    else if (Q.lvl === 4) { Q.scale = 0.68; Q.nl = 8; }
    else Q.scale = 0.55;
    W.resize(); return true;
  };

  /* ───────── 카메라 자리 (구간별) — 실제 촬영처럼 낮은 눈높이·긴 렌즈 ───────── */
  W.pose = function (name, sd, slat, asp, o) {
    o = o || {}; o.fog = 0.0011; o.rib = 0; o.hub = 0; o.fov = 38; o.map = 0;
    var e, t, portrait = asp < 0.9;
    if (PL && PL.pose(name, asp, W.procK || 0, o)) { if (portrait) o.fov += (0.9 - asp) * 30; return o; }
    switch (name) {
      case 'intro': e = P3(-460, -250, 250); t = P3(190, 90, 0); o.fov = 42; o.fog = 0.0006; break;
      case 'hero': e = P3(sd + 208, slat - 124, 5.2); t = P3(sd + 26, slat + 8, 23); o.fov = 36; o.fog = 0.00085; break;
      case 'map':
        var cx = 80, cz = -L * 0.425, dist;
        o.fov = 38; dist = 2080 / (Math.tan(19 * PI / 180) * Math.min(asp, 2.3));
        e = [cx + dist * 0.829, dist * 0.559, cz - 40];
        t = [cx, 0, cz]; o.fog = 0.00028; o.rib = 1; o.hub = 1; o.map = 1; break;
      case 'lights': e = P3(sd - 196, -64, 30); t = P3(sd + 250, 14, 12); o.fov = 38; o.fog = 0.00048; break;
      default: e = P3(sd - 196, -32, 7); t = P3(sd + 330, 60, 84); o.fov = 44; o.fog = 0.00055;
    }
    if (portrait && name !== 'map') o.fov += (0.9 - asp) * 30;
    o.eye = e; o.tgt = t;
    return o;
  };

  /* ───────── 하늘·빛 (밤 → 새벽 → 해돋이), 값은 장면 기준 휘도 ───────── */
  var STOPS = [0, 0.3, 0.6, 1], ENVK = { // 밤 · 깊은 새벽 · 여명 · 해돋이
    zen: [[0.004, 0.008, 0.022], [0.006, 0.013, 0.04], [0.014, 0.034, 0.1], [0.09, 0.2, 0.46]],
    hor: [[0.018, 0.032, 0.066], [0.026, 0.045, 0.095], [0.1, 0.105, 0.17], [0.86, 0.52, 0.3]],
    glow: [[0.01, 0.02, 0.05], [0.03, 0.035, 0.07], [0.75, 0.27, 0.09], [1.7, 0.85, 0.3]],
    sun: [[0, 0, 0], [0, 0, 0], [0.4, 0.13, 0.03], [1.0, 0.6, 0.28]],
    keyc: [[0.05, 0.07, 0.115], [0.05, 0.07, 0.12], [0.09, 0.09, 0.13], [1.15, 0.7, 0.4]],
    ambS: [[0.02, 0.03, 0.056], [0.025, 0.038, 0.075], [0.05, 0.068, 0.13], [0.2, 0.27, 0.44]],
    ambG: [[0.008, 0.01, 0.015], [0.01, 0.013, 0.02], [0.022, 0.024, 0.034], [0.1, 0.085, 0.085]],
    deep: [[0.002, 0.006, 0.012], [0.003, 0.008, 0.017], [0.007, 0.016, 0.034], [0.018, 0.045, 0.078]],
    lamp: [[0.022, 0.014, 0.006], [0.02, 0.013, 0.006], [0.014, 0.009, 0.004], [0.004, 0.003, 0.002]],
    lit: [0.36, 0.33, 0.27, 0.12], gain: [1, 1, 0.92, 0.5], el: [-0.2, -0.12, -0.04, 0.05], city: [0.034, 0.03, 0.016, 0.0], expo: [1.35, 1.35, 1.2, 0.95], moon: [1, 0.9, 0.4, 0]
  };
  function keyAt(k, d) { // 구간별 선형 보간 (숫자·색 모두)
    var i = d < STOPS[1] ? 0 : (d < STOPS[2] ? 1 : 2), t = Math.max(0, Math.min(1, (d - STOPS[i]) / (STOPS[i + 1] - STOPS[i]))), a = k[i], b = k[i + 1];
    return typeof a === 'number' ? mix(a, b, t) : mix3(a, b, t);
  }
  var endF = frame(L, {}), env = {}, MOON = norm3([0.4, 0.34, 0.86]);
  function calcEnv(d) {
    for (var n in ENVK) env[n] = keyAt(ENVK[n], d);
    env.sunDir = norm3([endF.fx, env.el, endF.fz]);
    var k = Math.max(0, Math.min(1, (d - 0.55) / 0.45)); k = k * k * (3 - 2 * k);
    env.keyDir = norm3(mix3(MOON, [endF.fx, 0.28, endF.fz], k));
  }
  var HAZE = 1.5; // 대기 원근: 먼 곳일수록 하늘빛에 잠기게 하는 정도
  function setEnv(p, t) {
    var u = p.u;
    gl.uniform3fv(u.uZen, env.zen); gl.uniform3fv(u.uHor, env.hor); gl.uniform3fv(u.uGlow, env.glow); gl.uniform3fv(u.uSunDir, env.sunDir);
    gl.uniform3fv(u.uSunCol, env.sun); gl.uniform3fv(u.uMoonDir, MOON); gl.uniform1f(u.uTime, t); gl.uniform1f(u.uCity, env.city);
  }

  /* ───────── 매 프레임 ───────── */
  var VP = new Float32Array(16), VPr = new Float32Array(16), view = new Float32Array(16), proj = new Float32Array(16), cam = { f: [0, 0, -1], r: [1, 0, 0], u: [0, 1, 0] };
  var FLIP = trs(0, 0, 0, 0, 0, 0, 1, -1, 1), shipM = new Float32Array(16), sf = {}, lastT = 0, dynPL = [], cand = [];
  var PLp = new Float32Array(24 * 4), PLc = new Float32Array(24 * 3), nPL = 0, shipU = [0, 0, 0, -1, 0, 90];

  /* 시간 누적 안티에일리어싱용: 화면이 프레임당 몇 px 움직였는지 재어, 거의 멈춰 있을 때만 누적하고 그만큼만 픽셀 안에서 자리를 흔듦 */
  var VPu = new Float32Array(16), VPp = new Float32Array(16), still = 0, jN = 0, jx = 0, jy = 0;
  var JIT = [[-0.125, -0.375], [0.375, -0.125], [-0.375, 0.125], [0.125, 0.375]]; // 픽셀 안의 네 자리
  function accumulate(st) {
    var e = st.eye, t = st.tgt, dl = Math.hypot(t[0] - e[0], t[1] - e[1], t[2] - e[2]) * 0.6, w = canvas.width / 2, h = canvas.height / 2, mv = 0, i;
    VPu.set(VP);
    for (i = -1; i <= 1; i++) {
      var k = i * dl * cam.th * 0.8, x = e[0] + cam.f[0] * dl + (cam.r[0] * W.asp + cam.u[0]) * k, y = e[1] + cam.f[1] * dl + (cam.r[1] * W.asp + cam.u[1]) * k, z = e[2] + cam.f[2] * dl + (cam.r[2] * W.asp + cam.u[2]) * k;
      var a = VPu[3] * x + VPu[7] * y + VPu[11] * z + VPu[15], b = VPp[3] * x + VPp[7] * y + VPp[11] * z + VPp[15];
      if (!(b > 0.1)) { mv = 99; break; }
      mv = Math.max(mv, Math.hypot(((VPu[0] * x + VPu[4] * y + VPu[8] * z + VPu[12]) / a - (VPp[0] * x + VPp[4] * y + VPp[8] * z + VPp[12]) / b) * w, ((VPu[1] * x + VPu[5] * y + VPu[9] * z + VPu[13]) / a - (VPp[1] * x + VPp[5] * y + VPp[9] * z + VPp[13]) / b) * h));
    }
    VPp.set(VPu);
    var s = 1 - Math.max(0, Math.min(1, (mv - 0.15) / 0.85)); s = s * s * (3 - 2 * s);
    still = s; jN = (jN + 1) % 4; jx = JIT[jN][0] * s / w; jy = JIT[jN][1] * s / h;
    proj[8] -= jx; proj[9] -= jy; mul(proj, view, VP); mul(VP, FLIP, VPr);
  }

  function camera(st) {
    var e = st.eye, t = st.tgt, f = norm3([t[0] - e[0], t[1] - e[1], t[2] - e[2]]);
    var r = norm3([-f[2], 0, f[0]]), u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    var c = Math.cos(st.roll || 0), s = Math.sin(st.roll || 0);
    var r2 = [r[0] * c + u[0] * s, r[1] * c + u[1] * s, r[2] * c + u[2] * s], u2 = [u[0] * c - r[0] * s, u[1] * c - r[1] * s, u[2] * c - r[2] * s];
    view[0] = r2[0]; view[4] = r2[1]; view[8] = r2[2]; view[12] = -(r2[0] * e[0] + r2[1] * e[1] + r2[2] * e[2]);
    view[1] = u2[0]; view[5] = u2[1]; view[9] = u2[2]; view[13] = -(u2[0] * e[0] + u2[1] * e[1] + u2[2] * e[2]);
    view[2] = -f[0]; view[6] = -f[1]; view[10] = -f[2]; view[14] = f[0] * e[0] + f[1] * e[1] + f[2] * e[2];
    view[3] = view[7] = view[11] = 0; view[15] = 1;
    // 높이 날 때는 가까운 면을 밀어 깊이 정밀도를 확보 (먼 건물의 띠 조명·바닥이 외벽과 겹쳐 깜빡이는 것을 막음)
    var th = Math.tan(st.fov * PI / 360), near = Math.min(20, Math.max(0.6, (e[1] - 150) * 0.02)), far = 16000, k;
    for (k = 0; k < 16; k++) proj[k] = 0;
    proj[0] = 1 / (th * W.asp); proj[5] = 1 / th; proj[10] = (far + near) / (near - far); proj[11] = -1; proj[14] = 2 * far * near / (near - far);
    proj[8] = -(st.shx || 0); proj[9] = -(st.shy || 0);
    mul(proj, view, VP); mul(VP, FLIP, VPr);
    cam.f = f; cam.r = r2; cam.u = u2; cam.th = th;
  }

  function dynamic(st, dt) {
    var i, k, b = bD.reset(), eye = st.eye, t = st.time, gain = env.gain;
    MK.forEach(function (m) { D[m].n = 0; });
    gDyn.n = 0; beamD.n = 0; shD.n = 0; dynPL.length = 0;

    // 배
    frame(st.shipD, sf);
    var sx = sf.x + sf.rx * st.shipLat, sz = sf.z + sf.rz * st.shipLat, moving = Math.min(1, Math.abs(st.shipSpeed) / 60);
    trs(sx, Math.sin(t * 0.7) * 0.12, sz, sf.yaw, Math.sin(t * 0.5) * 0.004 + moving * 0.003, Math.sin(t * 0.38) * 0.008, 1, 1, 1, shipM);
    for (i = 0; i < shipParts.length; i++) { var p = shipParts[i]; mul(shipM, p.m, b.tmp); D[p.mesh].push(b.tmp, p.col, p.em, p.kind, p.seed, p.p1, p.p2); }
    for (i = 0; i < shipLights.length; i++) {
      var sl = shipLights[i], wp = xf(shipM, sl[0], sl[1], sl[2]);
      gDyn.push(wp[0], wp[1], wp[2], sl[3][0], sl[3][1], sl[3][2], sl[4], 0, i * 0.13);
      if (sl[5]) dynPL.push({ x: wp[0], y: wp[1], z: wp[2], pl: sl[5], pc: sc3(sl[3], 0.3), dyn: 1 });
    }
    W.shipPos = [sx, 30, sz];
    shipU[0] = sx; shipU[1] = sz; shipU[2] = sf.fx; shipU[3] = sf.fz; shipU[4] = moving;
    // 계류줄: 부두에 붙어 있을 때만
    if (Math.abs(st.shipD - K.berth) < 0.6 && Math.abs(st.shipLat - K.berthLat) < 0.6) {
      [[-73, 104], [-73, 66], [86, -104], [86, -68]].forEach(function (m) {
        var a = xf(shipM, m[0] < 0 ? 9.6 : 11.6, G.HULL.top + (m[0] < 0 ? 2.2 : 0.4), m[0]);
        var q = P3(-280 + Math.round((st.shipD + m[1] + 280) / 17) * 17, QR + 1.3, QY + 0.9);
        b.rod(a[0], a[1], a[2], q[0], q[1], q[2], 0.2, C.rope);
      });
    }

    // 비즈니스 센터의 층별 조명, 프로젝트 오피스의 단계별 조명
    PL.dyn(st, dt, b, dynPL);

    // 항로 표지: 배가 지나간 표지는 계속 켜져 있음
    for (k = 0; k < K.gates.length; k++) if (st.shipD > K.gates[k] - 30) {
      for (i = -1; i <= 1; i += 2) { var gp = P3(K.gates[k], i * 46, 22.5), gc = i < 0 ? LC.red : LC.green; gDyn.push(gp[0], gp[1], gp[2], gc[0] * 9, gc[1] * 9, gc[2] * 9, 2.4, 0, k * 0.2); }
    }

    // 등대: 회전하는 광선
    for (k = 0; k < K.lights.length; k++) {
      var ld = K.lights[k], lp2 = P3(ld, K.lightSide[k] * 96, 34.1);
      if (Math.abs(eye[0] - lp2[0]) + Math.abs(eye[2] - lp2[2]) > 2600) continue;
      var an = t * 0.55 + k * 1.3, dxx = Math.cos(an), dzz = Math.sin(an), tc = norm3([eye[0] - lp2[0], 0, eye[2] - lp2[2]]), fl = 0;
      for (i = -1; i <= 1; i += 2) {
        beamD.push(lp2[0], lp2[1], lp2[2], 1.2, lp2[0] + dxx * i * 460, lp2[1] - 4, lp2[2] + dzz * i * 460, 34, 1.0 * gain, 0.82 * gain, 0.56 * gain, 0.42);
        fl = Math.max(fl, Math.pow(Math.max(0, (dxx * tc[0] + dzz * tc[2]) * i), 90));
      }
      gDyn.push(lp2[0], lp2[1], lp2[2], 5 + fl * 60, 4 + fl * 50, 2.6 + fl * 34, 2.6 + fl * 3, 0, 0.5);
    }

    // 지도 화면: 거점 세 곳의 빛과 항로를 흐르는 화물
    if (st.hub > 0.03) {
      var fa = st.hub, ff = {};
      for (i = 0; i < 3; i++) { var hp = W.anchors.hub[i], hc = HUB_COL[i]; beamD.push(hp[0], 0, hp[2], 26, hp[0], 900, hp[2], 26, hc[0] * 2.2 * fa, hc[1] * 2.2 * fa, hc[2] * 2.2 * fa, 0.9); gDyn.push(hp[0], 6, hp[2], hc[0] * 30 * fa, hc[1] * 30 * fa, hc[2] * 30 * fa, 60, 0, i * 0.3); }
      for (i = 0; i < 9; i++) { frame(((t * 110 + i * L / 9) % L), ff); gDyn.push(ff.x, 14, ff.z, 9 * fa, 8 * fa, 6 * fa, 26, 0, i * 0.1); }
    }
    MK.forEach(function (m) { D[m].upload(); });
    gDyn.upload(); beamD.upload(); shD.upload();
  }

  /* 화면 가까이의 조명만 골라 실제로 주변을 비추게 함 (나머지는 불빛으로만 보임) */
  function selectLights(st) {
    var e = st.eye, t = st.tgt, dx = t[0] - e[0], dy = t[1] - e[1], dz = t[2] - e[2], dl = Math.hypot(dx, dy, dz) || 1, fd = Math.min(Math.max(dl * 0.7, 25), 260);
    var fx = e[0] + dx / dl * fd, fy = Math.max(3, e[1] + dy / dl * fd), fz = e[2] + dz / dl * fd, i, l, n = 0;
    cand.length = 0;
    for (i = 0; i < plights.length; i++) { l = plights[i]; l.sc = Math.hypot(l.x - fx, (l.y - fy) * 0.5, l.z - fz) - l.pl * 0.6; if (l.sc < 900) cand.push(l); }
    for (i = 0; i < dynPL.length; i++) { l = dynPL[i]; l.sc = Math.hypot(l.x - fx, (l.y - fy) * 0.5, l.z - fz) - l.pl * 0.6 - 40; cand.push(l); }
    cand.sort(function (a, b) { return a.sc - b.sc; });
    n = Math.min(Q.nl, cand.length);
    var cut = cand.length > n ? cand[n].sc : 1e9;
    for (i = 0; i < n; i++) {
      l = cand[i]; var w = Math.min(1, Math.max(0, (cut - l.sc) / Math.max(30, Math.abs(cut) * 0.25))) * (l.dyn ? 1 : env.gain);
      PLp[i * 4] = l.x; PLp[i * 4 + 1] = l.y; PLp[i * 4 + 2] = l.z; PLp[i * 4 + 3] = l.ind ? -l.pl : l.pl;
      PLc[i * 3] = l.pc[0] * w; PLc[i * 3 + 1] = l.pc[1] * w; PLc[i * 3 + 2] = l.pc[2] * w;
    }
    nPL = n;
  }

  function drawMeshes(vp, eye, clip, st, t) {
    var u = P.mesh.u;
    gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform3fv(u.uCam, eye); gl.uniform1f(u.uClip, clip);
    MK.forEach(function (m) { S[m].draw(); D[m].draw(); });
    void st; void t;
  }
  function drawGlows(vp, eye, clip, px, st, t) {
    var u = P.glow.u;
    gl.useProgram(P.glow.p);
    gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform3fv(u.uCam, eye); gl.uniform1f(u.uTime, t); gl.uniform1f(u.uFog, st.fog * HAZE);
    gl.uniform1f(u.uPx, px); gl.uniform1f(u.uGain, env.gain); gl.uniform1f(u.uClip, clip);
    gl.bindVertexArray(gStatic.vao); gl.drawArrays(gl.POINTS, 0, gStatic.n);
    if (gDyn.n) { gl.bindVertexArray(gDyn.vao); gl.drawArrays(gl.POINTS, 0, gDyn.n); }
  }

  W.render = function (st) {
    if (!W.ok) return;
    var dt = Math.min(0.1, Math.max(0, st.time - lastT)); lastT = st.time;
    calcEnv(st.dawn); camera(st); accumulate(st); dynamic(st, dt); selectLights(st);
    var t = st.time, eye = st.eye, u, T = G.resizeTargets(canvas.width, canvas.height, Q.ms, Q.refl), doRefl = eye[1] < 700;
    gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL);

    // 재질 공통 값
    gl.useProgram(P.mesh.p); u = P.mesh.u; setEnv(P.mesh, t);
    gl.uniform3fv(u.uKeyDir, env.keyDir); gl.uniform3fv(u.uKeyCol, env.keyc);
    gl.uniform3fv(u.uAmbSky, env.ambS); gl.uniform3fv(u.uAmbGnd, env.ambG); gl.uniform3fv(u.uLamp, env.lamp);
    gl.uniform1f(u.uFog, st.fog * HAZE); gl.uniform1f(u.uLit, env.lit); gl.uniform1f(u.uWet, 1.0); gl.uniform1f(u.uEm, env.gain * env.gain);
    gl.uniform1f(u.uPxK, 2 * cam.th / T.h); gl.uniform1i(u.uNL, nPL); gl.uniform4fv(u.uPL, PLp); gl.uniform3fv(u.uPC, PLc);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.uniform1i(u.uAtlas, 0);

    // ① 수면에 비칠 장면(위아래를 뒤집어 그림)
    if (doRefl) {
      G.bindRefl(); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      drawMeshes(VPr, [eye[0], -eye[1], eye[2]], 0.02, st, t);
      gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      drawGlows(VPr, [eye[0], -eye[1], eye[2]], 0.02, T.refl.h / (2 * cam.th), st, t);
      gl.disable(gl.BLEND); gl.depthMask(true);
      G.finishRefl();
    }

    // ② 본 장면
    G.bindScene(); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
    gl.useProgram(P.sky.p); u = P.sky.u; setEnv(P.sky, t);
    gl.uniform3fv(u.uF, cam.f); gl.uniform3fv(u.uR, cam.r); gl.uniform3fv(u.uU, cam.u);
    gl.uniform2f(u.uTan, cam.th * W.asp, cam.th); gl.uniform2f(u.uShift, (st.shx || 0) + jx, (st.shy || 0) + jy); gl.uniform1f(u.uMoon, env.moon);
    gl.bindVertexArray(G.fsVao); gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
    gl.useProgram(P.mesh.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlas);
    drawMeshes(VP, eye, -1e5, st, t);

    // 바닥에 깔리는 접지 그림자
    if (shS.n && eye[1] < 400) {
      gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.SRC_COLOR); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -2);
      gl.useProgram(P.shadow.p); gl.uniformMatrix4fv(P.shadow.u.uVP, false, VP);
      gl.bindVertexArray(shS.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, shS.n);
      if (shD.n) { gl.bindVertexArray(shD.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, shD.n); }
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.disable(gl.BLEND); gl.depthMask(true);
    }

    // 바다
    gl.useProgram(P.water.p); u = P.water.u; setEnv(P.water, t);
    gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3fv(u.uCam, eye); gl.uniform3fv(u.uKeyDir, env.keyDir); gl.uniform3fv(u.uKeyCol, env.keyc);
    gl.uniform3fv(u.uDeep, env.deep); gl.uniform3fv(u.uAmbSky, env.ambS); gl.uniform1f(u.uFog, st.fog * HAZE); gl.uniform1f(u.uReflK, doRefl ? 1 : 0);
    gl.uniform2f(u.uRes, T.w, T.h);
    var rl = Math.hypot(cam.r[0], cam.r[2]) || 1, fl2 = Math.hypot(cam.f[0], cam.f[2]) || 1;
    gl.uniform2f(u.uCamR, cam.r[0] / rl, cam.r[2] / rl); gl.uniform2f(u.uCamF, cam.f[0] / fl2, cam.f[2] / fl2);
    gl.uniform4f(u.uShip, shipU[0], shipU[1], shipU[2], shipU[3]); gl.uniform2f(u.uShipP, shipU[4], G.HULL.len / 2);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.reflTex()); gl.uniform1i(u.uRefl, 0);
    gl.bindVertexArray(waterVao); gl.drawArrays(gl.TRIANGLES, 0, 6);

    // 빛: 조명 아래 빛줄기, 불빛, (지도 화면에서만) 항로 선
    gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    if (st.rib > 0.01) {
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(P.rib.p); u = P.rib.u;
      gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform1f(u.uW, 1.6 + eye[1] * 0.006); gl.uniform1f(u.uDash, 34 + eye[1] * 0.07);
      gl.uniform1f(u.uA, st.rib * 2.2); gl.uniform1f(u.uTime, t); gl.uniform3f(u.uCol, 0.5, 0.8, 1.0);
      gl.bindVertexArray(ribbon.vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, ribbon.n);
      gl.enable(gl.DEPTH_TEST);
    }
    gl.useProgram(P.beam.p); u = P.beam.u;
    gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3fv(u.uCam, eye);
    if (eye[1] < 500) { gl.bindVertexArray(beamS.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, beamS.n); }
    if (beamD.n) { gl.bindVertexArray(beamD.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, beamD.n); }
    drawGlows(VP, eye, -1e5, T.h / (2 * cam.th), st, t);
    gl.bindVertexArray(null); gl.depthMask(true); gl.disable(gl.BLEND);

    // ③ 후처리
    G.post({ still: still, expo: env.expo, bloom: 0.3, time: t, motion: Math.min(1, (st.speed || 0) / 420) });
  };

  /* 3D 좌표 → 화면 좌표 (공간에 붙는 표지용) */
  W.project = function (p, o) {
    o = o || {};
    var x = VPu[0] * p[0] + VPu[4] * p[1] + VPu[8] * p[2] + VPu[12], y = VPu[1] * p[0] + VPu[5] * p[1] + VPu[9] * p[2] + VPu[13], w = VPu[3] * p[0] + VPu[7] * p[1] + VPu[11] * p[2] + VPu[15];
    o.vis = w > 1;
    o.x = (x / w * 0.5 + 0.5) * W.w; o.y = (1 - (y / w * 0.5 + 0.5)) * W.h; o.w = w;
    return o;
  };
})();
