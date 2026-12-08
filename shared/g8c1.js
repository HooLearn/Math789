/* ============================================================
   ریاضی هشتم — فصل ۱ (عددهای صحیح و گویا): ابزارهای تعاملی
   g8-c1/index.html بعد از نمایش هر درس G8C1.mount(detail, شمارهٔ درس) را صدا می‌زند.
   ============================================================ */
(function(){
'use strict';
const FA=s=>String(s).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const NORM=s=>String(s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[−–—]/g,'-').replace(/٫/g,'.').replace(/÷/g,'/').trim();
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a||1};
const Q=(n,d=1)=>{if(d<0){n=-n;d=-d}const g=gcd(n,d);return {n:n/g,d:d/g}};
const qadd=(a,b)=>Q(a.n*b.d+b.n*a.d,a.d*b.d),qmul=(a,b)=>Q(a.n*b.n,a.d*b.d),qneg=a=>Q(-a.n,a.d);
const qinv=a=>a.n===0?null:Q(a.d,a.n),val=a=>a.n/a.d;
const fmtQ=a=>a.d===1?FA(a.n).replace('-','−'):(a.n<0?'−':'')+FA(Math.abs(a.n))+'/'+FA(a.d);
const fmtMixed=a=>{if(a.d===1||Math.abs(a.n)<a.d)return fmtQ(a);const w=Math.floor(Math.abs(a.n)/a.d),r=Math.abs(a.n)%a.d;return (a.n<0?'−':'')+FA(w)+' '+FA(r)+'/'+FA(a.d)};
/* ورودی: عدد صحیح، اعشاری، کسر، مخلوط (مثل −2 3/5) */
function parseQ(str){
  const s=NORM(str);let m;
  if((m=s.match(/^(-?)(\d+)\s+(\d+)\/(\d+)$/))&&+m[4]!==0){const v=qadd(Q(+m[2]),Q(+m[3],+m[4]));return m[1]?qneg(v):v}
  if((m=s.match(/^(-?\d+)\/(-?\d+)$/))&&+m[2]!==0)return Q(+m[1],+m[2]);
  if((m=s.match(/^(-?)(\d+)\.(\d{1,6})$/))){const v=Q(+(m[2]+m[3]),Math.pow(10,m[3].length));return m[1]?qneg(v):v}
  if((m=s.match(/^-?\d+$/)))return Q(+s);
  return null;
}
const COL={am:'#fbbf24',ok:'#34d399',no:'#f87171',bl:'#818cf8',pk:'#f472b6',mu:'#94a3b8'};
const svg=(w,h,i)=>`<svg viewBox="0 0 ${w} ${h}" style="display:block;width:100%;max-width:440px;margin:8px auto;background:#0f1a30;border-radius:12px" xmlns="http://www.w3.org/2000/svg" role="img">${i}</svg>`;
const txt=(x,y,t,c,fs,w)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${fs||12}" fill="${c||'#e2e8f0'}" font-weight="${w||400}" style="unicode-bidi:plaintext">${t}</text>`;
const inp=(k,v,w)=>`<input class="g1in" data-k="${k}" value="${v}" inputmode="text" autocomplete="off" style="width:${w||90}px" aria-label="ورودی">`;
const box=(title,desc,body)=>`<div class="g1w"><div class="g1h">🧪 ${title}</div>${desc?`<p class="g1s">${desc}</p>`:''}${body}</div>`;
const css=`
.g1w{background:rgba(99,102,241,.08);border:1px dashed rgba(99,102,241,.45);border-radius:14px;padding:14px;margin:16px 0}
.g1h{font-weight:800;color:#c4b5fd;margin-bottom:4px}.g1s{color:#94a3b8;font-size:.92rem;margin:4px 0 8px;line-height:1.9}
.g1row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:center;margin:8px 0}
.g1in{font:inherit;direction:ltr;text-align:center;background:#0f1a30;color:#f1f5f9;border:1px solid #2a3f5f;border-radius:10px;padding:6px 8px}
.g1in:focus-visible,.g1b:focus-visible{outline:3px solid #fbbf24;outline-offset:2px}
.g1b{font:inherit;font-size:.9rem;font-weight:600;color:#f1f5f9;background:#1b2c47;border:2px solid #2a3f5f;border-radius:12px;padding:5px 12px;cursor:pointer}
.g1b.on{background:linear-gradient(135deg,#6366f1,#ec4899);border-color:transparent}
.g1i{margin:8px 0;line-height:2;font-size:.95rem}.g1good{color:#4ade80}.g1bad{color:#f87171}.g1hint{color:#94a3b8;font-size:.88rem}
.g1t{display:inline-block;border:2px solid #2a3f5f;border-radius:10px;padding:1px 10px;margin:3px;color:#94a3b8;font-size:.88rem}.g1t.on{border-color:#10b981;color:#d1fae5;background:rgba(16,185,129,.18)}
.g1sl{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.g1sl span{min-width:120px}.g1sl input{flex:1 1 150px;accent-color:#a855f7}
.g1m{direction:ltr;unicode-bidi:isolate;display:inline-block}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* محور عددی: ticks از lo تا hi، نقطه‌ها [{x,c,t}] */
function line(lo,hi,pts,opt){
  opt=opt||{};const W=440,pad=26,X=v=>pad+(v-lo)/(hi-lo)*(W-2*pad);let s=`<line x1="${pad-8}" y1="62" x2="${W-pad+8}" y2="62" stroke="#64748b" stroke-width="2"/>`;
  const stp=(hi-lo)>16?(hi-lo)>30?5:2:1;for(let v=Math.ceil(lo);v<=hi;v++)if(v%stp===0)s+=`<line x1="${X(v)}" y1="56" x2="${X(v)}" y2="68" stroke="${v===0?'#e2e8f0':'#64748b'}" stroke-width="${v===0?2.5:1.5}"/>`+txt(X(v),84,FA(v).replace('-','−'),v===0?'#e2e8f0':'#94a3b8',11);
  (opt.arrows||[]).forEach(a=>{const y=44-(a.lvl||0)*14,x1=X(a.from),x2=X(a.to);s+=`<path d="M${x1},${y+14} Q${(x1+x2)/2},${y-14} ${x2},${y+14}" fill="none" stroke="${a.c}" stroke-width="2.5" marker-end="url(#ah)"/>`});
  pts.forEach(p=>{s+=`<circle cx="${X(p.x)}" cy="62" r="6" fill="${p.c}"/>`+(p.t?txt(X(p.x),p.up?40:104,p.t,p.c,12,700):'')});
  return svg(W,112,`<defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#e2e8f0"/></marker></defs>`+s);
}
const W={};

