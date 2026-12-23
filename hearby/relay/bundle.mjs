// Builds dist/worker.js: the relay with the guest page inside (gzipped), for deploying without
// static assets. Run: node hearby/relay/bundle.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
const here = new URL('.', import.meta.url);
const web = new URL('../android/app/src/main/assets/web/', here);
const pages = {};
const sums = {};
for (const name of ['index.html', 'hearby-web.js']) {
  const gz = gzipSync(readFileSync(new URL(name, web)), { level: 9 });
  pages[name] = gz.toString('base64');
  sums[name] = createHash('sha256').update(gz).digest('hex');
}
const src = readFileSync(new URL('src/worker.js', here), 'utf8');
if (!src.includes('const PAGES = {};')) throw new Error('marker missing');
mkdirSync(new URL('dist/', here), { recursive: true });
writeFileSync(new URL('dist/worker.js', here), src.replace('const PAGES = {};', 'const PAGES = ' + JSON.stringify(pages) + ';'));
console.log(JSON.stringify(sums));
