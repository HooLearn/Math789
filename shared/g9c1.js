/* ============================================================
   ریاضی نهم — فصل ۱ (مجموعه‌ها و احتمال): ابزارهای تعاملی
   engine.js بعد از نمایش هر درس G9C1.mount را صدا می‌زند؛
   هر <div data-g9="نام"> با ابزار همنام جایگزین می‌شود.
   همهٔ شکل‌ها SVG هستند (بدون canvas) و ورودی کاربر قبل از نمایش escape می‌شود.
   ============================================================ */
(function(){
'use strict';
const FA=s=>String(s).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const NORM=s=>String(s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[−–—]/g,'-').replace(/[٫]/g,'.').replace(/[⁄÷]/g,'/').trim();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const COL={A:'#2dd4bf',B:'#818cf8',C:'#fb923c',hi:'#fbbf24',mu:'#94a3b8',bg:'#0f1a30',ok:'#34d399',no:'#f87171',tx:'#f1f5f9',ink:'#111827'};
let UID=0;
const SY=s=>String(s).replace(/(<[^>]*>)|([∈∉⊆⊄∋])/g,(m,t,c)=>t||`<bdi dir="ltr">${c}</bdi>`);
const LT=s=>`<bdi dir="ltr" class="m">${s}</bdi>`;
const R_=a=>a.length?'{'+a.map(x=>FA(esc(x))).join(', ')+'}':'∅';
const SETS=a=>LT(R_(a));
const FR=(k,n)=>{const g=gcd(k,n)||1;return LT(FA(k/g)+'/'+FA(n/g))};
const box=(t,s,b)=>`<div class="g8w"><div class="g8h">${SY(t)}</div>${s?`<p class="g8s">${SY(s)}</p>`:''}${b}</div>`;
const rnd=n=>Math.floor(Math.random()*n);
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const readInt=(inp,min,max)=>{const v=NORM(inp.value);if(!/^-?\d+$/.test(v))return null;const n=+v;return n>=min&&n<=max?n:null};
const numIn=(k,v,w)=>`<input class="g8in" data-k="${k}" inputmode="numeric" autocomplete="off" value="${v}" style="width:${w||80}px" aria-label="${k}">`;

/* ---------- هندسهٔ نمودار ون ---------- */
const G1={w:320,h:200,c:[[160,100,70]],names:[['A',100,40]]};
const G2={w:320,h:200,c:[[122,100,66],[198,100,66]],names:[['A',62,42],['B',258,42]]};
const G3={w:320,h:268,c:[[122,98,64],[198,98,64],[160,164,64]],names:[['A',64,42],['B',256,42],['C',244,236]]};
const GEO={1:G1,2:G2,3:G3};
const keyAt=(g,x,y)=>g.c.map(c=>((x-c[0])**2+(y-c[1])**2<=c[2]*c[2])?1:0).join('');
const allKeys=n=>{const r=[];for(let i=0;i<2**n;i++)r.push(i.toString(2).padStart(n,'0'));return r};
const slotCache={};
function slots(g){
  const id=g.c.length;if(slotCache[id])return slotCache[id];
  const by={};
  for(let y=14;y<g.h-8;y+=7)for(let x=14;x<g.w-8;x+=7){
    if(g.c.some(c=>Math.abs(Math.hypot(x-c[0],y-c[1])-c[2])<9))continue;
    (by[keyAt(g,x,y)]=by[keyAt(g,x,y)]||[]).push({x,y})}
  for(const k in by){const a=by[k];if(a.length>150){a.forEach(p=>p.d=p.y*1000+p.x);a.sort((p,q)=>p.d-q.d);continue}const cx=a.reduce((s,p)=>s+p.x,0)/a.length,cy=a.reduce((s,p)=>s+p.y,0)/a.length;a.forEach(p=>p.d=Math.hypot(p.x-cx,p.y-cy));a.sort((p,q)=>p.d-q.d)}
  return slotCache[id]=by;
}
function pickSlots(cands,k){
  if(!cands||!k)return [];
  for(const gap of [19,15,12]){
    const ch=[];
    for(const p of cands){if(ch.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=gap))ch.push(p);if(ch.length===k)break}
    if(ch.length===k)return ch;
  }
  return null;
}
/* رسم نمودار ون. n=تعداد دایره‌ها (۱ تا ۳)
   fill(key)→رنگ | null ؛ labels={key:[متن‌ها]} ؛ counts={key:متن} ؛ hit=true: ناحیه‌ها قابل‌کلیک */
function venn(n,o){
  o=o||{};const g=GEO[n],u='v'+(++UID)+'_';const cols=[COL.A,COL.B,COL.C];
  let defs='';
  g.c.forEach((c,i)=>{
    defs+=`<clipPath id="${u}i${i}"><circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}"/></clipPath>`;
    defs+=`<clipPath id="${u}o${i}"><path clip-rule="evenodd" d="M0,0H${g.w}V${g.h}H0Z M${c[0]-c[2]},${c[1]} a${c[2]},${c[2]} 0 1,0 ${2*c[2]},0 a${c[2]},${c[2]} 0 1,0 ${-2*c[2]},0Z"/></clipPath>`});
  const region=(k,fill,extra)=>{let a='',b='';[...k].forEach((bit,i)=>{a+=`<g clip-path="url(#${u}${bit==='1'?'i':'o'}${i})">`;b+='</g>'});return a+`<rect width="${g.w}" height="${g.h}" ${fill}${extra||''}/>`+b};
  let s=`<defs>${defs}</defs><rect x="4" y="4" width="${g.w-8}" height="${g.h-8}" rx="12" fill="${COL.bg}" stroke="#3b5278" stroke-width="2"/>`;
  g.c.forEach((c,i)=>{s+=`<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="${cols[i]}" fill-opacity=".10"/>`});
  const keys=allKeys(n);
  if(o.fill)keys.forEach(k=>{const f=o.fill(k);if(f)s+=region(k,`fill="${f}" fill-opacity=".92"`)});
  g.c.forEach((c,i)=>{s+=`<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="none" stroke="${cols[i]}" stroke-width="2.6"/>`});
  g.names.slice(0,n).forEach(([t,x,y],i)=>{s+=`<text x="${x}" y="${y}" fill="${cols[i]}" font-size="17" font-weight="800" text-anchor="middle">${o.names?esc(o.names[i]):t}</text>`});
  if(o.uLabel)s+=`<text x="${g.w-18}" y="24" fill="${COL.mu}" font-size="15" font-weight="800" text-anchor="middle">U</text>`;
  const sl=slots(g);
  if(o.labels){keys.forEach(k=>{const arr=o.labels[k];if(!arr||!arr.length)return;
    const on=o.fill&&o.fill(k);let cap=arr.length,pts=pickSlots(sl[k],cap);
    while(!pts&&cap>1){cap--;pts=pickSlots(sl[k],cap)}
    if(!pts)return;
    const tc=on?COL.ink:COL.tx;
    pts.forEach((p,i)=>{s+=`<text x="${p.x}" y="${p.y+5}" fill="${tc}" font-size="${arr.length>8?12:14}" font-weight="700" text-anchor="middle">${FA(esc(arr[i]))}</text>`});
    if(cap<arr.length)s+=`<text x="${pts[pts.length-1].x}" y="${pts[pts.length-1].y+18}" fill="${COL.mu}" font-size="11" text-anchor="middle">+${FA(arr.length-cap)}</text>`})}
  if(o.counts){keys.forEach(k=>{const t=o.counts[k];if(t==null)return;const a=sl[k];if(!a||!a.length)return;
    const on=o.fill&&o.fill(k);const p=a[0];
    s+=`<text x="${p.x}" y="${p.y+6}" fill="${on?COL.ink:COL.tx}" font-size="18" font-weight="800" text-anchor="middle">${FA(esc(t))}</text>`})}
  if(o.hit)keys.forEach(k=>{s+=region(k,'fill="#000" fill-opacity="0" style="cursor:pointer" tabindex="0" role="button"',` data-k="${k}" aria-label="ناحیه ${k}"`)});
  return `<svg viewBox="0 0 ${g.w} ${g.h}" class="g8svg" style="direction:ltr;max-width:${n===3?330:360}px" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(o.aria||'نمودار ون')}" font-family="Vazirmatn,Tahoma,sans-serif">${s}</svg>`;
}
const bit=(k,i)=>k[i]==='1';

/* ---------- عبارت‌های مجموعه‌ای (برای نمودار ون سه‌مجموعه‌ای) ---------- */
const EX=[
 ['A ∪ B',(a,b)=>a||b],['A ∩ B',(a,b)=>a&&b],['A − B',(a,b)=>a&&!b],['B − A',(a,b)=>b&&!a],
 ['A ∪ B ∪ C',(a,b,c)=>a||b||c],['A ∩ B ∩ C',(a,b,c)=>a&&b&&c],
 ['(A ∪ B) − C',(a,b,c)=>(a||b)&&!c],['(A ∩ B) − C',(a,b,c)=>a&&b&&!c],['A − (B ∪ C)',(a,b,c)=>a&&!b&&!c],
 ['(B ∩ C) − A',(a,b,c)=>b&&c&&!a],['(B ∪ C) − A',(a,b,c)=>(b||c)&&!a],['A − (B ∩ C)',(a,b,c)=>a&&!(b&&c)],
 ['(A − B) ∪ (A − C)',(a,b,c)=>(a&&!b)||(a&&!c)],['A − (B − C)',(a,b,c)=>a&&!(b&&!c)],
 ['A ∩ (B ∪ C)',(a,b,c)=>a&&(b||c)],['(A ∩ B) ∪ (A ∩ C)',(a,b,c)=>(a&&b)||(a&&c)],
 ['A ∪ (B ∩ C)',(a,b,c)=>a||(b&&c)],['(A ∪ B) ∩ (A ∪ C)',(a,b,c)=>(a||b)&&(a||c)],
 ["A'",a=>!a],["(A ∪ B)'",(a,b)=>!(a||b)],["A' ∩ B'",(a,b)=>!a&&!b],["(A ∩ B)'",(a,b)=>!(a&&b)],["A' ∪ B'",(a,b)=>!a||!b],
 ["(A ∪ B ∪ C)'",(a,b,c)=>!(a||b||c)]
];
/* جامعهٔ نمونه برای نمودار ون سه‌مجموعه‌ای: هر ناحیه چند عضو دارد */
const V3S={'100':[1,2],'010':[3],'001':[4,5],'110':[6],'101':[7],'011':[8],'111':[9],'000':[10,11]};

const W={};

/* ═════════ ۱) ساختن مجموعه با نماد ریاضی ═════════ */
W.setb=function(el){
  el.innerHTML=box('🧪 امتحان کن: مجموعه را با نماد ریاضی بساز','مجموعهٔ پایه، کران‌ها و شرط را انتخاب کن؛ نماد ریاضی، فهرست اعضا و محور را هم‌زمان ببین.',
  `<div class="g8ctls">
   <div class="g8ctl"><span>مجموعهٔ پایه</span><select data-k="base" aria-label="مجموعهٔ پایه"><option value="N">N — طبیعی (۱، ۲، ۳، …)</option><option value="W">W — حسابی (۰، ۱، ۲، …)</option><option value="Z" selected>Z — صحیح (…، ۱−، ۰، ۱، …)</option></select></div>
   <div class="g8ctl"><span>x بزرگ‌تر از…</span>${numIn('lo',-2)}<select data-k="lc" aria-label="نوع کران پایین"><option value="<" selected>کوچک‌تر از (خودش نه)</option><option value="≤">کوچک‌تر یا مساوی (خودش هم)</option><option value="n">بدون کران</option></select></div>
   <div class="g8ctl"><span>x کوچک‌تر از…</span>${numIn('hi',3)}<select data-k="uc" aria-label="نوع کران بالا"><option value="<">بزرگ‌تر از (خودش نه)</option><option value="≤" selected>بزرگ‌تر یا مساوی (خودش هم)</option><option value="n">بدون کران</option></select></div>
   <div class="g8ctl"><span>شرط اضافه</span><select data-k="flt" aria-label="شرط اضافه"><option value="all">بدون شرط اضافه</option><option value="even">x زوج باشد</option><option value="odd">x فرد باشد</option><option value="m3">x مضرب ۳ باشد</option><option value="m5">x مضرب ۵ باشد</option><option value="prime">x اول باشد</option><option value="sq">x مربع کامل باشد</option></select></div>
   <div class="g8ctl"><span>عضو مجموعه</span><select data-k="tf" aria-label="شکل عضو"><option value="x">خود x</option><option value="2x">۲x</option><option value="2x+1">۲x + ۱</option><option value="x²">x²</option></select></div>
  </div><div class="g8info" aria-live="polite"></div><div class="g8fig"></div>`);
  const $=s=>el.querySelector(s),inf=$('.g8info'),fig=$('.g8fig');
  const isP=n=>{if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true};
  const FLT={all:()=>true,even:x=>x%2===0,odd:x=>Math.abs(x%2)===1,m3:x=>x%3===0,m5:x=>x%5===0,prime:isP,sq:x=>x>=0&&Number.isInteger(Math.sqrt(x))};
  const TF={x:x=>x,'2x':x=>2*x,'2x+1':x=>2*x+1,'x²':x=>x*x};
  const TFT={x:'x','2x':'2x','2x+1':'2x + 1','x²':'x²'};
  function draw(){
    const base=$('[data-k=base]').value,lc=$('[data-k=lc]').value,uc=$('[data-k=uc]').value,flt=$('[data-k=flt]').value,tf=$('[data-k=tf]').value;
    $('[data-k=lo]').disabled=lc==='n';$('[data-k=hi]').disabled=uc==='n';
    const lo=readInt($('[data-k=lo]'),-30,60),hi=readInt($('[data-k=hi]'),-30,60);
    if((lc!=='n'&&lo===null)||(uc!=='n'&&hi===null)){inf.innerHTML='<div class="g8bad">کران‌ها را عددی صحیح بین ۳۰− و ۶۰ بنویس.</div>';fig.innerHTML='';return}
    const bmin=base==='N'?1:base==='W'?0:-Infinity;
    const W0=-45,W1=90;let xs=[];
    for(let x=W0;x<=W1;x++){
      if(x<bmin)continue;
      if(lc==='<'&&!(lo<x))continue;if(lc==='≤'&&!(lo<=x))continue;
      if(uc==='<'&&!(x<hi))continue;if(uc==='≤'&&!(x<=hi))continue;
      if(!FLT[flt](x))continue;xs.push(x)}
    const unb=(uc==='n')||(lc==='n'&&base==='Z');
    const ys=[];xs.forEach(x=>{const y=TF[tf](x);if(!ys.includes(y))ys.push(y)});
    const cond=(lc==='n'?'':`${lo<0?'−':''}${FA(Math.abs(lo))} ${lc==='<'?'&lt;':'≤'} `)+'x'+(uc==='n'?'':` ${uc==='<'?'&lt;':'≤'} ${hi<0?'−':''}${FA(Math.abs(hi))}`);
    const head=tf==='x'?`{ x ∈ ${base} | ${cond} }`:`{ ${TFT[tf].replace(/\d/g,FA)} | x ∈ ${base}, ${cond} }`;
    const fm=y=>(y<0?'−':'')+FA(Math.abs(y));
    let lst;const SHOW=16;
    if(unb){const sh=ys.filter(y=>true);lst=(lc==='n'&&base==='Z'?'… , ':'')+(uc==='n'?sh.slice(0,6).map(fm).join(', ')+' , …':sh.map(fm).join(', '))}
    else lst=ys.length>SHOW?ys.slice(0,SHOW-1).map(fm).join(', ')+' , … , '+fm(ys[ys.length-1]):ys.map(fm).join(', ');
    const n=unb?'بی‌نهایت (نامتناهی)':ys.length?FA(ys.length):'۰ (مجموعهٔ تهی)';
    const kind=unb?'نامتناهی':ys.length===0?'تهی':ys.length===1?'یکانی (تک‌عضوی)':'متناهی';
    const dupNote=!unb&&xs.length>ys.length?`<div class="tip">⚠️ چند x یک مقدار یکسان ساخته‌اند (مثلاً x و −x در x²). عضو تکراری فقط یک بار شمرده می‌شود: ${FA(xs.length)} مقدار x ⇒ ${FA(ys.length)} عضو.</div>`:'';
    inf.innerHTML=`<p>نماد ریاضی: ${LT(head)}</p><p>فهرست اعضا: ${LT('{ '+(lst||'')+' }').replace('{  }','∅')}</p><p>تعداد اعضا: <b>${n}</b> — نوع: <b>${kind}</b></p>${dupNote}`;
    /* محور */
    if(unb||!ys.length){fig.innerHTML=unb?'<p class="g8hint">مجموعهٔ نامتناهی را نمی‌توان کامل روی محور نشان داد.</p>':'<p class="g8hint">مجموعهٔ تهی: هیچ نقطه‌ای روی محور نیست.</p>';return}
    let a=Math.min(...ys,0)-1,b=Math.max(...ys,0)+1;if(b-a>26){fig.innerHTML='<p class="g8hint">بازه خیلی بزرگ است؛ برای دیدن محور بازهٔ کوچک‌تری انتخاب کن.</p>';return}
    const sc=Math.min(26,300/(b-a)),W_=(b-a)*sc+40,px=v=>20+(v-a)*sc;let g=`<line x1="10" y1="46" x2="${W_-10}" y2="46" stroke="#64748b" stroke-width="2"/>`;
    for(let v=a;v<=b;v++){const m=ys.includes(v);g+=`<line x1="${px(v)}" y1="41" x2="${px(v)}" y2="51" stroke="#64748b"/><text x="${px(v)}" y="68" text-anchor="middle" font-size="${sc<16?9:11}" fill="${m?COL.hi:COL.mu}" font-weight="${m?800:400}">${fm(v)}</text>`;if(m)g+=`<circle cx="${px(v)}" cy="46" r="6.5" fill="${COL.hi}"/>`}
    fig.innerHTML=`<svg viewBox="0 0 ${W_} 80" class="g8svg" style="direction:ltr;max-width:${Math.max(280,W_)}px" role="img" aria-label="اعضای مجموعه روی محور" font-family="Vazirmatn,Tahoma,sans-serif">${g}</svg>`;
  }
  el.querySelectorAll('select,input').forEach(x=>{x.oninput=draw;x.onchange=draw});draw();
};

/* ═════════ ۲) شمارش اعضا و حذف تکراری‌ها ═════════ */
W.dup=function(el){
  const POOL=[['۱+۲',3],['۳',3],['|−۳|',3],['۵−۲',3],['√۹',3],['۲',2],['√۴',2],['۱۰÷۵',2],['۱+۱',2],['۴',4],['۸÷۲',4],['۲²',4],['۲×۲',4],['۶',6],['۲×۳',6],['۱۲÷۲',6],['۹',9],['۳²',9],['۷',7],['۱۰−۳',7],['۰',0],['۱−۱',0],['۱',1],['۴÷۴',1],['√۱',1],['۵',5],['۲+۳',5]];
  el.innerHTML=box('🧪 امتحان کن: عضوهای تکراری را پیدا کن','عبارت‌ها را ساده کن؛ عضوهای هم‌مقدار فقط یک بار شمرده می‌شوند. اول حدس بزن، بعد «ساده کن» را بزن.',
   `<div class="g8chips dupc" aria-live="polite"></div><div class="g8row"><span>تعداد اعضا: n =</span>${numIn('ans','',70)}<button class="g8mini" data-a="chk">بررسی</button><button class="g8mini" data-a="sim">ساده کن</button><button class="g8mini" data-a="new">مسئلهٔ تازه</button></div><div class="g8info"></div>`);
  const $=s=>el.querySelector(s);let cur=[],simp=false;
  const COLS=['#fbbf24','#34d399','#60a5fa','#f472b6','#a78bfa','#fb923c'];
  function gen(){
    const vals=shuf([...new Set(POOL.map(p=>p[1]))]).slice(0,3+rnd(3));cur=[];
    vals.forEach(v=>{const g=shuf(POOL.filter(p=>p[1]===v));const k=1+rnd(Math.min(3,g.length));g.slice(0,k).forEach(p=>cur.push(p))});
    if(new Set(cur.map(p=>p[1])).size===cur.length&&cur.length>1){const p=cur[0],alt=POOL.find(q=>q[1]===p[1]&&q[0]!==p[0]);if(alt)cur.push(alt)}
    cur=shuf(cur);simp=false;$('[data-k=ans]').value='';$('.g8info').innerHTML='';draw()}
  function draw(){
    const vals=[...new Set(cur.map(p=>p[1]))];
    $('.dupc').innerHTML=cur.map(p=>{const c=COLS[vals.indexOf(p[1])%COLS.length];return `<span class="g8tag${simp?' on':''}" dir="ltr" style="${simp?`border-color:${c};color:${c};background:transparent`:''}">${esc(p[0])}${simp?' = '+FA(p[1]):''}</span>`}).join('')}
  el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{
    const a=b.dataset.a;if(a==='new')return gen();
    const vals=[...new Set(cur.map(p=>p[1]))];
    if(a==='sim'){simp=true;draw();$('.g8info').innerHTML=`<div class="tip">بعد از ساده کردن مجموعه می‌شود ${SETS(vals)} پس <b>n = ${FA(vals.length)}</b> (از ${FA(cur.length)} نوشته فقط ${FA(vals.length)} عضو متفاوت داریم).</div>`;return}
    const v=readInt($('[data-k=ans]'),0,50);if(v===null){$('.g8info').innerHTML='<div class="g8bad">یک عدد بنویس.</div>';return}
    simp=true;draw();
    $('.g8info').innerHTML=v===vals.length?`<div class="g8good">✔ درست! مجموعه ${SETS(vals)} است و n = ${FA(vals.length)}.</div>`:`<div class="g8bad">✘ نه؛ بعد از ساده کردن مجموعه ${SETS(vals)} می‌شود، پس n = ${FA(vals.length)}. (تو ${FA(v)} نوشتی؛ احتمالاً تکراری‌ها را دوبار شمردی.)</div>`});
  gen();
};

