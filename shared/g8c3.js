/* ============================================================
   ریاضی هشتم — فصل ۳ (چندضلعی‌ها): شکل‌ها و ابزارهای تعاملی
   همهٔ شکل‌ها با محاسبهٔ دقیق هندسی رسم می‌شوند (نه دستی)،
   پس زاویه‌ها، موازی‌ها و کمان‌ها همیشه با عددهای نمایش‌داده‌شده می‌خوانند.
   engine.js بعد از نمایش هر درس، G8C3.mount را صدا می‌زند؛ هر
   <div data-g8="نام"> با ابزار همنام جایگزین می‌شود.
   ============================================================ */
(function(){
'use strict';
const FA=s=>String(s).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const NORM=s=>String(s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,،]/g,'.').trim();
const RD=Math.PI/180,r1=x=>Math.round(x*10)/10,f2=x=>Math.round(x*100)/100;
const N=x=>FA(r1(x)).replace('.','٫');            // عدد فارسی
const D=x=>'<bdi dir="ltr">'+N(x)+'°</bdi>';       // درجه
const COL={ln:'#818cf8',ok:'#34d399',am:'#fbbf24',no:'#f87171',mu:'#94a3b8',pk:'#f472b6',bg:'#0f1a30',tx:'#e2e8f0'};
const TXT='style="unicode-bidi:plaintext"';

/* ---------- ابزارهای رسم ---------- */
const P=a=>a.map(p=>f2(p[0])+','+f2(p[1])).join(' ');
const svg=(w,h,inner,cls)=>`<svg viewBox="0 0 ${w} ${h}" class="g8svg ${cls||''}" xmlns="http://www.w3.org/2000/svg" role="img">${inner}</svg>`;
const pgn=(pts,st)=>`<polygon points="${P(pts)}" ${st||''}/>`;
const ln=(a,b,st)=>`<line x1="${f2(a[0])}" y1="${f2(a[1])}" x2="${f2(b[0])}" y2="${f2(b[1])}" ${st||''}/>`;
const tx=(p,t,st)=>`<text x="${f2(p[0])}" y="${f2(p[1])}" text-anchor="middle" dominant-baseline="central" ${TXT} ${st||''}>${t}</text>`;
const dot=(p,r,c)=>`<circle cx="${f2(p[0])}" cy="${f2(p[1])}" r="${r}" fill="${c}"/>`;
const ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],mul=(a,k)=>[a[0]*k,a[1]*k];
const len=a=>Math.hypot(a[0],a[1]);
const unit=a=>mul(a,1/len(a));
const polar=(c,r,deg)=>[c[0]+r*Math.cos(deg*RD),c[1]+r*Math.sin(deg*RD)];
const regular=(n,cx,cy,R,rot)=>Array.from({length:n},(_,i)=>polar([cx,cy],R,rot+i*360/n));
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];

/* کمان زاویه بین دو شعاع (v→a) و (v→b) — همیشه زاویهٔ کوچک‌تر از ۱۸۰°؛ اگر ۹۰° باشد علامت قائمه می‌کشد.
   خروجی: {svg, lp(نقطهٔ برچسب), deg(اندازه)} */
function arcGeo(v,a,b,r,lr){
  const t1=ang(v,a);let d=ang(v,b)-t1;
  while(d>Math.PI)d-=2*Math.PI;while(d<=-Math.PI)d+=2*Math.PI;
  const p1=[v[0]+r*Math.cos(t1),v[1]+r*Math.sin(t1)],p2=[v[0]+r*Math.cos(t1+d),v[1]+r*Math.sin(t1+d)];
  const m=t1+d/2;
  return {t1,d,p1,p2,sweep:d>0?1:0,deg:Math.abs(d)/RD,lp:[v[0]+lr*Math.cos(m),v[1]+lr*Math.sin(m)],m};
}
function arc(v,a,b,r,col,label,lr,o){
  o=o||{};const g=arcGeo(v,a,b,r,lr||r+14);let s='';
  const right=Math.abs(g.deg-90)<0.6;
  if(right){
    const s1=[v[0]+r*0.75*Math.cos(g.t1),v[1]+r*0.75*Math.sin(g.t1)],s2=[v[0]+r*0.75*Math.cos(g.t1+g.d),v[1]+r*0.75*Math.sin(g.t1+g.d)];
    const c=add(add(s1,s2),mul(v,-1));
    if(o.fill)s+=`<polygon points="${P([v,s1,c,s2])}" fill="${col}" fill-opacity=".28"/>`;
    s+=`<polyline points="${P([s1,c,s2])}" fill="none" stroke="${col}" stroke-width="2.2"/>`;
  }else{
    if(o.fill)s+=`<path d="M${f2(v[0])},${f2(v[1])} L${f2(g.p1[0])},${f2(g.p1[1])} A${r},${r} 0 0 ${g.sweep} ${f2(g.p2[0])},${f2(g.p2[1])} Z" fill="${col}" fill-opacity=".28"/>`;
    s+=`<path d="M${f2(g.p1[0])},${f2(g.p1[1])} A${r},${r} 0 0 ${g.sweep} ${f2(g.p2[0])},${f2(g.p2[1])}" fill="none" stroke="${col}" stroke-width="${o.sw||2.4}" stroke-opacity="${o.op||1}"/>`;
  }
  if(label!=null&&label!=='')s+=tx(g.lp,label,`fill="${col}" font-size="${o.fs||12}" font-weight="700"`);
  return s;
}
const tick=(a,b,n,col)=>{ // n خط‌کوچک عمود روی وسط پاره‌خط
  const m=mul(add(a,b),.5),u=unit(sub(b,a)),w=[-u[1],u[0]];let s='';
  for(let i=0;i<n;i++){const o=mul(u,(i-(n-1)/2)*4);const c=add(m,o);s+=ln(add(c,mul(w,5)),sub(c,mul(w,5)),`stroke="${col}" stroke-width="2"`)}
  return s;
};

/* چندضلعی منتظم/نامنظم محدب + محاسبهٔ زاویه‌ها از روی مختصات واقعی */
function rnd(seed){let s=seed>>>0||1;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)}
function polyAngles(pts){
  const n=pts.length,ext=[];
  for(let i=0;i<n;i++){
    const e0=sub(pts[i],pts[(i+n-1)%n]),e1=sub(pts[(i+1)%n],pts[i]);
    ext.push(Math.atan2(cross(e0,e1),e0[0]*e1[0]+e0[1]*e1[1])/RD);
  }
  return {ext,int:ext.map(x=>180-x)};
}

function intAngles(arr,total){
  const fl=arr.map(Math.floor);let need=Math.round(total)-fl.reduce((a,b)=>a+b,0);
  const idx=arr.map((v,i)=>[v-Math.floor(v),i]).sort((a,b)=>b[0]-a[0]);
  for(let k=0;k<need;k++)fl[idx[k%idx.length][1]]++;
  return fl;
}
function makePoly(n,irr,seed,cx,cy,R){
  if(!irr)return regular(n,cx,cy,R,-90);
  const rg=rnd(seed*7919+n*131);
  for(let att=0;att<60;att++){
    const j=Math.max(.05,.30-att*.005),pts=[];
    for(let i=0;i<n;i++){
      const a=-90+i*360/n+(rg()-.5)*2*j*360/n,r=R*(0.80+rg()*.26);
      pts.push(polar([cx,cy],r,a));
    }
    if(polyAngles(pts).ext.every(x=>x>6))return pts;
  }
  return regular(n,cx,cy,R,-90);
}
const chip=(txt,on,attr)=>`<button class="g8chip${on?' on':''}" ${attr}>${txt}</button>`;
const ctl=(label,html)=>`<label class="g8ctl"><span>${label}</span>${html}</label>`;
const sld=(k,min,max,val,step)=>`<input type="range" data-k="${k}" min="${min}" max="${max}" step="${step||1}" value="${val}">`;
const out=(k)=>`<b class="g8val" data-v="${k}"></b>`;
const W={};

