/* ============================================================
   ریاضی نهم — فصل ۳ (استدلال و اثبات در هندسه): شکل‌ها و ابزارهای تعاملی
   همهٔ شکل‌ها با محاسبهٔ دقیق هندسی رسم می‌شوند (نه دستی)، پس
   زاویه‌ها، طول‌ها و موازی‌ها همیشه با عددهای نمایش‌داده‌شده می‌خوانند.
   engine.js بعد از نمایش هر درس G9C3.mount را صدا می‌زند؛ هر
   <div data-g9="نام"> با ابزار / شکل همنام جایگزین می‌شود.
   همین فایل در Node هم بارگذاری می‌شود تا شکل‌های ثابت سؤال‌ها ساخته شود.
   ============================================================ */
(function(root){
'use strict';
const FA=s=>String(s).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const NORM=s=>String(s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٫,،]/g,'.').trim();
const RD=Math.PI/180,r1=x=>Math.round(x*10)/10,f2=x=>Math.round(x*100)/100;
const N=x=>FA(r1(x)).replace('.','٫');
const DG=x=>'<bdi dir="ltr">'+N(x)+'°</bdi>';
const L='<bdi dir="ltr" class="m">',E='</bdi>';
const C={ln:'#2dd4bf',ln2:'#818cf8',am:'#fbbf24',pk:'#fb7185',ok:'#4ade80',mu:'#94a3b8',tx:'#f1f5f9',bg:'#0f1a30'};
const FONT='font-family="Vazirmatn,Tahoma,sans-serif"';

/* ---------- ابزارهای برداری ---------- */
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],mul=(a,k)=>[a[0]*k,a[1]*k];
const len=a=>Math.hypot(a[0],a[1]),unit=a=>mul(a,1/len(a)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1],cr=(a,b)=>a[0]*b[1]-a[1]*b[0];
const mid=(a,b)=>mul(add(a,b),.5),polar=(c,r,deg)=>[c[0]+r*Math.cos(deg*RD),c[1]+r*Math.sin(deg*RD)];
const perp=a=>[-a[1],a[0]];
const lerp=(a,b,t)=>add(a,mul(sub(b,a),t));
const foot=(p,a,b)=>{const d=sub(b,a);return add(a,mul(d,dot(sub(p,a),d)/dot(d,d)))};
const inter=(a,b,c,d)=>{const r=sub(b,a),s=sub(d,c),t=cr(sub(c,a),s)/cr(r,s);return add(a,mul(r,t))};
const angDeg=(v,a,b)=>Math.acos(Math.max(-1,Math.min(1,dot(unit(sub(a,v)),unit(sub(b,v))))))/RD;

/* ---------- ابزارهای رسم SVG ---------- */
const pt=p=>f2(p[0])+','+f2(p[1]);
const line=(a,b,c,w,ex)=>`<line x1="${f2(a[0])}" y1="${f2(a[1])}" x2="${f2(b[0])}" y2="${f2(b[1])}" stroke="${c||C.ln}" stroke-width="${w||2.6}" stroke-linecap="round" ${ex||''}/>`;
const dash=(a,b,c,w)=>line(a,b,c||C.am,w||1.8,'stroke-dasharray="5 4"');
const poly=(pts,fill,stroke,w)=>`<polygon points="${pts.map(pt).join(' ')}" fill="${fill||'rgba(45,212,191,.10)'}" stroke="${stroke||C.ln}" stroke-width="${w||2.6}" stroke-linejoin="round"/>`;
const dotp=(p,r,c)=>`<circle cx="${f2(p[0])}" cy="${f2(p[1])}" r="${r||3.5}" fill="${c||C.tx}"/>`;
const txt=(p,t,c,s,anchor)=>`<text x="${f2(p[0])}" y="${f2(p[1])}" fill="${c||C.tx}" font-size="${s||14}" text-anchor="${anchor||'middle'}" dominant-baseline="central" ${FONT} style="unicode-bidi:plaintext">${t}</text>`;
const sub_=(l,n)=>`${l}<tspan dy="4" font-size="70%">${FA(n)}</tspan><tspan dy="-4"></tspan>`;
/* برچسب رأس: از مرکز شکل دورتر می‌شود */
const vlab=(p,c,t,d,col)=>{const u=unit(sub(p,c));return txt(add(p,mul(u,d||13)),t,col||C.tx,14)};
/* کمان زاویه‌ی بین دو شعاع v→a و v→b (همیشه زاویهٔ کوچک‌تر از ۱۸۰°) */
const arc=(v,a,b,r,c,w)=>{
 const ua=unit(sub(a,v)),ub=unit(sub(b,v)),p=add(v,mul(ua,r)),q=add(v,mul(ub,r)),sw=cr(ua,ub)>0?1:0;
 return `<path d="M${pt(p)} A${r} ${r} 0 0 ${sw} ${pt(q)}" fill="none" stroke="${c||C.am}" stroke-width="${w||2.2}"/>`};
const arcLab=(v,a,b,r,t,c,s)=>{const m=unit(add(unit(sub(a,v)),unit(sub(b,v))));return txt(add(v,mul(m,r)),t,c||C.am,s||11)};
const rightMark=(v,a,b,s,c)=>{const ua=unit(sub(a,v)),ub=unit(sub(b,v)),p=add(v,mul(ua,s)),q=add(v,mul(ub,s)),o=add(p,mul(ub,s));
 return `<polyline points="${pt(p)} ${pt(o)} ${pt(q)}" fill="none" stroke="${c||C.pk}" stroke-width="1.8"/>`};
/* نشانهٔ تساوی: n خط کوتاه وسط پاره‌خط */
const tick=(a,b,n,c)=>{const m=mid(a,b),u=unit(sub(b,a)),nv=perp(u);let s='';
 for(let i=0;i<n;i++){const o=add(m,mul(u,(i-(n-1)/2)*4.5));s+=line(add(o,mul(nv,5.5)),sub(o,mul(nv,5.5)),c||C.pk,2.2)}return s};
const svg=(w,h,inner,label)=>`<svg viewBox="0 0 ${w} ${h}" class="g8svg" style="max-width:${Math.min(w*1.4,460)}px;direction:ltr" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label||''}" ${FONT}>${inner}</svg>`;
const bbox=pts=>{const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);return[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]};
/* قرار دادن یک زیرشکل در جعبه‌ای با اندازهٔ مشخص (مقیاس خودکار) */
const panel=(x,y,w,h,pts,inner,cap)=>{const b=bbox(pts),pad=24;
 return `<svg x="${x}" y="${y}" width="${w}" height="${h-(cap?18:0)}" viewBox="${f2(b[0]-pad)} ${f2(b[1]-pad)} ${f2(b[2]-b[0]+2*pad)} ${f2(b[3]-b[1]+2*pad)}" preserveAspectRatio="xMidYMid meet">${inner}</svg>`+(cap?txt([x+w/2,y+h-8],cap,C.mu,13):'')};

/* مثلث از طول سه ضلع: BC=a (قاعده)، AB=c، AC=b */
function triSides(a,b,c,s,o){const x=(c*c-b*b+a*a)/(2*a),y=Math.sqrt(Math.max(0,c*c-x*x));o=o||[0,0];
 return{B:[o[0],o[1]],C:[o[0]+a*s,o[1]],A:[o[0]+x*s,o[1]-y*s]}}
/* مثلث از دو زاویهٔ B و C (درجه) و طول قاعده */
function triAngles(B,Cc,base,o){o=o||[0,0];const A=180-B-Cc,bc=base,ab=bc*Math.sin(Cc*RD)/Math.sin(A*RD);
 return{B:[o[0],o[1]],C:[o[0]+bc,o[1]],A:[o[0]+ab*Math.cos(B*RD),o[1]-ab*Math.sin(B*RD)]}}
const orth=(A,B,Cc)=>inter(A,foot(A,B,Cc),B,foot(B,A,Cc));

/* ============================================================
   شکل‌های ثابت (برای درس‌نامه و سؤال‌ها)
   ============================================================ */
const F={};

/* خطای دید مولر–لایر */
F.muller=()=>{
 const a=[[70,52],[310,52]],b=[[70,112],[310,112]];let s='';
 s+=line(a[0],a[1],C.ln,3.2)+line(b[0],b[1],C.ln,3.2);
 [[a[0],1],[a[1],-1]].forEach(([p,d])=>{s+=line(p,[p[0]+d*22,p[1]-14],C.am,3)+line(p,[p[0]+d*22,p[1]+14],C.am,3)});
 [[b[0],-1],[b[1],1]].forEach(([p,d])=>{s+=line(p,[p[0]+d*22,p[1]-14],C.pk,3)+line(p,[p[0]+d*22,p[1]+14],C.pk,3)});
 s+=txt([190,34],'a',C.tx,15)+txt([190,94],'b',C.tx,15)+txt([190,148],'کدام پاره‌خط بلندتر است؟ (هر دو برابرند!)',C.mu,13);
 return svg(380,160,s,'خطای دید: دو پاره‌خط برابر')};

