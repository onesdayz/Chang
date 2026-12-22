/* CHANG — 항구 밖의 공간들
   송도 본사 로비와 그룹 애비뉴(호텔·면세 쇼핑몰·오피스 타워), 네 개 층짜리 비즈니스 센터(매장·온라인 운영실·라이브 스튜디오·클리닉),
   하버 뷰 프로젝트 오피스, 브랜드 몰 아트리움을 짓고, 그 안에서 일하고 오가는 사람들을 세웁니다. world.js 가 도구(X)를 넘겨 호출합니다. */
(function () {
  'use strict';
  var G = window.VG, PI = Math.PI, lin = G.lin, sc3 = G.sc3, trs = G.trs, xf = G.xf, P3 = G.P3, PM = G.PM;

  window.VoyagePlaces = function (X) {
    var b = X.b, C = X.C, LC = X.LC, R = X.R, K = X.K, glow = X.glow, shadow = X.shadow, A = X.anchors, GY = X.QY + 0.02;
    var Pl = { zones: [] }, i;
    var M = {
      white: lin('#e6e4de'), wall: lin('#d6d2c8'), char: lin('#262a30'), wood: lin('#7c5d40'), stone: lin('#a9a294'), conc: lin('#8b8a85'),
      metal: lin('#8e949b'), leaf: lin('#1d3a22'), trunk: lin('#2a2019'), card: [0.5, 0.35, 0.2], navy: lin('#1b2330'), carpet: lin('#3a404b'),
      pink: lin('#e79ab1'), teal: lin('#17988c'), cream: lin('#efe9dc'), sofa: lin('#3d4a5c')
    };
    var SVB = [[1, 0.36, 0.13], [0.32, 0.64, 1], [1, 0.72, 0.2], [0.2, 1, 0.84]];           // 사업 영역 4색(빛나는 간판용)
    var FLC = [[1, 0.84, 0.66], [0.8, 0.89, 1], [1, 0.88, 0.76], [0.92, 1, 0.98]];           // 층별 실내 조명색
    var WARM = [1, 0.93, 0.82];

    /* 자리: 각 공간의 기준 좌표(정면이 +z) */
    var F = Pl.F = {
      hq: PM(143, 258, GY, PI / 2),
      aff: [245, 177, 109, 41].map(function (d) { return PM(d, 566, GY, -PI / 2); }),
      biz: PM(560, -150, GY, PI / 2),
      office: PM(K.hk - 420, 162, 0, 0.5),
      mall: PM(K.hk + 40, 150, GY, 0.12)
    };
    var FL = [0.3, 7.3, 14.3, 21.3], FH = 6.3, OY = 88, ZX = [-28, -14, 0, 14, 28];
    // 무작위 빌딩이 들어서면 안 되는 구역
    function zone(m, hx, zc, hz) { Pl.zones.push({ m: m, hx: hx, zc: zc, hz: hz }); }
    zone(PM(143, 424, 0, 0), 214, 0, 235); zone(F.biz, 92, -50, 110); zone(F.office, 60, -90, 115); zone(F.mall, 36, -63, 100);
    Pl.blocked = function (wx, wz, r) {
      for (var n = 0; n < Pl.zones.length; n++) {
        var z = Pl.zones[n], m = z.m, dx = wx - m[12], dz = wz - m[14], lx = dx * m[0] + dz * m[2], lz = dx * m[8] + dz * m[10];
        if (Math.abs(lx) < z.hx + r && Math.abs(lz - z.zc) < z.hz + r) return true;
      }
      return false;
    };

    /* ───────── 작은 부품들 (모두 현재 기준 좌표계, 바닥 y = 0) ───────── */
    function plight(x, y, z, r, col) { var p = b.pt(x, y, z); X.lights.push({ x: p[0], y: p[1], z: p[2], c: [0, 0, 0], s: 0, blink: 0, ph: 0, pl: r, pc: col }); }
    function sign(x, y, z, w, h, cell, col, em, o) { o = o || {}; b.add('box', x, y, z, w, h, o.t || 0.3, col, { kind: 8, em: em, p1: o.box ? 1 : 0, p2: cell + 1, ry: o.ry || 0 }); }
    function screen(x, y, z, w, h, ry, mode, col, seed, em) {
      b.push(trs(x, y, z, ry || 0, 0, 0, 1, 1, 1));
      b.add('box', 0, 0, 0, w + 0.24, h + 0.24, 0.14, C.dark); b.add('box', 0, 0, 0.08, w, h, 0.02, col, { kind: 11, p1: mode, seed: seed, em: em || 1.25 });
      b.pop();
    }
    function screenStand(x, z, ry, w, h, mode, col, seed) { b.add('box', x, 0.5, z - 0.05, 0.12, 1.0, 0.12, C.dark); b.add('box', x, 0.03, z, w * 0.5, 0.06, 0.7, C.dark, { ry: ry || 0 }); screen(x, 1.0 + h / 2, z, w, h, ry, mode, col, seed); }
    function chair(x, z, ry, col) {
      b.push(trs(x, 0, z, ry || 0, 0, 0, 1, 1, 1));
      b.add('box', 0, 0.47, 0, 0.48, 0.07, 0.48, col); b.add('box', 0, 0.84, 0.23, 0.46, 0.6, 0.06, col);
      b.add('cyl', 0, 0.24, 0, 0.07, 0.44, 0.07, M.metal); b.add('cyl', 0, 0.03, 0, 0.56, 0.05, 0.56, C.dark);
      b.pop();
    }
    function desk(x, z, ry, w, mode, col, seed) { // 모니터가 놓인 책상과 의자 (앉는 쪽이 +z)
      var n = w > 2.4 ? 2 : 1, k, mx;
      b.push(trs(x, 0, z, ry || 0, 0, 0, 1, 1, 1));
      b.add('box', 0, 0.74, 0, w, 0.05, 0.8, M.white, { kind: 9 });
      b.add('box', -w / 2 + 0.06, 0.36, 0, 0.05, 0.72, 0.7, M.char); b.add('box', w / 2 - 0.06, 0.36, 0, 0.05, 0.72, 0.7, M.char);
      for (k = 0; k < n; k++) {
        mx = n > 1 ? (k - 0.5) * w * 0.5 : 0;
        b.add('box', mx, 0.87, -0.26, 0.06, 0.22, 0.06, C.dark); b.add('box', mx, 1.14, -0.24, 0.68, 0.42, 0.04, C.dark);
        b.add('box', mx, 1.14, -0.215, 0.62, 0.36, 0.012, col, { kind: 11, p1: (mode + k) % 2, seed: seed + k * 1.7, em: 1.1 });
        b.add('box', mx, 0.775, 0.14, 0.44, 0.02, 0.15, C.dark);
        var cr = (R() - 0.5) * 0.5; chair(mx, 0.78, cr, M.char);
        if (RP() < 0.78) man(mx, 0.71, PI + cr, 1, { pose: 1, la: ARM.type, ra: RP() < 0.3 ? ARM.lap : ARM.type, lean: 0.1 });
      }
      b.pop();
    }
    function plant(x, z, h) {
      b.add('cyl', x, 0.28, z, 0.62, 0.56, 0.62, M.white, { kind: 9 });
      b.add('sph', x, 0.6 + h * 0.52, z, h * 0.5, h * 0.9, h * 0.5, lin('#2f4d2c'), { kind: 6, em: 0.02 }); b.add('sph', x + 0.18, 0.56 + h * 0.34, z + 0.14, h * 0.6, h * 0.46, h * 0.56, lin('#3a5c34'), { kind: 6, em: 0.02 }); b.add('sph', x - 0.2, 0.56 + h * 0.6, z - 0.1, h * 0.36, h * 0.5, h * 0.4, lin('#294528'), { kind: 6, em: 0.02 });
    }
    function sofa(x, z, ry, w, col) {
      b.push(trs(x, 0, z, ry || 0, 0, 0, 1, 1, 1));
      b.add('box', 0, 0.24, 0, w, 0.44, 0.9, col); b.add('box', 0, 0.66, -0.36, w, 0.5, 0.2, col);
      b.add('box', -w / 2 + 0.1, 0.5, 0, 0.2, 0.36, 0.9, col); b.add('box', w / 2 - 0.1, 0.5, 0, 0.2, 0.36, 0.9, col);
      b.pop();
    }
    function shelf(x, z, ry, w, h, d, seed) { // 상품이 진열된 매대
      b.push(trs(x, 0, z, ry || 0, 0, 0, 1, 1, 1));
      b.add('box', 0, 0.07, 0, w + 0.08, 0.14, d + 0.08, M.char); b.add('box', 0, 0.14 + h / 2, 0, w, h, d, M.white, { kind: 7, p1: 1, seed: seed });
      b.add('box', 0, 0.18 + h, 0, w + 0.1, 0.07, d + 0.1, M.white, { kind: 9 });
      b.add('box', -w / 2 - 0.03, 0.14 + h / 2, 0, 0.06, h, d + 0.06, M.white, { kind: 9 }); b.add('box', w / 2 + 0.03, 0.14 + h / 2, 0, 0.06, h, d + 0.06, M.white, { kind: 9 });
      b.pop();
    }
    function pallet(x, z, ry, n, seed) { // 팔레트 위에 쌓인 상자
      b.push(trs(x, 0, z, ry || 0, 0, 0, 1, 1, 1));
      b.add('box', 0, 0.07, 0, 1.24, 0.14, 1.04, M.wood);
      b.add('box', 0, 0.14 + n * 0.3, 0, 1.44, n * 0.6, 1.2, M.card, { kind: 7, seed: seed });
      b.pop();
    }
    function tripod(h) { b.add('box', 0, h / 2, 0, 0.05, h, 0.05, C.dark); b.rod(0, h * 0.42, 0, 0.5, 0, 0.3, 0.04, C.dark); b.rod(0, h * 0.42, 0, -0.5, 0, 0.3, 0.04, C.dark); b.rod(0, h * 0.42, 0, 0, 0, -0.58, 0.04, C.dark); }
    function softbox(x, z, ry) { // 촬영 조명(빛나는 면이 +z)
      b.push(trs(x, 0, z, ry, 0, 0, 1, 1, 1)); tripod(2.2);
      b.add('box', 0, 2.6, -0.08, 1.16, 1.46, 0.4, C.dark); b.add('box', 0, 2.6, 0.13, 1.04, 1.34, 0.03, [1, 0.97, 0.92], { kind: 3, em: 3.2 });
      b.pop();
    }
    function ringLight(x, z, ry) {
      b.push(trs(x, 0, z, ry, 0, 0, 1, 1, 1)); tripod(1.6);
      b.add('cyl', 0, 1.85, 0, 0.62, 0.05, 0.62, [1, 0.96, 0.9], { kind: 3, em: 3.4, rx: PI / 2 }); b.add('cyl', 0, 1.85, 0, 0.44, 0.07, 0.44, C.dark, { rx: PI / 2 });
      b.pop();
    }
    function camRig(x, z, ry) { b.push(trs(x, 0, z, ry, 0, 0, 1, 1, 1)); tripod(1.5); b.add('box', 0, 1.62, 0, 0.26, 0.24, 0.42, C.dark); b.add('cyl', 0, 1.62, 0.3, 0.17, 0.22, 0.17, C.dark, { rx: PI / 2 }); b.pop(); }
    function lamp(x, z, h, col, r) {
      b.add('cyl', x, h / 2, z, 0.2, h, 0.2, C.steel); b.add('cyl', x, h + 0.08, z, 0.95, 0.16, 0.95, C.dark); b.add('cyl', x, h - 0.03, z, 0.62, 0.06, 0.62, col, { kind: 3, em: 5 });
      glow(b, x, h - 0.3, z, sc3(col, 7), 1.5, { pl: r || 44, pc: sc3(col, 1.7) });
    }
    function tree(x, z, h) {
      var r = h * (0.3 + R() * 0.1), c = sc3(M.leaf, 0.8 + R() * 0.5);
      b.add('cyl', x, h * 0.24, z, 0.36, h * 0.48, 0.36, M.trunk);
      b.add('sph', x, h * 0.68, z, r * 2, h * 0.62, r * 2, c, { kind: 6 }); b.add('sph', x + r * 0.5, h * 0.56, z - r * 0.3, r * 1.4, h * 0.4, r * 1.5, c, { kind: 6 });
      b.add('cyl', x, 0.2, z, 2.2, 0.4, 2.2, M.conc);
    }
    function car(x, z, ry, col, on) {
      b.push(trs(x, 0, z, ry || 0, 0, 0, 1, 1, 1));
      b.add('box', 0, 0.62, 0, 1.86, 0.62, 4.5, col, { kind: 9 }); b.add('box', 0, 1.2, 0.2, 1.66, 0.56, 2.3, lin('#0b0e12'), { kind: 9 });
      [-1.42, 1.42].forEach(function (wz) { [-0.9, 0.9].forEach(function (wx) { b.add('cyl', wx, 0.33, wz, 0.66, 0.24, 0.66, C.tire, { rz: PI / 2 }); }); });
      if (on) { glow(b, -0.65, 0.68, -2.3, sc3(LC.warm, 5), 0.7); glow(b, 0.65, 0.68, -2.3, sc3(LC.warm, 5), 0.7, { pl: 16, pc: sc3(LC.warm, 1.2) }); }
      glow(b, -0.7, 0.74, 2.28, sc3(LC.red, 2), 0.45); glow(b, 0.7, 0.74, 2.28, sc3(LC.red, 2), 0.45);
      shadow(b, 0, 0, 1.25, 2.7, 0.62);
      b.pop();
    }
    function bld(x, z, w, d, h, seed, col, o) { o = o || {}; b.add('box', x, h / 2 + (o.y || 0), z, w, h, d, col, { kind: 1, seed: seed, p1: o.cw || 2.9, p2: o.ch || 3.6, em: o.em || 0 }); }
    var CARS = [lin('#b9bcc0'), lin('#15181c'), lin('#7a1b1b'), lin('#d7d3c8'), lin('#22344d'), lin('#c79a1e')];

    /* ───────── 사람: 원기둥·구로 짠 인물 (정면이 +z, 발바닥 y = 0) ───────── */
    var RP = G.rng(4107), mT = new Float32Array(16), mP = new Float32Array(16), O12 = { kind: 12, em: 0.05 }, OSH = { kind: 12, em: 0.02 }, OBX = { kind: 7, seed: 1.3 }, OTB = { kind: 9, rx: -0.5 };
    var SKIN = [lin('#edc5a8'), lin('#e2b594'), lin('#d9a886'), lin('#f0cdb4')];
    var HAIR = [lin('#17130f'), lin('#241b14'), lin('#31241b'), lin('#0f0e0d'), lin('#3d2c1f')];
    var TOPS = [lin('#e9e7e1'), lin('#243247'), lin('#30343a'), lin('#8d2f2b'), lin('#b9a88c'), lin('#4d6a86'), lin('#cfd3d6'), lin('#5c6b4a'), lin('#c98b9b'), lin('#1c1f24'), lin('#d9b55a'), lin('#7b5a8c'), lin('#e3ddd0'), lin('#2f5d57')];
    var SUIT = [lin('#1f2a3c'), lin('#2b2f36'), lin('#e7e9ec'), lin('#b9c9dd'), lin('#3a4352'), lin('#e9e4d8'), lin('#4a5a70')];
    var BOTS = [lin('#1c2029'), lin('#2a2f38'), lin('#3b4250'), lin('#6e6656'), lin('#14161a'), lin('#28364d')];
    var BAGS = [lin('#e8e2d4'), lin('#c2352b'), lin('#1b1b1d'), lin('#e39a1c'), lin('#f0b7c4'), lin('#2a6f8f')];
    var SHOE = lin('#18181a'), DEV = lin('#0c0d10');
    var ARM = { // [어깨 앞뒤, 팔꿈치 굽힘, 옆으로 벌림, 안쪽으로 모음]
      hang: [0.04, 0.16, 0.07, 0], type: [0.5, 1.02, 0.04, 0.1], lap: [0.28, 1.15, 0.06, 0.25], hold: [0.3, 1.45, 0.04, 0.32], point: [1.25, 0.25, 0.2, 0],
      cross: [0.22, 1.7, 0.03, 0.95], hip: [-0.2, 1.3, 0.5, 0.75], carry: [0.42, 1.1, 0.02, 0.1], talk: [0.3, 1.25, 0.12, 0.1], push: [0.7, 0.75, 0.03, 0.05], cam: [0.95, 0.85, 0.1, 0.3]
    };
    function pick(a) { return a[Math.floor(RP() * a.length * 0.999)]; }
    function seg(bd, x0, y0, z0, x1, y1, z1, t, w, col) { // 두 관절을 잇는 팔·다리
      var dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, len = Math.hypot(dx, dy, dz) || 1e-3, ux = dx / len, uy = dy / len, uz = dz / len;
      var ax = 1 - ux * ux, ay = -ux * uy, az = -ux * uz, al = Math.hypot(ax, ay, az);
      if (al < 0.08) { ax = 0; ay = -uy * uz; az = 1 - uz * uz; al = Math.hypot(ax, ay, az) || 1; }
      ax /= al; ay /= al; az /= al;
      var cx = ay * uz - az * uy, cy = az * ux - ax * uz, cz = ax * uy - ay * ux;
      mT[0] = ax * t; mT[1] = ay * t; mT[2] = az * t; mT[3] = 0; mT[4] = dx; mT[5] = dy; mT[6] = dz; mT[7] = 0; mT[8] = cx * w; mT[9] = cy * w; mT[10] = cz * w; mT[11] = 0;
      mT[12] = (x0 + x1) / 2; mT[13] = (y0 + y1) / 2; mT[14] = (z0 + z1) / 2; mT[15] = 1;
      G.mul(bd.top(), mT, bd.tmp); bd.set.cyl.push(bd.tmp, col, 0.05, 12, 0, 0, 0);
    }
    /* o: { h 키, pose 0 서기·1 앉기·2 걷기, ph 걸음 위상, top·bot·skin·hair 색, long 긴 머리, skirt, coat, short 반소매, la·ra 팔 자세, lean 상체 숙임, hy 고개 방향, hold 소품 } */
    function person(bd, x, y, z, ry, o, dyn) {
      var s = (o.h || 1.7) / 1.72, pose = o.pose || 0, hipY = 0.92, ta, tb, ka, kb, i, sg, a, k, fx, ky, kz, ay, az, A, wx = 0, wy = 0, wz = 0;
      var top = o.top, bot = o.bot, skin = o.skin, leg = o.skirt ? skin : bot;
      if (pose === 1) { hipY = 0.56; ta = tb = 1.46; ka = kb = 1.46; }
      else if (pose === 2) {
        ta = 0.46 * Math.sin(o.ph); tb = -ta; ka = 0.1 + 0.75 * Math.max(0, Math.cos(o.ph)); kb = 0.1 + 0.75 * Math.max(0, -Math.cos(o.ph));
        hipY = 0.06 + Math.max(0.44 * Math.cos(ta) + 0.42 * Math.cos(ta - ka), 0.44 * Math.cos(tb) + 0.42 * Math.cos(tb - kb)); // 낮은 쪽 발이 바닥에 닿게
      } else { ta = 0.02; tb = -0.02; ka = kb = 0.03; }
      G.trs(x, y, z, ry, 0, 0, s, s, s, mP); bd.push(mP);
      if (!o.ns) { if (dyn) { A = bd.pt(0, 0, 0); X.dshadow(A[0], A[1], A[2], 0.2 * s, pose === 1 ? 0.26 : 0.4); } else X.pshadow(bd, 0.2 * s, pose === 1 ? 0.26 : 0.4); }
      if (o.lod) { // 멀리 있는 사람은 간단히
        seg(bd, -0.09, hipY, 0, -0.1, hipY - 0.86 * Math.cos(ta), 0.86 * Math.sin(ta), 0.15, 0.16, bot); seg(bd, 0.09, hipY, 0, 0.1, hipY - 0.86 * Math.cos(tb), 0.86 * Math.sin(tb), 0.15, 0.16, bot);
        bd.add('cyl', 0, hipY + 0.27, 0, 0.38, 0.62, 0.23, top, O12); bd.add('sph', 0, hipY + 0.715, 0.018, 0.185, 0.235, 0.21, skin, O12); bd.add('sph', 0, hipY + 0.745, -0.012, 0.2, 0.2, 0.225, o.hair, O12);
        bd.pop(); return;
      }
      for (i = 0; i < 2; i++) {
        sg = i ? 1 : -1; a = i ? tb : ta; k = i ? kb : ka; fx = sg * 0.105;
        ky = hipY - 0.44 * Math.cos(a); kz = 0.44 * Math.sin(a); ay = ky - 0.42 * Math.cos(a - k); az = kz + 0.42 * Math.sin(a - k);
        seg(bd, sg * 0.09, hipY, 0, fx, ky, kz, 0.155, 0.165, pose === 1 ? bot : leg);
        seg(bd, fx, ky + 0.03, kz, fx, ay, az, 0.115, 0.125, leg);
        bd.add('box', fx, ay - 0.02, az + 0.06, 0.1, 0.085, 0.26, SHOE, OSH);
      }
      if (o.skirt && pose !== 1) bd.add('cone', 0, hipY + 0.19, 0, 0.5, 1.18, 0.42, bot, O12);
      if (o.coat && pose !== 1) bd.add('cyl', 0, hipY - 0.13, 0, 0.4, 0.5, 0.27, top, O12);
      G.trs(0, hipY, 0, 0, o.lean || 0, 0, 1, 1, 1, mP); bd.push(mP);
      bd.add('sph', 0, 0, 0, 0.35, 0.26, 0.25, o.coat ? top : bot, O12);
      bd.add('cyl', 0, 0.27, 0, 0.335, 0.5, 0.205, top, O12);
      bd.add('sph', 0, 0.5, 0, 0.42, 0.19, 0.235, top, O12);
      bd.add('cyl', 0, 0.6, 0.005, 0.09, 0.12, 0.095, skin, O12);
      var hy = o.hy || 0, hx = -0.03 * Math.sin(hy), hz = -0.03 * Math.cos(hy);
      bd.add('sph', 0, 0.715, 0.018, 0.185, 0.235, 0.21, skin, O12);
      bd.add('sph', hx, 0.745, 0.018 + hz, 0.2, 0.2, 0.225, o.hair, O12);
      if (o.long) bd.add('sph', hx * 2.4, 0.6, 0.018 + hz * 2.6, 0.21, 0.34, 0.13, o.hair, O12);
      for (i = 0; i < 2; i++) {
        sg = i ? 1 : -1; A = (i ? o.ra : o.la) || ARM.hang;
        var cs = Math.cos(A[2]), ci = Math.cos(A[3] || 0), sx0 = sg * 0.2, ex = sx0 + sg * Math.sin(A[2]) * 0.28, ey = 0.49 - Math.cos(A[0]) * cs * 0.28, ez = Math.sin(A[0]) * cs * 0.28;
        wx = ex - sg * Math.sin(A[3] || 0) * 0.25; wy = ey - Math.cos(A[0] + A[1]) * ci * 0.25; wz = ez + Math.sin(A[0] + A[1]) * ci * 0.25;
        seg(bd, sx0, 0.49, 0, ex, ey, ez, 0.095, 0.1, top);
        seg(bd, ex, ey, ez, wx, wy, wz, 0.08, 0.085, o.short ? skin : top);
        bd.add('sph', wx + (wx - ex) * 0.2, wy + (wy - ey) * 0.2, wz + (wz - ez) * 0.2, 0.08, 0.1, 0.08, skin, O12);
      }
      if (o.hold === 'tab') bd.add('box', wx - 0.07, wy + 0.05, wz + 0.1, 0.21, 0.014, 0.28, DEV, OTB);
      else if (o.hold === 'phone') bd.add('box', wx - 0.01, wy + 0.1, wz + 0.05, 0.07, 0.14, 0.012, DEV, OTB);
      else if (o.hold === 'box') bd.add('box', 0, 0.2, 0.36, 0.44, 0.3, 0.32, M.card, OBX);
      else if (o.hold === 'bag') bd.add('box', wx + 0.02, wy - 0.24, wz, 0.1, 0.3, 0.27, o.bagc || BAGS[0], O12);
      bd.pop(); bd.pop();
    }
    /* 옷차림: 0 일상복 · 1 사무직 · 2 의료진(가운) · 3 매장 직원 · 4 접수·간호 */
    function look(k, ex) {
      var f = RP() < 0.5, q, o = { skin: pick(SKIN), hair: pick(HAIR), h: f ? 1.57 + RP() * 0.1 : 1.69 + RP() * 0.12, long: f && RP() < 0.75, skirt: f && RP() < 0.3, top: pick(TOPS), bot: pick(BOTS), short: RP() < 0.2, hy: (RP() - 0.5) * 0.7 };
      if (k === 1) { o.top = pick(SUIT); o.short = false; }
      else if (k === 2) { o.top = lin('#eef0ef'); o.coat = 1; o.bot = pick([lin('#1d4f4a'), BOTS[1], BOTS[5]]); o.skirt = false; o.short = false; }
      else if (k === 3) { o.top = lin('#c4551f'); o.bot = BOTS[0]; o.skirt = false; }
      else if (k === 4) { o.top = lin('#2c8d83'); o.bot = lin('#e6e8e6'); o.skirt = false; o.short = true; }
      if (ex) for (q in ex) o[q] = ex[q];
      return o;
    }
    function man(x, z, ry, k, ex, y) { person(b, x, y || 0, z, ry, look(k, ex)); }
    function sit(x, z, ry, k, ex, y) { ex = ex || {}; ex.pose = 1; if (!ex.la) ex.la = ARM.lap; if (!ex.ra) ex.ra = ARM.lap; person(b, x, y || 0, z, ry, look(k, ex)); }

    /* 걸어 다니는 사람: 꼭짓점을 잇는 길을 따라 돎 (wrap: 한쪽 끝에서 사라져 반대쪽에서 다시 나옴) */
    var WK = { hq: [], biz: [], office: [], mall: [] };
    function walker(list, pts, sp, off, k, ex, wrap) {
      var o = look(k, ex), n = pts.length, L = [], tot = 0, i, a, c;
      if (!o.ride) { o.pose = 2; o.la = [0, 0.3, 0.06, 0]; if (o.hold) o.ra = o.hold === 'bag' ? [0.02, 0.1, 0.1, 0] : ARM.hold; else o.ra = [0, 0.3, 0.06, 0]; o.swing = !o.hold; }
      for (i = 0; i < (wrap ? n - 1 : n); i++) { a = pts[i]; c = pts[(i + 1) % n]; L.push(Math.hypot(c[0] - a[0], c[2] - a[2])); tot += L[i]; }
      list.push({ p: pts, L: L, tot: tot, sp: sp, off: off * tot, o: o, wrap: wrap });
    }
    function runWalkers(bd, list, t, eye, far, skip) {
      var j, w, d, i, n, a, c, f, hd, hp, dd, wp, o;
      for (j = 0; j < list.length; j++) {
        if (skip && (j & 1)) continue;
        w = list[j]; o = w.o; n = w.p.length; d = (w.off + t * w.sp) % w.tot;
        for (i = 0; i < w.L.length - 1 && d > w.L[i]; i++) d -= w.L[i];
        a = w.p[i]; c = w.p[(i + 1) % n]; f = d / w.L[i]; hd = Math.atan2(c[0] - a[0], c[2] - a[2]);
        if (!w.wrap && d < 0.9) { hp = w.p[(i + n - 1) % n]; hp = Math.atan2(a[0] - hp[0], a[2] - hp[2]); dd = hd - hp; dd -= Math.round(dd / (2 * PI)) * 2 * PI; hd = hp + dd * (d / 0.9); }
        if (!o.ride) { o.ph = (w.off + t * w.sp) * 4.1 * 1.72 / o.h; o.la[0] = -0.42 * Math.sin(o.ph); if (o.swing) o.ra[0] = 0.42 * Math.sin(o.ph); }
        wp = bd.pt(a[0] + (c[0] - a[0]) * f, 0, a[2] + (c[2] - a[2]) * f);
        o.lod = Math.abs(wp[0] - eye[0]) + Math.abs(wp[2] - eye[2]) > far ? 1 : 0;
        person(bd, a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f, a[2] + (c[2] - a[2]) * f, o.ride ? o.ride * 0 + (c[2] < a[2] ? PI : 0) : hd, o, 1);
      }
    }
    function loop(list, x0, z0, x1, z1, y, n, sp, k, ex) { // 직사각형 동선을 도는 사람 n명
      for (var q = 0; q < n; q++) walker(list, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], sp * (0.85 + RP() * 0.3), (q + RP() * 0.6) / n, k, ex);
    }

    function buildPeople() {
      var x, z, n, s, q, Y;
      /* ① 본사 로비 */
      b.push(F.hq);
      man(-2.1, -1.15, 0.1, 1, { la: ARM.type, ra: ARM.type, long: true, top: SUIT[0] }); man(2.2, -1.15, -0.15, 1, { ra: ARM.hold, hold: 'phone', top: SUIT[0] });
      man(0.9, 1.9, PI - 0.2, 1, { ra: ARM.talk }); man(-3.4, 2.0, PI + 0.3, 0, { la: ARM.hold, ra: ARM.hold });
      sit(-12.75, 4.9, PI / 2, 1, { ra: ARM.hold, hold: 'tab' }); sit(-9.85, 3.9, -PI / 2, 1); sit(-9.85, 5.1, -PI / 2, 0, { ra: ARM.hold, hold: 'phone' });
      sit(10.1, 3.35, 0, 1); sit(12.2, 3.35, 0.2, 0, { ra: ARM.hold, hold: 'phone' });
      man(14.6, 6.1, 0.9, 1, { ra: ARM.talk }); man(15.7, 6.7, -2.3, 1, { la: ARM.cross, ra: ARM.cross });
      man(-16.6, 7.7, 0.3, 1, { top: SUIT[1], bot: BOTS[4], la: ARM.hip, ra: ARM.hang });
      loop(WK.hq, -7.5, 2.4, 7.5, 6.2, 0, 2, 1.2, 1);
      walker(WK.hq, [[-2.2, 0, 10.6], [-2.2, 0, 40], [2.4, 0, 40], [2.4, 0, 10.6]], 1.25, 0.1, 1); walker(WK.hq, [[-2.2, 0, 10.6], [-2.2, 0, 40], [2.4, 0, 40], [2.4, 0, 10.6]], 1.15, 0.62, 0, { hold: 'phone' });
      walker(WK.hq, [[-30, 0, 20], [30, 0, 20], [30, 0, 23], [-30, 0, 23]], 1.3, 0.3, 0); walker(WK.hq, [[-30, 0, 20], [30, 0, 20], [30, 0, 23], [-30, 0, 23]], 1.2, 0.8, 1);
      b.pop();

      /* ③ 비즈니스 센터 */
      b.push(F.biz);
      // 1층 매장
      b.push(trs(0, FL[0], 0, 0, 0, 0, 1, 1, 1));
      man(9.9, 2.25, 0.1, 3, { la: ARM.type, ra: ARM.type }); man(8.2, 4.6, PI + 0.2, 0, { ra: ARM.hold, hold: 'phone' });
      man(-6.3, 1.5, 0.7, 1, { ra: ARM.hold, hold: 'tab', la: ARM.hold }); man(-5.0, 2.0, -2.2, 0, { ra: ARM.talk, la: ARM.hip });
      man(-11.6, 6.15, PI, 3, { la: ARM.push, ra: ARM.push, lean: 0.12 });
      man(-12.2, -5.35, PI, 0, { ra: ARM.point }); man(-10.9, -5.2, PI - 0.3, 0, { la: ARM.cross, ra: ARM.cross });
      man(5.2, -5.3, PI + 0.15, 0, { ra: ARM.hold, hold: 'phone' }); man(4.4, -1.1, PI, 1, { ra: ARM.point, la: ARM.hold });
      man(13.6, -5.25, PI, 3, { la: ARM.carry, ra: ARM.carry, hold: 'box' }); man(-13.3, 3.4, -PI / 2, 0, { ra: ARM.talk });
      man(15.4, 3.2, -0.6, 3, { ra: ARM.hold, hold: 'tab', la: ARM.hold }); man(16.4, 4.0, -2.4, 1, { la: ARM.cross, ra: ARM.cross });
      b.pop();
      loop(WK.biz, -18.8, -4.5, 0, 0.3, FL[0], 2, 1.05, 0, { hold: 'bag', bagc: BAGS[3] });
      // 2층 온라인 운영실
      b.push(trs(0, FL[1], 0, 0, 0, 0, 1, 1, 1));
      man(6.3, -4.6, PI + 0.2, 1, { ra: ARM.point }); man(8.5, -4.4, PI - 0.35, 1, { la: ARM.cross, ra: ARM.cross }); man(4.6, -4.0, 2.3, 1, { ra: ARM.hold, hold: 'tab', la: ARM.hold });
      man(8.7, 2.9, PI, 0, { la: ARM.carry, ra: ARM.carry, lean: 0.15 }); man(10.9, -0.05, 0, 0, { la: ARM.type, ra: ARM.type, lean: 0.18 });
      man(14.2, 3.6, PI / 2, 0, { ra: ARM.hold, hold: 'tab', la: ARM.hold });
      man(-8.4, -2.0, 0.5, 1, { ra: ARM.talk }); man(-7.2, -1.7, -2.0, 1, { la: ARM.hip });
      b.pop();
      loop(WK.biz, -18.4, -4.6, -0.6, -3.3, FL[1], 2, 1.1, 1, { hold: 'tab' });
      // 3층 라이브 스튜디오 (진행자는 움직이는 사람으로 따로 그림)
      b.push(trs(0, FL[2], 0, 0, 0, 0, 1, 1, 1));
      man(-9.7, -2.5, 0.15, 0, { la: ARM.hold, ra: ARM.hold, long: true, top: lin('#f1ece4'), skirt: false });
      man(-10.2, 3.55, PI, 0, { la: ARM.cam, ra: ARM.cam, top: TOPS[9] }); man(-7.5, 3.3, PI + 0.5, 0, { ra: ARM.hold, hold: 'tab', la: ARM.hold });
      man(-15.4, 2.9, 2.5, 0, { la: ARM.hip }); man(-13.6, 3.6, PI - 0.2, 0, { ra: ARM.hold, hold: 'phone' });
      man(0.3, -3.3, PI, 1, { la: ARM.cross, ra: ARM.cross });
      sit(8.4, -4.45, 0.1, 0, { ra: ARM.hold, hold: 'phone' }); sit(10.6, -4.45, -0.15, 0);
      man(5.6, 1.2, 0.8, 0, { ra: ARM.talk }); man(6.7, 1.9, -2.2, 1, { ra: ARM.hold, hold: 'tab', la: ARM.hold });
      b.pop();
      loop(WK.biz, 3.6, -0.9, 17.4, 0.4, FL[2], 1, 1.1, 0);
      // 4층 클리닉
      b.push(trs(0, FL[3], 0, 0, 0, 0, 1, 1, 1));
      man(-13.7, -3.9, 0.1, 4, { la: ARM.type, ra: ARM.type, long: true }); man(-10.5, -3.9, -0.1, 4, { ra: ARM.hold, hold: 'tab', la: ARM.hold });
      man(-11.3, -1.2, PI, 0, { ra: ARM.talk }); man(-14.8, -1.15, PI + 0.2, 0, { la: ARM.type, ra: ARM.type, lean: 0.1 });
      [-18, -15.96, -14.94, -11.6, -9.56].forEach(function (cx, ci) { sit(cx, 3.52, PI, 0, ci % 2 ? { ra: ARM.hold, hold: 'phone' } : null); });
      man(-0.4, -2.3, PI, 2, { la: ARM.carry, ra: ARM.carry, lean: 0.3 }); man(1.9, -1.6, PI + 0.9, 4, { ra: ARM.hold, hold: 'tab', la: ARM.hold });
      b.push(trs(0.35, 0.87, -3.4, PI / 2, -PI / 2, 0, 1, 1, 1)); person(b, 0, 0, 0, 0, look(0, { ns: 1, top: lin('#cfe3df'), bot: lin('#cfe3df'), skirt: false, short: true, h: 1.62 })); b.pop(); // 시술 베드에 누운 고객
      man(2.2, -3.5, PI + 0.3, 2, { ra: ARM.point }); man(3.7, -3.3, PI - 0.4, 0, { la: ARM.cross, ra: ARM.cross });
      sit(9.1, 1.25, PI, 0); sit(11.0, 1.25, PI + 0.2, 0, { ra: ARM.hold, hold: 'phone' });
      man(12.6, -5.5, PI, 2, { ra: ARM.point }); man(15.0, 0.4, -1.2, 4, { ra: ARM.talk });
      b.pop();
      loop(WK.biz, -18.6, -0.5, -7.4, 1.0, FL[3], 1, 1.0, 4, { hold: 'tab' });
      b.pop();

      /* ④ 프로젝트 오피스 */
      function oz(n) { b.push(F.office); b.push(trs(ZX[n], OY, 0, 0, 0, 0, 1, 1, 1)); }
      oz(0); man(-2.2, -2.8, -2.58, 1, { ra: ARM.point }); man(-0.8, -2.5, -2.2, 1, { la: ARM.cross, ra: ARM.cross }); man(3.6, -3.1, PI + 0.3, 1, { ra: ARM.hold, hold: 'tab', la: ARM.hold }); b.pop(); b.pop();
      oz(1);
      sit(-1.5, -0.62, 0, 1, { la: ARM.type, ra: ARM.type, lean: 0.12 }); sit(0, -0.62, 0, 1, { la: ARM.lap, ra: ARM.type, lean: 0.06 }); sit(1.5, -0.62, 0.15, 1, { la: ARM.type, ra: ARM.type, lean: 0.1 });
      sit(-1.5, 1.82, PI, 1, { la: ARM.type, ra: ARM.type, lean: 0.12 }); sit(1.5, 1.82, PI - 0.1, 1, { la: ARM.type, ra: ARM.lap, lean: 0.05 });
      man(-3.3, -3.2, 0.9, 1, { la: ARM.point, ra: ARM.hold, hold: 'tab' });
      b.pop(); b.pop();
      oz(2); man(2.3, -1.0, -0.5, 3, { la: ARM.carry, ra: ARM.carry, hold: 'box' }); man(5.9, 0.5, -PI / 2, 1, { ra: ARM.hold, hold: 'tab', la: ARM.hold }); man(-1.5, -2.6, PI + 0.15, 1, { la: ARM.cross, ra: ARM.cross }); man(-4.1, 1.55, PI, 3, { ra: ARM.point }); b.pop(); b.pop();
      oz(3); man(-3.4, -0.4, 0.2, 0, { la: ARM.talk, ra: ARM.hold, long: true, top: lin('#f1ece4'), skirt: false }); man(-0.4, 3.15, PI, 0, { la: ARM.cam, ra: ARM.cam, top: TOPS[9] }); man(2.1, -0.7, -1.2, 0, { ra: ARM.hold, hold: 'phone' }); man(4.6, 1.2, -2.0, 1, { la: ARM.hip }); b.pop(); b.pop();
      oz(4); sit(-0.9, 2.45, PI, 1); sit(0.9, 2.45, PI + 0.15, 1, { ra: ARM.hold, hold: 'tab' }); sit(-3.75, 0.6, PI / 2, 1); man(2.3, -3.3, 0.3, 1, { la: ARM.point, ra: ARM.talk }); b.pop(); b.pop();
      for (q = 0; q < 3; q++) walker(WK.office, [[-37, OY, -6.4], [37, OY, -6.4], [37, OY, -5.7], [-37, OY, -5.7]], 1.1 + q * 0.12, q / 3 + 0.08, 1, q === 1 ? { hold: 'tab' } : null);

      /* ⑤ 브랜드 몰 */
      b.push(F.mall);
      for (z = -44; z > -110; z -= 30) { // 화단 벤치에 앉은 사람
        b.push(trs(0, 0.1, 0, 0, 0, 0, 1, 1, 1)); sit(-0.8, z + 4.7, 0, 0, { ra: ARM.hold, hold: 'phone' }); sit(0.7, z + 4.7, 0.15, 0); sit(0.5, z - 4.7, PI, 0); b.pop();
        man(-4.6, z + 13.2, PI, 0, { ra: ARM.point });
      }
      [[-14.1, -6], [-14.2, -31], [-13.9, -58], [-14.2, -83], [-14.0, -112]].forEach(function (pp, n2) { // 쇼윈도를 보는 사람
        man(pp[0], pp[1], -PI / 2, 0, n2 % 2 ? { hold: 'bag', bagc: pick(BAGS), ra: [0.02, 0.1, 0.1, 0] } : { la: ARM.cross, ra: ARM.cross }); man(-pp[0], pp[1] - 11, PI / 2, 0, { ra: ARM.hold, hold: 'phone' });
        if (n2 % 2 === 0) man(pp[0] + 0.3, pp[1] - 1.1, -PI / 2 + 0.4, 0, { ra: ARM.point });
      });
      [[-4.6, -48], [4.2, -64], [-4.4, -78], [4.4, -104]].forEach(function (pp) { man(pp[0], pp[1], 0.6, 0, { ra: ARM.talk, hold: 'bag', bagc: pick(BAGS) }); man(pp[0] + 0.9, pp[1] + 0.8, -2.3, 0, { la: ARM.hip }); man(pp[0] - 0.2, pp[1] + 1.4, 2.6, 0, { ra: ARM.hold, hold: 'phone' }); });
      for (s = -1; s <= 1; s += 2) for (n = 1; n <= 2; n++) for (z = -10 - n * 7; z > -130; z -= 31 + n * 4) { // 위층 난간에 기대 선 사람
        man(s * 10.5, z, -s * PI / 2, 0, { la: ARM.type, ra: ARM.type, lean: 0.2 }, n * 7); man(s * 10.6, z - 1.0, -s * PI / 2 + 0.3, 0, { ra: ARM.hold, hold: 'phone' }, n * 7);
      }
      [[-38, 1], [-92, 1], [-66, 2], [-124, 2]].forEach(function (br, n2) { man(-3 + n2 * 2, br[0] + 1.9, 0, 0, { la: ARM.type, ra: ARM.type, lean: 0.2 }, br[1] * 7); man(-1.9 + n2 * 2, br[0] + 1.85, 0.2, 0, { ra: ARM.talk }, br[1] * 7); });
      b.pop();
      [-13.3, -11.7, -9.6, -7.6, 7.6, 9.6, 11.7, 13.3].forEach(function (lx, li) { // 1층 통로
        for (q = 0; q < 3; q++) {
          var dn = (li + q) % 2, ex = RP() < 0.45 ? { hold: 'bag', bagc: pick(BAGS) } : (RP() < 0.25 ? { hold: 'phone' } : null), xx = lx + (RP() - 0.5) * 0.5;
          walker(WK.mall, dn ? [[xx, 0, 26], [xx, 0, -147]] : [[xx, 0, -147], [xx, 0, 26]], 1.05 + RP() * 0.4, (q + RP() * 0.7) / 3, 0, ex, 1);
        }
      });
      for (s = -1; s <= 1; s += 2) for (n = 1; n <= 2; n++) for (q = 0; q < 3; q++) { // 위층 복도
        var gx = s * (12.2 + q * 0.9), up = (q + n) % 2;
        walker(WK.mall, up ? [[gx, n * 7, 26], [gx, n * 7, -147]] : [[gx, n * 7, -147], [gx, n * 7, 26]], 1.0 + RP() * 0.4, (q + RP()) / 3, 0, RP() < 0.5 ? { hold: 'bag', bagc: pick(BAGS) } : null, 1);
      }
      for (q = 0; q < 3; q++) { // 에스컬레이터
        walker(WK.mall, [[-6.4, 1.04, -13], [-6.4, 7.79, -27]], 0.55, q / 3 + 0.1, 0, { ride: 1, ra: q === 1 ? ARM.hold : ARM.hang, hold: q === 1 ? 'phone' : (q ? 'bag' : null), bagc: BAGS[q] }, 1);
        walker(WK.mall, [[6.4, 7.79, -27], [6.4, 1.04, -13]], 0.55, q / 3 + 0.3, 0, { ride: 1, hold: q === 2 ? 'bag' : null, bagc: BAGS[q + 2] }, 1);
      }
    }

    /* ───────── ① 송도: CHANG 본사 ───────── */
    function buildHQ() {
      var x, H = 168;
      b.push(F.hq);
      bld(0, -9, 38, 32, H, 3.5, lin('#26323f'), { y: 12, cw: 2.1, ch: 3.7 });
      b.add('box', 0, 6, -15, 38, 12, 20, M.char);
      // 2층 높이 로비: 석재 바닥, 목재 벽, 안내 데스크
      b.add('box', 0, 0.08, 2.5, 38, 0.16, 15, M.stone, { kind: 9, p1: 1.5, em: 0.05 });
      b.add('box', 0, 5.75, -4.85, 38, 11.5, 0.3, lin('#6a543f'), { kind: 9, em: 0.16 });
      b.add('box', 0, 11.75, 3, 42, 0.5, 16, C.dark);
      for (x = -14; x <= 14.1; x += 7) b.add('box', x, 11.47, 3, 0.32, 0.05, 10, WARM, { kind: 3, em: 2.6 });
      sign(0, 7.6, -4.62, 13.6, 3.4, 0, WARM, 2.6);
      b.add('box', 0, 0.6, 0.2, 9, 1.1, 1.3, M.white, { kind: 9, em: 0.1 }); b.add('box', 0, 1.18, 0.2, 9.3, 0.07, 1.6, M.wood, { kind: 9 });
      b.add('box', 0, 0.34, 0.87, 8.6, 0.1, 0.04, WARM, { kind: 3, em: 1.8 });
      for (x = -17.1; x <= 17.2; x += 3.8) b.add('box', x, 5.75, 9, 0.14, 11.5, 0.22, C.dark);
      b.add('box', 0, 3.4, 9, 38, 0.14, 0.2, C.dark); b.add('box', 0, 11.4, 9, 38.4, 0.3, 0.3, C.dark);
      [-12.6, -4.2, 4.2, 12.6].forEach(function (cx) { b.add('cyl', cx, 5.75, 7.2, 1.0, 11.5, 1.0, M.white, { kind: 9, em: 0.05 }); });
      sofa(-13, 4.4, PI / 2, 3.4, M.sofa); sofa(-9.6, 4.4, -PI / 2, 3.4, M.sofa); b.add('box', -11.3, 0.3, 4.4, 1.1, 0.5, 1.6, M.char);
      sofa(11, 3.2, 0, 4.2, M.sofa); plant(15.6, 1.6, 2.3); plant(-16.4, -2.2, 2.6); plant(6.2, -3.2, 1.9);
      plight(-10, 10.4, 3, 38, sc3(WARM, 4.4)); plight(10, 10.4, 3, 38, sc3(WARM, 4.4));
      // 현관 캐노피
      b.add('box', 0, 4.4, 12.6, 14, 0.36, 7.4, C.dark);
      [-5.5, 5.5].forEach(function (cx) { b.add('cyl', cx, 2.2, 15.6, 0.36, 4.4, 0.36, M.metal); b.add('box', cx * 0.55, 4.2, 12.6, 0.24, 0.05, 6, WARM, { kind: 3, em: 2.4 }); });
      plight(0, 4, 13, 24, sc3(WARM, 2.2));
      // 옥상 간판과 항공 장애등
      sign(0, 12 + H - 8, 7.3, 26, 6.5, 0, [0.86, 0.93, 1], 2.5);
      b.add('box', 0, 12 + H + 0.5, -9, 38.6, 1, 32.6, LC.cool, { kind: 3, em: 2.4 });
      b.add('box', 0, 12 + H + 9, -9, 0.8, 16, 0.8, C.steel); glow(b, 0, 12 + H + 17.6, -9, sc3(LC.red, 6), 1.5, { blink: 1 });
      A.city.songdo = b.pt(0, 104, 9);
      b.pop();
    }

    /* ───────── ② 송도: 그룹 애비뉴 — 계열사 4곳 ───────── */
    function buildGroup() {
      var x, k, col;
      // 01 畅云智选(上海): 유리 타워와 저층 매장(온·오프라인 채널)
      b.push(F.aff[0]);
      b.add('box', 0, 5, 0, 46, 10, 36, lin('#30363d'), { kind: 10, p1: 6.6, seed: 1.3 }); b.add('box', 0, 10.4, 0, 47, 0.8, 37, M.white);
      bld(0, -2, 32, 28, 138, 8.1, lin('#1c3040'), { y: 10.8, cw: 3.0, ch: 3.8 });
      b.add('box', 0, 147.6, -2, 32.5, 2.6, 28.5, LC.cyan, { kind: 3, em: 4.5 }); glow(b, 0, 153, -2, sc3(LC.cyan, 4), 5);
      sign(0, 13.4, 18.3, 20, 5, 10, [0.5, 0.9, 1], 2.6);
      plight(0, 8, 23, 30, sc3(WARM, 1.8));
      A.tower.push(b.pt(0, 156, 12)); b.pop();
      // 02 KNB COMMERCIAL HK: 층층이 좁아지는 석조 금융 타워
      b.push(F.aff[1]); col = lin('#3c3a36');
      b.add('box', 0, 6, 0, 40, 12, 36, lin('#2b2a28')); b.add('box', 0, 5.4, 18.1, 30, 8.4, 0.3, [1, 0.8, 0.52], { kind: 3, em: 1.1 });
      for (x = -15; x <= 15.1; x += 6) b.add('box', x, 6, 18.7, 1.4, 12, 1.4, lin('#55524c'));
      b.add('box', 0, 12.4, 18.6, 34, 0.9, 2.2, lin('#55524c'));
      bld(0, 0, 34, 30, 110, 4.2, col, { y: 12, cw: 2.6, ch: 3.6 }); bld(0, 0, 26, 23, 36, 4.25, col, { y: 122, cw: 2.6, ch: 3.6 }); bld(0, 0, 17, 15, 14, 4.3, col, { y: 158 });
      b.add('box', 0, 158.6, 0, 26.5, 1.6, 23.5, LC.amber, { kind: 3, em: 3.5 });
      b.add('box', 0, 184, 0, 0.9, 24, 0.9, C.steel); glow(b, 0, 197, 0, sc3(LC.red, 6), 1.5, { blink: 1 });
      sign(0, 15.4, 19.9, 16, 4, 9, [1, 0.74, 0.32], 2.6);
      plight(0, 9, 23, 30, sc3(WARM, 2));
      A.tower.push(b.pt(0, 178, 12)); b.pop();
      // 03 호텔 리젠: 객실 불빛이 켜진 호텔과 차량 진입 캐노피
      b.push(F.aff[2]); col = lin('#5d4f40');
      b.add('box', 0, 5, 2, 58, 10, 34, lin('#463c33')); b.add('box', 0, 4.6, 19.1, 44, 7.4, 0.25, [1, 0.78, 0.5], { kind: 3, em: 1.35 });
      for (x = -22; x <= 22.1; x += 4.4) b.add('box', x, 4.6, 19.3, 0.2, 7.4, 0.2, C.dark);
      bld(0, -4, 52, 20, 66, 5, col, { y: 10, cw: 3.4, ch: 3.3, em: 0.05 }); b.add('box', 0, 77, -4, 53, 2, 21, lin('#3a322a'));
      b.add('box', -13, 80.4, 4.8, 0.3, 5, 0.3, C.steel); b.add('box', 13, 80.4, 4.8, 0.3, 5, 0.3, C.steel);
      sign(0, 83.4, 5.2, 36, 9, 7, [1, 0.7, 0.32], 2.8);
      b.add('box', 0, 7.2, 27, 26, 0.5, 14, C.dark); b.add('box', 0, 7.6, 34.1, 26.4, 1.3, 0.3, lin('#3a322a')); sign(0, 7.6, 34.3, 5, 1.25, 7, [1, 0.8, 0.5], 2.4, { t: 0.1 });
      [-11.5, 11.5].forEach(function (cx) { b.add('cyl', cx, 3.6, 33, 0.5, 7.2, 0.5, lin('#6b5d4c')); });
      for (x = -8; x <= 8.1; x += 8) b.add('box', x, 6.92, 27, 0.3, 0.05, 11, [1, 0.86, 0.62], { kind: 3, em: 2.4 });
      plight(0, 6.4, 27, 34, sc3([1, 0.84, 0.6], 2.8)); plight(0, 8, 21, 28, sc3([1, 0.84, 0.6], 1.6));
      b.add('box', 0, 0.05, 26, 4.4, 0.06, 15, lin('#5e1220'));
      car(-6.5, 29.5, PI / 2, CARS[5], 1); car(7.5, 30.5, PI / 2, CARS[1], 0);
      tree(-24, 26, 8); tree(24, 26, 8);
      A.tower.push(b.pt(0, 92, 8)); b.pop();
      // 04 (주)반테라: 보세 매장 — 쇼윈도가 늘어선 쇼핑몰과 라이브 방송 전광판
      b.push(F.aff[3]);
      for (k = 0; k < 3; k++) { b.add('box', 0, 4.6 + k * 9.6, 0, 58, 9.2, 40, lin('#3a3f46'), { kind: 10, p1: 7.25, seed: 2.1 + k }); b.add('box', 0, 9.4 + k * 9.6, 0, 59, 0.5, 41, M.white); }
      b.add('box', 0, 29.7, 0, 59, 1.5, 41, lin('#2a2d31'));
      b.add('box', -13, 17.4, 20.3, 23, 13.6, 0.5, C.dark); b.add('box', -13, 17.4, 20.6, 22, 12.6, 0.06, lin('#e0457a'), { kind: 11, p1: 2, seed: 3.3, em: 1.5 });
      sign(14, 35, 14, 28, 7, 8, [1, 0.32, 0.46], 2.8); b.add('box', 4, 32.4, 13.6, 0.3, 4, 0.3, C.steel); b.add('box', 24, 32.4, 13.6, 0.3, 4, 0.3, C.steel);
      sign(14, 22.6, 20.4, 18, 4.5, 13, [1, 0.96, 0.88], 2.2, { box: 1 });
      b.add('box', 0, 5.2, 23, 20, 0.4, 6, C.dark); plight(0, 4.8, 24, 30, sc3(WARM, 2.4)); plight(-14, 12, 27, 34, sc3([1, 0.5, 0.65], 1.6));
      A.tower.push(b.pt(0, 46, 12)); b.pop();
    }

    /* 광장: 포장·가로등·가로수·차량 */
    function buildPlaza() {
      var d, n = 0, cm;
      X.land(b, -70, 360, 286, 544, [0.15, 0.15, 0.145], GY);
      for (d = -40; d <= 330; d += 46) {
        if (Math.abs(d - 143) > 62) { b.push(PM(d, 302, GY, 0)); lamp(0, 0, 8.5, LC.warm, 46); tree(4, 22, 7 + R() * 2); b.pop(); }
        b.push(PM(d + 23, 420, GY, 0)); lamp(0, 0, 8.5, LC.warm, 46); b.pop();
        b.push(PM(d + 23, 512, GY, 0)); lamp(0, 0, 8.5, LC.warm, 46); tree(4, -16, 7 + R() * 2); b.pop();
        n++;
      }
      for (d = 0; d < 300; d += 62) { b.push(PM(d + 20, 450, GY, 0)); b.add('box', 0, 0.26, 0, 0.7, 0.5, 4.2, M.conc); b.add('box', 0, 0.54, 0, 0.8, 0.07, 4.4, M.wood); b.add('box', 0, 0.12, 5, 3.4, 0.24, 3.4, M.conc); tree(0, 5, 6.5); b.pop(); }
      [[66, 528, 0], [150, 532, 1], [214, 528, 0], [286, 532, 1], [-10, 528, 0]].forEach(function (c, k) {
        cm = PM(c[0], c[1], GY, c[2] ? PI : 0); b.push(cm); car(0, 0, 0, CARS[k % CARS.length], k % 2); b.pop();
      });
      void n;
    }

    /* ───────── ③ 비즈니스 센터: 한 지붕 아래 네 개의 사업 영역 ───────── */
    function floorBase(n, floorCol, wallCol, tile) {
      b.add('box', 0, 0.02, 0, 40, 0.04, 14.4, floorCol, { kind: 9, p1: tile, em: 0.04, seed: n });
      b.add('box', 0, FH / 2, -7.1, 40, FH, 0.3, wallCol, { kind: 9, em: 0.07 });
      b.add('box', 20.3, FH / 2, 0, 0.3, FH, 14.6, wallCol, { kind: 9, em: 0.05 });
    }
    function buildBiz() {
      var x, n, Y;
      b.push(F.biz);
      b.add('box', 0, 0.15, 0, 41, 0.3, 15.2, M.conc);
      for (n = 0; n < 4; n++) {
        Y = FL[n];
        b.add('box', 0, Y + FH + 0.35, 0, 41, 0.7, 14.8, M.white, { kind: 9, em: 0.12 });
        b.add('box', 0, Y + FH + 0.35, 7.5, 41.4, 0.95, 0.24, M.white, { kind: 9, em: 0.05 });
        b.add('box', -20.3, Y + FH / 2, 0, 0.4, FH, 14.8, M.white, { kind: 9, em: 0.06 });
        for (x = -15; x <= 15.1; x += 5) b.add('box', x, Y + FH / 2, 7.25, 0.1, FH, 0.16, C.dark);
        b.add('box', 0, Y + 1.05, 7.25, 40, 0.06, 0.08, M.metal);
        A.cont.push(b.pt(-17.6, Y + FH - 0.5, 7.4));
      }
      b.add('box', 24, 15.2, 0, 7, 30.4, 14.8, lin('#232830'), { kind: 9 });
      for (n = 0; n < 4; n++) { b.add('box', 24, FL[n] + 3.3, 7.42, 6.4, 1.9, 0.1, C.dark); sign(24, FL[n] + 3.3, 7.5, 6, 1.5, 1 + n, SVB[n], 2.6, { t: 0.1 }); }
      b.add('box', 3.5, 29.4, 0, 48.6, 1.6, 15.4, M.white, { kind: 9, em: 0.04 });
      sign(-8, 32.9, 6.6, 17.6, 4.4, 0, [0.9, 0.95, 1], 2.6); b.add('box', -14, 30.8, 6.3, 0.2, 1.4, 0.2, C.steel); b.add('box', -2, 30.8, 6.3, 0.2, 1.4, 0.2, C.steel);
      b.add('box', 13, 31.6, -2, 6, 2.8, 4, M.metal); b.add('box', 22, 31.2, 1, 3, 2, 3, M.metal);

      // 1층 — B2B 총판·대리점: 진열 매대와 납품 팔레트가 있는 매장
      b.push(trs(0, FL[0], 0, 0, 0, 0, 1, 1, 1));
      floorBase(0, lin('#b3aa9b'), lin('#e2ded5'), 1.2);
      sign(-9.5, 5.25, -6.9, 8.4, 2.1, 1, SVB[0], 2.4, { t: 0.1 });
      shelf(-9.5, -6.5, 0, 19, 3.4, 0.6, 1.1);
      shelf(-14.4, -2.4, 0, 6.2, 2.0, 1.0, 2.2); shelf(-6.6, -2.4, 0, 6.2, 2.0, 1.0, 3.4); shelf(4.2, -2.4, 0, 6.2, 2.0, 1.0, 4.6); shelf(12, -6.5, 0, 14, 3.4, 0.6, 5.3);
      b.add('box', -15.6, 0.5, 3.6, 3.0, 1.0, 1.6, M.white, { kind: 9, em: 0.05 }); b.add('box', -15.6, 1.34, 3.6, 2.6, 0.68, 1.2, M.white, { kind: 7, p1: 1, seed: 5.5 });
      b.add('box', -15.6, 2.3, 3.6, 2.2, 0.55, 0.06, SVB[0], { kind: 3, em: 1.5 });
      pallet(-9.4, 3.7, 0.2, 3, 0.4); pallet(-7.2, 4.4, -0.15, 2, 1.3); pallet(-4.6, 3.4, 0.05, 4, 2.7); pallet(-2.4, 4.6, 0.3, 1, 3.3);
      b.add('box', -11.6, 0.5, 4.9, 0.5, 0.06, 1.3, C.craneY); b.add('box', -11.6, 0.62, 5.5, 0.06, 1.2, 0.06, C.dark); // 핸드 팔레트 트럭
      b.add('box', 9.5, 0.55, 3.2, 4.4, 1.1, 1.1, M.white, { kind: 9 }); screen(8.6, 1.5, 3.2, 0.7, 0.5, 0.3, 0, SVB[0], 2.2, 1.1);
      plant(17.6, 4.8, 2.0);
      b.pop();

      // 2층 — 중국 온라인 TP: 공식몰 화면이 걸린 운영실
      b.push(trs(0, FL[1], 0, 0, 0, 0, 1, 1, 1));
      floorBase(1, M.carpet, M.navy, 0);
      screen(-9.5, 3.3, -6.84, 15.2, 4.5, 0, 0, SVB[1], 1.7, 1.3);
      sign(7.5, 5.2, -6.9, 8.4, 2.1, 2, SVB[1], 2.4, { t: 0.1 }); screen(7.5, 2.5, -6.84, 6.2, 2.5, 0, 1, SVB[1], 4.1, 1.2);
      for (x = -16.4; x <= -2; x += 3.7) { desk(x, 0.1, 0, 3.2, 0, SVB[1], x); desk(x, 3.5, 0, 3.2, 1, SVB[1], x + 7); }
      b.add('box', 9.5, 0.45, 1.4, 5.4, 0.9, 1.8, M.wood, { kind: 9 });
      b.add('box', 8.4, 1.2, 1.4, 1.3, 0.6, 1.1, M.card, { kind: 7, seed: 1.2 }); b.add('box', 10.4, 1.08, 1.5, 0.8, 0.36, 0.7, M.card, { kind: 7, seed: 2.2 });
      pallet(15.6, 2.4, 0.1, 3, 6.1); pallet(16, 4.8, -0.2, 2, 7.4);
      plant(1.8, -5.6, 2.2); plant(-18.6, 5.4, 1.8);
      b.pop();

      // 3층 — 마케팅·홍보: 라이브커머스 스튜디오
      b.push(trs(0, FL[2], 0, 0, 0, 0, 1, 1, 1));
      floorBase(2, lin('#9a7b58'), lin('#e6e1d8'), 1.0);
      b.add('box', -11, 2.7, -4.7, 10.4, 5.4, 0.3, M.pink, { kind: 9, em: 0.12 }); b.add('box', -11, 0.06, -1.9, 10.4, 0.06, 5.4, M.pink, { kind: 9, em: 0.06 });
      sign(-13.4, 4.5, -4.5, 4.4, 1.1, 11, [1, 0.2, 0.26], 2.8, { t: 0.08 });
      b.add('cyl', -16.8, 2.3, -4.2, 0.09, 3.8, 0.09, [1, 0.3, 0.72], { kind: 3, em: 3 }); b.add('cyl', -5.2, 2.3, -4.2, 0.09, 3.8, 0.09, [0.3, 0.85, 1], { kind: 3, em: 3 });
      b.add('box', -11, 0.5, -1.6, 3.2, 1.0, 1.1, M.white, { kind: 9, em: 0.06 });
      [[-12.1, 0.36, [0.9, 0.3, 0.4]], [-11.6, 0.5, [0.95, 0.8, 0.5]], [-11.1, 0.3, [0.4, 0.7, 0.9]], [-10.5, 0.44, [0.9, 0.9, 0.9]], [-10, 0.34, [0.5, 0.85, 0.6]]].forEach(function (p) { b.add('cyl', p[0], 1.0 + p[1] / 2, -1.6, 0.16, p[1], 0.16, p[2], { kind: 9 }); });
      softbox(-16.8, 1.2, 2.09); softbox(-5.4, 1.4, -2.13); ringLight(-12.6, 2.2, PI); camRig(-10.2, 2.8, PI);
      screen(-1.6, 2.7, -5.2, 2.5, 4.3, -0.3, 2, lin('#e0457a'), 1.3, 1.35); screen(1.7, 2.7, -5.6, 2.5, 4.3, -0.12, 2, lin('#5a78e8'), 6.6, 1.35);
      sign(9.5, 5.2, -6.9, 8.4, 2.1, 3, SVB[2], 2.4, { t: 0.1 });
      sofa(9.5, -4.6, 0, 5, M.sofa); b.add('box', 9.5, 0.26, -2.6, 2.2, 0.44, 1.0, M.wood, { kind: 9 }); plant(14.4, -5, 2.4);
      desk(12.5, 2.6, 0, 3.2, 0, SVB[2], 9.2);
      b.pop();

      // 4층 — 외국인 환자유치: 접수 데스크와 상담·시술실이 있는 클리닉
      b.push(trs(0, FL[3], 0, 0, 0, 0, 1, 1, 1));
      floorBase(3, lin('#d5d9d8'), lin('#ecefec'), 0.9);
      b.add('box', -12, 3.15, -6.9, 13, FH, 0.12, lin('#0f5f58'), { kind: 9, em: 0.1 });
      sign(-12, 4.5, -6.8, 9.6, 2.4, 12, [0.4, 1, 0.84], 2.6, { t: 0.1 });
      b.add('box', -12, 0.55, -2.6, 7.6, 1.1, 1.3, M.white, { kind: 9, em: 0.1 }); b.add('box', -12, 0.32, -1.93, 7.2, 0.1, 0.04, [0.3, 1, 0.84], { kind: 3, em: 1.8 });
      screen(-14, 1.45, -2.6, 0.7, 0.46, 0, 1, SVB[3], 2.4, 1.0);
      for (x = -18; x <= -13.9; x += 1.02) chair(x, 3.6, 0, M.teal);
      for (x = -11.6; x <= -8.5; x += 1.02) chair(x, 3.6, 0, M.teal);
      plant(-18.4, -5.6, 2.6); plant(-6.6, 2.4, 2.0);
      // 상담·시술실: 유리 칸막이, 시술 베드, 진료등, 피부 분석 화면
      b.add('box', -4.6, FH / 2, -2.6, 0.1, FH, 0.1, M.metal); b.add('box', -4.6, FH / 2, 1.2, 0.1, FH, 0.1, M.metal); b.add('box', -4.6, 2.4, -0.7, 0.08, 0.08, 3.8, M.metal); b.add('box', -4.6, FH - 0.1, -2.9, 0.1, 0.2, 8.4, M.metal);
      b.add('box', -0.6, 0.62, -3.4, 2.1, 0.22, 0.82, M.white, { kind: 9, em: 0.1 }); b.add('box', -0.6, 0.3, -3.4, 1.5, 0.5, 0.5, M.metal); b.add('box', -1.4, 0.8, -3.4, 0.46, 0.14, 0.6, [0.4, 0.85, 0.78], { kind: 9 });
      b.add('box', 0.9, 1.5, -4.6, 0.06, 3.0, 0.06, M.metal); b.rod(0.9, 3.0, -4.6, -0.3, 2.5, -3.6, 0.05, M.metal); b.add('cyl', -0.4, 2.42, -3.5, 0.7, 0.1, 0.7, [0.95, 1, 1], { kind: 3, em: 3 });
      b.add('cyl', 1.4, 0.3, -2.4, 0.42, 0.6, 0.42, M.char);
      screenStand(2.8, -5.4, -0.2, 2.6, 1.5, 1, SVB[3], 5.5);
      sign(11, 5.2, -6.9, 8.4, 2.1, 4, SVB[3], 2.4, { t: 0.1 });
      shelf(11, -6.5, 0, 9, 2.6, 0.5, 8.8); sofa(10, 1.4, PI, 4.6, lin('#cfd6d4')); plant(15.6, 3.6, 2.2);
      b.pop();

      // 주변: 이웃 상가와 뒤편 빌딩, 가로등·가로수·주차 차량
      b.add('box', -46, 6, -3, 34, 12, 22, lin('#33373d'), { kind: 10, p1: 6.8, seed: 4.4 }); bld(-46, -5, 30, 18, 30, 6.3, lin('#2f3640'), { y: 12 });
      b.add('box', 53, 5.5, -3, 40, 11, 22, lin('#3a3836'), { kind: 10, p1: 6.6, seed: 7.7 }); bld(53, -6, 28, 20, 74, 5.2, lin('#463f38'), { y: 11, cw: 3.3, ch: 3.3 });
      bld(-40, -104, 34, 28, 118, 2.9, lin('#22303f')); bld(10, -122, 38, 30, 164, 8.4, lin('#2a3038')); bld(58, -100, 30, 26, 104, 3.5, lin('#3b4046')); bld(-84, -92, 30, 26, 84, 6.9, lin('#303a44')); bld(100, -110, 32, 28, 136, 1.7, lin('#1c2733'));
      [-66, -42, 34, 58].forEach(function (lx) { lamp(lx, 17, 8, LC.warm, 42); });
      [-54, -31, 46, 70].forEach(function (tx) { tree(tx, 14.5, 6 + R() * 2); });
      car(-58, 21, PI / 2, CARS[0], 0); car(-44, 21.4, PI / 2, CARS[4], 0); car(40, 21, -PI / 2, CARS[2], 1); car(56, 21.3, PI / 2, CARS[3], 0);
      b.pop();
    }

    /* ───────── ④ 프로젝트 오피스: 항만이 내려다보이는 고층 사무공간 (협업 5단계) ───────── */
    function buildOffice() {
      var x, n, col = lin('#243240');
      b.push(F.office);
      bld(0, 3, 80, 24, OY - 2.6, 8.1, col, { y: 2, cw: 3.2, ch: 3.9 }); bld(0, 3, 80, 24, 150 - OY - 4.9, 8.1, col, { y: OY + 4.9, cw: 3.2, ch: 3.9 });
      b.add('box', 0, 151, 3, 80.6, 2, 24.6, LC.cool, { kind: 3, em: 2.2 }); glow(b, 30, 154, 3, sc3(LC.red, 6), 1.5, { blink: 1 });
      b.add('box', 0, OY - 0.3, 3.4, 80, 0.6, 24.8, lin('#565a60'), { kind: 9, p1: 1.2, em: 0.03 });
      b.add('box', 0, OY + 4.55, 3.4, 80, 0.7, 24.8, lin('#c6c6c2'), { kind: 9, em: 0.08 });
      for (n = -1; n <= 1; n += 2) b.add('box', 0, OY + 4.17, 1 + n * 3.4, 74, 0.05, 0.2, [1, 0.96, 0.9], { kind: 3, em: 1.7 });
      for (x = -38.5; x <= 38.6; x += 3.5) b.add('box', x, OY + 2.1, -8.85, 0.1, 4.2, 0.2, C.dark);
      b.add('box', 0, OY + 0.2, -8.85, 78, 0.4, 0.3, C.dark); b.add('box', 0, OY + 4.05, -8.85, 78, 0.3, 0.3, C.dark); b.add('box', 0, OY + 1.05, -8.8, 78, 0.05, 0.05, M.metal);
      for (x = -35; x <= 35.1; x += 14) b.add('cyl', x, OY + 2.1, -7.2, 0.8, 4.2, 0.8, M.white, { kind: 9, em: 0.07 });
      b.add('box', -39.7, OY + 2.1, 3.4, 0.5, 4.2, 24.8, M.white, { kind: 9, em: 0.07 }); b.add('box', 39.7, OY + 2.1, 3.4, 0.5, 4.2, 24.8, M.white, { kind: 9, em: 0.07 });
      for (n = 0; n < 5; n++) {
        b.rod(ZX[n] - 1.3, OY + 3.95, -2.4, ZX[n] - 1.3, OY + 4.2, -2.4, 0.03, C.dark); b.rod(ZX[n] + 1.3, OY + 3.95, -2.4, ZX[n] + 1.3, OY + 4.2, -2.4, 0.03, C.dark);
        b.add('box', ZX[n], OY + 4.05, 1, 0.04, 0.3, 0.04, C.dark);
        if (n < 4) { b.add('box', ZX[n] + 7, OY + 2.1, 3.2, 0.06, 4.2, 0.06, M.metal); b.add('box', ZX[n] + 7, OY + 2.1, -3.4, 0.06, 4.2, 0.06, M.metal); b.add('box', ZX[n] + 7, OY + 2.5, -0.1, 0.05, 0.05, 6.6, M.metal); }
        A.gate.push(b.pt(ZX[n] + 3.4, OY + 3.5, -2.4));
      }
      b.pop();
      // 구역별 가구 (바닥 기준)
      function z(n) { b.push(F.office); b.push(trs(ZX[n], OY, 0, 0, 0, 0, 1, 1, 1)); }
      function zz() { b.pop(); b.pop(); }
      z(0); // 시장·제품 분석: 데이터 화면과 분석 데스크
      screenStand(-3.2, -4.4, 0.3, 3.4, 1.9, 1, SVB[1], 1.9); screenStand(2.6, -5.0, -0.2, 2.4, 1.5, 0, SVB[1], 3.7);
      desk(-1.9, 1.2, 0, 3.2, 1, SVB[1], 2.1); desk(1.9, 1.2, 0, 3.2, 0, SVB[1], 6.3); plant(-5.8, -5.4, 1.5);
      b.add('box', 0, 0.012, 1.4, 9.4, 0.02, 4.6, lin('#7b8794'), { kind: 9, em: 0.03 });
      zz();
      z(1); // 계약 체결: 회의 테이블
      b.add('box', 0, 0.74, 0.6, 4.6, 0.07, 1.6, M.wood, { kind: 9 }); b.add('box', -1.6, 0.36, 0.6, 0.12, 0.72, 1.0, M.char); b.add('box', 1.6, 0.36, 0.6, 0.12, 0.72, 1.0, M.char);
      for (x = -1.5; x <= 1.6; x += 1.5) { chair(x, -0.7, PI, M.char); chair(x, 1.9, 0, M.char); b.add('box', x + 0.1, 0.785, 0.2, 0.22, 0.012, 0.3, M.white, { ry: 0.2 }); b.add('box', x - 0.1, 0.785, 1.05, 0.22, 0.012, 0.3, M.white, { ry: -0.15 }); }
      b.add('box', 0, 0.8, 0.6, 0.5, 0.03, 0.34, C.dark);
      screenStand(-4.4, -4.6, 0.35, 2.6, 1.5, 1, SVB[2], 8.2); plant(4.8, -3.6, 2.1);
      zz();
      z(2); // 스토어 구축·입고: 공식몰 화면과 입고 상자
      screenStand(0, -4.6, 0, 4.4, 2.4, 0, SVB[0], 2.6);
      b.add('box', -4, 1.25, 0.4, 2.6, 2.5, 0.8, M.card, { kind: 7, seed: 3.3 }); b.add('box', -4, 1.25, 0.4, 2.7, 0.06, 0.86, M.metal); b.add('box', -4, 2.52, 0.4, 2.7, 0.06, 0.86, M.metal);
      pallet(3.4, 0.6, 0.2, 3, 4.2); pallet(4.9, 2.2, -0.1, 2, 5.4); pallet(1.6, 2.4, 0.1, 1, 6.6);
      desk(-0.6, 2.6, 0, 1.8, 0, SVB[0], 7.1);
      zz();
      z(3); // 마케팅 실행: 라이브 화면과 촬영 조명
      screenStand(-2.6, -4.4, 0.2, 2.0, 3.0, 2, lin('#e0457a'), 1.1); screenStand(0.4, -4.8, 0, 2.0, 3.0, 2, lin('#5a78e8'), 4.9);
      softbox(4.2, -1.6, -0.9); ringLight(2.6, 1.8, 2.6); camRig(-0.4, 2.4, PI);
      b.add('box', -3.4, 0.5, 0.6, 2.4, 1.0, 1.0, M.white, { kind: 9, em: 0.05 });
      [[-4.1, 0.36, [0.9, 0.3, 0.4]], [-3.6, 0.5, [0.95, 0.8, 0.5]], [-3.0, 0.3, [0.4, 0.7, 0.9]], [-2.6, 0.42, [0.5, 0.85, 0.6]]].forEach(function (p) { b.add('cyl', p[0], 1.0 + p[1] / 2, 0.6, 0.16, p[1], 0.16, p[2], { kind: 9 }); });
      zz();
      z(4); // 리포트·최적화: 월간 성과 대시보드와 라운지
      screen(-2.9, 2.3, -4.6, 2.7, 2.0, 0.12, 1, SVB[3], 1.4); screen(0, 2.3, -4.8, 2.7, 2.0, 0, 1, SVB[1], 3.8); screen(2.9, 2.3, -4.6, 2.7, 2.0, -0.12, 1, SVB[2], 6.2);
      b.add('box', 0, 0.6, -4.9, 8.8, 1.2, 0.3, M.char);
      sofa(0, 2.6, PI, 4.6, M.sofa); sofa(-3.9, 0.6, PI / 2, 2.6, M.sofa); b.add('box', 0, 0.26, 0.6, 2.2, 0.44, 1.1, M.wood, { kind: 9 }); plant(4.6, 1.0, 2.2);
      zz();
    }

    /* ───────── ⑤ 브랜드 몰: 유리 지붕 아래 3개 층의 매장 거리 (협업 브랜드) ───────── */
    function buildMall() {
      var s, z, lv, zc = -63, LEN = 176, BAN = [lin('#c2352b'), lin('#e8dfd0'), lin('#1f4f8f'), lin('#e39a1c'), lin('#167a70'), lin('#b54a7a')], n = 0;
      b.push(F.mall);
      b.add('box', 0, 0.04, zc, 30, 0.08, LEN, lin('#b9b2a4'), { kind: 9, p1: 1.6, em: 0.05 });
      for (s = -1; s <= 1; s += 2) {
        for (lv = 0; lv < 3; lv++) {
          b.add('box', s * 21, 3.3 + lv * 7, zc, 12, 6.6, LEN, lin('#34383e'), { kind: 10, p1: 8, seed: 3.1 + lv * 1.7 + s, em: 1.15 });
          b.add('box', s * 20.8, 6.8 + lv * 7, zc, 12.6, 0.5, LEN, M.white, { kind: 9, em: 0.14 });
          if (lv) {
            b.add('box', s * 12.5, lv * 7 - 0.2, zc, 5, 0.4, LEN, M.white, { kind: 9, p1: 1.6, em: 0.18 });
            b.add('box', s * 9.97, lv * 7 - 0.2, zc, 0.06, 0.42, LEN, [1, 0.86, 0.62], { kind: 3, em: 1.6 });
            b.add('box', s * 10.02, lv * 7 + 1.1, zc, 0.07, 0.07, LEN, M.metal);
            for (z = 20; z > -150; z -= 8.6) b.add('box', s * 10.02, lv * 7 + 0.55, z, 0.05, 1.1, 0.05, M.metal);
          }
        }
        b.add('box', s * 15.2, 21.5, zc, 0.5, 0.7, LEN, M.white, { kind: 9, em: 0.12 });
        b.add('box', s * 21.2, 21.5, zc, 12.4, 0.6, LEN, C.dark);
        b.add('box', s * 7.6, 24.5, zc, 0.22, 0.22, LEN, M.white, { em: 0.12 });
      }
      for (z = 22; z >= -150; z -= 8.6) for (s = -1; s <= 1; s += 2) b.rod(s * 15.2, 21.6, z, 0, 27.4, z, 0.3, M.white, { em: 0.12 });
      b.add('box', 0, 27.4, zc, 0.4, 0.4, LEN, M.white, { em: 0.12 });
      // 연결 다리
      [[-38, 1], [-92, 1], [-66, 2], [-124, 2]].forEach(function (br) {
        var y = br[1] * 7;
        b.add('box', 0, y - 0.2, br[0], 20, 0.4, 4.6, M.white, { kind: 9, em: 0.18 });
        for (s = -1; s <= 1; s += 2) { b.add('box', 0, y - 0.2, br[0] + s * 2.32, 20, 0.42, 0.06, [1, 0.86, 0.62], { kind: 3, em: 1.6 }); b.add('box', 0, y + 1.1, br[0] + s * 2.3, 20, 0.07, 0.07, M.metal); }
      });
      // 에스컬레이터
      for (s = -1; s <= 1; s += 2) {
        b.rod(s * 6.4, 0.35, -13, s * 6.4, 7.1, -27, 1.25, lin('#9a9fa6'));
        b.rod(s * 6.4 - 0.62, 1.25, -13, s * 6.4 - 0.62, 8.0, -27, 0.07, [0.8, 0.9, 1], { kind: 3, em: 1.7 }); b.rod(s * 6.4 + 0.62, 1.25, -13, s * 6.4 + 0.62, 8.0, -27, 0.07, [0.8, 0.9, 1], { kind: 3, em: 1.7 });
        b.add('box', s * 6.4, 6.9, -29.5, 3, 0.3, 5, M.white, { kind: 9, em: 0.18 });
      }
      // 중앙: 화분·벤치·안내 키오스크, 천장에 걸린 현수막과 조명
      for (z = -44; z > -140; z -= 30) {
        b.add('cyl', 0, 0.45, z, 4.4, 0.9, 4.4, M.cream, { kind: 9, em: 0.08 }); b.add('sph', 0, 3.9, z, 3.0, 3.2, 3.0, lin('#3f6b3a'), { kind: 6, em: 0.05 }); b.add('sph', 0.9, 3.2, z + 0.6, 2.2, 2.2, 2.2, lin('#4c7a44'), { kind: 6, em: 0.05 }); b.add('sph', -0.9, 3.0, z - 0.5, 2.0, 2.0, 2.2, lin('#365f33'), { kind: 6, em: 0.05 }); b.add('cyl', 0, 1.7, z, 0.26, 2.6, 0.26, M.trunk);
        b.add('box', 0, 0.3, z + 4.6, 3.6, 0.5, 0.8, M.wood, { kind: 9 }); b.add('box', 0, 0.3, z - 4.6, 3.6, 0.5, 0.8, M.wood, { kind: 9 });
        b.add('box', -4.6, 1.2, z + 12, 1.3, 2.4, 0.5, C.dark); b.add('box', -4.6, 1.5, z + 12.27, 1.1, 1.6, 0.02, SVB[1], { kind: 11, p1: 0, seed: z, em: 1.2 });
      }
      for (z = -8; z > -146; z -= 17.2) for (s = -1; s <= 1; s += 2) {
        b.add('box', s * 5.6, 17.4, z, 1.7, 7, 0.06, BAN[n % BAN.length], { kind: 9, em: 0.3 }); b.add('box', s * 5.6, 21 + 1.2, z, 0.03, 2.6 + 1.2, 0.03, C.dark); n++;
      }
      for (z = -2; z > -146; z -= 26) { b.add('sph', 0, 19.2, z, 1.5, 1.5, 1.5, WARM, { kind: 3, em: 2.6 }); b.add('box', 0, 23.4, z, 0.04, 7.2, 0.04, C.dark); glow(b, 0, 19.2, z, sc3(LC.warm, 5), 2.2, { pl: 48, pc: sc3(WARM, 2.5) }); }
      // 끝 벽: 대형 전광판
      b.add('box', 0, 11, -151.6, 54, 22, 1, lin('#22262b'));
      b.add('box', 0, 10.6, -151, 25, 13.6, 0.3, C.dark); b.add('box', 0, 10.6, -150.8, 24, 12.6, 0.06, [1, 0.36, 0.2], { kind: 11, p1: 0, seed: 5.2, em: 1.5 });
      sign(0, 19.4, -150.9, 15.2, 3.8, 14, WARM, 2.6, { t: 0.1 });
      A.city.hk = b.pt(0, 22.6, -150);
      b.pop();
    }

    Pl.build = function () { buildHQ(); buildGroup(); buildPlaza(); buildBiz(); buildOffice(); buildMall(); buildPeople(); };

    /* ───────── 카메라 자리 ───────── */
    Pl.pose = function (name, asp, k, o) {
      var P = asp < 0.9, e, t, D, n, x;
      switch (name) {
        case 'about': e = xf(F.hq, P ? -10 : -34, 2.2, P ? 92 : 76); t = xf(F.hq, P ? 0 : 3, P ? 34 : 21, 0); o.fov = 42; o.fog = 0.0007; break;
        case 'towers':
          if (P) { e = P3(336, 410, 4.5); t = P3(150, 566, 50); o.fov = 40; } else { e = P3(143, 290, 9); t = P3(143, 546, 38); o.fov = 48; }
          o.fog = 0.0007; break;
        case 'district': D = P ? 124 : 80; e = xf(F.biz, P ? 3.5 : 9.5, P ? 12 : 7, 7 + D); t = xf(F.biz, 3.5, P ? 17 : 14.5, 0); o.fov = 38; o.fog = 0.0007; break;
        case 'svc0': case 'svc1': case 'svc2': case 'svc3':
          n = +name.charAt(3); D = P ? 44 : 31;
          e = xf(F.biz, P ? -10 : -15.5, FL[n] + 3.5, 7 + D); t = xf(F.biz, P ? -10 : -6.5, FL[n] + 3.1, -1); o.fov = 38; o.fog = 0.0006; break;
        case 'office': x = ZX[0] + 14 * Math.max(0, Math.min(4, k || 0)); e = xf(F.office, x - 1.6, OY + 1.7, P ? 13 : 11.6); t = xf(F.office, x + 0.4, OY + 1.95, -8); o.fov = 44; o.fog = 0.00045; break;
        case 'mall': e = xf(F.mall, P ? 0 : 3, 3.0, 15); t = xf(F.mall, P ? 0 : 1.4, 8.2, -60); o.fov = 46; o.fog = 0.0005; break;
        default: return false;
      }
      o.eye = e; o.tgt = t;
      return true;
    };

    /* ───────── 매 프레임: 선택된 층·단계에 불이 켜짐 ───────── */
    var lvF = [0.6, 0.6, 0.6, 0.6], lvZ = [0.2, 0.2, 0.2, 0.2, 0.2], pF = [], pZ = [];
    for (i = 0; i < 4; i++) pF.push([xf(F.biz, -9.5, FL[i] + FH - 0.6, 5.4), xf(F.biz, 9.5, FL[i] + FH - 0.6, 5.4)]);
    for (i = 0; i < 5; i++) pZ.push([xf(F.office, ZX[i], OY + 3.7, 1), xf(F.office, ZX[i], OY + 3.8, 7.5)]);
    Pl.dyn = function (st, dt, bd, dynPL) {
      var n, s, k = Math.min(1, dt * 3.2), eye = st.eye, tg, c, lv;
      if (Math.abs(eye[0] - F.biz[12]) + Math.abs(eye[2] - F.biz[14]) < 1100) {
        bd.push(F.biz);
        for (n = 0; n < 4; n++) {
          tg = st.svc === n ? 1 : (st.svc >= 0 ? 0.22 : (st.hover === n ? 1 : 0.6));
          lvF[n] += (tg - lvF[n]) * k; lv = lvF[n]; c = FLC[n];
          for (s = -1; s <= 1; s += 2) {
            bd.add('box', s * 9.5, FL[n] + FH - 0.03, -2.4, 16, 0.05, 0.26, sc3(c, 0.1 + 1.25 * lv), { kind: 3, em: 2 });
            bd.add('box', s * 9.5, FL[n] + FH - 0.03, 3.2, 16, 0.05, 0.26, sc3(c, 0.1 + 1.25 * lv), { kind: 3, em: 2 });
            dynPL.push({ x: pF[n][(s + 1) / 2][0], y: pF[n][(s + 1) / 2][1], z: pF[n][(s + 1) / 2][2], pl: 42, pc: sc3(c, 4.2 * lv), dyn: 1, ind: 1 });
          }
        }
        bd.pop();
      }
      if (Math.abs(eye[0] - F.office[12]) + Math.abs(eye[2] - F.office[14]) < 1100) {
        var step = st.procStep == null ? -1 : st.procStep;
        bd.push(F.office);
        for (n = 0; n < 5; n++) {
          tg = n === step ? 1 : (n < step ? 0.6 : 0.24);
          lvZ[n] += (tg - lvZ[n]) * k; lv = lvZ[n];
          bd.add('box', ZX[n], OY + 3.55, -2.4, 3.4, 0.85, 0.1, sc3(n === step ? [1, 0.62, 0.3] : [0.75, 0.86, 1], 0.12 + 1.1 * lv), { kind: 8, p1: 1, p2: 17 + n, em: 2 });
          bd.add('cyl', ZX[n], OY + 3.86, 1, 1.5, 0.1, 1.5, sc3(WARM, 0.12 + 1.4 * lv), { kind: 3, em: 2 });
          dynPL.push({ x: pZ[n][0][0], y: pZ[n][0][1], z: pZ[n][0][2], pl: 26, pc: sc3(WARM, 3.8 * lv), dyn: 1, ind: 1 });
          if (lv > 0.5) dynPL.push({ x: pZ[n][1][0], y: pZ[n][1][1], z: pZ[n][1][2], pl: 30, pc: sc3(WARM, 2.6 * lv), dyn: 1, ind: 1 });
        }
        bd.pop();
      }
      /* 걸어 다니는 사람들 */
      var lite = X.Q && X.Q.lvl >= 2, T = st.time;
      if (Math.abs(eye[0] - F.hq[12]) + Math.abs(eye[2] - F.hq[14]) < 420) { bd.push(F.hq); runWalkers(bd, WK.hq, T, eye, 150, false); bd.pop(); }
      if (Math.abs(eye[0] - F.biz[12]) + Math.abs(eye[2] - F.biz[14]) < 320) {
        bd.push(F.biz); runWalkers(bd, WK.biz, T, eye, 150, false);
        HOST.la[0] = 0.5 + 0.22 * Math.sin(T * 1.3); HOST.la[1] = 1.2 + 0.3 * Math.sin(T * 1.9 + 1); HOST.ra[0] = 0.62 + 0.25 * Math.sin(T * 1.6 + 2); HOST.ra[1] = 1.25 + 0.35 * Math.sin(T * 2.3); HOST.hy = 0.35 * Math.sin(T * 0.7);
        person(bd, -11, FL[2], -2.5, 0.06 * Math.sin(T * 0.5), HOST, 1);
        bd.pop();
      }
      if (Math.abs(eye[0] - F.office[12]) + Math.abs(eye[2] - F.office[14]) < 320) { bd.push(F.office); runWalkers(bd, WK.office, T, eye, 150, false); bd.pop(); }
      if (Math.abs(eye[0] - mallC[0]) + Math.abs(eye[2] - mallC[2]) < 420) { bd.push(F.mall); runWalkers(bd, WK.mall, T, eye, 78, lite); bd.pop(); }
    };
    var mallC = xf(F.mall, 0, 0, -63), HOST = look(0, { h: 1.64, long: true, skirt: false, short: false, top: lin('#f3d9de'), bot: lin('#ece7dd'), hair: HAIR[1], la: [0.5, 1.2, 0.14, 0.12], ra: [0.6, 1.25, 0.16, 0.1] });
    return Pl;
  };
})();
