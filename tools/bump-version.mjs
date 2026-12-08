#!/usr/bin/env node
// بالا بردن خودکار CACHE_VERSION در sw.js تا گوشی‌ها نسخهٔ جدید را بگیرند.
//   node tools/bump-version.mjs           ← riazi-v1.5.7 → riazi-v1.5.8   (برای hook گیت)
//   node tools/bump-version.mjs --stamp   ← riazi-v1.5.7 → riazi-v1.5.7-<commit>  (برای build در Cloudflare/CI)
// فقط همان یک خط sw.js را عوض می‌کند. CONTENT_V عمداً دست‌نخورده می‌ماند (باید با engine.js هم‌خوان باشد).
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const file = new URL('../sw.js', import.meta.url);
const src = readFileSync(file, 'utf8');
const re = /(const CACHE_VERSION\s*=\s*')([^']+)(')/;
const m = src.match(re);
if (!m) { console.error('bump-version: خط CACHE_VERSION در sw.js پیدا نشد.'); process.exit(1); }
const v = m[2].match(/^(riazi-v)(\d+)\.(\d+)\.(\d+)/);
if (!v) { console.error('bump-version: قالب نسخه ناشناخته است: ' + m[2]); process.exit(1); }

let next;
if (process.argv.includes('--stamp')) {
  let sha = process.env.WORKERS_CI_COMMIT_SHA || process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA || '';
  if (!sha) { try { sha = execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) { /* no git */ } }
  if (!/^[0-9a-f]{7,40}$/i.test(sha)) { console.log('bump-version: شناسهٔ commit پیدا نشد؛ نسخه بدون تغییر ماند.'); process.exit(0); }
  next = `${v[1]}${v[2]}.${v[3]}.${v[4]}-${sha.slice(0, 7).toLowerCase()}`;
} else {
  next = `${v[1]}${v[2]}.${v[3]}.${Number(v[4]) + 1}`;
}
if (next !== m[2]) writeFileSync(file, src.replace(re, `$1${next}$3`));
console.log(`bump-version: ${m[2]} → ${next}`);