/* ۱) دسته‌بندی عددها + شمارش صحیح بین دو عدد */
W[1]=function(el){
  el.innerHTML=box('امتحان کن: این عدد در کدام مجموعه‌هاست؟','هر عددی بنویس (مثل <span class="g1m">−2 3/5</span> ، <span class="g1m">7/4</span> ، <span class="g1m">0.25</span> ، <span class="g1m">−6</span>). جای آن روی محور و مجموعه‌هایش را می‌بینی.',
   `<div class="g1row">${inp('a','−2 3/5',110)}</div><div class="g1f"></div><div class="g1i g1a"></div>
    <hr style="border:0;border-top:1px solid #2a3f5f;margin:10px 0"><p class="g1s">چند عدد صحیح بین این دو عدد هست؟</p>
    <div class="g1row">${inp('b','−2 7/8',90)}<span>و</span>${inp('c','4 1/3',90)}</div><div class="g1i g1b2"></div>`);
  const A=el.querySelector('[data-k=a]');
  function d1(){
    const v=parseQ(A.value),o=el.querySelector('.g1a');
    if(!v){o.innerHTML='<span class="g1bad">عدد معتبر بنویس (مثلاً <span class="g1m">−3/4</span> یا <span class="g1m">2.5</span>).</span>';el.querySelector('.g1f').innerHTML='';return}
    const x=val(v),isInt=v.d===1,sets=[['طبیعی',isInt&&x>=1],['حسابی',isInt&&x>=0],['صحیح',isInt],['گویا',true]];
    const lo=Math.floor(Math.min(x,0))-1,hi=Math.ceil(Math.max(x,0))+1,L=Math.max(lo,-8),H=Math.min(hi,8);
    el.querySelector('.g1f').innerHTML=line(L,H,[{x:Math.max(L,Math.min(H,x)),c:COL.am,t:fmtMixed(v),up:true}]);
    o.innerHTML=sets.map(s=>`<span class="g1t ${s[1]?'on':''}">${s[1]?'✓':'✗'} ${s[0]}</span>`).join('')+
      `<br>${fmtMixed(v)} = <span class="g1m">${fmtQ(v)}</span> ≈ <span class="g1m">${FA((Math.round(x*1000)/1000).toString().replace('-','−').replace('.','٫'))}</span>`+(Math.abs(x)>8?'<div class="g1hint">(روی محور فقط از <span class="g1m">−۸</span> تا <span class="g1m">۸</span> دیده می‌شود.)</div>':'');
  }
  function d2(){
    const p=parseQ(el.querySelector('[data-k=b]').value),q=parseQ(el.querySelector('[data-k=c]').value),o=el.querySelector('.g1b2');
    if(!p||!q){o.innerHTML='<span class="g1bad">دو عدد معتبر بنویس.</span>';return}
    let a=val(p),b=val(q);if(a>b)[a,b]=[b,a];const ints=[];for(let k=Math.floor(a);k<=Math.ceil(b);k++)if(k>a&&k<b)ints.push(k);
    o.innerHTML=`عددهای صحیح بین ${fmtMixed(a===val(p)?p:q)} و ${fmtMixed(a===val(p)?q:p)}: ${ints.length?'<span class="g1m">'+ints.map(k=>FA(k).replace('-','−')).join('، ')+'</span>':'هیچ'}<br>تعداد: <b style="color:#fbbf24">${FA(ints.length)}</b>`+
      (Number.isInteger(a)||Number.isInteger(b)?'<div class="g1hint">«بین» یعنی خود دو سر بازه حساب نمی‌شوند.</div>':'');
  }
  A.oninput=d1;el.querySelectorAll('[data-k=b],[data-k=c]').forEach(i=>i.oninput=d2);d1();d2();
};