/* ============ مبحث ۱: «کدام چندضلعی است؟» ============ */
W.polycheck=function(el){
  const S='fill="none" stroke="#818cf8" stroke-width="2.4" stroke-linejoin="round"';
  const F=[
   {n:'شکل ۱',ok:true,why:'خط شکستهٔ بسته با ۳ ضلع است و ضلع‌ها فقط در رأس‌ها به هم می‌رسند (مثلث).',g:pgn([[50,8],[90,66],[10,66]],S)},
   {n:'شکل ۲',ok:false,why:'بسته نیست: ابتدا و انتهای خط به هم وصل نشده‌اند.',g:`<polyline points="${P([[10,62],[30,16],[56,52],[90,18]])}" ${S}/>`},
   {n:'شکل ۳',ok:true,why:'بسته است و ضلع‌ها فقط در رأس‌ها به هم می‌رسند. فرورفتگی دارد (چندضلعی مقعر)، ولی باز هم چندضلعی است.',g:pgn([[10,62],[30,14],[50,42],[70,14],[90,62],[50,50]],S)},
   {n:'شکل ۴',ok:false,why:'دو ضلع هم‌دیگر را در وسط قطع کرده‌اند، نه در رأس. در چندضلعی ضلع‌ها فقط در رأس‌ها به هم می‌رسند.',g:pgn([[14,14],[86,62],[86,14],[14,62]],S)},
   {n:'شکل ۵',ok:true,why:'خط شکستهٔ بسته با ۵ ضلع است (پنج‌ضلعی نامنظم).',g:pgn([[18,20],[60,8],[90,38],[68,68],[14,58]],S)},
   {n:'شکل ۶',ok:false,why:'یک ضلعش منحنی (کمان) است. ضلع‌های چندضلعی باید پاره‌خط راست باشند.',g:`<path d="M14,66 L14,16 L56,16 A32,32 0 0 1 88,48 L88,66 Z" ${S}/>`}
  ];
  const ans=Array(F.length).fill(null);
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 امتحان کن: کدام شکل‌ها چندضلعی‌اند؟</div>
   <p class="g8s">برای هر شکل یکی از دو دکمه را بزن. بعد از انتخاب، دلیل را می‌بینی.</p>
   <div class="g8cards"></div><p class="g8score" aria-live="polite"></p></div>`;
  const box=el.querySelector('.g8cards'),sc=el.querySelector('.g8score');
  function draw(){
    box.innerHTML=F.map((f,i)=>{
      const a=ans[i],ok=a===null?'':(a===f.ok?' good':' bad');
      return `<div class="g8card${ok}"><div class="g8cn">${f.n}</div>${svg(100,76,f.g)}
      <div class="g8btns">${a===null?`<button class="g8mini" data-i="${i}" data-a="1">چندضلعی است</button><button class="g8mini" data-i="${i}" data-a="0">نیست</button>`
       :`<div class="g8why">${a===f.ok?'✓ درست!':'✗ نه!'} ${f.why}</div>`}</div></div>`}).join('');
    const done=ans.filter(x=>x!==null).length,right=ans.filter((x,i)=>x===F[i].ok).length;
    sc.textContent=done?`${FA(right)} پاسخ درست از ${FA(done)} پاسخ`+(done===F.length?(right===F.length?' — عالی! 🌟':' — دلیل شکل‌های غلط را دوباره بخوان.'):''):'';
    box.querySelectorAll('button[data-i]').forEach(b=>b.onclick=()=>{ans[+b.dataset.i]=b.dataset.a==='1';draw()});
  }
  draw();
};

/* ============ مبحث ۱: تقارن ============ */
const regLines=(n,rot)=>Array.from({length:n},(_,k)=>rot+k*180/n);
W.sym=function(el){
  const cx=110,cy=86;
  const SH=[
   {n:'مثلث متساوی‌الاضلاع',pts:regular(3,cx,cy,64,-90),c:[cx,cy],lines:regLines(3,-90),center:false,reg:true},
   {n:'مربع',pts:[[70,46],[150,46],[150,126],[70,126]],c:[cx,cy],lines:[0,90,45,135],center:true,reg:true},
   {n:'مستطیل',pts:[[40,48],[180,48],[180,124],[40,124]],c:[cx,cy],lines:[0,90],center:true,reg:false},
   {n:'لوزی',pts:[[cx,16],[176,cy],[cx,156],[44,cy]],c:[cx,cy],lines:[0,90],center:true,reg:false},
   {n:'متوازی‌الاضلاع',pts:[[40,124],[140,124],[180,48],[80,48]],c:[110,86],lines:[],center:true,reg:false},
   {n:'ذوزنقهٔ متساوی‌الساقین',pts:[[36,124],[184,124],[148,48],[72,48]],c:[110,86],lines:[90],center:false,reg:false},
   {n:'پنج‌ضلعی منتظم',pts:regular(5,cx,cy+4,66,-90),c:[cx,cy+4],lines:regLines(5,-90),center:false,reg:true},
   {n:'شش‌ضلعی منتظم',pts:regular(6,cx,cy,66,-90),c:[cx,cy],lines:regLines(6,-90),center:true,reg:true},
   {n:'مثلث قائم‌الزاویه',pts:[[56,128],[168,128],[56,44]],c:[93,100],lines:[],center:false,reg:false}
  ];
  let cur=1,showL=true,rot=null,anim=0,raf=0;
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 امتحان کن: تقارن را ببین</div>
   <p class="g8s">یک شکل انتخاب کن. <b style="color:#f87171">خط‌چین قرمز</b> = خط تقارن (اگر شکل را روی آن تا کنی، دو نیمه دقیقاً روی هم می‌افتند). دکمهٔ «دوران ۱۸۰°» شکل را نیم‌دور می‌چرخاند تا ببینی مرکز تقارن دارد یا نه.</p>
   <div class="g8chips">${SH.map((s,i)=>chip(s.n,i===cur,`data-i="${i}"`)).join('')}</div>
   <div class="g8fig"></div>
   <div class="g8row"><button class="g8mini" data-act="lines"></button><button class="g8mini" data-act="rot">🔄 دوران ۱۸۰° حول مرکز</button></div>
   <div class="g8info" aria-live="polite"></div></div>`;
  const fig=el.querySelector('.g8fig'),info=el.querySelector('.g8info');
  function draw(){
    cancelAnimationFrame(raf);
    const s=SH[cur];let g='';
    g+=pgn(s.pts,`fill="#6366f1" fill-opacity=".14" stroke="${COL.ln}" stroke-width="2.6" stroke-linejoin="round"`);
    if(showL)s.lines.forEach(a=>{const u=polar([0,0],1,a);g+=ln(sub(s.c,mul(u,80)),add(s.c,mul(u,80)),`stroke="${COL.no}" stroke-width="1.8" stroke-dasharray="6 4"`)});
    if(rot!==null){g+=`<g transform="rotate(${f2(rot)} ${s.c[0]} ${s.c[1]})">${pgn(s.pts,`fill="${COL.pk}" fill-opacity=".30" stroke="${COL.pk}" stroke-width="2" stroke-dasharray="3 3" stroke-linejoin="round"`)}</g>`}
    g+=dot(s.c,4.5,COL.am);g+=tx([s.c[0]+16,s.c[1]-12],'مرکز',`fill="${COL.am}" font-size="11" stroke="#0f1a30" stroke-width="4" paint-order="stroke"`);
    fig.innerHTML=svg(220,172,g,'g8sym');
    el.querySelector('[data-act=lines]').textContent=showL?'🙈 پنهان‌کردن خط‌های تقارن':'👁 نمایش خط‌های تقارن';
    let m=`<b>${s.n}</b><br>خط تقارن: <b>${s.lines.length?FA(s.lines.length):'ندارد'}</b> · مرکز تقارن: <b>${s.center?'دارد':'ندارد'}</b> · منتظم: <b>${s.reg?'هست':'نیست'}</b>`;
    if(rot===180)m+=`<div class="${s.center?'g8good':'g8bad'}">${s.center?'✓ بعد از نیم‌دور، شکل دقیقاً روی خودش افتاد؛ پس مرکز تقارن دارد.':'✗ بعد از نیم‌دور، شکل (صورتی) روی شکل اصلی نیفتاد؛ پس مرکز تقارن ندارد.'}</div>`;
    else if(rot===null)m+=`<div class="g8hint">${s.center?'نکته: این شکل مرکز تقارن دارد؛ پس نیم‌دور آن را روی خودش می‌اندازد.':'نکته: این شکل مرکز تقارن ندارد؛ نیم‌دور را امتحان کن.'}</div>`;
    info.innerHTML=m;
  }
  el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{cur=+b.dataset.i;rot=null;el.querySelectorAll('.g8chip').forEach(c=>c.classList.toggle('on',+c.dataset.i===cur));draw()});
  el.querySelector('[data-act=lines]').onclick=()=>{showL=!showL;draw()};
  el.querySelector('[data-act=rot]').onclick=()=>{
    if(rot!==null){rot=null;draw();return}
    const t0=performance.now();rot=0;
    const step=t=>{rot=Math.min(180,(t-t0)/1100*180);draw();if(rot<180)raf=requestAnimationFrame(step)};
    raf=requestAnimationFrame(step);
  };
  draw();
};