/* محل برخورد ارتفاع‌ها در سه نوع مثلث (محاسبه‌ی دقیق، با امتداد ارتفاع‌ها) */
F.ortho3=()=>{
 const defs=[['حاده',[[10,100],[130,100],[72,12]]],['قائم‌الزاویه',[[10,100],[130,100],[10,22]]],['منفرجه',[[70,100],[160,100],[45,40]]]];
 let s='';
 defs.forEach(([cap,[A,B,Cc]],i)=>{
  const H=orth(A,B,Cc);let g='';g+=poly([A,B,Cc]);
  [[A,B,Cc],[B,A,Cc],[Cc,A,B]].forEach(([v,p,q])=>{const f=foot(v,p,q),fp=lerp(p,q,0),inSeg=dot(sub(f,p),sub(q,p))>=-1e-6&&dot(sub(f,q),sub(p,q))>=-1e-6;
   if(!inSeg){const far=dot(sub(f,p),sub(q,p))<0?p:q;g+=dash(far,f,C.mu,1.6)}
   if(len(sub(v,H))>1e-6||true)g+=dash(v,f,C.am,1.8)});
  g+=dotp(H,4.5,C.pk);
  const cen=mul(add(add(A,B),Cc),1/3);
  g+=vlab(A,cen,'A',13)+vlab(B,cen,'B',13)+vlab(Cc,cen,'C',13);
  if(i!==1)g+=txt(add(H,[i===2?-14:12,-10]),'H',C.pk,13);
  const pts=[A,B,Cc,H,foot(A,B,Cc),foot(B,A,Cc),foot(Cc,A,B)];
  s+=panel(i*158,0,158,160,pts,g,cap)});
 return svg(474,160,s,'محل برخورد ارتفاع‌ها در سه نوع مثلث')};

/* نیمساز، ارتفاع، میانه، عمودمنصف (با نام رأس‌ها) */
F.segments=()=>{
 const A=[40,12],B=[0,110],Cc=[150,110];
 const tri=g=>poly([A,B,Cc])+g+txt(add(A,[0,-12]),'A')+txt(add(B,[-10,6]),'B')+txt(add(Cc,[10,6]),'C');
 const t=unit(sub(B,A)),u=unit(sub(Cc,A)),M1=lerp(B,Cc,len(sub(B,A))/(len(sub(B,A))+len(sub(Cc,A))));
 const H=foot(A,B,Cc),Mm=mid(B,Cc);
 const g1=dash(A,M1)+arc(A,B,M1,20,C.ln)+arc(A,M1,Cc,26,C.ln)+txt(add(M1,[0,14]),'M',C.am,13);
 const g2=dash(A,H)+rightMark(H,A,Cc,9)+txt(add(H,[0,14]),'H',C.am,13);
 const g3=dash(A,Mm)+tick(B,Mm,1)+tick(Mm,Cc,1)+txt(add(Mm,[0,14]),'M',C.am,13);
 const nv=[0,-1],g4=dash(add(Mm,[0,10]),add(Mm,[0,-112]))+rightMark(Mm,add(Mm,[0,-10]),Cc,9)+tick(B,Mm,1)+tick(Mm,Cc,1)+txt(add(Mm,[0,22]),'M',C.am,13);
 const P=[A,B,Cc,[75,-6],[75,130]];
 return svg(430,320,[['نیمساز',g1],['ارتفاع',g2],['میانه',g3],['عمودمنصف',g4]].map(([c,g],i)=>panel((i%2)*215,Math.floor(i/2)*160,215,160,P,tri(g),c)).join(''),'نیمساز، ارتفاع، میانه و عمودمنصف')};

/* زاویه‌های متقابل به رأس با دو خط دلخواه (alpha زاویهٔ M۱) */
F.vertical=(alpha,show)=>{alpha=alpha||65;const M=[190,88],h=alpha/2,ray=[-90-h,-90+h,90-h,90+h];
 const R=ray.map(a=>polar(M,70,a));let s='';
 s+=line(R[0],R[2],C.ln,2.8)+line(R[1],R[3],C.ln2,2.8);
 const names=[['M1',-90,C.am],['M2',0,C.pk],['M3',90,C.am],['M4',180,C.pk]];
 const rs=[[R[0],R[1]],[R[1],R[2]],[R[2],R[3]],[R[3],R[0]]];
 const vals=[alpha,180-alpha,alpha,180-alpha];
 names.forEach(([n,a,c],i)=>{const [p,q]=rs[i];s+=arc(M,p,q,21+(i%2?0:0),c,2.4);
  const m=unit(add(unit(sub(p,M)),unit(sub(q,M))));s+=txt(add(M,mul(m,i%2?50:44)),sub_(n[0],n[1])+(show?` = ${FA(r1(vals[i]))}°`:''),c,show?11.5:13)});
 s+=dotp(M,3.5)+txt(add(M,[10,10]),'M',C.tx,13);
 return svg(380,176,s,'زاویه‌های متقابل به رأس')};

/* وترهای مقابل کمان‌های مساوی: کمان AB و CD هر دو theta درجه */
F.chords=(theta,rot)=>{theta=theta||60;rot=rot||0;const O=[150,88],r=66;
 const aA=-100+rot,aB=aA+theta,aC=aA+200,aD=aC+theta;const A=polar(O,r,aA),B=polar(O,r,aB),Cc=polar(O,r,aC),D=polar(O,r,aD);
 let s=`<circle cx="${O[0]}" cy="${O[1]}" r="${r}" fill="rgba(129,140,248,.08)" stroke="${C.ln2}" stroke-width="2.6"/>`;
 [A,B,Cc,D].forEach(p=>s+=dash(O,p,C.mu,1.5));
 s+=line(A,B,C.am,3.2)+line(Cc,D,C.am,3.2)+tick(O,A,1)+tick(O,Cc,1)+tick(O,B,2)+tick(O,D,2);
 s+=arc(O,A,B,17,C.ln,2.4)+arc(O,Cc,D,17,C.ln,2.4);
 s+=arcLab(O,A,B,31,sub_('O',1),C.ln,12)+arcLab(O,Cc,D,31,sub_('O',2),C.ln,12);
 s+=dotp(O,3.5)+txt(add(O,[-9,9]),'O',C.tx,13);
 [['A',A],['B',B],['C',Cc],['D',D]].forEach(([n,p])=>s+=vlab(p,O,n,12));
 return svg(300,176,s,'وترهای مقابل به کمان‌های مساوی')};

/* قطرهای مستطیل */
F.rect=()=>{const A=[50,28],B=[250,28],Cc=[250,118],D=[50,118];let s=poly([A,B,Cc,D]);
 s+=line(A,Cc,C.am,2.4)+line(B,D,C.pk,2.4);
 [[A,D,B],[B,A,Cc],[Cc,B,D],[D,Cc,A]].forEach(([v,p,q])=>s+=rightMark(v,p,q,10));
 s+=tick(A,D,1,C.ln2)+tick(B,Cc,1,C.ln2);
 s+=txt([36,16],'A')+txt([264,16],'B')+txt([264,132],'C')+txt([36,132],'D')+txt([150,148],'AC = BD ؟',C.am,13);
 return svg(300,160,s,'قطرهای مستطیل')};

/* دو مماس بر دایره */
F.tangents=()=>{const O=[150,86],r=44,B=[150,42],A=[150,130];let s='';
 const Cc=[220,42],D=[80,130];
 s+=`<circle cx="${O[0]}" cy="${O[1]}" r="${r}" fill="rgba(129,140,248,.08)" stroke="${C.ln2}" stroke-width="2.6"/>`;
 s+=line([40,42],[260,42],C.ln,2.6)+line([40,130],[260,130],C.ln,2.6);
 s+=dash(O,B,C.mu,1.5)+dash(O,A,C.mu,1.5)+dash(Cc,D,C.mu,1.5);
 s+=rightMark(B,O,Cc,9)+rightMark(A,O,D,9)+tick(O,B,1)+tick(O,A,1);
 s+=arc(O,B,Cc,16,C.am,2.4)+arc(O,A,D,16,C.am,2.4)+arcLab(O,B,Cc,29,sub_('O',1),C.am,12)+arcLab(O,A,D,29,sub_('O',2),C.am,12);
 s+=dotp(O,3.5)+txt(add(O,[-9,3]),'O',C.tx,13);
 s+=txt([150,28],'B')+txt([234,34],'C')+txt([150,144],'A')+txt([66,138],'D');
 return svg(300,160,s,'دو مماس بر دایره')};

/* دو چندضلعی متشابه (نسبت ۱٫۸) با زاویه‌های متناظر یک‌رنگ */
F.simPoly=()=>{
 const base=[[0,38],[26,0],[66,6],[82,46],[36,70]],cols=[C.pk,C.ok,C.am,C.ln,'#c4b5fd'];
 const mk=(k,o)=>base.map(p=>[o[0]+p[0]*k,o[1]+p[1]*k]);
 const P1=mk(1,[20,50]),P2=mk(1.9,[150,20]);let s='';
 [[P1,1],[P2,1.9]].forEach(([P,k],j)=>{s+=poly(P,j?'rgba(129,140,248,.10)':'rgba(45,212,191,.10)',j?C.ln2:C.ln);
  P.forEach((p,i)=>{const a=P[(i+4)%5],b=P[(i+1)%5];s+=arc(p,a,b,9*Math.sqrt(k),cols[i],2.2)})});
 return svg(330,160,s,'دو چندضلعی متشابه')};