/* ═════════ ۳) مجموعه‌های عددی N ⊂ W ⊂ Z ⊂ Q ═════════ */
W.numsets=function(el){
  el.innerHTML=box('🧪 امتحان کن: این عدد عضو کدام مجموعه است؟','یک عدد (صحیح، کسر مثل ۳/۴ یا اعشار مثل ۰٫۵) بنویس یا از دکمه‌ها انتخاب کن.',
   `<div class="g8row">${numIn('n','-3',110)}</div><div class="g8chips">${['5','0','-3','1/2','-0.75','12','-8','2/2'].map(v=>`<button class="g8chip" data-v="${v}">${LT((v.startsWith('-')?'−'+FA(v.slice(1)):FA(v)).replace('.','٫'))}</button>`).join('')}</div><div class="g8fig"></div><div class="g8info" aria-live="polite"></div>`);
  const $=s=>el.querySelector(s);
  function parse(s){
    s=NORM(s).replace(/\s+/g,'');let m;
    if(/^-?\d{1,9}$/.test(s))return{num:+s,den:1};
    if((m=s.match(/^(-?\d{1,9})\/(-?\d{1,9})$/))&&+m[2]!==0){let n=+m[1],d=+m[2];if(d<0){n=-n;d=-d}const g=gcd(n,d)||1;return{num:n/g,den:d/g}}
    if((m=s.match(/^(-?)(\d{0,9})\.(\d{1,6})$/))&&(m[2]||m[3])){let n=+((m[2]||'0')+m[3]),d=10**m[3].length;if(m[1])n=-n;const g=gcd(n,d)||1;return{num:n/g,den:d/g}}
    return null}
  const sh=(p)=>p.den===1?(p.num<0?'−':'')+FA(Math.abs(p.num)):(p.num<0?'−':'')+FA(Math.abs(p.num))+'/'+FA(p.den);
  function draw(){
    const p=parse($('[data-k=n]').value);
    if(!p){$('.g8fig').innerHTML='';$('.g8info').innerHTML='<div class="g8bad">یک عدد صحیح، کسر (مثل ۳/۴) یا اعشار (مثل ۰٫۵) بنویس.</div>';return}
    const isZ=p.den===1,isW=isZ&&p.num>=0,isN=isZ&&p.num>=1;
    const ring=isN?0:isW?1:isZ?2:3;
    const cx=170,cy=100,E=[[160,92,'Q'],[122,74,'Z'],[86,54,'W'],[50,34,'N']],cl=[COL.mu,COL.C,COL.B,COL.A];
    let g='';E.forEach((e,i)=>{g+=`<ellipse cx="${cx}" cy="${cy}" rx="${e[0]}" ry="${e[1]}" fill="${cl[i]}" fill-opacity="${i===3-ring?.30:.10}" stroke="${cl[i]}" stroke-width="2"/><text x="${cx}" y="${cy-e[1]+14}" text-anchor="middle" font-size="14" font-weight="800" fill="${cl[i]}">${e[2]}</text>`});
    g+=`<text x="${cx}" y="${cy-4}" text-anchor="middle" font-size="11" fill="${COL.mu}">۱ ، ۲ ، ۳ ، …</text><text x="${cx-68}" y="${cy+4}" text-anchor="middle" font-size="12" fill="${COL.mu}">۰</text><text x="${cx-103}" y="${cy+4}" text-anchor="middle" font-size="11" fill="${COL.mu}">−۲ ، −۱</text><text x="${cx-143}" y="${cy+4}" text-anchor="middle" font-size="12" fill="${COL.mu}">½</text>`;
    const dx=[cx+2,cx+68,cx+104,cx+142][ring],dy=ring===0?cy+16:cy+4;
    g+=`<circle cx="${dx}" cy="${dy}" r="6" fill="${COL.hi}" stroke="#111827" stroke-width="2"/><text x="${dx}" y="${dy-11}" text-anchor="middle" font-size="12" font-weight="800" fill="${COL.hi}">${sh(p)}</text>`;
    $('.g8fig').innerHTML=`<svg viewBox="0 0 340 200" class="g8svg" style="direction:ltr;max-width:380px" role="img" aria-label="مجموعه‌های عددی تودرتو" font-family="Vazirmatn,Tahoma,sans-serif">${g}</svg>`;
    const row=(nm,t,ok)=>`<span class="g8tag${ok?' on':''}">${ok?'✓':'✗'} ${nm}</span>`;
    const best=['N (طبیعی)','W (حسابی)','Z (صحیح)','Q (گویا)'][ring];
    $('.g8info').innerHTML=`<p>${row('عضو N','',isN)}${row('عضو W','',isW)}${row('عضو Z','',isZ)}${row('عضو Q','',true)}</p><div class="tip">${LT(sh(p))} کوچک‌ترین مجموعه‌ای از این چهار مجموعه که آن را دارد: <b>${best}</b>.${p.den!==1?' کسر ساده‌شده است؛ چون مخرجش ۱ نیست عدد صحیح نیست.':''}${!isW&&isZ?' منفی است؛ پس در W و N نیست.':''}${isW&&!isN?' صفر است؛ در W هست ولی در N نیست.':''}</div>`;
  }
  $('[data-k=n]').oninput=draw;el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{$('[data-k=n]').value=b.dataset.v;draw()});draw();
};

