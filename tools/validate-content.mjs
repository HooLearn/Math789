// usage: node tools/validate-content.mjs  (run from repo root; exit 1 on option/answer errors)
import fs from "node:fs";
const norm=s=>String(s).replace(/[`\s\u200c\u200f]/g,"").replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-1776);
const ch=JSON.parse(fs.readFileSync("chapters.json","utf8"));
const chTopics={};ch.grades.forEach(g=>g.chapters.forEach(c=>chTopics[c.id]=Object.keys(c.topics)));
let total=0,issues=[];
for(const f of fs.readdirSync("content").filter(x=>x.endsWith(".json"))){
 const id=f.replace(".json","");const j=JSON.parse(fs.readFileSync("content/"+f,"utf8"));
 const tids=new Set(j.topics.map(t=>String(t.id)));
 const ct=new Set(chTopics[id]||[]);
 const seenId=new Set(),seenQ=new Map();const lv={};
 // topic parity with chapters.json
 const a=[...tids].sort().join(),b=[...ct].sort().join();
 if(a!==b)issues.push([id,"TOPIC-MISMATCH content="+a+" chapters.json="+b]);
 if(j.meta.id!==id)issues.push([id,"meta.id="+j.meta.id]);
 for(const q of j.questions){
  total++;const L=(x)=>issues.push([id,q.id,x]);
  if(seenId.has(q.id))L("dup id");seenId.add(q.id);
  if(!tids.has(String(q.t)))L("topic "+q.t+" not in topics");
  if(!["easy","medium","hard"].includes(q.l))L("bad level "+q.l);
  lv[q.l]=(lv[q.l]||0)+1;
  if(!q.q||!String(q.q).trim())L("empty question");
  if(!q.a||!String(q.a).trim())L("empty answer");
  if(!Array.isArray(q.w)||q.w.length<2)L("wrong opts count "+(q.w&&q.w.length));
  else{
   const all=[q.a,...q.w].map(norm);
   if(new Set(all).size!==all.length)L("DUPLICATE OPTION (correct answer equals a distractor or distractors equal) a="+q.a+" w="+JSON.stringify(q.w));
   if(q.w.some(x=>!String(x).trim()))L("empty distractor");
  }
  if(!q.e||!String(q.e).trim())L("no explanation");
  const k=norm(q.q);if(seenQ.has(k))L("duplicate question text of "+seenQ.get(k));else seenQ.set(k,q.id);
  if(/[\u0000-\u001f]/.test(q.q+q.a))L("control char");
 }
 console.log(id,"questions",j.questions.length,JSON.stringify(lv),"topics",tids.size);
}
console.log("TOTAL",total,"issues",issues.length);
issues.slice(0,60).forEach(i=>console.log(i.join(" | ").slice(0,330)));
process.exitCode = issues.some(i=>/DUPLICATE OPTION|empty|bad level|topic|wrong opts/.test(i[2]||i[1]))?1:0;