/* دو لوزی و دو مستطیل نامتشابه */
F.nonsim=()=>{let s='';
 const rh=(c,side,ang)=>{const d1=side*Math.cos(ang/2*RD),d2=side*Math.sin(ang/2*RD);return[[c[0]-d1,c[1]],[c[0],c[1]-d2],[c[0]+d1,c[1]],[c[0],c[1]+d2]]};
 const r1_=rh([48,60],46,60),r2_=rh([142,60],46,110);
 s+=poly(r1_)+poly(r2_,'rgba(129,140,248,.10)',C.ln2);
 [r1_,r2_].forEach(R=>R.forEach((p,i)=>s+=tick(p,R[(i+1)%4],1,C.pk)));
 s+=txt([95,112],'دو لوزی: ضلع‌ها برابر',C.mu,11.5)+txt([95,128],'ولی زاویه‌ها متفاوت',C.mu,11.5);
 s+=poly([[235,44],[295,44],[295,74],[235,74]])+poly([[310,44],[370,44],[370,89],[310,89]],'rgba(129,140,248,.10)',C.ln2);
 s+=txt([302,56],'',C.mu)+txt([265,36],'۶۰',C.mu,11)+txt([225,59],'۳۰',C.mu,11)+txt([340,36],'۶۰',C.mu,11)+txt([383,67],'۴۵',C.mu,11);
 s+=txt([302,112],'دو مستطیل: ضلع‌ها',C.mu,11.5)+txt([302,128],'متناسب نیستند',C.mu,11.5);
 return svg(400,140,s,'دو لوزی و دو مستطیل نامتشابه')};

/* مثلث‌های متشابه با ضلع‌های ۴،۵،۷ و ۱۲،۱۵،۲۱ (محاسبهٔ دقیق) */
F.simTri2=()=>{
 const u=6.6,T1=triSides(4,7,5,u,[34,120]),T2=triSides(12,21,15,u,[150,128]);
 const draw=(T,labs,col,fill)=>{const cen=mul(add(add(T.A,T.B),T.C),1/3);let g=poly([T.A,T.B,T.C],fill,col);
  g+=txt(add(mid(T.B,T.C),[0,13]),labs[0],col,13)+txt(add(mid(T.A,T.B),mul(unit(sub(mid(T.A,T.B),cen)),15)),labs[1],col,13)+txt(add(mid(T.A,T.C),mul(unit(sub(mid(T.A,T.C),cen)),17)),labs[2],col,13);
  g+=arc(T.B,T.C,T.A,10,C.pk,2)+arc(T.C,T.A,T.B,10,C.am,2)+arc(T.A,T.B,T.C,10,C.ok,2);return g};
 return svg(330,160,draw(T1,['4','5','7'],C.ln,'rgba(45,212,191,.10)')+draw(T2,['x−1','15','2y+3'],C.ln2,'rgba(129,140,248,.10)'),'دو مثلث متشابه')};

/* دو مستطیل متشابه MNPQ ⊂ MNCD: MN=24، MQ=16، NC=36 */
F.rectNest=()=>{const s_=3.3,M=[70,160],Nn=[70+24*s_,160],Cc=[Nn[0],160-36*s_],D=[M[0],Cc[1]],Pp=[Nn[0],160-16*s_],Q=[M[0],Pp[1]];
 let s=poly([M,Nn,Cc,D],'rgba(129,140,248,.10)',C.ln2)+poly([M,Nn,Pp,Q],'rgba(45,212,191,.16)',C.ln);
 s+=txt(add(M,[-12,10]),'M')+txt(add(Nn,[12,10]),'N')+txt(add(Cc,[12,-8]),'C')+txt(add(D,[-12,-8]),'D')+txt(add(Pp,[14,2]),'P')+txt(add(Q,[-14,2]),'Q');
 s+=txt(add(mid(M,Nn),[0,16]),'MN = ۲۴',C.am,13)+txt(add(mid(M,Q),[-26,0]),'۱۶',C.ln,13)+txt(add(mid(Nn,Cc),[44,-6]),'NC = ?',C.pk,13);
 return svg(280,196,s,'دو مستطیل متشابه')};

/* دو مثلث قائم‌الزاویه با وتر مشترک BC (BC نیمساز زاویهٔ B) */
F.hypShared=()=>{const B=[40,88],Cc=[230,88],th=32,bc=190,ab=bc*Math.cos(th*RD);
 const A=polar(B,ab,-th),D=polar(B,ab,th);let s=poly([B,A,Cc],'rgba(45,212,191,.10)',C.ln)+poly([B,D,Cc],'rgba(129,140,248,.10)',C.ln2);
 s+=rightMark(A,B,Cc,9)+rightMark(D,B,Cc,9)+arc(B,Cc,A,28,C.am,2.2)+arc(B,Cc,D,34,C.am,2.2);
 s+=arcLab(B,Cc,A,46,sub_('B',1),C.am,12)+arcLab(B,Cc,D,52,sub_('B',2),C.am,12);
 s+=txt(add(B,[-12,0]),'B')+txt(add(Cc,[12,0]),'C')+txt(add(A,[4,-12]),'A')+txt(add(D,[4,12]),'D');
 return svg(270,176,s,'دو مثلث قائم‌الزاویه با وتر مشترک')};

/* فاصلهٔ نقطهٔ P روی نیمساز (alpha زاویهٔ A؛ dev انحراف P از نیمساز) */
F.bisect=(alpha,t,dev)=>{alpha=alpha||56;t=t||120;dev=dev||0;const A=[34,88],h=alpha/2;
 const rB=polar(A,165,-h),rC=polar(A,165,h);const P=polar(A,t,dev);
 const B=foot(P,A,rB),Cc=foot(P,A,rC),d1=len(sub(P,B)),d2=len(sub(P,Cc));
 let s=line(A,rB,C.ln2,2.6)+line(A,rC,C.ln2,2.6)+dash(A,polar(A,170,0),C.mu,1.5);
 s+=line(P,B,C.pk,2.6)+line(P,Cc,C.pk,2.6)+rightMark(B,A,P,8)+rightMark(Cc,A,P,8);
 s+=arc(A,rB,polar(A,100,0),24,C.ln,2.2)+arc(A,polar(A,100,0),rC,30,C.ln,2.2);
 s+=dotp(P,4.5,C.am)+txt(add(P,[10,-11]),'P',C.am,14)+txt(add(A,[-12,0]),'A')+txt(add(B,[0,-12]),'B')+txt(add(Cc,[0,12]),'C');
 if(Math.abs(dev)<.01){s+=tick(P,B,1)+tick(P,Cc,1)}
 return{svg:svg(320,176,s,'فاصلهٔ نقطهٔ روی نیمساز از دو ضلع'),d1,d2}};

/* مثلثی که با دو زاویه ساخته می‌شود: زاویهٔ خارجی در C */
F.exterior=(A_,B_)=>{A_=A_||50;B_=B_||60;const T=triAngles(B_,180-A_-B_,190,[40,120]);let s=poly([T.A,T.B,T.C]);
 const R=[T.C[0]+70,T.C[1]];s+=line(T.C,R,C.pk,2.8);
 s+=arc(T.A,T.B,T.C,20,C.am)+arc(T.B,T.A,T.C,24,C.ok)+arc(T.C,T.B,T.A,22,C.ln)+arc(T.C,R,T.A,30,C.pk,2.8);
 const Cint=180-A_-B_;
 s+=arcLab(T.A,T.B,T.C,36,'A',C.am,11)+arcLab(T.B,T.A,T.C,40,'B',C.ok,11)+arcLab(T.C,T.B,T.A,40,sub_('C',1),C.ln,11)+arcLab(T.C,R,T.A,48,sub_('C',2),C.pk,12);
 s+=txt(add(T.A,[0,-14]),'A')+txt(add(T.B,[-12,8]),'B')+txt(add(T.C,[8,14]),'C');
 return svg(320,170,panel(0,0,320,170,[T.A,T.B,T.C,R],s),'زاویهٔ خارجی مثلث')};

