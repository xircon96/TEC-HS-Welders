const fs=require('fs');
const store=new Map();
global.localStorage={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
global.document={getElementById:()=>({}),addEventListener(){}};
global.window={};
let bank=fs.readFileSync(__dirname+'/../src/bank.js','utf8').replace(/if \(typeof module[^\n]*/,'');
let app=fs.readFileSync(__dirname+'/../src/app.js','utf8');
app=app.slice(0,app.indexOf('/* ---------- start'));
eval(bank+app+`
// 1. uniqueness across 300 students
const sigs=new Set(), qsig=new Map(); let fullDup=0;
for(let i=0;i<300;i++){ store.delete('u301.seen'); const r=buildRun('S'+i,'');
  const sig=r.qs.map(q=>q.stem+'|'+q.opts.join('|')).join('#'); if(sigs.has(sig))fullDup++; sigs.add(sig);
  if(r.qs.length!==40) throw 'len';
  const lo=[0,0,0,0]; r.qs.forEach(q=>{lo[q.lo-1]++; if(new Set(q.opts).size!==4) throw 'dup opt '+q.cid; if(q.opts[q.k]===undefined) throw 'k'; });
  if(lo.join()!=='13,7,9,11') throw 'weighting '+lo;
  if(new Set(r.qs.map(q=>q.cid)).size!==40) throw 'concept dup';
}
console.log('300 tests, identical full tests:',fullDup);
// pairwise: how many identical questions (same stem+same option order) between two random students on average
let same=0,n=0; const runs=[...Array(60)].map((_,i)=>{store.delete('u301.seen');return buildRun('x','')});
for(let a=0;a<runs.length;a++)for(let b=a+1;b<runs.length;b++){const A=new Set(runs[a].qs.map(q=>q.stem+'|'+q.opts.join('|')));same+=runs[b].qs.filter(q=>A.has(q.stem+'|'+q.opts.join('|'))).length;n++;}
console.log('avg identical questions (same wording and option order) between two students:',(same/n).toFixed(2),'of 40');
// same device: consecutive attempts never reuse a question version
store.delete('u301.seen'); const r1=buildRun('a',''), r2=buildRun('a','');
const v1=new Map(r1.qs.map(q=>[q.cid,q.vi])); console.log('same device repeat versions:',r2.qs.filter(q=>v1.get(q.cid)===q.vi).length);
// class codes
let okc=0; for(let i=0;i<1000;i++) if(validCode(newClassCode())) okc++; 
const c=newClassCode(); const typo=c.slice(0,6)+(c[6]==='A'?'B':'A')+c.slice(7);
console.log('codes valid',okc,'/1000; typo rejected:',!validCode(typo),'norm',normCode(' u301 k7qx4m '));
// result code round trip incl unicode name
const rec={id:'abc',n:'Siân O\\'Brien-Ŝmith',c,s:31,t:40,d:2875,ts:Date.now(),lo:[10,6,7,8]};
const code=encodeResult(rec); const back=decodeResult(code);
console.log('roundtrip', JSON.stringify(back)===JSON.stringify(rec), code.length,'chars');
console.log('tampered rejected', decodeResult(code.replace('R301.','R301.A'))===null, decodeResult(code.slice(0,-1)+'z')===null);
// PDF
const run=buildRun('Siân O\\'Brien', c); run.ans=run.qs.map((q,i)=>i%3===0?(q.k+1)%4:(i%7===0?-1:q.k));
const sc=score(run); const done={run,rec:{id:run.id,n:run.name,c,s:sc.s,t:40,d:2400,ts:Date.now(),lo:sc.lo},timedOut:false};
fs.writeFileSync(__dirname+'/out_result.pdf',resultPdf(done));
const rk=[...Array(28)].map((_,i)=>({rank:i+1,n:'Student number '+(i+1)+' with a long name',s:40-i*1,t:40,d:1800+i*30,ts:Date.now(),lo:[13-(i%8),7-(i%5),9-(i%7),11-(i%9)]}));
fs.writeFileSync(__dirname+'/out_board.pdf',boardPdf(c,{name:'Fab and Weld Group B'},rk,'best',80,[80,70,60,90]));
console.log('score',sc.s,'pdfs written');
`);
// practice mode checks
eval(require('fs').readFileSync(__dirname+'/../src/bank.js','utf8').replace(/if \(typeof module[^\n]*/,'') + app.replace(/^const LOS[\s\S]*?^\];/m,'') + `
for (const lo of [1,2,3,4]) {
  store.delete('u301.seen');
  const r = buildPractice('P', '', lo); const n = r.qs.length;
  const per = {}; r.qs.forEach(q => { if (q.lo !== lo) throw 'wrong lo'; (per[q.cid] = per[q.cid] || []).push(q.vi); });
  const twice = Object.values(per).every(v => v.length === 2 && v[0] !== v[1]);
  let adj = 0; for (let i = 1; i < n; i++) if (r.qs[i].cid === r.qs[i-1].cid) adj++;
  // after a mock, practice should avoid the mock's versions
  store.delete('u301.seen'); const m = buildRun('P',''); const mv = new Map(m.qs.map(q=>[q.cid,q.vi]));
  const p2 = buildPractice('P','',lo); const clash = p2.qs.filter(q => mv.get(q.cid) === q.vi).length;
  console.log('LO'+lo, 'questions', n, 'each topic twice with different versions:', twice, 'adjacent repeats:', adj, 'reuse of mock versions:', clash);
}
console.log('recommend', JSON.stringify(recommendFrom([54,100,56,100])), JSON.stringify(recommendFrom([65,72,90,85])), JSON.stringify(recommendFrom([80,90,85,100])));
`);