/* ۲) قرینه و معکوس */
W[2]=function(el){
  el.innerHTML=box('امتحان کن: قرینه و معکوس','یک عدد بنویس و هر چهار حالت را ببین. <span class="g1m">قرینه: جمع با عدد = ۰ · معکوس: ضرب در عدد = ۱</span>','<div class="g1row">'+inp('a','−3/7',100)+'</div><div class="g1i"></div>');
  const A=el.querySelector('[data-k=a]'),o=el.querySelector('.g1i');
  function d(){
    const v=parseQ(A.value);if(!v){o.innerHTML='<span class="g1bad">عدد معتبر بنویس.</span>';return}
    const neg=qneg(v),inv=qinv(v);
    let h=`<div>عدد: <b>${fmtMixed(v)}</b></div><div>قرینه: <b style="color:#818cf8">${fmtMixed(neg)}</b> <span class="g1hint">(<span class="g1m">${fmtQ(v)} + ${fmtQ(neg).startsWith('−')?'('+fmtQ(neg)+')':fmtQ(neg)} = ۰</span>)</span></div>`;
    if(inv){h+=`<div>معکوس: <b style="color:#34d399">${fmtMixed(inv)}</b> <span class="g1hint">(<span class="g1m">${fmtQ(v)} × ${fmtQ(inv).startsWith('−')?'('+fmtQ(inv)+')':fmtQ(inv)} = ۱</span>)</span></div>
      <div>قرینهٔ معکوس: <b>${fmtMixed(qneg(inv))}</b> · معکوسِ قرینه: <b>${fmtMixed(qinv(neg))}</b> <span class="g1hint">(همیشه با هم برابرند)</span></div>`;
      if(v.n===1&&v.d===1||v.n===-1&&v.d===1)h+='<div class="g1hint">۱ و <span class="g1m">−۱</span> تنها عددهایی‌اند که با معکوس خودشان برابرند.</div>';
      if(v.n*v.n===v.d*v.d*0&&false)h+='';
    }else h+='<div class="g1bad">۰ معکوس ندارد (هیچ عددی ضرب در ۰ برابر ۱ نمی‌شود).</div>';
    o.innerHTML=h;
  }
  A.oninput=d;d();
};