/* مثال ناقض ض‌ض‌ز: دو مثلث متفاوت با AC=AC' (زاویهٔ B و ضلع AB مشترک) */
F.ssa=()=>{const B=[30,130],bet=38,c=170,a=118;const A=polar(B,c,-bet),h=c*Math.sin(bet*RD),d=Math.sqrt(a*a-h*h),Fp=[A[0],130];
 const C1=[Fp[0]-d,130],C2=[Fp[0]+d,130];let s=line(B,[C2[0]+34,130],C.mu,1.6);
 s+=poly([A,B,C1],'rgba(45,212,191,.16)',C.ln,2.6)+dash(A,C2,C.pk,2.4);
 s+=tick(A,C1,2,C.am)+tick(A,C2,2,C.am)+arc(B,C1,A,28,C.ok,2.2)+arcLab(B,C1,A,42,'B',C.ok,12)+tick(A,B,1,C.ln2);
 s+=txt(add(A,[0,-13]),'A')+txt(add(B,[-12,8]),'B')+txt(add(C1,[0,14]),"C")+txt(add(C2,[0,14]),"C′");
 return svg(380,170,panel(0,0,380,170,[A,B,C1,C2,[B[0]-14,140],[C2[0]+40,142]],s),'ض‌ض‌ز: دو مثلث غیرهم‌نهشت')};

/* ز‌ز‌ز: دو مثلث متشابه غیرهم‌نهشت */
F.aaa=()=>{const T1=triAngles(55,65,70,[0,0]),T2=triAngles(55,65,150,[0,0]);let s='';
 const mk=(T,col)=>poly([T.A,T.B,T.C],'rgba(45,212,191,.10)',col)+arc(T.B,T.C,T.A,13,C.pk)+arc(T.C,T.A,T.B,13,C.am)+arc(T.A,T.B,T.C,13,C.ok);
 return svg(380,150,panel(0,0,130,150,[T1.A,T1.B,T1.C],mk(T1,C.ln),'')+panel(140,0,240,150,[T2.A,T2.B,T2.C],mk(T2,C.ln2),''),'ز‌ز‌ز: سه زاویهٔ برابر ولی هم‌نهشت نیستند')};

/* اثبات مجموع زاویه‌ها: خط موازی از رأس A */
F.anglesum=(B_,C_)=>{B_=B_||52;C_=C_||64;const T=triAngles(B_,C_,200,[50,128]);const Dp=[T.A[0]-120,T.A[1]],Ep=[T.A[0]+120,T.A[1]];
 let s=poly([T.A,T.B,T.C])+line(Dp,Ep,C.pk,2.4);
 s+=arc(T.B,T.C,T.A,22,C.am)+arc(T.C,T.B,T.A,22,C.ok);
 s+=arc(T.A,Dp,T.B,22,C.am)+arc(T.A,T.B,T.C,22,C.ln)+arc(T.A,T.C,Ep,22,C.ok);
 s+=arcLab(T.B,T.C,T.A,38,'B',C.am,12)+arcLab(T.C,T.B,T.A,38,'C',C.ok,12)+arcLab(T.A,Dp,T.B,40,sub_('A',3),C.am,12)+arcLab(T.A,T.B,T.C,38,sub_('A',1),C.ln,12)+arcLab(T.A,T.C,Ep,40,sub_('A',2),C.ok,12);
 s+=txt(add(Dp,[-8,0]),'D',C.pk)+txt(add(Ep,[8,0]),'E',C.pk)+txt(add(T.A,[0,-14]),'A')+txt(add(T.B,[-12,8]),'B')+txt(add(T.C,[12,8]),'C')+txt([T.A[0]-60,T.A[1]-12],'DE ∥ BC',C.pk,12);
 return svg(340,170,panel(0,0,340,170,[T.A,T.B,T.C,Dp,Ep],s),'اثبات مجموع زاویه‌های مثلث')};

root.G9F=F;
root.G9U={FA,N,DG,L,E,C,add,sub,mul,len,unit,dot,mid,polar,lerp,foot,inter,orth,angDeg,line,dash,poly,dotp,txt,sub_,vlab,arc,arcLab,rightMark,tick,svg,panel,triSides,triAngles,r1,f2,NORM};

if(typeof document==='undefined')return;
const F_=F;

/* ============================================================
   ابزارهای تعاملی (فقط در مرورگر)
   ============================================================ */
const W={};
const q$=(el,k)=>el.querySelector('[data-k="'+k+'"]');
const box=(el,title,sub,body)=>{el.className='g8w';el.innerHTML=`<div class="g8h">${title}</div>${sub?`<div class="g8s">${sub}</div>`:''}${body}`};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const slider=(k,label,min,max,val,step)=>`<label class="g8ctl"><span>${label}: <b class="g8val" data-k="${k}v"></b></span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step||1}" value="${val}"></label>`;
const bindSliders=(el,keys,fn,fmt)=>{const run=()=>{const v={};keys.forEach(k=>{const e=q$(el,k);v[k]=+e.value;const o=q$(el,k+'v');if(o)o.textContent=(fmt&&fmt[k])?fmt[k](v[k]):FA(v[k])});fn(v)};
 keys.forEach(k=>q$(el,k).addEventListener('input',run));run()};

/* ---- شکل ثابت با زیرنویس ---- */
W.fig=el=>{const f=F[el.dataset.f];if(!f)return;const r=f();el.className='g8fig';el.innerHTML=(typeof r==='string'?r:r.svg)+(el.dataset.cap?`<div class="g8hint" style="margin:2px 0 8px">${el.dataset.cap}</div>`:'')};

/* ---- چندگزینه‌ای تک‌سؤالی (موتور مشترک بازی‌ها) ---- */
function mcq(el,o){
 let i=0,sc=0,order=shuffle(o.items.map((_,k)=>k));
 const draw=()=>{
  if(i>=order.length){box(el,o.title,'',`<div class="g8score" style="font-size:1.1rem">نتیجه: ${FA(sc)} از ${FA(order.length)} ${sc===order.length?'🏆 عالی!':sc>=order.length*.7?'👏 خوب بود':'💪 یک بار دیگر مرور کن'}</div><div class="g8btns"><button class="g8mini" data-k="again">🔁 دوباره</button></div>`);
   q$(el,'again').onclick=()=>{i=0;sc=0;order=shuffle(order);draw()};return}
  const it=o.items[order[i]],opts=o.fixed?o.opts.map((t,k)=>[t,k]):shuffle(it.o.map((t,k)=>[t,k]));
  box(el,o.title,o.sub,`<div class="g8score">سؤال ${FA(i+1)} از ${FA(order.length)} · امتیاز ${FA(sc)}</div><div class="g8q" style="margin:10px 0">${it.q}</div>${it.f?`<div class="g8fig">${it.f()}</div>`:''}<div class="g8chips" data-k="o">${opts.map(([t,k])=>`<button class="g8chip" data-i="${k}">${t}</button>`).join('')}</div><div data-k="fb" aria-live="polite"></div>`);
  const correct=o.fixed?o.opts.indexOf(it.a):it.a;
  el.querySelectorAll('.g8chip').forEach(b=>b.onclick=()=>{
   const ok=+b.dataset.i===correct;if(ok)sc++;
   el.querySelectorAll('.g8chip').forEach(x=>{x.disabled=true;if(+x.dataset.i===correct)x.classList.add('on')});
   if(!ok)b.style.borderColor='#ef4444';
   q$(el,'fb').innerHTML=`<p class="${ok?'g8good':'g8bad'}">${ok?'✅ درست!':'❌ نادرست.'} ${it.w}</p><div class="g8btns"><button class="g8mini" data-k="nx">${i+1<order.length?'سؤال بعدی':'دیدن نتیجه'}</button></div>`;
   q$(el,'nx').onclick=()=>{i++;draw()};q$(el,'nx').focus()})};
 draw()}

const TYPES=['شهودی','استقرایی','تمثیلی','استنتاجی'];
W.reason=el=>mcq(el,{title:'🎮 بازی: نوع استدلال را تشخیص بده',sub:'هر استدلال از کدام نوع است؟',fixed:true,opts:TYPES,items:[
 {q:'«از پنجره دیدم دو ریل راه‌آهن در دوردست به هم می‌رسند؛ پس ریل‌ها به هم می‌رسند.»',a:'شهودی',w:'نتیجه فقط از دیدن به دست آمده است؛ چشم دچار خطا می‌شود.'},
 {q:'«سه مثلث کشیدم و زاویه‌هایشان را اندازه گرفتم؛ هر بار مجموع ۱۸۰° شد. پس مجموع زاویه‌های هر مثلث ۱۸۰° است.»',a:'استقرایی',w:'از چند مشاهدهٔ جزئی به یک نتیجهٔ کلی رسیده‌ایم؛ قطعی نیست.'},
 {q:'«گوشی احمد از این مدل است و باتری‌اش خوب است؛ گوشی من هم از همین مدل است، پس باتری‌اش خوب است.»',a:'تمثیلی',w:'از شباهت دو چیز نتیجه گرفته شده است.'},
 {q:'«هر مربع لوزی است و در هر لوزی قطرها بر هم عمودند؛ پس در هر مربع قطرها بر هم عمودند.»',a:'استنتاجی',w:'از یک قاعدهٔ کلی درست به یک مورد خاص رسیده‌ایم؛ معتبرترین نوع.'},
 {q:'«به نظرم ماهِ نزدیک افق بزرگ‌تر از ماهِ بالای آسمان است.»',a:'شهودی',w:'این برداشت فقط به حواس تکیه دارد (خطای دید).'},
 {q:'«۲ و ۳ و ۵ و ۷ اول‌اند و کوچک‌تر از ۱۰؛ پس هر عدد اولی کوچک‌تر از ۱۰ است.»',a:'استقرایی',w:'چند مورد دیدیم و کلی‌سازی کردیم؛ ۱۱ مثال نقض است.'},
 {q:'«هر عدد زوج بر ۲ بخش‌پذیر است و ۱۲۴ زوج است؛ پس ۱۲۴ بر ۲ بخش‌پذیر است.»',a:'استنتاجی',w:'قاعدهٔ کلی + مورد خاص ⇒ نتیجهٔ قطعی.'},
 {q:'«علی با دویدن صبحگاهی قوی شد؛ برادر هم‌سن‌وسالش هم پس با دویدن قوی می‌شود.»',a:'تمثیلی',w:'استدلال بر شباهت دو نفر استوار است و قطعی نیست.'}]});

