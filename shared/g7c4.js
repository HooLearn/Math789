/* ============================================================
   ریاضی هفتم — فصل ۴ (هندسه و استدلال): ابزارهای تعاملی
   همهٔ شکل‌ها با محاسبهٔ دقیق رسم می‌شوند؛ پس عددها و شکل همیشه می‌خوانند.
   هر <div data-g7="نام"> در درس با ابزار همنام جایگزین می‌شود.
   بدون نیاز به تغییر engine.js: با MutationObserver خودش ابزارها را نصب می‌کند.
   ============================================================ */
(function(){
'use strict';
if((new URLSearchParams(location.search).get('c')||'')!=='g7-c4')return;
const FA=s=>String(s).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const RD=Math.PI/180,f2=x=>Math.round(x*100)/100;
const num=x=>FA((Math.round(x*10)/10).toString()).replace('.','٫');
const DEG=x=>'<bdi dir="ltr">'+num(x)+'°</bdi>';
const C={ln:'#818cf8',ok:'#34d399',am:'#fbbf24',no:'#f87171',mu:'#94a3b8',pk:'#f472b6',tx:'#e2e8f0'};
const svg=(w,h,inner,mw)=>`<svg viewBox="0 0 ${w} ${h}" class="g8svg" style="max-width:${mw||420}px" xmlns="http://www.w3.org/2000/svg" role="img">${inner}</svg>`;
const L=(a,b,st)=>`<line x1="${f2(a[0])}" y1="${f2(a[1])}" x2="${f2(b[0])}" y2="${f2(b[1])}" ${st||''}/>`;
const T=(p,t,st)=>`<text x="${f2(p[0])}" y="${f2(p[1])}" text-anchor="middle" dominant-baseline="central" style="unicode-bidi:plaintext" ${st||''}>${t}</text>`;
const DOT=(p,r,c)=>`<circle cx="${f2(p[0])}" cy="${f2(p[1])}" r="${r}" fill="${c}"/>`;
const PG=(pts,st)=>`<polygon points="${pts.map(p=>f2(p[0])+','+f2(p[1])).join(' ')}" ${st||''}/>`;
const pol=(c,r,deg)=>[c[0]+r*Math.cos(deg*RD),c[1]-r*Math.sin(deg*RD)]; // زاویهٔ پادساعتگرد، y به پایین
const LET='ABCDEFGHIJ';
const W={};

/* ---------- ۱) نقطه و خط: شمارش پاره‌خط و نیم‌خط ---------- */
W.count=function(el){
  let n=4;
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 روی یک خط چند پاره‌خط و نیم‌خط داریم؟</div>
  <p class="g8s">تعداد نقطه‌ها را عوض کن و ببین.</p>
  <div class="g8ctl"><label>تعداد نقطه‌ها: <b class="g8val" id="g7cn"></b></label><input type="range" min="2" max="8" value="4" id="g7cr" aria-label="تعداد نقطه‌ها"></div>
  <div id="g7cv"></div><div class="g8info" id="g7ci" aria-live="polite"></div></div>`;
  const r=el.querySelector('#g7cr');
  function draw(){
    n=+r.value;el.querySelector('#g7cn').textContent=FA(n);
    const xs=Array.from({length:n},(_,i)=>40+i*(320/(n-1))),y=44;
    let g=L([6,y],[394,y],`stroke="${C.ln}" stroke-width="3"`)+
      `<polygon points="394,${y} 382,${y-6} 382,${y+6}" fill="${C.ln}"/><polygon points="6,${y} 18,${y-6} 18,${y+6}" fill="${C.ln}"/>`;
    xs.forEach((x,i)=>{g+=DOT([x,y],5.5,C.am)+T([x,y+20],LET[i],`fill="${C.tx}" font-size="15" font-weight="700"`)});
    el.querySelector('#g7cv').innerHTML=svg(400,80,g);
    const seg=n*(n-1)/2,ray=2*n;
    let names=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)names.push(LET[i]+LET[j]);
    el.querySelector('#g7ci').innerHTML=
      `پاره‌خط‌ها: <b style="color:#fbbf24">${FA(seg)}</b> <span class="g8hint">( <bdi dir="ltr">n×(n−۱)÷۲ = ${FA(n)}×${FA(n-1)}÷۲</bdi> )</span><br>`+
      (n<=6?`<span class="g8hint" dir="ltr" style="unicode-bidi:plaintext">${names.join('  ')}</span><br>`:'')+
      `نیم‌خط‌ها: <b style="color:#fbbf24">${FA(ray)}</b> <span class="g8hint">( هر نقطه دو نیم‌خط: <bdi dir="ltr">۲×${FA(n)}</bdi> )</span><br>`+
      `خط‌ها: <b style="color:#fbbf24">۱</b>`;
  }
  r.oninput=draw;draw();
};

/* ---------- ۳) انواع زاویه با لغزنده ---------- */
W.angle=function(el){
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 زاویه را بچرخان</div>
  <p class="g8s">لغزنده را حرکت بده؛ نوع زاویه، متمم و مکمل همان لحظه حساب می‌شود.</p>
  <div class="g8ctl"><label>اندازه: <b class="g8val" id="g7an"></b></label><input type="range" min="0" max="360" step="5" value="50" id="g7ar" aria-label="اندازهٔ زاویه"></div>
  <div id="g7av"></div><div class="g8info" id="g7ai" aria-live="polite"></div></div>`;
  const r=el.querySelector('#g7ar'),O=[110,105];
  function draw(){
    const a=+r.value;el.querySelector('#g7an').innerHTML=DEG(a);
    const R=84,ar=30,p0=pol(O,R,0),p1=pol(O,R,a);
    let g=L(O,p0,`stroke="${C.mu}" stroke-width="3" stroke-linecap="round"`);
    if(a>0&&a<360){
      const s=pol(O,ar,0),e=pol(O,ar,a);
      g+=`<path d="M${f2(O[0])},${f2(O[1])} L${f2(s[0])},${f2(s[1])} A${ar},${ar} 0 ${a>180?1:0} 0 ${f2(e[0])},${f2(e[1])} Z" fill="${C.am}" fill-opacity=".25" stroke="${C.am}" stroke-width="2"/>`;
    }else if(a===360)g+=`<circle cx="${O[0]}" cy="${O[1]}" r="${ar}" fill="${C.am}" fill-opacity=".25" stroke="${C.am}" stroke-width="2"/>`;
    if(a===90)g+=`<path d="M${O[0]+14},${O[1]} v-14 h-14" fill="none" stroke="${C.ok}" stroke-width="2"/>`;
    g+=L(O,p1,`stroke="${C.ln}" stroke-width="3" stroke-linecap="round"`)+DOT(O,4.5,C.pk);
    el.querySelector('#g7av').innerHTML=svg(220,210,g,260);
    let t=a===0?'زاویهٔ صفر':a<90?'تند (کوچک‌تر از ۹۰°)':a===90?'قائمه (دقیقاً ۹۰°)':a<180?'باز (بین ۹۰° و ۱۸۰°)':a===180?'نیم‌صفحه (۱۸۰°، یک خط راست)':a<360?'بزرگ‌تر از نیم‌صفحه':'تمام‌صفحه (۳۶۰°)';
    el.querySelector('#g7ai').innerHTML=`نوع: <b style="color:#fbbf24">${t}</b><br>`+
      `متمم: ${a<90?DEG(90-a):'<span class="g8hint">ندارد (باید زاویه تند باشد)</span>'}`+
      ` &nbsp;|&nbsp; مکمل: ${a<180?DEG(180-a):'<span class="g8hint">ندارد (باید کمتر از ۱۸۰° باشد)</span>'}`;
  }
  r.oninput=draw;draw();
};

/* ---------- ۴) دو خط متقاطع: متقابل‌به‌رأس و نیمساز ---------- */
W.vert=function(el){
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 دو خط متقاطع</div>
  <p class="g8s">زاویه‌های هم‌رنگ برابرند؛ دو زاویهٔ کنار هم روی یک خط، مکمل‌اند.</p>
  <div class="g8ctl"><label>زاویهٔ بالا-راست: <b class="g8val" id="g7vn"></b></label><input type="range" min="20" max="160" step="5" value="60" id="g7vr" aria-label="زاویه"></div>
  <label style="display:block;margin:6px 0"><input type="checkbox" id="g7vb"> نیمساز زاویهٔ بالا-راست را نشان بده</label>
  <div id="g7vv"></div><div class="g8info" id="g7vi" aria-live="polite"></div></div>`;
  const r=el.querySelector('#g7vr'),b=el.querySelector('#g7vb'),O=[130,100];
  function draw(){
    const a=+r.value;el.querySelector('#g7vn').innerHTML=DEG(a);
    let g=L(pol(O,92,0),pol(O,92,180),`stroke="${C.ln}" stroke-width="3"`)+L(pol(O,92,a),pol(O,92,a+180),`stroke="${C.ln}" stroke-width="3"`);
    const lab=[[a/2,a,C.am],[(a+180)/2,180-a,C.pk],[180+a/2,a,C.am],[270+a/2,180-a,C.pk]];
    lab.forEach(([m,v,c])=>{g+=T(pol(O,52,m),num(v)+'°',`fill="${c}" font-size="14" font-weight="700"`)});
    if(b.checked){g+=L(O,pol(O,92,a/2),`stroke="${C.ok}" stroke-width="2.5" stroke-dasharray="6 4"`)+T(pol(O,76,a/4),num(a/2)+'°',`fill="${C.ok}" font-size="11"`)+T(pol(O,76,a*3/4),num(a/2)+'°',`fill="${C.ok}" font-size="11"`)}
    g+=DOT(O,4.5,C.tx);
    el.querySelector('#g7vv').innerHTML=svg(260,200,g,320);
    el.querySelector('#g7vi').innerHTML=`متقابل‌به‌رأس: ${DEG(a)} = ${DEG(a)} و ${DEG(180-a)} = ${DEG(180-a)}<br>مکمل‌ها: ${DEG(a)} + ${DEG(180-a)} = ${DEG(180)}`+(b.checked?`<br>نیمساز زاویهٔ ${DEG(a)} را به دو زاویهٔ برابر ${DEG(a/2)} تقسیم می‌کند.`:'');
  }
  r.oninput=draw;b.onchange=draw;draw();
};

/* ---------- ۵) مثلث: مجموع زاویه‌ها ---------- */
W.tri=function(el){
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 زاویه‌های مثلث همیشه ۱۸۰° می‌شود</div>
  <p class="g8s">دو زاویه را تعیین کن؛ زاویهٔ سوم خودش پیدا می‌شود.</p>
  <div class="g8ctl"><label>زاویهٔ A: <b class="g8val" id="g7ta"></b></label><input type="range" min="10" max="160" step="5" value="50" id="g7tra" aria-label="زاویه A"></div>
  <div class="g8ctl"><label>زاویهٔ B: <b class="g8val" id="g7tb"></b></label><input type="range" min="10" max="160" step="5" value="60" id="g7trb" aria-label="زاویه B"></div>
  <div id="g7tv"></div><div class="g8info" id="g7ti" aria-live="polite"></div></div>`;
  const ra=el.querySelector('#g7tra'),rb=el.querySelector('#g7trb');
  function draw(){
    let A=+ra.value,B=+rb.value;
    rb.max=Math.max(10,165-A);if(B>+rb.max){B=+rb.max;rb.value=B}
    const Cc=180-A-B;
    el.querySelector('#g7ta').innerHTML=DEG(A);el.querySelector('#g7tb').innerHTML=DEG(B);
    const pa=[0,0],pb=[100,0],t=100*Math.sin(B*RD)/Math.sin(Cc*RD),pc=[t*Math.cos(A*RD),-t*Math.sin(A*RD)];
    const P=[pa,pb,pc],xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);
    const minx=Math.min(...xs),maxx=Math.max(...xs),miny=Math.min(...ys),maxy=Math.max(...ys);
    const s=Math.min(200/(maxx-minx),130/(maxy-miny)),ox=30-minx*s+(200-(maxx-minx)*s)/2,oy=20-miny*s+(130-(maxy-miny)*s)/2;
    const Q=P.map(p=>[p[0]*s+ox,p[1]*s+oy]),cen=[(Q[0][0]+Q[1][0]+Q[2][0])/3,(Q[0][1]+Q[1][1]+Q[2][1])/3];
    let g=PG(Q,`fill="#6366f1" fill-opacity=".14" stroke="${C.ln}" stroke-width="3" stroke-linejoin="round"`);
    const vals=[A,B,Cc],nm=['A','B','C'],cols=[C.am,C.pk,C.ok];
    Q.forEach((q,i)=>{
      const dx=cen[0]-q[0],dy=cen[1]-q[1],d=Math.hypot(dx,dy)||1;
      g+=T([q[0]-dx/d*14,q[1]-dy/d*14],nm[i],`fill="${C.tx}" font-size="14" font-weight="700"`)+T([q[0]+dx/d*26,q[1]+dy/d*26],num(vals[i])+'°',`fill="${cols[i]}" font-size="12" font-weight="700"`);
    });
    el.querySelector('#g7tv').innerHTML=svg(260,170,g,330);
    const byA=Cc===90||A===90||B===90?'قائم‌الزاویه':(Cc>90||A>90||B>90)?'باز‌زاویه (یک زاویهٔ باز دارد)':'تند‌زاویه (هر سه زاویه تند)';
    const eq=(A===B)+(B===Cc)+(A===Cc);
    const byS=eq===3?'متساوی‌الاضلاع':eq===1?'متساوی‌الساقین':'مختلف‌الاضلاع';
    el.querySelector('#g7ti').innerHTML=`${DEG(A)} + ${DEG(B)} + ${DEG(Cc)} = <b style="color:#fbbf24">${DEG(180)}</b><br>از نظر زاویه: <b>${byA}</b> &nbsp;|&nbsp; از نظر ضلع: <b>${byS}</b>`;
  }
  ra.oninput=draw;rb.oninput=draw;draw();
};

/* ---------- ۶) محدب یا مقعر؟ (رأس‌های بزرگ‌تر از ۱۸۰° خودکار پیدا می‌شوند) ---------- */
W.conv=function(el){
  const hex=Array.from({length:6},(_,i)=>pol([50,38],30,i*60));
  const F=[
    {n:'شکل ۱',p:[[50,8],[90,66],[10,66]]},
    {n:'شکل ۲',p:[[50,6],[90,38],[50,70],[10,38]]},
    {n:'شکل ۳',p:[[18,8],[44,8],[44,48],[84,48],[84,68],[18,68]]},
    {n:'شکل ۴',p:[[50,8],[90,68],[50,50],[10,68]]},
    {n:'شکل ۵',p:hex},
    {n:'شکل ۶',p:[[10,38],[40,8],[40,28],[90,28],[90,48],[40,48],[40,68]]}
  ];
  const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);
  F.forEach(f=>{const p=f.p,n=p.length;let area=0;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];area+=a[0]*b[1]-b[0]*a[1]}
    const sg=Math.sign(area);f.rf=p.filter((q,i)=>Math.sign(cr(p[(i+n-1)%n],q,p[(i+1)%n]))===-sg);f.convex=f.rf.length===0});
  const ans=Array(F.length).fill(null);
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 محدب است یا مقعر؟</div>
  <p class="g8s">برای هر شکل یکی از دکمه‌ها را بزن. بعد از انتخاب، رأسی که زاویه‌اش بزرگ‌تر از ۱۸۰° است با نقطهٔ قرمز نشان داده می‌شود.</p>
  <div class="g8cards"></div><p class="g8score" aria-live="polite"></p></div>`;
  const box=el.querySelector('.g8cards'),sc=el.querySelector('.g8score');
  function draw(){
    box.innerHTML=F.map((f,i)=>{
      const a=ans[i],done=a!==null,ok=!done?'':(a===f.convex?' good':' bad');
      let g=PG(f.p,`fill="#6366f1" fill-opacity=".14" stroke="${C.ln}" stroke-width="2.6" stroke-linejoin="round"`);
      if(done)f.rf.forEach(q=>{g+=DOT(q,5,C.no)});
      return `<div class="g8card${ok}"><div class="g8cn">${f.n}</div>${svg(100,76,g,130)}<div class="g8btns">`+
        (!done?`<button class="g8mini" data-i="${i}" data-a="1">محدب</button><button class="g8mini" data-i="${i}" data-a="0">مقعر</button>`
        :`<div class="g8why">${a===f.convex?'✓ درست!':'✗ نه!'} ${f.convex?'هیچ زاویهٔ بزرگ‌تر از ۱۸۰° ندارد؛ محدب است.':'یک (یا چند) زاویهٔ بزرگ‌تر از ۱۸۰° دارد؛ مقعر (کاو) است.'}</div>`)+`</div></div>`;
    }).join('');
    const d=ans.filter(x=>x!==null).length,r=ans.filter((x,i)=>x===F[i].convex).length;
    sc.textContent=d?`${FA(r)} پاسخ درست از ${FA(d)} پاسخ`+(d===F.length?(r===F.length?' — عالی! 🌟':' — توضیح شکل‌های غلط را دوباره بخوان.'):''):'';
    box.querySelectorAll('button[data-i]').forEach(b=>b.onclick=()=>{ans[+b.dataset.i]=b.dataset.a==='1';draw()});
  }
  draw();
};

/* ---------- ۷) تبدیل‌های هندسی روی شبکه (مختصات ریاضی: y رو به بالا) ---------- */
W.trans=function(el){
  const S=[[1,2],[3,2],[3,3],[2,3],[2,5],[1,5]],M=9,K=28,H=M/2;
  const TR={
    t:{n:'انتقال (۵ واحد راست، ۱ واحد بالا)',f:p=>[p[0]+5,p[1]+1],d:'هر نقطه به یک اندازه و در یک جهت جابه‌جا می‌شود؛ شکل نه می‌چرخد نه برمی‌گردد.'},
    r1:{n:'دوران ۹۰° پادساعتگرد',f:p=>[M-p[1],p[0]],d:'شکل دور مرکز (نقطهٔ زرد) می‌چرخد. ضلع‌ها و زاویه‌ها همان می‌مانند.',c:1},
    r2:{n:'دوران ۹۰° ساعتگرد',f:p=>[p[1],M-p[0]],d:'جهت چرخش برعکس دورانِ قبلی است.',c:1},
    r3:{n:'دوران ۱۸۰°',f:p=>[M-p[0],M-p[1]],d:'نیم‌دور: هر نقطه با مرکز و قرینه‌اش روی یک خط راست قرار دارد.',c:1},
    v:{n:'تقارن نسبت به خط عمودی',f:p=>[M-p[0],p[1]],d:'تصویر آینه‌ای: فاصلهٔ هر نقطه تا خط با فاصلهٔ تصویرش تا خط برابر است.',ax:'v'},
    h:{n:'تقارن نسبت به خط افقی',f:p=>[p[0],M-p[1]],d:'شکل نسبت به خط افقی برمی‌گردد.',ax:'h'}
  };
  let cur='t';
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 شکل (آبی) را تبدیل کن</div>
  <p class="g8s">یک تبدیل را انتخاب کن؛ شکل سبز تصویر است. نقطهٔ صورتی، یک رأس مشخص است تا ببینی کجا رفته.</p>
  <div class="g8chips">${Object.keys(TR).map(k=>`<button class="g8mini" data-k="${k}">${TR[k].n}</button>`).join('')}</div>
  <div id="g7xv"></div><div class="g8info" id="g7xi" aria-live="polite"></div></div>`;
  const X=p=>p[0]*K+4,Y=p=>(M-p[1])*K+4,pt=p=>[X(p),Y(p)];
  function draw(){
    const t=TR[cur],img=S.map(t.f),sz=M*K+8;
    let g='';
    for(let i=0;i<=M;i++)g+=L([4+i*K,4],[4+i*K,4+M*K],'stroke="#334155" stroke-width="1"')+L([4,4+i*K],[4+M*K,4+i*K],'stroke="#334155" stroke-width="1"');
    if(t.ax==='v')g+=L(pt([H,0]),pt([H,M]),`stroke="${C.am}" stroke-width="2.5" stroke-dasharray="7 5"`);
    if(t.ax==='h')g+=L(pt([0,H]),pt([M,H]),`stroke="${C.am}" stroke-width="2.5" stroke-dasharray="7 5"`);
    g+=PG(S.map(pt),`fill="${C.ln}" fill-opacity=".3" stroke="${C.ln}" stroke-width="2.5" stroke-linejoin="round"`)+
       PG(img.map(pt),`fill="${C.ok}" fill-opacity=".3" stroke="${C.ok}" stroke-width="2.5" stroke-linejoin="round"`)+
       DOT(pt(S[0]),5,C.pk)+DOT(pt(img[0]),5,C.pk);
    if(t.c)g+=DOT(pt([H,H]),6,C.am);
    el.querySelector('#g7xv').innerHTML=svg(sz,sz,g,300);
    el.querySelector('#g7xi').innerHTML=`<b style="color:#fbbf24">${t.n}</b><br>${t.d}<br><span class="g8hint">اندازهٔ ضلع‌ها و زاویه‌ها تغییر نکرده؛ دو شکل هم‌نهشت‌اند.</span>`;
    el.querySelectorAll('button[data-k]').forEach(b=>{b.style.borderColor=b.dataset.k===cur?'#fbbf24':'';b.onclick=()=>{cur=b.dataset.k;draw()}});
  }
  draw();
};

