/* ============================================================
   ریاضی هشتم — فصل ۲ (حساب عددهای طبیعی): ابزارهای تعاملی
   engine.js بعد از نمایش هر درس G8C2.mount را صدا می‌زند؛
   هر <div data-g8="نام"> با ابزار همنام جایگزین می‌شود.
   ============================================================ */
(function(){
'use strict';
const FA=s=>String(s).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const SP=s=>FA(s).replace(/[۰-۹]/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'['۰۱۲۳۴۵۶۷۸۹'.indexOf(d)]);
const NORM=s=>String(s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim();
const L=a=>a.map(FA).join('، ');
const isP=n=>{if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true};
const divs=n=>{const r=[];for(let i=1;i<=n;i++)if(n%i===0)r.push(i);return r};
const fact=n=>{const f=[];for(let p=2;p*p<=n;p++){let e=0;while(n%p===0){n/=p;e++}if(e)f.push([p,e])}if(n>1)f.push([n,1]);return f};
const fstr=f=>f.map(([p,e])=>FA(p)+(e>1?SP(e):'')).join(' × ');
const COL={am:'#fbbf24',ok:'#34d399',no:'#f87171',bl:'#60a5fa',mu:'#94a3b8',bg:'#0f1a30'};
const svg=(w,h,i)=>`<svg viewBox="0 0 ${w} ${h}" class="g8svg" xmlns="http://www.w3.org/2000/svg" role="img">${i}</svg>`;
const num=(k,val,min,max,w)=>`<input class="g8in" data-k="${k}" inputmode="numeric" autocomplete="off" value="${val}" style="width:${w||100}px" aria-label="عدد">`;
const readInt=(el,min,max)=>{const v=NORM(el.value);if(!/^\d+$/.test(v))return null;const n=+v;return n>=min&&n<=max?n:null};
const W={};

/* ---------- مبحث ۱: شمارنده‌ها جفت‌جفت ---------- */
W.pairs=function(el){
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 امتحان کن: شمارنده‌های هر عدد</div>
   <p class="g8s">یک عدد (۱ تا ۲۰۰) بنویس یا با دکمه‌ها عوض کن. شمارنده‌ها جفت‌جفت پیدا می‌شوند و حاصل‌ضرب هر جفت همان عدد است.</p>
   <div class="g8row"><button class="g8mini" data-d="-1">−</button>${num('n',36,1,200,80)}<button class="g8mini" data-d="1">+</button></div>
   <div class="g8fig"></div><div class="g8info"></div></div>`;
  const inp=el.querySelector('[data-k=n]'),fig=el.querySelector('.g8fig'),info=el.querySelector('.g8info');
  function draw(){
    const n=readInt(inp,1,200);
    if(n===null){info.innerHTML='<div class="g8bad">یک عدد طبیعی بین ۱ تا ۲۰۰ بنویس.</div>';fig.innerHTML='';return}
    const D=divs(n),k=D.length,W_=Math.max(300,k*34+30),pos=i=>W_/2+(i-(k-1)/2)*Math.min(40,(W_-50)/Math.max(k-1,1));
    let g='';const cols=['#fbbf24','#34d399','#60a5fa','#f472b6','#a78bfa','#fb923c','#2dd4bf'];
    const half=Math.floor(k/2);
    for(let i=0;i<half;i++){
      const x1=pos(i),x2=pos(k-1-i),h=24+(half-i)*(k>10?9:16);
      g+=`<path d="M${x1},118 Q${(x1+x2)/2},${118-h*2} ${x2},118" fill="none" stroke="${cols[i%cols.length]}" stroke-width="2"/>`;
      g+=`<text x="${(x1+x2)/2}" y="${118-h*1.0-6}" text-anchor="middle" font-size="11" font-weight="700" fill="${cols[i%cols.length]}" style="unicode-bidi:plaintext">${FA(D[i])}×${FA(D[k-1-i])}</text>`;
    }
    D.forEach((d,i)=>{g+=`<circle cx="${pos(i)}" cy="132" r="13" fill="${COL.am}"/><text x="${pos(i)}" y="137" text-anchor="middle" font-size="12" font-weight="700" fill="#1f2937">${FA(d)}</text>`});
    if(k%2===1){const m=pos(half);g+=`<text x="${m}" y="${100}" text-anchor="middle" font-size="11" fill="${COL.ok}" font-weight="700">${FA(D[half])}×${FA(D[half])}</text>`}
    fig.innerHTML=svg(W_,152,g);
    const kind=n===1?'نه اول است نه مرکب (فقط یک شمارنده دارد)':k===2?'<b style="color:#34d399">اول</b> است (دقیقاً دو شمارنده)':'<b style="color:#60a5fa">مرکب</b> است (بیش از دو شمارنده)';
    info.innerHTML=`شمارنده‌های ${FA(n)}: <bdi dir="ltr" class="m">${L(D)}</bdi><br>تعداد شمارنده‌ها: <b>${FA(k)}</b> ⇒ ${FA(n)} ${kind}.`+
      (k%2===1&&n>1?`<div class="g8hint">تعداد شمارنده‌ها فرد است چون ${FA(n)} مربع کامل است (${FA(Math.sqrt(n))}×${FA(Math.sqrt(n))}).</div>`:'');
  }
  inp.oninput=draw;
  el.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const n=readInt(inp,1,200)||1;inp.value=Math.min(200,Math.max(1,n+(+b.dataset.d)));draw()});
  draw();
};

/* ---------- مبحث ۱: آزمون بخش‌پذیری ---------- */
W.divtest=function(el){
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 امتحان کن: بخش‌پذیری را بدون تقسیم تشخیص بده</div>
   <p class="g8s">یک عدد بنویس (تا ۹ رقم). برای هر شمارنده قاعده و نتیجه را می‌بینی.</p>
   <div class="g8row">${num('n',4572,1,999999999,150)}</div><div class="g8info"></div></div>`;
  const inp=el.querySelector('[data-k=n]'),info=el.querySelector('.g8info');
  function draw(){
    const n=readInt(inp,1,999999999);
    if(n===null){info.innerHTML='<div class="g8bad">یک عدد طبیعی (حداکثر ۹ رقم) بنویس.</div>';return}
    const s=String(n),ds=[...s].map(Number).reduce((a,b)=>a+b,0),u=n%10,l2=n%100;
    const R=[
     [2,`یکان (${FA(u)}) زوج است؟`,n%2===0],
     [3,`مجموع رقم‌ها = ${FA([...s].join('+'))} = ${FA(ds)}؛ بر ۳ بخش‌پذیر است؟`,n%3===0],
     [4,`دو رقم آخر (${FA(String(l2).padStart(2,'0'))}) بر ۴ بخش‌پذیر است؟`,n%4===0],
     [5,`یکان (${FA(u)}) صفر یا ۵ است؟`,n%5===0],
     [6,'هم بر ۲ و هم بر ۳ بخش‌پذیر است؟',n%6===0],
     [9,`مجموع رقم‌ها (${FA(ds)}) بر ۹ بخش‌پذیر است؟`,n%9===0],
     [10,`یکان (${FA(u)}) صفر است؟`,n%10===0]
    ];
    info.innerHTML=`<table class="cmpr"><tr><th>بر</th><th>قاعده</th><th>نتیجه</th></tr>${R.map(r=>`<tr><td>${FA(r[0])}</td><td style="text-align:right">${r[1]}</td><td style="color:${r[2]?'#4ade80':'#f87171'}">${r[2]?'✓ بله':'✗ نه'}</td></tr>`).join('')}</table>`+
      `<div class="g8hint">برای اطمینان: ${FA(n)} ÷ ۷ باقی‌مانده ${FA(n%7)} دارد (برای ۷ قاعدهٔ ساده نداریم و باید تقسیم کنیم).</div>`;
  }
  inp.oninput=draw;draw();
};

/* ---------- مبحث ۲: چیدمان نقطه‌ها ---------- */
W.dots=function(el){
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 امتحان کن: عدد را با نقطه‌ها در مستطیل بچین</div>
   <p class="g8s">عدد را عوض کن. هر مستطیل یک راه برای چیدن نقطه‌هاست (ردیف × ستون). اگر مستطیلی با <b>حداقل ۲ ردیف و ۲ ستون</b> پیدا شود، عدد مرکب است.</p>
   <div class="g8ctls"><label class="g8ctl"><span>عدد: <b class="g8val" data-v="n"></b></span><input type="range" data-k="n" min="1" max="36" value="12"></label></div>
   <div class="g8fig g8cards" style="grid-template-columns:repeat(auto-fill,minmax(110px,1fr))"></div><div class="g8info"></div></div>`;
  const fig=el.querySelector('.g8fig'),info=el.querySelector('.g8info');
  function draw(){
    const n=+el.querySelector('[data-k=n]').value;el.querySelector('[data-v=n]').textContent=FA(n);
    const D=divs(n).filter(d=>d<=n/d||d*d===n);let h='';
    D.forEach(r=>{const c=n/r,ds=10,w=Math.max(c,r)*ds+8,g=[];let s='';
      const rr=Math.min(r,c),cc=Math.max(r,c);
      for(let i=0;i<rr;i++)for(let j=0;j<cc;j++)s+=`<circle cx="${6+j*ds+ds/2-2}" cy="${6+i*ds+ds/2-2}" r="3.6" fill="${rr>1?COL.bl:COL.ok}"/>`;
      h+=`<div class="g8card" style="padding:6px">${svg(cc*ds+8,rr*ds+8,s).replace('class="g8svg"','style="max-width:100%;background:transparent"')}<div class="g8cn">${FA(rr)} × ${FA(cc)}</div></div>`});
    fig.innerHTML=h;
    const k=divs(n).length;
    info.innerHTML=n===1?'عدد ۱ را فقط به یک شکل می‌شود چید (یک نقطه)؛ <b>نه اول است نه مرکب</b>.':
      k===2?`${FA(n)} را فقط به شکل <bdi dir="ltr">۱×${FA(n)}</bdi> می‌شود چید ⇒ <b style="color:#34d399">اول</b> است.`:
      `${FA(n)} را به ${FA(D.filter(d=>d>1&&d*d<=n).length)} شکل با حداقل دو ردیف و دو ستون می‌شود چید ⇒ <b style="color:#60a5fa">مرکب</b> است.`;
  }
  el.querySelector('[data-k=n]').oninput=draw;draw();
};

/* ---------- مبحث ۳: خودت غربال کن ---------- */
W.sievegame=function(el){
  const N=50;let sel=new Set(),checked=false;
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 امتحان کن: عددهای اول ۱ تا ۵۰ را خودت پیدا کن</div>
   <p class="g8s">روی عددهایی که فکر می‌کنی <b>اول</b> هستند بزن (سبز می‌شوند). بعد «بررسی» را بزن.</p>
   <div class="g8sg"></div><div class="g8row"><button class="g8mini" data-act="c">بررسی</button><button class="g8mini" data-act="r">↺ از اول</button></div><div class="g8info"></div></div>`;
  const grid=el.querySelector('.g8sg'),info=el.querySelector('.g8info');
  function draw(){
    let h='';
    for(let n=1;n<=N;n++){
      let st='background:#0f1a30;color:#e2e8f0';
      const p=isP(n),s=sel.has(n);
      if(!checked){if(s)st='background:rgba(16,185,129,.35);color:#6ee7b7;font-weight:700'}
      else if(s&&p)st='background:rgba(16,185,129,.5);color:#fff;font-weight:700';
      else if(s&&!p)st='background:rgba(239,68,68,.5);color:#fff;text-decoration:line-through';
      else if(!s&&p)st='background:rgba(245,158,11,.55);color:#111;font-weight:700';
      h+=`<button class="g8sc" data-n="${n}" style="${st}" ${checked?'disabled':''}>${FA(n)}</button>`;
    }
    grid.innerHTML=h;
    grid.querySelectorAll('.g8sc').forEach(b=>b.onclick=()=>{const n=+b.dataset.n;sel.has(n)?sel.delete(n):sel.add(n);draw()});
    if(!checked)info.innerHTML=`انتخاب‌شده: ${FA(sel.size)} عدد`;
  }
  el.querySelector('[data-act=c]').onclick=()=>{
    checked=true;draw();
    const wrong=[...sel].filter(n=>!isP(n)),miss=[];for(let n=2;n<=N;n++)if(isP(n)&&!sel.has(n))miss.push(n);
    info.innerHTML=(!wrong.length&&!miss.length)?'<div class="g8good">✓ عالی! هر ۱۵ عدد اول را درست پیدا کردی.</div>':
      `<div class="g8bad">${wrong.length?`✗ این‌ها اول نیستند (قرمز): <bdi dir="ltr" class="m">${L(wrong)}</bdi><br>`:''}${miss.length?`این اول‌ها را جا انداختی (نارنجی): <bdi dir="ltr" class="m">${L(miss)}</bdi>`:''}</div>`+
      (wrong.length?`<div class="g8hint">نمونه: ${FA(wrong[0])} = ${FA(fact(wrong[0])[0][0])} × ${FA(wrong[0]/fact(wrong[0])[0][0])}؛ پس مرکب است. (عدد ۱ هم اول نیست.)</div>`:'');
  };
  el.querySelector('[data-act=r]').onclick=()=>{sel=new Set();checked=false;draw()};
  draw();
};

/* ---------- مبحث ۶: مضرب‌ها روی دو خط ---------- */
W.multiples=function(el){
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 امتحان کن: اولین مضرب مشترک را پیدا کن</div>
   <p class="g8s">دو عدد (۲ تا ۱۲) انتخاب کن. مضرب‌های هر کدام روی یک خط آمده‌اند؛ جایی که دو خط به هم می‌رسند (قرمز)، ک.م.م است.</p>
   <div class="g8ctls"><label class="g8ctl"><span>عدد اول: <b class="g8val" data-v="a"></b></span><input type="range" data-k="a" min="2" max="12" value="6"></label>
   <label class="g8ctl"><span>عدد دوم: <b class="g8val" data-v="b"></b></span><input type="range" data-k="b" min="2" max="12" value="8"></label></div>
   <div class="g8fig"></div><div class="g8info"></div></div>`;
  const fig=el.querySelector('.g8fig'),info=el.querySelector('.g8info');
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  function draw(){
    const a=+el.querySelector('[data-k=a]').value,b=+el.querySelector('[data-k=b]').value;
    el.querySelector('[data-v=a]').textContent=FA(a);el.querySelector('[data-v=b]').textContent=FA(b);
    const g=gcd(a,b),l=a/g*b,top=l*(l<=40?1:1),X=n=>30+n*(300/top);
    let s=`<line x1="30" y1="42" x2="340" y2="42" stroke="#475569"/><line x1="30" y1="98" x2="340" y2="98" stroke="#475569"/>`;
    s+=`<text x="14" y="46" font-size="12" fill="#2dd4bf" font-weight="700" text-anchor="middle">×${FA(a)}</text><text x="14" y="102" font-size="12" fill="#818cf8" font-weight="700" text-anchor="middle">×${FA(b)}</text>`;
    const r=l>60?3:l>30?5:9,showT=l<=36;
    for(let m=a;m<=l;m+=a){const c=m===l;s+=`<circle cx="${X(m)}" cy="42" r="${r}" fill="${c?COL.no:COL.bg}" stroke="${c?COL.no:'#2dd4bf'}" stroke-width="2"/>`+(showT?`<text x="${X(m)}" y="${c?24:26}" text-anchor="middle" font-size="10" fill="${c?COL.no:'#e5e7eb'}">${FA(m)}</text>`:'')}
    for(let m=b;m<=l;m+=b){const c=m===l;s+=`<circle cx="${X(m)}" cy="98" r="${r}" fill="${c?COL.no:COL.bg}" stroke="${c?COL.no:'#818cf8'}" stroke-width="2"/>`+(showT?`<text x="${X(m)}" y="118" text-anchor="middle" font-size="10" fill="${c?COL.no:'#e5e7eb'}">${FA(m)}</text>`:'')}
    s+=`<line x1="${X(l)}" y1="52" x2="${X(l)}" y2="88" stroke="${COL.am}" stroke-width="2" stroke-dasharray="4 3"/><text x="${X(l)}" y="136" text-anchor="middle" font-size="13" font-weight="800" fill="${COL.am}">${FA(l)}</text>`;
    fig.innerHTML=svg(360,146,s);
    info.innerHTML=`مضرب‌های ${FA(a)}: <bdi dir="ltr" class="m">${L([1,2,3,4,5].map(i=>a*i))}، …</bdi><br>مضرب‌های ${FA(b)}: <bdi dir="ltr" class="m">${L([1,2,3,4,5].map(i=>b*i))}، …</bdi><br>`+
      `ک.م.م <bdi dir="ltr" class="m">[${FA(a)}، ${FA(b)}] = <b style="color:#fbbf24">${FA(l)}</b></bdi> · ب.م.م <bdi dir="ltr" class="m">(${FA(a)}، ${FA(b)}) = ${FA(g)}</bdi><br>`+
      `بررسی: <bdi dir="ltr" class="m">${FA(g)} × ${FA(l)} = ${FA(a)} × ${FA(b)} = ${FA(a*b)}</bdi>`+(g===1?'<div class="g8hint">این دو عدد نسبت به هم اول‌اند؛ پس ک.م.م = حاصل‌ضرب.</div>':(l===Math.max(a,b)?'<div class="g8hint">یکی مضرب دیگری است؛ پس ک.م.م همان عدد بزرگ‌تر است.</div>':''));
  }
  el.querySelectorAll('input').forEach(i=>i.oninput=draw);draw();
};

/* ---------- مبحث ۷: شمارندهٔ هر عدد با جدول ---------- */
W.ndiv=function(el){
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 امتحان کن: تعداد شمارنده‌ها را با فرمول پیدا کن</div>
   <p class="g8s">عدد (۲ تا ۹۹۹۹۹) را بنویس. تجزیه، فرمول (توان+۱)ها و شمارش واقعی را با هم می‌بینی.</p>
   <div class="g8row">${num('n',360,2,99999,120)}</div><div class="g8info"></div></div>`;
  const inp=el.querySelector('[data-k=n]'),info=el.querySelector('.g8info');
  function draw(){
    const n=readInt(inp,2,99999);
    if(n===null){info.innerHTML='<div class="g8bad">یک عدد طبیعی بین ۲ تا ۹۹۹۹۹ بنویس.</div>';return}
    const f=fact(n),cnt=f.reduce((a,[,e])=>a*(e+1),1),real=divs(n).length;
    const odd=f.filter(([p])=>p!==2).reduce((a,[,e])=>a*(e+1),1);
    const pr=f.length,comp=cnt-1-pr;
    let t='';
    if(f.length===2&&f[0][1]+f[1][1]>=2&&cnt<=36){ // جدول دو بعدی
      const [[p,e],[q,d]]=f;t='<table class="cmpr"><tr><th>×</th>'+Array.from({length:d+1},(_,j)=>`<th>${FA(q)}${j?SP(j):'⁰'}</th>`).join('')+'</tr>';
      for(let i=0;i<=e;i++){t+=`<tr><th>${FA(p)}${i?SP(i):'⁰'}</th>`+Array.from({length:d+1},(_,j)=>`<td>${FA(Math.pow(p,i)*Math.pow(q,j))}</td>`).join('')+'</tr>'}
      t+='</table>';
    }
    info.innerHTML=`تجزیه: <bdi dir="ltr" class="m">${FA(n)} = ${fstr(f)}</bdi><br>`+
      `فرمول: <bdi dir="ltr" class="m">${f.map(([,e])=>'('+FA(e)+'+۱)').join('')} = ${f.map(([,e])=>FA(e+1)).join(' × ')} = <b style="color:#fbbf24">${FA(cnt)}</b></bdi><br>`+
      `شمارش واقعی: <b>${FA(real)}</b> ${real===cnt?'✓ (با فرمول یکی است)':'✗'}`+t+
      `<div class="g8hint">شمارنده‌های فرد: ${FA(odd)} · شمارنده‌های زوج: ${FA(cnt-odd)} · شمارنده‌های اول: ${FA(pr)} · شمارنده‌های مرکب: ${FA(Math.max(comp,0))}${cnt%2?' · تعداد شمارنده‌ها فرد است ⇒ مربع کامل':''}</div>`;
  }
  inp.oninput=draw;draw();
};

window.G8C2={W,mount(root){root.querySelectorAll('[data-g8]').forEach(el=>{const f=W[el.dataset.g8];if(f)try{f(el)}catch(e){console.error(e)}})}};
})();