/* ۳) جمع و تفریق روی محور */
W[3]=function(el){
  let a=3,b=-5,op='+';
  el.innerHTML=box('امتحان کن: جمع و تفریق روی محور','از عدد اول شروع می‌کنیم. جمع با عدد مثبت = حرکت به راست، با عدد منفی = حرکت به چپ. تفریق را به «جمع با قرینه» تبدیل می‌کنیم.',
   `<div class="g1row"><button class="g1b on" data-op="+">جمع</button><button class="g1b" data-op="-">تفریق</button></div>
    <div class="g1sl"><span>عدد اول: <b data-v="a" style="color:#fbbf24"></b></span><input type="range" data-k="a" min="-9" max="9" value="3"></div>
    <div class="g1sl"><span>عدد دوم: <b data-v="b" style="color:#f472b6"></b></span><input type="range" data-k="b" min="-9" max="9" value="-5"></div>
    <div class="g1f"></div><div class="g1i"></div>`);
  const S=n=>FA(n).replace('-','−'),P=n=>n<0?'('+S(n)+')':S(n);
  function d(){
    el.querySelector('[data-v=a]').innerHTML='<bdi dir="ltr">'+S(a)+'</bdi>';el.querySelector('[data-v=b]').innerHTML='<bdi dir="ltr">'+S(b)+'</bdi>';
    const m=op==='+'?b:-b,res=a+m;
    el.querySelector('.g1f').innerHTML=line(-(Math.max(Math.abs(a),Math.abs(res),5)+1),Math.max(Math.abs(a),Math.abs(res),5)+1,[{x:a,c:COL.am,t:S(a),up:true},{x:res,c:COL.ok,t:S(res)}],{arrows:[{from:a,to:res,c:COL.pk}]}).replace('M ','M ');
    let h=`<div class="g1m">${S(a)} ${op==='+'?'+':'−'} ${P(b)} ${op==='-'?'= '+S(a)+' + '+P(m)+' ':''}= <b style="color:#34d399">${S(res)}</b></div>`;
    h+=`<div class="g1hint">${m>=0?`عدد ${m===0?'صفر':'مثبت'} اضافه می‌کنیم: ${S(Math.abs(m))} واحد به راست.`:`عدد منفی اضافه می‌کنیم: ${S(Math.abs(m))} واحد به چپ.`}</div>`;
    if((a>0&&m>0)||(a<0&&m<0))h+=`<div class="g1hint">هم‌علامت‌اند: قدرمطلق‌ها را جمع کن و علامت مشترک را بگذار: <span class="g1m">${S(Math.abs(a))} + ${S(Math.abs(m))} = ${S(Math.abs(a)+Math.abs(m))}</span></div>`;
    else if(a!==0&&m!==0)h+=`<div class="g1hint">مختلف‌العلامت‌اند: قدرمطلق‌ها را از هم کم کن و علامت عدد بزرگ‌تر (از نظر قدرمطلق) را بگذار: <span class="g1m">${S(Math.max(Math.abs(a),Math.abs(m)))} − ${S(Math.min(Math.abs(a),Math.abs(m)))} = ${S(Math.abs(Math.abs(a)-Math.abs(m)))}</span></div>`;
    el.querySelector('.g1i').innerHTML=h;
  }
  el.querySelectorAll('[data-op]').forEach(x=>x.onclick=()=>{op=x.dataset.op;el.querySelectorAll('[data-op]').forEach(y=>y.classList.toggle('on',y===x));d()});
  el.querySelector('[data-k=a]').oninput=e=>{a=+e.target.value;d()};el.querySelector('[data-k=b]').oninput=e=>{b=+e.target.value;d()};d();
};