/* ============ مبحث ۲: خطوط موازی و مورب ============ */
const ANAMES=['متقابل به رأس','متوافق (نظیر)','متبادل داخلی','هم‌سایه داخلی','متبادل خارجی','هم‌سایه خارجی','مجاور (روی یک خط راست)'];
function rel(i,j){
  if(i===j)return null;
  const ix=k=>k>>2,ps=k=>k&3,above=k=>ps(k)<2,left=k=>ps(k)%2===0;
  if(ix(i)===ix(j))return ps(i)+ps(j)===3?{n:ANAMES[0],t:'eq'}:{n:ANAMES[6],t:'sup'};
  if(ps(i)===ps(j))return {n:ANAMES[1],t:'eq'};
  const inner=k=>(ix(k)===0&&!above(k))||(ix(k)===1&&above(k));
  if(inner(i)&&inner(j))return left(i)!==left(j)?{n:ANAMES[2],t:'eq'}:{n:ANAMES[3],t:'sup'};
  if(!inner(i)&&!inner(j))return left(i)!==left(j)?{n:ANAMES[4],t:'eq'}:{n:ANAMES[5],t:'sup'};
  return {n:null,t:null};
}
function parGeo(th,dl){
  const d=[Math.cos(th*RD),Math.sin(th*RD)],phi=dl*RD,u2=[Math.cos(phi),Math.sin(phi)];
  const T0=[180,128],t1=(76-T0[1])/d[1],P1=add(T0,mul(d,t1));
  const Q=[180,184],t2=(Q[1]-T0[1])*u2[0]/(u2[0]*d[1]-d[0]*u2[1]);   // d·t − u2·s = Q−T0
  const P2=add(T0,mul(d,t2));
  const L=[{v:P1,u:[1,0],Q:[0,76]},{v:P2,u:u2,Q}];
  const ang8=[];
  L.forEach(l=>{
    const R=50,up=add(l.v,mul(d,-R)),dn=add(l.v,mul(d,R)),rt=add(l.v,mul(l.u,R)),lf=add(l.v,mul(l.u,-R));
    [[up,lf],[up,rt],[dn,lf],[dn,rt]].forEach(([a,b])=>{
      const g=arcGeo(l.v,a,b,20,36);ang8.push({v:l.v,a,b,deg:g.deg,lp:g.lp});
    });
  });
  return {d,P1,P2,u2,ang8};
}
/* mark[k] = {col, txt, badge} برای هر زاویه */
function parSvg(th,dl,mark){
  const G=parGeo(th,dl);let s='';
  s+=ln([8,76],[352,76],`stroke="${COL.ln}" stroke-width="3"`)+ln(sub([180,184],mul(G.u2,175)),add([180,184],mul(G.u2,175)),`stroke="${COL.ln}" stroke-width="3"`);
  s+=ln(sub(G.P1,mul(G.d,48)),add(G.P2,mul(G.d,48)),`stroke="${COL.am}" stroke-width="3"`);
  s+=tx([330,62],'خط ۱',`fill="${COL.mu}" font-size="12"`)+tx([330,Math.min(222,184+Math.sin(dl*RD)*150-14)],'خط ۲',`fill="${COL.mu}" font-size="12"`);
  const tp=sub(G.P1,mul(G.d,48));s+=tx([tp[0]+(G.d[0]>0?-22:22),tp[1]+4],'مورب',`fill="${COL.am}" font-size="12"`);
  [G.P1,G.P2].forEach(p=>s+=dot(p,3,COL.am));
  G.ang8.forEach((a,k)=>{
    const m=mark[k];if(!m)return;
    s+=arc(a.v,a.a,a.b,20,m.col,'',0,{fill:m.fill,sw:m.thin?1.4:2.6,op:m.thin?.55:1});
    if(m.badge)s+=`<g class="g8bd" data-k="${k}" tabindex="0" role="button" aria-label="زاویهٔ ${FA(k+1)}"><circle cx="${f2(a.lp[0])}" cy="${f2(a.lp[1])}" r="11.5" fill="${m.bfill||COL.bg}" stroke="${m.col}" stroke-width="2"/>${tx(a.lp,FA(k+1),`fill="${m.tcol||m.col}" font-size="13" font-weight="800"`)}</g>`;
    else if(m.txt)s+=tx(a.lp,m.txt,`fill="${m.col}" font-size="14" font-weight="800"`);
  });
  return {svg:svg(360,236,s,'g8par'),G};
}
W.par=function(el){
  let th=60,dl=0,sel=[],quiz=null,qans=null;
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 امتحان کن: خط موازی و مورب</div>
   <p class="g8s">هشت زاویه را با شمارهٔ ۱ تا ۸ مشخص کرده‌ایم. <b>روی یک عدد بزن</b>؛ زاویه‌های <span style="color:#34d399">برابر با آن سبز</span> و زاویه‌های <span style="color:#f87171">مکمل آن (مجموع ۱۸۰°) قرمز</span> می‌شوند. بعد عدد دومی را بزن تا نام رابطه را بگوید.</p>
   <div class="g8fig"></div>
   <div class="g8ctls">${ctl('شیب مورب: <b class="g8val" data-v="th"></b>',sld('th',40,140,60,5))}
   ${ctl('بچرخاندن خط ۲: <b class="g8val" data-v="dl"></b>',sld('dl',-15,15,0,1))}</div>
   <div class="g8row"><button class="g8mini" data-act="q">🎯 از من بپرس</button><button class="g8mini" data-act="r">↺ از اول</button></div>
   <div class="g8info" aria-live="polite"></div></div>`;
  const fig=el.querySelector('.g8fig'),info=el.querySelector('.g8info');
  const sz=(G,k)=>G.ang8[k].deg;
  function draw(){
    const G0=parGeo(th,dl);const mark=Array(8).fill(null);
    const first=sel.length?sel[0]:null;
    for(let k=0;k<8;k++){
      let col=COL.mu,bfill=COL.bg,tcol=COL.tx;
      if(first!==null&&sel.length===1){
        if(k===first){col=COL.am;bfill=COL.am;tcol='#0b1224'}
        else if(Math.abs(sz(G0,k)-sz(G0,first))<.6)col=COL.ok;
        else if(Math.abs(sz(G0,k)+sz(G0,first)-180)<.6)col=COL.no;
      }
      if(sel.length===2&&sel.includes(k)){const c=sel[0]===k?COL.am:COL.pk;col=c;bfill=c;tcol='#0b1224'}
      mark[k]={col,bfill,tcol,badge:true,fill:sel.includes(k),thin:col===COL.mu};
    }
    const r=parSvg(th,dl,mark);fig.innerHTML=r.svg;
    fig.querySelectorAll('.g8bd').forEach(g=>{const f=()=>pick(+g.dataset.k);g.onclick=f;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}}});
    el.querySelector('[data-v=th]').innerHTML=D(th);el.querySelector('[data-v=dl]').innerHTML=dl?D(Math.abs(dl))+(dl>0?' ↘':' ↗'):'۰° (موازی)';
    let m='';
    if(dl)m+=`<div class="g8bad">⚠ خط ۲ دیگر موازی خط ۱ نیست! ببین زاویه‌های متوافق و متبادل دیگر برابر نیستند.</div>`;
    if(quiz){
      const [i,j]=quiz;
      m+=`<div class="g8q">زاویه‌های <b style="color:#fbbf24">${FA(i+1)}</b> و <b style="color:#f472b6">${FA(j+1)}</b> (دو زاویهٔ رنگی) چه رابطه‌ای دارند؟</div><div class="g8chips">`+
        ANAMES.map(n=>chip(n,false,`data-qa="${n}" ${qans?'disabled':''}`)).join('')+'</div>';
      if(qans){const R=rel(i,j);m+=`<div class="${qans===R.n?'g8good':'g8bad'}">${qans===R.n?'✓ درست!':'✗ نه! درست: '+R.n} — ${R.t==='eq'?'این دو زاویه برابرند':'مجموع این دو زاویه '+D(180)+' است'} (${D(sz(G0,i))} و ${D(sz(G0,j))}).</div><button class="g8mini" data-act="q">سؤال بعدی</button>`}
    }else if(sel.length===1){
      const k=sel[0];m+=`زاویهٔ <b>${FA(k+1)}</b> = ${D(sz(G0,k))}. <span class="g8hint">حالا یک زاویهٔ دیگر را انتخاب کن.</span>`;
    }else if(sel.length===2){
      const [i,j]=sel,R=rel(i,j),a=sz(G0,i),b=sz(G0,j);
      m+=`زاویهٔ <b>${FA(i+1)}</b> = ${D(a)} و زاویهٔ <b>${FA(j+1)}</b> = ${D(b)}<br>`;
      if(R.n){
        const holds=R.t==='eq'?Math.abs(a-b)<.6:Math.abs(a+b-180)<.6;
        m+=`رابطه: <b style="color:#fbbf24">${R.n}</b> → ${R.t==='eq'?'باید برابر باشند':'مجموعشان باید '+D(180)+' باشد'}. `+
         (holds?`<span class="g8good">✓ همین‌طور است.</span>`:`<span class="g8bad">✗ این‌جا برقرار نیست، چون خط‌ها موازی نیستند.</span>`);
      }else m+=`این دو زاویه نام خاصی ندارند، ولی ${Math.abs(a-b)<.6?'برابرند':'مجموعشان '+D(a+b)+' است'}.`;
    }else m+='<span class="g8hint">مورب را بچرخان یا روی یک شماره بزن.</span>';
    info.innerHTML=m;
    info.querySelectorAll('[data-qa]').forEach(b=>b.onclick=()=>{qans=b.dataset.qa;draw()});
    const nq=info.querySelector('[data-act=q]');if(nq)nq.onclick=startQ;
  }
  function pick(k){if(quiz)return;if(sel.length===2)sel=[k];else if(sel[0]===k)sel=[];else sel.push(k);draw()}
  function startQ(){
    dl=0;el.querySelector('[data-k=dl]').value=0;
    const pairs=[];for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){const R=rel(i,j);if(R.n)pairs.push([i,j])}
    quiz=pairs[Math.random()*pairs.length|0];sel=[...quiz];qans=null;draw();
  }
  el.querySelectorAll('input[data-k]').forEach(i=>i.oninput=()=>{if(i.dataset.k==='th')th=+i.value;else dl=+i.value;draw()});
  el.querySelector('[data-act=q]').onclick=startQ;
  el.querySelector('[data-act=r]').onclick=()=>{sel=[];quiz=null;qans=null;th=60;dl=0;el.querySelector('[data-k=th]').value=60;el.querySelector('[data-k=dl]').value=0;draw()};
  draw();
};

/* ============ مبحث ۳: آزمایشگاه چهارضلعی‌ها ============ */
W.quad=function(el){
  let a=8,b=5,th=70,diag=false;
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 امتحان کن: متوازی‌الاضلاع را بساز و تغییر بده</div>
   <p class="g8s">با لغزنده‌ها، طول ضلع‌ها و زاویه را عوض کن. اسم شکل و ویژگی‌هایش خودکار عوض می‌شود. دکمه‌های میان‌بر را هم امتحان کن!</p>
   <div class="g8chips"><button class="g8chip" data-p="par">متوازی‌الاضلاع</button><button class="g8chip" data-p="rect">مستطیل</button><button class="g8chip" data-p="rho">لوزی</button><button class="g8chip" data-p="sq">مربع</button></div>
   <div class="g8fig"></div>
   <div class="g8ctls">${ctl('طول ضلع AB: <b class="g8val" data-v="a"></b>',sld('a',3,10,8))}${ctl('طول ضلع AD: <b class="g8val" data-v="b"></b>',sld('b',3,10,5))}${ctl('زاویهٔ A: <b class="g8val" data-v="th"></b>',sld('th',30,150,70,5))}</div>
   <div class="g8row"><button class="g8mini" data-act="d"></button></div>
   <div class="g8chain"></div><div class="g8info g8props"></div></div>`;
  const fig=el.querySelector('.g8fig'),pr=el.querySelector('.g8props'),chain=el.querySelector('.g8chain');
  function draw(){
    const t=th*RD,bw=Math.max(a,a+b*Math.cos(t),b*Math.cos(t),0)-Math.min(0,b*Math.cos(t)),bh=b*Math.sin(t),s=Math.min(26,290/bw,170/bh);
    let A=[0,0],B=[a*s,0],Dd=[b*s*Math.cos(t),-b*s*Math.sin(t)],C=add(B,Dd);
    const V=[A,B,C,Dd],xs=V.map(p=>p[0]),ys=V.map(p=>p[1]);
    const ox=(360-(Math.max(...xs)-Math.min(...xs)))/2-Math.min(...xs),oy=(236-(Math.max(...ys)-Math.min(...ys)))/2-Math.min(...ys);
    const Q=V.map(p=>[p[0]+ox,p[1]+oy]),[qa,qb,qc,qd]=Q,O=mul(add(qa,qc),.5);
    let g=pgn(Q,`fill="#6366f1" fill-opacity=".14" stroke="${COL.ln}" stroke-width="3" stroke-linejoin="round"`);
    const cs=[COL.ok,COL.am,COL.ok,COL.am];
    Q.forEach((p,i)=>{const pv=Q[(i+3)%4],nx=Q[(i+1)%4];g+=arc(p,pv,nx,17,cs[i],N(i%2===0?th:180-th)+'°',33,{fill:true,fs:11})});
    g+=tick(qa,qb,1,COL.mu)+tick(qd,qc,1,COL.mu)+tick(qa,qd,2,COL.mu)+tick(qb,qc,2,COL.mu);
    const cen=mul(add(add(qa,qb),add(qc,qd)),.25),lab=(p,t)=>{const u=unit(sub(p,cen));return tx(add(p,mul(u,14)),t,`fill="${COL.tx}" font-size="14" font-weight="800"`)};
    g+=lab(qa,'A')+lab(qb,'B')+lab(qc,'C')+lab(qd,'D');
    const mid=(p,q,t)=>{const m=mul(add(p,q),.5),u=unit(sub(m,cen));return tx(add(m,mul(u,16)),t,`fill="${COL.mu}" font-size="11"`)};
    g+=mid(qa,qb,FA(a))+mid(qa,qd,FA(b));
    if(diag){
      g+=ln(qa,qc,`stroke="${COL.pk}" stroke-width="2" stroke-dasharray="5 3"`)+ln(qb,qd,`stroke="${COL.am}" stroke-width="2" stroke-dasharray="5 3"`);
      g+=tick(qa,O,1,COL.pk)+tick(O,qc,1,COL.pk)+tick(qb,O,2,COL.am)+tick(O,qd,2,COL.am);
      g+=dot(O,4,'#fff')+tx([O[0]+11,O[1]+12],'O',`fill="#fff" font-size="12" font-weight="800"`);
      if(a===b)g+=arc(O,qa,qb,9,'#fff','',0);
    }
    fig.innerHTML=svg(360,236,g,'g8quad');
    const ac=Math.sqrt(a*a+b*b+2*a*b*Math.cos(t)),bd=Math.sqrt(a*a+b*b-2*a*b*Math.cos(t));
    const isR=th===90,isRho=a===b,name=isR&&isRho?'مربع':isR?'مستطیل':isRho?'لوزی':'متوازی‌الاضلاع';
    chain.innerHTML=['متوازی‌الاضلاع','مستطیل','لوزی','مربع'].map(n=>{const on=n==='متوازی‌الاضلاع'||(n==='مستطیل'&&isR)||(n==='لوزی'&&isRho)||(n==='مربع'&&isR&&isRho);return `<span class="g8tag${on?' on':''}">${on?'✓ ':''}${n}</span>`}).join('')+`<div class="g8hint" style="margin-top:4px">برچسب‌های روشن = نام‌هایی که این شکل الان دارد. همهٔ شکل‌های روشن همهٔ ویژگی‌های «متوازی‌الاضلاع» را دارند.</div>`;
    const row=(ok,t)=>`<div class="g8pr ${ok?'y':'n'}">${ok?'✓':'✗'} ${t}</div>`;
    pr.innerHTML=`<div>این شکل یک <b style="color:#fbbf24;font-size:1.1em">${name}</b> است.</div>`+
      row(true,'ضلع‌های روبه‌رو موازی و برابرند (علامت‌های کوچک روی ضلع‌ها)')+
      row(true,`زاویه‌های روبه‌رو برابرند: A = C = ${D(th)} و B = D = ${D(180-th)}`)+
      row(true,`زاویه‌های مجاور مکمل‌اند: ${D(th)} + ${D(180-th)} = ${D(180)}`)+
      row(true,'قطرها یکدیگر را نصف می‌کنند')+
      row(isR,'چهار زاویهٔ قائمه '+(isR?'(هر چهار ۹۰° است)':`(الان ${D(th)} و ${D(180-th)} است)`))+
      row(isR,`قطرها برابرند: AC = ${N(ac)} ، BD = ${N(bd)}`)+
      row(isRho,'چهار ضلع برابر '+(isRho?'':`(AB=${FA(a)} و AD=${FA(b)})`))+
      row(isRho,'قطرها بر هم عمودند '+(isRho?'(با علامت قائمه در O)':'(فقط در لوزی)'))+
      `<div>تقارن: <b>${isR&&isRho?'۴':(isR||isRho)?'۲':'بدون'}</b> خط تقارن · مرکز تقارن (نقطهٔ O): <b>دارد</b></div>`;
    el.querySelector('[data-v=a]').textContent=FA(a);el.querySelector('[data-v=b]').textContent=FA(b);el.querySelector('[data-v=th]').innerHTML=D(th);
    el.querySelector('[data-act=d]').textContent=diag?'🙈 پنهان‌کردن قطرها':'👁 نمایش قطرها';
  }
  const set=(A,B,T)=>{a=A;b=B;th=T;el.querySelector('[data-k=a]').value=a;el.querySelector('[data-k=b]').value=b;el.querySelector('[data-k=th]').value=th;draw()};
  el.querySelectorAll('input[data-k]').forEach(i=>i.oninput=()=>{const v=+i.value;if(i.dataset.k==='a')a=v;else if(i.dataset.k==='b')b=v;else th=v;draw()});
  el.querySelector('[data-act=d]').onclick=()=>{diag=!diag;draw()};
  const P2={par:()=>set(8,5,70),rect:()=>set(8,5,90),rho:()=>set(6,6,70),sq:()=>set(6,6,90)};
  el.querySelectorAll('[data-p]').forEach(b=>b.onclick=P2[b.dataset.p]);
  draw();
};
/* درست یا نادرست دربارهٔ چهارضلعی‌ها */
W.quadtf=function(el){
  const Q=[
   ['هر مربع یک مستطیل است.',true,'مربع چهار زاویهٔ قائمه دارد؛ پس مستطیل هم هست.'],
   ['هر مستطیل یک مربع است.',false,'مستطیل ۴ ضلع برابر ندارد (مثلاً ۸ در ۵). فقط وقتی ضلع‌ها برابر باشند مربع است.'],
   ['هر لوزی یک متوازی‌الاضلاع است.',true,'ضلع‌های روبه‌روی لوزی موازی‌اند؛ پس متوازی‌الاضلاع است.'],
   ['قطرهای هر متوازی‌الاضلاع برابرند.',false,'قطرهای برابر مخصوص مستطیل (و مربع) است. در لوزی یا متوازی‌الاضلاع معمولی قطرها نابرابرند.'],
   ['قطرهای لوزی بر هم عمودند.',true,'در لوزی قطرها عمودمنصف هم‌اند.'],
   ['هر متوازی‌الاضلاع یک لوزی است.',false,'متوازی‌الاضلاع فقط ضلع‌های روبه‌رو برابر دارد، نه چهار ضلع.'],
   ['در متوازی‌الاضلاع دو زاویهٔ مجاور مکمل‌اند.',true,'مجموع دو زاویهٔ مجاور ۱۸۰° است.'],
   ['قطرهای مستطیل یکدیگر را نصف می‌کنند.',true,'مستطیل متوازی‌الاضلاع است و قطرهای هر متوازی‌الاضلاع یکدیگر را نصف می‌کنند.'],
   ['مربع قطرهای برابر و عمود بر هم دارد.',true,'مربع هم مستطیل (قطرهای برابر) و هم لوزی (قطرهای عمود) است.'],
   ['هر متوازی‌الاضلاعی که یک زاویهٔ قائمه دارد، مستطیل است.',true,'اگر یک زاویه ۹۰° باشد، زاویه‌های مجاور مکمل آن و روبه‌رو مساوی آن‌اند؛ پس هر چهار زاویه ۹۰° است.']
  ];
  let k=-1,score=0,tot=0;
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 امتحان کن: درست یا نادرست؟</div><div class="g8tfq"></div><div class="g8info"></div></div>`;
  const q=el.querySelector('.g8tfq'),info=el.querySelector('.g8info');
  function next(){
    let n;do{n=Math.random()*Q.length|0}while(n===k);k=n;
    q.innerHTML=`<p class="g8q">«${Q[k][0]}»</p><div class="g8btns"><button class="g8mini" data-a="1">✓ درست</button><button class="g8mini" data-a="0">✗ نادرست</button></div>`;
    info.innerHTML=tot?`امتیاز: ${FA(score)} از ${FA(tot)}`:'';
    q.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{
      const ok=(b.dataset.a==='1')===Q[k][1];tot++;if(ok)score++;
      q.querySelectorAll('button').forEach(x=>x.disabled=true);
      info.innerHTML=`<div class="${ok?'g8good':'g8bad'}">${ok?'✓ درست!':'✗ نه!'} ${Q[k][2]}</div><div>امتیاز: ${FA(score)} از ${FA(tot)}</div><button class="g8mini" id="g8n">بعدی</button>`;
      info.querySelector('#g8n').onclick=next;
    });
  }
  next();
};

/* ============ مبحث ۴: مجموع زاویه‌های داخلی ============ */
const PAL=['#6366f1','#10b981','#f59e0b','#ec4899','#06b6d4','#a855f7','#84cc16','#f97316','#14b8a6','#e11d48'];
W.int=function(el){
  let n=5,irr=false,seed=1,tri=true;
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 امتحان کن: چندضلعی را به مثلث تقسیم کن</div>
   <p class="g8s">از یک رأس به همهٔ رأس‌های دیگر قطر می‌کشیم. چندضلعی به مثلث تقسیم می‌شود و هر مثلث مجموع زاویه‌هایش ۱۸۰° است.</p>
   <div class="g8ctls">${ctl('تعداد ضلع‌ها (n): <b class="g8val" data-v="n"></b>',sld('n',3,12,5))}</div>
   <div class="g8chips"><button class="g8chip on" data-m="reg">منتظم</button><button class="g8chip" data-m="irr">نامنظم</button><button class="g8chip" data-act="new" style="display:none">🎲 شکل نامنظم دیگر</button><button class="g8chip on" data-act="tri">مثلث‌بندی: روشن</button></div>
   <div class="g8fig"></div><div class="g8info"></div></div>`;
  const fig=el.querySelector('.g8fig'),info=el.querySelector('.g8info');
  function draw(){
    const pts=makePoly(n,irr,seed,180,118,98),A=polyAngles(pts);if(irr){A.int=intAngles(A.int,(n-2)*180)}let g='';
    if(tri)for(let i=1;i<n-1;i++){g+=pgn([pts[0],pts[i],pts[i+1]],`fill="${PAL[(i-1)%PAL.length]}" fill-opacity=".30" stroke="none"`)}
    if(tri)for(let i=2;i<n-1;i++)g+=ln(pts[0],pts[i],`stroke="${COL.am}" stroke-width="1.6" stroke-dasharray="5 3"`);
    g+=pgn(pts,`fill="none" stroke="${COL.ln}" stroke-width="3" stroke-linejoin="round"`);
    const show=n<=8;
    pts.forEach((p,i)=>{
      g+=arc(p,pts[(i+n-1)%n],pts[(i+1)%n],n>9?11:15,COL.ok,show?N(A.int[i])+'°':'',n>9?27:30,{fs:10.5});
      g+=dot(p,3,'#fff');
    });
    if(!show)g+=tx([180,230],'(برای دیده‌شدن بهتر، مقدار زاویه‌ها فقط تا ۸ ضلع روی شکل نوشته می‌شود)',`fill="${COL.mu}" font-size="9"`);
    fig.innerHTML=svg(360,238,g,'g8int');
    const S=(n-2)*180;
    let m=`تعداد مثلث‌ها = n − ۲ = <b>${FA(n-2)}</b><br>مجموع زاویه‌های داخلی = <bdi dir="ltr" class="m">(${FA(n)} − ۲) × ۱۸۰° = <b style="color:#fbbf24">${FA(S)}°</b></bdi>`;
    if(!irr)m+=`<br>هر زاویهٔ داخلی (منتظم) = <bdi dir="ltr" class="m">${FA(S)}° ÷ ${FA(n)} = <b style="color:#34d399">${N(S/n)}°</b></bdi>`;
    else m+=`<br>زاویه‌های این شکل نامنظم: <bdi dir="ltr" class="m">${A.int.map(x=>N(x)).join(' + ')} = ${N(A.int.reduce((s,x)=>s+x,0))}°</bdi><div class="g8hint">زاویه‌ها با هم فرق دارند ولی مجموع‌شان باز هم ${FA(S)}° است!</div>`;
    info.innerHTML=m;
    el.querySelector('[data-v=n]').textContent=FA(n);
    el.querySelector('[data-act=tri]').textContent='مثلث‌بندی: '+(tri?'روشن':'خاموش');el.querySelector('[data-act=tri]').classList.toggle('on',tri);
    el.querySelector('[data-act=new]').style.display=irr?'':'none';
  }
  el.querySelector('[data-k=n]').oninput=e=>{n=+e.target.value;draw()};
  el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{irr=b.dataset.m==='irr';el.querySelectorAll('[data-m]').forEach(x=>x.classList.toggle('on',x===b));draw()});
  el.querySelector('[data-act=new]').onclick=()=>{seed++;draw()};
  el.querySelector('[data-act=tri]').onclick=()=>{tri=!tri;draw()};
  draw();
};
/* تمرین: زاویهٔ گم‌شده */
W.missing=function(el){
  let pr;
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 امتحان کن: زاویهٔ گم‌شده را پیدا کن</div><div class="g8tfq"></div><div class="g8info"></div></div>`;
  const q=el.querySelector('.g8tfq'),info=el.querySelector('.g8info');
  function next(){
    const n=[4,5,6,7][Math.random()*4|0],S=(n-2)*180,known=[];let rest=S;
    for(let i=0;i<n-1;i++){const left=n-1-i,lo=Math.max(60,rest-150*left),hi=Math.min(150,rest-60*left);const v=Math.round((lo+Math.random()*(hi-lo))/5)*5;known.push(Math.min(Math.max(v,lo),hi));rest-=known[i]}
    pr={n,S,known,ans:rest};
    q.innerHTML=`<p class="g8q">در یک ${FA(n)}ضلعی (محدب)، ${FA(n-1)} زاویهٔ داخلی برابرند با: <bdi dir="ltr" class="m">${known.map(x=>FA(x)+'°').join(' ، ')}</bdi>.<br>زاویهٔ داخلی آخر چند درجه است؟</p>
     <div class="g8row"><input class="g8in" inputmode="numeric" autocomplete="off" aria-label="پاسخ"><span>°</span><button class="g8mini" data-act="c">بررسی</button></div>`;
    info.innerHTML='';
    const inp=q.querySelector('input');inp.focus();
    const chk=()=>{const v=parseFloat(NORM(inp.value));if(isNaN(v)){info.innerHTML='<div class="g8bad">یک عدد بنویس.</div>';return}
      const ok=Math.abs(v-pr.ans)<.01;
      info.innerHTML=`<div class="${ok?'g8good':'g8bad'}">${ok?'✓ آفرین!':'✗ هنوز نه.'}</div><div>مجموع زاویه‌ها = <bdi dir="ltr" class="m">(${FA(n)}−۲)×۱۸۰° = ${FA(S)}°</bdi><br>مجموع زاویه‌های معلوم = <bdi dir="ltr" class="m">${FA(known.reduce((s,x)=>s+x,0))}°</bdi><br>زاویهٔ آخر = <bdi dir="ltr" class="m">${FA(S)} − ${FA(known.reduce((s,x)=>s+x,0))} = <b>${FA(pr.ans)}°</b></bdi></div><button class="g8mini" id="g8n">مسئلهٔ بعدی</button>`;
      info.querySelector('#g8n').onclick=next};
    q.querySelector('[data-act=c]').onclick=chk;inp.onkeydown=e=>{if(e.key==='Enter')chk()};
  }
  next();
};

/* ============ مبحث ۵: زاویهٔ خارجی ============ */
W.ext1=function(el){
  let ia=110;
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 امتحان کن: داخلی و خارجی را در یک رأس ببین</div>
   <p class="g8s">یک رأس از چندضلعی را بزرگ کرده‌ایم. اندازهٔ زاویهٔ داخلی را تغییر بده و ببین زاویهٔ خارجی چه می‌شود.</p>
   <div class="g8fig"></div>
   <div class="g8ctls">${ctl('زاویهٔ داخلی: <b class="g8val" data-v="ia"></b>',sld('ia',40,170,110,5))}</div>
   <div class="g8legend"><span><i style="background:#34d399"></i> داخلی: داخل چندضلعی، بین دو ضلع</span><span><i style="background:#f87171"></i> خارجی: بیرون چندضلعی، بین امتداد یک ضلع و ضلع بعدی</span></div>
   <div class="g8info"></div></div>`;
  const fig=el.querySelector('.g8fig'),info=el.querySelector('.g8info');
  function draw(){
    const V=[190,112],h=-10,ex=180-ia,u=polar([0,0],1,h),w=polar([0,0],1,h+ex);
    const Apt=sub(V,mul(u,125)),Bpt=add(V,mul(w,115)),E=add(V,mul(u,115));
    let g=`<path d="M${f2(Apt[0])},${f2(Apt[1])} L${f2(V[0])},${f2(V[1])} L${f2(Bpt[0])},${f2(Bpt[1])}" fill="none" stroke="${COL.ln}" stroke-width="3.5" stroke-linecap="round"/>`;
    g+=ln(V,E,`stroke="${COL.no}" stroke-width="2.4" stroke-dasharray="7 5"`);
    g+=ln(add(V,mul(u,115)),add(V,mul(u,128)),`stroke="${COL.no}" stroke-width="2.4"`);
    // فلش کوچک امتداد
    const tipE=add(V,mul(u,128)),n1=[-u[1],u[0]];g+=`<polygon points="${P([tipE,add(sub(tipE,mul(u,9)),mul(n1,4.5)),sub(sub(tipE,mul(u,9)),mul(n1,4.5))])}" fill="${COL.no}"/>`;
    g+=arc(V,Apt,Bpt,34,COL.ok,N(ia)+'°',60,{fill:true,fs:14});
    g+=arc(V,E,Bpt,34,COL.no,N(ex)+'°',60,{fill:true,fs:14});
    g+=dot(V,5,'#fff')+dot(Apt,4,COL.ln)+dot(Bpt,4,COL.ln);
    g+=tx([Apt[0]+8,Apt[1]+20],'ضلع قبلی',`fill="${COL.mu}" font-size="11.5"`)+tx([Bpt[0]+(w[0]<0?-26:26),Bpt[1]+(w[1]>0?-4:14)],'ضلع بعدی',`fill="${COL.mu}" font-size="11.5"`)+tx([E[0]-6,E[1]-14],'امتداد ضلع قبلی',`fill="${COL.no}" font-size="11"`);
    fig.innerHTML=svg(360,236,g,'g8ext1');
    info.innerHTML=`داخلی + خارجی = <bdi dir="ltr" class="m">${N(ia)}° + ${N(ex)}° = ${FA(180)}°</bdi> (روی یک خط راست‌اند)<br>پس: <b>خارجی = ${FA(180)}° − داخلی</b>`;
    el.querySelector('[data-v=ia]').innerHTML=D(ia);
  }
  el.querySelector('[data-k=ia]').oninput=e=>{ia=+e.target.value;draw()};
  draw();
};
W.ext=function(el){
  let n=5,irr=false,seed=1,step=null;
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 امتحان کن: مجموع زاویه‌های خارجی</div>
   <p class="g8s">در هر رأس یک زاویهٔ خارجی (قرمز) رسم شده است. دکمهٔ «از اول» را بزن و با «گام بعدی» زاویه‌های خارجی را یکی‌یکی کنار هم، دور یک نقطه بچین.</p>
   <div class="g8ctls">${ctl('تعداد ضلع‌ها (n): <b class="g8val" data-v="n"></b>',sld('n',3,12,5))}</div>
   <div class="g8chips"><button class="g8chip on" data-m="reg">منتظم</button><button class="g8chip" data-m="irr">نامنظم</button><button class="g8chip" data-act="new" style="display:none">🎲 شکل دیگر</button></div>
   <div class="g8row g8two"><div class="g8fig g8f1"></div><div class="g8fig g8f2"></div></div>
   <div class="g8row"><button class="g8mini" data-act="reset">↺ از اول</button><button class="g8mini" data-act="next">گام بعدی ➡</button></div>
   <div class="g8info"></div></div>`;
  const f1=el.querySelector('.g8f1'),f2_=el.querySelector('.g8f2'),info=el.querySelector('.g8info');
  function draw(){
    const pts=makePoly(n,irr,seed,150,112,74),A=polyAngles(pts),st=step===null?n:step;if(irr){A.ext=intAngles(A.ext,360)}let g='';
    g+=pgn(pts,`fill="#6366f1" fill-opacity=".10" stroke="${COL.ln}" stroke-width="3" stroke-linejoin="round"`);
    pts.forEach((p,i)=>{
      const pv=pts[(i+n-1)%n],nx=pts[(i+1)%n],u=unit(sub(p,pv)),E=add(p,mul(u,30)),act=i<st;
      const c=act?COL.no:'#475569';
      g+=ln(p,E,`stroke="${c}" stroke-width="2" stroke-dasharray="4 3"`);
      g+=arc(p,E,nx,n>8?11:15,c,n<=8&&act?N(A.ext[i])+'°':'',n>8?25:28,{fs:10.5,fill:act});
      if(i===st-1&&step!==null)g+=`<circle cx="${f2(p[0])}" cy="${f2(p[1])}" r="7" fill="none" stroke="#fff" stroke-width="2"/>`;
      g+=dot(p,2.8,'#fff');
    });
    f1.innerHTML=svg(300,224,g,'g8ext');
    // دایره‌ای از زاویه‌های خارجی دور یک نقطه
    let w='',ang0=-90,cum=0;const c0=[110,110],Rr=82;
    w+=`<circle cx="110" cy="110" r="${Rr}" fill="none" stroke="#334155" stroke-width="1.5" stroke-dasharray="3 4"/>`;
    for(let i=0;i<st;i++){
      const e=A.ext[i],a1=ang0+cum,a2=a1+e,p1=polar(c0,Rr,a1),p2=polar(c0,Rr,a2);
      w+=`<path d="M110,110 L${f2(p1[0])},${f2(p1[1])} A${Rr},${Rr} 0 ${e>180?1:0} 1 ${f2(p2[0])},${f2(p2[1])} Z" fill="${PAL[i%PAL.length]}" fill-opacity=".55" stroke="#0b1224" stroke-width="1.5"/>`;
      if(n<=9)w+=tx(polar(c0,Rr*.62,a1+e/2),N(e)+'°',`fill="#fff" font-size="${n>7?9.5:11}" font-weight="700"`);
      cum+=e;
    }
    w+=dot(c0,3,'#fff');
    w+=tx([110,208],'همهٔ زاویه‌های خارجی دور یک نقطه',`fill="${COL.mu}" font-size="10.5"`);
    f2_.innerHTML=svg(220,222,w,'g8wheel');
    const tot=A.ext.slice(0,st).reduce((s,x)=>s+x,0);
    let m=`${FA(st)} زاویه از ${FA(n)} زاویه کنار هم چیده شده → مجموع تا الان: <b style="color:#f87171"><bdi dir="ltr">${N(tot)}°</bdi></b>`;
    if(st===n)m+=`<div class="g8good">✓ دور کامل! مجموع زاویه‌های خارجی ${FA(360)}° شد — حتی با تغییر n.</div>`;
    if(st===n&&!irr)m+=`<div>هر زاویهٔ خارجی = <bdi dir="ltr" class="m">${FA(360)}° ÷ ${FA(n)} = <b>${N(360/n)}°</b></bdi></div>`;
    info.innerHTML=m;
    el.querySelector('[data-v=n]').textContent=FA(n);
    el.querySelector('[data-act=new]').style.display=irr?'':'none';
  }
  const rs=()=>{step=null};
  el.querySelector('[data-k=n]').oninput=e=>{n=+e.target.value;rs();draw()};
  el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{irr=b.dataset.m==='irr';el.querySelectorAll('[data-m]').forEach(x=>x.classList.toggle('on',x===b));rs();draw()});
  el.querySelector('[data-act=new]').onclick=()=>{seed++;rs();draw()};
  el.querySelector('[data-act=reset]').onclick=()=>{step=0;draw()};
  el.querySelector('[data-act=next]').onclick=()=>{step=step===null?1:Math.min(n,step+1);draw()};
  draw();
};

/* ============ مبحث ۶: قطرها ============ */
W.diag=function(el){
  let n=6,vtx=0,all=false;
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 امتحان کن: قطرهای چندضلعی را بشمار</div>
   <p class="g8s"><b>قطر</b> = پاره‌خطی که دو رأس <u>غیرمجاور</u> را به هم وصل می‌کند (ضلع، قطر نیست). روی یک رأس بزن تا قطرهایش را ببینی.</p>
   <div class="g8ctls">${ctl('تعداد ضلع‌ها (n): <b class="g8val" data-v="n"></b>',sld('n',3,12,6))}</div>
   <div class="g8row"><button class="g8mini" data-act="all"></button></div>
   <div class="g8fig"></div><div class="g8info"></div></div>`;
  const fig=el.querySelector('.g8fig'),info=el.querySelector('.g8info');
  function draw(){
    if(vtx>=n)vtx=0;
    const pts=regular(n,180,118,98,-90);let g='';
    if(all)for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(i===0&&j===n-1)continue;g+=ln(pts[i],pts[j],`stroke="#64748b" stroke-width="1.2"`)}
    for(let j=0;j<n;j++){if(j===vtx||j===(vtx+1)%n||j===(vtx+n-1)%n)continue;g+=ln(pts[vtx],pts[j],`stroke="${COL.am}" stroke-width="2.6"`)}
    g+=pgn(pts,`fill="none" stroke="${COL.ln}" stroke-width="3" stroke-linejoin="round"`);
    pts.forEach((p,i)=>{
      const act=i===vtx;
      g+=`<g class="g8bd" data-k="${i}" tabindex="0" role="button" aria-label="رأس ${FA(i+1)}"><circle cx="${f2(p[0])}" cy="${f2(p[1])}" r="${act?9:7}" fill="${act?COL.am:COL.bg}" stroke="${act?COL.am:COL.mu}" stroke-width="2"/>${n<=10?tx(p,FA(i+1),`fill="${act?'#0b1224':COL.tx}" font-size="${act?11:10}" font-weight="800"`):''}</g>`;
    });
    fig.innerHTML=svg(360,238,g,'g8diag');
    fig.querySelectorAll('.g8bd').forEach(x=>{const f=()=>{vtx=+x.dataset.k;draw()};x.onclick=f;x.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}}});
    const per=n-3,tot=n*(n-3)/2;
    info.innerHTML=`از رأس انتخاب‌شده (زرد) <b>${FA(per)}</b> قطر می‌آید، چون به خودش و دو رأس مجاور نمی‌شود وصل شد: <bdi dir="ltr" class="m">${FA(n)} − ۳ = ${FA(per)}</bdi><br>`+
     `همهٔ رأس‌ها: <bdi dir="ltr" class="m">${FA(n)} × ${FA(per)} = ${FA(n*per)}</bdi> — اما هر قطر از دو سرش شمرده شد، پس تقسیم بر ۲:<br><b style="color:#fbbf24;font-size:1.1em"><bdi dir="ltr">${FA(n)}(${FA(n)}−۳)/۲ = ${FA(tot)}</bdi> قطر</b>`;
    el.querySelector('[data-v=n]').textContent=FA(n);
    el.querySelector('[data-act=all]').textContent=all?'🙈 فقط قطرهای یک رأس':'👁 نمایش همهٔ قطرها';
  }
  el.querySelector('[data-k=n]').oninput=e=>{n=+e.target.value;draw()};
  el.querySelector('[data-act=all]').onclick=()=>{all=!all;draw()};
  draw();
};
W.diagrev=function(el){
  const OPT=[5,9,14,20,27,35,44,54];let pr;
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 امتحان کن: برعکس حساب کن</div><div class="g8tfq"></div><div class="g8info"></div></div>`;
  const q=el.querySelector('.g8tfq'),info=el.querySelector('.g8info');
  function next(){
    const d=OPT[Math.random()*OPT.length|0];let n=3;while(n*(n-3)/2!==d)n++;pr={d,n};
    q.innerHTML=`<p class="g8q">چندضلعی‌ای که <b>${FA(d)}</b> قطر دارد، چند ضلع دارد؟</p><div class="g8row"><input class="g8in" inputmode="numeric" autocomplete="off" aria-label="پاسخ"><button class="g8mini" data-act="c">بررسی</button></div>`;info.innerHTML='';
    const inp=q.querySelector('input');
    const chk=()=>{const v=parseInt(NORM(inp.value),10);if(isNaN(v)){info.innerHTML='<div class="g8bad">یک عدد بنویس.</div>';return}
      const ok=v===pr.n;info.innerHTML=`<div class="${ok?'g8good':'g8bad'}">${ok?'✓ درست!':'✗ نه.'}</div><div>راه‌حل: <bdi dir="ltr" class="m">n(n−۳)/۲ = ${FA(d)}</bdi> ⇒ <bdi dir="ltr" class="m">n(n−۳) = ${FA(2*d)}</bdi>. دو عدد که اختلافشان ۳ و حاصل‌ضربشان ${FA(2*d)} باشد: <b>${FA(pr.n)}</b> و <b>${FA(pr.n-3)}</b> ⇒ <b>n = ${FA(pr.n)}</b></div><button class="g8mini" id="g8n">بعدی</button>`;
      info.querySelector('#g8n').onclick=next};
    q.querySelector('[data-act=c]').onclick=chk;inp.onkeydown=e=>{if(e.key==='Enter')chk()};
  }
  next();
};

/* ============ مبحث ۷: مسئله‌های ترکیبی ============ */
W.prob=function(el){
  let pr,sc=0,tot=0,last=-1;
  const REG=[5,6,8,9,10,12],EXT=[40,30,24,20,18,15,12,10],INT=[108,120,135,140,144,150,156,160],SUMN=[7,8,9,10,12],DN=[6,7,8,9,10,12];
  const pick=a=>a[Math.random()*a.length|0];
  const mk=[
   ()=>{ // مورب
     const th=pick([50,55,65,70,75,115,120,130,135,125]);
     const pairs=[];for(let i=0;i<8;i++)for(let j=0;j<8;j++){const R=rel(i,j);if(R&&R.n&&i!==j)pairs.push([i,j,R])}
     const [i,j,R]=pick(pairs),G=parGeo(th,0),a=Math.round(G.ang8[i].deg),b=Math.round(G.ang8[j].deg);
     const mark=Array(8).fill(null);mark[i]={col:COL.am,txt:FA(a)+'°'};mark[j]={col:COL.pk,txt:'؟'};
     return {fig:parSvg(th,0,mark).svg,q:'دو خط افقی موازی‌اند. زاویهٔ داده‌شده (زرد) '+D(a)+' است. اندازهٔ زاویهٔ «؟» (صورتی) چند درجه است؟',ans:b,
       sol:`رابطهٔ این دو زاویه: <b>${R.n}</b> ⇒ ${R.t==='eq'?'برابرند':'مکمل‌اند (مجموع '+D(180)+')'} ⇒ ${R.t==='eq'?'':FA(180)+' − '+FA(a)+' = '}<b>${D(b)}</b>`};
   },
   ()=>{ // متوازی‌الاضلاع
     const x=pick([50,55,65,70,75,110,115,125]),opp=Math.random()<.4;
     const s=18,A=[40,150],B=[40+s*7,150],Dp=[40+s*4*Math.cos(x*RD),150-s*4*Math.sin(x*RD)],C=add(B,sub(Dp,A));
     let g=pgn([A,B,C,Dp],`fill="#6366f1" fill-opacity=".14" stroke="${COL.ln}" stroke-width="3" stroke-linejoin="round"`);
     g+=arc(A,Dp,B,20,COL.am,N(x)+'°',38,{fill:true,fs:12});
     g+=opp?arc(C,B,Dp,20,COL.pk,'؟',38,{fill:true,fs:14}):arc(B,A,C,20,COL.pk,'؟',38,{fill:true,fs:14});
     g+=tx(sub(A,[14,-10]),'A',`fill="#e2e8f0" font-size="13" font-weight="800"`)+tx(add(B,[12,10]),'B',`fill="#e2e8f0" font-size="13" font-weight="800"`)+tx(add(C,[12,-10]),'C',`fill="#e2e8f0" font-size="13" font-weight="800"`)+tx(add(Dp,[-12,-10]),'D',`fill="#e2e8f0" font-size="13" font-weight="800"`);
     return {fig:svg(360,180,g,'g8pp'),q:`در متوازی‌الاضلاع ABCD زاویهٔ A برابر ${D(x)} است. زاویهٔ «؟» ${opp?'(زاویهٔ روبه‌رو، C)':'(زاویهٔ مجاور، B)'} چند درجه است؟`,ans:opp?x:180-x,
       sol:opp?`زاویه‌های روبه‌روی متوازی‌الاضلاع برابرند ⇒ <b>${D(x)}</b>`:`زاویه‌های مجاور در متوازی‌الاضلاع مکمل‌اند ⇒ <bdi dir="ltr" class="m">${FA(180)} − ${FA(x)} = <b>${FA(180-x)}°</b></bdi>`};
   },
   ()=>{const n=pick(REG);return {q:`هر زاویهٔ داخلی یک ${FA(n)}ضلعی <b>منتظم</b> چند درجه است؟`,ans:(n-2)*180/n,fig:regFig(n),sol:`<bdi dir="ltr" class="m">(${FA(n)}−۲)×۱۸۰° ÷ ${FA(n)} = ${FA((n-2)*180)}° ÷ ${FA(n)} = <b>${N((n-2)*180/n)}°</b></bdi>`}},
   ()=>{const k=pick(INT),e=180-k;return {q:`هر زاویهٔ داخلی یک چندضلعی منتظم ${D(k)} است. چند ضلع دارد؟`,ans:360/e,sol:`زاویهٔ خارجی = <bdi dir="ltr" class="m">${FA(180)}−${FA(k)} = ${FA(e)}°</bdi> ⇒ <bdi dir="ltr" class="m">n = ${FA(360)} ÷ ${FA(e)} = <b>${FA(360/e)}</b></bdi>`}},
   ()=>{const e=pick(EXT);return {q:`هر زاویهٔ خارجی یک چندضلعی منتظم ${D(e)} است. چند ضلع دارد؟`,ans:360/e,sol:`<bdi dir="ltr" class="m">n = ${FA(360)} ÷ ${FA(e)} = <b>${FA(360/e)}</b></bdi>؛ هر زاویهٔ داخلی هم ${D(180-e)} می‌شود.`}},
   ()=>{const n=pick(SUMN);return {q:`مجموع زاویه‌های داخلی یک ${FA(n)}ضلعی چند درجه است؟`,ans:(n-2)*180,sol:`<bdi dir="ltr" class="m">(${FA(n)}−۲)×۱۸۰° = ${FA(n-2)}×۱۸۰° = <b>${FA((n-2)*180)}°</b></bdi>`}},
   ()=>{const n=pick(DN);return {q:`یک ${FA(n)}ضلعی چند قطر دارد؟`,ans:n*(n-3)/2,sol:`<bdi dir="ltr" class="m">${FA(n)}×(${FA(n)}−۳)÷۲ = ${FA(n)}×${FA(n-3)}÷۲ = <b>${FA(n*(n-3)/2)}</b></bdi>`}},
   ()=>{const a=pick([40,45,50,55,60,65]),b=pick([50,55,60,70,75,80]);return {q:`در یک مثلث دو زاویهٔ داخلی ${D(a)} و ${D(b)} است. زاویهٔ خارجی در رأس سوم چند درجه است؟`,ans:a+b,sol:`زاویهٔ داخلی سوم = <bdi dir="ltr" class="m">${FA(180)}−${FA(a)}−${FA(b)} = ${FA(180-a-b)}°</bdi>، پس خارجی = <bdi dir="ltr" class="m">${FA(180)}−${FA(180-a-b)} = <b>${FA(a+b)}°</b></bdi> (برابر مجموع دو زاویهٔ داخلی دیگر)`}}
  ];
  function regFig(n){
    const pts=regular(n,180,92,76,-90);let g=pgn(pts,`fill="#6366f1" fill-opacity=".14" stroke="${COL.ln}" stroke-width="3" stroke-linejoin="round"`);
    g+=arc(pts[0],pts[n-1],pts[1],n>8?13:17,COL.pk,'؟',n>8?30:34,{fill:true,fs:14});
    return svg(360,180,g,'g8pp');
  }
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 امتحان کن: مسئله‌های ترکیبی</div><div class="g8fig"></div><div class="g8tfq"></div><div class="g8info"></div><div class="g8score"></div></div>`;
  const fg=el.querySelector('.g8fig'),q=el.querySelector('.g8tfq'),info=el.querySelector('.g8info'),sc_=el.querySelector('.g8score');
  function next(){
    let k;do{k=Math.random()*mk.length|0}while(k===last);last=k;pr=mk[k]();
    fg.innerHTML=pr.fig||'';
    q.innerHTML=`<p class="g8q">${pr.q}</p><div class="g8row"><input class="g8in" inputmode="numeric" autocomplete="off" aria-label="پاسخ"><button class="g8mini" data-act="c">بررسی</button></div>`;info.innerHTML='';
    sc_.textContent=tot?`امتیاز: ${FA(sc)} از ${FA(tot)}`:'';
    const inp=q.querySelector('input');
    let done=false;
    const chk=()=>{if(done)return;const v=parseFloat(NORM(inp.value));if(isNaN(v)){info.innerHTML='<div class="g8bad">یک عدد بنویس.</div>';return}
      done=true;const ok=Math.abs(v-pr.ans)<.06;tot++;if(ok)sc++;inp.disabled=true;
      info.innerHTML=`<div class="${ok?'g8good':'g8bad'}">${ok?'✓ آفرین!':'✗ نه. جواب درست: '+N(pr.ans)}</div><div>${pr.sol}</div><button class="g8mini" id="g8n">مسئلهٔ بعدی</button>`;
      sc_.textContent=`امتیاز: ${FA(sc)} از ${FA(tot)}`;info.querySelector('#g8n').onclick=next;info.querySelector('#g8n').focus()};
    q.querySelector('[data-act=c]').onclick=chk;inp.onkeydown=e=>{if(e.key==='Enter')chk()};
  }
  next();
};