W.cx=el=>mcq(el,{title:'🎯 مثال نقض‌یاب',sub:'کدام گزینه ادعا را رد می‌کند؟',items:[
 {q:'ادعا: «هر عدد اول فرد است.»',o:['عدد ۲','عدد ۹','عدد ۳','عدد ۱۵'],a:0,w:'۲ اول است ولی فرد نیست. ۹ و ۱۵ اول نیستند و ۳ ادعا را تأیید می‌کند.'},
 {q:'ادعا: «مجموع هر دو عدد فرد، فرد است.»',o:['۳ + ۵ = ۸','۲ + ۳ = ۵','۴ + ۷ = ۱۱','هیچ مثال نقضی ندارد'],a:0,w:'۳ و ۵ فردند ولی مجموع‌شان ۸ زوج است. در سه گزینهٔ دیگر هر دو عدد فرد نیستند.'},
 {q:'ادعا: «هر چهارضلعی با چهار ضلع برابر، مربع است.»',o:['لوزی غیرمربع','مربع','مستطیل غیرمربع','ذوزنقه'],a:0,w:'لوزی با زاویه‌های غیر قائمه چهار ضلع برابر دارد ولی مربع نیست.'},
 {q:'ادعا: «قطرهای هر چهارضلعی برابرند.»',o:['مستطیل','مربع','لوزی غیرمربع','ذوزنقهٔ متساوی‌الساقین'],a:2,w:'قطرهای لوزی غیرمربع برابر نیستند. در مستطیل، مربع و ذوزنقهٔ متساوی‌الساقین برابرند و ادعا را رد نمی‌کنند.'},
 {q:'ادعا: «زاویهٔ خارجی هر مثلث از هر یک از دو زاویهٔ داخلی غیرمجاور خود بزرگ‌تر است.»',o:['مثلث قائم‌الزاویه','مثلث متساوی‌الاضلاع','ادعا قضیه است و مثال نقض ندارد','مثلث منفرجه'],a:2,w:'این همان قضیهٔ زاویهٔ خارجی است (زاویهٔ خارجی = مجموع دو زاویهٔ مثبت) و همیشه برقرار است.'},
 {q:'ادعا: «مساحت هر مستطیل از مساحت هر مربع بیشتر است.»',o:['مستطیل ۱×۲ و مربع ۵×۵','مستطیل ۳×۴ و مربع ۲×۲','مستطیل ۱۰×۱۰ و مربع ۱×۱','هیچ مثال نقضی ندارد'],a:0,w:'مساحت مستطیل ۲ و مربع ۲۵ است؛ پس ادعا نادرست است.'}]});

W.fhq=el=>mcq(el,{title:'🧩 فرض یا حکم؟',sub:'بخش مشخص‌شده در گزاره، فرض است یا حکم؟',fixed:true,opts:['فرض','حکم'],items:[
 {q:'«اگر <b>دو زاویه متقابل به رأس باشند</b>، آنگاه با هم برابرند.»',a:'فرض',w:'بعد از «اگر» فرض می‌آید.'},
 {q:'«اگر دو زاویه متقابل به رأس باشند، آنگاه <b>با هم برابرند</b>.»',a:'حکم',w:'بعد از «آنگاه» حکم می‌آید؛ همان چیزی که باید ثابت شود.'},
 {q:'«در <b>مثلث متساوی‌الساقین</b> زاویه‌های مجاور قاعده برابرند.»',a:'فرض',w:'داده‌ی مسئله مثلث متساوی‌الساقین بودن است.'},
 {q:'«در مثلث متساوی‌الساقین <b>زاویه‌های مجاور قاعده برابرند</b>.»',a:'حکم',w:'برابری زاویه‌ها خواستهٔ مسئله است.'},
 {q:'«اگر <b>ABCD مستطیل باشد</b>، قطرهایش برابرند.»',a:'فرض',w:'مستطیل بودن داده شده است.'},
 {q:'«اگر نقطه‌ای روی نیمساز یک زاویه باشد، <b>از دو ضلع آن زاویه به یک فاصله است</b>.»',a:'حکم',w:'هم‌فاصله بودن چیزی است که باید ثابت شود.'},
 {q:'«اگر <b>دو مثلث هم‌نهشت باشند</b>، محیط‌هایشان برابر است.»',a:'فرض',w:'هم‌نهشتی داده‌ی مسئله است.'},
 {q:'«اگر دو مثلث هم‌نهشت باشند، <b>محیط‌هایشان برابر است</b>.»',a:'حکم',w:'نتیجه‌ای که باید به آن برسیم.'}]});

W.congcase=el=>mcq(el,{title:'🔺 کدام حالت هم‌نهشتی؟',sub:'(در △ABC و △DEF)، با داده‌های زیر کدام حالت به کار می‌رود؟',fixed:true,
 opts:['ض‌ض‌ض','ض‌ز‌ض','ز‌ض‌ز','وتر و یک ضلع','وتر و زاویهٔ تند','هم‌نهشتی نتیجه نمی‌شود'],items:[
 {q:`${L}AB = DE${E}، ${L}BC = EF${E}، ${L}AC = DF${E}`,a:'ض‌ض‌ض',w:'سه ضلع دو به دو برابرند.'},
 {q:`${L}AB = DE${E}، ${L}∠B = ∠E${E}، ${L}BC = EF${E}`,a:'ض‌ز‌ض',w:'زاویهٔ B بین دو ضلع AB و BC است (و E بین DE و EF).'},
 {q:`${L}∠A = ∠D${E}، ${L}AB = DE${E}، ${L}∠B = ∠E${E}`,a:'ز‌ض‌ز',w:'ضلع AB بین دو زاویهٔ A و B است.'},
 {q:'دو مثلث قائم‌الزاویه: وتر‌ها برابر و یک ضلع قائمه برابر',a:'وتر و یک ضلع',w:'مخصوص مثلث قائم‌الزاویه.'},
 {q:'دو مثلث قائم‌الزاویه: وترها برابر و یک زاویهٔ تند برابر',a:'وتر و زاویهٔ تند',w:'مخصوص مثلث قائم‌الزاویه.'},
 {q:`${L}AB = DE${E}، ${L}AC = DF${E}، ${L}∠B = ∠E${E} (زاویه بین آن دو ضلع نیست)`,a:'هم‌نهشتی نتیجه نمی‌شود',w:'ض‌ض‌ز (زاویهٔ غیرمحصور) حالت هم‌نهشتی نیست؛ شکل «ض‌ض‌ز» در همین درس را ببین.'},
 {q:`${L}∠A = ∠D${E}، ${L}∠B = ∠E${E}، ${L}∠C = ∠F${E}`,a:'هم‌نهشتی نتیجه نمی‌شود',w:'سه زاویهٔ برابر فقط تشابه می‌دهد.'},
 {q:`${L}∠A = ∠D${E}، ${L}∠B = ∠E${E}، ${L}BC = EF${E} (ضلع بین دو زاویه نیست)`,a:'ز‌ض‌ز',w:'چون مجموع زاویه‌ها ۱۸۰° است، زاویهٔ سوم هم برابر می‌شود (∠C = ∠F)، پس ضلع BC بین ∠B و ∠C قرار می‌گیرد و ز‌ض‌ز داریم.'}]});

W.flaw=el=>mcq(el,{title:'🕵️ اشکال اثبات را پیدا کن',sub:'در هر اثبات، مشکل چیست؟',fixed:true,
 opts:['اندازه‌گیری به‌جای استدلال','استفاده از حکم به‌عنوان دلیل','استفاده از ض‌ض‌ز','اثبات درست است'],items:[
 {q:'«قطرهای مستطیل برابرند، چون در مستطیل ۳ در ۵ هر دو را با خط‌کش اندازه گرفتم و هر دو ۵٫۸ سانتی‌متر شد.»',a:'اندازه‌گیری به‌جای استدلال',w:'اندازه‌گیری یک شکل، فقط یک مورد است و تقریبی هم هست.'},
 {q:'«ثابت می‌کنیم در مثلث ABC که ∠B = ∠C، داریم AB = AC. چون AB = AC است، پس ∠B = ∠C.»',a:'استفاده از حکم به‌عنوان دلیل',w:'دلیل آوردن حکم برای خودش دور باطل است.'},
 {q:'«دو مثلث AB = DE، AC = DF و ∠B = ∠E دارند؛ پس هم‌نهشت‌اند.»',a:'استفاده از ض‌ض‌ز',w:'زاویه بین دو ضلع معلوم نیست؛ ض‌ض‌ز حالت هم‌نهشتی نیست.'},
 {q:'«در △ABM و △ACM: AB = AC (فرض)، BM = MC (AM میانه است)، AM = AM (مشترک)؛ پس △ABM ≅ △ACM (ض‌ض‌ض).»',a:'اثبات درست است',w:'هر قدم علت دارد و حالت هم‌نهشتی درست نام برده شده است.'}]});

