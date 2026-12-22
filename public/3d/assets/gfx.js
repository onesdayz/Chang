/* CHANG TRADE VOYAGE — 그래픽 기반 (외부 라이브러리 없이 WebGL2 를 직접 씁니다)
   수학·항로·셰이더·버퍼 도우미와, 실사 톤을 만드는 후처리(HDR → 블룸 → 톤매핑)를 담습니다. */
(function () {
  'use strict';
  var G = (window.VG = {}), PI = Math.PI;

  /* ───────── 수학 ───────── */
  G.lin = function (h) { var n = parseInt(h.slice(1), 16); return [Math.pow((n >> 16 & 255) / 255, 2.2), Math.pow((n >> 8 & 255) / 255, 2.2), Math.pow((n & 255) / 255, 2.2)]; };
  G.sc3 = function (c, k) { return [c[0] * k, c[1] * k, c[2] * k]; };
  function mix(a, b, t) { return a + (b - a) * t; }
  G.mix = mix;
  G.mix3 = function (a, b, t) { return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; };
  G.key3 = function (k, d) { return d < 0.5 ? G.mix3(k[0], k[1], d * 2) : G.mix3(k[1], k[2], (d - 0.5) * 2); };
  G.key1 = function (k, d) { return d < 0.5 ? mix(k[0], k[1], d * 2) : mix(k[1], k[2], (d - 0.5) * 2); };
  G.norm3 = function (v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  G.rng = function (seed) {
    var a = seed >>> 0;
    return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  };
  G.m4 = function () { var m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; };
  function mul(a, b, o) { // o = a·b (o 는 b 와 같은 배열이면 안 됨)
    o = o || new Float32Array(16);
    var a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3], a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7],
      a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11], a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
    for (var i = 0; i < 16; i += 4) {
      var b0 = b[i], b1 = b[i + 1], b2 = b[i + 2], b3 = b[i + 3];
      o[i] = a00 * b0 + a10 * b1 + a20 * b2 + a30 * b3;
      o[i + 1] = a01 * b0 + a11 * b1 + a21 * b2 + a31 * b3;
      o[i + 2] = a02 * b0 + a12 * b1 + a22 * b2 + a32 * b3;
      o[i + 3] = a03 * b0 + a13 * b1 + a23 * b2 + a33 * b3;
    }
    return o;
  }
  G.mul = mul;
  function trs(x, y, z, ry, rx, rz, sx, sy, sz, o) { // T · Ry · Rx · Rz · S
    o = o || new Float32Array(16);
    var cy = Math.cos(ry), sy_ = Math.sin(ry), cx = Math.cos(rx), sx_ = Math.sin(rx), cz = Math.cos(rz), sz_ = Math.sin(rz);
    o[0] = (cy * cz + sy_ * sx_ * sz_) * sx; o[1] = (cx * sz_) * sx; o[2] = (-sy_ * cz + cy * sx_ * sz_) * sx; o[3] = 0;
    o[4] = (-cy * sz_ + sy_ * sx_ * cz) * sy; o[5] = (cx * cz) * sy; o[6] = (sy_ * sz_ + cy * sx_ * cz) * sy; o[7] = 0;
    o[8] = (sy_ * cx) * sz; o[9] = (-sx_) * sz; o[10] = (cy * cx) * sz; o[11] = 0;
    o[12] = x; o[13] = y; o[14] = z; o[15] = 1;
    return o;
  }
  G.trs = trs;
  function xf(m, x, y, z) { return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]]; }
  G.xf = xf;

  /* ───────── 항로 (인천 → 홍콩 → 상하이) ───────── */
  var CP = [[0, 200], [0, 0], [60, -450], [-260, -950], [-220, -1350], [240, -1800], [420, -2250], [60, -2800], [-260, -3300]];
  var STEP = 4, RT = [], TN = [], L = 0, cpD = [];
  (function () {
    function cr(p0, p1, p2, p3, t) { var t2 = t * t, t3 = t2 * t; return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); }
    var raw = [], i, j, N = 160, last = CP.length - 2;
    for (i = 1; i < last; i++) for (j = 0; j < N; j++) {
      raw.push([cr(CP[i - 1][0], CP[i][0], CP[i + 1][0], CP[i + 2][0], j / N), cr(CP[i - 1][1], CP[i][1], CP[i + 1][1], CP[i + 2][1], j / N), j === 0 ? i : 0]);
    }
    raw.push([CP[last][0], CP[last][1], last]);
    var cum = [0];
    for (i = 1; i < raw.length; i++) cum[i] = cum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]);
    L = cum[cum.length - 1];
    for (i = 0; i < raw.length; i++) if (raw[i][2]) cpD[raw[i][2]] = cum[i];
    var n = Math.floor(L / STEP), k = 0;
    for (i = 0; i <= n; i++) {
      var d = i * STEP;
      while (k < raw.length - 2 && cum[k + 1] < d) k++;
      var t = (d - cum[k]) / ((cum[k + 1] - cum[k]) || 1);
      RT.push([mix(raw[k][0], raw[k + 1][0], t), mix(raw[k][1], raw[k + 1][1], t)]);
    }
    for (i = 0; i < RT.length; i++) {
      var a = RT[Math.max(0, i - 1)], b = RT[Math.min(RT.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      TN.push([(b[0] - a[0]) / l, (b[1] - a[1]) / l]);
    }
  })();
  var _f = {};
  function frame(d, o) { // 항로 위 d 지점의 위치·진행 방향·오른쪽 방향
    o = o || _f;
    var n = RT.length - 1, u = d / STEP, i = Math.max(0, Math.min(n - 1, Math.floor(u))), t = Math.max(0, Math.min(1, u - i));
    var fx = mix(TN[i][0], TN[i + 1][0], t), fz = mix(TN[i][1], TN[i + 1][1], t), l = Math.hypot(fx, fz) || 1;
    fx /= l; fz /= l;
    var ext = u < 0 ? d : (u > n ? d - n * STEP : 0);
    o.x = mix(RT[i][0], RT[i + 1][0], t) + fx * ext; o.z = mix(RT[i][1], RT[i + 1][1], t) + fz * ext;
    o.fx = fx; o.fz = fz; o.rx = -fz; o.rz = fx; o.yaw = Math.atan2(-fx, -fz);
    return o;
  }
  G.frame = frame; G.L = L; G.D_HK = cpD[5]; G.RT = RT;
  G.P3 = function (d, lat, y) { var f = frame(d); return [f.x + f.rx * lat, y, f.z + f.rz * lat]; };
  G.PM = function (d, lat, y, extra) { var f = frame(d); return trs(f.x + f.rx * lat, y, f.z + f.rz * lat, f.yaw + (extra || 0), 0, 0, 1, 1, 1); };

  /* ───────── 셰이더 ───────── */
  var ENV = [
    'uniform vec3 uZen, uHor, uGlow, uSunDir, uSunCol, uMoonDir;',
    'uniform float uTime, uCity;',
    'float hash21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }',
    'float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);',
    '  return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x), mix(hash21(i+vec2(0,1)),hash21(i+vec2(1,1)),f.x), f.y); }',
    'float fbm(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<4;i++){ s+=a*vnoise(p); p=p*2.03+vec2(17.1,9.2); a*=0.5; } return s; }',
    'vec3 skyBase(vec3 rd){',
    '  float h = max(rd.y, 0.0);',
    '  vec3 c = mix(uHor, uZen, 1.0 - exp(-h*3.4));',
    '  vec2 a = normalize(rd.xz + vec2(1e-5)), s = normalize(uSunDir.xz);',
    '  float sd = max(dot(a, s), 0.0);',
    '  c += uGlow * (pow(sd, 3.0)*0.45 + pow(sd, 22.0)*0.9) * exp(-h*6.5);',
    '  c += vec3(1.0, 0.52, 0.22) * uCity * exp(-h*13.0);',
    '  return c; }',
    'vec3 fogCol(vec3 vd){ return skyBase(normalize(vec3(vd.x, 0.035, vd.z))); }',
    'float fogAmt(vec3 cam, vec3 P, float a){', // 높이에 따라 옅어지는 안개
    '  vec3 d = P - cam; float t = 0.0045*d.y;',
    '  float k = abs(t) > 1e-3 ? (1.0 - exp(-t))/t : 1.0 - 0.5*t;',
    '  return 1.0 - exp(-a * exp(-0.0045*max(cam.y, 0.0)) * length(d) * k); }'
  ].join('\n');

  var SRC = {};
  SRC.vsFS = 'layout(location=0) in vec2 aP; out vec2 vP; void main(){ vP=aP; gl_Position=vec4(aP,0.9999,1.0); }';
  SRC.fsSky = ENV + '\n' + [
    'in vec2 vP; out vec4 o;',
    'uniform vec3 uF, uR, uU; uniform vec2 uTan, uShift; uniform float uMoon;',
    'float hash31(vec3 p){ p = fract(p*0.3183099+0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }',
    'void main(){',
    '  vec3 rd = normalize(uF + uR*((vP.x-uShift.x)*uTan.x) + uU*((vP.y-uShift.y)*uTan.y));',
    '  vec3 c = skyBase(rd);',
    '  float sdot = dot(rd, uSunDir), cov = 0.0;',
    '  if(rd.y > 0.0){',
    '    vec2 uv = rd.xz/(rd.y+0.13)*0.5 + uTime*vec2(0.0035, 0.0012);',
    '    float n = fbm(uv*1.25)*0.72 + fbm(uv*4.3 + 5.7)*0.28;',
    '    cov = smoothstep(0.43, 0.8, n) * smoothstep(0.0, 0.12, rd.y) * 0.8;',
    '    float n2 = fbm(uv*1.25 + normalize(uSunDir.xz + vec2(1e-4))*0.11)*0.72 + fbm(uv*4.3 + 5.7 + normalize(uSunDir.xz + vec2(1e-4))*0.2)*0.28;',
    '    float lit = clamp((n - n2)*2.2 + 0.45, 0.0, 1.0);',
    '    float near = pow(max(dot(rd, normalize(uSunDir + vec3(0.0,0.1,0.0))), 0.0), 3.0);',
    '    vec3 dark = mix(uZen, uHor, 0.4)*0.85 + vec3(1.0,0.55,0.26)*uCity*0.5;',
    '    vec3 bright = uGlow*1.25 + uHor*0.7;',
    '    vec3 cc = mix(dark, bright, lit*(0.2 + 0.8*near));',
    '    vec3 d3 = rd*210.0; float st = hash31(floor(d3));',
    '    float star = smoothstep(0.9935, 1.0, st) * smoothstep(0.42, 0.04, length(fract(d3)-0.5));',
    '    star *= 0.6 + 0.4*sin(uTime*1.7 + st*90.0);',
    '    c += vec3(0.8,0.88,1.0) * star * uMoon * smoothstep(0.03, 0.3, rd.y) * 0.9 * (1.0-cov);',
    '    float md = max(dot(rd, uMoonDir), 0.0);',
    '    c += vec3(0.86,0.92,1.0) * (smoothstep(0.99988, 0.99993, md)*5.0 + pow(md, 500.0)*0.22 + pow(md, 16.0)*0.012) * uMoon * (1.0 - cov*0.85);',
    '    c = mix(c, cc, cov);',
    '  }',
    '  float sp = max(sdot, 0.0);',
    '  c += uSunCol * (smoothstep(0.99972, 0.9999, sdot)*30.0 + pow(sp, 700.0)*1.6 + pow(sp, 40.0)*0.12) * (1.0 - cov*0.6);',
    '  o = vec4(c*OUTK, 1.0); }'
  ].join('\n');

  SRC.vsWater = 'layout(location=0) in vec2 aP; uniform mat4 uVP; uniform vec3 uCam; out vec3 vW;' +
    'void main(){ vW = vec3(aP.x*16000.0 + uCam.x, 0.0, aP.y*16000.0 + uCam.z); gl_Position = uVP*vec4(vW,1.0); }';
  SRC.fsWater = ENV + '\n' + [
    'in vec3 vW; out vec4 o;',
    'uniform vec3 uCam, uKeyDir, uKeyCol, uDeep, uAmbSky; uniform float uFog, uReflK; uniform vec2 uRes, uCamR, uCamF;',
    'uniform sampler2D uRefl; uniform vec4 uShip; uniform vec2 uShipP;',
    'vec2 wv(vec2 p, vec2 d, float f, float sp, float a){ return d * cos(dot(d,p)*f + uTime*sp) * a * f; }',
    'void main(){',
    '  vec3 tv = uCam - vW; float dist = length(tv); vec3 v = tv/dist; vec2 p = vW.xz;',
    '  float att = 1.0/(1.0 + dist*0.0045), t = uTime*0.35;',
    '  vec2 g = wv(p, vec2(0.8,0.6), 0.05, 0.7, 1.1) + wv(p, vec2(-0.55,0.83), 0.11, 0.9, 0.6)',
    '         + wv(p, vec2(0.2,-0.98), 0.27, 1.3, 0.24) + wv(p, vec2(-0.93,-0.36), 0.61, 1.9, 0.1)',
    '         + wv(p, vec2(0.6,0.8), 1.3, 2.6, 0.04) + wv(p, vec2(-0.3,0.95), 2.4, 3.3, 0.018);',
    '  g += (vec2(vnoise(p*0.8 + vec2(t, 0.0)), vnoise(p*0.8 + vec2(7.3, t))) - 0.5)*0.22;',
    '  g += (vec2(vnoise(p*3.1 - vec2(t*1.7, 0.0)), vnoise(p*3.1 + vec2(3.3, -t*1.7))) - 0.5)*0.1;',
    // 항적(뱃머리 물결과 스크루 물거품)
    '  vec2 rel = p - uShip.xy, F = uShip.zw; float aft = -dot(rel, F), lat = dot(rel, vec2(-F.y, F.x)), hl = uShipP.y, spd = uShipP.x, foam = 0.0;',
    '  if(spd > 0.01 && aft > -hl - 10.0 && aft < 950.0 && abs(lat) < 420.0){',
    '    float x1 = aft + hl, x2 = aft - hl*0.92;',
    '    float band = exp(-pow((abs(lat) - (x1*0.34 + 1.5))/(2.0 + x1*0.03), 2.0)) * exp(-x1/300.0) * step(0.0, x1);',
    '    float core = exp(-pow(lat/(9.0 + max(x2, 0.0)*0.06), 2.0)) * exp(-max(x2, 0.0)/420.0) * smoothstep(-8.0, 6.0, x2);',
    '    foam = (band*(0.4 + 0.9*vnoise(p*0.35 + uTime*0.2)) + core*(0.3 + 0.9*vnoise(p*0.6 - F*uTime*1.5))) * spd;',
    '    g += (vec2(vnoise(p*1.6 + 3.0), vnoise(p*1.6 + 9.0)) - 0.5) * (band + core) * spd * 0.9;',
    '  }',
    '  vec3 n = normalize(vec3(-g.x*att, 1.0, -g.y*att));',
    '  float fr = 0.02 + 0.98*pow(1.0 - max(dot(n, v), 0.0), 5.0);',
    '  vec3 r = reflect(-v, n); r.y = abs(r.y);',
    '  vec3 rc = skyBase(r);',
    // 수면 반사: 거울처럼 뒤집어 그린 장면을 물결에 따라 세로로 길게 번지게 읽음
    '  if(uReflK > 0.5){',
    '    vec2 suv = gl_FragCoord.xy/uRes;',
    '    float ign = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));',
    '    float far = smoothstep(20.0, 500.0, dist), sc = 1.0/(1.0 + dist*0.006);',
    '    float nl = dot(n.xz, uCamR), nf = dot(n.xz, uCamF); vec4 acc = vec4(0.0);',
    '    for(int i = 0; i < 6; i++){',
    '      float k = (float(i) + ign)/6.0 - 0.5;',
    '      vec2 uv = suv + vec2(nl*0.08*sc + k*0.004, nf*0.5*sc + k*mix(0.02, 0.09, far));',
    '      acc += textureLod(uRefl, clamp(uv, 0.002, 0.998), 0.6 + far*1.6);',
    '    }',
    '    rc = rc*(1.0 - acc.a/6.0) + acc.rgb/(6.0*OUTK);',
    '  }',
    '  vec3 col = mix(uDeep, rc, fr);',
    '  vec3 sl = normalize(vec3(uSunDir.x, max(uSunDir.y, 0.0) + 0.04, uSunDir.z));',
    '  col += uSunCol*pow(max(dot(r, sl), 0.0), 240.0)*5.0;',
    '  col += uKeyCol*pow(max(dot(r, uKeyDir), 0.0), 320.0)*0.9;',
    '  col = mix(col, uAmbSky*1.7 + uKeyCol*0.5, clamp(foam, 0.0, 1.0)*0.85);',
    '  o = vec4(mix(col, fogCol(-v), fogAmt(uCam, vW, uFog))*OUTK, 1.0); }'
  ].join('\n');

  /* 부품마다 값이 하나인 것(크기·색·재질)은 flat 으로 넘긴다. 보간하면 픽셀마다 끝자리가 달라져 창문 난수(hash21)가 매 프레임 바뀌며 지글거린다. */
  SRC.vsMesh = [
    'layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor;',
    'layout(location=2) in mat4 iM; layout(location=6) in vec4 iCol; layout(location=7) in vec4 iPar;',
    'uniform mat4 uVP; uniform float uPxK;',
    'out vec3 vW; out vec3 vN; out vec3 vL; out vec3 vLN; flat out vec3 vS; flat out vec4 vCol; flat out vec4 vPar;',
    'void main(){',
    '  vec3 s = vec3(length(iM[0].xyz), length(iM[1].xyz), length(iM[2].xyz)), p = aPos;',
    // 난간·창틀·버팀대처럼 가늘고 긴 부재는 화면에서 1.5px 보다 얇아지면 끊겨 보이므로 최대 2.5배까지 굵게 그림
    '  float lg = max(s.x, max(s.y, s.z)), md = s.x + s.y + s.z - lg - min(s.x, min(s.y, s.z));',
    '  if(md < lg*0.125) p *= mix(clamp(vec3(1.5*uPxK*(uVP*(iM*vec4(aPos,1.0))).w)/s, 1.0, 2.5), vec3(1.0), step(vec3(lg*0.5), s));',
    '  vec4 w = iM*vec4(p,1.0); vW = w.xyz;',
    '  vS = s; vL = aPos*s; vLN = aNor; vN = normalize(mat3(iM)*(aNor/(s*s)));',
    '  vCol = iCol; vPar = iPar; gl_Position = uVP*w; }'
  ].join('\n');
  /* 재질: 0 도장 철재 · 1 건물 외벽(창) · 2 컨테이너 · 3 발광 · 4 부두 바닥 · 5 선체 · 6 암석 · 7 화물 상자 */
  SRC.fsMesh = ENV + '\n' + [
    'in vec3 vW; in vec3 vN; in vec3 vL; in vec3 vLN; flat in vec3 vS; flat in vec4 vCol; flat in vec4 vPar; out vec4 o;',
    'uniform vec3 uCam, uKeyDir, uKeyCol, uAmbSky, uAmbGnd, uLamp;',
    'uniform float uFog, uLit, uClip, uWet, uEm;',
    'uniform int uNL; uniform vec4 uPL[NL]; uniform vec3 uPC[NL];',
    'uniform sampler2D uAtlas;',
    'float decal(vec2 uv, float idx){',
    '  float m = step(0.5, idx)*step(0.0, uv.x)*step(uv.x, 1.0)*step(0.0, uv.y)*step(uv.y, 1.0);',
    '  float i = max(idx - 1.0, 0.0); vec2 cell = vec2(mod(i, 2.0), floor(i*0.5));',
    '  return texture(uAtlas, (cell + vec2(clamp(uv.x, 0.0, 1.0), 1.0 - clamp(uv.y, 0.0, 1.0)))*vec2(0.5, 0.0625)).r * m; }',
    'void main(){',
    '  if(vW.y < uClip) discard;',
    '  vec3 fwL = fwidth(vL);',
    '  vec3 N = normalize(vN); vec3 alb = vCol.rgb; float em = vCol.a; int kind = int(vPar.x + 0.5);',
    '  vec3 tv = vW - uCam; float dist = length(tv); vec3 vd = tv/dist; vec3 V = -vd;',
    '  float fg = fogAmt(uCam, vW, uFog);',
    '  vec3 q = vL/vS;',
    '  if(kind == 8){', // 간판: 글자만 빛나거나(채널 문자), 판 전체가 빛남(라이트박스)
    '    bool zf = abs(vLN.z) > 0.5; float tx = 0.0;',
    '    if(zf) tx = decal(vec2(vLN.z > 0.0 ? q.x + 0.5 : 0.5 - q.x, q.y + 0.5), vPar.w);',
    '    vec3 c = vPar.z > 0.5 ? alb*em*mix(zf ? 1.0 : 0.45, 0.03, tx) : alb*(em*tx + 0.012);',
    '    o = vec4(mix(c*mix(uEm, 1.0, step(1.95, em)), fogCol(vd), fg*0.55)*OUTK, 1.0); return; }',
    '  if(kind == 11){', // 화면: 0 온라인 스토어 · 1 성과 차트 · 2 라이브 방송
    '    vec3 c = vec3(0.004);',
    '    if(abs(vLN.z) > 0.5){',
    '      vec2 uv = vec2(vLN.z > 0.0 ? q.x + 0.5 : 0.5 - q.x, q.y + 0.5); float asp = vS.x/vS.y, sd = vPar.y; vec2 p = vec2(uv.x*asp, uv.y);',
    '      float lod = smoothstep(0.02, 0.09, fwidth(uv.y));',
    '      if(vPar.z < 0.5){',
    '        vec2 g = vec2(p.x*3.0, uv.y*2.6 - uTime*0.02 - sd); vec2 id = floor(g), f = fract(g); float h = hash21(id + sd);',
    '        float tile = step(0.07, f.x)*step(f.x, 0.93)*step(0.08, f.y)*step(f.y, 0.92);',
    '        vec3 img = mix(vec3(0.92), 0.5 + 0.5*cos(6.283*(h + vec3(0.0, 0.33, 0.67))), 0.62)*(0.62 + 0.38*smoothstep(0.4, 0.92, f.y));',
    '        float ln = step(0.14, f.x)*step(f.x, 0.5 + 0.3*h)*step(abs(f.y - 0.3), 0.022) + step(0.14, f.x)*step(f.x, 0.42)*step(abs(f.y - 0.18), 0.03);',
    '        vec3 t = f.y > 0.4 ? img : mix(vec3(0.9), f.y < 0.24 ? vec3(0.95, 0.3, 0.12) : vec3(0.35), ln);',
    '        c = mix(vec3(0.42, 0.44, 0.48), t, tile); c = mix(c, vec3(0.6), lod*0.5);',
    '        c = mix(c, alb, step(0.9, uv.y)); c = mix(c, vec3(0.95), step(0.93, uv.y)*step(uv.y, 0.97)*step(0.03*asp, p.x)*step(p.x, 0.2*asp));',
    '      } else if(vPar.z < 1.5){',
    '        float n = floor(asp*5.0) + 3.0, gx = uv.x*n, id = floor(gx), fx = fract(gx);',
    '        float hgt = 0.14 + 0.5*(id + 1.0)/n*(0.6 + 0.4*hash21(vec2(id, sd))) + 0.03*sin(uTime*0.9 + id);',
    '        float bar = step(0.2, fx)*step(fx, 0.8)*step(0.1, uv.y)*step(uv.y, 0.1 + hgt);',
    '        float ly = 0.3 + 0.42*uv.x + 0.07*sin(uv.x*13.0 + sd*9.0) + 0.04*sin(uv.x*31.0 + uTime*0.6);',
    '        float line = smoothstep(0.022, 0.006, abs(uv.y - ly));',
    '        float grid = step(abs(fract(uv.y*5.0) - 0.5), 0.02)*0.5;',
    '        c = vec3(0.012, 0.018, 0.03) + vec3(0.05, 0.06, 0.08)*grid + alb*bar*(0.35 + 0.65*uv.y/(0.1 + hgt)) + vec3(1.0, 0.96, 0.9)*line;',
    '        c = mix(c, alb*0.3 + 0.02, lod*0.6);',
    '      } else {',
    '        vec2 hc = vec2(0.5*asp, 0.6); float hd = smoothstep(0.17, 0.155, length(p - hc)), bd = smoothstep(1.0, 0.94, length((p - vec2(hc.x, 0.12))/vec2(0.34, 0.36)));',
    '        c = mix(alb*(0.5 + 0.5*uv.y) + 0.06, vec3(0.96, 0.82, 0.72), hd);',
    '        c = mix(c, vec3(0.93, 0.93, 0.95), bd*(1.0 - hd));',
    '        vec2 hg = vec2(p.x*9.0, uv.y*5.0 - uTime*0.35); float hh = hash21(floor(hg) + sd);',
    '        c = mix(c, vec3(1.0, 0.25, 0.4), step(0.72*asp, p.x)*step(0.74, hh)*smoothstep(0.32, 0.2, length(fract(hg) - 0.5))*smoothstep(0.95, 0.4, uv.y));',
    '        float ch = step(0.05*asp, p.x)*step(p.x, (0.3 + 0.25*hash21(vec2(floor(uv.y*14.0), sd + floor(uTime*0.5))))*asp)*step(uv.y, 0.36)*step(0.06, uv.y)*step(abs(fract(uv.y*14.0) - 0.5), 0.26);',
    '        c = mix(c, vec3(1.0), ch*0.75);',
    '        c = mix(c, vec3(1.0, 0.1, 0.12), step(0.05*asp, p.x)*step(p.x, 0.05*asp + 0.26)*step(0.86, uv.y)*step(uv.y, 0.94));',
    '      }',
    '      c *= em;',
    '    }',
    '    o = vec4(mix(c, fogCol(vd), fg*0.55)*OUTK, 1.0); return; }',
    '  if(kind == 3){',
    '    float pl = vPar.z > 0.0 ? 0.7 + 0.3*sin(uTime*vPar.z + vPar.y*6.283) : 1.0;',
    '    o = vec4(mix(alb*em*pl*mix(uEm, 1.0, step(1.95, em)), fogCol(vd), fg*0.55)*OUTK, 1.0); return; }',
    '  vec3 emis = vec3(0.0), refl = vec3(0.0); float rough = 0.6, spec = 0.05, ao = 1.0, cover = 0.0, wrap = 0.0; vec3 bounce = vec3(0.0);',
    '  vec2 duv = vec2(-1.0); float didx = 0.0;',
    '  bool top = abs(vLN.y) > 0.5, sx = abs(vLN.x) > 0.5;',
    '  float gnd = smoothstep(2.4, 3.7, vW.y);',
    '  if(kind == 1){',
    '    if(!top){',
    '      vec2 uv = sx ? vL.zy : vL.xy; float fw = sx ? fwL.z + fwL.y : fwL.x + fwL.y;',
    '      vec2 cs = vec2(vPar.z > 0.0 ? vPar.z : 3.4, vPar.w > 0.0 ? vPar.w : 4.0);',
    '      vec2 g = uv/cs + 0.5; vec2 id = floor(g), f = fract(g);',
    '      float sd = vPar.y, style = fract(sd*0.173);',
    '      float lod = smoothstep(0.35, 1.1, fw/min(cs.x, cs.y));',
    '      float e = clamp(fw/cs.x, 0.004, 0.2);',
    '      vec2 mw = style < 0.45 ? vec2(0.07, 0.16) : (style < 0.8 ? vec2(0.16, 0.3) : vec2(0.24, 0.36));',
    '      float win = smoothstep(mw.x-e, mw.x+e, f.x)*smoothstep(mw.x-e, mw.x+e, 1.0-f.x)*smoothstep(mw.y-e, mw.y+e, f.y)*smoothstep(0.1-e, 0.1+e, 1.0-f.y);',
    '      float wf = (1.0-2.0*mw.x)*(0.9-mw.y);',
    '      float rnd = hash21(id + sd*17.3 + (sx ? 3.7 : 0.0)), rowr = hash21(vec2(id.y*1.31, sd*3.1));',
    '      float litp = clamp(uLit*(style > 0.8 ? 1.5 : (style < 0.45 ? 0.75 : 1.0)), 0.0, 1.0);',
    '      float lit = step(1.0 - litp, mix(rnd, rowr, style < 0.45 ? 0.55 : 0.1));',
    '      float h2 = fract(rnd*7.31);',
    '      vec3 wc = h2 < 0.38 ? vec3(1.0, 0.8, 0.56) : (h2 < 0.72 ? vec3(1.0, 0.93, 0.84) : (h2 < 0.92 ? vec3(0.8, 0.9, 1.0) : vec3(1.0, 0.66, 0.36)));',
    '      float inten = 0.35 + 1.9*fract(rnd*13.7)*fract(rnd*13.7);',
    '      float inner = 0.55 + 0.45*smoothstep(0.0, 0.7, f.y) - 0.3*step(fract(rnd*5.3), 0.3)*smoothstep(0.5, 0.56, f.y);',
    '      inner *= 0.6 + 1.3*smoothstep(0.045, 0.0, abs(f.y - 0.8) - 0.015);',
    '      win *= 1.0 - step(0.45, style)*smoothstep(0.012 + e, 0.012, abs(f.x - 0.5))*(1.0 - lod);',
    '      win = mix(win, wf, lod); lit = mix(lit, litp, lod); wc = mix(wc, vec3(0.98, 0.76, 0.48), lod); inten = mix(inten*inner, 0.1 + 0.5*fract(sd*7.31 + 0.37), lod);',
    '      vec3 R = reflect(vd, N); R.y = abs(R.y);',
    '      float fr = 0.1 + 0.9*pow(1.0 - max(dot(N, V), 0.0), 4.0), night = clamp(uLit*2.0, 0.0, 1.0);',
    '      vec3 street = vec3(1.0, 0.62, 0.34)*uCity*exp(-max(vW.y, 0.0)/55.0);', // 거리에서 올라오는 불빛
    '      float dimw = (0.01 + 0.05*fract(rnd*3.7)*fract(rnd*9.1))*night*(1.0 - lod*0.4);', // 꺼진 창에 남은 희미한 실내 빛
    '      emis = wc*(inten*lit + dimw*(1.0 - lit))*win;',
    '      refl = (skyBase(R)*fr*1.15 + (uAmbSky*0.4 + street*0.4)*(0.3 + 0.7*fr) + alb*0.02)*win*(1.0-lit);',
    '      cover = win;',
    '      alb = alb*(0.9 + 0.5*hash21(vec2(id.y, sd))) + 0.008; rough = 0.38; spec = 0.22;',
    '      bounce = (street*1.5 + uAmbSky*0.7)*night;',
    '      if(vS.y > 46.0){', // 높은 건물의 왕관 조명과 모서리 라인 조명
    '        float hsh = fract(sd*0.719 + 0.13), topd = (0.5 - q.y)*vS.y, edx = (0.5 - abs(sx ? q.z : q.x))*(sx ? vS.z : vS.x);',
    '        if(hsh > 0.5) emis += mix(vec3(0.74, 0.87, 1.0), vec3(1.0, 0.8, 0.52), step(0.82, hsh))*exp(-topd/(2.0 + 5.0*fract(hsh*7.0)))*0.75*night;',
    '        if(fract(sd*0.377 + 0.2) > 0.68) emis += vec3(0.8, 0.9, 1.0)*smoothstep(0.45 + fw, 0.2, edx)*0.7*night*(1.0 - lod*0.5);',
    '      }',
    '    } else alb *= 0.6;',
    '    ao *= 0.6 + 0.4*gnd;',
    '  } else if(kind == 2){',
    '    float fq = vPar.z > 0.0 ? vPar.z : 5.4;',
    '    bool endf = abs(vLN.z) > 0.5;',
    '    float along = sx ? vL.z : vL.x;',
    '    float lodc = smoothstep(0.25, 0.9, (sx ? fwL.z : fwL.x)*fq);',
    '    if(!endf){',
    '      float ph = along*fq, s = sin(ph);',
    '      if(sx){',
    '        N = normalize(N + normalize(cross(vec3(0.0,1.0,0.0), N))*cos(ph)*(1.0 - smoothstep(0.55, 0.98, abs(s)))*0.6*(1.0-lodc));',
    '        float u = vLN.x > 0.0 ? 0.5 - q.z : 0.5 + q.z; duv = (vec2(u, q.y + 0.5) - vec2(0.07, 0.3))/vec2(0.5, 0.5); didx = vPar.w;',
    '      }',
    '      ao *= mix(0.8 + 0.2*smoothstep(-0.6, 0.6, s), 0.9, lodc);',
    '    } else {',
    '      float bars = max(smoothstep(0.014, 0.004, abs(abs(q.x) - 0.13)), smoothstep(0.014, 0.004, abs(abs(q.x) - 0.37)));',
    '      alb = mix(alb, vec3(0.42), bars*0.75*(1.0-lodc));',
    '      alb *= 1.0 - 0.5*smoothstep(0.012, 0.003, abs(q.x))*(1.0-lodc);',
    '      ao *= 1.0 - 0.16*smoothstep(0.1, 0.02, abs(fract(q.y*5.0 + 0.5) - 0.5))*(1.0-lodc);',
    '    }',
    '    float g1 = vnoise(vec2(along*2.3 + vPar.y*31.0, vL.y*0.35 + vPar.y*7.0));',
    '    float g2 = vnoise(vec2(along*0.45 + vPar.y*13.0, vL.y*0.8));',
    '    alb *= 0.7 + 0.4*g1;',
    '    alb = mix(alb, vec3(0.2, 0.075, 0.03), smoothstep(0.58, 0.9, g2)*smoothstep(0.1, -0.5, q.y)*0.65);',
    '    alb *= 1.0 - 0.3*max(smoothstep(0.47, 0.497, abs(q.z)), smoothstep(0.455, 0.495, abs(q.y)))*(1.0-lodc);',
    '    ao *= 0.55 + 0.45*gnd; rough = 0.5; spec = 0.06;',
    '  } else if(kind == 4){',
    '    vec2 gp = vW.xz; float n1 = fbm(gp*0.05), n2 = vnoise(gp*1.9);',
    '    alb *= (0.55 + 0.9*n1*n1*1.6)*(0.86 + 0.28*n2)*(0.8 + 0.4*vnoise(gp*0.31));',
    '    if(top){',
    '      if(vPar.w > 0.5){',
    '        float e = abs(vL.x - vPar.z), lw = max(fwL.x, 0.02);',
    '        float jt = min(abs(fract(e/8.0) - 0.5), abs(fract(vL.z/8.0) - 0.5))*8.0;',
    '        alb *= 1.0 - 0.3*smoothstep(0.06 + lw, 0.06, jt);',
    '        alb = mix(alb, vec3(0.75, 0.52, 0.06), smoothstep(0.16 + lw, 0.16, abs(e - 1.4))*0.8*(0.5 + 0.5*n2));',
    '        alb = mix(alb, vec3(0.62), max(smoothstep(0.12 + lw, 0.12, abs(e - 9.0)), smoothstep(0.12 + lw, 0.12, abs(e - 27.0)))*0.6*(0.4 + 0.6*n2));',
    '        alb = mix(alb, vec3(0.05, 0.045, 0.04), max(smoothstep(0.22 + lw, 0.22, abs(e - 3.0)), smoothstep(0.22 + lw, 0.22, abs(e - 33.0))));',
    '      }',
    '      float wet = uWet*smoothstep(0.42, 0.62, fbm(gp*0.03 + 3.1));',
    '      rough = mix(0.9, 0.1, wet); spec = mix(0.03, 0.5, wet); alb *= mix(1.0, 0.55, wet);',
    '      refl = skyBase(reflect(vd, N))*(0.02 + 0.98*pow(1.0 - max(dot(N, V), 0.0), 5.0))*wet*0.8;',
    '    } else alb *= 0.55*(0.55 + 0.45*smoothstep(-0.2, 1.6, vW.y));',
    '  } else if(kind == 5){',
    '    float y = vL.y, z = vL.z;',
    '    if(vLN.y > 0.7){ alb = vec3(0.075, 0.03, 0.022)*(0.8 + 0.4*vnoise(vL.xz*0.7)); rough = 0.8; }',
    '    else {',
    '      alb *= 0.8 + 0.3*vnoise(vec2(z*0.11, y*0.3 + 4.0));',
    '      alb = mix(alb, vec3(0.16, 0.06, 0.03), smoothstep(0.62, 0.95, vnoise(vec2(z*1.6, y*0.12)))*smoothstep(1.0, 9.0, y)*0.4);',
    '      alb = mix(alb, vec3(0.2, 0.03, 0.02), smoothstep(1.7, 1.55, y));',
    '      alb = mix(alb, vec3(0.6), smoothstep(0.12, 0.02, abs(y - 1.8))*0.9);',
    '      alb *= mix(0.5, 1.0, smoothstep(0.0, 0.9, y));',
    '      bool stb = vLN.x > 0.0;',
    '      vec2 a1 = vec2((stb ? 10.0 - z : z + 22.0)/32.0, (y - 2.2)/8.0);',
    '      vec2 a2 = vec2((stb ? -62.0 - z : z + 76.0)/14.0, (y - 6.6)/3.5);',
    '      bool inA = a1.x > 0.0 && a1.x < 1.0 && a1.y > 0.0 && a1.y < 1.0;',
    '      duv = inA ? a1 : a2; didx = inA ? 1.0 : 7.0;',
    '      rough = 0.42; spec = 0.09;',
    '    }',
    '  } else if(kind == 6){',
    '    alb *= 0.5 + 0.9*fbm(vW.xz*0.018 + vW.y*0.02); rough = 1.0; spec = 0.0;',
    '  } else if(kind == 7){',
    '    vec2 uv = sx ? vL.zy : (top ? vL.xz : vL.xy);',
    '    if(vPar.z > 0.5){', // 선반에 진열된 상품
    '      vec2 g = uv/vec2(0.3, 0.46) + 0.5; vec2 id = floor(g), f = fract(g); float h = hash21(id + vPar.y*7.0), h2 = hash21(vec2(id.y*1.7, floor(id.x/3.0 + hash21(vec2(id.y, vPar.y))*3.0)) + vPar.y);',
    '      vec3 pc = 0.5 + 0.5*cos(6.283*(h2 + vec3(0.0, 0.33, 0.67)));',
    '      alb = mix(vec3(0.74, 0.72, 0.68), pc, 0.42)*(0.5 + 0.45*fract(h2*7.7))*(0.9 + 0.2*h);',
    '      alb = mix(alb, vec3(0.82), step(f.y, 0.09));',
    '      float lodp = smoothstep(0.3, 1.0, fwidth(g.x) + fwidth(g.y));',
    '      alb *= mix(smoothstep(0.0, 0.1, min(f.x, 1.0 - f.x))*smoothstep(0.0, 0.06, f.y)*(0.45 + 0.55*smoothstep(1.0, 0.72, f.y)), 0.7, lodp);',
    '      if(top) alb = vec3(0.5);',
    '      rough = 0.45; spec = 0.08;',
    '    } else {',
    '    vec2 g = uv/vec2(0.72, 0.6) + 0.5; vec2 id = floor(g), f = fract(g);',
    '    alb *= 0.75 + 0.5*hash21(id + vPar.y);',
    '    alb *= 0.45 + 0.55*smoothstep(0.0, 0.035, min(min(f.x, 1.0-f.x)*0.72, min(f.y, 1.0-f.y)*0.6));',
    '    alb = mix(alb, alb*1.5 + 0.03, smoothstep(0.07, 0.05, abs(f.x - 0.5))*0.5);',
    '    rough = 0.9; spec = 0.01; }',
    '  } else if(kind == 9){', // 실내 마감: 윗면은 광택 있는 바닥재(줄눈), 나머지는 깨끗한 벽
    '    if(top && vLN.y > 0.0){',
    '      if(vPar.z > 0.0){ vec2 g = vL.xz/vPar.z; vec2 f = abs(fract(g) - 0.5); float lw = fwidth(g.x) + fwidth(g.y);',
    '        alb *= 1.0 - 0.2*smoothstep(0.485 - lw, 0.498, max(f.x, f.y))*smoothstep(0.5, 0.1, lw);',
    '        alb *= 0.95 + 0.1*hash21(floor(g) + vPar.y); }',
    '      rough = 0.14; spec = 0.5;',
    '    } else { rough = 0.75; spec = 0.03; }',
    '  } else if(kind == 10){', // 상점 전면: 불 켜진 쇼윈도와 간판 띠
    '    if(!top){',
    '      vec2 uv = sx ? vL.zy : vL.xy; float bw = vPar.z > 0.0 ? vPar.z : 6.0;',
    '      float gx = uv.x/bw + 0.5, id = floor(gx), fx = fract(gx), fy = q.y + 0.5, h = hash21(vec2(id, vPar.y*3.7 + (sx ? 1.3 : 0.0)));',
    '      float e = fwidth(gx)*1.5 + 0.003, lod = smoothstep(0.03, 0.14, fwidth(gx));',
    '      float inx = smoothstep(0.04 - e, 0.04 + e, fx)*smoothstep(0.04 - e, 0.04 + e, 1.0 - fx);',
    '      float win = inx*step(0.04, fy)*step(fy, 0.7), band = step(0.75, fy)*step(fy, 0.93);',
    '      vec3 hue = 0.5 + 0.5*cos(6.283*(h + vec3(0.0, 0.33, 0.67)));',
    '      float fxw = (fx - 0.04)/0.92, fyw = (fy - 0.04)/0.66, cx = fxw*4.0, ci = floor(cx), cf = fract(cx), ch = hash21(vec2(ci + id*7.0, vPar.y + (sx ? 2.0 : 0.0)));',
    '      vec3 wallc = mix(vec3(1.0, 0.87, 0.7), hue, 0.16), inside = wallc*(0.3 + 0.7*fyw);',
    '      inside += vec3(1.0, 0.95, 0.85)*smoothstep(0.03, 0.0, abs(fyw - 0.93))*0.9;',
    '      if(ch < 0.42){',
    '        vec2 pg = vec2(cf*5.0, fyw*8.0); float ph = hash21(floor(pg) + ci + id*3.0);',
    '        vec3 pc = mix(vec3(0.86, 0.8, 0.72), 0.5 + 0.5*cos(6.283*(ph + vec3(0.0, 0.33, 0.67))), 0.4);',
    '        inside = mix(inside, pc*(0.2 + 0.6*step(0.2, fract(pg.y))), step(0.1, cf)*step(cf, 0.9)*step(fyw, 0.62)*step(0.05, fyw));',
    '      } else if(ch < 0.8){',
    '        float body = step(abs(cf - 0.5), 0.11)*step(0.03, fyw)*step(fyw, 0.36) + step(length(vec2((cf - 0.5)*1.84, (fyw - 0.405)*4.36)), 0.13);',
    '        inside = mix(inside, mix(vec3(0.03), hue, 0.2)*0.6, clamp(body, 0.0, 1.0));',
    '      }',
    '      inside *= 0.55 + 0.45*smoothstep(0.0, 0.07, fyw); inside *= 1.0 - 0.75*step(cf, 0.035)*step(0.5, ci);',
    '      inside = mix(inside, wallc*0.7, lod);',
    '      float lt = step(0.42, hash21(vec2(floor(fx*18.0), id + 9.0)))*step(0.22, fx)*step(fx, 0.78)*step(abs(fy - 0.84), 0.04)*(1.0 - lod);',
    '      vec3 sg = mix(h > 0.45 ? hue*0.5 : vec3(0.015), vec3(1.0, 0.95, 0.88)*1.4, lt);',
    '      float pw = (em > 0.0 ? em : 1.0)*mix(0.5, 1.0, uEm);',
    '      emis = (inside*win*(0.75 + 0.5*h) + sg*band*inx)*pw; em = 0.0;',
    '      cover = max(win, band*inx);',
    '    } else alb *= 0.6;',
    '    ao *= 0.7 + 0.3*gnd;',
    '  } else if(kind == 12){', // 사람: 옷·피부(부드럽게 감기는 빛)
    '    rough = 0.92; spec = 0.012; wrap = 0.45;',
    '  } else {',
    '    alb *= 0.82 + 0.3*vnoise(vW.xz*0.8 + vW.y*0.9); ao *= 0.6 + 0.4*gnd; rough = 0.55;',
    '  }',
    '  alb = mix(alb, vec3(0.78, 0.78, 0.75), decal(duv, didx)*0.9);',
    '  vec3 dif = mix(uAmbGnd, uAmbSky, N.y*0.5 + 0.5)*ao + bounce;',
    '  float nk = max(dot(N, uKeyDir), 0.0), shin = mix(180.0, 6.0, rough), sn = spec*(shin + 8.0)*0.04;',
    '  dif += uKeyCol*nk;',
    '  vec3 spc = uKeyCol*pow(max(dot(N, normalize(uKeyDir + V)), 0.0), shin)*sn*step(0.001, nk);',
    '  dif += uLamp*exp(-max(vW.y - 2.0, 0.0)/45.0)*(0.35 + 0.65*max(N.y, 0.0))*ao;',
    '  for(int i = 0; i < uNL; i++){',
    '    vec3 Lv = uPL[i].xyz - vW; float d2 = dot(Lv, Lv), r2 = uPL[i].w*uPL[i].w, ind = uPL[i].w < 0.0 ? smoothstep(6.7, 5.7, Lv.y) : 1.0;',
    '    if(d2 < r2){',
    '      float w = 1.0 - d2/r2; Lv *= inversesqrt(d2);',
    '      float at = w*w/(1.0 + d2/(r2*0.03))*smoothstep(-0.25, 0.3, Lv.y)*ind, nl = max((dot(N, Lv) + wrap)/(1.0 + wrap), 0.0);',
    '      dif += uPC[i]*at*nl*mix(0.6, 1.0, ao);',
    '      spc += uPC[i]*at*pow(max(dot(N, normalize(Lv + V)), 0.0), shin)*sn*step(0.001, nl);',
    '    }',
    '  }',
    '  vec3 col = (alb*dif + spc)*(1.0 - cover) + emis + refl + alb*em;',
    '  o = vec4(mix(col, fogCol(vd), fg)*OUTK, 1.0); }'
  ].join('\n');

  SRC.vsGlow = [
    'layout(location=0) in vec3 aPos; layout(location=1) in vec3 aCol; layout(location=2) in vec3 aPar;',
    'uniform mat4 uVP; uniform vec3 uCam; uniform float uPx, uTime, uFog, uGain, uClip; out vec3 vCol;',
    'void main(){',
    '  float d = length(aPos - uCam); vec3 p = aPos + (uCam - aPos)/max(d, 1.0)*min(1.6, d*0.2);',
    '  vec4 c = uVP*vec4(p, 1.0); gl_Position = c;',
    '  float ps = aPar.x*uPx/max(c.w, 0.5), sz = clamp(ps, 2.5, 150.0);',
    '  float ph = fract(uTime*0.25 + aPar.z);',
    '  float k = aPar.y > 1.5 ? smoothstep(0.0, 0.02, ph)*smoothstep(0.16, 0.1, ph) : (aPar.y > 0.5 ? 0.15 + 0.85*smoothstep(0.35, 0.5, abs(fract(uTime*0.45 + aPar.z) - 0.5)*2.0) : 0.93 + 0.07*sin(uTime*2.3 + aPar.z*40.0));',
    '  gl_PointSize = sz;',
    '  if(aPos.y < uClip) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);',
    '  vCol = aCol*k*exp(-d*uFog*0.45)*uGain*max(min(1.0, ps*ps/(sz*sz)), 0.12); }'
  ].join('\n');
  SRC.fsGlow = 'in vec3 vCol; out vec4 o; void main(){ vec2 q = gl_PointCoord*2.0-1.0; float r2 = dot(q,q);' +
    ' float a = (exp(-r2*13.0) + exp(-r2*2.6)*0.035) * smoothstep(1.0, 0.55, r2); o = vec4(vCol*a*OUTK*0.85, 0.0); }';

  SRC.vsBeam = [
    'layout(location=0) in vec2 aQ; layout(location=1) in vec4 iA; layout(location=2) in vec4 iB; layout(location=3) in vec4 iC;',
    'uniform mat4 uVP; uniform vec3 uCam; out vec2 vQ; out vec4 vCol;',
    'void main(){ vec3 mid = mix(iA.xyz, iB.xyz, aQ.y); vec3 side = normalize(cross(iB.xyz - iA.xyz, uCam - mid));',
    '  vQ = aQ; vCol = iC; gl_Position = uVP*vec4(mid + side*aQ.x*mix(iA.w, iB.w, aQ.y), 1.0); }'
  ].join('\n');
  SRC.fsBeam = 'in vec2 vQ; in vec4 vCol; out vec4 o; void main(){ float a = pow(max(1.0-abs(vQ.x), 0.0), 2.2)*pow(clamp(1.0-vQ.y, 0.0, 1.0), 1.4)*vCol.a; o = vec4(vCol.rgb*a*OUTK, 0.0); }';

  SRC.vsShadow = [
    'layout(location=0) in vec2 aQ; layout(location=1) in vec4 iA; layout(location=2) in vec3 iB;',
    'uniform mat4 uVP; out vec2 vU; out vec4 vH;',
    'void main(){ float sr = iB.z > 1.0 ? 0.4 : 1.6; vec2 h = iB.xy + sr; vec2 l = aQ*h; float c = cos(iA.w), s = sin(iA.w);',
    '  vU = l; vH = vec4(iB.xy, iB.z > 1.0 ? iB.z - 1.0 : iB.z, sr); gl_Position = uVP*vec4(iA.x + c*l.x + s*l.y, iA.y, iA.z - s*l.x + c*l.y, 1.0); }'
  ].join('\n');
  SRC.fsShadow = 'in vec2 vU; in vec4 vH; out vec4 o; void main(){ float d = length(max(abs(vU) - vH.xy, 0.0))/vH.w;' +
    ' o = vec4(vec3(1.0 - vH.z*(1.0 - smoothstep(0.0, 1.0, d))), 1.0); }';

  SRC.vsRib = 'layout(location=0) in vec4 aA; layout(location=1) in vec2 aB; uniform mat4 uVP; uniform float uW; out vec2 vS;' +
    'void main(){ vec3 p = vec3(aA.x + aA.z*aB.x*uW, 0.4, aA.y + aA.w*aB.x*uW); vS = aB; gl_Position = uVP*vec4(p,1.0); }';
  SRC.fsRib = 'in vec2 vS; out vec4 o; uniform vec3 uCol; uniform float uA, uDash, uTime;' +
    'void main(){ float e = pow(max(1.0-abs(vS.x), 0.0), 1.4); float ds = smoothstep(0.42, 0.5, abs(fract(vS.y/uDash - uTime*0.3)-0.5)+0.25);' +
    ' o = vec4(uCol*(0.12 + 0.88*ds)*e*uA*OUTK, 0.0); }';

  /* 후처리 */
  SRC.vsPost = 'layout(location=0) in vec2 aP; out vec2 vU; void main(){ vU = aP*0.5 + 0.5; gl_Position = vec4(aP, 0.0, 1.0); }';
  SRC.fsBright = 'in vec2 vU; out vec4 o; uniform sampler2D uT; uniform vec2 uPx;' +
    'vec3 tp(vec2 d){ vec3 c = texture(uT, vU + d*uPx).rgb/OUTK; return c/(1.0 + max(c.r, max(c.g, c.b))*0.25); }' +
    'void main(){ vec3 c = (tp(vec2(-1.0,-1.0)) + tp(vec2(1.0,-1.0)) + tp(vec2(-1.0,1.0)) + tp(vec2(1.0,1.0)))*0.25;' +
    ' float l = max(c.r, max(c.g, c.b)); c /= max(1.0 - l*0.25, 0.05); l = max(c.r, max(c.g, c.b));' +
    ' float k = max(l - 1.05, 0.0); o = vec4(min(c*(k*k/(k + 0.9))/max(l, 1e-4), vec3(BMAX*0.6)), 1.0); }';
  SRC.fsDown = 'in vec2 vU; out vec4 o; uniform sampler2D uT; uniform vec2 uPx;' +
    'void main(){ vec3 c = texture(uT, vU).rgb*4.0 + texture(uT, vU + uPx).rgb + texture(uT, vU - uPx).rgb + texture(uT, vU + vec2(uPx.x, -uPx.y)).rgb + texture(uT, vU + vec2(-uPx.x, uPx.y)).rgb; o = vec4(c*0.125, 1.0); }';
  SRC.fsUp = 'in vec2 vU; out vec4 o; uniform sampler2D uT, uAdd; uniform vec2 uPx; uniform float uK;' +
    'void main(){ vec3 c = texture(uT, vU + vec2(-2.0, 0.0)*uPx).rgb + texture(uT, vU + vec2(2.0, 0.0)*uPx).rgb + texture(uT, vU + vec2(0.0, -2.0)*uPx).rgb + texture(uT, vU + vec2(0.0, 2.0)*uPx).rgb' +
    ' + (texture(uT, vU + vec2(-1.0, 1.0)*uPx).rgb + texture(uT, vU + vec2(1.0, 1.0)*uPx).rgb + texture(uT, vU + vec2(-1.0, -1.0)*uPx).rgb + texture(uT, vU + vec2(1.0, -1.0)*uPx).rgb)*2.0;' +
    ' o = vec4(c/12.0*uK + texture(uAdd, vU).rgb, 1.0); }';
  SRC.fsFinal = [
    'in vec2 vU; out vec4 o; uniform sampler2D uT, uBloom; uniform float uExpo, uBloomK, uMotion; uniform vec2 uRes;',
    'vec3 aces(vec3 x){ return clamp((x*(2.51*x + 0.03))/(x*(2.43*x + 0.59) + 0.14), 0.0, 1.0); }',
    'void main(){',
    '  vec2 c = vU - 0.5; float r2 = dot(c, c);',
    '  vec3 col = vec3(texture(uT, 0.5 + c*(1.0 + r2*0.002)).r, texture(uT, vU).g, texture(uT, 0.5 + c*(1.0 - r2*0.002)).b);', // 가장자리 색 번짐
    // 이동할 때의 방사형 잔상: 표본 간격이 약 1.5px 을 넘지 않게 길이를 제한해, 창틀·외곽선이 여러 겹으로 갈라져 보이지 않게 함
    '  if(uMotion > 0.01){',
    '    float px = length(c*uRes), len = min(px*uMotion*0.022*(0.3 + r2*3.0), 16.0);',
    '    vec2 d = c/max(px, 1.0)*len; vec3 acc = vec3(0.0);',
    '    for(int i = 0; i < 12; i++) acc += texture(uT, vU + d*((float(i) + 0.5)/12.0 - 0.5)).rgb;',
    '    col = mix(col, acc/12.0, smoothstep(0.01, 0.2, uMotion));',
    '  }',
    '  col = col/OUTK + texture(uBloom, vU).rgb*uBloomK;',
    '  col *= uExpo * (1.0 - smoothstep(0.14, 0.9, r2)*0.36);',
    '  col = aces(col);',
    '  col = mix(col, col*col*(3.0 - 2.0*col), 0.06);',
    '  col = col*0.985 + vec3(0.0035, 0.0045, 0.0065);', // 공기 중에 퍼진 빛: 가장 어두운 곳을 아주 조금 띄움
    '  col = pow(col, vec3(1.0/2.2));',
    '  o = vec4(col, 1.0); }'
  ].join('\n');
  /* 시간 누적 안티에일리어싱: 픽셀 안의 네 자리를 돌아가며 그린 최근 네 프레임을 똑같은 비중으로 평균 내고(그래서 자리 흔듦 자체는 보이지 않음)
     이전 결과와 한 번 더 섞어, 천천히 흔들리는 카메라에서 가는 선이 계단처럼 끊기며 떨리는 것을 없앰.
     상하좌우 이웃의 색 범위로 제한해 움직이는 사람·화면의 잔상을 막음. uW 는 지난 세 프레임의 비중(카메라가 움직이면 0) */
  SRC.fsTaa = [
    'in vec2 vU; out vec4 o; uniform sampler2D uT, uF1, uF2, uF3, uHist; uniform vec2 uPx; uniform vec3 uW; uniform float uKeep;',
    'vec3 av(vec2 u){ return (textureLod(uT, u, 0.0).rgb + textureLod(uF1, u, 0.0).rgb*uW.x + textureLod(uF2, u, 0.0).rgb*uW.y + textureLod(uF3, u, 0.0).rgb*uW.z)/(1.0 + uW.x + uW.y + uW.z); }',
    'void main(){',
    '  if(uW.x <= 0.0){ o = vec4(textureLod(uT, vU, 0.0).rgb, 1.0); return; }',
    '  vec3 c = av(vU);',
    '  if(uKeep > 0.0){',
    '    vec3 lo = c, hi = c, s;',
    '    s = av(vU + vec2(uPx.x, 0.0)); lo = min(lo, s); hi = max(hi, s); s = av(vU - vec2(uPx.x, 0.0)); lo = min(lo, s); hi = max(hi, s);',
    '    s = av(vU + vec2(0.0, uPx.y)); lo = min(lo, s); hi = max(hi, s); s = av(vU - vec2(0.0, uPx.y)); lo = min(lo, s); hi = max(hi, s);',
    '    c = mix(c, clamp(textureLod(uHist, vU, 0.0).rgb, lo, hi), uKeep);',
    '  }',
    '  o = vec4(c, 1.0); }'
  ].join('\n');
  SRC.fsOut = 'in vec2 vU; out vec4 o; uniform sampler2D uT; uniform float uTime; void main(){' +
    ' float gr = fract(sin(dot(gl_FragCoord.xy + fract(uTime)*91.7, vec2(12.9898, 78.233)))*43758.5453) - 0.5;' +
    ' o = vec4(textureLod(uT, vU, 0.0).rgb + gr*0.014, 1.0); }';
  G.SRC = SRC;

  /* ───────── GL 도우미 ───────── */
  var gl, HEAD = '';
  G.setGL = function (g, hdr) { gl = g; HEAD = '#version 300 es\nprecision highp float;\nprecision highp int;\n#define NL 24\n#define OUTK ' + (hdr ? '1.0' : '0.25') + '\n#define BMAX ' + (hdr ? '24.0' : '1.0') + '\n'; };
  function compile(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, HEAD + src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + '\n' + src.slice(0, 160));
    return s;
  }
  G.program = function (vs, fs) {
    var p = gl.createProgram(); gl.attachShader(p, compile(gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS), i;
    for (i = 0; i < n; i++) { var info = gl.getActiveUniform(p, i), nm = info.name.replace(/\[0\]$/, ''); u[nm] = gl.getUniformLocation(p, info.name); }
    return { p: p, u: u };
  };
  function makeMesh(arr) { var vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); return { vbo: vbo, count: arr.length / 6 }; }
  function tri(a, v) { for (var i = 0; i < v.length; i++) a.push(v[i]); }
  G.boxMesh = function () {
    var a = [], F = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    F.forEach(function (n) {
      var u = n[0] ? [0, 1, 0] : [1, 0, 0], v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
      [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(function (c) {
        a.push((n[0] + u[0] * c[0] + v[0] * c[1]) / 2, (n[1] + u[1] * c[0] + v[1] * c[1]) / 2, (n[2] + u[2] * c[0] + v[2] * c[1]) / 2, n[0], n[1], n[2]);
      });
    });
    return makeMesh(a);
  };
  G.cylMesh = function (cone) {
    var a = [], N = 18, i;
    for (i = 0; i < N; i++) {
      var a0 = i / N * 2 * PI, a1 = (i + 1) / N * 2 * PI, c0 = Math.cos(a0) / 2, s0 = Math.sin(a0) / 2, c1 = Math.cos(a1) / 2, s1 = Math.sin(a1) / 2;
      if (cone) {
        var am = (a0 + a1) / 2, nx = Math.cos(am) * 0.9, nz = Math.sin(am) * 0.9;
        tri(a, [c0, -0.5, s0, c0 * 2 * 0.9, 0.45, s0 * 2 * 0.9, c1, -0.5, s1, c1 * 2 * 0.9, 0.45, s1 * 2 * 0.9, 0, 0.5, 0, nx, 0.45, nz]);
      } else {
        tri(a, [c0, -0.5, s0, c0 * 2, 0, s0 * 2, c1, -0.5, s1, c1 * 2, 0, s1 * 2, c1, 0.5, s1, c1 * 2, 0, s1 * 2]);
        tri(a, [c0, -0.5, s0, c0 * 2, 0, s0 * 2, c1, 0.5, s1, c1 * 2, 0, s1 * 2, c0, 0.5, s0, c0 * 2, 0, s0 * 2]);
        tri(a, [0, 0.5, 0, 0, 1, 0, c0, 0.5, s0, 0, 1, 0, c1, 0.5, s1, 0, 1, 0]);
      }
      tri(a, [0, -0.5, 0, 0, -1, 0, c0, -0.5, s0, 0, -1, 0, c1, -0.5, s1, 0, -1, 0]);
    }
    return makeMesh(a);
  };
  G.sphMesh = function () {
    var a = [], ST = 12, SL = 22, i, j;
    function pt(i, j) { var th = i / ST * PI, ph = j / SL * 2 * PI, x = Math.sin(th) * Math.cos(ph), y = Math.cos(th), z = Math.sin(th) * Math.sin(ph); return [x / 2, y / 2, z / 2, x, y, z]; }
    for (i = 0; i < ST; i++) for (j = 0; j < SL; j++) {
      var p0 = pt(i, j), p1 = pt(i + 1, j), p2 = pt(i + 1, j + 1), p3 = pt(i, j + 1);
      tri(a, p0); tri(a, p1); tri(a, p2); tri(a, p0); tri(a, p2); tri(a, p3);
    }
    return makeMesh(a);
  };
  /* 컨테이너선 선체: 뱃머리(−Z)가 뾰족하고 위로 벌어지는 실제 선형을 단면으로 이어 만듦. 수면이 y=0 */
  G.HULL = { len: 180, hb: 14, top: 10.5, bot: -3.2 };
  G.hullMesh = function () {
    var H = G.HULL, a = [], NZ = 56, NY = 8, i, j, bowL = 0.25, sternL = 0.1;
    function S(t, v) { // t: 0 뱃머리 → 1 선미, v: 0 바닥 → 1 갑판
      var wl, tp, k;
      if (t < bowL) { k = Math.max(0, t / bowL); wl = Math.pow(Math.sin(k * PI / 2), 0.9); tp = Math.pow(Math.sin(k * PI / 2), 0.52); }
      else if (t > 1 - sternL) { k = Math.max(0, (1 - t) / sternL); wl = mix(0.55, 1, Math.sin(k * PI / 2)); tp = mix(0.84, 1, Math.sin(k * PI / 2)); }
      else { wl = 1; tp = 1; }
      var w = mix(wl, tp, Math.pow(v, 1.6)) * (0.78 + 0.22 * Math.min(1, v * 3.2));
      var rake = t < bowL ? Math.pow(1 - t / bowL, 2) : 0;
      return [H.hb * w, mix(H.bot, H.top + rake * 3.2, v), (t - 0.5) * H.len - rake * 7 * v];
    }
    function nrm(t, v, sg) {
      var e = 0.004, p0 = S(Math.max(0, t - e), v), p1 = S(Math.min(1, t + e), v), q0 = S(t, Math.max(0, v - e)), q1 = S(t, Math.min(1, v + e));
      var tz = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], tv = [q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]];
      var n = G.norm3([tv[1] * tz[2] - tv[2] * tz[1], tv[2] * tz[0] - tv[0] * tz[2], tv[0] * tz[1] - tv[1] * tz[0]]);
      if (n[0] < 0) n = [-n[0], -n[1], -n[2]];
      return [n[0] * sg, n[1], n[2]];
    }
    function vtx(t, v, sg) { var p = S(t, v), n = nrm(t, v, sg); return [p[0] * sg, p[1], p[2], n[0], n[1], n[2]]; }
    for (var sg = -1; sg <= 1; sg += 2) for (i = 0; i < NZ; i++) for (j = 0; j < NY; j++) {
      var t0 = i / NZ, t1 = (i + 1) / NZ, v0 = j / NY, v1 = (j + 1) / NY;
      var A = vtx(t0, v0, sg), B = vtx(t1, v0, sg), Cc = vtx(t1, v1, sg), Dd = vtx(t0, v1, sg);
      tri(a, A); tri(a, B); tri(a, Cc); tri(a, A); tri(a, Cc); tri(a, Dd);
    }
    for (i = 0; i < NZ; i++) { // 갑판
      var pa = S(i / NZ, 1), pb = S((i + 1) / NZ, 1);
      tri(a, [-pa[0], pa[1], pa[2], 0, 1, 0, pa[0], pa[1], pa[2], 0, 1, 0, pb[0], pb[1], pb[2], 0, 1, 0]);
      tri(a, [-pa[0], pa[1], pa[2], 0, 1, 0, pb[0], pb[1], pb[2], 0, 1, 0, -pb[0], pb[1], pb[2], 0, 1, 0]);
    }
    for (j = 0; j < NY; j++) { // 선미 판
      var s0 = S(1, j / NY), s1 = S(1, (j + 1) / NY);
      tri(a, [-s0[0], s0[1], s0[2], 0, 0, 1, s0[0], s0[1], s0[2], 0, 0, 1, s1[0], s1[1], s1[2], 0, 0, 1]);
      tri(a, [-s0[0], s0[1], s0[2], 0, 0, 1, s1[0], s1[1], s1[2], 0, 0, 1, -s1[0], s1[1], s1[2], 0, 0, 1]);
    }
    return makeMesh(a);
  };

  /* 인스턴스 묶음: 같은 모양을 한 번에 그림 (행렬 16 + 색·발광 4 + 재질 값 4) */
  var IST = 24;
  function Batch(mesh, dyn) {
    this.mesh = mesh; this.dyn = dyn; this.cap = 256; this.data = new Float32Array(this.cap * IST); this.n = 0; this.gpu = 0;
    this.buf = gl.createBuffer(); this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vbo);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    for (var c = 0; c < 6; c++) { gl.enableVertexAttribArray(2 + c); gl.vertexAttribPointer(2 + c, 4, gl.FLOAT, false, IST * 4, c * 16); gl.vertexAttribDivisor(2 + c, 1); }
    gl.bindVertexArray(null);
  }
  Batch.prototype.push = function (m, col, em, kind, seed, p1, p2) {
    if (this.n >= this.cap) { this.cap *= 2; var d = new Float32Array(this.cap * IST); d.set(this.data); this.data = d; }
    var o = this.n * IST, a = this.data; a.set(m, o);
    a[o + 16] = col[0]; a[o + 17] = col[1]; a[o + 18] = col[2]; a[o + 19] = em;
    a[o + 20] = kind; a[o + 21] = seed; a[o + 22] = p1; a[o + 23] = p2; this.n++;
  };
  Batch.prototype.upload = function () {
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    if (this.gpu < this.cap) { gl.bufferData(gl.ARRAY_BUFFER, this.data, this.dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); this.gpu = this.cap; }
    else if (this.n) gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data, 0, this.n * IST);
  };
  Batch.prototype.draw = function () { if (!this.n) return; gl.bindVertexArray(this.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, this.mesh.count, this.n); };
  G.Batch = Batch;

  /* 단순 버퍼 (불빛·광선·그림자 등) */
  function Stream(stride, dyn) { this.s = stride; this.cap = 256; this.data = new Float32Array(this.cap * stride); this.n = 0; this.gpu = 0; this.dyn = dyn; this.buf = gl.createBuffer(); this.vao = gl.createVertexArray(); }
  Stream.prototype.push = function () {
    if (this.n >= this.cap) { this.cap *= 2; var d = new Float32Array(this.cap * this.s); d.set(this.data); this.data = d; }
    var o = this.n * this.s; for (var i = 0; i < this.s; i++) this.data[o + i] = arguments[i]; this.n++;
  };
  Stream.prototype.layout = function (sizes, quad) {
    gl.bindVertexArray(this.vao); var loc = 0, off = 0, i;
    if (quad) { gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0); loc = 1; }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    for (i = 0; i < sizes.length; i++) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, sizes[i], gl.FLOAT, false, this.s * 4, off * 4); if (quad) gl.vertexAttribDivisor(loc, 1); loc++; off += sizes[i]; }
    gl.bindVertexArray(null); return this;
  };
  Stream.prototype.upload = function () {
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    if (this.gpu < this.cap) { gl.bufferData(gl.ARRAY_BUFFER, this.data, this.dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); this.gpu = this.cap; }
    else if (this.n) gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data, 0, this.n * this.s);
  };
  G.Stream = Stream;

  /* 만들기 도우미: 부모 좌표계를 쌓아 가며 부품을 놓음 */
  var E = {};
  function Builder(set) { this.set = set; this.st = [G.m4()]; this.tmp = new Float32Array(16); this.loc = new Float32Array(16); }
  Builder.prototype.top = function () { return this.st[this.st.length - 1]; };
  Builder.prototype.push = function (m) { this.st.push(mul(this.top(), m)); return this; };
  Builder.prototype.pop = function () { this.st.pop(); return this; };
  Builder.prototype.reset = function () { this.st.length = 1; return this; };
  Builder.prototype.add = function (mesh, x, y, z, sx, sy, sz, col, o) {
    o = o || E; trs(x, y, z, o.ry || 0, o.rx || 0, o.rz || 0, sx, sy, sz, this.loc); mul(this.top(), this.loc, this.tmp);
    this.set[mesh].push(this.tmp, col, o.em || 0, o.kind || 0, o.seed || 0, o.p1 || 0, o.p2 || 0);
  };
  Builder.prototype.rod = function (x0, y0, z0, x1, y1, z1, t, col, o) { // 두 점을 잇는 가는 부재(버팀대·로프)
    var dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, len = Math.hypot(dx, dy, dz) || 1;
    o = o || E; trs((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.atan2(dx, dz), -Math.asin(dy / len), 0, t, t, len, this.loc); mul(this.top(), this.loc, this.tmp);
    this.set.box.push(this.tmp, col, o.em || 0, o.kind || 0, o.seed || 0, 0, 0);
  };
  Builder.prototype.pt = function (x, y, z) { return xf(this.top(), x, y, z); };
  G.Builder = Builder;

  /* ───────── 그리는 대상(프레임버퍼)과 후처리 ───────── */
  var T = { w: 0, h: 0, bloom: [] }, HDR = false, P = {}, fsVao;
  function mkTex(w, h, mip, ldr) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, mip ? Math.max(1, Math.floor(Math.log2(Math.max(w, h))) - 2) : 1, HDR && !ldr ? gl.RGBA16F : gl.RGBA8, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  function mkFbo(tex, w, h, depth) {
    var f = gl.createFramebuffer(), rb = null; gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    if (depth) { rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb); }
    return { f: f, t: tex, rb: rb, w: w, h: h };
  }
  function kill(o) { if (!o) return; if (o.f) gl.deleteFramebuffer(o.f); if (o.t) gl.deleteTexture(o.t); if (o.rb) gl.deleteRenderbuffer(o.rb); if (o.rb2) gl.deleteRenderbuffer(o.rb2); }
  G.initPost = function (hdr) {
    HDR = hdr;
    P.bright = G.program(SRC.vsPost, SRC.fsBright); P.down = G.program(SRC.vsPost, SRC.fsDown); P.fin = G.program(SRC.vsPost, SRC.fsFinal); P.taa = G.program(SRC.vsPost, SRC.fsTaa); P.out = G.program(SRC.vsPost, SRC.fsOut);
    var v = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    fsVao = gl.createVertexArray(); gl.bindVertexArray(fsVao); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0); gl.bindVertexArray(null);
    G.fsVao = fsVao;
  };
  G.resizeTargets = function (w, h, samples, reflDiv) {
    if (T.w === w && T.h === h && T.samples === samples && T.reflDiv === reflDiv) return T;
    kill(T.ms); kill(T.scene); (T.fr || []).forEach(kill); kill(T.h0); kill(T.h1); kill(T.refl); T.bloom.forEach(kill); T.bloom = [];
    T.w = w; T.h = h; T.samples = samples; T.reflDiv = reflDiv; T.ms = null;
    T.scene = mkFbo(mkTex(w, h), w, h, !samples);
    T.fr = [0, 1, 2, 3].map(function () { return mkFbo(mkTex(w, h, false, true), w, h, false); }); T.wt = [0, 0, 0]; T.drawn = false; T.h0 = mkFbo(mkTex(w, h), w, h, false); T.h1 = mkFbo(mkTex(w, h), w, h, false);
    if (samples) {
      var f = gl.createFramebuffer(), c = gl.createRenderbuffer(), d = gl.createRenderbuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, HDR ? gl.RGBA16F : gl.RGBA8, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c);
      gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
      T.ms = { f: f, rb: c, rb2: d };
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { kill(T.ms); T.ms = null; kill(T.scene); T.scene = mkFbo(mkTex(w, h), w, h, true); T.samples = samples; }
    }
    var rw = Math.max(2, Math.round(w / reflDiv)), rh = Math.max(2, Math.round(h / reflDiv));
    T.refl = mkFbo(mkTex(rw, rh, true), rw, rh, true);
    var bw = w, bh = h, i;
    for (i = 0; i < 6; i++) { bw = Math.max(2, bw >> 1); bh = Math.max(2, bh >> 1); T.bloom.push(mkFbo(mkTex(bw, bh), bw, bh, false)); if (bw <= 8 || bh <= 8) break; }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return T;
  };
  G.bindScene = function () { gl.bindFramebuffer(gl.FRAMEBUFFER, T.ms ? T.ms.f : T.scene.f); gl.viewport(0, 0, T.w, T.h); };
  G.bindRefl = function () { gl.bindFramebuffer(gl.FRAMEBUFFER, T.refl.f); gl.viewport(0, 0, T.refl.w, T.refl.h); };
  G.reflTex = function () { return T.refl.t; };
  G.finishRefl = function () { gl.bindTexture(gl.TEXTURE_2D, T.refl.t); gl.generateMipmap(gl.TEXTURE_2D); };
  function pass(p, dst, src, px, py) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.f : null); gl.viewport(0, 0, dst ? dst.w : gl.drawingBufferWidth, dst ? dst.h : gl.drawingBufferHeight);
    gl.useProgram(p.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src); gl.uniform1i(p.u.uT, 0); gl.uniform2f(p.u.uPx, px, py);
  }
  /* 장면 → 밝은 부분 추출 → 단계별로 줄였다가 키우며 번짐 합성 → 톤매핑·비네트 → 시간 누적 → 그레인 → 화면 */
  G.post = function (o) {
    var i, B = T.bloom, n = B.length;
    if (T.ms) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.scene.f);
      gl.blitFramebuffer(0, 0, T.w, T.h, 0, 0, T.w, T.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    }
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(false); gl.bindVertexArray(fsVao);
    pass(P.bright, B[0], T.scene.t, 0.5 / T.w, 0.5 / T.h); gl.drawArrays(gl.TRIANGLES, 0, 3);
    for (i = 1; i < n; i++) { pass(P.down, B[i], B[i - 1].t, 1 / B[i - 1].w, 1 / B[i - 1].h); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ZERO);
    for (i = n - 2; i >= 0; i--) { // 위 단계의 번짐을 아래 단계에 더함 (같은 텍스처를 읽으면서 쓰지 않도록 가산 합성)
      gl.bindFramebuffer(gl.FRAMEBUFFER, B[i].f); gl.viewport(0, 0, B[i].w, B[i].h);
      gl.useProgram(P.down.p); gl.blendFunc(gl.ONE, gl.ONE);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, B[i + 1].t); gl.uniform1i(P.down.u.uT, 0); gl.uniform2f(P.down.u.uPx, 0.5 / B[i + 1].w, 0.5 / B[i + 1].h);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.disable(gl.BLEND);
    var F = T.fr, a = o.still || 0, wt = T.wt; F.unshift(F.pop()); // F[0] 이 이번 프레임
    wt = T.wt = [T.drawn ? a : 0, wt[0] * a, wt[1] * a]; T.drawn = true;
    pass(P.fin, F[0], T.scene.t, 0, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B[0].t); gl.uniform1i(P.fin.u.uBloom, 1);
    gl.uniform1f(P.fin.u.uExpo, o.expo); gl.uniform1f(P.fin.u.uBloomK, o.bloom / n); gl.uniform1f(P.fin.u.uMotion, o.motion || 0);
    gl.uniform2f(P.fin.u.uRes, T.w, T.h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    pass(P.taa, T.h1, F[0].t, 1 / T.w, 1 / T.h);
    [F[1], F[2], F[3], T.h0].forEach(function (b, n) { gl.activeTexture(gl.TEXTURE1 + n); gl.bindTexture(gl.TEXTURE_2D, b.t); gl.uniform1i(P.taa.u[['uF1', 'uF2', 'uF3', 'uHist'][n]], 1 + n); });
    gl.uniform3f(P.taa.u.uW, wt[0], wt[1], wt[2]); gl.uniform1f(P.taa.u.uKeep, wt[2] * 0.8); gl.drawArrays(gl.TRIANGLES, 0, 3);
    pass(P.out, null, T.h1.t, 0, 0); gl.uniform1f(P.out.u.uTime, o.time); gl.drawArrays(gl.TRIANGLES, 0, 3);
    var h = T.h0; T.h0 = T.h1; T.h1 = h;
    gl.activeTexture(gl.TEXTURE0); gl.bindVertexArray(null); gl.depthMask(true);
  };
})();
