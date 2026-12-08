/* ============================================================
   Service Worker — ریاضی ۷۸۹ PWA
   استراتژی کش هوشمند برای عملکرد بالا + آفلاین کامل
   برای انتشار نسخه جدید فقط CACHE_VERSION را افزایش دهید
   ============================================================ */
const CACHE_VERSION = 'riazi-v1.5.7';
// باید با پارامتر ?v= در shared/engine.js و ch/index.html یکی باشد (کلید کش دقیقاً با URL درخواستی تطبیق داده می‌شود)
const CONTENT_V = '20261127';

const SHELL     = CACHE_VERSION + '-shell';     // هسته اپ (کوچک و حیاتی)
const CONTENT   = CACHE_VERSION + '-content';   // فصل‌ها و محتوای آموزشی
const RUNTIME   = CACHE_VERSION + '-runtime';   // درخواست‌های دینامیک

/* ---------- لیست‌های precache ---------- */

// هسته ضروری (اولویت بالا — باید سریع کش شود)
const SHELL_URLS = [
  './',
  './index.html',
  './offline.html',
  './manifest.webmanifest',
  './chapters.json',
  './shared/style.css',
  './shared/common.js',
  './shared/engine.js',
  './shared/g8c3.js',
  './shared/g8c2.js',
  './shared/g8c1.js',
  './shared/g9c1.js',
  './shared/g9c3.js',
  './shared/g7c4.js',
  './fonts/Vazirmatn-Subset.woff2',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './ch/index.html',
  './teacher/index.html'
];

// محتوای آموزشی (آفلاین کامل — بعد از shell کش می‌شود)
const CONTENT_URLS = [
  './content/g7-c1.json?v=' + CONTENT_V,
  './content/g7-c2.json?v=' + CONTENT_V,
  './content/g7-c3.json?v=' + CONTENT_V,
  './content/g7-c4.json?v=' + CONTENT_V,
  './content/g8-c1.json?v=' + CONTENT_V,
  './content/g8-c2.json?v=' + CONTENT_V,
  './content/g8-c3.json?v=' + CONTENT_V,
  './content/g9-c1.json?v=' + CONTENT_V,
  './content/g9-c2.json?v=' + CONTENT_V,
  './content/g9-c3.json?v=' + CONTENT_V,
  './content/game-real.html',
  './content/maze-primes.html',
  './g7-c1/index.html',
  './g7-c2/index.html',
  './g8-c1/index.html',
  './g8-c2/index.html',
  './g9-c1/index.html',
  './g9-c3/index.html'
];

/* ---------- Install ---------- */
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    // ۱. ابتدا هسته را با اولویت بالا کش کن
    const shellCache = await caches.open(SHELL);
    await Promise.allSettled(
      SHELL_URLS.map(async (url) => {
        try {
          const res = await fetch(url, { cache: 'reload' });
          if (res.ok) await shellCache.put(url, res);
        } catch (e) {
          console.warn('[SW] shell fail:', url);
        }
      })
    );

    // محتوای فصل‌ها هنگام نصب دانلود نمی‌شود (سرعت اولین ورود)؛ هر فصل با اولین باز شدن کش می‌شود
    // و دانلود پس‌زمینهٔ همه‌چیز فقط با پیام CACHE_CONTENT از صفحهٔ اصلی انجام می‌شود.
    self.skipWaiting();
  })());
});

/* ---------- Activate ---------- */
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // پاک‌سازی کش‌های قدیمی
    const keys = await caches.keys();
    const keep = new Set([SHELL, CONTENT, RUNTIME]);
    await Promise.all(
      keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k))
    );

    // فعال‌سازی فوری روی همه کلاینت‌ها
    await self.clients.claim();

    // Navigation Preload خاموش است: با آن، هر ورود به صفحه تا رسیدن پاسخ سرور منتظر می‌ماند
    if (self.registration.navigationPreload) {
      try { await self.registration.navigationPreload.disable(); } catch (e) {}
    }
  })());
});

