// 히어로 지구본의 육지 점 좌표(src/scripts/land-dots.ts)를 만드는 스크립트. 한 번만 실행하면 됩니다.
// 실행: npm i --no-save world-atlas topojson-client d3-geo && node scripts/gen-land-dots.mjs > src/scripts/land-dots.ts
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const topo = require('topojson-client');
const { geoContains } = require('d3-geo');
const world = require('world-atlas/land-50m.json');
const land = topo.feature(world, world.objects.land);
const step = 1.25; const out = [];
for (let lat = -58; lat <= 78; lat += step) {
  const n = Math.max(1, Math.round(360 * Math.cos(lat * Math.PI / 180) / step));
  for (let i = 0; i < n; i++) {
    const lon = -180 + (i + 0.5) * 360 / n;
    if (geoContains(land, [lon, lat])) out.push(Math.round(lat * 100), Math.round(lon * 100));
  }
}
const buf = Buffer.from(new Int16Array(out).buffer);
console.error(out.length / 2, buf.length);
process.stdout.write(`// 육지 점 좌표 (Natural Earth 50m, 공개 데이터). Int16 [lat*100, lon*100] 쌍을 base64로 저장.\n// 생성: scripts/gen-land-dots.mjs\nexport default '${buf.toString('base64')}';\n`);