/* ۴) ضرب و تقسیم کسرها با گام‌ها */
W[4]=function(el){
  let op='×';
  el.innerHTML=box('امتحان کن: ضرب و تقسیم دو عدد','دو عدد (صحیح، کسر یا اعشاری) بنویس. گام‌های حل را می‌بینی: ابتدا علامت، بعد حاصل. در تقسیم، ضرب در معکوس می‌کنیم.',
   `<div class="g1row"><button class="g1b on" data-op="×">ضرب ×</button><button class="g1b" data-op="÷">تقسیم ÷</button></div>
    <div class="g1row">${inp('a','2/3',80)}<b data-v="op">×</b>${inp('b','−4/9',80)}</div><div class="g1i"></div>
    <hr style="border:0;border-top:1px solid #2a3f5f;margin:10px 0"><div class="g1sl"><span>تعداد عامل‌های منفی: <b data-v="neg" style="color:#fbbf24"></b></span><input type="range" data-k="neg" min="0" max="9" value="3"></div><div class="g1i g1sg"></div>`);
  function d(){
    const a=parseQ(el.querySelector('[data-k=a]').value),b=parseQ(el.querySelector('[data-k=b]').value),o=el.querySelector('.g1i');
    el.querySelector('[data-v=op]').textContent=op;
    if(!a||!b){o.innerHTML='<span class="g1bad">دو عدد معتبر بنویس.</span>'}
    else if(op==='÷'&&b.n===0){o.innerHTML='<span class="g1bad">تقسیم بر صفر تعریف نشده است.</span>'}
    else{
      const second=op==='÷'?qinv(b):b,r=qmul(a,second),neg=(a.n<0)!==(b.n<0)&&a.n!==0&&b.n!==0;
      let h='';
      h+=`<div>علامت: ${a.n===0?'یکی صفر است ⇒ حاصل ۰':neg?'مختلف‌العلامت ⇒ حاصل <b>منفی</b>':'هم‌علامت ⇒ حاصل <b>مثبت</b>'}</div>`;
      if(op==='÷')h+=`<div>تقسیم = ضرب در معکوس: <span class="g1m">${fmtQ(a)} × ${fmtQ(second).startsWith('−')?'('+fmtQ(second)+')':fmtQ(second)}</span></div>`;
      const num_=a.n*second.n,den_=a.d*second.d;
      h+=`<div>صورت‌ها × صورت‌ها، مخرج‌ها × مخرج‌ها: <span class="g1m">${fmtQ(Q(1,1)).length&&''}${FA(num_).replace('-','−')}/${FA(den_)}</span> ${gcd(num_,den_)>1?`⇒ ساده: <span class="g1m">${fmtQ(r)}</span>`:''}</div>`;
      h+=`<div>جواب: <b style="color:#34d399;font-size:1.15em" class="g1m">${fmtQ(r)}</b> ${r.d>1?`<span class="g1hint">(= <span class="g1m">${fmtMixed(r)}</span>)</span>`:''}</div>`;
      o.innerHTML=h;
    }
    const n=+el.querySelector('[data-k=neg]').value;el.querySelector('[data-v=neg]').textContent=FA(n);
    el.querySelector('.g1sg').innerHTML=`حاصل‌ضرب عددهایی که ${FA(n)} تایشان منفی است: <b style="color:${n%2?'#f87171':'#34d399'}">${n%2?'منفی':'مثبت'}</b> <span class="g1hint">(تعداد فرد منفی ⇒ منفی؛ تعداد زوج ⇒ مثبت)</span>`;
  }
  el.querySelectorAll('[data-op]').forEach(x=>x.onclick=()=>{op=x.dataset.op;el.querySelectorAll('[data-op]').forEach(y=>y.classList.toggle('on',y===x));d()});
  el.querySelectorAll('input').forEach(i=>i.oninput=d);d();
};