/* ---------- Fetch — استراتژی هوشمند ---------- */
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // فقط همان origin (supabase و منابع خارجی را دست نزن)
  if (url.origin !== self.location.origin) return;

  const path = url.pathname;

  // --- Navigation (HTML pages) ---
  // Network-first + fallback آفلاین قوی
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(handleNavigation(event));
    return;
  }

  // --- فونت‌ها و آیکون‌ها (تغییر نادر) → Cache First ---
  if (path.includes('/fonts/') || path.includes('/icons/') ||
      path.endsWith('.woff2') || path.endsWith('.png') || path.endsWith('.svg')) {
    event.respondWith(cacheFirst(req, SHELL));
    return;
  }

  // --- اسکریپت و استایل هسته → Cache First + background update ---
  if (path.includes('/shared/') || path.endsWith('.css') || path.endsWith('.js')) {
    event.respondWith(cacheFirst(req, SHELL));
    return;
  }

  // --- محتوای آموزشی (JSON و صفحات فصل) → Cache First ---
  if (path.includes('/content/') || path.match(/\/g[789]-c\d+\//) ||
      path.endsWith('.json')) {
    event.respondWith(cacheFirst(req, CONTENT));
    return;
  }

  // --- بقیه → Stale-While-Revalidate ---
  event.respondWith(staleWhileRevalidate(req));
});

/* ---------- استراتژی‌ها ---------- */

async function handleNavigation(event) {
  const req = event.request;

  try {
    // صفحه‌ها «اول کش، همزمان به‌روزرسانی در پس‌زمینه» هستند تا ورود به فصل منتظر سرور نماند.
    // ignoreSearch: همهٔ فصل‌های ch/?c=... یک HTML دارند، پس یک نسخهٔ کش‌شده برای همه کافی است.
    // نسخهٔ تازه با بالا رفتن CACHE_VERSION (هر انتشار) کش قدیمی را عوض می‌کند.
    const cachedNow = (await caches.match(req)) || (await caches.match(req, { ignoreSearch: true }));
    const netP = fetch(req).then((res) => {
      if (res && res.ok) putInCache(RUNTIME, req, res.clone());
      return res;
    });
    if (cachedNow) {
      event.waitUntil(netP.catch(() => {}));
      return cachedNow;
    }
    return await netP;
  } catch (err) {
    // آفلاین: اول همان صفحه، بعد index، بعد offline
    const cached =
      (await caches.match(req)) ||
      (await caches.match('./index.html')) ||
      (await caches.match('./')) ||
      (await caches.match('./offline.html'));

    if (cached) return cached;

    return new Response(
      '<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>آفلاین</title><style>body{font-family:Tahoma,sans-serif;background:#0b1224;color:#f1f5f9;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;text-align:center;padding:24px}a{color:#818cf8}</style></head><body><div><h1>آفلاین هستید</h1><p>صفحه در کش موجود نیست.</p><a href="./">بازگشت به صفحه اصلی</a></div></body></html>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}

async function cacheFirst(req, cacheName) {
  const cached = await caches.match(req);
  if (cached) {
    // به‌روزرسانی در پس‌زمینه (بدون مسدود کردن پاسخ)
    fetch(req).then((res) => {
      if (res && res.ok) putInCache(cacheName, req, res);
    }).catch(() => {});
    return cached;
  }

  try {
    const networkRes = await fetch(req);
    if (networkRes && networkRes.ok) {
      putInCache(cacheName, req, networkRes.clone());
    }
    return networkRes;
  } catch (e) {
    // اگر در CONTENT بود و پیدا نشد، از SHELL هم چک کن
    const fallback = await caches.match(req);
    return fallback || new Response('', { status: 408 });
  }
}

async function staleWhileRevalidate(req) {
  const cache = await caches.open(RUNTIME);
  const cached = await cache.match(req);

  const networkPromise = fetch(req).then((res) => {
    if (res && res.ok) cache.put(req, res.clone());
    return res;
  }).catch(() => null);

  return cached || (await networkPromise) || new Response('', { status: 503 });
}

function putInCache(cacheName, req, res) {
  caches.open(cacheName).then((c) => c.put(req, res)).catch(() => {});
}

/* ---------- پیام‌های کلاینت ---------- */
self.addEventListener('message', (event) => {
  if (!event.data) return;

  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }

  if (event.data.type === 'GET_VERSION') {
    event.ports[0]?.postMessage({ version: CACHE_VERSION });
  }

  // امکان درخواست کش اجباری محتوا از سمت کلاینت
  if (event.data.type === 'CACHE_CONTENT') {
    event.waitUntil(
      caches.open(CONTENT).then((cache) =>
        Promise.allSettled(
          CONTENT_URLS.map(async (url) => {
            try {
              if (await cache.match(url)) return;          // قبلاً کش شده؛ دوباره دانلود نکن
              const res = await fetch(url);
              if (res.ok) await cache.put(url, res);
            } catch (e) {}
          })
        )
      )
    );
  }
});
