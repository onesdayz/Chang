// 로우폴리 일러스트를 PNG로 굽습니다: node scripts/illust/render.mjs  (결과: public/images/illust/*.png → webp 변환은 별도)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // 미설치 시: npm i --no-save playwright
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
const root = resolve(import.meta.dirname, '../..');
const types = { '.html': 'text/html', '.js': 'text/javascript' };
const server = createServer(async (req, res) => {
  try { const p = join(root, decodeURIComponent(req.url.split('?')[0])); res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); res.end(await readFile(p)); }
  catch { res.writeHead(404); res.end(); }
}).listen(4399);
const out = process.argv[2] || join(root, 'public/images/illust');
await mkdir(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage();
p.on('pageerror', (e) => console.error(e.message)); p.on('console', (m) => m.type() === 'error' && console.error(m.text()));
await p.goto('http://localhost:4399/scripts/illust/index.html');
await p.waitForFunction(() => window.ready);
const only = process.argv[3]?.split(',');
for (const name of ['b2b', 'tp', 'marketing', 'medical', 'hubs', 'process', 'contact']) {
  if (only && !only.includes(name)) continue;
  const url = await p.evaluate((n) => window.renderScene(n, 1600), name);
  await writeFile(join(out, `${name}.png`), Buffer.from(url.split(',')[1], 'base64'));
  console.log('rendered', name);
}
await b.close(); server.close();