/* ═════════ ۴) تشخیص نوع مجموعه ═════════ */
W.types=function(el){
  const T=[['e','تهی'],['s','یکانی (تک‌عضوی)'],['f','متناهی (بیش از یک عضو)'],['i','نامتناهی']];
  const P=[
   ['اعداد طبیعی بین ۵ و ۶','e','هیچ عدد طبیعی بین ۵ و ۶ نیست.'],['اعداد اول زوج','s','تنها عدد اول زوج ۲ است: {۲}.'],['اعداد طبیعی','i','۱، ۲، ۳، … هیچ‌وقت تمام نمی‌شود.'],
   ['مضرب‌های طبیعی عدد ۵','i','۵، ۱۰، ۱۵، … بی‌پایان است.'],['شمارنده‌های عدد ۱۲','f','{۱, ۲, ۳, ۴, ۶, ۱۲} شش عضو دارد.'],['{x ∈ N | x < 1}','e','کوچک‌ترین عدد طبیعی ۱ است؛ پس هیچ عدد طبیعی کوچک‌تر از ۱ نیست.'],
   ['{x ∈ W | x < 1}','s','در حسابی‌ها فقط ۰ کوچک‌تر از ۱ است: {۰}.'],['{∅}','s','یک عضو دارد (خودِ تهی به‌عنوان عضو).'],['{ }','e','هیچ عضوی ندارد.'],
   ['اعداد صحیح بین ۳− و ۳','f','{−۲, −۱, ۰, ۱, ۲} پنج عضو دارد.'],['اعداد صحیح بزرگ‌تر از ۳−','i','−۲، −۱، ۰، ۱، … بی‌پایان است.'],['اعداد حسابی کمتر از صفر','e','کوچک‌ترین عدد حسابی ۰ است.'],
   ['اعداد اول کمتر از ۱۰۰','f','۲۵ عدد دارد؛ شمردنی و تمام‌شدنی است.'],['{x ∈ Z | x² = ۰}','s','فقط x = ۰ جواب است: {۰}.'],['{x ∈ Z | x² = ۴}','f','دو عضو دارد: {−۲, ۲}.'],
   ['اعداد صحیح کوچک‌تر از ۴','i','۳، ۲، ۱، ۰، −۱، … به سمت منفی بی‌پایان است.'],['اعداد زوج بین ۱ و ۳','s','فقط ۲: {۲}.'],['حروف کلمهٔ «ریاضی»','f','ر، ی، ا، ض، ی ⇒ بدون تکرار: ر، ی، ا، ض (۴ عضو).'],['اعداد طبیعی که هم زوج‌اند هم فرد','e','هیچ عددی هم زوج و هم فرد نیست.']
  ];
  el.innerHTML=box('🎮 بازی: نوع مجموعه را تشخیص بده','برای هر مجموعه بگو تهی است، یکانی، متناهی یا نامتناهی. (یادآوری: متناهی یعنی تعداد اعضا یک عدد مشخص است.)',
   '<div class="g8q"></div><div class="g8btns tb"></div><div class="g8info" aria-live="polite"></div><div class="g8score"></div>');
  const $=s=>el.querySelector(s);let q=null,ok=0,tot=0,order=shuf(P.map((_,i)=>i)),pos=0;
  function next(){if(pos>=order.length){order=shuf(order);pos=0}q=P[order[pos++]];$('.g8q').innerHTML=`«${/[{x]/.test(q[0])?LT(q[0]):q[0]}»`;
    $('.tb').innerHTML=T.map(t=>`<button class="g8mini" data-t="${t[0]}">${t[1]}</button>`).join('');$('.g8info').innerHTML='';
    $('.tb').querySelectorAll('button').forEach(b=>b.onclick=()=>{const r=b.dataset.t===q[1];tot++;if(r)ok++;
      $('.tb').querySelectorAll('button').forEach(x=>{x.disabled=true;if(x.dataset.t===q[1])x.style.borderColor=COL.ok});
      $('.g8info').innerHTML=`<div class="${r?'g8good':'g8bad'}">${r?'✔ درست!':'✘ نه؛ جواب: '+T.find(t=>t[0]===q[1])[1]} — ${q[2]}</div><button class="g8mini" data-n="1">بعدی ⬅</button>`;
      $('.g8score').textContent=`امتیاز: ${FA(ok)} از ${FA(tot)}`;$('[data-n]').onclick=next;$('[data-n]').focus()})}
  next();
};

/* ═════════ ۵) ماشین‌حساب دو مجموعه با نمودار ون خودکار ═════════ */
function parseList(str){
  const toks=NORM(str).split(/[,،;\s]+/).map(t=>t.trim()).filter(Boolean);
  const out=[],seen=new Set();let err='';
  toks.forEach(t=>{if(t.length>8){err='هر عضو حداکثر ۸ نویسه باشد.';return}const k=t;if(!seen.has(k)){seen.add(k);out.push(k)}});
  if(out.length>24){err='حداکثر ۲۴ عضو بنویس.';out.length=24}
  return{list:out,err,rawCount:toks.length};
}
W.calc2=function(el){
  const d=el.dataset,comp=d.mode==='comp';
  const A0=d.a||'1,2,3,4',B0=d.b||'3,4,5,6',U0=d.u||'1,2,3,4,5,6,7,8,9,10';
  el.innerHTML=box(comp?'🧪 امتحان کن: متمم و مجموعهٔ مرجع':'🧪 امتحان کن: دو مجموعه، همهٔ عمل‌ها',comp?'اعضای A و B و مجموعهٔ مرجع U را بنویس (با ویرگول جدا کن). متمم، تفاضل و ... خودکار حساب و رسم می‌شود.':'اعضای دو مجموعه را بنویس (با ویرگول یا فاصله جدا کن؛ عدد یا حرف). نمودار ون خودکار ساخته می‌شود. روی هر دکمه بزن تا همان ناحیه رنگی شود.',
   `<div class="g8ctls"><div class="g8ctl"><span>A =</span><input type="text" class="g8in" data-k="A" value="${esc(A0)}" style="width:200px;direction:ltr;text-align:left" aria-label="اعضای A"></div>
    <div class="g8ctl"><span>B =</span><input type="text" class="g8in" data-k="B" value="${esc(B0)}" style="width:200px;direction:ltr;text-align:left" aria-label="اعضای B"></div>
    ${comp?`<div class="g8ctl"><span>U =</span><input type="text" class="g8in" data-k="U" value="${esc(U0)}" style="width:200px;direction:ltr;text-align:left" aria-label="مجموعهٔ مرجع"></div>`:''}</div>
    <div class="g8chips ops"></div><div class="g8fig"></div><div class="g8info" aria-live="polite"></div>`);
  const $=s=>el.querySelector(s);
  const OPS=[['A ∪ B',(a,b)=>a||b],['A ∩ B',(a,b)=>a&&b],['A − B',(a,b)=>a&&!b],['B − A',(a,b)=>b&&!a]].concat(comp?[["A'",a=>!a],["B'",(a,b)=>!b],["(A ∪ B)'",(a,b)=>!(a||b)],["(A ∩ B)'",(a,b)=>!(a&&b)]]:[]);
  let sel=0;
  $('.ops').innerHTML=OPS.map((o,i)=>`<button class="g8chip${i===0?' on':''}" data-o="${i}" dir="ltr">${o[0]}</button>`).join('');
  $('.ops').querySelectorAll('button').forEach(b=>b.onclick=()=>{sel=+b.dataset.o;$('.ops').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));draw()});
  function draw(){
    const pa=parseList($('[data-k=A]').value),pb=parseList($('[data-k=B]').value),pu=comp?parseList($('[data-k=U]').value):{list:[],err:''};
    const A=pa.list,B=pb.list,errs=[pa.err,pb.err,pu.err].filter(Boolean);
    let U=comp?pu.list.slice():[];
    if(comp){const extra=[...A,...B].filter(x=>!U.includes(x));if(extra.length){errs.push(`مجموعهٔ مرجع باید همهٔ عضوهای A و B را داشته باشد؛ ${extra.map(FA).join('، ')} به U اضافه شد.`);U=[...U,...new Set(extra)]}}
    const all=comp?U:[...A,...B.filter(x=>!A.includes(x))];
    const inA=x=>A.includes(x),inB=x=>B.includes(x);
    const f=OPS[sel][1];
    const labels={};all.forEach(x=>{const k=(inA(x)?'1':'0')+(inB(x)?'1':'0');(labels[k]=labels[k]||[]).push(x)});
    const fill=k=>{if(k==='00'&&!comp)return null;return f(bit(k,0),bit(k,1))?COL.hi:null};
    const rs=all.filter(x=>f(inA(x),inB(x)));
    $('.g8fig').innerHTML=venn(2,{fill,labels,uLabel:comp,aria:'نمودار ون دو مجموعه'});
    const I=A.filter(inB),Un=all.filter(x=>inA(x)||inB(x)),sub=(X,Y)=>X.every(x=>Y.includes(x));
    const yn=v=>v?'<b style="color:#4ade80">بله</b>':'<b style="color:#f87171">خیر</b>';
    let h=errs.length?`<div class="tip">${errs.map(esc).join('<br>')}</div>`:'';
    const EQ=(l,a)=>`<div>${LT(esc(l)+' = '+R_(a))}</div>`;
    h+=`<p><b>${LT(esc(OPS[sel][0])+' = '+R_(rs))}</b> &nbsp;(${FA(rs.length)} عضو)</p>`;
    h+=EQ('A ∪ B',Un)+EQ('A ∩ B',I)+EQ('A − B',A.filter(x=>!inB(x)))+EQ('B − A',B.filter(x=>!inA(x)));
    if(comp)h+=EQ("A'",U.filter(x=>!inA(x)))+EQ("B'",U.filter(x=>!inB(x)))+`<p class="g8hint">بررسی: ${LT(`n(A) + n(A') = ${FA(A.length)} + ${FA(U.length-A.length)} = ${FA(U.length)} = n(U)`)}</p>`;
    h+=`<p class="g8hint">${LT(`n(A ∪ B) = ${FA(A.length)} + ${FA(B.length)} − ${FA(I.length)} = ${FA(A.length+B.length-I.length)}`)} ${A.length+B.length-I.length===Un.length?'✓':''}</p>`;
    h+=`<p>${LT('A ⊆ B')} ؟ ${yn(sub(A,B))}<br>${LT('B ⊆ A')} ؟ ${yn(sub(B,A))}<br>${LT('A = B')} ؟ ${yn(sub(A,B)&&sub(B,A))}<br>جدا از هم (${LT('A ∩ B = ∅')}) ؟ ${yn(I.length===0)}</p>`;
    $('.g8info').innerHTML=h;
  }
  el.querySelectorAll('input').forEach(x=>x.oninput=draw);draw();
};