W.glossmatch=el=>mcq(el,{title:'📖 تعریف را به اصطلاح وصل کن',sub:'این تعریف مربوط به کدام اصطلاح است؟',items:[
 {q:'پاره‌خطی که یک رأس مثلث را به وسط ضلع مقابل وصل می‌کند.',o:['میانه','ارتفاع','نیمساز','عمودمنصف'],a:0,w:'میانه رأس را به وسط ضلع مقابل می‌برد.'},
 {q:'پاره‌خطی از یک رأس که بر ضلع مقابل (یا امتداد آن) عمود است.',o:['ارتفاع','میانه','نیمساز','مثال نقض'],a:0,w:'ارتفاع بر ضلع مقابل عمود است.'},
 {q:'خطی که از وسط یک پاره‌خط می‌گذرد و بر آن عمود است.',o:['عمودمنصف','میانه','نیمساز','مماس'],a:0,w:'عمودمنصف = عمود + منصف (نصف‌کننده).'},
 {q:'نمونه‌ای که یک ادعای کلی را نادرست نشان می‌دهد.',o:['مثال نقض','حکم','تعمیم','فرض'],a:0,w:'یک مثال نقض برای رد ادعا کافی است.'},
 {q:'اطلاعاتی که در صورت مسئله به ما داده شده است.',o:['فرض','حکم','تعمیم','مقیاس'],a:0,w:'فرض = داده‌ها؛ حکم = خواسته.'},
 {q:'گسترش نتیجه‌ای که برای یک عضو ثابت شده به همهٔ عضوهای مشابه.',o:['تعمیم','تمثیل','تشابه','مماس'],a:0,w:'اگر استدلال فقط به ویژگی‌های مشترک وابسته باشد، می‌توان تعمیم داد.'},
 {q:'دو شکلی که بتوان یکی را دقیقاً روی دیگری منطبق کرد.',o:['هم‌نهشت','متشابه','متقابل به رأس','مکمل'],a:0,w:'در هم‌نهشتی اندازه‌ها هم برابرند (نسبت تشابه ۱).'},
 {q:'نسبت طول نقشه به طول واقعی، که معمولاً به شکل ۱:n نوشته می‌شود.',o:['مقیاس','محیط','نسبت مساحت‌ها','حکم'],a:0,w:'مقیاس همان نسبت تشابه نقشه و طبیعت است.'},
 {q:'خطی که دایره را فقط در یک نقطه قطع می‌کند.',o:['مماس','وتر','قطر','نیمساز'],a:0,w:'شعاع در نقطهٔ تماس بر مماس عمود است.'}]});

/* ---- مرتب‌کردن مراحل اثبات ---- */
const PROOFS={
 ext:{t:'قضیهٔ زاویهٔ خارجی',s:[['مجموع زاویه‌های داخلی مثلث','A + B + C₁ = ۱۸۰°'],['زاویهٔ خارجی و داخلیِ مجاورش مکمل‌اند','C₁ + C₂ = ۱۸۰°'],['برابری سمت‌های چپ دو تساوی','A + B + C₁ = C₁ + C₂'],['حذف C₁ از دو طرف','C₂ = A + B']]},
 vert:{t:'برابری زاویه‌های متقابل به رأس',s:[['M₁ و M₂ روی یک خط راست‌اند','M₁ + M₂ = ۱۸۰°'],['M₃ و M₂ هم روی یک خط راست‌اند','M₃ + M₂ = ۱۸۰°'],['برابری سمت‌های چپ','M₁ + M₂ = M₃ + M₂'],['حذف M₂ از دو طرف','M₁ = M₃']]},
 sum:{t:'مجموع زاویه‌های داخلی مثلث',s:[['از A خط DE را موازی BC رسم می‌کنیم','DE ∥ BC'],['موازی و مورب (AB): زاویه‌های متبادل','A₃ = B'],['موازی و مورب (AC): زاویه‌های متبادل','A₂ = C'],['سه زاویه روی خط راست DE','A₃ + A₁ + A₂ = ۱۸۰°'],['جای‌گذاری','B + A₁ + C = ۱۸۰°']]},
 cong:{t:'برابری زاویه‌های قاعدهٔ متساوی‌الساقین',s:[['AM نیمساز زاویهٔ A را رسم می‌کنیم','A₁ = A₂'],['فرض متساوی‌الساقین','AB = AC'],['ضلع مشترک','AM = AM'],['حالت ض‌ز‌ض','△ABM ≅ △ACM'],['اجزای متناظر','∠B = ∠C']]},
 rect:{t:'برابری قطرهای مستطیل',s:[['ضلع‌های روبه‌روی مستطیل','AD = BC'],['زاویه‌های مستطیل','∠D = ∠C = ۹۰°'],['ضلع مشترک','DC = DC'],['حالت ض‌ز‌ض','△ADC ≅ △BCD'],['اجزای متناظر','AC = BD']]}
};
W.order=el=>{
 const keys=(el.dataset.set||'ext').split(',');let cur=keys[0];
 const start=()=>{const P=PROOFS[cur];let next=0,mist=0;const sh=shuffle(P.s.map((_,i)=>i));
  box(el,'🧱 اثبات را مرتب کن',`${P.t}: گام‌ها را به ترتیب درست بزن.`,
   (keys.length>1?`<div class="g8chips">${keys.map(k=>`<button class="g8chip ${k===cur?'on':''}" data-p="${k}">${PROOFS[k].t}</button>`).join('')}</div>`:'')+
   `<div data-k="done" class="g8info"></div><div class="g8chips" data-k="pool" style="flex-direction:column;align-items:stretch">${sh.map(i=>`<button class="g8chip" data-i="${i}" style="text-align:right">${P.s[i][0]}</button>`).join('')}</div><div data-k="fb" class="g8hint"></div><div class="g8btns"><button class="g8mini" data-k="rs">🔁 از اول</button></div>`);
  el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{cur=b.dataset.p;start()});
  q$(el,'rs').onclick=start;
  el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{
   if(+b.dataset.i===next){b.disabled=true;b.style.display='none';
    q$(el,'done').innerHTML+=`<div class="g8good">${FA(next+1)}) ${P.s[next][0]} ← ${L}${P.s[next][1].replace(/[0-9]/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d])}${E}</div>`;next++;
    q$(el,'fb').textContent='';
    if(next===P.s.length)q$(el,'fb').innerHTML=`<span class="g8good">🎉 اثبات کامل شد! ${mist?'با '+FA(mist)+' اشتباه':'بدون هیچ اشتباه'}.</span>`}
   else{mist++;q$(el,'fb').innerHTML='<span class="g8bad">این گام الان درست نیست؛ ببین چه چیزی باید اول بیاید.</span>'}})};
 start()};

/* ---- زاویهٔ خارجی زنده ---- */
W.extlive=el=>{box(el,'🔬 زاویهٔ خارجی را بکش','دو زاویهٔ A و B را عوض کن؛ زاویهٔ خارجی همیشه برابر A+B است.',slider('a','زاویهٔ A',15,120,50)+slider('b','زاویهٔ B',15,120,60)+`<div data-k="fig" class="g8fig"></div><div data-k="o" class="g8info"></div>`);
 bindSliders(el,['a','b'],v=>{const A=v.a,B=v.b,Cc=180-A-B;if(Cc<=2){q$(el,'o').innerHTML='<span class="g8bad">مجموع A و B باید کمتر از ۱۸۰° باشد.</span>';return}
  q$(el,'fig').innerHTML=F.exterior(A,B);
  q$(el,'o').innerHTML=`<div>زاویهٔ داخلی سوم: ${L}C₁ = ۱۸۰° − ${FA(A)}° − ${FA(B)}° = ${FA(Cc)}°${E}</div><div>زاویهٔ خارجی: ${L}C₂ = ۱۸۰° − ${FA(Cc)}° = <span style="color:#4ade80">${FA(A+B)}°</span>${E}</div><div>${L}A + B = ${FA(A)}° + ${FA(B)}° = ${FA(A+B)}°${E} ✔</div>`},{a:x=>FA(x)+'°',b:x=>FA(x)+'°'})};

