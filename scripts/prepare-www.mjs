// کپی فایل‌های وب اپ به پوشه‌ی www (ورودی مشترک Capacitor و Electron)
import { cpSync, rmSync, mkdirSync, readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const out = join(root, 'www');

// چیزهایی که نباید داخل اپ بروند
const EXCLUDE = new Set([
  'www', 'assets', 'node_modules', 'android', 'ios', 'dist-desktop', 'electron', 'scripts',
  'tools', 'AUDIT', 'supabase', '.git', '.github',
  '_headers', '.assetsignore', 'wrangler.jsonc',
  'package.json', 'package-lock.json', 'capacitor.config.json',
  'LICENSE', 'README.md', 'README.txt', 'README-APPS.md', 'SECURITY.md',
  'SECURITY-AUDIT.md', 'CHANGELOG.md', 'CHANGES-ALL.md', 'CHANGES-g9-c3.md', '.gitignore',
]);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const name of readdirSync(root)) {
  if (EXCLUDE.has(name)) continue;
  cpSync(join(root, name), join(out, name), { recursive: true });
}
console.log('www/ آماده شد:', readdirSync(out).join(', '));

// --- لینک‌های پوشه‌ای را صریح می‌کنیم (فقط در نسخه‌ی www، کد اصلی دست نمی‌خورد) ---
// سرور داخلی اندروید برای مسیر «ch/?c=..» فایل index.html پوشه را نمی‌دهد و صفحه‌ی اصلی برمی‌گردد.
const FIXES = [
  ['ch/?c=', 'ch/index.html?c='],
  ['href="teacher/"', 'href="teacher/index.html"'],
  ['href="../"', 'href="../index.html"'],
  ['href="./"', 'href="./index.html"'],
];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const f = join(dir, name);
    if (statSync(f).isDirectory()) { walk(f); continue; }
    if (!/\.(html|js|json)$/.test(name)) continue;
    let t = readFileSync(f, 'utf8'), o = t;
    for (const [a, b] of FIXES) t = t.split(a).join(b);
    if (t !== o) { writeFileSync(f, t); console.log('اصلاح لینک‌ها:', f.slice(out.length + 1)); }
  }
}
walk(out);