/* ═════════ ۶) زیرمجموعه‌ها: فهرست، دسته‌بندی و شمارش ═════════ */
W.subsets=function(el){
  el.innerHTML=box('🧪 امتحان کن: همهٔ زیرمجموعه‌ها را ببین','تعداد اعضا را عوض کن. زیرمجموعه‌ها بر اساس تعداد عضو دسته‌بندی می‌شوند؛ روی هر زیرمجموعه بزن تا کد «باشد/نباشد» آن را ببینی.',
   `<div class="g8ctl"><span>تعداد اعضا n = <b class="g8val sn"></b></span><input type="range" min="0" max="5" value="3" aria-label="تعداد اعضا"></div>
    <div class="g8info st" aria-live="polite"></div><div class="sub"></div><div class="g8info code"></div>`);
  const $=s=>el.querySelector(s),L='abcde';
  function draw(){
    const n=+$('input').value;$('.sn').textContent=FA(n);
    const el_=[...L].slice(0,n),subs=[];
    for(let m=0;m<2**n;m++)subs.push({m,a:el_.filter((_,i)=>m>>i&1)});
    const pas=[1,n&&n,0,0,0,0];const C=k=>{let r=1;for(let i=0;i<k;i++)r=r*(n-i)/(i+1);return Math.round(r)};
    const bySize=[];for(let k=0;k<=n;k++)bySize.push(subs.filter(s=>s.a.length===k));
    $('.st').innerHTML=`<p>مجموعه: ${SETS(el_)} ⇒ همهٔ زیرمجموعه‌ها: ${LT('۲'+'⁰¹²³⁴⁵'[n])} = <b>${FA(2**n)}</b> | سره (همه به‌جز خودش): <b>${FA(2**n-1)}</b> | ناتهی: <b>${FA(2**n-1)}</b> | ناتهی و سره: <b>${FA(Math.max(0,2**n-2))}</b></p><p class="g8hint">تعداد زیرمجموعه‌ها بر حسب اندازه: ${LT(bySize.map(a=>FA(a.length)).join(' + '))} = ${FA(2**n)}</p>`;
    $('.sub').innerHTML=bySize.map((a,k)=>`<div style="margin:6px 0"><span class="g8hint">${k===0?'بدون عضو':`${FA(k)} عضوی`}:</span> <span class="g8chips" style="display:inline-flex">${a.map(s=>`<button class="g8chip" data-m="${s.m}" dir="ltr"${s.m===2**n-1?` title="خود مجموعه (سره نیست)" style="border-style:dashed"`:''}>${s.a.length?'{'+s.a.join(', ')+'}':'∅'}</button>`).join('')}</span></div>`).join('');
    $('.code').innerHTML='';
    el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{
      el.querySelectorAll('[data-m]').forEach(x=>x.classList.toggle('on',x===b));
      const m=+b.dataset.m;
      const rows=el_.map((x,i)=>`<span class="g8tag${m>>i&1?' on':''}" dir="ltr">${x}: ${m>>i&1?'✓ باشد':'✗ نباشد'}</span>`).join('');
      const full=m===2**n-1,empty=m===0;
      $('.code').innerHTML=`<p>برای هر عضو یک انتخاب داریم: ${rows}</p><div class="tip">${LT(b.textContent)} ${empty?'همان زیرمجموعهٔ تهی است؛ تهی زیرمجموعهٔ هر مجموعه است.':full?'خودِ مجموعه است؛ هر مجموعه زیرمجموعهٔ خودش است، ولی «سره» نیست.':'یک زیرمجموعهٔ سره و ناتهی است.'}</div>`})}
  $('input').oninput=draw;draw();
};

/* ═════════ ۷) عضو (∈) یا زیرمجموعه (⊆)؟ ═════════ */
W.inorsub=function(el){
  /* مجموعه‌ها: عدد = عضو ساده، آرایه = مجموعه */
  const A=[1,2,[3,4]],EMP=[];
  const eq=(x,y)=>Array.isArray(x)&&Array.isArray(y)?x.length===y.length&&x.every(a=>y.some(b=>eq(a,b))):x===y;
  const mem=(x,S)=>S.some(y=>eq(x,y));
  const sub=(X,S)=>X.every(x=>mem(x,S));
  const txt=x=>Array.isArray(x)?(x.length?'{'+x.map(txt).join(', ')+'}':'∅'):String(x);
  const ST=[[1,'∈'],[2,'∈'],[3,'∈'],[[3,4],'∈'],[[1],'∈'],[[1,2],'∈'],[[1],'⊆'],[[1,2],'⊆'],[[3,4],'⊆'],[[[3,4]],'⊆'],[[[3,4]],'∈'],[EMP,'⊆'],[EMP,'∈'],[A,'⊆'],[[1,[3,4]],'⊆'],[[2,3],'⊆'],[4,'∈'],[[1,3],'⊆']];
  const truth=s=>s[1]==='∈'?mem(s[0],A):sub(s[0],A);
  el.innerHTML=box('🎮 بازی: «∈» یا «⊆»؟ درست یا غلط؟',`فرض کن ${LT('A = {۱, ۲, {۳, ۴}}')}. توجه: ${LT('{۳, ۴}')} <b>یک عضو</b> A است (مثل کیسه‌ای داخل کیسه). سه عضو دارد: ۱ و ۲ و ${LT('{۳, ۴}')}.`,
   `<div class="g8fig"><svg viewBox="0 0 300 96" class="g8svg" style="direction:ltr;max-width:340px" role="img" aria-label="مجموعهٔ A با سه عضو" font-family="Vazirmatn,Tahoma,sans-serif"><rect x="6" y="6" width="288" height="84" rx="16" fill="${COL.bg}" stroke="${COL.A}" stroke-width="2.5"/><text x="26" y="30" fill="${COL.A}" font-size="16" font-weight="800">A</text><circle cx="70" cy="56" r="17" fill="none" stroke="${COL.hi}" stroke-width="2"/><text x="70" y="62" text-anchor="middle" fill="${COL.tx}" font-size="16" font-weight="700">۱</text><circle cx="120" cy="56" r="17" fill="none" stroke="${COL.hi}" stroke-width="2"/><text x="120" y="62" text-anchor="middle" fill="${COL.tx}" font-size="16" font-weight="700">۲</text><rect x="158" y="34" width="116" height="44" rx="14" fill="${COL.B}" fill-opacity=".15" stroke="${COL.B}" stroke-width="2"/><text x="216" y="62" text-anchor="middle" fill="${COL.tx}" font-size="16" font-weight="700">{۳, ۴}</text></svg></div>
    <div class="g8q st"></div><div class="g8btns"><button class="g8mini" data-v="1">✔ درست</button><button class="g8mini" data-v="0">✘ غلط</button></div><div class="g8info" aria-live="polite"></div><div class="g8score"></div>`);
  const $=s=>el.querySelector(s);let q,ok=0,tot=0,ord=shuf(ST.map((_,i)=>i)),pos=0,done=false;
  function next(){if(pos>=ord.length){ord=shuf(ord);pos=0}q=ST[ord[pos++]];done=false;
    $('.st').innerHTML=`آیا ${LT(esc(txt(q[0]))+' '+q[1]+' A')} درست است؟`;$('.g8info').innerHTML='';el.querySelectorAll('[data-v]').forEach(b=>b.disabled=false)}
  el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{if(done)return;done=true;const t=truth(q),r=(b.dataset.v==='1')===t;tot++;if(r)ok++;
    el.querySelectorAll('[data-v]').forEach(x=>x.disabled=true);
    const why=q[1]==='∈'?(t?'این دقیقاً یکی از عضوهای A است.':'در فهرست عضوهای A (یعنی ۱ و ۲ و {۳, ۴}) نیست.'):(t?'همهٔ عضوهای این مجموعه داخل A هستند.':'دست‌کم یکی از عضوهای آن در A نیست.');
    $('.g8info').innerHTML=`<div class="${r?'g8good':'g8bad'}">${r?'✔ درست!':'✘ نه.'} جواب: ${t?'درست':'غلط'} است — ${why}</div><button class="g8mini" data-n="1">بعدی ⬅</button>`;
    $('.g8score').textContent=`امتیاز: ${FA(ok)} از ${FA(tot)}`;$('[data-n]').onclick=next;$('[data-n]').focus()});
  next();
};