/* ---- زاویه‌های متقابل به رأس ---- */
W.vertlive=el=>{box(el,'🔬 زاویه‌های متقابل به رأس','زاویهٔ بین دو خط را عوض کن؛ M₁ و M₃ (و M₂ و M₄) همیشه برابرند.',slider('a','زاویهٔ M₁',15,165,65)+`<div data-k="fig" class="g8fig"></div><div data-k="o" class="g8info"></div>`);
 bindSliders(el,['a'],v=>{q$(el,'fig').innerHTML=F.vertical(v.a,true);
  q$(el,'o').innerHTML=`${L}M₁ + M₂ = ${FA(v.a)}° + ${FA(180-v.a)}° = ۱۸۰°${E}<br>${L}M₁ = M₃ = ${FA(v.a)}°${E} و ${L}M₂ = M₄ = ${FA(180-v.a)}°${E}`},{a:x=>FA(x)+'°'})};

/* ---- مجموع زاویه‌های مثلث ---- */
W.sumlive=el=>{box(el,'🔬 اثبات مجموع زاویه‌ها','B و C را عوض کن؛ با خط موازی، A₃ = B و A₂ = C و جمع سه زاویهٔ رأس A همیشه ۱۸۰° است.',slider('b','زاویهٔ B',20,100,52)+slider('c','زاویهٔ C',20,100,64)+`<div data-k="fig" class="g8fig"></div><div data-k="o" class="g8info"></div>`);
 bindSliders(el,['b','c'],v=>{const A1=180-v.b-v.c;if(A1<=3){q$(el,'o').innerHTML='<span class="g8bad">مجموع B و C باید کمتر از ۱۸۰° باشد.</span>';return}
  q$(el,'fig').innerHTML=F.anglesum(v.b,v.c);
  q$(el,'o').innerHTML=`${L}A₃ = B = ${FA(v.b)}°${E} · ${L}A₂ = C = ${FA(v.c)}°${E} · ${L}A₁ = ${FA(A1)}°${E}<br>${L}A₃ + A₁ + A₂ = ${FA(v.b)}° + ${FA(A1)}° + ${FA(v.c)}° = ۱۸۰°${E} ✔`},{b:x=>FA(x)+'°',c:x=>FA(x)+'°'})};

/* ---- وترهای مقابل کمان‌های مساوی ---- */
W.chordlive=el=>{box(el,'🔬 کمان مساوی ⇒ وتر مساوی','اندازهٔ کمان و جای وتر دوم را عوض کن (شعاع = ۵ واحد).',slider('t','اندازهٔ کمان',20,150,60)+slider('r','چرخش وتر دوم',0,150,0)+`<div data-k="fig" class="g8fig"></div><div data-k="o" class="g8info"></div>`);
 bindSliders(el,['t','r'],v=>{q$(el,'fig').innerHTML=F.chords(v.t,v.r);const c=10*Math.sin(v.t*RD/2);
  q$(el,'o').innerHTML=`زاویهٔ مرکزی ${L}O₁ = O₂ = ${FA(v.t)}°${E}<br>${L}AB = CD = 2·۵·sin(${FA(r1(v.t/2))}°) ≈ ${N(c)}${E}`},{t:x=>FA(x)+'°',r:x=>FA(x)+'°'})};

/* ---- قطرهای مستطیل و متوازی‌الاضلاع ---- */
W.rectlive=el=>{box(el,'🔬 قطرها در مستطیل و متوازی‌الاضلاع','کج‌کنندگی را از صفر زیاد کن: مستطیل به متوازی‌الاضلاع تبدیل می‌شود و قطرها دیگر برابر نیستند.',slider('w','طول',60,160,120,10)+slider('h','عرض',40,100,70,10)+slider('s','کج‌شدگی',0,50,0,5)+`<div data-k="fig" class="g8fig"></div><div data-k="o" class="g8info"></div>`);
 bindSliders(el,['w','h','s'],v=>{const A=[50+v.s,20],B=[50+v.s+v.w,20],Cc=[50+v.w,20+v.h],D=[50,20+v.h];
  let g=poly([A,B,Cc,D])+line(A,Cc,C.am,2.4)+line(B,D,C.pk,2.4)+txt(add(A,[-10,-9]),'A')+txt(add(B,[10,-9]),'B')+txt(add(Cc,[10,10]),'C')+txt(add(D,[-10,10]),'D');
  if(v.s===0)[[A,D,B],[B,A,Cc],[Cc,B,D],[D,Cc,A]].forEach(([p,a,b])=>g+=rightMark(p,a,b,9));
  q$(el,'fig').innerHTML=svg(300,150,panel(0,0,300,150,[A,B,Cc,D],g),'قطرهای مستطیل و متوازی‌الاضلاع');
  const d1=len(sub(Cc,A))/20,d2=len(sub(D,B))/20;
  q$(el,'o').innerHTML=`${L}AC ≈ ${N(d1)}${E} ، ${L}BD ≈ ${N(d2)}${E}<br>`+(v.s===0?`<span class="g8good">مستطیل است (چهار زاویهٔ قائمه)؛ با هم‌نهشتی △ADC و △BCD ثابت می‌شود ${L}AC = BD = √(طول² + عرض²)${E}.</span>`:`<span class="g8bad">زاویه‌ها قائمه نیستند؛ این مستطیل نیست و قطرها برابر نیستند. پس «برابری قطرها» ویژگی مستطیل است، نه هر متوازی‌الاضلاع.</span>`)},{w:x=>FA(x/20),h:x=>FA(x/20),s:x=>FA(x/20)})};

/* ---- محل برخورد ارتفاع‌ها ---- */
W.ortholive=el=>{box(el,'🔬 ارتفاع‌ها کجا همدیگر را قطع می‌کنند؟','رأس C را جابه‌جا کن و نوع مثلث و جای نقطهٔ H را ببین.',slider('x','جای افقی C',0,260,120,5)+slider('y','ارتفاع C',50,130,85,5)+`<div data-k="fig" class="g8fig"></div><div data-k="o" class="g8info"></div>`);
 bindSliders(el,['x','y'],v=>{const A=[40,150],B=[220,150],Cc=[v.x,150-v.y],H=orth(A,B,Cc);
  const angs=[angDeg(A,B,Cc),angDeg(B,A,Cc),angDeg(Cc,A,B)],mx=Math.max(...angs);
  const kind=Math.abs(mx-90)<1.2?'قائم‌الزاویه':mx>90?'منفرجه':'حاده';
  let g=poly([A,B,Cc]);[[A,B,Cc],[B,A,Cc],[Cc,A,B]].forEach(([p,a,b])=>{const f=foot(p,a,b);
   if(dot(sub(f,a),sub(b,a))<0)g+=dash(a,f,C.mu,1.5);else if(dot(sub(f,b),sub(a,b))<0)g+=dash(b,f,C.mu,1.5);g+=dash(p,f)});
  g+=dotp(H,4.5,C.pk)+txt(add(H,[12,-10]),'H',C.pk,13)+txt(add(A,[-10,10]),'A')+txt(add(B,[10,10]),'B')+txt(add(Cc,[0,-13]),'C');
  q$(el,'fig').innerHTML=svg(320,200,panel(0,0,320,200,[A,B,Cc,H],g),'محل برخورد ارتفاع‌ها');
  const inside=kind==='حاده';
  q$(el,'o').innerHTML=`نوع مثلث: <b style="color:#fbbf24">${kind}</b> · بزرگ‌ترین زاویه ≈ ${DG(mx)}<br>`+(kind==='قائم‌الزاویه'?'محل برخورد ارتفاع‌ها: <b>رأس زاویهٔ قائمه</b>.':inside?'محل برخورد ارتفاع‌ها: <b>درون مثلث</b>.':'محل برخورد امتداد ارتفاع‌ها: <b>بیرون مثلث</b>.')},{x:x=>FA(x),y:x=>FA(x)})};

/* ---- ضض‌ز و ز‌ز‌ز ---- */
W.congfail=el=>{let cur='ssa';const draw=()=>{box(el,'⚠️ حالت‌هایی که هم‌نهشتی نمی‌دهند','روی هر حالت بزن و مثال نقضش را ببین.',`<div class="g8chips"><button class="g8chip ${cur==='ssa'?'on':''}" data-p="ssa">ض‌ض‌ز (زاویهٔ غیرمحصور)</button><button class="g8chip ${cur==='aaa'?'on':''}" data-p="aaa">ز‌ز‌ز (سه زاویه)</button></div><div class="g8fig">${F[cur]()}</div><div class="g8info">${cur==='ssa'?`در دو مثلث ${L}ABC${E} و ${L}ABC′${E}: ضلع ${L}AB${E} مشترک، ${L}AC = AC′${E} و زاویهٔ ${L}B${E} مشترک است؛ ولی دو مثلث یکی نیستند. زاویهٔ داده‌شده بین دو ضلع نیست.`:'هر دو مثلث زاویه‌های برابر دارند ولی یکی بزرگ‌تر است؛ فقط متشابه‌اند، هم‌نهشت نیستند.'}</div>`);
  el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{cur=b.dataset.p;draw()})};draw()};

