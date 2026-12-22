/* CHANG TRADE VOYAGE — 화면 구성·구간 이동·HUD
   구간(스테이션) 사이를 카메라가 날아서 이동하고, 내용 패널은 공간 깊숙한 곳에서 다가왔다가 지나갑니다. */
(function () {
  'use strict';
  var W = window.Voyage, DATA = window.CHANG, doc = document, root = doc.documentElement;
  var lang = /^zh/i.test(root.lang) ? 'zh' : 'ko', c = DATA[lang], K = W.K;
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, p) { return (p || doc).querySelector(s); }, $$ = function (s, p) { return Array.prototype.slice.call((p || doc).querySelectorAll(s)); };
  function ic(n, cls) { return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + DATA.icons[n] + '</svg>'; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  /* ───────── 구간 정의 ───────── */
  var ST = [
    { id: 'hero', sec: 0, pose: 'hero', ship: [K.berth, K.berthLat], dawn: 0.0, lay: 'left', zone: 'incheon' },
    { id: 'about', sec: 1, pose: 'about', ship: [K.berth, K.berthLat], dawn: 0.03, lay: 'left', zone: 'hq' },
    { id: 'network', sec: 2, pose: 'map', ship: [K.berth, K.berthLat], dawn: 0.06, lay: 'bottom', zone: 'map' },
    { id: 'affiliates', sec: 3, pose: 'towers', ship: [K.berth, K.berthLat], dawn: 0.1, lay: 'bottom', zone: 'group' },
    { id: 'business', sec: 4, pose: 'district', ship: [K.dock, 0], dawn: 0.14, lay: 'right', zone: 'biz' },
    { id: 'service-01', sec: 4, pose: 'svc0', svc: 0, ship: [K.dock, 0], dawn: 0.16, lay: 'right', zone: 'biz' },
    { id: 'service-02', sec: 4, pose: 'svc1', svc: 1, ship: [K.dock, 0], dawn: 0.18, lay: 'right', zone: 'biz' },
    { id: 'service-03', sec: 4, pose: 'svc2', svc: 2, ship: [K.dock, 0], dawn: 0.2, lay: 'right', zone: 'biz' },
    { id: 'service-04', sec: 4, pose: 'svc3', svc: 3, ship: [K.dock, 0], dawn: 0.22, lay: 'right', zone: 'biz' },
    { id: 'process', sec: 5, pose: 'office', ship: [K.hk - 150, 0], dawn: 0.5, lay: 'bottom', zone: 'office' },
    { id: 'brands', sec: 6, pose: 'mall', ship: [K.hkShip, 0], dawn: 0.62, lay: 'left', zone: 'mall' },
    { id: 'why', sec: 7, pose: 'lights', ship: [K.whyShip, 0], dawn: 0.78, lay: 'left', zone: 'sea' },
    { id: 'contact', sec: 8, pose: 'sh', ship: [K.shShip, 0], dawn: 1.0, lay: 'bottom', zone: 'sh' }
  ];
  var SEC_EN = ['DEPARTURE', c.about.eyebrow, c.network.eyebrow, c.affiliates.eyebrow, c.business.eyebrow, c.process.eyebrow, c.brands.eyebrow, c.why.eyebrow, c.contact.eyebrow];
  var SEC_FIRST = []; ST.forEach(function (s, i) { if (SEC_FIRST[s.sec] == null) SEC_FIRST[s.sec] = i; });
  var NSEC = SEC_FIRST.length;
  function idx(id) { for (var i = 0; i < ST.length; i++) if (ST[i].id === id) return i; return -1; }

  /* ───────── 패널 내용 ───────── */
  function head(o, tag) {
    return '<header class="p-head r"><p class="eyebrow">' + o.eyebrow + '</p><' + (tag || 'h2') + ' class="p-title">' + o.title + '</' + (tag || 'h2') + '></header>';
  }
  function panel(id, lay, inner, cls) {
    return '<section class="panel panel--' + lay + '" data-id="' + id + '" data-s="ahead" aria-hidden="true"><div class="panel__in ' + (cls || '') + '">' + inner + '</div></section>';
  }
  function build() {
    var h = c.hero, a = c.about, n = c.network, af = c.affiliates, b = c.business, pr = c.process, br = c.brands, wy = c.why, ct = c.contact, out = [];

    out.push(panel('hero', 'left', [
      '<p class="eyebrow eyebrow--amber r">' + h.eyebrow + '</p>',
      '<h1 class="hero-title r">' + h.title.map(function (l) { return '<span>' + l + '</span>'; }).join('') + '</h1>',
      '<p class="lead r">' + h.lead + '</p>',
      '<ul class="chips r">' + h.chips.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>',
      '<ol class="hero-route r">' + h.locations.map(function (l, i) { return '<li class="hr' + i + '"><i></i><b>' + l.en + '</b><span>' + l.label + '</span></li>'; }).join('') + '</ol>',
      '<div class="cta r"><button class="btn btn--primary" data-go="business">' + h.ctaPrimary + ic('arrow') + '</button><button class="btn btn--ghost" data-go="contact">' + h.ctaSecondary + '</button></div>'
    ].join(''), 'bare'));

    out.push(panel('about', 'left', [
      head(a),
      '<p class="headline r">' + a.headline.map(function (l) { return '<span>' + l + '</span>'; }).join('') + '</p>',
      '<p class="body r">' + a.body + '</p>',
      '<ul class="points">' + a.points.map(function (p, i) { return '<li class="r' + (i === 0 ? ' is-hot' : '') + '"><span class="badge">' + ic(p.icon) + '</span><b>' + p.title + '</b></li>'; }).join('') + '</ul>',
      '<ul class="stats r">' + a.stats.map(function (s) { return '<li><b><span data-count="' + s.n + '">0</span>' + (s.unit ? '<small>' + s.unit + '</small>' : '') + '</b><span>' + s.label + '</span></li>'; }).join('') + '</ul>'
    ].join('')));

    out.push(panel('network', 'bottom', [
      head(n),
      '<ol class="nodes">' + n.nodes.map(function (x, i) {
        return '<li class="r hub' + i + '"><span class="no">0' + (i + 1) + '</span><p class="tag">' + x.tag + '</p><p class="place">' + x.place + '</p><p class="name">' + x.name + '</p><p class="role">' + x.role + '</p>' + (i < 2 ? '<span class="link">' + ic('arrow') + '</span>' : '') + '</li>';
      }).join('') + '</ol>',
      '<p class="caption r">' + n.caption + '</p>'
    ].join('')));

    out.push(panel('affiliates', 'bottom', [
      head(af),
      '<ul class="aff">' + af.items.map(function (x, i) {
        return '<li class="r"><span class="no">0' + (i + 1) + '</span><div class="plate"><img src="images/logos/' + x.logo + '.png" alt="" decoding="async"></div><p class="name">' + x.name + '</p>' + (x.sub ? '<p class="sub">' + x.sub + '</p>' : '') + '<ul class="desc">' + x.desc.map(function (d) { return '<li>' + d + '</li>'; }).join('') + '</ul></li>';
      }).join('') + '</ul>',
      '<p class="caption r">' + af.caption + '</p>'
    ].join('')));

    out.push(panel('business', 'right', [
      head(b),
      '<ul class="biz">' + b.items.map(function (x, i) {
        return '<li class="r"><button class="biz__item s' + i + '" data-go="service-' + x.no + '" data-hover="' + i + '"><span class="no">' + x.no + '</span><span class="badge">' + ic(x.icon) + '</span><span class="txt"><b>' + x.title + '</b><span>' + x.summary + '</span></span>' + ic('arrow', 'go') + '</button></li>';
      }).join('') + '</ul>'
    ].join('')));

    b.items.forEach(function (x, i) {
      var tabs = '<nav class="tabs r" aria-label="' + b.title + '">' + b.items.map(function (y, j) { return '<button class="s' + j + (i === j ? ' is-on' : '') + '" data-go="service-' + y.no + '">' + y.no + '</button>'; }).join('') + '<button class="tabs__all" data-go="business">' + b.title + '</button></nav>';
      var body = '';
      if (x.detail) body += '<p class="body r">' + x.detail + '</p>';
      if (x.platforms) body += '<div class="plats r"><span>' + b.platformsLabel + '</span>' + x.platforms.map(function (p) { return '<em>' + p + '</em>'; }).join('') + '</div>';
      if (x.steps) body += '<ol class="steps">' + x.steps.map(function (s, k) { return '<li class="r' + (k === 3 ? ' is-hot' : '') + '"><span class="badge">' + ic(s.icon) + '</span><div><small>STEP 0' + (k + 1) + '</small><b>' + s.title + '</b><p>' + s.desc + '</p></div></li>'; }).join('') + '</ol>';
      if (x.features.length) body += '<ul class="feats' + (x.features.length > 4 ? ' feats--6' : '') + '">' + x.features.map(function (f) { return '<li class="r"><b>' + f.title + '</b><p>' + f.desc + '</p></li>'; }).join('') + '</ul>';
      out.push(panel('service-' + x.no, 'right', tabs + '<header class="p-head r"><p class="eyebrow">SERVICE ' + x.no + '</p><h2 class="p-title">' + x.title + '</h2></header><p class="sub-title r">' + x.detailTitle + '</p>' + body, 'svc s' + i));
    });

    out.push(panel('process', 'bottom', [
      head(pr),
      '<ol class="proc">' + pr.steps.map(function (s, i) {
        return '<li class="r"><button data-step="' + i + '"><span class="badge">' + ic(s.icon) + '</span><small>STEP 0' + (i + 1) + '</small><b>' + s.title + '</b><p>' + s.desc + '</p></button></li>';
      }).join('') + '</ol>',
      '<p class="proc-desc r" aria-live="polite">' + pr.steps[0].desc + '</p>',
      '<p class="caption r">' + pr.caption + '</p>'
    ].join('')));

    function logo(x, i, nCol) {
      var k = i - (nCol - 1) / 2;
      return '<li style="--ry:' + (-k * 7).toFixed(1) + 'deg;--tz:' + (Math.abs(k) * Math.abs(k) * 5).toFixed(0) + 'px"><img src="images/brands/' + x.file + '.png" alt="' + (lang === 'ko' ? x.ko : x.en) + '" decoding="async"></li>';
    }
    var g1 = DATA.brands.filter(function (x) { return x.group; }), g2 = DATA.brands.filter(function (x) { return !x.group; });
    out.push(panel('brands', 'left', [
      head(br), '<p class="body r">' + br.caption + '</p>',
      '<div class="wall r"><ul class="wall__row wall__row--group">' + g1.map(function (x, i) { return logo(x, i, g1.length); }).join('') + '</ul>',
      '<ul class="wall__row">' + g2.map(function (x, i) { return logo(x, i, g2.length); }).join('') + '</ul></div>'
    ].join(''), 'wide'));

    out.push(panel('why', 'left', [
      head(wy),
      '<ul class="why">' + wy.items.map(function (x, i) { return '<li class="r' + (i === 3 ? ' is-hot' : '') + '"><span class="no">0' + (i + 1) + '</span><span class="badge">' + ic(x.icon) + '</span><div><b>' + x.title + '</b><p>' + x.desc + '</p></div></li>'; }).join('') + '</ul>'
    ].join('')));

    out.push(panel('contact', 'bottom', [
      '<div class="ct">',
      '<div class="ct__main"><p class="eyebrow eyebrow--amber r">' + ct.eyebrow + '</p>',
      '<h2 class="ct__title r">' + ct.title.map(function (l) { return '<span>' + l + '</span>'; }).join('') + '</h2>',
      '<div class="cta r"><a class="btn btn--primary" href="mailto:' + DATA.email + '">' + ic('mail') + ct.cta + '</a></div>',
      '<p class="ct__mail r"><small>' + ct.emailLabel + '</small><a href="mailto:' + DATA.email + '">' + DATA.email + '</a></p></div>',
      '<div class="ct__qr r">' + ct.qr.map(function (q) { return '<button class="qr" data-zoom="images/qr/' + q.file + '.png" aria-label="' + q.alt + '"><img src="images/qr/' + q.file + '.png" alt="' + q.alt + '" width="482" height="615"></button>'; }).join('') + '</div>',
      '</div>',
      '<ul class="offices">' + ct.offices.map(function (o, i) { return '<li class="r hub' + i + '"><small>' + o.region + '</small><b>' + o.name + '</b><p>' + o.role + '</p></li>'; }).join('') + '</ul>',
      '<footer class="foot r"><img src="images/logos/chang-white.png" alt="CHANG" width="455" height="138"><b>' + c.footer.company + '</b>',
      '<address><small>' + c.footer.addrLabel + '</small><span>' + c.footer.addr.map(function (x, i) { return '<span' + (i ? ' lang="en"' : '') + '>' + x + '</span>'; }).join('') + '</span></address>',
      '<span class="copy">© ' + new Date().getFullYear() + ' CHANG CO., LTD. All rights reserved.</span></footer>'
    ].join('')));

    $('#stage').innerHTML = out.join('');
    $$('.panel').forEach(function (p) { $$('.r', p).forEach(function (el, i) { el.style.setProperty('--i', i); }); });
  }

  /* ───────── HUD ───────── */
  var el = {};
  function buildHud() {
    var navKeys = ['about', 'affiliates', 'business', 'process', 'brands', 'contact'];
    // 기본 버전으로 돌아가는 버튼. PC 에서 파일로 열었을 때(file://)는 공개 주소로 연결
    var basicUrl = (location.protocol === 'file:' ? 'https://onesdayz.github.io/Chang/' : '../') + (lang === 'zh' ? 'zh/' : '');
    // 언어 전환과 같은 구성: 기본 | 3D 아이콘을 나란히 두고 현재 버전을 밝게 표시
    var verHtml = '<div class="ver"><a href="' + basicUrl + '" data-basic aria-label="' + c.meta.basic + '" title="' + c.meta.basic + '">' + ic('layout') + '</a><i></i><span class="is-on" role="img" aria-label="' + c.meta.v3d + '" title="' + c.meta.v3d + '">' + ic('box') + '</span></div>';
    $('#hud-top').innerHTML = [
      '<button class="logo" data-go="hero" aria-label="' + c.meta.home + '"><img src="images/logos/chang-white.png" alt="CHANG" width="455" height="138"></button>',
      '<nav class="nav" aria-label="' + c.meta.menu + '">' + navKeys.map(function (k) { return '<button data-go="' + k + '" data-sec="' + ST[idx(k)].sec + '">' + c.nav[k] + '</button>'; }).join('') + '</nav>',
      '<div class="top-r"><div class="lang"><a href="index.html"' + (lang === 'ko' ? ' class="is-on" aria-current="true"' : '') + ' hreflang="ko" data-lang>KR</a><i></i><a href="zh.html"' + (lang === 'zh' ? ' class="is-on" aria-current="true"' : '') + ' hreflang="zh-Hans" data-lang>中文</a></div>',
      '<button class="burger" aria-label="' + c.meta.menu + '" aria-expanded="false"><i></i><i></i><i></i></button></div>'
    ].join('');

    // 미니맵: 실제 3D 항로를 위에서 본 모양
    var pts = W.route(), path = pts.map(function (p, i) { return (i ? 'L' : 'M') + mx(p[1]).toFixed(1) + ' ' + my(p[0]).toFixed(1); }).join('');
    var hubs = K.hubD.map(function (d) { var f = W.frame(d); return [mx(f.z), my(f.x)]; });
    var code = ['ICN', 'HKG', 'SHA'];
    $('#hud-bottom').innerHTML = [
      '<div class="hud-map"><svg viewBox="0 0 220 60" aria-hidden="true"><path class="mm-route" d="' + path + '"/><path class="mm-done" d="' + path + '" pathLength="1"/>',
      hubs.map(function (hp, i) { return '<g class="mm-hub h' + i + '"><circle cx="' + hp[0].toFixed(1) + '" cy="' + hp[1].toFixed(1) + '" r="3.2"/><text x="' + hp[0].toFixed(1) + '" y="' + (hp[1] + (i === 1 ? -7 : 13)).toFixed(1) + '">' + code[i] + '</text></g>'; }).join(''),
      '<g class="mm-ship"><circle r="6.5" class="pulse"/><circle r="2.6"/></g></svg>',
      '<dl class="readout"><div><dt>' + c.hud.loc + '</dt><dd class="ro-loc">—</dd></div><div><dt>POS</dt><dd class="ro-pos">—</dd></div></dl></div>',
      '<div class="hud-count"><p><b class="cnt-n">01</b><span>/ ' + pad(NSEC) + '</span><em class="cnt-name"></em></p><div class="segs">' + SEC_FIRST.map(function (_, i) { return '<i data-seg="' + i + '"></i>'; }).join('') + '</div></div>',
      '<div class="hud-ctl"><span class="hint">' + c.hud.hint + '</span>' + verHtml + '<button class="ctl" data-step-nav="-1" aria-label="' + c.meta.prev + '">' + ic('up') + '</button><button class="ctl ctl--next" data-step-nav="1" aria-label="' + c.meta.next + '">' + ic('down') + '</button></div>'
    ].join('');

    $('#hud-dots').innerHTML = SEC_FIRST.map(function (si, i) { return '<button data-go="' + ST[si].id + '" data-sec="' + i + '" aria-label="' + c.sections[i] + '"><span>' + c.sections[i] + '</span><i></i></button>'; }).join('');

    el.loc = $('.ro-loc'); el.pos = $('.ro-pos'); el.ship = $('.mm-ship'); el.done = $('.mm-done');
    el.cntN = $('.cnt-n'); el.cntName = $('.cnt-name'); el.flight = $('#flight'); el.stage = $('#stage');
  }
  function mx(z) { return 12 + (-z / 2800) * 196; }
  function my(x) { return 31 + (x - 80) / 380 * 17; }

  /* 공간에 붙는 표지(핀): 3D 좌표를 화면으로 투영해 따라다님 */
  var pins = [];
  function pin(pos, html, show, cls, go) {
    var d = doc.createElement(go ? 'button' : 'div'); d.className = 'pin ' + (cls || ''); d.innerHTML = '<span class="pin__box">' + html + '</span><i class="pin__line"></i><i class="pin__dot"></i>';
    if (go) d.setAttribute('data-go', go);
    $('#pins').appendChild(d); pins.push({ el: d, pos: pos, show: show, on: false, p: {} });
    return d;
  }
  function buildPins() {
    var A = W.anchors, i;
    if (!A) return;
    c.network.nodes.forEach(function (n, i) { pin(A.hub[i], '<small>0' + (i + 1) + ' · ' + n.tag + '</small><b>' + n.place + '</b>', ['network'], 'pin--hub hub' + i); });
    c.affiliates.items.forEach(function (x, i) { pin(A.tower[i], '<small>0' + (i + 1) + '</small><b>' + x.name + '</b>', ['affiliates'], 'pin--sm pin--aff'); });
    c.business.items.forEach(function (x, i) { pin(A.cont[i], '<small>' + x.no + '</small><b>' + x.title + '</b>', ['business', 'service-01', 'service-02', 'service-03', 'service-04'], 'pin--svc s' + i, 'service-' + x.no).setAttribute('data-hover', i); });
    c.process.steps.forEach(function (x, i) { pin(A.gate[i], '<small>STEP 0' + (i + 1) + '</small><b>' + x.title + '</b>', ['process'], 'pin--gate').setAttribute('data-gate', i); });
    c.why.items.forEach(function (x, i) { pin(A.light[i], '<small>0' + (i + 1) + '</small><b>' + x.title + '</b>', ['why'], 'pin--sm pin--why' + (i === 3 ? ' is-hot' : '')); });
    var L = c.hero.locations;
    pin(A.city.songdo, '<small>' + L[0].en + '</small><b>' + L[0].label + '</b>', ['hero', 'about'], 'pin--city hub0');
    pin(A.city.sh, '<small>' + L[2].en + '</small><b>' + L[2].label + '</b>', ['contact'], 'pin--city hub2');
    void i;
  }

  /* ───────── 상태 ───────── */
  var cur = 0, booted = false, glOK = false, lockUntil = 0, enterTimer = 0, flightTimer = 0, procTimer = 0, procStep = -1, hoverSvc = -1;
  var base = { eye: [0, 400, 600], tgt: [0, 0, 0], fov: 50, fog: 0.001, rib: 0.3, hub: 0.3, shx: 0, shy: 0, dawn: 0, map: 0 };
  var goal = {}, from = null, tw = null, shipD = K.berth, shipLat = K.berthLat, shipTw = null, shipSpeed = 0, procPos = 0, procTw = null;
  var out = { eye: [0, 0, 0], tgt: [0, 0, 0], vel: [0, 0, 0] }, prevEye = null, ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  function snap(s) { return { eye: s.eye.slice(), tgt: s.tgt.slice(), fov: s.fov, fog: s.fog, rib: s.rib, hub: s.hub, shx: s.shx, shy: s.shy, dawn: s.dawn, map: s.map }; }
  function narrow() { return window.innerWidth < 900 || window.innerWidth / window.innerHeight < 0.9; }
  function shiftFor(s) {
    if (narrow()) return [0, s.id === 'hero' ? 0.34 : 0.5];
    switch (s.lay) { case 'left': return [s.id === 'brands' ? 0.4 : 0.3, 0]; case 'right': return [-0.32, 0.02]; case 'bottom': return [0, s.id === 'contact' ? 0.52 : (s.id === 'affiliates' ? 0.5 : 0.3)]; default: return [0, 0.34]; }
  }
  function goalFor(i, g) {
    var s = ST[i], sh = shiftFor(s);
    W.pose(s.pose, shipD, shipLat, W.asp || window.innerWidth / window.innerHeight, g);
    g.shx = sh[0]; g.shy = sh[1]; g.dawn = s.dawn;
    return g;
  }

  /* ───────── 구간 이동 ───────── */
  function go(i, opt) {
    opt = opt || {}; i = clamp(i, 0, ST.length - 1);
    if (i === cur && !opt.force) return;
    var now = performance.now(), prev = cur, s = ST[i], p = ST[prev], dur;
    cur = i;
    from = snap(base);
    if (s.id === 'process' && p.id !== 'process') { procPos = 0; procTw = null; W.procK = 0; }
    var endShip = s.ship, g = W.pose(s.pose, endShip[0], endShip[1], W.asp || 1.6, {});
    var dist = Math.hypot(g.eye[0] - from.eye[0], g.eye[1] - from.eye[1], g.eye[2] - from.eye[2]);
    dur = opt.dur || clamp(1.35 + dist / 820, 1.5, 3.3);
    if (RM) dur = 0.5;
    tw = { t0: now, dur: dur * 1000, lift: (g.map || from.map || RM) ? 0 : Math.min(dist * 0.11, 52), kick: RM ? 0 : Math.min(dist / 55, 15), intro: !!opt.intro };
    shipTw = { a: shipD, b: endShip[0], la: shipLat, lb: endShip[1], t0: now, dur: dur * 1000 };
    lockUntil = now + Math.min(dur * 560, 1150);

    // 패널: 지나간 것은 카메라 뒤로, 남은 것은 앞쪽 깊은 곳에서 대기
    clearTimeout(enterTimer);
    $$('.panel').forEach(function (pn, j) { if (j !== i) { pn.setAttribute('data-s', j < i ? 'passed' : 'ahead'); pn.setAttribute('aria-hidden', 'true'); } });
    enterTimer = setTimeout(function () { activate(i); }, opt.intro ? dur * 620 : dur * 470);

    // 이동 중 구간 제목
    if (s.sec !== p.sec || opt.intro) {
      clearTimeout(flightTimer);
      el.flight.innerHTML = '<em>' + c.zones[s.zone] + '</em><strong>' + (s.sec ? c.sections[s.sec] : SEC_EN[0]) + '</strong><i></i>';
      el.flight.classList.remove('is-on'); void el.flight.offsetWidth; el.flight.classList.add('is-on');
      flightTimer = setTimeout(function () { el.flight.classList.remove('is-on'); }, Math.max(900, dur * 640));
    }
    // 협업 프로세스: 사무공간의 다섯 구역을 차례로 지나감
    clearTimeout(procTimer); procStep = -1; markProc();
    if (s.id === 'process') procTimer = setTimeout(function () { setProc(0, true); }, dur * 1000 + 350);

    hudSync();
    if (!opt.silent && window.history && history.replaceState) { try { history.replaceState(null, '', i ? '#' + s.id : location.pathname + location.search); } catch (e) { /* file:// 에서는 무시 */ } }
    $$('[data-lang]').forEach(function (a) { a.setAttribute('href', a.getAttribute('href').split('#')[0] + (i ? '#' + s.id : '')); });
    // 기본 버전에서도 같은 내용으로 이어지도록 (기본 버전에 따로 없는 구간은 가까운 구간으로)
    var bs = s.svc != null ? 'business' : (s.id === 'network' || s.id === 'why' ? 'about' : s.id);
    $$('[data-basic]').forEach(function (a) { a.setAttribute('href', a.getAttribute('href').split('#')[0] + (i ? '#' + bs : '')); });
    doc.body.setAttribute('data-station', s.id); doc.body.setAttribute('data-lay', s.lay);
    doc.body.classList.remove('menu-open'); var bg = $('.burger'); if (bg) bg.setAttribute('aria-expanded', 'false');
  }
  function activate(i) {
    var pn = $$('.panel')[i]; if (!pn || i !== cur) return;
    pn.setAttribute('data-s', 'active'); pn.setAttribute('aria-hidden', 'false');
    $$('[data-count]', pn).forEach(function (n) {
      var to = +n.getAttribute('data-count'), t0 = performance.now();
      (function f(now) { var k = clamp((now - t0 - 350) / 900, 0, 1); n.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1 && cur === i) requestAnimationFrame(f); else n.textContent = to; })(t0);
    });
  }
  function step(dir) { go(cur + dir); }
  function setProc(k, auto) {
    if (ST[cur].id !== 'process') return;
    clearTimeout(procTimer); procStep = clamp(k, 0, 4);
    var now = performance.now();
    procTw = { a: procPos, b: procStep, t0: now, dur: RM ? 400 : 1900 };
    markProc();
    if (auto && procStep < 4) procTimer = setTimeout(function () { setProc(procStep + 1, true); }, 3400);
  }
  function markProc() {
    $$('.proc li').forEach(function (li, i) { li.classList.toggle('is-on', i === procStep); li.classList.toggle('is-done', i < procStep); });
    var pd = $('.proc-desc'); if (pd) pd.textContent = c.process.steps[Math.max(procStep, 0)].desc;
  }
  function hudSync() {
    var s = ST[cur];
    el.cntN.textContent = pad(s.sec + 1); el.cntName.textContent = c.sections[s.sec];
    $$('[data-seg]').forEach(function (n, i) { n.className = i < s.sec ? 'is-done' : (i === s.sec ? 'is-on' : ''); });
    $$('#hud-dots button, .nav button').forEach(function (n) { n.classList.toggle('is-on', +n.getAttribute('data-sec') === s.sec); });
    $$('.tabs button').forEach(function (n) { if (n.getAttribute('data-go') !== 'business') n.classList.toggle('is-on', n.getAttribute('data-go') === s.id); });
    $$('.ctl').forEach(function (n) { n.disabled = (+n.getAttribute('data-step-nav') < 0 && cur === 0) || (+n.getAttribute('data-step-nav') > 0 && cur === ST.length - 1); });
    el.loc.textContent = c.zones[s.zone];
  }

  /* ───────── 패널 자동 맞춤: 스크롤 없이 한 화면에 다 보이도록 폭을 넓히거나 통째로 줄임 ───────── */
  function fitPanel(pn) {
    var inn = pn.firstElementChild, cs = window.getComputedStyle(pn);
    inn.style.width = ''; inn.style.setProperty('--fit', '1');
    var aH = pn.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), aW = pn.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (aH < 60 || aW < 60) return;
    var w0 = inn.offsetWidth, nar = narrow(), side = !nar && !pn.classList.contains('panel--bottom'), lo, hi, mid, k;
    if (nar) aH = Math.min(aH, Math.max(aH * 0.8, aH - 96)); // 좁은 화면: 위쪽에 풍경이 보일 자리를 남김
    function h(w) { inn.style.width = w + 'px'; return inn.offsetHeight; }
    if (inn.offsetHeight <= aH) return;
    var wMax = side ? Math.max(w0, Math.min(w0 * 1.32, aW * 0.6)) : Math.min(w0, aW);
    if (side && h(wMax) <= aH) { // 1) 옆 패널은 폭만 넓혀서 해결
      lo = w0; hi = wMax;
      for (k = 0; k < 5; k++) { mid = (lo + hi) / 2; if (h(mid) <= aH) hi = mid; else lo = mid; }
      h(Math.ceil(hi)); return;
    }
    lo = 0.3; hi = 1; // 2) 그래도 넘치면 비율을 유지한 채 축소
    for (k = 0; k < 7; k++) { mid = (lo + hi) / 2; if (h(wMax / mid) * mid <= aH) lo = mid; else hi = mid; }
    h(wMax / lo); inn.style.setProperty('--fit', lo.toFixed(4));
  }
  var fitTimer = 0;
  function fitAll() { $$('.panel').forEach(fitPanel); }
  function fitSoon() { clearTimeout(fitTimer); fitTimer = setTimeout(fitAll, 90); }

  /* QR 등 작은 이미지 크게 보기 */
  var zoomEl = null;
  function zoom(src, alt) {
    if (!zoomEl) { zoomEl = doc.createElement('button'); zoomEl.className = 'zoom'; zoomEl.setAttribute('aria-label', 'Close'); zoomEl.innerHTML = '<img alt="">'; doc.body.appendChild(zoomEl); }
    if (!src) { zoomEl.classList.remove('is-on'); return; }
    var im = zoomEl.firstChild; im.src = src; im.alt = alt || ''; zoomEl.classList.add('is-on');
  }

  /* ───────── 입력 ───────── */
  var wAcc = 0, wLast = 0, wArmed = true, wTrig = 0;
  function onWheel(e) {
    if (!booted) return;
    e.preventDefault();
    var now = performance.now();
    if (now - wLast > 170 || now - wTrig > 1500) { wArmed = true; if (now - wLast > 170) wAcc = 0; }
    wLast = now;
    if (!wArmed || now < lockUntil) return;
    wAcc += e.deltaY;
    if (Math.abs(wAcc) > 36) { step(wAcc > 0 ? 1 : -1); wAcc = 0; wArmed = false; wTrig = now; }
  }
  var tY = 0, tX = 0;
  function onTouchStart(e) { var t = e.touches[0]; tY = t.clientY; tX = t.clientX; }
  function onTouchEnd(e) {
    if (!booted) return;
    var t = e.changedTouches[0], dy = tY - t.clientY, dx = tX - t.clientX;
    if (Math.abs(dy) < 46 || Math.abs(dy) < Math.abs(dx) * 1.2) return;
    if (performance.now() < lockUntil - 300) return;
    step(dy > 0 ? 1 : -1);
  }
  function onKey(e) {
    if (!booted || e.altKey || e.ctrlKey || e.metaKey) return;
    var tag = e.target && e.target.tagName, k = e.key;
    if ((k === ' ' || k === 'Enter') && (tag === 'BUTTON' || tag === 'A')) return;
    var d = (k === 'ArrowDown' || k === 'PageDown' || k === ' ' || k === 'ArrowRight') ? 1 : (k === 'ArrowUp' || k === 'PageUp' || k === 'ArrowLeft') ? -1 : 0;
    if (d) { e.preventDefault(); if (performance.now() > lockUntil - 500) step(d); }
    else if (k === 'Home') { e.preventDefault(); go(0); }
    else if (k === 'End') { e.preventDefault(); go(ST.length - 1); }
    else if (k === 'Escape') { doc.body.classList.remove('menu-open'); zoom(null); }
  }
  function onClick(e) {
    var t = e.target.closest && e.target.closest('[data-go],[data-step-nav],[data-step],[data-zoom],.burger,.zoom');
    if (!t) return;
    if (t.classList.contains('zoom')) { zoom(null); return; }
    if (t.hasAttribute('data-zoom')) { zoom(t.getAttribute('data-zoom'), t.getAttribute('aria-label')); return; }
    if (t.classList.contains('burger')) { var o = doc.body.classList.toggle('menu-open'); t.setAttribute('aria-expanded', o ? 'true' : 'false'); return; }
    if (t.hasAttribute('data-step')) { setProc(+t.getAttribute('data-step'), false); return; }
    if (t.hasAttribute('data-step-nav')) { step(+t.getAttribute('data-step-nav')); return; }
    var i = idx(t.getAttribute('data-go')); if (i >= 0) go(i);
  }
  function onHover(e) {
    var t = e.target.closest && e.target.closest('[data-hover]');
    hoverSvc = t && e.type !== 'mouseout' ? +t.getAttribute('data-hover') : -1;
  }

  /* ───────── 매 프레임 ───────── */
  var lastNow = 0, pfN = 0, pfSum = 0, pfSkip = 240;
  function tick(now) {
    requestAnimationFrame(tick);
    var raw = now - lastNow, t = now / 1000, dt = clamp(raw / 1000, 0.001, 0.1); lastNow = now;
    if (doc.hidden) { pfSkip = 60; return; }
    // 느린 기기: 평균 프레임 시간을 보고 화질 단계를 낮춤
    if (pfSkip > 0) pfSkip--; else if (raw < 250) { pfSum += raw; if (++pfN >= 50) { if (glOK && W.perf(pfSum / pfN)) pfSkip = 40; pfN = 0; pfSum = 0; } }

    // 배 위치
    var pd = shipD;
    if (shipTw) {
      var se = clamp((now - shipTw.t0) / shipTw.dur, 0, 1), sk = ease(se);
      shipD = mix(shipTw.a, shipTw.b, sk); shipLat = mix(shipTw.la, shipTw.lb, sk);
      if (se >= 1) shipTw = null;
    }
    shipSpeed = mix(shipSpeed, (shipD - pd) / dt, 0.2);
    if (procTw) { var pe = clamp((now - procTw.t0) / procTw.dur, 0, 1); procPos = mix(procTw.a, procTw.b, ease(pe)); if (pe >= 1) procTw = null; }
    W.procK = procPos;

    // 카메라 목표와 이동
    goalFor(cur, goal);
    if (!RM) {
      var dx = goal.tgt[0] - goal.eye[0], dy = goal.tgt[1] - goal.eye[1], dz = goal.tgt[2] - goal.eye[2], dl = Math.hypot(dx, dy, dz), A = dl * (goal.map ? 0.03 : 0.012), hl = Math.hypot(dx, dz) || 1;
      goal.eye[0] += (-dz / hl) * Math.sin(t * 0.16) * A; goal.eye[2] += (dx / hl) * Math.sin(t * 0.16) * A; goal.eye[1] += Math.sin(t * 0.21 + 1) * A * 0.35;
    }
    if (tw) {
      var e = clamp((now - tw.t0) / tw.dur, 0, 1), k = tw.intro ? 1 - Math.pow(1 - e, 3) : ease(e), i;
      for (i = 0; i < 3; i++) { base.eye[i] = mix(from.eye[i], goal.eye[i], k); base.tgt[i] = mix(from.tgt[i], goal.tgt[i], k); }
      var arc = Math.sin(Math.PI * k);
      base.eye[1] += arc * tw.lift; base.fov = mix(from.fov, goal.fov, k) + arc * tw.kick;
      base.fog = Math.exp(mix(Math.log(from.fog), Math.log(goal.fog), k));
      base.rib = mix(from.rib, goal.rib, k); base.hub = mix(from.hub, goal.hub, k);
      base.shx = mix(from.shx, goal.shx, k); base.shy = mix(from.shy, goal.shy, k); base.dawn = mix(from.dawn, goal.dawn, k); base.map = goal.map;
      if (e >= 1) tw = null;
    } else {
      base.eye[0] = goal.eye[0]; base.eye[1] = goal.eye[1]; base.eye[2] = goal.eye[2]; base.tgt[0] = goal.tgt[0]; base.tgt[1] = goal.tgt[1]; base.tgt[2] = goal.tgt[2];
      base.fov = goal.fov; base.fog = goal.fog; base.rib = goal.rib; base.hub = goal.hub; base.shx = goal.shx; base.shy = goal.shy; base.dawn = goal.dawn; base.map = goal.map;
    }
    base.eye[1] = Math.max(base.eye[1], 3.2);

    // 마우스 시차: 공간이 살짝 따라 움직임
    ptr.sx += (ptr.x - ptr.sx) * Math.min(1, dt * 4); ptr.sy += (ptr.y - ptr.sy) * Math.min(1, dt * 4);
    var fx = base.tgt[0] - base.eye[0], fy = base.tgt[1] - base.eye[1], fz = base.tgt[2] - base.eye[2], fl = Math.hypot(fx, fy, fz) || 1, h2 = Math.hypot(fx, fz) || 1, am = RM ? 0 : fl * 0.035;
    out.eye[0] = base.eye[0] + (-fz / h2) * ptr.sx * am; out.eye[1] = Math.max(3, base.eye[1] - ptr.sy * am * 0.5); out.eye[2] = base.eye[2] + (fx / h2) * ptr.sx * am;
    out.tgt[0] = base.tgt[0]; out.tgt[1] = base.tgt[1]; out.tgt[2] = base.tgt[2];
    if (prevEye) { for (var j = 0; j < 3; j++) out.vel[j] = mix(out.vel[j], (out.eye[j] - prevEye[j]) / dt, 0.3); } else prevEye = [0, 0, 0];
    prevEye[0] = out.eye[0]; prevEye[1] = out.eye[1]; prevEye[2] = out.eye[2];
    var spd = Math.hypot(out.vel[0], out.vel[1], out.vel[2]);
    out.fov = base.fov; out.fog = base.fog; out.rib = base.rib; out.hub = base.hub; out.shx = base.shx; out.shy = base.shy; out.dawn = base.dawn;
    out.roll = RM ? 0 : clamp(((out.vel[0] * (fz / h2)) - (out.vel[2] * (fx / h2))) * -0.00022, -0.09, 0.09);
    out.time = t; out.speed = spd; out.shipD = shipD; out.shipLat = shipLat; out.shipSpeed = shipSpeed;
    out.svc = ST[cur].svc != null ? ST[cur].svc : -1; out.dock = ST[cur].dock ? 1 : 0; out.hover = hoverSvc; out.procStep = ST[cur].id === 'process' ? procStep : -1;

    if (glOK) { W.render(out); placePins(); }
    hudLive(t, spd);
    el.stage.style.setProperty('--px', ptr.sx.toFixed(3)); el.stage.style.setProperty('--py', ptr.sy.toFixed(3));
  }
  var pinM = { dirty: true, top: 64, n: 0, rect: null, id: '' };
  function pinMeasure() {
    pinM.dirty = false; pinM.n = 0;
    pinM.top = parseFloat(getComputedStyle(doc.documentElement).getPropertyValue('--top')) || 64;
    for (var i = 0; i < pins.length; i++) { var b = pins[i].el.firstChild; pins[i].w = b.offsetWidth; pins[i].h = b.offsetHeight; }
  }
  function pinHit(r, q, g) { return r.l < q.r + g && r.r > q.l - g && r.t < q.b + g && r.b > q.t - g; }
  function placePins() {
    var id = ST[cur].id, moving = !!tw, i, j, vh = W.h, vw = W.w, live = [], placed = [];
    if (pinM.dirty) pinMeasure();
    /* 지금 보이는 패널이 차지한 자리 (가끔만 다시 잼) */
    if (pinM.id !== id || pinM.n++ % 12 === 0) {
      pinM.id = id;
      var pe = doc.querySelector('.panel[data-s="active"] .panel__in'), pr = pe && pe.getBoundingClientRect();
      pinM.rect = pr && pr.width > 0 ? { l: pr.left, r: pr.right, t: pr.top, b: pr.bottom } : null;
    }
    for (i = 0; i < pins.length; i++) {
      var p = pins[i], want = !moving && p.show.indexOf(id) >= 0 && booted && p.w > 0;
      p.want = false;
      if (want || p.on) {
        W.project(p.pos, p.p);
        if (want && p.p.vis && p.p.x > 14 && p.p.x < vw - 14 && p.p.y < vh - 60) { p.want = true; live.push(p); }
      }
      if (p.el.hasAttribute('data-gate')) p.el.classList.toggle('is-lit', procStep >= +p.el.getAttribute('data-gate'));
      if (p.el.classList.contains('pin--svc')) p.el.classList.toggle('is-cur', ST[cur].svc === +p.el.getAttribute('data-hover'));
    }
    live.sort(function (a, b) { return (b.on - a.on) || (a.p.x - b.p.x); });   /* 이미 떠 있는 표지가 자리를 먼저 잡음 */
    for (i = 0; i < live.length; i++) {
      var q = live[i], x = q.p.x, hw = q.w / 2, gap = q.on ? 2 : 7, fit = null;
      var y0 = pinM.top + 12 + q.h + 44, high = q.p.y < y0, y = high ? y0 : q.p.y;   /* high: 가리키는 곳이 화면 위로 벗어나 상단에 붙여 둔 표지 */
      var dx = Math.max(8 + hw - x, Math.min(vw - 8 - hw - x, 0));
      var pt = pinM.rect, row = q.h + 7, dot = { l: x - 5, r: x + 5, t: y - 5, b: y + 5 };
      /* 상자를 너무 멀리 밀어야 하면(점이 상자 밑을 벗어나면) 띄우지 않음 */
      if (Math.abs(dx) <= hw - 10 && !(pt && pinHit(dot, pt, 6))) {
        /* 0: 제자리 · 1,2: 한두 단 위 · -1,-2: 아래(상단에 붙은 표지는 통째로 한두 줄 내리고, 아니면 선만 짧게) */
        var order = q.lift ? [q.lift, 0, -1, 1, -2, 2] : [0, -1, 1, -2, 2];
        for (j = 0; j < order.length && !fit; j++) {
          var o = order[j], down = high && o < 0 ? -o * row : 0, up = o > 0 ? o * row : (o < 0 && !high ? -30 : 0), yy = y + down;
          if (o === -2 && !high) continue;
          var r = { l: x + dx - hw, r: x + dx + hw, t: yy - 44 - up - q.h, b: yy - 44 - up }, k, bad = r.t < pinM.top + 8 || (pt && (pinHit(r, pt, 4) || yy + 6 > pt.t && x > pt.l && x < pt.r));
          for (k = 0; k < placed.length && !bad; k++) bad = pinHit(r, placed[k], gap);
          if (!bad) { fit = r; q.lift = o; q.up = up; q.yy = yy; }
        }
      }
      if (!fit) { q.want = false; continue; }
      placed.push(fit);
      q.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + q.yy.toFixed(1) + 'px,0)';
      if (q.dx !== (dx = Math.round(dx))) { q.dx = dx; q.el.style.setProperty('--dx', dx + 'px'); }
      if (q.upSet !== q.up) { q.upSet = q.up; q.el.style.setProperty('--lift', q.up + 'px'); }
    }
    for (i = 0; i < pins.length; i++) {
      var z = pins[i];
      /* 사라지는 중인 표지도 장면을 따라 움직이게 함 (제자리에 남아 화면 끝에서 잘려 보이지 않도록) */
      if (z.on && !z.want && z.p.vis) z.el.style.transform = 'translate3d(' + z.p.x.toFixed(1) + 'px,' + Math.max(z.p.y, pinM.top + 12 + z.h + 44).toFixed(1) + 'px,0)';
      if (z.want !== z.on) { z.on = z.want; z.el.classList.toggle('is-on', z.want); }
    }
  }
  var HUBGEO = [[37.39, 126.64], [22.29, 114.17], [31.23, 121.49]], hudAcc = 0;
  function dms(v, pos, neg) { var a = Math.abs(v), d = Math.floor(a), m = Math.floor((a - d) * 60); return d + '°' + pad(m) + '′' + (v >= 0 ? pos : neg); }
  function hudLive(t, spd) {
    hudAcc++; if (hudAcc % 3) return;
    var f = W.frame(shipD), u = clamp(shipD / K.L, 0, 1);
    el.ship.setAttribute('transform', 'translate(' + mx(f.z).toFixed(1) + ' ' + my(f.x).toFixed(1) + ')');
    el.done.style.strokeDasharray = u.toFixed(4) + ' 1';
    var a, b, k;
    if (shipD < K.hk) { a = HUBGEO[0]; b = HUBGEO[1]; k = clamp(shipD / K.hk, 0, 1); } else { a = HUBGEO[1]; b = HUBGEO[2]; k = clamp((shipD - K.hk) / (K.L - K.hk), 0, 1); }
    el.pos.textContent = dms(mix(a[0], b[0], k), 'N', 'S') + '  ' + dms(mix(a[1], b[1], k), 'E', 'W');
    void t; void spd;
  }

  /* ───────── 시작 ───────── */
  function boot() {
    build(); buildHud();
    glOK = W.init($('#gl'));
    if (!glOK) doc.body.classList.add('no-gl'); else buildPins();
    window.addEventListener('resize', function () { W.resize(); fitSoon(); pinM.dirty = true; });
    window.addEventListener('load', fitSoon);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKey);
    doc.addEventListener('click', onClick);
    doc.addEventListener('mouseover', onHover); doc.addEventListener('mouseout', onHover);
    window.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; ptr.x = e.clientX / window.innerWidth * 2 - 1; ptr.y = e.clientY / window.innerHeight * 2 - 1; });
    window.addEventListener('hashchange', function () { var i = idx(location.hash.slice(1)); if (i >= 0 && i !== cur) go(i, { silent: true }); });

    // 하늘 위에서 시작해 첫 구간으로 내려옴
    var start = Math.max(0, idx(location.hash.slice(1)));
    cur = start; shipD = ST[start].ship[0]; shipLat = ST[start].ship[1];
    if (glOK) { var ip = W.pose('intro', shipD, shipLat, W.asp, {}); base.eye = ip.eye; base.tgt = ip.tgt; base.fov = ip.fov; base.fog = ip.fog; base.hub = ip.hub; base.dawn = ST[start].dawn; }
    hudSync(); fitAll();
    requestAnimationFrame(tick);
    setTimeout(function () {
      doc.body.classList.remove('is-booting'); booted = true;
      go(start, { force: true, intro: true, dur: RM ? 0.5 : 3.4, silent: !start });
    }, RM ? 200 : 1100);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})();