/* ═════════ ۸) نمودار ون سه‌مجموعه‌ای (عبارت، مقایسه، رنگ‌آمیزی) ═════════ */
W.venn3=function(el){
  const mode0=el.dataset.mode||'expr';
  el.innerHTML=box('🧪 امتحان کن: نمودار ون سه‌مجموعه‌ای','سه حالت داری: ① یک عبارت را روی نمودار ببین، ② دو عبارت را مقایسه کن تا ببینی برابرند یا نه، ③ خودت ناحیه‌ها را رنگ کن.',
   `<div class="g8chips md"><button class="g8chip" data-m="expr">① یک عبارت</button><button class="g8chip" data-m="cmp">② مقایسه</button><button class="g8chip" data-m="paint">③ رنگ‌آمیزی</button></div><div class="ctl"></div><div class="g8fig"></div><div class="g8info" aria-live="polite"></div>`);
  const $=s=>el.querySelector(s);let mode=mode0,e1=6,e2=0,painted=new Set();
  const opts=i=>EX.map((e,j)=>`<option value="${j}"${j===i?' selected':''}>${e[0]}</option>`).join('');
  const setOf=(f)=>{const r=[];allKeys(3).forEach(k=>{if(f(bit(k,0),bit(k,1),bit(k,2)))r.push(k)});return r};
  const elems=ks=>ks.flatMap(k=>V3S[k]||[]).sort((a,b)=>a-b);
  const lab=()=>{const o={};for(const k in V3S)o[k]=V3S[k];return o};
  function draw(){
    el.querySelectorAll('.md button').forEach(b=>b.classList.toggle('on',b.dataset.m===mode));
    if(mode==='expr'){
      $('.ctl').innerHTML=`<div class="g8row"><select data-k="e1" dir="ltr" aria-label="عبارت">${opts(e1)}</select></div>`;
      $('[data-k=e1]').onchange=ev=>{e1=+ev.target.value;draw()};
      const ks=setOf(EX[e1][1]);
      $('.g8fig').innerHTML=venn(3,{fill:k=>ks.includes(k)?COL.hi:null,labels:lab(),uLabel:true,aria:'نمودار ون: '+EX[e1][0]});
      const r=elems(ks);
      $('.g8info').innerHTML=`<p>در این نمونه:</p><div>${LT('A = '+FA('{1, 2, 6, 7, 9}'))}</div><div>${LT('B = '+FA('{3, 6, 8, 9}'))}</div><div>${LT('C = '+FA('{4, 5, 7, 8, 9}'))}</div><div>${LT('U = '+FA('{1, …, 11}'))}</div><p><b>${LT(EX[e1][0]+' = '+R_(r.map(String)))}</b> (${FA(r.length)} عضو) — قسمت زرد نمودار.</p>`;
    }else if(mode==='cmp'){
      $('.ctl').innerHTML=`<div class="g8row"><select data-k="e1" dir="ltr" aria-label="عبارت اول">${opts(e1)}</select><b>؟ =</b><select data-k="e2" dir="ltr" aria-label="عبارت دوم">${opts(e2)}</select></div>`;
      $('[data-k=e1]').onchange=ev=>{e1=+ev.target.value;draw()};$('[data-k=e2]').onchange=ev=>{e2=+ev.target.value;draw()};
      const k1=setOf(EX[e1][1]),k2=setOf(EX[e2][1]);
      const same=k1.length===k2.length&&k1.every(k=>k2.includes(k));
      const one=(ks,c)=>venn(3,{fill:k=>ks.includes(k)?c:null,aria:'عبارت'});
      $('.g8fig').innerHTML=`<div class="g8row g8two"><div class="g8fig"><div class="g8cn" dir="ltr">${EX[e1][0]}</div>${one(k1,COL.hi)}</div><div class="g8fig"><div class="g8cn" dir="ltr">${EX[e2][0]}</div>${one(k2,'#60a5fa')}</div></div>`;
      const diff=[...k1.filter(k=>!k2.includes(k)),...k2.filter(k=>!k1.includes(k))];
      $('.g8info').innerHTML=same?`<div class="g8good">✔ دو عبارت <b>برابرند</b>: ناحیهٔ رنگی هر دو دقیقاً یکی است. (برای هر نمونه‌ای از A و B و C همین برقرار است.)</div>`:`<div class="g8bad">✘ دو عبارت <b>برابر نیستند</b>: ${FA(diff.length)} ناحیه فرق دارد. پس نمی‌توان آن‌ها را به‌جای هم نوشت.</div>`;
    }else{
      $('.ctl').innerHTML=`<p class="g8s">روی ناحیه‌های نمودار بزن تا رنگی شوند.</p><div class="g8row"><button class="g8mini" data-a="clr">پاک کردن</button></div>`;
      $('[data-a=clr]').onclick=()=>{painted.clear();draw()};
      $('.g8fig').innerHTML=venn(3,{fill:k=>painted.has(k)?COL.hi:null,labels:lab(),uLabel:true,hit:true,aria:'ناحیه‌ها را رنگ کن'});
      const ks=[...painted],r=elems(ks);
      const m=EX.filter(e=>{const s=setOf(e[1]);return s.length===ks.length&&s.every(k=>painted.has(k))}).map(e=>e[0]);
      $('.g8info').innerHTML=`<p>اعضای ناحیهٔ رنگی: ${SETS(r.map(String))}</p>`+(ks.length?(m.length?`<div class="g8good">این ناحیه با این عبارت‌ها برابر است: ${m.map(x=>`<span dir="ltr" class="m">${x}</span>`).join(' ، ')}</div>`:'<div class="tip">برای این ناحیه عبارتی در فهرست ما نیست (ولی می‌توان با اجتماع چند عبارت نوشتش).</div>'):'<div class="g8hint">هنوز ناحیه‌ای رنگ نکرده‌ای.</div>');
      el.querySelectorAll('[data-k]').forEach(r_=>{const k=r_.dataset.k;if(k.length!==3)return;const t=()=>{painted.has(k)?painted.delete(k):painted.add(k);draw()};r_.onclick=t;r_.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t()}}});
    }
  }
  el.querySelectorAll('.md button').forEach(b=>b.onclick=()=>{mode=b.dataset.m;draw()});draw();
};

/* ═════════ ۹) متمم: عضوها را با کلیک در A بگذار ═════════ */
W.comp=function(el){
  el.innerHTML=box('🧪 امتحان کن: متمم را خودت بساز','مجموعهٔ مرجع U را انتخاب کن، بعد روی عددها بزن تا به A بروند. هر چه داخل A نباشد می‌شود متمم A.',
   `<div class="g8ctl"><span>اندازهٔ U (تعداد عددها) = <b class="g8val nn"></b></span><input type="range" min="4" max="16" value="10" aria-label="اندازهٔ مجموعهٔ مرجع"></div><div class="g8chips cs" role="group" aria-label="عددها"></div><div class="g8fig"></div><div class="g8info" aria-live="polite"></div>`);
  const $=s=>el.querySelector(s);let A=new Set([2,4,6]);
  function draw(){
    const n=+$('input').value;$('.nn').textContent=FA(n);
    A=new Set([...A].filter(x=>x<=n));
    const U=[...Array(n)].map((_,i)=>i+1);
    $('.cs').innerHTML=U.map(x=>`<button class="g8chip${A.has(x)?' on':''}" data-x="${x}" aria-pressed="${A.has(x)}">${FA(x)}</button>`).join('');
    el.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{const x=+b.dataset.x;A.has(x)?A.delete(x):A.add(x);draw()});
    const a=U.filter(x=>A.has(x)),c=U.filter(x=>!A.has(x));
    $('.g8fig').innerHTML=venn(1,{fill:k=>k==='0'?COL.hi:null,labels:{'1':a.map(String),'0':c.map(String)},uLabel:true,aria:'مجموعهٔ A و متمم آن'});
    $('.g8info').innerHTML=`<p>${LT('U')} = ${SETS(U.map(String))}</p><p>${LT('A')} = ${SETS(a.map(String))} &nbsp; | &nbsp; ${LT("A'")} = ${SETS(c.map(String))} <span class="g8hint">(قسمت زرد)</span></p><div class="tip">${LT(`n(A) + n(A') = ${FA(a.length)} + ${FA(c.length)} = ${FA(n)} = n(U)`)}<br>${LT("A ∪ A' = U")} و ${LT("A ∩ A' = ∅")} ✓ &nbsp;| &nbsp; ${LT("(A')' = A")}</div>`;
  }
  $('input').oninput=draw;draw();
};

/* ═════════ ۱۰) حل‌کنندهٔ مسئله‌های ون (n(A∪B)) + چالش ═════════ */
W.cnt2=function(el){
  const F=[['U','کل (n(U))'],['A','n(A)'],['B','n(B)'],['I','n(A ∩ B)'],['N','n(A ∪ B)'],['O','نه A نه B']];
  el.innerHTML=box('🧪 امتحان کن: حل‌کنندهٔ مسئله‌های ون','هر چه می‌دانی را بنویس و بقیه را خالی بگذار؛ مقدارهای نامعلوم گام‌به‌گام با فرمول پیدا می‌شوند و روی نمودار می‌آیند.',
   `<div class="g8chips ex"><button class="g8chip" data-p="40,24,18,8,,">مثال کلاس ۴۰ نفره</button><button class="g8chip" data-p=",12,9,4,,">۱۲ و ۹ و ۴ مشترک</button><button class="g8chip" data-p="30,18,14,,,5">۳۰ نفر، ۵ نفر هیچ‌کدام</button><button class="g8chip" data-p=",10,7,,13,">اجتماع ۱۳</button></div>
    <div class="g8ctls cf">${F.map(f=>`<div class="g8ctl"><span dir="ltr" style="min-width:110px">${f[1]}</span>${numIn(f[0],'',70)}</div>`).join('')}</div>
    <div class="g8fig"></div><div class="g8info" aria-live="polite"></div>
    <hr style="border:0;border-top:1px dashed var(--bd);margin:14px 0"><div class="g8h">🎯 چالش</div><div class="g8q ch"></div><div class="g8row"><span class="aq"></span>${numIn('ca','',70)}<button class="g8mini" data-a="ck">بررسی</button><button class="g8mini" data-a="nw">مسئلهٔ تازه</button></div><div class="g8info cr"></div>`);
  const $=s=>el.querySelector(s),inp=k=>$(`[data-k=${k}]`);
  function draw(){
    const v={};let bad='';
    F.forEach(([k])=>{const t=inp(k).value.trim();if(t===''){v[k]=null;return}const n=readInt(inp(k),0,100000);if(n===null)bad='فقط عددهای صحیح نامنفی بنویس.';v[k]=n});
    if(bad){$('.g8info').innerHTML=`<div class="g8bad">${bad}</div>`;$('.g8fig').innerHTML='';return}
    const st=[];const g=(k)=>v[k]!==null;
    for(let it=0;it<8;it++){
      if(!g('N')&&g('A')&&g('B')&&g('I')){v.N=v.A+v.B-v.I;st.push(`${LT(`n(A ∪ B) = n(A) + n(B) − n(A ∩ B) = ${FA(v.A)} + ${FA(v.B)} − ${FA(v.I)} = ${FA(v.N)}`)}`)}
      if(!g('I')&&g('A')&&g('B')&&g('N')){v.I=v.A+v.B-v.N;st.push(`${LT(`n(A ∩ B) = n(A) + n(B) − n(A ∪ B) = ${FA(v.A)} + ${FA(v.B)} − ${FA(v.N)} = ${FA(v.I)}`)}`)}
      if(!g('A')&&g('B')&&g('I')&&g('N')){v.A=v.N+v.I-v.B;st.push(`${LT(`n(A) = n(A ∪ B) + n(A ∩ B) − n(B) = ${FA(v.N)} + ${FA(v.I)} − ${FA(v.B)} = ${FA(v.A)}`)}`)}
      if(!g('B')&&g('A')&&g('I')&&g('N')){v.B=v.N+v.I-v.A;st.push(`${LT(`n(B) = n(A ∪ B) + n(A ∩ B) − n(A) = ${FA(v.N)} + ${FA(v.I)} − ${FA(v.A)} = ${FA(v.B)}`)}`)}
      if(!g('U')&&g('N')&&g('O')){v.U=v.N+v.O;st.push(`کل = اجتماع + بیرون = ${LT(`${FA(v.N)} + ${FA(v.O)} = ${FA(v.U)}`)}`)}
      if(!g('N')&&g('U')&&g('O')){v.N=v.U-v.O;st.push(`اجتماع = کل − بیرون = ${LT(`${FA(v.U)} − ${FA(v.O)} = ${FA(v.N)}`)}`)}
      if(!g('O')&&g('U')&&g('N')){v.O=v.U-v.N;st.push(`بیرون (نه A نه B) = کل − اجتماع = ${LT(`${FA(v.U)} − ${FA(v.N)} = ${FA(v.O)}`)}`)}
    }
    const msgs=[];
    if(g('I')&&g('A')&&v.I>v.A)msgs.push('n(A ∩ B) نمی‌تواند از n(A) بیشتر باشد.');
    if(g('I')&&g('B')&&v.I>v.B)msgs.push('n(A ∩ B) نمی‌تواند از n(B) بیشتر باشد.');
    if(g('N')&&g('A')&&v.N<v.A)msgs.push('اجتماع نمی‌تواند از n(A) کمتر باشد.');
    if(g('N')&&g('B')&&v.N<v.B)msgs.push('اجتماع نمی‌تواند از n(B) کمتر باشد.');
    if(g('U')&&g('N')&&v.U<v.N)msgs.push('کل نمی‌تواند از اجتماع کمتر باشد.');
    ['A','B','I','N','O','U'].forEach(k=>{if(g(k)&&v[k]<0)msgs.push('یکی از مقدارها منفی شد؛ داده‌ها با هم نمی‌خوانند.')});
    if(g('A')&&g('B')&&g('I')&&g('N')&&v.N!==v.A+v.B-v.I)msgs.push('داده‌ها با فرمول n(A∪B) = n(A)+n(B)−n(A∩B) نمی‌خوانند.');
    if(g('U')&&g('N')&&g('O')&&v.U!==v.N+v.O)msgs.push('کل باید برابر اجتماع + بیرون باشد.');
    F.forEach(([k])=>{if(!inp(k).value.trim()&&v[k]!==null)inp(k).placeholder=FA(v[k])});
    let fig='',h='';
    if(msgs.length){h=`<div class="g8bad">${[...new Set(msgs)].join('<br>')}</div>`}
    else{
      const ok3=g('A')&&g('B')&&g('I');
      if(ok3){const oa=v.A-v.I,ob=v.B-v.I;
        fig=venn(2,{fill:k=>k==='11'?COL.hi:null,counts:{'10':oa,'11':v.I,'01':ob,...(g('O')||g('U')?{'00':g('O')?v.O:v.U-v.N}:{})},uLabel:g('U')||g('O'),aria:'نمودار ون با شمارش'});
        h=`<p>فقط A: ${LT(`${FA(v.A)} − ${FA(v.I)} = ${FA(oa)}`)} | فقط B: ${LT(`${FA(v.B)} − ${FA(v.I)} = ${FA(ob)}`)} | هر دو: ${LT(FA(v.I))}</p>`}
      h+=st.map(s=>`<p>• ${s}</p>`).join('');
      const miss=F.filter(([k])=>v[k]===null).map(f=>f[1]);
      if(!ok3&&!st.length)h+=`<div class="g8hint">برای حل، حداقل سه مقدار از ${LT('n(A), n(B), n(A ∩ B), n(A ∪ B)')} (یا کل و بیرون) لازم است.</div>`;
      else if(miss.length&&!ok3)h+=`<div class="g8hint">هنوز اطلاعات کافی برای ناحیه‌ها نیست.</div>`;
      if(ok3&&g('N')&&v.N===v.A+v.B-v.I)h+=`<div class="tip">فقط یکی از دو چیز (نه هر دو): ${LT(`${FA(v.A-v.I)} + ${FA(v.B-v.I)} = ${FA(v.A+v.B-2*v.I)}`)}</div>`}
    $('.g8fig').innerHTML=fig;$('.g8info').innerHTML=h;
  }
  el.querySelectorAll('.cf input').forEach(x=>x.oninput=()=>{x.placeholder='';draw()});
  el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const p=b.dataset.p.split(',');F.forEach(([k],i)=>{inp(k).value=p[i]?p[i]:'';inp(k).placeholder=''});draw()});
  /* چالش */
  let ch=null;
  function newCh(){
    const A=8+rnd(20),B=6+rnd(18),I=2+rnd(Math.min(A,B)-3),N=A+B-I,O=2+rnd(9),U=N+O;
    const names=[['ورزشی','علمی'],['فوتبال','والیبال'],['نقاشی','موسیقی'],['ریاضی','علوم']][rnd(4)];
    const kinds=[['O','نه '+names[0]+' و نه '+names[1],O,'کل − اجتماع'],['I','هر دو',I,'مجموع − اجتماع'],['X','فقط یکی از دو',A+B-2*I,'اجتماع − مشترک']];
    const t=kinds[rnd(3)];
    ch={t,A,B,I,N,O,U,names};
    const givenI=t[0]!=='I';
    $('.ch').innerHTML=t[0]==='I'?`در کلاسی ${FA(U)} نفره، ${FA(A)} نفر ${names[0]} و ${FA(B)} نفر ${names[1]} هستند و ${FA(O)} نفر هیچ‌کدام. چند نفر هر دو را انجام می‌دهند؟`:`در کلاسی ${FA(U)} نفره، ${FA(A)} نفر ${names[0]} و ${FA(B)} نفر ${names[1]} هستند و ${FA(I)} نفر هر دو. چند نفر <b>${t[1]}</b>؟`;
    $('.aq').textContent='جواب:';inp('ca').value='';$('.cr').innerHTML=''}
  $('[data-a=nw]').onclick=newCh;
  $('[data-a=ck]').onclick=()=>{const n=readInt(inp('ca'),0,1000);if(n===null){$('.cr').innerHTML='<div class="g8bad">یک عدد بنویس.</div>';return}
    const t=ch.t,ok=n===t[2];
    const sol=t[0]==='O'?`اجتماع = ${FA(ch.A)} + ${FA(ch.B)} − ${FA(ch.I)} = ${FA(ch.N)}؛ پس بیرون = ${FA(ch.U)} − ${FA(ch.N)} = ${FA(ch.O)}`:t[0]==='I'?`اجتماع = ${FA(ch.U)} − ${FA(ch.O)} = ${FA(ch.N)}؛ پس هر دو = ${FA(ch.A)} + ${FA(ch.B)} − ${FA(ch.N)} = ${FA(ch.I)}`:`فقط یکی = (${FA(ch.A)} − ${FA(ch.I)}) + (${FA(ch.B)} − ${FA(ch.I)}) = ${FA(ch.A+ch.B-2*ch.I)}`;
    $('.cr').innerHTML=`<div class="${ok?'g8good':'g8bad'}">${ok?'✔ آفرین!':'✘ نه؛ جواب '+FA(t[2])+' است.'} ${sol}</div>`;
  };
  newCh();draw();
};