/* ---- نسبت تشابه زنده ---- */
W.simlive=el=>{box(el,'🔬 تشابه، محیط و مساحت','نسبت تشابه را تغییر بده: مثلث ۳-۴-۵ بزرگ یا کوچک می‌شود.',slider('k','نسبت تشابه (دوم به اول) k',5,40,20,1)+`<div data-k="fig" class="g8fig"></div><div data-k="o" class="g8info"></div>`);
 bindSliders(el,['k'],v=>{const k=v.k/10,u=14;const T1=triSides(4,5,3,u,[0,0]);const T2=triSides(4*k,5*k,3*k,u,[4*u+24,0]);
  // مثلث قائم: AB=3 ، AC=5 ، BC=4
  const draw=(T,s,col,fill)=>{let g=poly([T.A,T.B,T.C],fill,col);g+=txt(add(mid(T.B,T.C),[0,13]),s[0],col,12)+txt(add(mid(T.A,T.B),[-13,0]),s[1],col,12)+txt(add(mid(T.A,T.C),[13,-3]),s[2],col,12);return g};
  const g=draw(T1,['۴','۳','۵'],C.ln,'rgba(45,212,191,.10)')+draw(T2,[N(4*k),N(3*k),N(5*k)],C.ln2,'rgba(129,140,248,.10)');
  const pts=[T1.A,T1.B,T1.C,T2.A,T2.B,T2.C];
  q$(el,'fig').innerHTML=svg(340,190,panel(0,0,340,190,pts,g),'دو مثلث متشابه');
  q$(el,'o').innerHTML=`<table class="cmpr"><tr><th></th><th>مثلث اول</th><th>مثلث دوم</th><th>نسبت</th></tr><tr><td>ضلع‌ها</td><td>${L}${FA('3, 4, 5')}${E}</td><td>${L}${N(3*k)}, ${N(4*k)}, ${N(5*k)}${E}</td><td><b>k</b> = ${N(k)}</td></tr><tr><td>محیط</td><td>${FA(12)}</td><td>${N(12*k)}</td><td><b>k</b> = ${N(k)}</td></tr><tr><td>مساحت</td><td>${FA(6)}</td><td>${N(6*k*k)}</td><td><b>k²</b> = ${N(k*k)}</td></tr></table>`},{k:x=>N(x/10)})};

/* ---- شبکهٔ مربع‌ها: چرا مساحت k² می‌شود ---- */
W.sqgrid=el=>{box(el,'🔬 چرا نسبت مساحت‌ها k² است؟','ضلع مربع بزرگ را زیاد کن و تعداد مربع‌های واحد را بشمار.',slider('n','ضلع مربع بزرگ (مربع کوچک ضلع ۱)',1,7,3)+`<div data-k="fig" class="g8fig"></div><div data-k="o" class="g8info"></div>`);
 bindSliders(el,['n'],v=>{const n=v.n,u=26;let g=`<rect x="10" y="${10+(n-1)*u}" width="${u}" height="${u}" fill="rgba(45,212,191,.35)" stroke="${C.ln}" stroke-width="2"/>`;const x0=70;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)g+=`<rect x="${x0+j*u}" y="${10+i*u}" width="${u}" height="${u}" fill="rgba(129,140,248,.18)" stroke="${C.ln2}" stroke-width="1.2"/>`;
  g+=txt([10+u/2,10+(n-1)*u+u+12],'۱',C.mu,12)+txt([x0+n*u/2,10+n*u+12],FA(n),C.mu,12);
  q$(el,'fig').innerHTML=svg(Math.max(240,x0+n*u+20),10+n*u+26,g,'شبکهٔ مربع‌های واحد');
  q$(el,'o').innerHTML=`نسبت تشابه ${L}k = ${FA(n)}${E} ← نسبت محیط‌ها ${L}${FA(4*n)}/${FA(4)} = ${FA(n)}${E}<br>نسبت مساحت‌ها ${L}${FA(n*n)}/${FA(1)} = ${FA(n)}² = ${FA(n*n)}${E} (تعداد مربع‌های واحد)`})};

/* ---- نقطهٔ روی نیمساز ---- */
W.bisectlive=el=>{box(el,'🔬 نقطهٔ روی نیمساز','P را روی نیمساز ببر؛ دو فاصله همیشه برابرند. اگر از نیمساز منحرف شود برابری از بین می‌رود.',slider('a','زاویهٔ A',20,110,56)+slider('t','فاصلهٔ P تا A',50,150,110,5)+slider('d','انحراف P از نیمساز',-12,12,0)+`<div data-k="fig" class="g8fig"></div><div data-k="o" class="g8info"></div>`);
 bindSliders(el,['a','t','d'],v=>{const r=F.bisect(v.a,v.t,v.d);q$(el,'fig').innerHTML=r.svg;
  const eq=Math.abs(r.d1-r.d2)<.05;
  q$(el,'o').innerHTML=`${L}PB ≈ ${N(r.d1/20)}${E} ، ${L}PC ≈ ${N(r.d2/20)}${E}<br>`+(eq?'<span class="g8good">P روی نیمساز است ⇒ فاصله‌ها برابرند (هم‌نهشتی △ABP و △ACP با وتر و زاویهٔ تند).</span>':'<span class="g8bad">P روی نیمساز نیست ⇒ فاصله‌ها برابر نیستند.</span>')},{a:x=>FA(x)+'°',t:x=>FA(x/20),d:x=>FA(x)+'°'})};

/* ---- واژه‌نامه ---- */
const GLOSS=[
 ['استدلال','آوردن دلیل با استفاده از دانسته‌های قبلی برای روشن کردن یک موضوع مجهول.'],
 ['استدلال استنتاجی','نتیجه‌گیری از یک قاعدهٔ کلی درست برای یک مورد خاص؛ معتبرترین نوع در هندسه.'],
 ['استدلال استقرایی','نتیجه‌گیری کلی از چند مشاهدهٔ جزئی؛ قطعی نیست.'],
 ['استدلال تمثیلی','نتیجه‌گیری از شباهت دو چیز؛ قطعی نیست.'],
 ['استدلال شهودی','نتیجه‌گیری با حواس (دیدن، حس کردن)؛ ضعیف‌ترین نوع.'],
 ['مثال نقض','نمونه‌ای که ادعای کلی دربارهٔ آن برقرار نیست؛ یکی برای رد ادعا کافی است.'],
 ['فرض','اطلاعات داده‌شده در صورت مسئله (بعد از «اگر»).'],
 ['حکم','خواستهٔ مسئله، چیزی که باید ثابت شود (بعد از «آنگاه»).'],
 ['تعمیم','گسترش یک نتیجهٔ ثابت‌شده به همهٔ عضوهای مشابه، وقتی استدلال فقط به ویژگی‌های مشترک تکیه دارد.'],
 ['زاویهٔ خارجی','زاویه‌ای که از امتداد یک ضلع مثلث و ضلع دیگر در همان رأس ساخته می‌شود؛ مکمل زاویهٔ داخلی مجاورش است.'],
 ['نیمساز','نیم‌خطی (پاره‌خطی) از رأس زاویه که آن را به دو زاویهٔ مساوی تقسیم می‌کند.'],
 ['ارتفاع','پاره‌خطی از یک رأس که بر ضلع مقابل (یا امتداد آن) عمود است.'],
 ['میانه','پاره‌خطی که یک رأس را به وسط ضلع مقابل وصل می‌کند.'],
 ['عمودمنصف','خطی که از وسط یک پاره‌خط می‌گذرد و بر آن عمود است.'],
 ['هم‌نهشتی','دو شکل هم‌نهشت‌اند اگر بتوان آن‌ها را دقیقاً بر هم منطبق کرد؛ اجزای متناظر برابرند.'],
 ['وتر (در مثلث قائم)','ضلع روبه‌روی زاویهٔ قائمه؛ بلندترین ضلع مثلث قائم‌الزاویه.'],
 ['مماس بر دایره','خطی که دایره را فقط در یک نقطه قطع می‌کند؛ شعاع در نقطهٔ تماس بر آن عمود است.'],
 ['تشابه','دو چندضلعی (با تعداد ضلع برابر) متشابه‌اند اگر زاویه‌های متناظرشان برابر و ضلع‌های متناظرشان متناسب باشند.'],
 ['نسبت تشابه','نسبت دو ضلع متناظر در شکل‌های متشابه؛ در هم‌نهشتی برابر ۱ است.'],
 ['مقیاس','نسبت تشابه نقشه به طبیعت؛ مثلاً ۱:۵۰۰۰۰ یعنی هر ۱ سانتی‌متر نقشه، ۵۰۰۰۰ سانتی‌متر واقعی.']];
W.gloss=el=>{box(el,'📖 واژه‌نامهٔ فصل','روی هر اصطلاح بزن.',GLOSS.map(g=>`<details class="dfn"><summary style="cursor:pointer;font-weight:700">${g[0]}</summary><div style="margin-top:6px">${g[1]}</div></details>`).join(''))};

root.G9C3={F:F_,W,mount(rt){rt.querySelectorAll('[data-g9]').forEach(el=>{const f=W[el.dataset.g9];if(f)try{f(el)}catch(e){console.error(e)}})}};

})(typeof window!=='undefined'?window:globalThis);