/* ۵) محاسبهٔ گام‌به‌گام با ترتیب عملیات */
function tokenize(s){
  s=NORM(s).replace(/\*/g,'×').replace(/[:\/]/g,'÷').replace(/\s+/g,'');
  const t=[];let i=0;
  while(i<s.length){
    const c=s[i];
    if(/\d/.test(c)){let j=i;while(j<s.length&&/[\d.]/.test(s[j]))j++;t.push({k:'n',v:parseQ(s.slice(i,j))});i=j}
    else if('+-×÷^()'.includes(c)){t.push({k:c==='-'?'+-':c,c});i++}
    else return null;
  }
  // منفی یکانی: '-' بعد از '(' یا اول یا عملگر
  const o=[];for(let j=0;j<t.length;j++){
    const x=t[j];
    if(x.k==='+-'){const prev=o[o.length-1];const un=!prev||['(','+','-','×','÷','^'].includes(prev.k);
      if(un){const nx=t[j+1];if(nx&&nx.k==='n'){o.push({k:'n',v:qneg(nx.v)});j++;continue}if(nx&&nx.k==='('){o.push({k:'n',v:Q(-1)});o.push({k:'×'});continue}return null}
      o.push({k:'-'})}
    else if(x.k==='+')o.push({k:'+'});else o.push(x);
  }
  // اعتبارسنجی: پرانتز متعادل و ترتیب درست عدد/عملگر
  let depth=0,prevNum=false;
  for(const x of o){
    if(x.k==='n'){if(prevNum)return null;prevNum=true}
    else if(x.k==='('){if(prevNum)return null;depth++;prevNum=false}
    else if(x.k===')'){if(!prevNum)return null;depth--;if(depth<0)return null;prevNum=true}
    else{if(!prevNum)return null;prevNum=false}
  }
  if(depth!==0||!prevNum)return null;
  return o;
}
const show=t=>{
  let out='';
  t.forEach((x,i)=>{
    let piece;
    if(x.k==='n'){
      const prev=t[i-1],wrap=x.v.n<0&&t.length>1&&!(prev&&prev.k==='(')&&i>0;
      piece=x.v.n<0?(wrap?'(−'+fmtQ(qneg(x.v))+')':'−'+fmtQ(qneg(x.v))):fmtQ(x.v);
    }else piece=x.k==='-'?'−':x.k;
    const noSpace=x.k===')'||x.k==='^'||(t[i-1]&&(t[i-1].k==='('||t[i-1].k==='^'))||(x.k==='n'&&false);
    out+=(i&&!noSpace?' ':'')+piece;
  });
  return out;
};
function step(t){
  // یافتن عملیات بعدی: داخلی‌ترین پرانتز → توان → × ÷ از چپ → + − از چپ
  let lo=0,hi=t.length;
  const cl=t.findIndex(x=>x.k===')');
  if(cl>=0){let op=cl;while(op>=0&&t[op].k!=='(')op--;
    if(cl-op===2){const r=t.slice();r.splice(op,3,t[op+1]);return {t:r,d:'پرانتز را برمی‌داریم.',at:[op,cl]}}
    lo=op+1;hi=cl}
  const seg=t.slice(lo,hi),find=ks=>{for(let i=0;i<seg.length;i++)if(ks.includes(seg[i].k))return lo+i;return -1};
  let i=find(['^']);
  if(i<0)i=find(['×','÷']);
  if(i<0)i=find(['+','-']);
  if(i<0)return null;
  const a=t[i-1].v,b=t[i+1].v,k=t[i].k;let r,d;
  if(k==='^'){if(b.d!==1||b.n<0||b.n>6)return {err:'در این ابزار توان باید عددی از ۰ تا ۶ باشد.'};r=Q(1);for(let j=0;j<b.n;j++)r=qmul(r,a);d='توان: ابتدا محاسبه می‌شود.'}
  else if(k==='×'){r=qmul(a,b);d='ضرب و تقسیم قبل از جمع و تفریق (از چپ به راست).'}
  else if(k==='÷'){if(b.n===0)return {err:'تقسیم بر صفر!'};r=qmul(a,qinv(b));d='ضرب و تقسیم قبل از جمع و تفریق (از چپ به راست).'}
  else if(k==='+'){r=qadd(a,b);d='جمع و تفریق از چپ به راست.'}
  else{r=qadd(a,qneg(b));d='جمع و تفریق از چپ به راست.'}
  const out=t.slice();out.splice(i-1,3,{k:'n',v:r});return {t:out,d,at:[i-1,i+1]};
}
W[5]=function(el){
  const PRE=['4 × 3^2 + 10 − 4 × 6','11 − 7 × 5 ÷ 35 + 2','6 ÷ 3 × 2','(−8 + 3) × 4 − 12 ÷ (−3)','2 − 3 × (4 − 6)^2'];
  let toks=null,hist=[];
  el.innerHTML=box('امتحان کن: ترتیب انجام عملیات، گام‌به‌گام','ترتیب: ۱) داخل پرانتز ۲) توان ۳) ضرب و تقسیم (از چپ) ۴) جمع و تفریق (از چپ). یک مثال انتخاب کن یا عبارت خودت را بنویس (از <span class="g1m">^</span> برای توان استفاده کن) و «گام بعدی» را بزن.',
   `<div class="g1row">${PRE.map((p,i)=>`<button class="g1b" data-p="${i}">${FA(p).replace(/\^(\d)/g,'^$1')}</button>`).join('')}</div>
    <div class="g1row">${inp('e',PRE[0].replace(/ /g,' '),230)}<button class="g1b" data-act="go">شروع</button><button class="g1b" data-act="nx">گام بعدی ➡</button></div><div class="g1i" aria-live="polite"></div>`);
  const o=el.querySelector('.g1i'),E=el.querySelector('[data-k=e]');
  function draw(msg){
    o.innerHTML=hist.map((h,i)=>`<div class="g1m" style="${i===hist.length-1?'color:#fbbf24;font-weight:700':'color:#cbd5e1'}">${h.s}</div>${h.d?`<div class="g1hint">⬅ ${h.d}</div>`:''}`).join('')+(msg||'');
  }
  function start(){
    toks=tokenize(E.value);hist=[];
    if(!toks||!toks.length){toks=null;draw('<span class="g1bad">عبارت معتبر بنویس (فقط عدد، + − × ÷ ^ و پرانتز).</span>');return}
    hist.push({s:show(toks)});draw();
  }
  function next(){
    if(!toks){start();return}
    if(toks.length===1){draw('<div class="g1good">✓ تمام شد! جواب: <b class="g1m">'+fmtQ(toks[0].v)+'</b></div>');return}
    const r=step(toks);
    if(!r){draw('<span class="g1bad">این عبارت را نمی‌توانم ادامه بدهم؛ پرانتزها و علامت‌ها را بررسی کن.</span>');return}
    if(r.err){draw('<span class="g1bad">'+r.err+'</span>');return}
    toks=r.t;hist[hist.length-1].d=r.d;hist.push({s:show(toks)});
    draw(toks.length===1?'<div class="g1good">✓ جواب: <b class="g1m">'+fmtQ(toks[0].v)+'</b></div>':'');
  }
  el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{E.value=PRE[+b.dataset.p];start()});
  el.querySelector('[data-act=go]').onclick=start;el.querySelector('[data-act=nx]').onclick=next;E.onkeydown=e=>{if(e.key==='Enter')start()};
  start();
};

