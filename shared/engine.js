(async function(){
const id=new URLSearchParams(location.search).get('c')||'';
let C;try{if(!/^g\d-c\d+$/.test(id))throw 0;C=await (window.__cp||fetch('../content/'+id+'.json?v=20261127').then(r=>r.json()))}catch(e){document.body.innerHTML='<div style="color:#f1f5f9;padding:30px;text-align:center;font-family:sans-serif">فصل پیدا نشد. از <a href="../" style="color:#a5b4fc">صفحهٔ اصلی</a> دوباره وارد شو.</div>';return}
const CH=C.meta.id,HK='h_'+CH;
document.title=C.meta.title+' | ریاضی';
document.querySelector('header h1').textContent=C.meta.title;document.querySelector('header p').textContent=C.meta.sub;
document.getElementById('rules').innerHTML='<h2>'+C.meta.rulesTitle+'</h2>'+C.rules;

const FA=s=>String(s).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const SP=s=>FA(s).replace(/[۰-۹]/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'['۰۱۲۳۴۵۶۷۸۹'.indexOf(d)]);
const M=s=>FA(s).replace(/`([^`]+)`/g,'<bdi dir="ltr" class="m">$1</bdi>');
const $=id=>document.getElementById(id);
const ls=Riazi.ls;
/* انتقال تاریخچهٔ نسخهٔ قدیمی صفحهٔ مستقل فصل ۱ نهم (r9c1) به کلید واحد h_g9-c1 */
if(CH==='g9-c1'&&!ls.get(HK)){const o=ls.get('r9c1');if(o)ls.set(HK,o)}
let T=[],L2=[],Q=[],WG=[],TID=[];
T=C.topics.map(t=>[t.title,t.desc]);L2=C.topics.map(t=>t.html);WG=C.topics.map(t=>t.widget);TID=C.topics.map(t=>t.id);
/* فصل ۲ هفتم: انتقال یک‌بارهٔ نتایج صفحهٔ مستقل قدیمی (riazi7_f2_results_v2) به h_g7-c2؛ نسخهٔ قدیمی دست‌نخورده می‌ماند (بازگشت‌پذیر) */
(function(){const LEGK={'g7-c2':'riazi7_f2_results_v2','g8-c1':'riazi8_f1_results_v2','g7-c1':'riazi7_f1_results_v2'}[CH],MG='mg_'+CH.replace('-','');if(!LEGK||ls.get(MG))return;let o;try{o=JSON.parse(ls.get(LEGK)||'[]')}catch(x){return}
 if(!Array.isArray(o)||!o.length){ls.set(MG,'1');return}
 const nm={},LI={easy:0,medium:1,hard:2,mixed:3};C.topics.forEach((t,i)=>nm[t.title]=i);
 let h=[];try{h=JSON.parse(ls.get(HK)||'[]');if(!Array.isArray(h))h=[]}catch(x){h=[]}
 const have=new Set(h.map(r=>r&&r.d));
 o.forEach(r=>{if(!r||!(r.total>0)||!(r.correct>=0)||r.correct>r.total)return;const d=new Date(r.date);if(isNaN(d.getTime()))return;const iso=d.toISOString();if(have.has(iso))return;have.add(iso);
  const t={};(Array.isArray(r.items)?r.items:[]).forEach(it=>{let k=it&&nm[it.s];if(k==null&&it&&typeof it.s==='string'&&it.s){k=C.topics.findIndex(t=>t.title.indexOf(it.s)===0);if(k<0)k=null}if(k==null)return;const v=t[k]||(t[k]=[0,0]);v[1]++;if(it.c)v[0]++});
  h.push({d:iso,l:LI[r.level]==null?3:LI[r.level],n:r.total,ok:r.correct,t,m:1})});
 h.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);ls.set(HK,JSON.stringify(h.slice(-50)));ls.set(MG,'1')})();
/* اصلاح جاماندن متن SVG از کادر (فقط فصل‌هایی که meta.fit دارند) */
function fitSvg(r){if(!C.meta.fit||!r)return;try{r.querySelectorAll('svg').forEach(s=>{const vb=s.viewBox&&s.viewBox.baseVal;if(!vb||!vb.width)return;s.querySelectorAll('text').forEach(t=>{if(typeof t.getBBox!=='function')return;let b;try{b=t.getBBox()}catch(x){return}if(!b||!b.width)return;let dx=0;if(b.x<2)dx=2-b.x;else if(b.x+b.width>vb.width-2)dx=vb.width-2-(b.x+b.width);if(dx)t.setAttribute('transform',((t.getAttribute('transform')||'')+' translate('+dx.toFixed(1)+',0)').trim())})})}catch(x){}}
/* فصل ۱ نهم: ترتیب مبحث‌ها تغییر کرد (مبحث‌های تازه اضافه شد). تاریخچهٔ ذخیره‌شده با اندیس مبحث کلید خورده؛
   ورودی‌های قدیمی (بدون m) یک بار از اندیس قدیمی به اندیس تازه تبدیل می‌شوند. */
function migH(){if(CH!=='g9-c1')return;let h;try{h=JSON.parse(ls.get(HK)||'[]')}catch(e){return}if(!Array.isArray(h)||!h.some(r=>r&&!r.m))return;
 const OLD=['0','1','2','3','4','5'];
 h=h.map(r=>{if(!r||r.m)return r;const t={};Object.entries(r.t||{}).forEach(([k,v])=>{const j=TID.indexOf(OLD[+k]);if(j>=0)t[j]=v});return{...r,t,m:1}});
 ls.set(HK,JSON.stringify(h))}
migH();
{const LI={easy:0,medium:1,hard:2},ix={};C.topics.forEach((t,i)=>ix[t.id]=i);Q=C.questions.map(q=>[ix[q.t],LI[q.l],q.q,q.a,q.w,q.e,q.id,q.f||'',q.ef||''])}
// nav
const secs=[['home','🏠 خانه'],['learn','📚 آموزش'],['quiz','🎯 آزمون'],['prog','📈 پیشرفت'],['about','ℹ️ راهنما']];
secs.forEach(([id,t])=>{const b=document.createElement('button');b.textContent=t;b.dataset.s=id;b.onclick=()=>go(id);$('nav').append(b)});
function go(id){document.querySelectorAll('.sec').forEach(s=>s.classList.toggle('on',s.id===id));document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.s===id));if(id==='learn'&&!$('lbody').innerHTML)learn(0);if(id==='quiz'&&!S)setup();if(id==='prog')prog();if(id==='about')about();scrollTo(0,0)}
function about(){$('abody').innerHTML=Riazi.helpHTML()+'<h3 style="margin-top:20px">'+Riazi.TOPICS_TITLE+'</h3><ol style="padding-right:20px;line-height:2">'+T.map(t=>'<li>'+t[0]+'</li>').join('')+'</ol>'}
T.forEach((t,i)=>{const b=document.createElement('button');b.className='tp';b.innerHTML=`<b>${FA(i+1)}. ${t[0]}</b><span>${t[1]}</span>`;b.onclick=()=>{go('learn');learn(i)};$('tgrid').append(b)});

function learn(i){
 $('lbody').innerHTML=`<div class="card"><div class="row">${T.map((t,j)=>`<button class="btn ${j===i?'pri':''}" onclick="learn(${j})">${FA(j+1)}</button>`).join('')}</div><h2>${FA(i+1)}. ${T[i][0]}</h2>${L2[i]}</div>`;fitSvg($('lbody'));
 const w=(WG[i]||'').split('+');
 if(w.includes('subsets')){Object.assign($('sl'),{min:0,max:8,value:3});const u=()=>{const n=+$('sl').value;$('sn').textContent=FA(n);$('sa').textContent=FA(2**n);$('sb').textContent=FA(2**n-1);$('sc').textContent=FA(2**n-1)};$('sl').oninput=u;u()}
 if(w.includes('venn3'))venn();
 if(w.includes('dice'))dice();
 if(w.includes('sieve'))sieve();
 if(w.includes('gcd'))gcdTool();
 if(w.includes('ptest'))ptest();
 if(w.includes('tree'))treeTool();
 if(w.includes('dec'))decTool();
 w.forEach(x=>{if(x==='cls'||x.startsWith('cls:'))clsGame(x.split(':')[1]||'poly')});
 if(w.includes('between')){['fra','frb'].forEach(id=>{const e=$(id);if(e)e.oninput=fracBetween});const bt=$('fbtn');if(bt)bt.onclick=fracBetween;fracBetween()}
 if(w.includes('sq')){const e=$('sqn');if(e)e.oninput=sqTool;sqTool()}
 if(w.includes('axis')){['axl','axh','axil','axih'].forEach(id=>{const e=$(id);if(e)e.oninput=axisTool});axisTool()}
 if(w.includes('abs')){const e=$('abn');if(e)e.oninput=absTool;absTool()}
 if(w.includes('ext')){['extA','extB'].forEach(id=>{const e=$(id);if(e)e.oninput=extTool});extTool()}
 if(w.includes('sim')){['simN','simD','simS','simP','simA'].forEach(id=>{const e=$(id);if(e)e.oninput=simTool});simTool()}
if(w.includes('evalexpr')){const e=$('evx');if(e){e.oninput=evalExpr;evalExpr()}}
if(w.includes('nth')){const e=$('nthn');if(e){e.oninput=nthTerm;nthTerm()}}
if(w.includes('npoly')){const e=$('npn');if(e){e.oninput=npolyTool;npolyTool()}}
if(w.includes('eqcheck')){const btn=$('eqbtn');if(btn)btn.onclick=checkEq;['eqx'].forEach(id=>{const e=$(id);if(e)e.oninput=()=>{}})}
if(w.includes('simterms')){simTermsGame()}
if(window.G8C1&&CH==='g8-c1')G8C1.mount($('lbody'),+TID[i]);
if(window.G8C3&&CH==='g8-c3')G8C3.mount($('lbody'));
if(window.G8C2&&CH==='g8-c2')G8C2.mount($('lbody'));
if(window.G9C1&&CH==='g9-c1')G9C1.mount($('lbody'));
if(window.G9C3&&CH==='g9-c3')G9C3.mount($('lbody'));

}
// Venn
const VX=[['A ∪ B',(a,b,c)=>a||b],['A ∩ B',(a,b)=>a&&b],['A − B',(a,b)=>a&&!b],['B − A',(a,b)=>b&&!a],['(A ∪ B) − C',(a,b,c)=>(a||b)&&!c],['(A ∩ B) − C',(a,b,c)=>a&&b&&!c],['A − (B ∪ C)',(a,b,c)=>a&&!b&&!c],['(B ∩ C) − A',(a,b,c)=>b&&c&&!a],['(B ∪ C) − A',(a,b,c)=>(b||c)&&!a],['A ∩ B ∩ C',(a,b,c)=>a&&b&&c]];
function venn(){
 const s=$('ex');s.innerHTML=VX.map((v,i)=>`<option value="${i}">${v[0]}</option>`).join('');
 const C=[[108,95,'A','#2dd4bf'],[192,95,'B','#818cf8'],[150,165,'C','#fb923c']],cv=$('cv'),x=(cv.width=300,cv.height=250,cv.getContext('2d'));
 const draw=()=>{const f=VX[+s.value][1],im=x.createImageData(300,250);
  for(let y=0;y<250;y++)for(let px=0;px<300;px++){const t=C.map(c=>(px-c[0])**2+(y-c[1])**2<=4225),k=(y*300+px)*4,on=f(...t),any=t[0]||t[1]||t[2];
   const col=on?[251,191,36]:any?[40,58,90]:[15,26,48];im.data.set([...col,255],k)}
  x.putImageData(im,0,0);x.lineWidth=2;x.font='bold 15px Vazirmatn';C.forEach(c=>{x.strokeStyle=c[3];x.beginPath();x.arc(c[0],c[1],65,0,7);x.stroke()});
  x.fillStyle='#2dd4bf';x.fillText('A',40,40);x.fillStyle='#818cf8';x.fillText('B',255,40);x.fillStyle='#fb923c';x.fillText('C',240,228)};
 s.onchange=draw;draw();
}
// Dice
const EV=[['مجموع دو عدد ۷ باشد',(a,b)=>a+b==7],['مجموع مضرب ۴ باشد',(a,b)=>(a+b)%4==0],['دو عدد برابر باشند',(a,b)=>a==b],['دو عدد متفاوت باشند',(a,b)=>a!=b],['حاصل‌ضرب فرد باشد',(a,b)=>a*b%2==1],['دست‌کم یک ۶ بیاید',(a,b)=>a==6||b==6],['برابر باشند و مجموع بیش از ۷',(a,b)=>a==b&&a+b>7],['تاس اول زوج و دوم مضرب ۵',(a,b)=>a%2==0&&b==5]];
const gcd=(a,b)=>b?gcd(b,a%b):a;
function dice(){
 const s=$('ev');s.innerHTML=EV.map((v,i)=>`<option value="${i}">${v[0]}</option>`).join('');
 const d=()=>{const f=EV[+s.value][1];let h='<div></div>'+[1,2,3,4,5,6].map(i=>`<div>${FA(i)}</div>`).join(''),k=0;
  for(let a=1;a<=6;a++){h+=`<div>${FA(a)}</div>`;for(let b=1;b<=6;b++){const o=f(a,b);k+=o;h+=`<div class="${o?'h':''}">${FA(a)}،${FA(b)}</div>`}}
  $('dc').innerHTML=h;const g=gcd(k,36);$('pr').innerHTML=`${FA(k)}/${FA(36)} = <bdi dir="ltr">${FA(k/g)}/${FA(36/g)}</bdi>`};
 s.onchange=d;d();
}
// Quiz bank: [topic, level(0-2), question, right, [wrong x3], explanation]
const LV=Riazi.LEVELS;
let S=null;
function setup(){
 S=null;$('qbox').innerHTML=`<h2>🎯 آزمون تعاملی</h2><p>سطح و تعداد سؤال را انتخاب کن:</p>
 <div class="row">${LV.map((l,i)=>`<button class="btn ${i==3?'pri':''}" data-l="${i}">${l}</button>`).join('')}</div>
 <div class="row"><label>مبحث: <select id="qt"><option value="-1">همهٔ مبحث‌ها</option>${T.map((t,i)=>`<option value="${i}">${t[0]}</option>`).join('')}</select></label></div><div class="row"><label>تعداد: <select id="qn">${Riazi.COUNTS.map(n=>`<option${n===Riazi.DEFAULT_COUNT?' selected':''}>${n}</option>`).join('')}</select></label></div>${Riazi.profileBoxHTML()}`;
 Riazi.bindProfileBox($('qbox'));
 document.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>start(+b.dataset.l));
}
function shuf(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
function start(l){
 const tp=+$('qt').value;let p=(l==3?Q:Q.filter(q=>q[1]==l)).filter(q=>tp<0||q[0]==tp);if(!p.length){$('qbox').querySelectorAll('.tip').forEach(e=>e.remove());$('qbox').insertAdjacentHTML('beforeend','<div class="tip">برای این ترکیب سؤالی نداریم؛ سطح یا مبحث دیگری انتخاب کن.</div>');return}const n=Math.min(+$('qn').value,p.length);
 S={l,qs:shuf(p).slice(0,n),i:0,ok:0,t:{},w:[]};ask();
}
function ask(){
 const q=S.qs[S.i],o=shuf([q[3],...q[4].filter((x,i,a)=>x!==q[3]&&a.indexOf(x)===i)]);
 $('qbox').innerHTML=`<div class="bar"><i style="width:${S.i/S.qs.length*100}%"></i></div>
 <p style="color:var(--mu);margin-top:6px">سؤال ${FA(S.i+1)} از ${FA(S.qs.length)} — ${T[q[0]][0]}</p>
 <h2>${M(q[2])}</h2>${q[7]||''}<div id="os">${o.map(x=>`<button class="opt">${M(x)}</button>`).join('')}</div><div id="qfb" aria-live="polite"></div>`;
 document.querySelectorAll('.opt').forEach((b,k)=>b.onclick=()=>pick(b,o[k]===q[3],q,o.indexOf(q[3])));
}
function pick(b,ok,q,ri){
 document.querySelectorAll('.opt').forEach(x=>{x.disabled=true;x.style.cursor='default'});
 b.classList.add(ok?'right':'wrong');
 document.querySelectorAll('.opt')[ri].classList.add('right');
 const t=S.t[q[0]]||(S.t[q[0]]=[0,0]);t[1]++;if(ok){S.ok++;t[0]++}else S.w.push(q);
 const last=S.i==S.qs.length-1;
 $('qfb').innerHTML=`<div class="tip">${ok?Riazi.MSG.correct:Riazi.MSG.wrong} ${M(q[5])}</div>${q[8]||''}<button class="btn pri" id="nx">${last?'دیدن نتیجه':'سؤال بعدی'}</button>`;
 $('nx').onclick=()=>{S.i++;last?finish():ask()};$('nx').focus();
}
function finish(){
 const n=S.qs.length,pc=Math.round(S.ok/n*100);
 migH();const h=JSON.parse(ls.get(HK)||'[]');h.push({d:new Date().toISOString(),l:S.l,n,ok:S.ok,t:S.t,m:1});ls.set(HK,JSON.stringify(h.slice(-50)));
 $('qbox').innerHTML=`<h2>🏁 نتیجه</h2><div class="big">${FA(S.ok)} از ${FA(n)} (${FA(pc)}٪)</div>
 <p class="big" style="font-size:1.6rem">${Riazi.scoreFeedback(pc).stars}</p><p style="text-align:center">${Riazi.scoreFeedback(pc).msg}</p>
 ${S.w.length?'<h3>مرور اشتباه‌ها</h3>'+S.w.map(q=>`<div class="tip">${M(q[2])}<br>✔ ${M(q[3])}<br>${M(q[5])}</div>`).join(''):''}<div class="row" style="justify-content:center"><button class="btn pri" id="again">آزمون جدید</button><button class="btn" id="gp">پیشرفت</button></div>`;
 $('again').onclick=setup;$('gp').onclick=()=>go('prog');
 Riazi.submit({c:CH,l:S.l,n,ok:S.ok,t:Object.fromEntries(Object.entries(S.t).map(([k,v])=>[TID[k]??k,v]))});
}
function prog(){
 migH();prof();
 $('clr').onclick=()=>{if(confirm('تاریخچهٔ آزمون‌ها پاک شود؟')){ls.set(HK,'[]');prog()}};
 const h=JSON.parse(ls.get(HK)||'[]');
 if(!h.length){$('pbody').innerHTML='<div class="tip">هنوز آزمونی نداده‌ای. از بخش «آزمون» شروع کن.</div>';return}
 const ta={};h.forEach(r=>Object.entries(r.t).forEach(([k,v])=>{const a=ta[k]||(ta[k]=[0,0]);a[0]+=v[0];a[1]+=v[1]}));
 const tot=h.reduce((s,r)=>s+r.ok,0),all=h.reduce((s,r)=>s+r.n,0);
 $('pbody').innerHTML=`<p>${FA(h.length)} آزمون | میانگین درستی: <b>${FA(Math.round(tot/all*100))}٪</b></p>${chart(h)}<h3>عملکرد در هر مبحث</h3>`+
 T.map((t,i)=>{const a=ta[i];const p=a?Math.round(a[0]/a[1]*100):0;return `<p>${t[0]} <span style="color:var(--mu)">${a?FA(p)+'٪ ('+FA(a[0])+'/'+FA(a[1])+')':'—'}</span></p><div class="bar"><i style="width:${p}%"></i></div>`}).join('')+
 `<h3>آخرین آزمون‌ها</h3>`+h.slice(-8).reverse().map(r=>`<p>${new Date(r.d).toLocaleDateString('fa-IR')} — ${LV[r.l]} — ${FA(r.ok)} از ${FA(r.n)}</p>`).join('');
}
function chart(h){const p=h.slice(-20).map(r=>r.ok/r.n*100);if(p.length<2)return '';const st=300/(p.length-1),q=p.map((v,i)=>[(i*st).toFixed(1),(100-v).toFixed(1)]);return `<h3>روند درصد آزمون‌ها</h3><svg viewBox="-6 -8 312 118" style="width:100%;max-width:420px;background:#0f1a30;border-radius:12px" role="img" aria-label="نمودار روند"><polyline fill="none" stroke="#a855f7" stroke-width="2.5" points="${q.map(x=>x.join(',')).join(' ')}"/>${q.map(x=>`<circle cx="${x[0]}" cy="${x[1]}" r="3.5" fill="#ec4899"/>`).join('')}</svg>`}
function prof(){
 const o=$('nm');if(o)o.parentNode.remove();
 const b=$('pf');
 b.innerHTML='<div class="row"><button class="btn" id="bcsv">خروجی CSV</button><button class="btn" id="bbk">پشتیبان‌گیری</button><button class="btn" id="brs">بازیابی</button></div><textarea id="io" rows="6" style="display:none;width:100%;direction:ltr"></textarea><p id="ioh" style="color:var(--mu)"></p>';
 const h=()=>JSON.parse(ls.get(HK)||'[]'),show=(t,m)=>{const a=$('io');a.style.display='block';a.dataset.m='';a.value=t;a.select();$('ioh').textContent=m};
 $('bcsv').onclick=()=>{const I=Riazi.identity(),p=I.profile;if(!I.fn||!I.ln){$('ioh').textContent=Riazi.MSG.csvNeedsName;return}
  const c=v=>{let s=String(v);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
  const rows=[['نام','نام خانوادگی','نام پدر','مدرسه','شهر','کلاس','تاریخ','سطح','تعداد سؤال','درست','درصد']].concat(h().map(r=>[I.fn,I.ln,p.fa||'',p.sc||'',p.ci||'',p.kl||'',r.d.slice(0,10),LV[r.l],r.n,r.ok,Math.round(r.ok/r.n*100)]));
  show(rows.map(r=>r.map(c).join(',')).join('\n'),'متن CSV را کپی کن و در یک فایل .csv یا در اکسل بچسبان.')};
 $('bbk').onclick=()=>show(JSON.stringify({p:Riazi.profile.get(),h:h()}),'این متن را کپی و نگه دار؛ برای بازیابی همین‌جا بچسبان.');
 $('brs').onclick=()=>{const a=$('io');if(a.dataset.m!=='r'||!a.value.trim()){a.style.display='block';a.value='';a.dataset.m='r';$('ioh').textContent='متن پشتیبان را بچسبان و دوباره «بازیابی» را بزن.';return}
  try{if(a.value.length>2e6)throw 0;const d=JSON.parse(a.value);if(!Array.isArray(d.h))throw 0;const cur=h(),ks=new Set(cur.map(r=>r.d));d.h.forEach(r=>{if(r&&r.d&&r.n>0&&!ks.has(r.d)){const n=Math.min(1000,Math.max(1,Math.trunc(+r.n)||0)),dd=new Date(r.d);if(isNaN(dd.getTime()))return;const t={};if(r.t&&typeof r.t==='object'&&!Array.isArray(r.t))Object.entries(r.t).slice(0,80).forEach(([k,v])=>{if(/^[\w\u0600-\u06FF-]{1,40}$/.test(k)&&Array.isArray(v)){const tn=Math.min(1000,Math.max(0,Math.trunc(+v[1])||0));t[k]=[Math.min(tn,Math.max(0,Math.trunc(+v[0])||0)),tn]}});cur.push({d:dd.toISOString(),l:Math.min(3,Math.max(0,Math.trunc(+r.l)||0)),n,ok:Math.min(n,Math.max(0,Math.trunc(+r.ok)||0)),t,m:r.m?1:0})}});cur.sort((x,y)=>x.d<y.d?-1:1);ls.set(HK,JSON.stringify(cur.slice(-50)));if(d.p&&typeof d.p==='object'&&!Array.isArray(d.p)){const cp={};Riazi.PROFILE_FIELDS.forEach(f=>{if(typeof d.p[f[0]]==='string')cp[f[0]]=d.p[f[0]]});Riazi.profile.set(cp)}prog()}catch(e){$('ioh').textContent='متن پشتیبان معتبر نیست.'}};
}
/* ورود به کلاس، نشست و ارسال نتیجه برای معلم: shared/common.js (در همهٔ فصل‌ها یکسان) */
go('home');Riazi.init({chapter:CH});


function sieve(){const el=$('sv');if(!el)return;const P=[2,3,5,7];let k=0;
 const draw=()=>{const done=new Set([1]),neu=new Set();
  P.slice(0,k).forEach((p,i)=>{for(let m=p*p;m<=100;m+=p){if(!done.has(m)){done.add(m);if(i===k-1)neu.add(m)}}});
  let h='<div style="display:grid;grid-template-columns:repeat(10,1fr);gap:3px;direction:ltr;max-width:380px;margin:8px auto">';
  for(let n=1;n<=100;n++){const c=neu.has(n)?'background:#f59e0b;color:#111':done.has(n)?'background:#3b1d2a;color:#fca5a5;text-decoration:line-through':(k===4&&n>1)?'background:rgba(16,185,129,.25);color:#6ee7b7;font-weight:700':'background:#0f1a30';h+='<div style="'+c+';text-align:center;border-radius:6px;font-size:.8rem;padding:2px 0">'+FA(n)+'</div>'}
  h+='</div>';
  const msg=k===0?'ابتدا فقط عدد ۱ خط می‌خورد (نه اول است و نه مرکب).':k<4?'مضرب‌های '+FA(P[k-1])+' از '+FA(P[k-1]*P[k-1])+' شروع می‌شوند و خط می‌خورند (زرد = تازه خط‌خورده).':'پایان! عددهای سبز اولند: '+FA(25)+' عدد اول بین ۱ تا ۱۰۰.';
  el.innerHTML='<div class="row"><button class="btn" id="svp">⬅ قبلی</button><button class="btn pri" id="svn">گام بعدی ➡</button></div>'+h+'<p style="text-align:center">'+msg+'</p>';
  $('svp').onclick=()=>{if(k>0){k--;draw()}};$('svn').onclick=()=>{if(k<4){k++;draw()}}};draw()}
function gcdTool(){const el=$('gt');if(!el)return;
 el.innerHTML='<div class="row"><label>عدد اول <input type="number" id="gA" value="24" min="1" max="10000" style="width:100px"></label><label>عدد دوم <input type="number" id="gB" value="80" min="1" max="10000" style="width:100px"></label></div><div id="go"></div>';
 const dv=n=>{const r=[];for(let i=1;i<=n;i++)if(n%i===0)r.push(i);return r},
 fc=n=>{const f={};for(let p=2;p*p<=n;p++)while(n%p===0){f[p]=(f[p]||0)+1;n/=p}if(n>1)f[n]=(f[n]||0)+1;return f},
 fs=n=>n===1?'1':Object.entries(fc(n)).map(([p,e])=>FA(p)+(e>1?SP(e):'')).join(' × '),
 g=(a,b)=>b?g(b,a%b):a,L=l=>l.map(FA).join('، '),
 LB=x=>'<span dir="ltr" style="display:inline-block;max-width:100%;text-align:left;unicode-bidi:isolate">'+x+'</span>';
 const u=()=>{const a=+$('gA').value,b=+$('gB').value;
  if(!(Number.isInteger(a)&&Number.isInteger(b)&&a>=1&&b>=1&&a<=10000&&b<=10000)){$('go').textContent='دو عدد طبیعی بین ۱ تا ۱۰۰۰۰ وارد کن.';return}
  const da=dv(a),db=dv(b),cm=da.filter(x=>b%x===0),G=g(a,b),Lc=a/G*b;
  $('go').innerHTML='<p>شمارنده‌های '+FA(a)+': '+LB(L(da))+'</p><p>شمارنده‌های '+FA(b)+': '+LB(L(db))+'</p><p>شمارنده‌های مشترک: '+LB(L(cm))+'</p><p>تجزیه: <bdi dir="ltr">'+FA(a)+' = '+fs(a)+'</bdi> ، <bdi dir="ltr">'+FA(b)+' = '+fs(b)+'</bdi></p><div class="tip">ب.م.م = <b>'+FA(G)+'</b> | ک.م.م = <b>'+FA(Lc)+'</b>'+(G===1?' | نسبت به هم اول‌اند ✓':'')+'<br>بررسی: <bdi dir="ltr">'+FA(G)+' × '+FA(Lc)+' = '+FA(a)+' × '+FA(b)+' = '+FA(a*b)+'</bdi></div>'};
 $('gA').oninput=u;$('gB').oninput=u;u()}

function ptest(){const el=$('pt');if(!el)return;
 el.innerHTML='<div class="row"><label>یک عدد بنویس (۲ تا ۱۰۰۰۰) <input type="number" id="pn" value="251" min="2" max="10000" style="width:110px"></label></div><div id="po"></div>';
 const isP=n=>{if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true};
 const u=()=>{const n=+$('pn').value;if(!(Number.isInteger(n)&&n>=2&&n<=10000)){$('po').textContent='یک عدد طبیعی بین ۲ تا ۱۰۰۰۰ وارد کن.';return}
  const s=Math.sqrt(n),ps=[];for(let p=2;p<=s;p++)if(isP(p))ps.push(p);let first=null;
  const rows=ps.map(p=>{const r=n%p;if(r===0&&first===null)first=p;return '<p style="margin:2px 0"><bdi dir="ltr">'+FA(n)+' ÷ '+FA(p)+'</bdi> ⇒ باقی‌مانده <b>'+FA(r)+'</b> '+(r===0?'✗ بخش‌پذیر':'✓')+'</p>'}).join('');
  $('po').innerHTML='<p>جذر تقریبی '+FA(n)+' برابر <b>'+FA(s.toFixed(1)).replace('.','٫')+'</b> است؛ پس بر عددهای اول <b>تا جذر</b> (کوچک‌تر یا مساوی جذر) تقسیم می‌کنیم'+(ps.length?': <bdi dir="ltr">'+ps.map(FA).join('، ')+'</bdi>':' (عدد اولی کوچک‌تر از جذر وجود ندارد)')+'.</p>'+rows+'<div class="tip">'+(first===null?'بر هیچ‌کدام بخش‌پذیر نیست ⇒ <b>'+FA(n)+' اول است.</b>':FA(n)+' بر '+FA(first)+' بخش‌پذیر است ⇒ <b>مرکب است</b> (<bdi dir="ltr">'+FA(n)+' = '+FA(first)+' × '+FA(n/first)+'</bdi>).')+'</div>'};
 $('pn').oninput=u;u()}
function treeTool(){const el=$('tr');if(!el)return;
 el.innerHTML='<div class="row"><label>یک عدد بنویس (۲ تا ۹۹۹) <input type="number" id="tn" value="80" min="2" max="999" style="width:100px"></label></div><div id="to"></div>';
 const spf=n=>{for(let p=2;p*p<=n;p++)if(n%p===0)return p;return n};
 const node=(x,y,v,pr)=>(pr?'<circle cx="'+x+'" cy="'+y+'" r="17" fill="rgba(245,158,11,.25)" stroke="#f59e0b" stroke-width="2"/>':'<rect x="'+(x-20)+'" y="'+(y-15)+'" width="40" height="30" rx="8" fill="#1b2c47" stroke="#2a3f5f"/>')+'<text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="14" fill="#f1f5f9" direction="ltr" unicode-bidi="bidi-override">'+FA(v)+'</text>';
 const u=()=>{const n=+$('tn').value;if(!(Number.isInteger(n)&&n>=2&&n<=999)){$('to').textContent='یک عدد طبیعی بین ۲ تا ۹۹۹ وارد کن.';return}
  const f=[];let c=n;while(c>1){const p=spf(c);f.push(p);c/=p}
  const st=f.length-1,w=130+45*st,h=70+50*st;let s='',x=60,y=30,cur=n;
  if(!st){s=node(60,40,n,true)}else{for(let k=0;k<st;k++){const p=f[k];
   s+='<line x1="'+x+'" y1="'+(y+15)+'" x2="'+(x-35)+'" y2="'+(y+38)+'" stroke="#64748b"/><line x1="'+x+'" y1="'+(y+15)+'" x2="'+(x+45)+'" y2="'+(y+35)+'" stroke="#64748b"/>'+node(x,y,cur,false)+node(x-35,y+55,p,true);cur/=p;x+=45;y+=50}
   s+=node(x,y,cur,true)}
  const cnt={};f.forEach(p=>cnt[p]=(cnt[p]||0)+1);
  const pw=Object.entries(cnt).map(([p,e])=>FA(p)+(e>1?SP(e):'')).join(' × ');
  $('to').innerHTML='<svg viewBox="0 0 '+(st?w:120)+' '+(st?h:80)+'" style="width:100%;max-width:'+(st?w+40:200)+'px;display:block;margin:6px auto;background:#0f1a30;border-radius:12px" role="img" aria-label="نمودار درختی">'+s+'</svg>'+
   (st?'<div class="tip"><bdi dir="ltr">'+FA(n)+' = '+f.map(FA).join(' × ')+(pw!==f.map(FA).join(' × ')?' = '+pw:'')+'</bdi></div>':'<div class="tip">'+FA(n)+' خودش اول است و تجزیه‌ای ندارد.</div>')};
 $('tn').oninput=u;u()}

function decTool(){const el=$('dc');if(!el)return;
 el.innerHTML='<div class="row" dir="ltr"><input id="dP" type="number" value="7" style="width:90px"> / <input id="dQ" type="number" value="12" style="width:90px"></div><div id="dO"></div>';
 const g=(a,b)=>b?g(b,a%b):a;
 const u=()=>{let p=Math.trunc(+$('dP').value),q=Math.trunc(+$('dQ').value);const o=$('dO');
  if(!q||!Number.isFinite(p)||!Number.isFinite(q)){o.textContent='مخرج نباید صفر باشد.';return}
  if(Math.abs(p)>1e6||Math.abs(q)>1e6){o.textContent='عددهای کوچک‌تر از ۱۰۰۰۰۰۰ وارد کن.';return}
  if(q<0){p=-p;q=-q}
  const d=g(Math.abs(p),q)||1;p/=d;q/=d;
  const a=Math.abs(p),ip=Math.floor(a/q);let r=a%q;const ds=[],seen={};
  while(r&&seen[r]===undefined&&ds.length<200){seen[r]=ds.length;r*=10;ds.push(Math.floor(r/q));r%=q}
  let x=q;while(x%2===0)x/=2;while(x%5===0)x/=5;
  const ty=x===1?'مختوم':(q%2===0||q%5===0)?'متناوب مرکب':'متناوب ساده';
  let t=(p<0?'−':'')+FA(ip)+'٫';
  if(!r)t+=FA(ds.join('')||'0');
  else{const st=seen[r];t+=FA(ds.slice(0,st).join(''))+'<span style="text-decoration:overline">'+FA(ds.slice(st).join(''))+'</span>'}
  if(q===1)t=(p<0?'−':'')+FA(ip);
  o.innerHTML='<p>کسر ساده‌شده: <bdi dir="ltr">'+FA(p)+'/'+FA(q)+'</bdi></p><p>اعشار: <bdi dir="ltr">'+t+'</bdi></p><div class="tip">نوع: <b>'+(q===1?'عدد صحیح (اعشار مختوم)':ty)+'</b></div>'};
 $('dP').oninput=u;$('dQ').oninput=u;u()}


// ============ Grade 9 Chapter 2 widgets (interactive) ============
// number helpers: Persian digits, real minus sign, Persian decimal separator
const FD=s=>FA(s).replace('.','٫');
const FN=n=>(n<0?'−':'')+FD(Math.abs(n));
const gcdN=(a,b)=>b?gcdN(b,a%b):Math.abs(a);
const normDigits=s=>String(s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,،]/g,'.').replace(/[−–—]/g,'-').replace(/[⁄÷]/g,'/').replace(/\s+/g,'');
function parseFrac(s){
 s=normDigits(s);let m=s.match(/^(-?\d+)\/(-?\d+)$/),n,d;
 if(m){n=+m[1];d=+m[2]}
 else{m=s.match(/^(-?)(\d*)(?:\.(\d+))?$/);if(!m||!(m[2]||m[3]))return null;const k=(m[3]||'').length;if(k>6)return null;n=+((m[2]||'0')+(m[3]||''));d=10**k;if(m[1])n=-n}
 if(!d)return null;if(d<0){n=-n;d=-d}
 const g=gcdN(n,d)||1;return[n/g,d/g];
}
function fracBetween(){
 const a=$('fra'),b=$('frb'),out=$('fout');if(!a||!b||!out)return;
 const err=t=>{out.innerHTML='<span style="color:#f87171">'+t+'</span>'};
 const A=parseFrac(a.value),B=parseFrac(b.value);
 if(!A||!B){err('دو کسر مثل <bdi dir="ltr">2/5</bdi> یا عدد اعشاری مثل <bdi dir="ltr">0.4</bdi> وارد کن (مخرج نباید صفر باشد).');return}
 if([...A,...B].some(x=>Math.abs(x)>1e6)){err('عددهای کوچک‌تر از ۱۰۰۰۰۰۰ وارد کن.');return}
 const cmp=A[0]*B[1]-B[0]*A[1];
 if(cmp===0){err('این دو عدد برابرند؛ دو عدد متفاوت وارد کن.');return}
 const lo=cmp<0?A:B,hi=cmp<0?B:A;
 const F=(n,d)=>d===1?FN(n):FN(n)+'/'+FA(d),P=(n,d)=>n<0?'('+F(n,d)+')':F(n,d);
 let mn=lo[0]*hi[1]+hi[0]*lo[1],md=2*lo[1]*hi[1];let g=gcdN(mn,md)||1;mn/=g;md/=g;
 let pn=lo[0]+hi[0],pd=lo[1]+hi[1];g=gcdN(pn,pd)||1;pn/=g;pd/=g;
 out.innerHTML=
  `<p>کسر کوچک‌تر: <bdi dir="ltr" class="m">${F(lo[0],lo[1])}</bdi> | کسر بزرگ‌تر: <bdi dir="ltr" class="m">${F(hi[0],hi[1])}</bdi></p>`+
  `<p>روش میانگین: <bdi dir="ltr" class="m">(${F(lo[0],lo[1])} + ${P(hi[0],hi[1])}) ÷ ۲ = <span style="color:#4ade80">${F(mn,md)}</span></bdi> <span style="color:var(--mu)">(≈ ${FN(+(mn/md).toFixed(4))})</span></p>`+
  `<p>روش کتاب (جمع صورت‌ها و مخرج‌ها): <bdi dir="ltr" class="m">(${FN(lo[0])} + ${P(hi[0],1)})/(${FA(lo[1])} + ${FA(hi[1])}) = <span style="color:#4ade80">${F(pn,pd)}</span></bdi></p>`+
  `<p class="tip">بررسی: <bdi dir="ltr">${F(lo[0],lo[1])} &lt; ${F(mn,md)} &lt; ${F(hi[0],hi[1])}</bdi> و <bdi dir="ltr">${F(lo[0],lo[1])} &lt; ${F(pn,pd)} &lt; ${F(hi[0],hi[1])}</bdi>. بین هر دو عدد گویا بی‌نهایت عدد گویا وجود دارد!</p>`;
}
function sqTool(){
 const el=$('sqn'),out=$('sqo');if(!el||!out)return;
 const n=+el.value;
 if(el.value===''||!Number.isInteger(n)||n<0||n>1e6){out.innerHTML='<span style="color:#f87171">یک عدد صحیح نامنفی (حداکثر ۱۰۰۰۰۰۰) وارد کن.</span>';return}
 const r=Math.sqrt(n),lo=Math.floor(r),perfect=lo*lo===n;
 const px=v=>40+(v-lo)*240;
 const svg=`<svg viewBox="0 0 320 64" style="width:100%;max-width:340px;direction:ltr;display:block;margin:6px auto" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="محور">
  <line x1="24" y1="34" x2="300" y2="34" stroke="#818cf8" stroke-width="1.5"/>
  ${[lo,lo+1].map(k=>`<circle cx="${px(k)}" cy="34" r="6" style="fill:${perfect&&k===lo?'#4ade80':'var(--card)'}" stroke="${perfect&&k===lo?'#4ade80':'#818cf8'}" stroke-width="2"/><text x="${px(k)}" y="56" text-anchor="middle" style="fill:var(--tx)" font-size="12">${FA(k)}</text>`).join('')}
  <circle cx="${px(r)}" cy="34" r="4.5" fill="#f59e0b"/>
  <text x="${px(r)}" y="18" text-anchor="middle" fill="#f59e0b" font-size="12">√${FA(n)}</text></svg>`;
 if(perfect){
  out.innerHTML=`<p><bdi dir="ltr" class="m" style="font-size:1.3rem">√${FA(n)} = ${FA(lo)}</bdi></p><p>چون <bdi dir="ltr">${FA(lo)}² = ${FA(n)}</bdi> مربع کامل است، <bdi dir="ltr">√${FA(n)}</bdi> عددی <b>گویا</b> است (نه گنگ).</p>`+svg;return}
 out.innerHTML=`<p><bdi dir="ltr" class="m" style="font-size:1.3rem">√${FA(n)}</bdi> ≈ <bdi dir="ltr">${FD(r.toFixed(4))}</bdi></p>`+
  `<p>چون <bdi dir="ltr">${FA(lo)}² = ${FA(lo*lo)} &lt; ${FA(n)} &lt; ${FA((lo+1)*(lo+1))} = ${FA(lo+1)}²</bdi></p>`+
  `<p>پس <bdi dir="ltr" class="m" style="color:#4ade80">${FA(lo)} &lt; √${FA(n)} &lt; ${FA(lo+1)}</bdi> و چون ${FA(n)} مربع کامل نیست، <b>گنگ</b> است.</p>`+svg;
}
function axisTool(){
 const out=$('axo');if(!out)return;
 const lE=$('axl'),hE=$('axh');
 if(lE.value===''||hE.value===''){out.innerHTML='<span style="color:#f87171">هر دو کران را وارد کن.</span>';return}
 const lo=+lE.value,hi=+hE.value,inclL=$('axil').checked,inclH=$('axih').checked;
 if(!Number.isFinite(lo)||!Number.isFinite(hi)||Math.abs(lo)>1e6||Math.abs(hi)>1e6){out.innerHTML='<span style="color:#f87171">عددهای معتبر و کوچک‌تر از ۱۰۰۰۰۰۰ وارد کن.</span>';return}
 if(!(lo<hi)){out.innerHTML='<span style="color:#f87171">کران چپ باید کوچک‌تر از کران راست باشد.</span>';return}
 const w=320,m=34,px=x=>m+(x-lo)/(hi-lo)*(w-2*m);
 const step=Math.max(1,Math.ceil((hi-lo)/10));
 let ticks='';for(let k=Math.ceil(lo/step)*step;k<=hi;k+=step)ticks+=`<line x1="${px(k)}" y1="26" x2="${px(k)}" y2="34" stroke="#818cf8"/><text x="${px(k)}" y="54" text-anchor="middle" font-size="11" style="fill:var(--mu)">${FN(k)}</text>`;
 out.innerHTML=`<svg viewBox="0 0 320 72" style="width:100%;max-width:360px;direction:ltr;display:block;margin:0 auto" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="بازه روی محور">
 <defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#818cf8"/></marker></defs>
 <line x1="8" y1="30" x2="312" y2="30" stroke="#818cf8" stroke-width="2" marker-end="url(#ah)"/>${ticks}
 <line x1="${px(lo)}" y1="30" x2="${px(hi)}" y2="30" stroke="#f59e0b" stroke-width="7" stroke-linecap="round" opacity=".85"/>
 <circle cx="${px(lo)}" cy="30" r="8" style="fill:${inclL?'#f59e0b':'var(--card)'}" stroke="#f59e0b" stroke-width="3"/>
 <circle cx="${px(hi)}" cy="30" r="8" style="fill:${inclH?'#f59e0b':'var(--card)'}" stroke="#f59e0b" stroke-width="3"/>
 <text x="${px(lo)}" y="14" text-anchor="middle" font-size="11" fill="#f59e0b">${FN(lo)}</text><text x="${px(hi)}" y="14" text-anchor="middle" font-size="11" fill="#f59e0b">${FN(hi)}</text></svg>
 <p style="text-align:center;margin:4px 0 0"><bdi dir="ltr" class="m">${inclL?'[':'('}${FN(lo)} , ${FN(hi)}${inclH?']':')'}</bdi> — دایرهٔ توپُر یعنی «به‌علاوهٔ خودِ عدد»، توخالی یعنی «بدون خودِ عدد».</p>`;
}
function absTool(){
 const el=$('abn'),out=$('abo');if(!el||!out)return;
 const n=+el.value;
 if(el.value===''||!Number.isFinite(n)||Math.abs(n)>1e9){out.innerHTML='<span style="color:#f87171">یک عدد وارد کن.</span>';return}
 out.innerHTML=`<p><bdi dir="ltr" class="m" style="font-size:1.25rem">√(${FN(n)})² = |${FN(n)}| = <span style="color:#4ade80">${FN(Math.abs(n))}</span></bdi></p>
 <p>${n<0?`چون ${FN(n)} منفی است، قدرمطلقِ آن قرینه‌اش می‌شود: <bdi dir="ltr">|${FN(n)}| = −(${FN(n)}) = ${FN(-n)}</bdi>.`:`چون ${FN(n)} نامنفی است، قدرمطلقِ آن خودش است.`}</p>
 <p class="tip">قاعده: <bdi dir="ltr">√a² = |a|</bdi> — همیشه جواب نامنفی می‌شود!</p>`;
}
/* بازی تشخیص: هر درس مجموعه‌دادهٔ خودش را دارد (widget = 'cls:نام‌مجموعه').
   قالب هر مورد: [صورت سؤال، پاسخ درست، توضیح]. دکمه‌ها از پاسخ‌های یکتای همان مجموعه ساخته می‌شوند. */
const CLSSETS={
 poly:{ask:'این کدام است؟',items:[
['مربع','۴ خط تقارن + مرکز','مربع بیشترین تقارن را بین چهارضلعی‌ها دارد.'],
['مستطیل غیرمربع','۲ خط تقارن + مرکز','دو خط تقارن موازی اضلاع دارد.'],
['لوزی غیرمربع','۲ خط تقارن (قطرها) + مرکز','قطرهای لوزی خط تقارن‌اند.'],
['متوازی‌الاضلاع معمولی','فقط مرکز تقارن','خط تقارن ندارد.'],
['مثلث متساوی‌الاضلاع','۳ خط تقارن','از هر رأس به وسط ضلع روبه‌رو.'],
['مثلث قائم‌الزاویه غیرمتساوی‌الساقین','بدون خط تقارن','تقارن خاصی ندارد.'],
['ذوزنقه متساوی‌الساقین','۱ خط تقارن','خط تقارن از وسط قاعده‌ها می‌گذرد.'],
['شش‌ضلعی منتظم','۶ خط تقارن + مرکز','منتظم است و تقارن کامل دارد.'],
['خط شکستهٔ باز','چندضلعی نیست','باید بسته باشد.'],
['دایره','بی‌نهایت خط تقارن + مرکز','هر قطر خط تقارن است.']
]},
 seq:{ask:'جملهٔ nام این الگو کدام است؟',items:[
  ['۳ ، ۵ ، ۷ ، ۹ ، …','۲n + ۱','اختلاف ثابت ۲ و جملهٔ اول ۳: ۳ + (n−۱)×۲ = ۲n + ۱'],
  ['۲ ، ۵ ، ۸ ، ۱۱ ، …','۳n − ۱','اختلاف ثابت ۳ و جملهٔ اول ۲: ۲ + (n−۱)×۳ = ۳n − ۱'],
  ['۴ ، ۸ ، ۱۲ ، ۱۶ ، …','۴n','اختلاف ثابت ۴ و جملهٔ اول ۴: ۴ + (n−۱)×۴ = ۴n'],
  ['۵ ، ۷ ، ۹ ، ۱۱ ، …','۲n + ۳','اختلاف ثابت ۲ و جملهٔ اول ۵: ۵ + (n−۱)×۲ = ۲n + ۳'],
  ['۱ ، ۴ ، ۷ ، ۱۰ ، …','۳n − ۲','اختلاف ثابت ۳ و جملهٔ اول ۱: ۱ + (n−۱)×۳ = ۳n − ۲'],
  ['۱۰ ، ۸ ، ۶ ، ۴ ، …','−۲n + ۱۲','اختلاف ثابت ۲− و جملهٔ اول ۱۰: ۱۰ + (n−۱)×(−۲) = −۲n + ۱۲'],
  ['۲ ، ۴ ، ۸ ، ۱۶ ، …','الگوی خطی نیست','اختلاف‌ها (۲، ۴، ۸) ثابت نیستند، پس فرمول aₙ = a₁ + (n−۱)d به کار نمی‌رود.'],
  ['۱ ، ۴ ، ۹ ، ۱۶ ، …','الگوی خطی نیست','اختلاف‌ها (۳، ۵، ۷) ثابت نیستند.']
 ]},
 eq:{ask:'عبارت جبری است یا معادله؟',items:[
  ['۳x + ۴','عبارت جبری','تساوی ندارد؛ فقط یک عبارت است.'],
  ['۳x + ۴ = ۱۳','معادله','تساوی بین دو عبارت است که یک مجهول دارد (جواب: x = ۳).'],
  ['۲(a − ۱)','عبارت جبری','تساوی ندارد.'],
  ['x − ۵ = ۰','معادله','تساوی با مجهول x است (جواب: x = ۵).'],
  ['۶ × ۲ = ۱۲','تساوی عددی (متغیر ندارد)','متغیر ندارد، پس معادله نیست.'],
  ['y² + ۱','عبارت جبری','فقط یک عبارت است.'],
  ['۵a = ۲۰','معادله','تساوی با مجهول a است (جواب: a = ۴).'],
  ['۷ + ۳ = ۱۰','تساوی عددی (متغیر ندارد)','فقط عددها در آن هست، متغیر ندارد.']
 ]},
 rat:{ask:'گویا است یا گنگ؟',items:[
  ['۳/۴','گویا','به شکل کسر a/b نوشته شده است.'],
  ['√۲','گنگ','نمی‌توان آن را به شکل کسر نوشت؛ اعشار بی‌پایان و بدون تکرار دارد.'],
  ['۰٫۲۵','گویا','برابر ۱/۴ است.'],
  ['π','گنگ','اعشار بی‌پایان و بدون تکرار دارد.'],
  ['−۵','گویا','برابر −۵/۱ است.'],
  ['√۹','گویا','برابر ۳ است.'],
  ['۰٫۳۳۳۳…','گویا','اعشار متناوب است و برابر ۱/۳ است.'],
  ['√۵','گنگ','۵ مربع کامل نیست، پس جذرش گنگ است.'],
  ['−۲/۷','گویا','به شکل کسر نوشته شده است.']
 ]}
};
let clsLast=-1,clsSet='poly';
function clsGame(name){
 if(typeof name==='string'){clsSet=name;clsLast=-1}
 const S=CLSSETS[clsSet]||CLSSETS.poly,CLS=S.items;
 const q=$('clsq'),r=$('clsres');if(!q||!r)return;
 let k;do{k=Math.random()*CLS.length|0}while(k===clsLast&&CLS.length>1);clsLast=k;
 const g=CLS[k];
 const cats=[...new Set(CLS.map(x=>x[1]))];
 q.innerHTML=`<bdi dir="ltr" class="m" style="font-size:1.15rem;color:#818cf8">${g[0]}</bdi><br><span style="font-size:.9rem;color:var(--mu)">${S.ask}</span><br>`+
   cats.map(c=>`<button class="btn" data-a="${c}" style="margin:3px">${c}</button>`).join(' ');
 r.innerHTML='';
 q.querySelectorAll('button').forEach(b=>b.onclick=()=>{
  q.querySelectorAll('button').forEach(x=>x.disabled=true);
  const ok=b.dataset.a===g[1];
  r.innerHTML=`<span style="color:${ok?'#4ade80':'#f87171'}">${ok?'✓ درست!':'✗ نه! درست: '+g[1]}</span> — ${g[2]} <button class="btn" id="clsnx">بعدی</button>`;
  $('clsnx').onclick=()=>clsGame();$('clsnx').focus();
 });
}

function evalExpr(){
 const x=+$('evx').value||0;
 const res=2*x+3; // sample expression 2x+3, can be extended
 $('evres').textContent=FA(res);
 $('evshow').textContent='۲×'+FA(x)+' + ۳ = '+FA(res);
}
function nthTerm(){
 const n=Math.max(1,+$('nthn').value||1);
 const a1=2, d=3;
 const res=a1+(n-1)*d;
 $('nthres').textContent=FA(res);
 $('nthshow').textContent='۲ + ('+FA(n)+'−۱)×۳ = '+FA(res);
}


function checkEq(){
  const x = +$('eqx').value;
  const left = 2*x + 1;
  const right = 7;
  const ok = left === right;
  $('eqres').innerHTML = ok
    ? `<span style="color:#4ade80">✓ درست! ${FA(left)} = ${FA(right)}</span> — x=${FA(x)} جواب معادله ۲x+۱=۷ است.`
    : `<span style="color:#f87171">✗ نادرست. سمت چپ = ${FA(left)} و سمت راست = ${FA(right)}</span>`;
}
let simLast = -1;
const SIM = [
  ['۳x', '−۵x', true, 'هر دو قسمت حرفی x دارند.'],
  ['۲a', '۲b', false, 'حروف متفاوت‌اند (a و b).'],
  ['x²', '۳x²', true, 'قسمت حرفی x² یکسان است.'],
  ['۴xy', 'xy', true, 'قسمت حرفی xy یکسان است.'],
  ['۲x', '۲x²', false, 'توان‌ها متفاوت است.'],
  ['−۷m', 'm', true, 'قسمت حرفی m یکسان است.'],
  ['۳ab', '۳ba', true, 'ab و ba یکسان‌اند (خاصیت جابجایی ضرب).'],
  ['۵x', '۵', false, 'یکی متغیر دارد و دیگری عدد ثابت است.'],
  ['y', '−y', true, 'هر دو y هستند.'],
  ['۲x+۱', '۳x', false, 'یکی دو جمله دارد و دیگری یک جمله.'],
];
function simTermsGame(){
  const q = $('simq'), r = $('simres');
  if(!q || !r) return;
  let k; do { k = Math.random()*SIM.length|0 } while(k === simLast);
  simLast = k;
  const g = SIM[k];
  q.innerHTML = `<bdi dir="ltr" class="m" style="font-size:1.15rem;color:#818cf8">${g[0]}</bdi> و <bdi dir="ltr" class="m" style="font-size:1.15rem;color:#818cf8">${g[1]}</bdi><br>
    <span style="font-size:.9rem;color:var(--mu)">آیا متشابه‌اند؟</span><br>
    <button class="btn" data-a="yes">بله متشابه</button>
    <button class="btn" data-a="no">خیر نامتشابه</button>`;
  r.innerHTML = '';
  q.querySelectorAll('button').forEach(b => b.onclick = () => {
    q.querySelectorAll('button').forEach(x => x.disabled = true);
    const ok = (b.dataset.a === 'yes') === g[2];
    r.innerHTML = `<span style="color:${ok?'#4ade80':'#f87171'}">${ok?'✓ درست!':'✗ نه!'}</span> — ${g[3]}
      <button class="btn" id="simnx">بعدی</button>`;
    $('simnx').onclick = simTermsGame;
    $('simnx').focus();
  });
}


function npolyTool(){
  const n = Math.max(3, +$('npn').value || 3);
  const sum = (n-2)*180;
  const each = Math.round(sum/n*10)/10;
  if($('npsum')) $('npsum').innerHTML = '<bdi dir="ltr">' + FA(sum) + '°</bdi>';
  if($('npeach')) $('npeach').innerHTML = '<bdi dir="ltr">' + FA(each) + '°</bdi>';
}

// ============ Grade 9 Chapter 3 widgets (geometry) ============
const R4=x=>FD(+x.toFixed(4));
function extTool(){
 const a=$('extA'),b=$('extB'),out=$('extO');if(!a||!b||!out)return;
 const HT=(l,n)=>`<span style="position:relative;display:inline-block;line-height:1">${l}<span style="position:absolute;left:0;right:0;top:-.52em;text-align:center;font-size:.85em;font-weight:700;line-height:1">^</span></span>`+(n?`<sub>${FA(n)}</sub>`:'');
 const err=t=>{out.innerHTML='<span style="color:#f87171">'+t+'</span>'};
 const A=+a.value,B=+b.value;
 if(a.value===''||b.value===''||!(A>0)||!(B>0)||A>=180||B>=180){err('دو زاویهٔ مثبت (کمتر از ۱۸۰) وارد کن.');return}
 if(A+B>=180){err('مجموع دو زاویهٔ داخلی باید کمتر از ۱۸۰° باشد، وگرنه مثلثی وجود ندارد.');return}
 const C=180-A-B;
 out.innerHTML=`<p>زاویهٔ داخلی سوم: <bdi dir="ltr" class="m">${HT('C')} = ${FA(180)}° − (${R4(A)}° + ${R4(B)}°) = ${R4(C)}°</bdi></p>`+
  `<p>زاویهٔ خارجی در رأس C: <bdi dir="ltr" class="m">${HT('C',2)} = ${HT('A')} + ${HT('B')} = ${R4(A)}° + ${R4(B)}° = <span style="color:#4ade80">${R4(A+B)}°</span></bdi></p>`+
  `<p>بررسی مکمل بودن: <bdi dir="ltr" class="m">${R4(C)}° + ${R4(A+B)}° = ${FA(180)}°</bdi></p>`+
  `<p class="tip">زاویهٔ خارجی در A برابر <bdi dir="ltr">${R4(B+C)}°</bdi> و در B برابر <bdi dir="ltr">${R4(A+C)}°</bdi> است؛ مجموع سه زاویهٔ خارجی همیشه <bdi dir="ltr">${FA(360)}°</bdi> می‌شود.</p>`;
}
function simTool(){
 const g=id=>$(id),out=g('simO');if(!out||!g('simN'))return;
 const err=t=>{out.innerHTML='<span style="color:#f87171">'+t+'</span>'};
 const n=+g('simN').value,d=+g('simD').value;
 if(g('simN').value===''||g('simD').value===''||!(n>0)||!(d>0)){err('صورت و مخرج نسبت تشابه باید عددهای مثبت باشند.');return}
 const k=n/d;
 const S=g('simS').value===''?null:+g('simS').value,P=g('simP').value===''?null:+g('simP').value,A=g('simA').value===''?null:+g('simA').value;
 if([S,P,A].some(x=>x!==null&&!(x>=0))){err('اندازه‌ها نباید منفی باشند.');return}
 let h=`<p>نسبت تشابه (شکل اول به دوم): <bdi dir="ltr" class="m">k = ${FA(n)}/${FA(d)} = ${R4(k)}</bdi></p>`;
 if(S!==null)h+=`<p>ضلع شکل دوم: <bdi dir="ltr" class="m">${R4(S)} ÷ k = <span style="color:#4ade80">${R4(S/k)}</span></bdi></p>`;
 if(P!==null)h+=`<p>محیط شکل دوم (نسبت <bdi dir="ltr">k</bdi>): <bdi dir="ltr" class="m">${R4(P)} ÷ k = <span style="color:#4ade80">${R4(P/k)}</span></bdi></p>`;
 if(A!==null)h+=`<p>مساحت شکل دوم (نسبت <bdi dir="ltr">k²</bdi>): <bdi dir="ltr" class="m">${R4(A)} ÷ k² = <span style="color:#4ade80">${R4(A/(k*k))}</span></bdi></p>`;
 h+=`<p class="tip">نسبت محیط‌ها <bdi dir="ltr">${R4(k)}</bdi> و نسبت مساحت‌ها <bdi dir="ltr">${R4(k*k)}</bdi> است.</p>`;
 out.innerHTML=h;
}

window.learn=learn;
})();
