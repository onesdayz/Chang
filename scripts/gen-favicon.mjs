// CHANG 로고의 점 3개(파랑·빨강·주황)로 파비콘과 앱 아이콘을 만듦
// 실행: node scripts/gen-favicon.mjs  (Playwright 로 PNG 렌더링)
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // 미설치 시: npm i --no-save playwright

// 로고 이미지(440x138)에서 측정한 공 위치를 64x64 안에 맞춘 값
const balls = [
  { id: 'b', cx: 10.5, cy: 14.5, r: 7.6, base: '#0a70b6', light: '#5cb8f0', dark: '#03416e' },
  { id: 'r', cx: 31.5, cy: 41.5, r: 15.6, base: '#cd0b09', light: '#ff6a52', dark: '#7a0504' },
  { id: 'o', cx: 55, cy: 24.5, r: 6.4, base: '#ef720d', light: '#ffc36b', dark: '#a84604' },
];

const defs = balls.map((b) => `
    <radialGradient id="g${b.id}" cx="0.36" cy="0.32" r="0.75">
      <stop offset="0" stop-color="${b.light}"/>
      <stop offset="0.45" stop-color="${b.base}"/>
      <stop offset="1" stop-color="${b.dark}"/>
    </radialGradient>`).join('');
const dots = balls.map((b) => `
  <circle cx="${b.cx}" cy="${b.cy}" r="${b.r}" fill="url(#g${b.id})"/>
  <ellipse cx="${(b.cx - b.r * 0.32).toFixed(2)}" cy="${(b.cy - b.r * 0.42).toFixed(2)}" rx="${(b.r * 0.32).toFixed(2)}" ry="${(b.r * 0.2).toFixed(2)}" fill="#fff" fill-opacity=".55" transform="rotate(-30 ${(b.cx - b.r * 0.32).toFixed(2)} ${(b.cy - b.r * 0.42).toFixed(2)})"/>`).join('');

const svg = (bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>${defs}
  </defs>${bg ? `\n  <rect width="64" height="64" fill="${bg}"/>` : ''}
  ${bg ? '<g transform="translate(6.4 6.4) scale(.8)">' : '<g>'}${dots}
  </g>
</svg>
`;

writeFileSync('public/favicon.svg', svg(null));

const browser = await chromium.launch();
const page = await browser.newPage();
const render = async (size, bg, out) => {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>html,body{margin:0;background:transparent}</style>${svg(bg).replace('<svg ', `<svg width="${size}" height="${size}" `)}`);
  await page.screenshot({ path: out, omitBackground: !bg });
};
await render(32, null, 'public/favicon-32.png');
await render(180, '#ffffff', 'public/apple-touch-icon.png');
await render(192, '#ffffff', 'public/icon-192.png');
await render(512, '#ffffff', 'public/icon-512.png');
await browser.close();

writeFileSync('public/site.webmanifest', JSON.stringify({
  name: 'CHANG 주식회사 창',
  short_name: 'CHANG',
  icons: [
    { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
  ],
  theme_color: '#061f3a',
  background_color: '#ffffff',
  display: 'browser',
}, null, 2) + '\n');
console.log('ok');