/* ۶) گرد کردن */
W[6]=function(el){
  el.innerHTML=box('امتحان کن: گرد کردن به نزدیک‌ترین عدد صحیح','عدد را با لغزنده تغییر بده. اگر بخش اعشاری <span class="g1m">۰٫۵</span> یا بیشتر باشد به سمت بزرگ‌تر (دورتر از صفر)، وگرنه به سمت صفر گرد می‌شود.',
   `<div class="g1sl"><span>عدد: <b data-v="x" style="color:#fbbf24"></b></span><input type="range" data-k="x" min="-80" max="80" value="-37"></div><div class="g1f"></div><div class="g1i"></div>`);
  function d(){
    const x=+el.querySelector('[data-k=x]').value/10,r=Math.sign(x)*Math.floor(Math.abs(x)+0.5+1e-9),f=v=>FA(v.toFixed(1)).replace('-','−').replace('.','٫');
    el.querySelector('[data-v=x]').innerHTML='<span class="g1m">'+f(x)+'</span>';
    const fl=Math.floor(x),ce=Math.ceil(x);
    el.querySelector('.g1f').innerHTML=line(-8,8,[{x:x,c:COL.am,t:f(x),up:true},{x:r,c:COL.ok,t:FA(r).replace('-','−')}],{arrows:[{from:x,to:r,c:COL.pk}]});
    el.querySelector('.g1i').innerHTML=`نزدیک‌ترین صحیح‌ها: ${FA(fl).replace('-','−')} و ${FA(ce).replace('-','−')} · <span class="g1m">${f(x)}</span> گرد می‌شود به <b style="color:#34d399">${FA(r).replace('-','−')}</b>`+
      (Math.abs(Math.abs(x)%1-0.5)<1e-9?'<div class="g1hint">دقیقاً وسط است؛ در این کتاب به سمت بزرگ‌تر از نظر قدرمطلق گرد می‌کنیم (<span class="g1m">−۳٫۵ ≈ −۴</span>).</div>':'');
  }
  el.querySelector('[data-k=x]').oninput=d;d();
};

/* ۷) مقایسه و ترتیب */
W[7]=function(el){
  el.innerHTML=box('امتحان کن: عددها را مرتب کن','حداکثر پنج عدد (کسر، اعشاری یا مخلوط) بنویس و با ویرگول جدا کن. اعداد به اعشار تبدیل و روی محور مرتب می‌شوند.',
   `<div class="g1row">${inp('l','−3/4, 0.3, −1/2, 1/4',260)}</div><div class="g1f"></div><div class="g1i"></div>`);
  const I=el.querySelector('[data-k=l]');
  function d(){
    const parts=NORM(I.value.replace(/،/g,',')).split(',').map(x=>x.trim()).filter(Boolean),qs=parts.map(p=>({raw:p,q:parseQ(p)}));
    const o=el.querySelector('.g1i');
    if(!parts.length||qs.some(x=>!x.q)||qs.length>5){o.innerHTML='<span class="g1bad">فقط ۱ تا ۵ عدد معتبر، با ویرگول.</span>';el.querySelector('.g1f').innerHTML='';return}
    qs.sort((a,b)=>val(a.q)-val(b.q));
    const mn=Math.floor(Math.min(...qs.map(x=>val(x.q)),0))-1,mx=Math.ceil(Math.max(...qs.map(x=>val(x.q)),0))+1,L=Math.max(mn,-8),H=Math.min(mx,8),cs=[COL.am,COL.ok,COL.pk,COL.bl,'#fb923c'];
    el.querySelector('.g1f').innerHTML=line(L,H,qs.map((x,i)=>({x:Math.max(L,Math.min(H,val(x.q))),c:cs[i%5],t:fmtQ(x.q),up:i%2===0})));
    o.innerHTML=`از کوچک به بزرگ: <div class="g1m" style="font-size:1.05em;color:#fbbf24">${qs.map(x=>fmtQ(x.q)).join(' &lt; ')}</div><div class="g1hint">هر عدد روی محور از اعدادِ سمت چپش بزرگ‌تر است. ${qs.map(x=>fmtQ(x.q)+' ≈ '+FA((Math.round(val(x.q)*1000)/1000).toString()).replace('-','−').replace('.','٫')).join(' ، ')}</div>`;
  }
  I.oninput=d;d();
};

