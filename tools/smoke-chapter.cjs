// Smoke test (jsdom): npm i jsdom; serve repo root on :8765 (python3 -m http.server 8765)
// usage: node tools/smoke-chapter.cjs <chapterId> <legacyLocalStorageKey>
const {JSDOM,VirtualConsole}=require('jsdom');const path=require('path');
const [,, CH, LEGK]=process.argv;const C=require(path.resolve(__dirname,'../content/'+CH+'.json'));
const errs=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>{const m=e.detail&&e.detail.message||e.message;if(!/scrollTo|getBBox/.test(m))errs.push(m)});vc.on('error',e=>errs.push('console.error: '+e));
const T=C.topics.map(t=>t.title);
const legacy=[{id:'a',date:'2026-10-01T10:00:00.000Z',level:'easy',total:5,correct:4,items:[{s:T[0],c:1},{s:T[0],c:0},{s:T[2]||T[0],c:1}]},{id:'b',date:'2026-10-05T10:00:00.000Z',level:'mixed',total:10,correct:7,items:[]},{id:'bad',date:'nope',level:'easy',total:3,correct:5}];
JSDOM.fromURL('http://localhost:8765/ch/index.html?c='+CH,{runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){w.fetch=(u,o)=>fetch(new URL(u,w.location.href),o);w.localStorage.setItem(LEGK,JSON.stringify(legacy));w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},removeListener(){},addEventListener(){}}));}}).then(async dom=>{
 const w=dom.window,d=w.document;await new Promise(r=>setTimeout(r,3000));const $=id=>d.getElementById(id);const nav=x=>d.querySelector('#nav button[data-s='+x+']').click();
 const R={};R.title=d.title;R.topicCards=$('tgrid').children.length;
 const h=JSON.parse(w.localStorage.getItem('h_'+CH)||'[]');R.migrated=h.length+' entries (expected 2)';R.legacyIntact=!!w.localStorage.getItem(LEGK);
 let ok=0,widgets=0;for(let i=0;i<C.topics.length;i++){w.eval('learn('+i+')');const b=$('lbody');const base=d.createElement('div');base.innerHTML=C.topics[i].html;if(b.querySelectorAll('.example-box').length===base.querySelectorAll('.example-box').length&&b.innerHTML.length>1000)ok++;const ic=x=>x.querySelectorAll('input,button,canvas,select,svg').length;if(ic(b)-ic(base)-C.topics.length>0)widgets++}
 R.lessonsOK=ok+'/'+C.topics.length;R.lessonsWithInteractiveWidget=widgets+'/'+C.topics.length+' (only g8-c1/g8-c2/g8-c3/g9-* have tools)';
 nav('quiz');[...$('qbox').querySelectorAll('button')].find(b=>/ترکیبی/.test(b.textContent)).click();let n=0,right=0;const norm=x=>String(x).replace(/\d/g,k=>'۰۱۲۳۴۵۶۷۸۹'[k]).replace(/\s+/g,' ').trim();
 while(n<30){const bs=d.querySelectorAll('.opt');if(!bs.length)break;const h2=$('qbox').querySelector('h2');const q=C.questions.find(z=>{const t=d.createElement('div');t.innerHTML=norm(z.q);return t.innerHTML===h2.innerHTML||t.textContent===h2.textContent});const tgt=q&&[...bs].find(b=>{const t=d.createElement('div');t.innerHTML=norm(q.a);return b.innerHTML.trim()===t.innerHTML||b.textContent.trim()===t.textContent.trim()});if(tgt){right++;tgt.click()}else bs[0].click();const nx=$('nx');if(!nx)break;nx.click();n++}
 R.quiz='answered '+n+', matched-correct '+right+', result: '+((d.querySelector('.big')||{}).textContent||'none');
 nav('prog');R.historyAfter=JSON.parse(w.localStorage.getItem('h_'+CH)||'[]').length;R.errors=errs.length?errs.slice(0,5):'none';
 console.log(JSON.stringify(R,null,1));process.exit(0)});