/* ═════════ فضاهای نمونه: برای جدول تاس/سکه و شبیه‌سازی ═════════ */
const D6=[1,2,3,4,5,6],isPr=n=>[2,3,5].includes(n);
const prod=(...ls)=>ls.reduce((a,l)=>a.flatMap(x=>l.map(y=>[...x,y])),[[]]);
const SP={
 dice2:{name:'پرتاب دو تاس',out:prod(D6,D6),lab:o=>FA(o[0])+'،'+FA(o[1]),ev:[
  ['مجموع دو عدد ۷ باشد',o=>o[0]+o[1]===7],['مجموع مضرب ۴ باشد',o=>(o[0]+o[1])%4===0],['دو عدد برابر باشند',o=>o[0]===o[1]],['دو عدد متفاوت باشند',o=>o[0]!==o[1]],
  ['حاصل‌ضرب فرد باشد',o=>o[0]*o[1]%2===1],['دست‌کم یک ۶ بیاید',o=>o[0]===6||o[1]===6],['مجموع بیشتر از ۸ باشد',o=>o[0]+o[1]>8],['مجموع کمتر از ۴ باشد',o=>o[0]+o[1]<4],
  ['مجموع عددی اول باشد',o=>isPr(o[0]+o[1])||[7,11].includes(o[0]+o[1])],['تاس اول از دوم بزرگ‌تر باشد',o=>o[0]>o[1]],['برابر باشند و مجموع بیش از ۷',o=>o[0]===o[1]&&o[0]+o[1]>7],['تاس اول زوج و دوم مضرب ۵',o=>o[0]%2===0&&o[1]===5],
  ['هر دو عدد اول باشند',o=>isPr(o[0])&&isPr(o[1])],['مجموع ۱۳ باشد (ناممکن)',o=>o[0]+o[1]===13],['مجموع کمتر از ۱۳ باشد (حتمی)',o=>o[0]+o[1]<13]]},
 coindie:{name:'سکه و تاس (هم‌زمان)',out:prod(['ر','پ'],D6),lab:o=>o[0]+FA(o[1]),ev:[
  ['«رو» و عدد زوج',o=>o[0]==='ر'&&o[1]%2===0],['«پشت» یا عدد اول',o=>o[0]==='پ'||isPr(o[1])],['«رو» و عدد بزرگ‌تر از ۴',o=>o[0]==='ر'&&o[1]>4],['عدد فرد بیاید',o=>o[1]%2===1],['«پشت» و مضرب ۳',o=>o[0]==='پ'&&o[1]%3===0],['«رو» بیاید',o=>o[0]==='ر']]},
 coin3:{name:'سه بار پرتاب سکه',out:prod(['ر','پ'],['ر','پ'],['ر','پ']),lab:o=>o.join(''),ev:[
  ['دقیقاً دو بار «رو»',o=>o.filter(x=>x==='ر').length===2],['دست‌کم یک «رو»',o=>o.includes('ر')],['هر سه یکسان',o=>o[0]===o[1]&&o[1]===o[2]],['حداکثر یک «پشت»',o=>o.filter(x=>x==='پ').length<=1],['پرتاب اول «رو»',o=>o[0]==='ر'],['به‌ترتیب رو، پشت، رو',o=>o.join('')==='رپر'],['هیچ «رو»ای نیاید',o=>!o.includes('ر')]]},
 coin2:{name:'دو بار پرتاب سکه',out:prod(['ر','پ'],['ر','پ']),lab:o=>o.join(''),ev:[['هر دو «رو»',o=>o[0]==='ر'&&o[1]==='ر'],['دست‌کم یک «پشت»',o=>o.includes('پ')],['دو نتیجه متفاوت',o=>o[0]!==o[1]],['دقیقاً یک «رو»',o=>o.filter(x=>x==='ر').length===1]]}
};

/* ═════════ ۱۱) فضای نمونه و جدول پیشامدها ═════════ */
W.space=function(el){
  const init=el.dataset.sp||'dice2';
  el.innerHTML=box('🧪 امتحان کن: فضای نمونه و پیشامد','آزمایش و پیشامد را انتخاب کن؛ حالت‌های مطلوب روشن می‌شوند و احتمال خودکار حساب می‌شود.',
   `<div class="g8ctls"><div class="g8ctl"><span>آزمایش</span><select data-k="sp" aria-label="آزمایش">${Object.keys(SP).map(k=>`<option value="${k}"${k===init?' selected':''}>${SP[k].name}</option>`).join('')}</select></div>
    <div class="g8ctl"><span>پیشامد</span><select data-k="ev" aria-label="پیشامد"></select></div>
    <div class="g8ctl sw"><label><input type="checkbox" data-k="sum"> نمایش مجموع دو تاس به‌جای زوج مرتب</label></div></div>
    <div class="g8fig sg"></div><div class="g8info" aria-live="polite"></div>`);
  const $=s=>el.querySelector(s);
  function fillEv(){const s=SP[$('[data-k=sp]').value];$('[data-k=ev]').innerHTML=s.ev.map((e,i)=>`<option value="${i}">${e[0]}</option>`).join('');$('.sw').style.display=$('[data-k=sp]').value==='dice2'?'':'none'}
  function draw(){
    const key=$('[data-k=sp]').value,S=SP[key],E=S.ev[+$('[data-k=ev]').value||0],f=E[1],sum=$('[data-k=sum]').checked&&key==='dice2';
    const hit=S.out.filter(f),n=S.out.length;let g='';
    if(key==='dice2'){
      g='<div class="g9tbl"><div class="g9c hd">↓/→</div>'+D6.map(b=>`<div class="g9c hd">${FA(b)}</div>`).join('');
      D6.forEach(a=>{g+=`<div class="g9c hd">${FA(a)}</div>`;D6.forEach(b=>{const on=f([a,b]);g+=`<div class="g9c${on?' on':''}" title="تاس اول ${a}، تاس دوم ${b}">${sum?FA(a+b):FA(a)+'،'+FA(b)}${on?'':''}</div>`})});
      g+='</div><p class="g8hint" style="text-align:center">سطر = تاس اول، ستون = تاس دوم</p>';
    }else g='<div class="g9list">'+S.out.map(o=>`<span class="g9c${f(o)?' on':''}" dir="ltr">${S.lab(o)}</span>`).join('')+'</div>';
    $('.sg').innerHTML=g;
    const pct=Math.round(hit.length/n*1000)/10;
    const ls=hit.length&&hit.length<=14?`<p class="g8hint">حالت‌های مطلوب: ${LT(hit.map(S.lab).join('  '))}</p>`:'';
    $('.g8info').innerHTML=`<p>همهٔ حالت‌ها: <b>${FA(n)}</b> | حالت‌های مطلوب: <b>${FA(hit.length)}</b></p><div class="tip">احتمال = ${LT(FA(hit.length)+'/'+FA(n))} = ${FR(hit.length,n)} ≈ <b>${FA(String(pct).replace('.','٫'))}٪</b></div>${ls}${hit.length===0?'<p class="g8hint">پیشامد ناممکن است؛ احتمالش ۰ است.</p>':hit.length===n?'<p class="g8hint">پیشامد حتمی است؛ احتمالش ۱ است.</p>':''}`;
  }
  $('[data-k=sp]').onchange=()=>{fillEv();draw()};$('[data-k=ev]').onchange=draw;$('[data-k=sum]').onchange=draw;fillEv();draw();
};