/* ---------- ۲) مقایسه و جمع پاره‌خط‌ها ---------- */
W.seg=function(el){
  let mid=false;
  const sl=(id,nm,v)=>`<div class="g8ctl"><label>طول <bdi dir="ltr">${nm}</bdi>: <b class="g8val" id="${id}v"></b></label><input type="range" min="1" max="8" value="${v}" id="${id}" aria-label="طول ${nm}"></div>`;
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 پاره‌خط‌ها را جمع و تفریق کن</div>
  <p class="g8s">طول سه پاره‌خط را عوض کن؛ جمع‌ها، مقایسه و نقطهٔ وسط همان لحظه حساب می‌شود.</p>
  ${sl('g7sa','AB',3)}${sl('g7sb','BC',5)}${sl('g7sc','CD',4)}
  <div class="g8chips"><button class="g8mini" data-k="m">نقطهٔ وسط <bdi dir="ltr">AD</bdi></button></div>
  <div id="g7sv"></div><div class="g8info" id="g7si" aria-live="polite"></div></div>`;
  const ra=el.querySelector('#g7sa'),rb=el.querySelector('#g7sb'),rc=el.querySelector('#g7sc'),btn=el.querySelector('button[data-k]');
  function draw(){
    const a=+ra.value,b=+rb.value,c=+rc.value,t=a+b+c,K=14.5,x0=26,y=46;
    el.querySelector('#g7sav').textContent=FA(a);el.querySelector('#g7sbv').textContent=FA(b);el.querySelector('#g7scv').textContent=FA(c);
    const pts=[0,a,a+b,t],P=pts.map(v=>x0+v*K),vals=[a,b,c],cols=[C.ln,C.ok,C.pk];
    let g=L([P[0],y],[P[3],y],`stroke="${C.mu}" stroke-width="2"`);
    for(let i=0;i<3;i++)g+=L([P[i],y],[P[i+1],y],`stroke="${cols[i]}" stroke-width="6"`);
    const reps=[];vals.forEach(v=>{if(vals.filter(x=>x===v).length>1&&!reps.includes(v))reps.push(v)});
    for(let i=0;i<3;i++){
      const k=reps.indexOf(vals[i])+1,m=(P[i]+P[i+1])/2;
      for(let j=0;j<k;j++){const x=m+(j-(k-1)/2)*6;g+=L([x-3,y+9],[x+3,y-9],`stroke="${C.tx}" stroke-width="2"`)}
      g+=T([m,y+22],FA(vals[i]),`fill="${cols[i]}" font-size="13" font-weight="700"`);
    }
    for(let i=0;i<4;i++)g+=DOT([P[i],y],5.5,C.am)+T([P[i],y-20],LET[i],`fill="${C.tx}" font-size="15" font-weight="700"`);
    const row=(y0,i,j,lab,col)=>L([P[i],y0],[P[j],y0],`stroke="${col}" stroke-width="2"`)+L([P[i],y0-5],[P[i],y0+5],`stroke="${col}" stroke-width="2"`)+L([P[j],y0-5],[P[j],y0+5],`stroke="${col}" stroke-width="2"`)+T([(P[i]+P[j])/2,y0+14],lab,`fill="${col}" font-size="12" font-weight="700"`);
    g+=row(y+50,0,2,'AC = '+FA(a+b),C.mu)+row(y+78,1,3,'BD = '+FA(b+c),C.mu)+row(y+106,0,3,'AD = '+FA(t),C.am);
    if(mid){const mx=x0+t/2*K;g+=L([mx,y-6],[mx,y+112],`stroke="${C.no}" stroke-width="1.5" stroke-dasharray="4 3"`)+DOT([mx,y],5.5,C.no)+T([mx,y-34],'M',`fill="${C.no}" font-size="15" font-weight="700"`)}
    el.querySelector('#g7sv').innerHTML=svg(400,176,g);
    const items=[['AB',a],['BC',b],['CD',c]].sort((p,q)=>q[1]-p[1]);
    const cmp=items.map((p,i)=>(i?(p[1]===items[i-1][1]?' = ':' > '):'')+p[0]).join('');
    let h=`<bdi dir="ltr">AC = AB + BC = ${FA(a)} + ${FA(b)} = <b style="color:#fbbf24">${FA(a+b)}</b></bdi><br>`+
      `<bdi dir="ltr">BD = BC + CD = ${FA(b)} + ${FA(c)} = <b style="color:#fbbf24">${FA(b+c)}</b></bdi><br>`+
      `<bdi dir="ltr">AD = AB + BC + CD = <b style="color:#fbbf24">${FA(t)}</b></bdi><br>`+
      `<bdi dir="ltr">AD − CD = ${FA(t)} − ${FA(c)} = ${FA(t-c)} = AC ✓</bdi><br>`+
      `مقایسه: <bdi dir="ltr"><b style="color:#fbbf24">${cmp}</b></bdi>`;
    if(mid){
      const x=t/2,idx=pts.indexOf(x);let where='';
      if(idx>0&&idx<3)where=`درست روی نقطهٔ <bdi dir="ltr">${LET[idx]}</bdi>`;
      else for(let i=0;i<3;i++)if(x>pts[i]&&x<pts[i+1])where=`روی پاره‌خط <bdi dir="ltr">${LET[i]}${LET[i+1]}</bdi>`;
      h+=`<br><bdi dir="ltr">AM = MD = AD ÷ ۲ = ${FA(t)} ÷ ۲ = <b style="color:#f87171">${num(x)}</b></bdi><br><span class="g8hint">نقطهٔ وسط ${where} قرار دارد.</span>`;
    }
    el.querySelector('#g7si').innerHTML=h;
    btn.style.borderColor=mid?'#fbbf24':'';
  }
  ra.oninput=rb.oninput=rc.oninput=draw;
  btn.onclick=()=>{mid=!mid;draw()};
  draw();
};

/* ---------- ۸) هم‌نهشتی: اجزای متناظر دو مثلث ---------- */
W.cong=function(el){
  const T1=[[0,0],[6,0],[2.25,Math.sqrt(10.9375)]],K=26,NM2='PQR';
  const parts={A:{t:'a',i:0},B:{t:'a',i:1},C:{t:'a',i:2},AB:{t:'s',i:0,j:1},BC:{t:'s',i:1,j:2},CA:{t:'s',i:2,j:0}};
  let sel='AB',mir=false;
  el.innerHTML=`<div class="g8w"><div class="g8h">🧪 اجزای متناظر در دو مثلث هم‌نهشت</div>
  <p class="g8s">یک جزء را انتخاب کن؛ جزء متناظرش در مثلث دوم هم پررنگ می‌شود. با «قرینه کن» مثلث دوم برمی‌گردد.</p>
  <div class="g8chips">${Object.keys(parts).map(k=>`<button class="g8mini" data-k="${k}">${parts[k].t==='a'?'زاویهٔ ':'ضلع '}<bdi dir="ltr">${k}</bdi></button>`).join('')}<button class="g8mini" data-m="1">🔁 مثلث دوم را قرینه کن</button></div>
  <div id="g7kv"></div><div class="g8info" id="g7ki" aria-live="polite"></div></div>`;
  const ctr=pts=>{const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;return pts.map(p=>[p[0]-cx,p[1]-cy])};
  const len=(P,i,j)=>Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1]);
  const ang=(P,i)=>{const U=P[(i+1)%3],V=P[(i+2)%3],O=P[i],ux=U[0]-O[0],uy=U[1]-O[1],vx=V[0]-O[0],vy=V[1]-O[1];return Math.acos(Math.max(-1,Math.min(1,(ux*vx+uy*vy)/(Math.hypot(ux,uy)*Math.hypot(vx,vy)))))/RD};
  const arc=(V,U,Q,r)=>{const a1=Math.atan2(U[1]-V[1],U[0]-V[0]),a2=Math.atan2(Q[1]-V[1],Q[0]-V[0]);let d=a2-a1;while(d>Math.PI)d-=2*Math.PI;while(d<=-Math.PI)d+=2*Math.PI;
    const s=[V[0]+r*Math.cos(a1),V[1]+r*Math.sin(a1)],e=[V[0]+r*Math.cos(a2),V[1]+r*Math.sin(a2)];
    return `<path d="M${f2(V[0])},${f2(V[1])} L${f2(s[0])},${f2(s[1])} A${r},${r} 0 0 ${d>0?1:0} ${f2(e[0])},${f2(e[1])} Z" fill="${C.am}" fill-opacity=".4" stroke="${C.am}" stroke-width="2"/>`};
  function draw(){
    const th=(mir?-25:25)*RD,co=Math.cos(th),si=Math.sin(th);
    const M1=ctr(T1),M2=ctr(T1.map(p=>{const x=mir?-p[0]:p[0],y=p[1];return[x*co-y*si,x*si+y*co]}));
    const scr=(M,cx)=>M.map(p=>[cx+p[0]*K,105-p[1]*K]),S1=scr(M1,115),S2=scr(M2,325);
    let g='';
    [[S1,C.ln,'ABC'],[S2,C.ok,NM2]].forEach(([S,col,nm])=>{
      g+=PG(S,`fill="${col}" fill-opacity=".18" stroke="${col}" stroke-width="2.5" stroke-linejoin="round"`);
      const gx=(S[0][0]+S[1][0]+S[2][0])/3,gy=(S[0][1]+S[1][1]+S[2][1])/3;
      const pr=parts[sel];
      if(pr.t==='s')g+=L(S[pr.i],S[pr.j],`stroke="${C.am}" stroke-width="6" stroke-linecap="round"`);
      else g+=arc(S[pr.i],S[(pr.i+1)%3],S[(pr.i+2)%3],22);
      S.forEach((v,i)=>{const dx=v[0]-gx,dy=v[1]-gy,n=Math.hypot(dx,dy)||1;g+=DOT(v,4,col)+T([v[0]+dx/n*15,v[1]+dy/n*15],nm[i],`fill="${C.tx}" font-size="15" font-weight="700"`)});
    });
    g+=T([220,105],'≅',`fill="${C.mu}" font-size="26" font-weight="700"`);
    el.querySelector('#g7kv').innerHTML=svg(440,210,g,460);
    const pr=parts[sel];let ln;
    if(pr.t==='s'){
      const n1='ABC'[pr.i]+'ABC'[pr.j],n2=NM2[pr.i]+NM2[pr.j],l1=len(M1,pr.i,pr.j),l2=len(M2,pr.i,pr.j);
      ln=`<bdi dir="ltr">${n1} = <b style="color:#fbbf24">${num(l1)}</b></bdi> و <bdi dir="ltr">${n2} = <b style="color:#fbbf24">${num(l2)}</b></bdi> ← ${Math.abs(l1-l2)<1e-9?'برابرند ✓':'برابر نیستند ✗'}`;
    }else{
      const a1=ang(M1,pr.i),a2=ang(M2,pr.i);
      ln=`زاویهٔ <bdi dir="ltr">${'ABC'[pr.i]}</bdi> = <b style="color:#fbbf24">${DEG(a1)}</b> و زاویهٔ <bdi dir="ltr">${NM2[pr.i]}</bdi> = <b style="color:#fbbf24">${DEG(a2)}</b> ← ${Math.abs(a1-a2)<1e-9?'برابرند ✓':'برابر نیستند ✗'}`;
    }
    el.querySelector('#g7ki').innerHTML=`<bdi dir="ltr">ABC ≅ PQR</bdi> &nbsp;( <bdi dir="ltr">A↔P ، B↔Q ، C↔R</bdi> )<br>${ln}<br><span class="g8hint">${mir?'مثلث دوم قرینه شده (تقارن)؛ رأس‌هایش برعکس دیده می‌شوند ولی اندازه‌ها هنوز برابرند.':'مثلث دوم فقط جابه‌جا و چرخیده است (انتقال و دوران)؛ اندازه‌ها تغییر نکرده‌اند.'}</span>`;
    el.querySelectorAll('button[data-k]').forEach(b=>b.style.borderColor=b.dataset.k===sel?'#fbbf24':'');
    el.querySelector('button[data-m]').style.borderColor=mir?'#fbbf24':'';
  }
  el.querySelectorAll('button[data-k]').forEach(b=>b.onclick=()=>{sel=b.dataset.k;draw()});
  el.querySelector('button[data-m]').onclick=()=>{mir=!mir;draw()};
  draw();
};

function mountAll(root){(root||document).querySelectorAll('[data-g7]:not([data-m])').forEach(el=>{
  el.setAttribute('data-m','1');const f=W[el.dataset.g7];if(f)try{f(el)}catch(e){console.error(e)}})}
window.G7C4={W,mount:mountAll};
new MutationObserver(()=>mountAll(document)).observe(document.documentElement,{childList:true,subtree:true});
mountAll(document);
})();
