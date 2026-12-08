/* ============================================================================
   shared/common.js — تنها منبع حقیقت برای رفتارهای مشترک همهٔ فصل‌ها
   (ورود به کلاس، نشست، ارسال نتیجه برای معلم، مشخصات اختیاری، برچسب سطح‌ها، پیام‌ها)

   هم shared/engine.js (فصل‌های ch/?c=…) و هم صفحه‌های مستقل فصل‌ها از همین فایل
   استفاده می‌کنند. اگر متن یا قاعده‌ای باید عوض شود، فقط همین‌جا عوض کنید.

   قاعدهٔ یکسان آزمون در همهٔ فصل‌ها:
   • برای دادن آزمون و ثبت نمره، «ورود به کلاس» با این فیلدهای اجباری لازم است:
     کد کلاس، نام، نام خانوادگی، کلاس، مدرسه و رمز. معلم باید بداند هر نمره مال کیست.
     نام، نام خانوادگی، کلاس و مدرسه همراه ورود به سرور می‌رود (داخل p_name).
   • مشخصات تکمیلی (نام پدر، شهر) اختیاری است و فقط روی همین دستگاه می‌ماند.
   ========================================================================== */
(function (w) {
  'use strict';

  var SB = 'https://qwpmbprjdwrxwhwgdekt.supabase.co',
      KEY = 'sb_publishable_p8FrC24bNtoAlgyxoFvPsQ_tFj0L9fB';

  var R = {};

  /* ---------- ثابت‌ها (در همهٔ فصل‌ها یکسان) ---------- */
  R.LEVELS = ['آسان', 'متوسط', 'سخت', 'ترکیبی'];          // شاخص ۰ تا ۳ = p_level در سرور
  R.LEVEL_KEYS = ['easy', 'medium', 'hard', 'mixed'];
  R.COUNTS = [5, 10, 15];
  R.DEFAULT_COUNT = 10;
  R.GRADES = { 7: 'هفتم', 8: 'هشتم', 9: 'نهم' };
  R.PROFILE_FIELDS = [
    ['fn', 'نام', 25], ['ln', 'نام خانوادگی', 25], ['fa', 'نام پدر', 25],
    ['sc', 'مدرسه', 40], ['ci', 'شهر', 30], ['kl', 'کلاس', 20]
  ];
  R.REQUIRED = ['fn', 'ln', 'kl', 'sc'];   // اجباری برای ثبت نمره (در ورود به کلاس)
  var SESS_KEY = 'rs', QUEUE_KEY = 'rq', PROFILE_KEY = 'rp', SESS_TTL = 8 * 3600 * 1000;

  /* ---------- پیام‌ها (متن یکسان در همهٔ فصل‌ها) ---------- */
  R.MSG = {
    loginTitle: 'ورود به کلاس',
    loginHint: 'نتیجهٔ آزمونت برای معلمت ثبت می‌شود؛ پس همهٔ فیلدها اجباری است تا معلم بداند نمره مال کیست.',
    loginCode: 'کد کلاس (معلم به تو می‌دهد)',
    loginFirst: 'نام',
    loginLast: 'نام خانوادگی',
    loginClass: 'کلاس (مثلاً ۷-۲)',
    loginSchool: 'نام مدرسه',
    loginPin: 'رمز ۴ رقمی (فقط عدد؛ بار اول خودت انتخاب کن)',
    loginBtn: 'ورود',
    loginBusy: 'در حال ورود…',
    loginInvalid: 'کد کلاس، نام، نام خانوادگی، کلاس، مدرسه و رمز (دقیقاً ۴ رقم) را کامل وارد کن.',
    wrongGrade: function (g) { return 'این کد کلاس مال پایهٔ ' + (R.GRADES[g] || g) + ' است. کد کلاس پایهٔ خودت را وارد کن.'; },
    offline: 'ارتباط با سرور برقرار نشد. اینترنت را بررسی کن.',
    loginFail: function (m) { return 'ورود انجام نشد: ' + m; },
    notLogged: 'وارد نشده',
    login: 'ورود',
    logout: 'خروج',
    sharedDevice: 'این دستگاه مشترک است؟ برای حفظ حریم خصوصی، پیشرفت و مشخصات ذخیره‌شدهٔ این دستگاه هم پاک شود؟',
    noLoginResult: 'نتیجه برای معلم ثبت نشد (بدون ورود).',
    sending: 'در حال ثبت نتیجه…',
    sendFail: 'ثبت انجام نشد؛ نتیجه نگه داشته شد و بعداً دوباره ارسال می‌شود.',
    sendOk: '✅ نتیجه برای معلم ثبت شد.',
    profileTitle: '👤 مشخصات تکمیلی (اختیاری)',
    profileHint: 'نام، کلاس و مدرسه را موقع ورود وارد کرده‌ای. این دو مورد اختیاری است، فقط روی همین دستگاه می‌ماند و برای خروجی CSV و پشتیبان به کار می‌رود.',
    correct: '✅ آفرین! درست بود.',
    wrong: '❌ اشتباه بود.',
    csvNeedsName: 'برای خروجی ابتدا وارد کلاس شو.'
  };
  R.TOPICS_TITLE = 'مبحث‌های این فصل';
  R.FOOTER = 'ساخته‌شده توسط <strong>علیرضا هومان</strong> · © ۲۰۲۶ — همه حقوق محفوظ است.';
  var ERR = {
    'wrong pin': 'رمز اشتباه است.',
    'bad class': 'کد کلاس معتبر نیست.',
    'bad pin': 'رمز نامعتبر است (باید دقیقاً ۴ رقم باشد).',
    'too many attempts': 'تلاش‌های زیاد؛ چند دقیقه بعد دوباره امتحان کن.'
  };

  // پیام و ستارهٔ پایان آزمون: آستانه‌ها و متن در همهٔ فصل‌ها یکسان است
  R.scoreFeedback = function (p) {
    if (p >= 90) return { stars: '⭐⭐⭐⭐⭐', msg: 'عالی بودی! تو یک قهرمان ریاضی هستی! 🏆', confetti: true };
    if (p >= 75) return { stars: '⭐⭐⭐⭐', msg: 'خیلی خوب بود! ادامه بده، داری عالی پیشرفت می‌کنی! 💪', confetti: true };
    if (p >= 60) return { stars: '⭐⭐⭐', msg: 'خوب بود! با کمی تمرین بیشتر عالی می‌شی! 🌟' };
    if (p >= 40) return { stars: '⭐⭐', msg: 'نمره قابل قبولی گرفتی. بخش آموزش را دوباره مرور کن! 📚' };
    return { stars: '⭐', msg: 'اشکالی نداره! یادگیری با تمرین بهتر می‌شه. دوباره تلاش کن! 🔄' };
  };

  /* ---------- ذخیره‌سازی ---------- */
  var mem = {}, smem = {};
  var ls = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return mem[k] == null ? null : mem[k]; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { mem[k] = v; } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { delete mem[k]; } }
  };
  var ss = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return smem[k] == null ? null : smem[k]; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) { smem[k] = v; } }
  };
  R.ls = ls;

  /* ---------- ابزارها ---------- */
  var $ = function (id) { return document.getElementById(id); };
  R.FA = function (s) { return String(s).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); };
  R.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  R.clean = function (s) {            // پاک‌سازی نام (حروف عربی → فارسی، فاصله‌ها، نویسه‌های کنترلی)
    return String(s == null ? '' : s)
      .replace(/[\u0000-\u001f<>|\u200e\u200f\u202a-\u202e\u2066-\u2069\u0640]/g, '')
      .replace(/ك/g, 'ک').replace(/[يى]/g, 'ی')
      .replace(/\s+/g, ' ').replace(/\u200c{2,}/g, '\u200c')
      .replace(/^[\s\u200c]+|[\s\u200c]+$/g, '');
  };
  function splitName(full) {
    var t = String(full || '').trim(), i = t.lastIndexOf(' ');
    return i > 0 ? [t.slice(0, i), t.slice(i + 1)] : [t, ''];
  }

  async function rpc(fn, b) {
    var t0 = performance.now();
    var r = await fetch(SB + '/rest/v1/rpc/' + fn, {
      method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(b)
    });
    var t = await r.text();
    perfMark('rpc ' + fn, Math.round(performance.now() - t0));
    if (!r.ok) { var m = ''; try { m = JSON.parse(t).message || ''; } catch (e) {} throw new Error(m || ('HTTP ' + r.status)); }
    return t ? JSON.parse(t) : null;
  }

  /* ---------- نشست (فقط همین تب، ۸ ساعت، یک کلید برای همهٔ فصل‌ها) ---------- */
  // کلیدهای قدیمی هر پایه (r7s / r8s / r9s) به کلید واحد منتقل می‌شوند تا دانش‌آموز
  // هنگام رفتن از یک فصل به فصل دیگر دوباره وارد نشود.
  (function migrateSession() {
    ['r7s', 'r8s', 'r9s'].forEach(function (k) {
      ls.del(k);
      var v = ss.get(k);
      if (v && v !== 'null') { if (!ss.get(SESS_KEY) || ss.get(SESS_KEY) === 'null') ss.set(SESS_KEY, v); ss.set(k, 'null'); }
    });
    ls.del(SESS_KEY);
  })();

  R.session = function () {
    try {
      var x = JSON.parse(ss.get(SESS_KEY) || 'null');
      if (x && (!x.t || Date.now() - x.t > SESS_TTL || !x.fn || !x.ln || !x.kl || !x.sc)) { ss.set(SESS_KEY, 'null'); return null; }   // نشست بدون کلاس/مدرسه معتبر نیست
      return x;
    } catch (e) { return null; }
  };

  /* ---------- مشخصات اختیاری (یک کلید و یک مجموعه فیلد برای همهٔ فصل‌ها) ---------- */
  R.profile = {
    get: function () {
      var p = {};
      try { p = JSON.parse(ls.get(PROFILE_KEY) || '{}') || {}; } catch (e) { p = {}; }
      var o = {};
      R.PROFILE_FIELDS.forEach(function (f) { o[f[0]] = typeof p[f[0]] === 'string' ? R.clean(p[f[0]]).slice(0, f[2]) : ''; });
      return o;
    },
    set: function (p) {
      var o = {};
      R.PROFILE_FIELDS.forEach(function (f) { o[f[0]] = R.clean(p[f[0]] || '').slice(0, f[2]); });
      ls.set(PROFILE_KEY, JSON.stringify(o));
      return o;
    }
  };
  // انتقال مشخصات ذخیره‌شدهٔ قدیمی (صفحه‌های مستقل: riazi7_/riazi8_…_student_v1 و r9p) به کلید واحد rp
  (function migrateProfile() {
    if (ls.get(PROFILE_KEY)) return;
    var found = null;
    ['riazi7_f1_student_v1', 'riazi8_f1_student_v1'].forEach(function (k) {
      if (found) return;
      var raw = ls.get(k); if (!raw) return;
      try {
        var o = JSON.parse(raw);
        if (o && typeof o === 'object') found = { fn: o.f, ln: o.l, fa: o.father, sc: o.school, ci: o.city, kl: o.klass };
      } catch (e) { var sp = splitName(raw); if (sp[0] && sp[0] !== 'دانش‌آموز') found = { fn: sp[0], ln: sp[1] }; }
    });
    if (!found) { try { var o9 = JSON.parse(ls.get('r9p') || 'null'); if (o9 && typeof o9 === 'object') found = o9; } catch (e) {} }
    if (found) R.profile.set(found);
  })();

  // هویت دانش‌آموز برای تاریخچهٔ محلی: مشخصات (اگر پر شده) وگرنه نام ورود به کلاس
  R.identity = function () {
    var p = R.profile.get(), x = R.session();
    var fn = p.fn, ln = p.ln;
    if (x) { fn = x.fn; ln = x.ln; p.fn = x.fn; p.ln = x.ln; p.kl = x.kl; p.sc = x.sc; }
    return { fn: fn || '', ln: ln || '', full: (fn + ' ' + ln).trim() || 'دانش‌آموز', profile: p };
  };

  /* ---------- جعبهٔ مشخصات اختیاری (در بخش آزمون همهٔ فصل‌ها یکسان) ---------- */
  R.profileBoxHTML = function () {
    return '<details class="rz-profile" id="rzProfile"><summary>' + R.MSG.profileTitle + '</summary>' +
      '<p class="rz-hint">' + R.MSG.profileHint + '</p><div class="rz-pgrid">' +
      R.PROFILE_FIELDS.filter(function (f) { return R.REQUIRED.indexOf(f[0]) < 0; }).map(function (f) {
        return '<label>' + f[1] + '<input type="text" maxlength="' + f[2] + '" data-pf="' + f[0] + '" autocomplete="off"></label>';
      }).join('') + '</div></details>';
  };
  R.bindProfileBox = function (root) {
    var box = (root || document).querySelector('#rzProfile'); if (!box) return;
    var p = R.profile.get(), id = R.identity();
    box.querySelectorAll('[data-pf]').forEach(function (inp) {
      inp.value = p[inp.dataset.pf] || '';
      inp.oninput = function () { var cur = R.profile.get(); cur[inp.dataset.pf] = inp.value; R.profile.set(cur); };
    });
  };

  /* ---------- صف و ارسال نتیجه برای معلم ---------- */
  var chapter = '';
  function qget() { try { var a = JSON.parse(ls.get(QUEUE_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  (function migrateQueue() {          // صف‌های قدیمی هر پایه (r7q / r8q / r9q) به صف واحد
    ['r7q', 'r8q', 'r9q'].forEach(function (k) {
      var raw = ls.get(k); if (!raw) return;
      try { var old = JSON.parse(raw); if (Array.isArray(old) && old.length) { ls.set(QUEUE_KEY, JSON.stringify(qget().concat(old).slice(-50))); } } catch (e) {}
      ls.del(k);
    });
  })();

  var flushing = null;
  R.flush = function () {
    if (flushing) return flushing;
    flushing = (async function () {
      var x = R.session(); if (!x) return 0;
      var q = qget(), left = [], fail = 0;
      for (var i = 0; i < q.length; i++) {
        var r = q[i];
        if (r.sid && r.sid !== x.sid) { left.push(r); continue; }
        try {
          await rpc('submit_result', { p_sid: x.sid, p_pin: x.pin, p_chapter: r.c || chapter, p_level: r.l, p_total: r.n, p_correct: r.ok, p_by_topic: r.t });
        } catch (e) { left.push(r); fail++; }
      }
      ls.set(QUEUE_KEY, JSON.stringify(left.slice(-50)));
      return fail;
    })();
    var done = function () { flushing = null; };
    flushing.then(done, done);
    return flushing;
  };

  var toastTimer;
  R.toast = function (t) {
    var e = $('sst'); if (!e) return;
    e.textContent = t; e.style.display = 'block';
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { e.style.display = 'none'; }, 6000);
  };

  // r = { c: شناسهٔ فصل, l: سطح ۰..۳, n: تعداد سؤال, ok: درست‌ها, t: { شناسهٔ مبحث: [درست, کل] } }
  R.submit = async function (r) {
    var x = R.session();
    if (!x) { R.toast(R.MSG.noLoginResult); return 'nologin'; }
    var q = qget(); q.push({ c: r.c || chapter, l: r.l, n: r.n, ok: r.ok, t: r.t, sid: x.sid });
    ls.set(QUEUE_KEY, JSON.stringify(q.slice(-50)));
    R.toast(R.MSG.sending);
    var left = await R.flush();
    R.toast(left ? R.MSG.sendFail : R.MSG.sendOk);
    return left ? 'queued' : 'sent';
  };

  /* ---------- پاک‌سازی دستگاه مشترک ---------- */
  R.wipeLocal = function () {
    try {
      Object.keys(localStorage).filter(function (k) { return /^(riazi\d_|h_g\d-c\d+$|r[789][a-z0-9]{1,2}$|rp$|rs$|rq$)/.test(k); })
        .forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
  };


  /* ---------- راهنما و حریم خصوصی (یک متن برای همهٔ فصل‌ها؛ با رفتار واقعی برنامه هماهنگ است) ---------- */
  R.helpHTML = function () {
    return '<h2>ℹ️ راهنمای استفاده</h2><ul style="list-style:none;padding:0;line-height:2.2">' +
      '<li>✅ در بخش <strong>آموزش</strong> هر مبحث را با مثال و ابزارهای تعاملی یاد بگیر.</li>' +
      '<li>✅ برای دادن آزمون باید <strong>وارد کلاس</strong> شده باشی (کد کلاس، نام، نام خانوادگی، کلاس، مدرسه و رمز؛ همه اجباری است تا معلم بداند نمره مال کیست). بعد در بخش <strong>آزمون</strong> سطح (آسان، متوسط، سخت یا ترکیبی) و تعداد سؤال (۵، ۱۰ یا ۱۵) را انتخاب کن.</li>' +
      '<li>✅ سؤال‌ها هر بار به‌صورت تصادفی از بانک سؤال‌ها انتخاب می‌شوند؛ بعد از هر پاسخ بازخورد و توضیح می‌گیری.</li>' +
      '<li>✅ بعد از هر آزمون، نتیجه برای معلم کلاست ثبت می‌شود و روند خودت را در بخش <strong>پیشرفت</strong> می‌بینی.</li>' +
      '<li>✅ نام پدر و شهر <strong>اختیاری</strong> است و برای آزمون لازم نیست.</li>' +
      '</ul><h3 style="margin-top:20px">حریم خصوصی و ذخیرهٔ داده</h3><ul style="list-style:none;padding:0;line-height:2">' +
      '<li>🔒 <strong>ورود به کلاس:</strong> کد کلاس، نام، نام خانوادگی، کلاس، مدرسه و رمز به سرور (سرویس Supabase) ارسال می‌شود و نتیجهٔ هر آزمون (فصل، سطح، تعداد سؤال و پاسخ درست به تفکیک مبحث) برای معلم کلاس ثبت می‌شود.</li>' +
      '<li>🔒 <strong>فقط روی همین دستگاه:</strong> تاریخچهٔ آزمون‌ها و مشخصات اختیاری (نام پدر، شهر) در حافظهٔ مرورگر می‌مانند و به سرور ارسال نمی‌شوند.</li>' +
      '<li>📥 با «پشتیبان‌گیری» و «خروجی CSV» در بخش پیشرفت می‌توانی از تاریخچه نسخه بگیری.</li>' +
      '<li>🗑️ با «خروج» روی رایانهٔ مشترک می‌توانی پیشرفت و مشخصات ذخیره‌شدهٔ دستگاه را هم پاک کنی.</li>' +
      '<li>⚠️ اگر داده‌های مرورگر پاک شود یا در حالت ناشناس کار کنی، تاریخچهٔ محلی از بین می‌رود؛ پشتیبان بگیر.</li></ul>';
  };

  /* ---------- پاورقی یکسان ---------- */
  function buildFooter() {
    var f = document.querySelector('footer');
    if (!f) { f = document.createElement('footer'); f.className = 'rz-footer'; var anchor = $('lg'); document.body.insertBefore(f, anchor || null); }
    f.innerHTML = R.FOOTER;
  }


  /* ---------- اندازه‌گیری سرعت: صفحه را با ?perf=1 باز کنید (مثلاً /g7-c1/?perf=1) ----------
     نوار کوچکی بالای صفحه نشان می‌دهد وقت کجا می‌رود. بدون این پارامتر هیچ کاری نمی‌کند. */
  var PERF = /[?&]perf=1(&|$)/.test(location.search), pm = {};
  function perfMark(k, v) {
    if (!PERF) return;
    if (pm[k] == null || k.indexOf('rpc ') === 0) pm[k] = v == null ? Math.round(performance.now()) : v;
    perfPaint();
  }
  function perfPaint() {
    try { perfPaint2(); } catch (e) {}   // اندازه‌گیری هرگز نباید برنامه را خراب کند
  }
  function perfPaint2() {
    var ge = function (k) { return performance.getEntriesByType ? performance.getEntriesByType(k) : []; };
    var nav = ge('navigation')[0] || {};
    var res = ge('resource').filter(function (e) { return /shared\/common\.js/.test(e.name); })[0];
    var L = [];
    L.push('سرور تا اولین بایت (TTFB): ' + Math.round(nav.responseStart || 0) + ' ms');
    L.push('پایان دانلود صفحه: ' + Math.round(nav.responseEnd || 0) + ' ms');
    if (res) L.push('دانلود common.js: ' + Math.round(res.duration) + ' ms' + (res.transferSize === 0 ? ' (از کش)' : ''));
    if (pm.overlay != null) L.push('نمایش فرم ورود در: ' + pm.overlay + ' ms');
    if (nav.domContentLoadedEventEnd) L.push('آماده شدن کامل صفحه (DCL): ' + Math.round(nav.domContentLoadedEventEnd) + ' ms');
    Object.keys(pm).forEach(function (k) { if (k.indexOf('rpc ') === 0) L.push('پاسخ سرور ' + k.slice(4) + ': ' + pm[k] + ' ms'); });
    L.push('service worker فعال: ' + (navigator.serviceWorker && navigator.serviceWorker.controller ? 'بله' : 'خیر'));
    var el = document.getElementById('rz-perf');
    if (!el) {
      el = document.createElement('div'); el.id = 'rz-perf';
      el.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:100001;background:#000c;color:#7dd3fc;font:12px/1.7 Tahoma,sans-serif;padding:6px 10px;direction:rtl;pointer-events:none';
      (document.body || document.documentElement).appendChild(el);
    }
    el.innerHTML = L.join('<br>');
  }
  if (PERF) {
    window.addEventListener('load', function () { setTimeout(perfPaint, 50); });
    setTimeout(perfPaint, 1500); setTimeout(perfPaint, 5000);
  }

  /* ---------- رابط ورود (متن و ظاهر یکسان در همهٔ فصل‌ها) ---------- */
  var CSS = '#lg{position:fixed;inset:0;background:rgba(5,10,25,.93);display:none;align-items:center;justify-content:center;padding:16px;z-index:9999}' +
    '#lg .box{width:100%;max-width:380px;background:#152238;border:1px solid #2a3f5f;border-radius:18px;padding:22px;color:#f1f5f9;font-family:inherit;max-height:100%;overflow:auto}' +
    '#lg h2{margin:0 0 6px;font-size:1.25rem}#lg .rz-hint{color:#94a3b8;font-size:.9rem;margin:0 0 6px}' +
    '#lg label{display:block;margin:8px 0}' +
    '#lg input{width:100%;font:inherit;background:#0f1a30;color:#f1f5f9;border:1px solid #2a3f5f;border-radius:10px;padding:8px 10px}' +
    '#lg input:-webkit-autofill{-webkit-text-fill-color:#f1f5f9;box-shadow:0 0 0 40px #0f1a30 inset}' +
    '#lg .r{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}' +
    '#lg button{font:inherit;font-weight:600;color:#fff;background:linear-gradient(135deg,#6366f1,#ec4899);border:2px solid transparent;border-radius:12px;padding:8px 14px;cursor:pointer}' +
    '#lgm{color:#fca5a5;min-height:1.6em;margin:6px 0 0}' +
    '#who{text-align:center;color:#94a3b8;margin:6px 0}#who a{color:inherit;text-decoration:underline}' +
    '#sst{position:fixed;bottom:14px;left:50%;transform:translateX(-50%);background:#152238;border:1px solid #2a3f5f;color:#f1f5f9;border-radius:12px;padding:8px 16px;z-index:9998;display:none;max-width:92vw;text-align:center}' +
    '.rz-footer{text-align:center;color:#94a3b8;font-size:.8rem;margin:24px 12px 14px;line-height:1.9}' +
    '.rz-profile{background:rgba(99,102,241,.08);border:1px solid #2a3f5f;border-radius:14px;padding:10px 14px;margin:12px 0}' +
    '.rz-profile summary{cursor:pointer;font-weight:700}' +
    '.rz-hint{color:#94a3b8;font-size:.88rem;margin:6px 0}' +
    '.rz-pgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}' +
    '.rz-pgrid label{display:block;font-size:.9rem}' +
    '.rz-pgrid input{width:100%;font:inherit;background:#0f1a30;color:#f1f5f9;border:1px solid #2a3f5f;border-radius:10px;padding:6px 10px}';

  function who() {
    var x = R.session(), el = $('who'); if (!el) return;
    el.innerHTML = x
      ? '👤 ' + R.esc(x.fn + ' ' + x.ln) + ' (' + R.esc(x.kl) + ') — <a href="#" id="out">' + R.MSG.logout + '</a>'
      : R.MSG.notLogged + ' — <a href="#" id="inn">' + R.MSG.login + '</a>';
    var o = $('out') || $('inn');
    o.onclick = function (e) {
      e.preventDefault();
      if (x) { ss.set(SESS_KEY, 'null'); if (confirm(R.MSG.sharedDevice)) R.wipeLocal(); }
      showLogin();
    };
  }
  function showLogin() {
    var lg = $('lg'); if (lg) lg.style.display = 'flex';
    perfMark('overlay');
    var sp = $('pwa-splash'); if (sp) { sp.classList.add('hide'); setTimeout(function () { if (sp.parentNode) sp.remove(); }, 480); }   // splash نباید روی فرم ورود بماند
  }

  function buildUI() {
    var old = $('lg'); if (old) old.remove();
    var oldS = $('sst'); if (oldS) oldS.remove();
    if (!$('rz-common-css')) { var st = document.createElement('style'); st.id = 'rz-common-css'; st.textContent = CSS; document.head.appendChild(st); }
    var M = R.MSG, d = document.createElement('div');
    d.innerHTML = '<div id="lg" role="dialog" aria-modal="true" aria-labelledby="lgt"><div class="box">' +
      '<h2 id="lgt">' + M.loginTitle + '</h2><p class="rz-hint">' + M.loginHint + '</p>' +
      '<label>' + M.loginCode + '<input type="text" id="lc" maxlength="20" autocomplete="off" dir="ltr"></label>' +
      '<label>' + M.loginFirst + '<input type="text" id="lfn" maxlength="25" autocomplete="off" required></label>' +
      '<label>' + M.loginLast + '<input type="text" id="lln" maxlength="25" autocomplete="off" required></label>' +
      '<label>' + M.loginClass + '<input type="text" id="lkl" maxlength="20" autocomplete="off" required></label>' +
      '<label>' + M.loginSchool + '<input type="text" id="lsc" maxlength="40" autocomplete="off" required></label>' +
      '<label>' + M.loginPin + '<input type="password" id="lp" inputmode="numeric" maxlength="4" autocomplete="off"></label>' +
      '<div id="lgm" role="alert"></div>' +
      '<div class="r"><button id="lgo" type="button">' + M.loginBtn + '</button></div></div></div><div id="sst" role="status" aria-live="polite"></div>';
    while (d.firstChild) document.body.appendChild(d.firstChild);
  }

  async function doLogin() {
    var M = R.MSG, code = $('lc').value.trim(), pin = $('lp').value.trim().replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
    var fn = R.clean($('lfn').value).slice(0, 25), ln = R.clean($('lln').value).slice(0, 25),
        kl = R.clean($('lkl').value).slice(0, 20), sc = R.clean($('lsc').value).slice(0, 40);
    if (!/^[A-Za-z0-9_-]{2,20}$/.test(code) || fn.length < 2 || ln.length < 2 || kl.length < 1 || sc.length < 2 || !/^\d{4}$/.test(pin)) { $('lgm').textContent = M.loginInvalid; return; }
    // معلم باید نام، کلاس و مدرسه را ببیند؛ سرور فقط p_name دارد، پس همه داخل آن می‌رود
    var name = (fn + ' ' + ln + ' | ' + kl + ' | ' + sc).slice(0, 100);
    $('lgm').textContent = M.loginBusy;
    try {
      var g = await rpc('class_grade', { p_code: code }).catch(function () { return null; });
      if (g != null && String(g) !== chapter.charAt(1)) { $('lgm').textContent = M.wrongGrade(g); return; }
      var id = await rpc('join_class', { p_code: code, p_name: name, p_pin: pin });
      ss.set(SESS_KEY, JSON.stringify({ sid: id, pin: pin, name: name, fn: fn, ln: ln, kl: kl, sc: sc, t: Date.now() }));
      var pr = R.profile.get(); pr.fn = fn; pr.ln = ln; pr.kl = kl; pr.sc = sc; R.profile.set(pr);
      $('lgm').textContent = ''; $('lp').value = '';
      $('lg').style.display = 'none'; who(); R.flush();
      if (typeof R.onLogin === 'function') R.onLogin(R.session());
    } catch (e) {
      $('lgm').textContent = ERR[e.message] || ((String(e.message).indexOf('HTTP') === 0 || e.name === 'TypeError') ? M.offline : M.loginFail(e.message));
    }
  }

  // هر صفحه یک‌بار صدا می‌زند: Riazi.init({ chapter: 'g7-c1' })
  // می‌شود چند بار صدا زد: بار اول (هرچه زودتر، بالای صفحه) فرم را می‌سازد و بارهای بعد فقط شناسهٔ فصل را به‌روز می‌کند.
  var inited = false;
  R.init = function (opt) {
    var ch = String((opt && opt.chapter) || '');
    if (ch) chapter = ch;
    if (inited) return;
    inited = true;
    buildUI();
    buildFooter();
    $('lgo').onclick = doLogin;
    ['lc', 'lfn', 'lln', 'lkl', 'lsc', 'lp'].forEach(function (id) { $(id).addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doLogin(); } }); });
    who();
    if (!R.session()) showLogin(); else R.flush();
    setInterval(function () { if (!R.session()) showLogin(); }, 30000);
  };

  w.Riazi = R;
})(window);