/* ═════════ ۱۲) شبیه‌سازی: فراوانی نسبی به احتمال نزدیک می‌شود ═════════ */
W.sim=function(el){
  el.innerHTML=box('🧪 امتحان کن: شبیه‌سازی آزمایش','آزمایش را بارها انجام بده. هرچه تعداد پرتاب بیشتر شود، فراوانی نسبی (درصد دفعه‌های موفق) به احتمال واقعی نزدیک‌تر می‌شود.',
   `<div class="g8ctls"><div class="g8ctl"><span>آزمایش</span><select data-k="sp" aria-label="آزمایش">${Object.keys(SP).map(k=>`<option value="${k}">${SP[k].name}</option>`).join('')}</select></div><div class="g8ctl"><span>پیشامد</span><select data-k="ev" aria-label="پیشامد"></select></div></div>
    <div class="g8row"><button class="g8mini" data-n="1">۱ بار</button><button class="g8mini" data-n="10">۱۰ بار</button><button class="g8mini" data-n="100">۱۰۰ بار</button><button class="g8mini" data-n="1000">۱۰۰۰ بار</button><button class="g8mini" data-n="0">از نو</button></div>
    <div class="g8fig"></div><div class="g8info" aria-live="polite"></div>`);
  const $=s=>el.querySelector(s);let tot=0,hit=0,hist=[];
  function fillEv(){$('[data-k=ev]').innerHTML=SP[$('[data-k=sp]').value].ev.map((e,i)=>`<option value="${i}">${e[0]}</option>`).join('');reset()}
  function cur(){const S=SP[$('[data-k=sp]').value];return{S,f:S.ev[+$('[data-k=ev]').value||0][1]}}
  function reset(){tot=0;hit=0;hist=[];draw()}
  function run(k){const {S,f}=cur();for(let i=0;i<k;i++){const o=S.out[rnd(S.out.length)];tot++;if(f(o))hit++;if(tot<=400||tot%Math.ceil(tot/400)===0||i===k-1)hist.push([tot,hit/tot])}draw()}
  function draw(){
    const {S,f}=cur(),th=S.out.filter(f).length/S.out.length;
    const w=320,h=170,px=t=>34+(t/Math.max(tot,10))*(w-46),py=p=>14+(1-p)*(h-38);
    let g=`<rect x="34" y="14" width="${w-46}" height="${h-38}" fill="none" stroke="#2a3f5f"/>`;
    [0,.5,1].forEach(p=>{g+=`<text x="28" y="${py(p)+4}" text-anchor="end" font-size="10" fill="${COL.mu}">${p===.5?'۰٫۵':FA(p)}</text><line x1="34" x2="${w-12}" y1="${py(p)}" y2="${py(p)}" stroke="#2a3f5f" stroke-dasharray="3 4"/>`});
    g+=`<line x1="34" x2="${w-12}" y1="${py(th)}" y2="${py(th)}" stroke="${COL.ok}" stroke-width="2" stroke-dasharray="6 4"/><text x="${w-14}" y="${py(th)-5}" text-anchor="end" font-size="10" fill="${COL.ok}">احتمال واقعی</text>`;
    if(hist.length>1)g+=`<polyline fill="none" stroke="${COL.hi}" stroke-width="2" points="${hist.map(([t,p])=>px(t).toFixed(1)+','+py(p).toFixed(1)).join(' ')}"/>`;
    g+=`<text x="${w/2}" y="${h-4}" text-anchor="middle" font-size="10" fill="${COL.mu}">تعداد دفعه‌ها (${FA(tot)})</text>`;
    $('.g8fig').innerHTML=`<svg viewBox="0 0 ${w} ${h}" class="g8svg" style="direction:ltr;max-width:380px" role="img" aria-label="نمودار فراوانی نسبی" font-family="Vazirmatn,Tahoma,sans-serif">${g}</svg>`;
    const fr=tot?hit/tot:0;
    $('.g8info').innerHTML=tot?`<p>تعداد آزمایش: <b>${FA(tot)}</b> | موفق: <b>${FA(hit)}</b> | فراوانی نسبی: ${LT(FA(hit)+'/'+FA(tot))} ≈ <b>${FA((Math.round(fr*1000)/1000).toString().replace('.','٫'))}</b></p><p>احتمال واقعی: ${FR(S.out.filter(f).length,S.out.length)} ≈ <b>${FA((Math.round(th*1000)/1000).toString().replace('.','٫'))}</b></p>${tot<30?'<div class="g8hint">با تعداد کم، نتیجه نوسان زیادی دارد؛ دکمهٔ ۱۰۰۰ بار را بزن.</div>':'<div class="tip">فراوانی نسبی دور احتمال واقعی نوسان می‌کند و هرچه بیشتر تکرار کنی، به آن نزدیک‌تر می‌شود.</div>'}`:'<div class="g8hint">دکمه‌ای بزن تا آزمایش شروع شود.</div>';
  }
  $('[data-k=sp]').onchange=fillEv;$('[data-k=ev]').onchange=reset;
  el.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{const k=+b.dataset.n;k?run(k):reset()});fillEv();
};

/* ═════════ ۱۳) درخت احتمال سه سکه ═════════ */
W.tree3=function(el){
  el.innerHTML=box('🧪 امتحان کن: درخت پرتاب سه سکه','هر مسیر از بالا تا پایین یک حالت است. پیشامد را انتخاب کن تا مسیرهای مطلوب رنگی شوند.',
   `<div class="g8ctl"><span>پیشامد</span><select data-k="ev" aria-label="پیشامد">${SP.coin3.ev.map((e,i)=>`<option value="${i}">${e[0]}</option>`).join('')}</select></div><div class="g8fig"></div><div class="g8info" aria-live="polite"></div>`);
  const $=s=>el.querySelector(s);
  function draw(){
    const f=SP.coin3.ev[+$('[data-k=ev]').value][1],leaves=SP.coin3.out,w=340,h=230;
    const X=i=>26+i*41.4;let g='';
    const node=(x,y,t,c)=>`<circle cx="${x}" cy="${y}" r="12" fill="${c||COL.bg}" stroke="#64748b" stroke-width="1.6"/><text x="${x}" y="${y+4.5}" text-anchor="middle" font-size="13" font-weight="700" fill="${c?COL.ink:COL.tx}">${t}</text>`;
    g+=`<text x="${w/2}" y="16" text-anchor="middle" font-size="11" fill="${COL.mu}">شروع</text>`;
    /* لایه‌ها: y=34 ریشه، 76 پرتاب اول، 122 دوم، 168 سوم */
    const pos=(d,i)=>[26+(i+.5)*(w-52)/(2**d)+0,[34,78,124,170][d]];
    const L1=[0,1],L2=[0,1,2,3],L3=[0,1,2,3,4,5,6,7];
    const sym=b=>b?'پ':'ر';
    L1.forEach(i=>{const [x,y]=pos(1,i),[px,py]=pos(0,0);g+=`<line x1="${px}" y1="${py+12}" x2="${x}" y2="${y-12}" stroke="#64748b"/>`});
    L2.forEach(i=>{const [x,y]=pos(2,i),[px,py]=pos(1,i>>1);g+=`<line x1="${px}" y1="${py+12}" x2="${x}" y2="${y-12}" stroke="#64748b"/>`});
    L3.forEach(i=>{const [x,y]=pos(3,i),[px,py]=pos(2,i>>1);g+=`<line x1="${px}" y1="${py+12}" x2="${x}" y2="${y-12}" stroke="#64748b"/>`});
    g+=node(...pos(0,0),'');
    L1.forEach(i=>g+=node(...pos(1,i),sym(i)));L2.forEach(i=>g+=node(...pos(2,i),sym(i&1)));
    let hit=0;
    L3.forEach(i=>{const o=[sym(i>>2&1),sym(i>>1&1),sym(i&1)],on=f(o);if(on)hit++;g+=node(...pos(3,i),sym(i&1),on?COL.hi:null);
      const [x,y]=pos(3,i);g+=`<text x="${x}" y="${y+26}" text-anchor="middle" font-size="10" font-weight="700" fill="${on?COL.hi:COL.mu}">${o.join('')}</text>`});
    $('.g8fig').innerHTML=`<svg viewBox="0 0 ${w} ${h}" class="g8svg" style="direction:ltr;max-width:420px" role="img" aria-label="درخت سه پرتاب سکه" font-family="Vazirmatn,Tahoma,sans-serif">${g}</svg>`;
    $('.g8info').innerHTML=`<p>همهٔ حالت‌ها: ${LT('۲×۲×۲ = ۸')} | مطلوب: <b>${FA(hit)}</b></p><div class="tip">احتمال = ${FR(hit,8)}</div><p class="g8hint">ر = رو، پ = پشت. هر مسیر یک حالت است و ${LT('۸')} مسیر داریم.</p>`;
  }
  $('[data-k=ev]').onchange=draw;draw();
};

/* ═════════ ۱۴) کیسهٔ مهره و متمم احتمال ═════════ */
W.bag=function(el){
  el.innerHTML=box('🧪 امتحان کن: کیسهٔ مهره','تعداد مهره‌های هر رنگ را عوض کن؛ احتمال کشیدن یک مهره و احتمال «نکشیدن» آن را ببین. بعد چند بار مهره بکش!',
   `<div class="g8ctls"><div class="g8ctl"><span><span class="key" style="background:#ef4444"></span>قرمز <b class="g8val vr"></b></span><input type="range" min="0" max="8" value="3" data-k="r" aria-label="تعداد قرمز"></div>
    <div class="g8ctl"><span><span class="key" style="background:#3b82f6"></span>آبی <b class="g8val vb"></b></span><input type="range" min="0" max="8" value="2" data-k="b" aria-label="تعداد آبی"></div>
    <div class="g8ctl"><span><span class="key" style="background:#e2e8f0"></span>سفید <b class="g8val vw"></b></span><input type="range" min="0" max="8" value="2" data-k="w" aria-label="تعداد سفید"></div>
    <div class="g8ctl"><span>رنگ هدف</span><select data-k="t" aria-label="رنگ هدف"><option value="r">قرمز</option><option value="b">آبی</option><option value="w">سفید</option></select></div></div>
    <div class="g8fig"></div><div class="g8info" aria-live="polite"></div><div class="g8row"><button class="g8mini" data-d="1">یک مهره بکش</button><button class="g8mini" data-d="20">۲۰ بار بکش</button></div><div class="g8hint dr"></div>`);
  const $=s=>el.querySelector(s);let tot=0,hit=0;const CC={r:'#ef4444',b:'#3b82f6',w:'#e2e8f0'};
  function draw(){
    const c={r:+$('[data-k=r]').value,b:+$('[data-k=b]').value,w:+$('[data-k=w]').value},t=$('[data-k=t]').value;
    $('.vr').textContent=FA(c.r);$('.vb').textContent=FA(c.b);$('.vw').textContent=FA(c.w);
    const n=c.r+c.b+c.w;let g=`<path d="M70,30 Q60,60 40,90 Q30,130 70,150 L250,150 Q290,130 280,90 Q260,60 250,30 Z" fill="#1b2c47" stroke="#64748b" stroke-width="2.5"/><path d="M62,30 Q160,48 258,30" fill="none" stroke="#64748b" stroke-width="3"/>`;
    const balls=[...Array(c.r).fill('r'),...Array(c.b).fill('b'),...Array(c.w).fill('w')];
    balls.forEach((k,i)=>{const col=i%6,row=Math.floor(i/6),x=88+col*30+(row%2?14:0),y=124-row*28;g+=`<circle cx="${x}" cy="${y}" r="12" fill="${CC[k]}" stroke="${k===t?COL.hi:'#0f1a30'}" stroke-width="${k===t?3:1.5}"/>`});
    /* مقیاس احتمال */
    const p=n?c[t]/n:0,sx=20,sw=280,sy=186;
    g+=`<line x1="${sx}" y1="${sy}" x2="${sx+sw}" y2="${sy}" stroke="#64748b" stroke-width="3"/>`;
    [0,.25,.5,.75,1].forEach(v=>{g+=`<line x1="${sx+v*sw}" y1="${sy-5}" x2="${sx+v*sw}" y2="${sy+5}" stroke="#64748b"/><text x="${sx+v*sw}" y="${sy+19}" text-anchor="middle" font-size="10" fill="${COL.mu}">${FA(v).replace('.','٫')}</text>`});
    if(n)g+=`<circle cx="${sx+p*sw}" cy="${sy}" r="8" fill="${CC[t]}" stroke="${COL.hi}" stroke-width="3"/>`;
    $('.g8fig').innerHTML=`<svg viewBox="0 0 320 214" class="g8svg" style="direction:ltr;max-width:380px" role="img" aria-label="کیسهٔ مهره و مقیاس احتمال" font-family="Vazirmatn,Tahoma,sans-serif">${g}</svg>`;
    const nm={r:'قرمز',b:'آبی',w:'سفید'}[t];
    $('.g8info').innerHTML=n?`<p>تعداد همهٔ مهره‌ها: <b>${FA(n)}</b> | ${nm}: <b>${FA(c[t])}</b></p><div class="tip">احتمال «${nm}» = ${FR(c[t],n)} | احتمال «${nm} نبودن» = ${LT('۱ − '+FA(c[t])+'/'+FA(n)+' = '+FA(n-c[t])+'/'+FA(n))}</div>${c[t]===0?'<p class="g8hint">مهرهٔ هدف در کیسه نیست؛ پیشامد ناممکن است ⇒ احتمال ۰.</p>':c[t]===n?'<p class="g8hint">همهٔ مهره‌ها هم‌رنگ‌اند؛ پیشامد حتمی است ⇒ احتمال ۱.</p>':''}`:'<div class="g8bad">کیسه خالی است؛ حداقل یک مهره بگذار.</div>';
    $('.dr').textContent=tot?`در ${FA(tot)} بار کشیدن، ${FA(hit)} بار «${nm}» آمد (${FA(Math.round(hit/tot*100))}٪).`:'';
  }
  el.querySelectorAll('input,select').forEach(x=>x.oninput=()=>{tot=0;hit=0;draw()});
  el.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const c={r:+$('[data-k=r]').value,b:+$('[data-k=b]').value,w:+$('[data-k=w]').value},n=c.r+c.b+c.w;if(!n)return;const t=$('[data-k=t]').value;
    for(let i=0;i<+b.dataset.d;i++){const x=rnd(n);const k=x<c.r?'r':x<c.r+c.b?'b':'w';tot++;if(k===t)hit++}draw()});
  draw();
};