/* ۸) الگوها: مجموع دنباله و جمع تلسکوپی */
W[8]=function(el){
  el.innerHTML=box('امتحان کن: جمع دنباله را با فرمول پیدا کن','جملهٔ اول، جملهٔ آخر و فاصلهٔ جمله‌ها را بده. فرمول: تعداد جمله‌ها = (آخر − اول) ÷ فاصله + ۱ ، مجموع = (اول + آخر) × تعداد ÷ ۲',
   `<div class="g1row">اول ${inp('f','1',50)} آخر ${inp('l','99',50)} فاصله ${inp('s','2',40)}</div><div class="g1i g1a"></div>
    <hr style="border:0;border-top:1px solid #2a3f5f;margin:10px 0"><p class="g1s">جمع تلسکوپی: <span class="g1m">1/(1×2) + 1/(2×3) + … + 1/(m×(m+1))</span> (هر جمله = <span class="g1m">1/n − 1/(n+1)</span>)</p>
    <div class="g1sl"><span>m = <b data-v="m" style="color:#fbbf24"></b></span><input type="range" data-k="m" min="1" max="30" value="11"></div><div class="g1i g1b2"></div>`);
  function a(){
    const f=parseQ(el.querySelector('[data-k=f]').value),l=parseQ(el.querySelector('[data-k=l]').value),s=parseQ(el.querySelector('[data-k=s]').value),o=el.querySelector('.g1a');
    if(!f||!l||!s||f.d!==1||l.d!==1||s.d!==1||s.n===0||(l.n-f.n)/s.n<0||(l.n-f.n)%s.n!==0||(l.n-f.n)/s.n>5000){o.innerHTML='<span class="g1bad">سه عدد صحیح بنویس به‌طوری که از اول با گام «فاصله» دقیقاً به آخر برسیم (حداکثر ۵۰۰۰ جمله).</span>';return}
    const n=(l.n-f.n)/s.n+1;let br=0;for(let i=0;i<n;i++)br+=f.n+i*s.n;const fo=(f.n+l.n)*n/2,S=x=>FA(x).replace('-','−');
    o.innerHTML=`تعداد جمله‌ها: <span class="g1m">(${S(l.n)} − ${S(f.n).startsWith('−')?'('+S(f.n)+')':S(f.n)}) ÷ ${S(s.n)} + ۱ = <b>${S(n)}</b></span><br>مجموع: <span class="g1m">(${S(f.n)} + ${S(l.n)}) × ${S(n)} ÷ ۲ = <b style="color:#34d399">${S(fo)}</b></span> ${fo===br?'<span class="g1good">✓ (با جمع‌کردن یکی‌یکی هم همین شد)</span>':'<span class="g1bad">✗</span>'}`;
  }
  function b(){
    const m=+el.querySelector('[data-k=m]').value;el.querySelector('[data-v=m]').textContent=FA(m);
    let s=Q(0);for(let n=1;n<=m;n++)s=qadd(s,Q(1,n*(n+1)));
    el.querySelector('.g1b2').innerHTML=`<span class="g1m">1 − 1/${m+1} = ${m}/${m+1}</span> ← فرمول<br>جمع یکی‌یکی: <span class="g1m">${fmtQ(s)}</span> ${s.n===m&&s.d===m+1?'<span class="g1good">✓ یکی است</span>':''}<div class="g1hint">بیشتر جمله‌ها حذف می‌شوند: <span class="g1m">(1 − 1/2) + (1/2 − 1/3) + … + (1/${m} − 1/${m+1})</span> فقط <span class="g1m">۱</span> و <span class="g1m">−1/${m+1}</span> می‌ماند.</div>`.replace(/\d+/g,x=>x);
  }
  el.querySelectorAll('.g1a input,.g1row input').forEach(i=>i.oninput=a);el.querySelector('[data-k=m]').oninput=b;a();b();
};

function mount(detail,idx){
  const wf=W[idx];if(!wf)return;
  const host=document.createElement('div');
  const ex=detail.querySelector('.example-box');
  if(ex)ex.parentNode.insertBefore(host,ex);else detail.appendChild(host);
  try{wf(host)}catch(e){console.error(e)}
}
window.G8C1={mount};
})();