/* ============ مبحث ۱: اجزای چندضلعی (رأس، ضلع، زاویه) ============ */
W.anatomy=function(el){
  const pts=regular(5,170,104,78,-90);pts[1]=[246,92];pts[2]=[220,172];pts[3]=[122,176];pts[4]=[96,86];pts[0]=[160,22];
  let g=pgn(pts,`fill="#6366f1" fill-opacity=".14" stroke="${COL.ln}" stroke-width="3" stroke-linejoin="round"`);
  pts.forEach(p=>g+=dot(p,5,'#fff'));
  g+=arc(pts[3],pts[2],pts[4],18,COL.ok,'',0,{fill:true});
  g+=tx([166,148],'زاویهٔ داخلی',`fill="${COL.ok}" font-size="11"`);
  // رأس
  g+=ln([pts[0][0]+8,pts[0][1]-6],[212,16],`stroke="${COL.am}" stroke-width="1.5"`)+tx([240,16],'رأس (گوشه)',`fill="${COL.am}" font-size="12" font-weight="700"`);
  // ضلع
  const m=mul(add(pts[1],pts[2]),.5);
  g+=ln(add(m,[4,2]),[292,142],`stroke="${COL.pk}" stroke-width="1.5"`)+tx([318,142],'ضلع (پاره‌خط)',`fill="${COL.pk}" font-size="12" font-weight="700"`);
  el.innerHTML=`<div class="g8w">${svg(360,196,g,'g8pp')}</div>`;
};
/* ============ مبحث ۱: منتظم یعنی چه؟ ============ */
W.regcmp=function(el){
  const items=[];
  // لوزی: ضلع برابر، زاویه نابرابر
  {const c=[60,56],pts=[[c[0],c[1]-44],[c[0]+30,c[1]],[c[0],c[1]+44],[c[0]-30,c[1]]];
   let g=pgn(pts,`fill="#6366f1" fill-opacity=".12" stroke="${COL.ln}" stroke-width="2.8" stroke-linejoin="round"`);
   for(let i=0;i<4;i++)g+=tick(pts[i],pts[(i+1)%4],1,COL.am);
   g+=arc(pts[0],pts[3],pts[1],13,COL.no,'',0)+arc(pts[1],pts[0],pts[2],13,COL.ok,'',0)+arc(pts[2],pts[1],pts[3],13,COL.no,'',0)+arc(pts[3],pts[2],pts[0],13,COL.ok,'',0);
   items.push({g,t:'لوزی',s:true,a:false});}
  // مستطیل
  {const pts=[[12,28],[108,28],[108,84],[12,84]];
   let g=pgn(pts,`fill="#6366f1" fill-opacity=".12" stroke="${COL.ln}" stroke-width="2.8" stroke-linejoin="round"`);
   g+=tick(pts[0],pts[1],1,COL.am)+tick(pts[2],pts[3],1,COL.am)+tick(pts[1],pts[2],2,COL.pk)+tick(pts[3],pts[0],2,COL.pk);
   for(let i=0;i<4;i++)g+=arc(pts[i],pts[(i+3)%4],pts[(i+1)%4],11,COL.ok,'',0);
   items.push({g,t:'مستطیل',s:false,a:true});}
  // مربع
  {const pts=[[24,16],[96,16],[96,88],[24,88]];
   let g=pgn(pts,`fill="#6366f1" fill-opacity=".12" stroke="${COL.ln}" stroke-width="2.8" stroke-linejoin="round"`);
   for(let i=0;i<4;i++){g+=tick(pts[i],pts[(i+1)%4],1,COL.am);g+=arc(pts[i],pts[(i+3)%4],pts[(i+1)%4],11,COL.ok,'',0)}
   items.push({g,t:'مربع',s:true,a:true});}
  el.innerHTML=`<div class="g8w"><div class="g8h">منتظم یعنی هر دو شرط با هم</div>
   <p class="g8s">علامت‌های <span style="color:#fbbf24">زرد</span> روی ضلع‌ها = ضلع‌های هم‌اندازه. کمان‌های <span style="color:#34d399">سبز</span> = زاویه‌های برابر (در لوزی کمان‌های قرمز یعنی با سبزها فرق دارند).</p>
   <div class="g8cards">${items.map(i=>`<div class="g8card ${i.s&&i.a?'good':''}">${svg(120,104,i.g)}<div><b>${i.t}</b></div><div class="g8why" style="text-align:center">ضلع‌ها برابر: ${i.s?'✓':'✗'}<br>زاویه‌ها برابر: ${i.a?'✓':'✗'}<br><b>${i.s&&i.a?'منتظم است':'منتظم نیست'}</b></div></div>`).join('')}</div></div>`;
};

window.G8C3={W,mount(root){root.querySelectorAll('[data-g8]').forEach(el=>{const f=W[el.dataset.g8];if(f)try{f(el)}catch(e){console.error(e)}})}};
})();