/* ═════════ ۱۵) احتمال و مجموعه‌ها: «یا»، «و»، «نه» ═════════ */
W.pset=function(el){
  el.innerHTML=box('🧪 امتحان کن: احتمال با اجتماع، اشتراک و متمم','یک عدد از دامنه به‌تصادف انتخاب می‌شود. A = «مضرب a» و B = «مضرب b». ببین چطور مسئله به شمردن اعضای مجموعه‌ها تبدیل می‌شود.',
   `<div class="g8ctls"><div class="g8ctl"><span>دامنه</span><select data-k="d" aria-label="دامنه"><option value="1,20">۱ تا ۲۰</option><option value="1,40" selected>۱ تا ۴۰</option><option value="1,100">۱ تا ۱۰۰</option><option value="10,99">اعداد دورقمی (۱۰ تا ۹۹)</option></select></div>
    <div class="g8ctl"><span>A = مضرب</span>${numIn('a',4,60)}<span>B = مضرب</span>${numIn('b',6,60)}</div>
    <div class="g8ctl"><span>پیشامد</span><select data-k="o" dir="ltr" aria-label="پیشامد"><option value="u">A ∪ B (مضرب a یا مضرب b)</option><option value="i">A ∩ B (هر دو)</option><option value="a">A − B (فقط A)</option><option value="b">B − A (فقط B)</option><option value="n">(A ∪ B)' (هیچ‌کدام)</option><option value="x">فقط یکی از A یا B</option></select></div></div>
    <div class="g8fig"></div><div class="g8info" aria-live="polite"></div>`);
  const $=s=>el.querySelector(s);
  function draw(){
    const [lo,hi]=$('[data-k=d]').value.split(',').map(Number),a=readInt($('[data-k=a]'),1,99),b=readInt($('[data-k=b]'),1,99),o=$('[data-k=o]').value;
    if(a===null||b===null){$('.g8info').innerHTML='<div class="g8bad">a و b را عددهای طبیعی ۱ تا ۹۹ بنویس.</div>';$('.g8fig').innerHTML='';return}
    const U=[];for(let x=lo;x<=hi;x++)U.push(x);
    const inA=x=>x%a===0,inB=x=>x%b===0;
    const F={u:(p,q)=>p||q,i:(p,q)=>p&&q,a:(p,q)=>p&&!q,b:(p,q)=>q&&!p,n:(p,q)=>!p&&!q,x:(p,q)=>p!==q}[o];
    const A=U.filter(inA),B=U.filter(inB),I=U.filter(x=>inA(x)&&inB(x)),R=U.filter(x=>F(inA(x),inB(x)));
    const cnt={'10':A.length-I.length,'11':I.length,'01':B.length-I.length,'00':U.length-(A.length+B.length-I.length)};
    $('.g8fig').innerHTML=venn(2,{fill:k=>F(bit(k,0),bit(k,1))?COL.hi:null,counts:cnt,uLabel:true,aria:'نمودار ون شمارش'});
    const L=x=>x.length>12?LT(x.slice(0,10).map(FA).join(', ')+', …, '+FA(x[x.length-1])):x.length?LT(x.map(FA).join(', ')):'∅';
    $('.g8info').innerHTML=`<p>کل حالت‌ها: ${LT(`n(U) = ${FA(U.length)}`)}</p><p>A: ${L(A)} ⇒ ${LT('n(A) = '+FA(A.length))}</p><p>B: ${L(B)} ⇒ ${LT('n(B) = '+FA(B.length))}</p><p>A ∩ B (مضرب ${FA(a*b/gcd(a,b))}): ${L(I)} ⇒ ${LT('n(A ∩ B) = '+FA(I.length))}</p>${o==='u'?`<p class="g8hint">${LT(`n(A ∪ B) = ${FA(A.length)} + ${FA(B.length)} − ${FA(I.length)} = ${FA(A.length+B.length-I.length)}`)}</p>`:''}<div class="tip">حالت‌های مطلوب: ${L(R)} ⇒ ${FA(R.length)} حالت<br>احتمال = ${LT(FA(R.length)+'/'+FA(U.length))} = ${FR(R.length,U.length)} ≈ <b>${FA((Math.round(R.length/U.length*1000)/10).toString().replace('.','٫'))}٪</b></div>`;
  }
  el.querySelectorAll('input,select').forEach(x=>{x.oninput=draw;x.onchange=draw});draw();
};

/* ═════════ ۱۶) مقیاس احتمال ═════════ */
W.pscale=function(el){
  const EVS=[['آمدن عدد ۷ در پرتاب یک تاس',0,'غیرممکن'],['مجموع دو تاس ۲ باشد',1/36,'خیلی بعید'],['آمدن ۶ در پرتاب یک تاس',1/6,'بعید'],['مجموع دو تاس ۷ باشد',1/6,'بعید'],['رو آمدن سکه',1/2,'شانسی (۵۰–۵۰)'],['آمدن عدد زوج در پرتاب تاس',1/2,'شانسی (۵۰–۵۰)'],['آمدن عدد کوچک‌تر از ۵ در تاس',2/3,'محتمل'],['دو تاس: متفاوت بودن عددها',5/6,'خیلی محتمل'],['آمدن عدد کمتر از ۷ در تاس',1,'حتمی'],['فردا بعد از امروز بیاید (روز)',1,'حتمی']].slice(0,9);
  el.innerHTML=box('🧪 امتحان کن: احتمال روی محور ۰ تا ۱','یک پیشامد انتخاب کن تا جایش را روی مقیاس احتمال ببینی.',
   `<div class="g8ctl"><span>پیشامد</span><select data-k="e" aria-label="پیشامد">${EVS.map((e,i)=>`<option value="${i}">${e[0]}</option>`).join('')}</select></div><div class="g8fig"></div><div class="g8info" aria-live="polite"></div>`);
  const $=s=>el.querySelector(s);
  function draw(){
    const e=EVS[+$('[data-k=e]').value],sx=30,sw=280,sy=70;let g='';
    const zones=[[0,0,'غیرممکن','#ef4444'],[0,.5,'کم‌شانس','#f59e0b'],[.5,1,'پرشانس','#34d399'],[1,1,'حتمی','#10b981']];
    g+=`<rect x="${sx}" y="${sy-8}" width="${sw/2}" height="16" fill="#f59e0b" fill-opacity=".25"/><rect x="${sx+sw/2}" y="${sy-8}" width="${sw/2}" height="16" fill="#34d399" fill-opacity=".25"/><line x1="${sx}" y1="${sy}" x2="${sx+sw}" y2="${sy}" stroke="#94a3b8" stroke-width="3"/>`;
    [[0,'۰'],[.25,'۱/۴'],[.5,'۱/۲'],[.75,'۳/۴'],[1,'۱']].forEach(([v,t])=>{g+=`<line x1="${sx+v*sw}" y1="${sy-10}" x2="${sx+v*sw}" y2="${sy+10}" stroke="#94a3b8" stroke-width="2"/><text x="${sx+v*sw}" y="${sy+28}" text-anchor="middle" font-size="12" fill="${COL.mu}">${t}</text>`});
    g+=`<text x="${sx}" y="${sy-22}" text-anchor="middle" font-size="11" fill="#fca5a5">غیرممکن</text><text x="${sx+sw}" y="${sy-22}" text-anchor="middle" font-size="11" fill="#6ee7b7">حتمی</text>`;
    const x=sx+e[1]*sw;g+=`<path d="M${x},${sy-4} l-9,-22 h18 Z" fill="${COL.hi}"/><circle cx="${x}" cy="${sy}" r="6" fill="${COL.hi}" stroke="#111827" stroke-width="2"/>`;
    $('.g8fig').innerHTML=`<svg viewBox="0 0 340 112" class="g8svg" style="direction:ltr;max-width:400px" role="img" aria-label="مقیاس احتمال" font-family="Vazirmatn,Tahoma,sans-serif">${g}</svg>`;
    const fr=e[1]===0?'۰':e[1]===1?'۱':(()=>{const d=[36,6,2,3,3,6].find(d=>Math.abs(Math.round(e[1]*d)/d-e[1])<1e-9);return FA(Math.round(e[1]*d)+'/'+d)})();
    $('.g8info').innerHTML=`<div class="tip">احتمال این پیشامد: ${LT(fr)} ≈ <b>${FA((Math.round(e[1]*1000)/1000).toString().replace('.','٫'))}</b> — ${e[2]}<br>یادآوری: احتمال هیچ پیشامدی کمتر از ۰ یا بیشتر از ۱ نمی‌شود.</div>`;
  }
  $('[data-k=e]').onchange=draw;draw();
};

/* ═════════ ۱۷) نمادها: آزمون سریع ═════════ */
W.symquiz=function(el){
  const S=[['∈','عضو است'],['∉','عضو نیست'],['⊆','زیرمجموعه است'],['⊄','زیرمجموعه نیست'],['∪','اجتماع («یا»)'],['∩','اشتراک («و»)'],['A − B','تفاضل (A ولی نه B)'],["A'",'متمم A (هر چه در U هست و در A نیست)'],['∅','مجموعهٔ تهی'],['n(A)','تعداد اعضای A'],['U','مجموعهٔ مرجع'],['N','مجموعهٔ اعداد طبیعی'],['W','مجموعهٔ اعداد حسابی'],['Z','مجموعهٔ اعداد صحیح'],['A = B','دو مجموعهٔ مساوی']];
  el.innerHTML=box('🎮 بازی: معنی نماد چیست؟','برای هر نماد، معنی درست را انتخاب کن.','<div class="g8q sq" dir="ltr" style="text-align:center;font-size:2rem"></div><div class="so"></div><div class="g8info"></div><div class="g8score"></div>');
  const $=s=>el.querySelector(s);let q,ok=0,tot=0;
  function next(){q=S[rnd(S.length)];const o=shuf([q,...shuf(S.filter(x=>x!==q)).slice(0,3)]);$('.sq').textContent=q[0];$('.g8info').innerHTML='';
    $('.so').innerHTML=o.map(x=>`<button class="opt" data-s="${S.indexOf(x)}">${x[1]}</button>`).join('');
    el.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const r=S[+b.dataset.s]===q;tot++;if(r)ok++;el.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(S[+x.dataset.s]===q)x.classList.add('right')});if(!r)b.classList.add('wrong');
      $('.g8score').textContent=`امتیاز: ${FA(ok)} از ${FA(tot)}`;$('.g8info').innerHTML=`<button class="g8mini" data-n="1">بعدی ⬅</button>`;$('[data-n]').onclick=next;$('[data-n]').focus()})}
  next();
};

window.G9C1={W,mount(root){root.querySelectorAll('[data-g9]').forEach(el=>{const f=W[el.dataset.g9];if(f)try{f(el)}catch(e){console.error('g9c1',el.dataset.g9,e)}})}};
})();
