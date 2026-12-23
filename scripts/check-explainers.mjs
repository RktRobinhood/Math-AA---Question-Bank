import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url), katex=require('../assets/vendor/katex/katex.min.js');
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const env={};env.window=env;
for(const f of ['explainers/catalogue.js',...Array.from(read('explainers/index.html').matchAll(/src="(lessons\/[a-z][0-9]+\.js)(?:\?[^"]*)?"/g),m=>'explainers/'+m[1]),'calculator-skills/finance-solver/model.js','explainers/log-replay-model.js','calculator-skills/counting/model.js','explainers/binomial-replay-model.js','calculator-skills/handheld/freecalc.js','calculator-skills/number-entry/math.js','calculator-skills/linear-system/model.js','calculator-skills/complex/model.js'])runInNewContext(read(f),env,{filename:f});
const {catalogue,lessons}=env.QB_EXPLAINERS;
const ids=new Set(),priorCodes=new Set();
for(const [id,code,challenge,clipNames] of [
 ['P13','P4.1','P13-07',['P13-04','P13-05','P13-06','P13-08','P13-10']],
 ['P20','P4.5','P20-04',['P13-01','P13-02','P20-03','P20-05','P20-06']],
 ['P21','P4.6','P21-04',['P13-03','P21-02','P21-03','P21-05','P21-06']]
]){
 const row=catalogue.find(r=>r.id===id), lesson=lessons[id];
 assert.equal(row.priorCode,code);
 assert.equal(lesson.beats.find(b=>b.challenge)?.id,challenge);
 assert.equal(lesson.audio.clipDirectory,'audio/p13/');
 assert.deepEqual(Object.values(lesson.audio.clips),clipNames.map(c=>c+'.mp3'));
}

for(const row of catalogue){
 assert.ok(!ids.has(row.id));ids.add(row.id);
 if(row.priorCode){
  assert.match(row.priorCode,/^P[1-5]\.[1-9]\d*$/);
  assert.match(row.id,/^P\d{2}$/);
  assert.equal(row.topic,'Prior Knowledge');
  assert.equal(Object.keys(row.codes).length,0,'Prior Knowledge must not have DP syllabus codes');
  assert.ok(!priorCodes.has(row.priorCode),'Duplicate Prior Knowledge code: '+row.priorCode);
  priorCodes.add(row.priorCode);
 }else assert.ok(Object.keys(row.codes).length>0);
 const l=lessons[row.id];assert.ok(l);
 let end=0;
 for(const [i,b] of l.beats.entries()){
  assert.match(b.id,new RegExp('^'+row.id+'-\\d{2}$'));
  assert.ok(b.at>=end&&b.voiceEnd>=b.at&&b.voiceEnd<=(l.beats[i+1]?.at??l.duration));
  if(b.challenge){assert.equal(b.spoken,'');assert.ok(b.hint);}
  if(b.check){
   assert.ok(b.challenge&&b.check.choices.includes(b.check.correct),b.id+' must use the actual correct choice, not its index');
   for(const name of ['pass','retry'])assert.ok(typeof b.check[name]==='string'&&b.check[name].trim(),b.id+' needs meaningful '+name+' feedback');
  }
  if(l.board==='pen'&&!b.challenge){
   const next=l.beats[i+1]?.at??l.duration;
   const lastWrite=Math.max(0,...b.write.map(([start,duration])=>start+duration));
   const calcConfig=typeof b.calculator==='string'?l.calculators?.[b.calculator]:l.calculator;
   const lastKey=b.calculator ? (calcConfig?.replay?.at(-1)?.[0]??0) : 0;
   const lastDiagram=b.diagramEnd??0;
   assert.ok(Number.isFinite(lastDiagram)&&lastDiagram>=0,'diagram end must use a scene-relative time');
   const endOfTeaching=Math.max(b.voiceEnd,b.at+Math.max(lastWrite,lastKey,lastDiagram));
   assert.ok(next-endOfTeaching>=3-1e-8,b.id+' must hold its completed board for at least three seconds');
  }
  const alternates=Object.entries(l.boardsByCourse??{}).map(([course,beatLines])=>{
   assert.ok(row.codes[course],course+' course board is not in the catalogue');
   const lines=beatLines[b.id];
   if(lines)assert.equal(lines.length,b.write.length,b.id+' board keeps the existing stroke timing');
   return lines??[];
  });
  for(const [kind,m] of b.lines.concat(...alternates))if(kind==='m')katex.renderToString(m,{throwOnError:true,strict:'error'});
  end=b.voiceEnd;
 }
 assert.equal(new Set(l.beats.map(b=>b.id)).size,l.beats.length);
 assert.equal(l.beats.filter(b=>b.challenge).length,1);
 if(l.audio.status==='pending')assert.equal(Object.keys(l.audio.clips).length,0);
 if(l.audio.status==='partial'){
  const spokenIds=l.beats.filter(b=>b.spoken).map(b=>b.id), existing=Object.keys(l.audio.clips);
  assert.ok(existing.length>0&&existing.length<spokenIds.length);
  for(const id of existing)assert.ok(spokenIds.includes(id));
 }
}
{
 const l=lessons.C31;
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='C31').codes),[['aa-hl','5.19']]);
 // Build the power-series coefficients independently by matching powers in
 // y' = y² + bx. Here c[0] = 1 and (k+1)c[k+1] is the coefficient of x^k.
 const expand=b=>{
   const c=[1];
   for(let k=0;k<3;k++){
     let right=k===1?b:0;
     for(let j=0;j<=k;j++)right+=c[j]*c[k-j];
     c.push(right/(k+1));
   }
   return c;
 };
 const worked=expand(-2),attempt=expand(1);
 assert.deepEqual(worked,[1,1,0,1/3]);
 assert.deepEqual(attempt,[1,1,3/2,4/3]);
 assert.equal(worked.reduce((sum,c,k)=>sum+c*.1**k,0).toFixed(5),'1.10033');
 assert.equal(l.beats[5].check.correct,'4/3');
 assert.ok(l.beats[5].check.choices.includes('8')&&l.beats[5].check.correct!=='8');
 assert.equal(l.beats.filter(b=>b.spoken).length,7);
}
const n=lessons.N01;
runInNewContext(read('explainers/pen-strokes.js'),env,{filename:'pen-strokes.js'});
for(const b of n.beats){
 for(const ch of Array.from(b.heading+' '+b.lines.filter(([type])=>type!=='m').map(([,s])=>s).join(' '))){
  if(!/\s/u.test(ch))assert.ok(env.ExplainerPenStrokes.has(ch),'missing pen stroke for '+ch);
 }
}
for(const symbol of ['×','−','=','≤','∈','ℤ','fraction-bar'])
 assert.ok(env.ExplainerPenStrokes.has(symbol));
assert.match(read('explainers/index.html'),/pen-strokes\.js[^\n]*board-ink\.js/);
assert.match(read('explainers/index.html'),/id="exp-timeline"[\s\S]*id="exp-seek"[\s\S]*id="exp-chapters"[\s\S]*id="exp-play"/);
assert.equal(n.duration,233.7);
assert.equal(n.beats.length,9);
assert.equal(n.board,'pen');
for(const [i,b] of n.beats.entries()){
 assert.equal(b.write.length,b.lines.length);
 const beatLength=(n.beats[i+1]?.at??n.duration)-b.at;
 let cursor=0;
 for(const [at,len] of b.write){
  assert.ok(Number.isFinite(at)&&Number.isFinite(len)&&at>=0&&len>0&&at+len<beatLength);
  if(!b.challenge)assert.ok(at>=cursor,'board lines should be written in order');
  cursor=at+len;
 }
}
const decimal=n.beats[0].lines[0][1];
assert.match(decimal,/^0\.0{30}911$/);
assert.equal(Number(decimal),9.11e-31);
assert.equal(n.beats[0].visual,'electron');assert.equal(n.beats[1].visual,'zoom');
const M=env.CT01Math;
let replayTime=-1,replayState=M.pristine('calc');
const calcBeat=n.beats.find(b=>b.calculator);
for(const [at,key] of n.calculator.replay){
 assert.ok(at>replayTime&&at<calcBeat.voiceEnd-calcBeat.at);
 replayTime=at;replayState=M.pressed(replayState,key);
}
assert.equal(replayState.rows.at(-1).text,n.calculator.expr);
assert.equal(replayState.rows.at(-1).value,405000);
assert.equal(n.calculator.steps.flatMap(step=>step.slice(0,-1)).length,n.calculator.replay.length);
assert.equal(n.beats[6].at-n.beats[5].at,40);
assert.equal(env.CT01Math.evaluate(n.calculator.expr),405000);
assert.equal(env.CT01Math.linked(new URL(n.calculator.path,'https://localhost/explainers/').searchParams).value,405000);
const a=lessons.N02;
assert.equal(a.board,'pen');
for(const beat of a.beats)assert.equal(beat.write.length,beat.lines.length);
assert.equal(a.beats[0].visual,'arithmetic-stairs');
let linear=env.CT07.base();
for(const [,key] of a.calculator.replay)linear=env.CT07.key(linear,key);
assert.equal(linear.page,'calc');
assert.equal(linear.last.rows.join(';'),a.calculator.equations.join(';'));
assert.equal(env.CT07.qtext(linear.last.result.x),'28');
assert.equal(env.CT07.qtext(linear.last.result.y),'−3');
assert.equal(a.calculator.steps.flatMap(step=>step.slice(0,-1)).length,a.calculator.replay.length);
assert.deepEqual(Array.from(a.calculator.equations),['x+4y=16','2x+9y=29']);
const system=env.CT07.solve(...env.CT07.link(new URL(a.calculator.path,'https://localhost/explainers/').searchParams));
assert.equal(env.CT07.qtext(system.x),'28');assert.equal(env.CT07.qtext(system.y),'−3');
assert.equal(2*21*21+5*21,987);assert.equal(2*22*22+5*22,1078);
assert.equal(-24*(1-(-.5)**8)/(1+.5),-255/16);
assert.equal(4*2**4,64);
assert.equal(lessons.N03.board,'pen');
assert.equal(lessons.N03.beats[0].visual,'geometric-fold');
for (const beat of lessons.N03.beats)assert.equal(beat.write.length,beat.lines.length);
assert.equal(lessons.N03.beats.filter(b=>b.calculator).length,0);
assert.deepEqual([...ids].sort(),Object.keys(lessons).sort());
const finance=lessons.N04;
assert.equal(finance.calculator.kind,'finance');
assert.equal(finance.beats.filter(b=>b.spoken).length,9);
assert.equal(finance.beats.find(b=>b.challenge).id,'N04-06');
for(const beat of finance.beats)assert.equal(beat.write.length,beat.lines.length);
assert.equal(finance.calculator.steps.flatMap(step=>step.slice(0,-1)).length,finance.calculator.replay.length);
let balance=env.CT05.start();
for(const [,key] of finance.calculator.replay)balance=env.CT05.choose(balance,key);
const request=env.CT05.request(new URL(finance.calculator.path,'https://localhost/explainers/').searchParams);
assert.ok(!request.linked&&!request.error&&!env.CT05.match(balance.result,request.target));
assert.equal(request.target.periods,12);
assert.equal((request.target.deposit*(1+request.target.rate/(100*request.target.frequency))**request.target.periods).toFixed(2),'1730.84');
assert.equal(balance.result.value.toFixed(2),'6203.51');
assert.ok(5000*1.003**108<7000&&5000*1.003**120>7000);
assert.equal((28000*.86**5).toFixed(2),'13171.96');
assert.equal((28000*.86**6).toFixed(2),'11327.88');
assert.equal((28000*.86**7).toFixed(2),'9741.98');
assert.ok(28000*.86**6>10000&&28000*.86**7<10000);
assert.equal(finance.beats.find(b=>b.id==='N04-07').visual,'decay-threshold');
const logs=lessons.N05;
assert.equal(logs.calculator.kind,'logarithms');
assert.equal(logs.beats.filter(b=>b.spoken).length,8);
assert.equal(logs.beats[0].visual,'logarithm-lift');
for(const beat of logs.beats)assert.equal(beat.write.length,beat.lines.length);
assert.equal(logs.calculator.steps.flatMap(step=>step.slice(0,-1)).length,logs.calculator.replay.length);
let logState=env.ExplainerLogReplay.initial();
for(const [,key] of logs.calculator.replay)logState=env.ExplainerLogReplay.step(logState,key);
assert.equal(logState.rows.length,3);
assert.ok(Math.abs(logState.rows[0].value+3)<1e-12);
assert.ok(Math.abs(logState.rows[1].value-1)<1e-12);
assert.ok(Math.abs(logState.rows[2].value-.8450980400142568)<1e-12);
const standaloneLog=JSON.parse(read('calculator-skills/scalar-logarithms/definition.json'));
const logKeys=keys=>keys.reduce(env.ExplainerLogReplay.step,env.ExplainerLogReplay.initial());
const scalarLog=logKeys(standaloneLog.beats.flatMap(beat=>beat.keys.map(step=>step.key)));
assert.equal(scalarLog.rows.length,3);
assert.equal(scalarLog.rows[0].value,-2);
assert.ok(Math.abs(scalarLog.rows[1].value-Math.log(50)/Math.log(3))<1e-12);
assert.ok(Math.abs(scalarLog.rows[2].value-scalarLog.rows[1].value)<1e-12);
assert.match(logKeys(['ctrl','tenpow','1','right','3','enter']).error,/cannot be 1/);
assert.match(logKeys(['ctrl','tenpow','2','right','0','enter']).error,/positive argument/);
assert.ok(Math.abs(logKeys(['ctrl','tenpow','1','right','3','5','enter','left','del','4','right','enter']).rows[0].value-Math.log(35)/Math.log(4))<1e-12);
const rules=lessons.N06;
for(const beat of rules.beats)assert.equal(beat.write.length,beat.lines.length);
assert.equal(rules.beats.filter(b=>b.spoken).length,8);
assert.equal(rules.calculator.steps.flatMap(step=>step.slice(0,-1)).length,rules.calculator.replay.length);
let change=env.ExplainerLogReplay.initial();
for(const [,key] of rules.calculator.replay)change=env.ExplainerLogReplay.step(change,key);
assert.equal(change.rows.length,1);
assert.ok(Math.abs(change.rows[0].value-Math.log(7)/Math.log(2))<1e-12);
assert.ok((5+3)*(5-1)===32&&-7<=1);
const expSolution=-Math.log(75)/Math.log(9/5);
assert.ok(Math.abs((2*expSolution+1)*Math.log(3)-(expSolution-2)*Math.log(5))<1e-12);
const proof=lessons.N07;
for(const beat of proof.beats)assert.equal(beat.write.length,beat.lines.length);
assert.equal(proof.beats.filter(b=>b.spoken).length,7);
assert.equal(proof.beats.some(b=>b.calculator),false);
const finite=Array.from({length:98},(_,i)=>2/((i+1)*(i+3))).reduce((a,b)=>a+b,0);
assert.ok(Math.abs(finite-14651/9900)<1e-12);
for(let n=-20;n<=20;n++)assert.equal((2*n+1)**2-(2*n-1)**2,8*n);
const series=lessons.N08,seriesRow=catalogue.find(r=>r.id==='N08');
assert.equal(seriesRow.codes['aa-sl'],'1.8');
assert.equal(seriesRow.codes['ai-hl'],'1.11');
assert.ok(!Object.hasOwn(seriesRow.codes,'ai-sl'));
assert.equal(series.beats.filter(b=>b.spoken).length,6);
for(const beat of series.beats)assert.equal(beat.write.length,beat.lines.length);
assert.ok(Math.abs(18*(1/3)**3-2/3)<1e-12);
assert.equal(3/(1-(-.6)),15/8);
const totals=[1,2,3,4,5,6].map(n=>3*(1-(-.6)**n)/(1-(-.6)));
assert.ok(totals.every((v,i)=>Math.sign(v-15/8)===(i%2?-1:1)));
const binomial=lessons.N09;
assert.equal(binomial.calculator.kind,'binomial');
assert.equal(binomial.beats.filter(b=>b.spoken).length,8);
for(const beat of binomial.beats)assert.equal(beat.write.length,beat.lines.length);
assert.equal(binomial.calculator.steps.flatMap(step=>step.slice(0,-1)).length,binomial.calculator.replay.length);
let bins=env.ExplainerBinomialReplay.initial();
for(const [,key] of binomial.calculator.replay)bins=env.ExplainerBinomialReplay.step(bins,key);
assert.equal(bins.count.rows.at(-1).value,'210');
assert.equal(bins.number.rows.at(-1).value,13440);
assert.equal(env.CT03.count(env.CT03.link(new URL(binomial.calculator.path,'https://localhost/explainers/').searchParams)),210n);
assert.equal(Number(env.CT03.count(env.CT03.problem('ncr',7,3)))*2**4*(-3)**3,-15120);
const bounds=lessons.N10;
for(const beat of bounds.beats)assert.equal(beat.write.length,beat.lines.length);
assert.equal(bounds.beats.filter(b=>b.spoken).length,8);
assert.equal(bounds.calculator.steps.flatMap(step=>step.slice(0,-1)).length,bounds.calculator.replay.length);
assert.equal((12.35*8.15).toFixed(4),'100.6525');
assert.equal((12.45*8.25).toFixed(4),'102.7125');
const referenceArea=12.36*8.16, estimateArea=12.4*8.2;
assert.equal(referenceArea.toFixed(4),'100.8576');
assert.equal(estimateArea.toFixed(2),'101.68');
assert.ok(referenceArea>=100.6525&&referenceArea<102.7125);
runInNewContext(read('explainers/calculator-replay.js'),env,{filename:'calculator-replay.js'});
let plateState=env.CT01Math.pristine('calc');
for(const [,key] of bounds.calculator.replay)plateState=env.CT01Math.pressed(plateState,key);
assert.equal(plateState.rows.at(-1).text,bounds.calculator.expr);
assert.ok(Math.abs(plateState.rows.at(-1).value-100*Math.abs(estimateArea-referenceArea)/referenceArea)<1e-12);
assert.equal(env.CT01Math.roundSF(plateState.rows.at(-1).value,3),.815);
assert.equal(Object.keys(bounds.audio.clips).join(','),'N10-01,N10-02,N10-03,N10-04,N10-10,N10-11,N10-12,N10-09');
const {ExplainerRecurringTVM:tvm}=await import('../explainers/recurring-tvm.mjs');
const loan=lessons.N11;
assert.equal(loan.beats.filter(b=>b.spoken).length,8);
for(const [id,value,field] of [['loan','-1347.36',3],['balance','-179707.26',4],['annuity','6464.67',4]]){
 const cfg=loan.calculators[id];
 let s=tvm.initial(cfg.seed);
 for(const [,key] of cfg.replay)s=tvm.step(s,key);
 assert.equal(s.result.field,field);
 assert.equal(s.result.value.toFixed(2),value);
 assert.equal(cfg.steps.flatMap(step=>step.slice(0,-1)).length,cfg.replay.length);
}
assert.equal(loan.beats.filter(b=>typeof b.calculator==='string').length,3);
const {ExplainerPolynomialReplay:poly}=await import('../explainers/polynomial-replay.mjs');
const standalonePoly=JSON.parse(read('calculator-skills/polynomial-roots/definition.json'));
const polyKeys=keys=>keys.reduce(poly.step,poly.initial());
const taughtPoly=polyKeys(standalonePoly.beats.flatMap(beat=>beat.keys.map(action=>action.key)));
assert.equal(taughtPoly.page,'result');
assert.deepEqual(taughtPoly.values,['1','0','-7','-6']);
assert.deepEqual(taughtPoly.roots,[-2,-1,3]);
const tryPoly=polyKeys(['menu','3','3','1','2','enter','2','tab','neg','5','tab','neg','3','enter','enter']);
assert.deepEqual(tryPoly.roots,[-.5,3]);
const systems=lessons.N12;
assert.equal(systems.beats.filter(b=>b.spoken).length,7);
assert.equal(systems.beats.filter(b=>b.challenge).length,1);
assert.deepEqual(Object.keys(catalogue.find(r=>r.id==='N12').codes),['ai-sl','ai-hl']);
assert.equal(catalogue.find(r=>r.id==='N12').codes['ai-sl'],'1.8');
for(const cfg of Object.values(systems.calculators))
 assert.equal(cfg.steps.flatMap(step=>step.slice(0,-1)).length,cfg.replay.length);
let ticket=env.CT07.base();
for(const [,key] of systems.calculators.tickets.replay)ticket=env.CT07.key(ticket,key);
assert.equal(ticket.last.result.kind,'unique');
assert.equal(env.CT07.qtext(ticket.last.result.x),'16');
assert.equal(env.CT07.qtext(ticket.last.result.y),'14');
assert.equal(16+14,30);
assert.equal(8*16+5*14,198);
const cubic = lessons.N24;
const n24codes = catalogue.find(r => r.id === 'N24').codes;
assert.equal(n24codes['ai-sl'], '1.8');
assert.equal(n24codes['ai-hl'], '1.8');
assert.deepEqual(Object.keys(n24codes).sort(), ['ai-hl','ai-sl']);
assert.equal(cubic.calculator.steps.flatMap(step => step.slice(0,-1)).length, cubic.calculator.replay.length);
assert.deepEqual(poly.allCubicReal([2,0,-18,0]), [-3,0,3]);
const matchingTicketCounts=[];
for(let x=0;x<=30;x++)for(let y=0;y<=30-x;y++){
 const z=30-x-y;
 if(8*x+5*y+6*z===202 && x===4*z)matchingTicketCounts.push([x,y,z]);
}
assert.deepEqual(matchingTicketCounts,[[16,10,4]]);
assert.equal(systems.beats.find(b=>b.challenge).check.correct,'x = 4z');
let ps=poly.initial();
for(const [,key] of cubic.calculator.replay)ps=poly.step(ps,key);
assert.equal(ps.page,'result');
assert.deepEqual(ps.roots,[1,2,3]);
assert.equal(poly.command(ps.values),'polyRoots(x³−6·x²+11·x−6, x)');
assert.deepEqual(poly.allCubicReal([1,-4,5,-2]),[1,2]);
assert.deepEqual(poly.allCubicReal([1,0,0,0]),[0]);
assert.deepEqual(poly.allCubicReal([1,0,1,1]).map(x=>Number(x.toFixed(5))),[-.68233]);
assert.throws(()=>poly.allCubicReal([0,1,1,1]));
const committees=lessons.N13;
assert.equal(committees.beats.filter(b=>b.spoken).length,7);
assert.deepEqual(Object.keys(catalogue.find(r=>r.id==='N13').codes),['aa-hl']);
assert.equal(catalogue.find(r=>r.id==='N13').codes['aa-hl'],'1.10');
assert.equal(committees.calculator.steps.flatMap(step=>step.slice(0,-1)).length,committees.calculator.replay.length);
let counting=env.ExplainerBinomialReplay.initial();
for(const [,key] of committees.calculator.replay)counting=env.ExplainerBinomialReplay.step(counting,key);
assert.equal(counting.count.rows.at(-1).value,'20');
assert.equal(counting.number.rows.at(-1).value,200);
const choose=(n,r)=>Number(env.CT03.count(env.CT03.problem('ncr',n,r)));
assert.equal(choose(8,3)*6,8*7*6);
assert.equal(choose(6,3)*choose(5,2)+choose(6,4)*choose(5,1)+choose(6,5)*choose(5,0),281);
let independent=0;
for(let mask=0;mask<2**11;mask++){
 const bits=mask.toString(2).padStart(11,'0');
 if(bits.replaceAll('0','').length===5&&bits.slice(0,6).replaceAll('0','').length>=3)independent++;
}
assert.equal(independent,281);
const generalized=lessons.N14;
assert.equal(generalized.beats.filter(b=>b.spoken).length,7);
assert.equal(generalized.beats.filter(b=>b.calculator).length,0);
assert.deepEqual(Object.keys(catalogue.find(r=>r.id==='N14').codes),['aa-hl']);
assert.equal(catalogue.find(r=>r.id==='N14').codes['aa-hl'],'1.10');
const coefficient=(p,k)=>Array.from({length:k},(_,j)=>(p-j)/(j+1)).reduce((prod,x)=>prod*x,1);
assert.deepEqual([0,1,2].map(k=>coefficient(-.5,k)*(-.25)**k/2),[.5,1/16,3/256]);
const trunc=[0,1,2,3].map(k=>coefficient(-1,k)*2**k);
assert.deepEqual(trunc,[1,-2,4,-8]);
assert.deepEqual(Array.from({length:5},(_,k)=>(trunc[k]??0)+2*(trunc[k-1]??0)),[1,0,0,0,-16]);
assert.deepEqual([-.5,-.49,0,.49,.5].map(x=>Math.abs(2*x)<1),[false,true,true,true,false]);
const partial=lessons.N15;
assert.equal(partial.beats.filter(b=>b.spoken).length,6);
assert.equal(partial.beats.filter(b=>b.calculator).length,0);
assert.deepEqual(Object.keys(catalogue.find(r=>r.id==='N15').codes),['aa-hl']);
assert.equal(catalogue.find(r=>r.id==='N15').codes['aa-hl'],'1.11');
for(const x of [-10,-2,-1,0,1,1.5,2,9]){
 assert.ok(Math.abs((8*(2*x-3)+19*(x+1))/5-(7*x-1))<1e-12);
 assert.equal(3*(x+2)+2*(x-1),5*x+4);
 assert.equal((x-1)+2*(x+1),3*x+1);
 if(x!==-1&&x!==1.5)assert.ok(Math.abs(8/5/(x+1)+19/5/(2*x-3)-(7*x-1)/((x+1)*(2*x-3)))<1e-12);
 if(x!==1&&x!==-2)assert.ok(Math.abs(3/(x-1)+2/(x+2)-(5*x+4)/((x-1)*(x+2)))<1e-12);
}
const complex=lessons.N16;
const complexRow=catalogue.find(r=>r.id==='N16');
assert.equal(complex.beats.filter(b=>b.spoken).length,8);
assert.deepEqual(Object.keys(complexRow.codes),['aa-hl','ai-hl']);
for(const course of ['aa-hl','ai-hl'])assert.equal(complexRow.codes[course].join(','),'1.12,1.13');
const ct20=env.CT20;
let c=ct20.start('rad','rect');
assert.equal(complex.calculator.steps.flatMap(step=>step.slice(0,-1)).length,complex.calculator.replay.length);
for(const [,key] of complex.calculator.replay)c=ct20.press(c,key);
assert.equal(c.hist.length,2);
assert.equal(c.hist[0].kind,'abs');
assert.equal(c.hist[0].out,'5');
assert.equal(c.hist[1].kind,'angle');
assert.equal(c.hist[1].out,'2.2143');
assert.equal(c.hist[1].unit,'rad');
assert.ok(Math.abs(c.hist[1].result-Math.atan2(4,-3))<1e-12);
const cmul=([a,b],[c,d])=>[a*c-b*d,a*d+b*c];
const z=[1,-Math.sqrt(3)];
let w=[1,0];for(let i=0;i<6;i++)w=cmul(w,z);
assert.ok(Math.abs(w[0]-64)<1e-11&&Math.abs(w[1])<1e-11);
assert.deepEqual(cmul([1,1],[2,1]),[1,3]);
for(const dir of [-1,1]){
 const root=[1,dir*Math.sqrt(3)],sq=cmul(root,root);
 assert.ok(Math.hypot(sq[0]-2*root[0]+4,sq[1]-2*root[1])<1e-12);
}
const deMoivre=lessons.N17;
assert.equal(deMoivre.beats.filter(b=>b.spoken).length,7);
assert.equal(deMoivre.beats.filter(b=>b.calculator).length,0);
assert.deepEqual(Object.keys(catalogue.find(r=>r.id==='N17').codes),['aa-hl']);
assert.equal(catalogue.find(r=>r.id==='N17').codes['aa-hl'],'1.14');
const cubeRoots=[[Math.sqrt(3),-1],[0,2],[-Math.sqrt(3),-1]];
for(const z of cubeRoots){
 const t=cmul(cmul(z,z),z);
 assert.ok(Math.hypot(t[0],t[1]+8)<1e-12);
}
for(const [i,z] of cubeRoots.entries()){
 const t=-Math.PI/6+2*Math.PI*i/3;
 assert.ok(Math.hypot(z[0]-2*Math.cos(t),z[1]-2*Math.sin(t))<1e-12);
}
for(const z of [[1,0],[0,1],[-1,0],[0,-1]]){
 const z2=cmul(z,z);assert.ok(Math.hypot(cmul(z2,z2)[0]-1,cmul(z2,z2)[1])<1e-12);
}
const inductionProof=lessons.N18;
assert.equal(inductionProof.beats.filter(b=>b.spoken).length,6);
assert.equal(inductionProof.beats.filter(b=>b.calculator).length,0);
assert.deepEqual(Object.keys(catalogue.find(r=>r.id==='N18').codes),['aa-hl']);
assert.equal(catalogue.find(r=>r.id==='N18').codes['aa-hl'],'1.15');
const disproveProof=lessons.N25;
assert.deepEqual(Object.entries(catalogue.find(r=>r.id==='N25').codes),[['aa-hl','1.15']]);
assert.equal(inductionProof.beats.find(b=>b.challenge).id,'N18-11');
assert.equal(disproveProof.beats.find(b=>b.challenge).id,'N25-03');
assert.equal(disproveProof.audio.clips['N25-02'],'N18-04.mp3');
assert.equal(disproveProof.audio.clips['N25-04'],'N18-06.mp3');
assert.equal((5n+3n)%4n,0n);
for(let k=1n;k<24n;k++){
 const next=5n**(k+1n)+3n, prior=5n**k+3n;
 assert.equal(next,5n*prior-12n);
 assert.equal(next,4n*(5n*(prior/4n)-3n));
}
assert.equal(Math.sqrt(9),3);
assert.equal((7n-1n)%6n,0n);
for(let k=1n;k<24n;k++){
 const left=7n**(k+1n)-1n, previous=7n**k-1n;
 assert.equal(left,7n*previous+6n);
 assert.equal(left,6n*(7n*(previous/6n)+1n));
}
for(let n=1;n<200;n++)assert.equal(n%2,n*n%2);
const linearThree=lessons.N19;
assert.equal(linearThree.beats.filter(b=>b.spoken).length,8);
assert.deepEqual(Object.keys(catalogue.find(r=>r.id==='N19').codes),['aa-hl']);
assert.equal(catalogue.find(r=>r.id==='N19').codes['aa-hl'],'1.16');
assert.equal(linearThree.calculator.steps.flatMap(step=>step.slice(0,-1)).length,linearThree.calculator.replay.length);
const threeModel=require('../calculator-skills/linear-system-three/adapter.js');
let threeState=threeModel.boot();
for(const [,key] of linearThree.calculator.replay)threeState=threeModel.step(threeState,key);
assert.equal(threeState.result.kind,'unique');
assert.deepEqual(threeState.result.values,['-2','5','0']);
assert.equal(threeModel.solve(['x+y+z=3','2x+y-z=1','3x+2y=4']).kind,'many');
assert.equal(threeModel.solve(['x+y+z=3','2x+y-z=1','3x+2y=5']).kind,'none');
for(const t of [-1.5,-1,0,1,1.5,2]){
 const [x,y,z]=[-2+2*t,5-3*t,t];
 assert.equal(x+y+z,3);assert.equal(2*x+y-z,1);assert.equal(3*x+2*y,4);
}
const matrixLesson=lessons.N20;
assert.equal(matrixLesson.beats.filter(b=>b.spoken).length,7);
assert.deepEqual(Object.keys(catalogue.find(r=>r.id==='N20').codes),['ai-hl']);
assert.equal(catalogue.find(r=>r.id==='N20').codes['ai-hl'],'1.14');
assert.equal(matrixLesson.calculator.steps.flatMap(step=>step.slice(0,-1)).length,matrixLesson.calculator.replay.length);
const matModel=require('../calculator-skills/matrix-systems/model.js');
let matState=matModel.start();
for(const [,key] of matrixLesson.calculator.replay)matState=matModel.press(matState,key);
assert.equal(matState.history.at(-1).kind,'inverse');
assert.deepEqual(matState.history.at(-1).result,[['3'],['1']]);
assert.deepEqual(matState.vars.a,[[2,1],[3,2]]);
assert.deepEqual(matState.vars.b,[[7],[11]]);
assert.equal(2*2-1*3,1);
assert.deepEqual([2*3+1,3*3+2],[7,11]);
assert.deepEqual([2*2+1*(-3),2*(-1)+1*2,3*2+2*(-3),3*(-1)+2*2],[1,0,0,1]);
assert.ok(!matModel.matches(matState.history.at(-1),matModel.request(new URL('https://localhost/?mode=try').searchParams).target));
const eigen=lessons.N21;
assert.equal(eigen.beats.filter(b=>b.spoken).length,8);
assert.deepEqual(Object.keys(catalogue.find(r=>r.id==='N21').codes),['ai-hl']);
assert.equal(catalogue.find(r=>r.id==='N21').codes['ai-hl'],'1.15');
assert.equal(eigen.calculator.steps.flatMap(step=>step.slice(0,-1)).length,eigen.calculator.replay.length);
env.CTMatrix=matModel;
runInNewContext(read('explainers/diagonal-replay-model.js'),env,{filename:'diagonal-replay-model.js'});
const diag=env.ExplainerDiagonalReplay;
let diagState=matModel.start();
for(const [,key] of eigen.calculator.replay)diagState=diag.step(diagState,key);
assert.equal(diagState.history.at(-1).kind,'diagonal');
assert.equal(JSON.stringify(diagState.history.at(-1).result),'[["5","0"],["0","2"]]');
assert.equal(JSON.stringify(diag.conjugate([[4,1],[2,3]],[[1,1],[-2,1]])),'[["2","0"],["0","5"]]');
assert.throws(()=>diag.conjugate([[4,1],[2,3]],[[1,1],[2,2]]),/independent/);
assert.deepEqual([4*5+5,2*5+3*5],[25,25]);
const realValue=lessons.N22;
assert.equal(realValue.beats.filter(b=>b.spoken).length,7);
assert.equal(catalogue.find(r=>r.id==='N22').codes['ai-hl'].join(','),'1.9,1.10');
assert.deepEqual(Object.keys(catalogue.find(r=>r.id==='N22').codes),['ai-hl']);
let realState=env.ExplainerLogReplay.initial();
for(const [,key] of realValue.calculator.replay)realState=env.ExplainerLogReplay.step(realState,key);
assert.equal(realState.rows.at(-1).value.toFixed(5),'10.33804');
assert.equal((1000*1.05**4).toFixed(2),'1215.51');
assert.equal((1000*(1.05/1.03)**4).toFixed(2),'1079.96');
assert.equal((2000*1.04**10).toFixed(2),'2960.49');
assert.equal((2000*1.04**11).toFixed(2),'3078.91');
assert.ok(2000*1.04**10<3000&&3000<2000*1.04**11);
const phasors=lessons.N23;
assert.equal(phasors.beats.filter(b=>b.spoken).length,7);
assert.equal(catalogue.find(r=>r.id==='N23').codes['ai-hl'].join(','),'1.12,1.13');
assert.deepEqual(Object.keys(catalogue.find(r=>r.id==='N23').codes),['ai-hl']);
assert.match(phasors.title,/extension/);
let ph=ct20.start('rad','rect');
for(const [,key] of phasors.calculator.replay)ph=ct20.press(ph,key);
assert.equal(ph.hist[0].out,'4.24264');
assert.equal(ph.hist[1].out,'2.35619');
assert.ok(Math.abs(ph.hist[1].result-Math.PI*3/4)<1e-12);
assert.ok(Math.abs(ph.hist[0].result-3*Math.sqrt(2))<1e-12);
const phTry=ct20.request(new URL(phasors.calculator.path,'https://localhost/explainers/').searchParams);
assert.ok(phTry.linked&&!phTry.error&&phTry.target.re===5&&phTry.target.im===-12&&phTry.target.unit==='rad');
assert.equal(Math.atan2(3,5).toFixed(3),'0.540');
runInNewContext(read('explainers/syllabus-index.js'),env,{filename:'syllabus-index.js'});
for(const [course,subtopics] of Object.entries(env.QB_EXPLAINER_SYLLABUS.courses)){
 const labels=new Set(catalogue.filter(row=>row.id!=='N23').flatMap(row=>row.codes[course]??[]));
 for(const part of subtopics.filter(part=>part.topic==='1'))assert.ok(labels.has(part.code),course+' '+part.code+' missing required Number and algebra coverage');
}
{
 const env={};env.window=env;
 runInNewContext(read('explainers/straight-art.js'),env);
 const nodes=[];
 const svg=(tag,attrs)=>({tag,attrs:{...attrs},setAttribute(k,v){this.attrs[k]=v;}});
 const wire=env.ExplainerStraightArt.draw('straight-ramp',{setAttribute(){},append(n){nodes.push(n);}},{
  svg,trace:paths=>({draw:f=>paths.forEach(p=>p.f=f)}),
  clamp:f=>Math.max(0,Math.min(f,1)),reduced:()=>false
 });
 assert.deepEqual(nodes.map(n=>n.attrs['data-ramp']),['slope','legs','marker','slope','legs','marker']);
 for(const [i,slope] of [[0,2],[3,-.75]]){
  const [x,y,u,v]=nodes[i].attrs.d.match(/-?\d+(?:\.\d+)?/g).map(Number);
  assert.equal((y-v)/(u-x),slope);
  assert.equal(nodes[i+1].attrs.d,'M'+x+' '+y+'H'+u+'V'+v);
  assert.equal((nodes[i].attrs.d.match(/M/g)||[]).length,1);
 }
 wire(11);assert.deepEqual(nodes.filter(n=>n.tag==='path').map(n=>n.f),[1,1,0,0]);
 wire(7);assert.equal(nodes[2].attrs.opacity,'1');
 assert.equal(Number(nodes[2].attrs.cy),85-2*(Number(nodes[2].attrs.cx)-31));
 wire(15);assert.equal(nodes[5].attrs.opacity,'1');
 assert.equal(Number(nodes[5].attrs.cy),34+.75*(Number(nodes[5].attrs.cx)-124));
 wire(0);assert.ok(nodes.filter(n=>n.tag==='path').every(n=>n.f===0));
 wire(21);assert.ok(nodes.filter(n=>n.tag==='circle').every(n=>n.attrs.opacity==='0'));
}
const straight=lessons.F01;
assert.equal(straight.beats.filter(b=>b.spoken).length,8);
assert.ok(Object.values(catalogue.find(r=>r.id==='F01').codes).every(s=>s==='2.1'));
for(const f of ['calculator-skills/trace-table/math.js','explainers/trace-replay-model.js'])runInNewContext(read(f),env,{filename:f});
let straightState=env.ExplainerTraceReplay.initial();
for(const [,key] of straight.calculator.replay)straightState=env.ExplainerTraceReplay.step(straightState,key);
assert.equal(straightState.state,'trace');
assert.equal(straightState.cursor,8);
assert.equal(env.CT09Math.evaluate(straightState.q,8).y,-1);
assert.equal(env.ExplainerTraceReplay.label(straightState),'Graph Trace f₁: (8, −1)');
assert.equal(env.CT09Math.evaluate(env.CT09Math.parse('1.5x-2'),3).y,2.5);
assert.equal(((5-(-3))/(6-2))*(-.5),-1);
assert.equal(4+2*1-6,0);
assert.equal(.75*8-7,-1);
assert.equal(straight.calculator.steps.flatMap(step=>step.slice(0,-1)).length,straight.calculator.replay.length);
const functions=lessons.F02;
assert.equal(functions.beats.filter(b=>b.spoken).length,7);
assert.equal(functions.beats.filter(b=>b.calculator).length,0);
assert.ok(Object.values(catalogue.find(r=>r.id==='F02').codes).every(s=>s==='2.2'));
const f=x=>Math.sqrt(2*x-6)+1;
const inverseF=y=>((y-1)**2+6)/2;
assert.equal(f(3),1);
assert.ok(Number.isNaN(f(2.99)));
for(const x of [3,3.5,4,6,9,10])assert.ok(Math.abs(inverseF(f(x))-x)<1e-12);
assert.equal((-3)**2,3**2);
assert.equal(Math.sqrt(9),3);
const composition=lessons.F03;
assert.equal(composition.beats.filter(b=>b.spoken).length,7);
assert.equal(composition.beats.filter(b=>b.calculator).length,0);
const composRow=catalogue.find(r=>r.id==='F03');
assert.equal(composRow.codes['aa-sl'],'2.5');
assert.equal(composRow.codes['aa-hl'],'2.5');
assert.equal(composRow.codes['ai-hl'],'2.7');
assert.ok(!Object.hasOwn(composRow.codes,'ai-sl'));
const cf=x=>2*x*x-1,cg=x=>3-x,r=x=>(3*x+2)/(x-4),rInverse=x=>(4*x+2)/(x-3);
for(const x of [-3,-2,-1,0,1,2,3,5,9]){
 assert.equal(cf(cg(x)),2*x*x-12*x+17);
 assert.equal(cg(cf(x)),4-2*x*x);
 assert.ok(Math.abs(rInverse(r(x))-x)<1e-11);
}
assert.equal(cg(cf(2)),-4);
assert.equal(cg(cf(-2)),-4);
assert.equal(r(0),-.5);
assert.ok(rInverse(-.5)===0);
assert.ok(!Number.isFinite(rInverse(3)));
const features=lessons.F04;
assert.equal(features.beats.filter(b=>b.spoken).length,8);
assert.ok(Object.values(catalogue.find(r=>r.id==='F04').codes).every(s=>s.join(',')==='2.3,2.4'));
for(const f of ['calculator-skills/intersection/math.js','explainers/intersection-replay-model.js'])runInNewContext(read(f),env,{filename:f});
let feat=env.ExplainerIntersectionReplay.initial();
for(const [,key] of features.calculator.replay)feat=env.ExplainerIntersectionReplay.step(feat,key);
assert.equal(feat.marked.length,2);
assert.equal(features.calculator.steps.flatMap(step=>step.slice(0,-1)).length,features.calculator.replay.length);
for(const [i,s] of [-1,1].entries()){
 const x=1+s*Math.sqrt(2), y=3+s*2*Math.sqrt(2), got=feat.marked[i];
 assert.ok(Math.abs(got.x-x)<1e-10&&Math.abs(got.y-y)<1e-10);
 assert.ok(Math.abs(x*x-y)<1e-10);
}
const para=x=>x*x-4*x+3;assert.deepEqual([para(1),para(3),para(0),para(2)],[0,0,3,-1]);
assert.deepEqual([para(1)-(1-1),para(4)-(4-1)],[0,0]);
const modelling=lessons.F05;
assert.equal(modelling.beats.filter(b=>b.spoken).length,8);
const modRow=catalogue.find(r=>r.id==='F05');
assert.deepEqual(Object.keys(modRow.codes),['ai-sl','ai-hl']);
assert.ok(Object.values(modRow.codes).every(s=>s.join(',')==='2.5,2.6'));
const {ExplainerExponentialGraph:expModel}=await import('../explainers/exponential-graph.mjs');
env.ExplainerExponentialGraph=expModel;
let modState=env.ExplainerIntersectionReplay.initial(modelling.calculator);
for(const [,key] of modelling.calculator.replay)modState=env.ExplainerIntersectionReplay.step(modState,key);
assert.equal(modState.marked.length,1);
assert.ok(Math.abs(modState.mark.x-7.931568569324175)<1e-10);
assert.ok(Math.abs(modState.mark.y-2000)<1e-10);
assert.equal(modState.q[0].f(6),1600);
assert.equal(modState.q[0].f(12),3200);
const cooling=expModel.parse('68*e^(-.08*x)+22');
assert.equal(cooling.f(0),90);
assert.ok(Math.abs(cooling.f(11.091289937511284)-50)<1e-10);
assert.equal(modelling.calculator.steps.flatMap(step=>step.slice(0,-1)).length,modelling.calculator.replay.length);
const quad=lessons.F06;
assert.equal(quad.beats.filter(b=>b.spoken).length,7);
assert.deepEqual(Object.keys(catalogue.find(r=>r.id==='F06').codes),['aa-sl','aa-hl']);
assert.ok(Object.values(catalogue.find(r=>r.id==='F06').codes).every(s=>s.join(',')==='2.6,2.7'));
const {ExplainerMinimumReplay:minReplay}=await import('../explainers/minimum-replay.mjs');
let minimumState=minReplay.initial();
for(const [,key] of quad.calculator.replay)minimumState=minReplay.step(minimumState,key);
assert.equal(minimumState.low,2.5);
assert.equal(minimumState.high,3.5);
assert.deepEqual(minimumState.extremum,{x:3,y:5});
assert.equal(minimumState.ghost,false);
for(const x of [-4,0,1,1.5,3,5,7]){
 assert.equal(x*x-6*x+5,(x-3)**2-4);
 assert.equal(2*x*x-12*x+23,2*(x-3)**2+5);
}
assert.equal(quad.calculator.steps.flatMap(step=>step.slice(0,-1)).length,quad.calculator.replay.length);
const disc=lessons.F07;
assert.equal(disc.beats.filter(b=>b.spoken).length,8);
assert.deepEqual(Object.keys(catalogue.find(r=>r.id==='F07').codes),['aa-sl','aa-hl']);
let dState=poly.initial();
for(const [,key] of disc.calculator.replay)dState=poly.step(dState,key);
assert.deepEqual(dState.roots,[-.5,3]);
assert.equal(poly.command(dState.values),'polyRoots(2·x²−5·x−3, x)');
assert.deepEqual(poly.allQuadraticReal([1,2,1]),[-1,-1]);
assert.deepEqual(poly.allQuadraticReal([1,0,1]),[]);
for(const k of [-1,0,1,2,5,8,9,10])assert.equal((k+3)**2-16*k<0,1<k&&k<9);
for(const x of [-3,-.5,0,1,3,4])assert.equal((2*x+1)*(x-3)>=0,x<=-.5||x>=3);
assert.equal(disc.calculator.steps.flatMap(step=>step.slice(0,-1)).length,disc.calculator.replay.length);
const rationalLesson=lessons.F08;
assert.equal(rationalLesson.beats.filter(b=>b.spoken).length,7);
assert.deepEqual(Object.keys(catalogue.find(r=>r.id==='F08').codes),['aa-sl','aa-hl']);
assert.equal(catalogue.find(r=>r.id==='F08').codes['aa-sl'],'2.8');
runInNewContext(read('calculator-skills/handheld/graph-general.js'),env,{filename:'graph-general.js'});
let rt=env.ExplainerTraceReplay.initial(rationalLesson.calculator);
const traced=[];
for(const [,key] of rationalLesson.calculator.replay){
 rt=env.ExplainerTraceReplay.step(rt,key);
 if(rt.state==='trace'&&key==='enter')traced.push(env.CT09Math.evaluate(rt.q,rt.cursor));
}
assert.deepEqual(traced.map(v=>[v.x,v.y]),[[2.5,12],[3.5,-20]]);
assert.equal(env.CT09Math.evaluate(rt.q,3),null);
assert.equal(Number(rt.q.breaks[0]),3);
assert.ok(rt.q.f(1)===0);
const rationalWorked=x=>(2*x-6)/(x+1);assert.equal(rationalWorked(3),0);assert.equal(rationalWorked(0),-6);
assert.ok(Math.abs(rt.q.f(1e4)+4)<.001);
assert.equal(rationalLesson.calculator.steps.flatMap(step=>step.slice(0,-1)).length,rationalLesson.calculator.replay.length);
const expLog=lessons.F09;
assert.equal(expLog.beats.filter(b=>b.spoken).length,8);
assert.deepEqual(Object.keys(catalogue.find(r=>r.id==='F09').codes),['aa-sl','aa-hl']);
let shiftedLog=env.ExplainerTraceReplay.initial(expLog.calculator);
for(const [,key] of expLog.calculator.replay)shiftedLog=env.ExplainerTraceReplay.step(shiftedLog,key);
assert.equal(shiftedLog.raw,'ln(2x-6)');
assert.equal(env.CT09Math.evaluate(shiftedLog.q,3),null);
assert.equal(env.CT09Math.evaluate(shiftedLog.q,2.99),null);
assert.equal(env.CT09Math.evaluate(shiftedLog.q,3.5).y,0);
assert.equal(shiftedLog.cursor,3.5);
for(const x of [-3,-1,0,1,2,4])assert.ok(2**(2*x+1)-9*2**x+4===(2*2**x-1)*(2**x-4));
assert.equal(expLog.calculator.steps.flatMap(step=>step.slice(0,-1)).length,expLog.calculator.replay.length);
const transforms=lessons.F10;
assert.equal(transforms.beats.filter(b=>b.spoken).length,7);
const transformedRow=catalogue.find(r=>r.id==='F10');
assert.equal(transformedRow.codes['aa-sl'],'2.11');
assert.equal(transformedRow.codes['aa-hl'],'2.11');
assert.equal(transformedRow.codes['ai-hl'],'2.8');
assert.ok(!Object.hasOwn(transformedRow.codes,'ai-sl'));
let overlay=env.ExplainerIntersectionReplay.initial(transforms.calculator);
for(const [,key] of transforms.calculator.replay)overlay=env.ExplainerIntersectionReplay.step(overlay,key);
assert.equal(overlay.raw.join(','),'x^2,(x+4)^2-3');
assert.equal(overlay.q[0].f(0),0);
assert.equal(overlay.q[1].f(-4),-3);
for(const u of [-2,-1,0,1,2])assert.equal(overlay.q[0].f(u)-3,overlay.q[1].f(u-4));
assert.equal(3*(4/3),4);assert.equal(-2*(-6)+5,17);
assert.equal(transforms.calculator.steps.flatMap(step=>step.slice(0,-1)).length,transforms.calculator.replay.length);
const variation=lessons.F11;
assert.equal(variation.beats.filter(b=>b.spoken).length,7);
assert.deepEqual(Object.keys(catalogue.find(r=>r.id==='F11').codes),['ai-sl','ai-hl']);
let bill=env.CT01Math.pristine('calc');
for(const [,key] of variation.calculator.replay)bill=env.CT01Math.pressed(bill,key);
assert.equal(bill.rows.at(-1).value,34);
assert.equal(600/2**2,150);assert.equal(600/4**2,37.5);
runInNewContext(read('calculator-skills/piecewise/math.js'),env,{filename:'piecewise-math.js'});
const M15=env.CT15Math, costModel=M15.make(['20','0<=x<=5','20+4*(x-5)','x>5']);
assert.equal(M15.value(costModel,-1),null);
assert.equal(M15.value(costModel,5).branch,1);
assert.equal(M15.value(costModel,5.0001).branch,2);
assert.equal(M15.value(costModel,8.5).y,34);
const practiceCost=M15.typed(new URL(variation.calculator.path,'https://localhost/explainers/').searchParams);
assert.equal(M15.value(practiceCost.model,6).y,24);
assert.equal(variation.calculator.steps.flatMap(step=>step.slice(0,-1)).length,variation.calculator.replay.length);
const sineModel=lessons.F12;
assert.equal(sineModel.beats.filter(b=>b.spoken).length,7);
const sineRow=catalogue.find(r=>r.id==='F12');
assert.equal(sineRow.codes['aa-sl'],'3.7');
assert.equal(sineRow.codes['ai-sl'],'2.5');
assert.equal(sineRow.codes['ai-hl'].join(','),'2.5,2.9');
let sineState=env.ExplainerTraceReplay.initial(sineModel.calculator);
for(const [,key] of sineModel.calculator.replay)sineState=env.ExplainerTraceReplay.step(sineState,key);
assert.equal(sineState.angle,'DEG');
assert.equal(sineState.raw,'3cos(36x)+5');
assert.equal(env.CT09Math.evaluate(sineState.q,5).y,2);
assert.equal(env.CT09Math.evaluate(sineState.q,0).y,8);
assert.equal(env.CT09Math.evaluate(sineState.q,10).y,8);
for(const t of [0,2,4,5,6,10,12]){
 assert.ok(Math.abs((5+3*Math.cos(Math.PI*t/5))-sineState.q.f(t))<1e-12);
}
assert.equal(17-15*Math.cos(0),2);
assert.equal(17-15*Math.cos(Math.PI),32);
assert.equal(sineModel.calculator.steps.flatMap(step=>step.slice(0,-1)).length,sineModel.calculator.replay.length);
// F13: given remainder and factor, plus the three distinct Vieta relations.
{
 const a=-1/3,b=22/3,p=x=>2*x**3+a*x*x-5*x+b;
 assert.ok(Math.abs(p(1)-4)<1e-12);assert.ok(Math.abs(p(-2))<1e-12);
 const roots=[-2,3,4],sum=roots.reduce((a,b)=>a+b),product=roots.reduce((a,b)=>a*b);
 const pair=roots[0]*roots[1]+roots[1]*roots[2]+roots[2]*roots[0];
 for(const x of [-3,-2,0,1,3,4,5])
   assert.equal(0+2*(x-roots[0])*(x-roots[1])*(x-roots[2])-2*(x**3-sum*x*x+pair*x-product),0);
 assert.deepEqual(Object.keys(catalogue.find(c=>c.id==='F13').codes),['aa-hl']);
}

// F14: two exact divisions, two genuine poles, and a native TI graph with a break at x=1.
{
 const work=x=>2*x*x+3*x-5, attempt=x=>x*x-4*x+7;
 for(let x=-20;x<=20;x++){
   assert.equal(work(x),(x+2)*(2*x-1)-3);
   assert.equal(attempt(x),(x-1)*(x-3)+4);
 }
 assert.equal(work(-2),-3);assert.equal(attempt(1),4);
 const lesson=lessons.F14, config=lesson.calculator;
 const code=catalogue.find(c=>c.id==='F14').codes;
 assert.deepEqual(Object.keys(code),['aa-hl']);assert.equal(String(code['aa-hl']),'2.13');
 assert.equal(lesson.beats.filter(b=>!b.spoken).map(b=>b.id).join(','),'F14-05');
 assert.equal(lesson.beats.find(b=>b.challenge).id,'F14-05');
 assert.equal(config.steps.flatMap(step=>step.slice(0,-1)).length,config.replay.length);
 let state=env.ExplainerIntersectionReplay.initial(config);
 for(const [,key] of config.replay)state=env.ExplainerIntersectionReplay.step(state,key);
 assert.equal(state.state,'plotted');assert.equal(state.raw.join(','),'x-3+4/(x-1),x-3');
 const [curve,line]=state.q;
 assert.equal(curve.breaks.join(','),'1');assert.equal(line.breaks.length,0);
 assert.ok(!Number.isFinite(curve.f(1)));
 for(const x of [-10,-2,0,2,4,12])
   assert.ok(Math.abs((curve.f(x)-line.f(x))*(x-1)-4)<1e-10);
 assert.equal(env.ExplainerIntersectionReplay.step(state,'menu').state,'plotted');
}

// AA HL 2.14: parity and periodicity are separate from inversion.
{
 const h=x=>x**3/(x*x+1),f=x=>(x-2)**2-1,g=x=>2+Math.sqrt(x+1);
 for(const x of [-10,-2,-1,0,1,2,10])assert.ok(h(-x)===-h(x));
 for(const x of [2,2.1,3,7,150])assert.ok(Math.abs(g(f(x))-x)<1e-10);
 for(const x of [-1,-.25,0,2,8,90])assert.ok(Math.abs(f(g(x))-x)<1e-10);
 assert.equal(f(2),-1);assert.equal(g(-1),2);assert.ok(Number.isNaN(g(-1.001)));
 const lesson=lessons.F15,code=catalogue.find(c=>c.id==='F15').codes;
 assert.deepEqual(Object.keys(code),['aa-hl']);assert.equal(String(code['aa-hl']),'2.14');
 const inverse=lessons.F21,inverseCode=catalogue.find(c=>c.id==='F21').codes;
 assert.deepEqual(Object.entries(inverseCode),[['aa-hl','2.14']]);
 assert.equal(lesson.beats.find(b=>b.challenge).id,'F15-10');
 assert.equal(inverse.beats.find(b=>b.challenge).id,'F21-03');
 assert.ok(!lesson.calculator&&!inverse.calculator);
 const k=x=>Math.cos(2*x),self=x=>3-x;
 for(const x of [-2,-1,0,1,2]) {
  assert.ok(Math.abs(k(-x)-k(x))<1e-12);
  assert.ok(Math.abs(k(x+Math.PI)-k(x))<1e-12);
  assert.equal(self(self(x)),x);
 }
 assert.equal(k(0),1);assert.equal(k(Math.PI/2),-1);
 assert.equal(inverse.audio.clips['F21-02'],'F15-04.mp3');
 assert.equal(inverse.audio.clips['F21-04'],'F15-06.mp3');
 assert.equal(inverse.audio.clips['F21-05'],'F15-07.mp3');
}

// F16: keep exact strict boundaries, three separate reciprocal branches, and real Graphs results.
{
 const a=x=>Math.abs(2*x-5),b=x=>Math.abs(x+1),rec=x=>1/(x*x-4);
 for(const x of [-10,-2,0,1,1.4,2,2.5,5,6,7,10])
  assert.equal(a(x)>b(x),x<4/3||x>6);
 assert.ok(Math.abs(a(4/3)-b(4/3))<1e-12);assert.equal(a(6),b(6));
 assert.ok(!Number.isFinite(rec(-2))&&!Number.isFinite(rec(2)));
 assert.equal(rec(0),-.25);assert.equal(rec(-3),rec(3));assert.ok(rec(3)>0&&rec(1)<0);
 const lesson=lessons.F16,code=catalogue.find(c=>c.id==='F16').codes;
 assert.deepEqual(Object.keys(code),['aa-hl']);assert.equal(String(code['aa-hl']),'2.15,2.16');
 assert.equal(lesson.beats.filter(b=>!b.spoken).map(b=>b.id).join(','),'F16-06');
 assert.equal(lesson.beats.find(b=>b.challenge).id,'F16-06');
 const scratchpadEnv={};scratchpadEnv.window=scratchpadEnv;
 runInNewContext(read('calculator-skills/scratchpad/graph-general.js'),scratchpadEnv,{filename:'scratchpad/graph-general.js'});
 env.TIScratchpadGraphGeneral=scratchpadEnv.TIScratchpadGraphGeneral;
 const config=lesson.calculator;
 assert.equal(config.steps.flatMap(step=>step.slice(0,-1)).length,config.replay.length);
 let state=env.ExplainerIntersectionReplay.initial(config);
 for(const [,key] of config.replay)state=env.ExplainerIntersectionReplay.step(state,key);
 assert.equal(state.state,'result');assert.equal(state.raw.join(','),'abs(2x-5),abs(x+1)');
 assert.equal(state.marked.length,2);
 assert.ok(Math.abs(state.marked[0].x-4/3)<1e-10&&Math.abs(state.marked[0].y-7/3)<1e-10);
 assert.equal(state.marked[1].x,6);assert.equal(state.marked[1].y,7);
}

// F20: equal time ratios give equal score differences; check the same target on the graph.
{
 const lesson=lessons.F20,cfg=lesson.calculator;
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='F20').codes),[['ai-hl','2.9']]);
 const score=t=>22+6*Math.log(t);
 for(const t of [1,2,4])assert.ok(Math.abs((score(2*t)-score(t))-6*Math.log(2))<1e-12);
 assert.ok(score(2)-score(1)>score(5)-score(4));
 const time=Math.exp((37-25)/8), transfer=t=>25+8*Math.log(t);
 assert.ok(time>4&&time<5&&Math.abs(transfer(time)-37)<1e-12);
 const trace=cfg.replay.reduce((s,[,key])=>env.ExplainerTraceReplay.step(s,key),env.ExplainerTraceReplay.initial(cfg));
 assert.equal(trace.raw,'25+8ln(x)');
 assert.equal(trace.cursor,4.48);
 assert.ok(Math.abs(env.CT09Math.evaluate(trace.q,trace.cursor).y-37)<.01);
 assert.equal(cfg.steps.flatMap(step=>step.slice(0,-1)).length,cfg.replay.length);
}

// F19: elapsed time comes from the same amount and half-life on the board and calculator.
{
 const lesson=lessons.F19,cfg=lesson.calculator;
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='F19').codes),[['ai-hl','2.9']]);
 const value=(n,h,t)=>n*Math.exp(-t*Math.log(2)/h);
 assert.ok(Math.abs(value(80,4,8)-20)<1e-12);
 const example=4*Math.log2(80/15), attempt=6*Math.log2(96/16);
 assert.ok(example>8&&example<12&&Math.abs(value(80,4,example)-15)<1e-12);
 assert.ok(attempt>12&&attempt<18&&Math.abs(value(96,6,attempt)-16)<1e-12);
 const replay=cfg.replay.reduce((state,[,key])=>env.ExplainerLogReplay.step(state,key),env.ExplainerLogReplay.initial());
 assert.equal(replay.rows.length,1);
 assert.ok(Math.abs(replay.rows[0].value*6-attempt)<1e-12);
 assert.equal(cfg.steps.flatMap(step=>step.slice(0,-1)).length,cfg.replay.length);
}

// F18: the replay fits transformed readings; the independent Try starts with the raw readings.
{
 const lesson=lessons.F18, cfg=lesson.calculator;
 assert.equal(lesson.calculatorTry.path,cfg.path);
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='F18').codes),[['ai-hl','2.10']]);
 runInNewContext(read('calculator-skills/linear-regression/model.js'),env,{filename:'linear-regression/model.js'});
 runInNewContext(read('calculator-skills/log-linearization/model.js'),env,{filename:'log-linearization/model.js'});
 const reg=env.CT31, log=env.CT34;
 const request=log.request(new URL(cfg.path,'https://localhost/explainers/').searchParams);
 assert.equal(request.linked,true);
 assert.equal(request.data.x.join(','),cfg.x.join(','));
 assert.equal(request.data.y.map(Math.log).join(','),cfg.y.join(','));
 assert.equal(cfg.steps.flatMap(step=>step.slice(0,-1)).length,cfg.replay.length);
 const line=cfg.replay.reduce((s,[,key])=>reg.press(s,key),reg.init(cfg));
 assert.equal(line.page,'result');
 assert.equal(line.run.provenance.join(','),'0,1');
 assert.ok(Math.abs(line.run.m-Math.log(2))<1e-12 && Math.abs(line.run.b-Math.log(5))<1e-12);
 const result=log.fit(request.data.x,request.data.y);
 assert.ok(Math.abs(result.a-5)<1e-12 && Math.abs(result.b-2)<1e-12);
 assert.ok(Math.abs(log.value(result,3)-40)<1e-12);
 runInNewContext(read('calculator-skills/log-linearization/key-tape.js'),env,{filename:'log-linearization/key-tape.js'});
 const opened=env.CT34Tape.keys.reduce((s,[,key])=>log.press(s,key==="rparen"?")":key),log.init(request.data));
 assert.equal(opened.page,'result');
 assert.equal(opened.run.provenance.join(','),'0,2');
 assert.equal(log.grade(opened,['5','2','40','extra','inter']),'');
}

// F17: two logistic models with consistent teaching examples and native replay.
{
 const logistic=t=>1200/(1+19*Math.exp(-.4*t)),half=Math.log(19)/.4;
 const pond=t=>500/(1+4*Math.exp(-.5*t)),pondHalf=2*Math.log(4);
 assert.equal(pond(0),100);assert.equal(pond(pondHalf),250);
 assert.ok(pondHalf>2&&pondHalf<3&&pond(30)<500);
 assert.equal(logistic(0),60);assert.equal(logistic(half),600);assert.ok(half>7&&half<8&&logistic(10)>600);
 assert.ok(logistic(30)<1200&&logistic(50)>1199.999);
 const lesson=lessons.F17,code=catalogue.find(c=>c.id==='F17').codes;
 assert.deepEqual(Object.entries(code),[['ai-hl','2.9']]);
 assert.equal(lesson.audio.status,'ready');
 assert.deepEqual(Object.keys(lesson.audio.clips),['F17-09','F17-10','F17-11','F17-04','F17-06','F17-12','F17-13']);
 assert.equal(lesson.calculator.related,undefined);
 assert.ok(lesson.beats.some(b=>b.visual==='logistic-pond-target'));
 assert.equal(lesson.beats.filter(b=>!b.spoken).map(b=>b.id).join(','),'F17-05');
 assert.equal(lesson.beats.find(b=>b.challenge).id,'F17-05');
 const config=lesson.calculator;
 assert.equal(config.steps.flatMap(step=>step.slice(0,-1)).length,config.replay.length);
 let state=env.ExplainerIntersectionReplay.initial(config);
 for(const [,key] of config.replay)state=env.ExplainerIntersectionReplay.step(state,key);
 assert.equal(state.state,'result');assert.equal(state.raw.join(','),'1200/(1+19*e^(-0.4*x)),600');
 assert.equal(state.marked.length,1);
 assert.ok(Math.abs(state.marked[0].x-half)<1e-10&&Math.abs(state.marked[0].y-600)<1e-10);
}

// G01: perpendicular cone height, true cone net, 3D midpoint, and real calculator outputs.
{
 const r=5,h=12,l=Math.hypot(r,h),angle=2*Math.PI*r/l;
 assert.equal(l,13);assert.equal(r*r*h/3,100);assert.equal(r*l+r*r,90);
 assert.ok(Math.abs(l*angle-2*Math.PI*r)<1e-12);
 const P=[2,-1,4],Q=[-4,5,1],M=P.map((p,i)=>(p+Q[i])/2);
 assert.deepEqual(M,[-1,2,2.5]);
 assert.equal(Math.hypot(...P.map((p,i)=>p-Q[i])),9);
 assert.equal(Math.hypot(...P.map((p,i)=>p-M[i])),4.5);
 const lesson=lessons.G01,code=catalogue.find(c=>c.id==='G01').codes;
 assert.deepEqual(Object.keys(code),['aa-sl','aa-hl','ai-sl','ai-hl']);
 assert.ok(Object.values(code).every(s=>s==='3.1'));
 assert.equal(lesson.beats.filter(b=>!b.spoken).map(b=>b.id).join(','),'G01-05');
 assert.equal(lesson.beats.find(b=>b.challenge).id,'G01-05');
 const config=lesson.calculator;
 assert.equal(config.steps.flatMap(step=>step.slice(0,-1)).length,config.replay.length);
 const native=env.CT01Math;let state=native.pristine();
 for(const [,key] of config.replay)state=env.ExplainerRootTemplateKey(native,state,key);
 assert.equal(state.error,'');
 assert.equal(state.rows.map(r=>r.text).join(','),'√((2-(-4))^2+(-1-5)^2+(4-1)^2),9/2');
 assert.equal(state.rows.map(r=>r.value).join(','),'9,4.5');
}

// G02: keep opposite pairs aligned and reuse the unrounded angle in degree mode.
{
 const rad=Math.PI/180,C=Math.asin(9*Math.sin(52*rad)/12)/rad;
 assert.ok(C<52&&52+(180-C)>180&&Math.abs(C-36.228770411)<.005);
 const cosQ=(7**2+10**2-13**2)/(2*7*10),Q=Math.acos(cosQ)/rad;
 assert.equal(cosQ,-1/7);assert.ok(Q>90&&Q.toFixed(1)==='98.2');
 const area=35*Math.sin(Q*rad);assert.ok(Math.abs(area-20*Math.sqrt(3))<1e-12&&area.toFixed(1)==='34.6');
 const lesson=lessons.G02,code=catalogue.find(c=>c.id==='G02').codes;
 assert.deepEqual(Object.keys(code),['aa-sl','aa-hl','ai-sl','ai-hl']);
 assert.ok(Object.values(code).every(s=>s==='3.2'));
 assert.equal(lesson.beats.filter(b=>!b.spoken).map(b=>b.id).join(','),'G02-05');
 assert.equal(lesson.beats.find(b=>b.challenge).id,'G02-05');
 const config=lesson.calculator;
 assert.equal(config.steps.flatMap(step=>step.slice(0,-1)).length,config.replay.length);
 const native=env.CT01Math;let state=native.pristine();
 for(const [,key] of config.replay)state=env.ExplainerTrigPaletteKey(native,state,key);
 assert.equal(state.error,'');
 assert.equal(state.rows.map(r=>r.text).join(','),'cos⁻¹(-1/7),35*sin(Ans)');
 assert.ok(Math.abs(state.rows[0].value-Q)<1e-12&&Math.abs(state.rows[1].value-area)<1e-12);
}

// G03: calculate both candidates and independently count positive ray intersections.
{
 const B=52,rad=Math.PI/180,r=12;
 const solve=c=>{
   const ratio=c*Math.sin(B*rad)/r,acute=Math.asin(ratio)/rad;
   const delta=Math.sqrt(r*r-(c*Math.sin(B*rad))**2),u=c*Math.cos(B*rad);
   return {ratio,acute,obtuse:180-acute,hits:[u+delta,u-delta]};
 };
 const a=solve(14),b=solve(9),none=solve(17);
 assert.ok(a.hits.every(t=>t>0)&&B+a.obtuse<180);
 assert.equal(a.acute.toFixed(1),'66.8');assert.equal(a.obtuse.toFixed(1),'113.2');
 assert.ok(b.hits[0]>0&&b.hits[1]<0&&B+b.obtuse>180);
 assert.equal(b.acute.toFixed(1),'36.2');assert.equal(b.obtuse.toFixed(1),'143.8');
 assert.ok(none.ratio>1&&none.hits.every(Number.isNaN));
 const lesson=lessons.G03,code=catalogue.find(c=>c.id==='G03').codes;
 assert.deepEqual(Object.keys(code),['aa-sl','aa-hl','ai-hl']);
 assert.equal(code['aa-sl'],'3.5');assert.equal(code['aa-hl'],'3.5');assert.equal(code['ai-hl'],'3.8');
 assert.equal(lesson.beats.filter(b=>!b.spoken).map(b=>b.id).join(','),'G03-05');
 const gate=lesson.beats.find(x=>x.challenge);
 assert.equal(gate.id,'G03-05');assert.equal(gate.check.choices.join(','),'0,1,2');
 assert.equal(gate.check.correct,b.hits.filter(t=>t>0).length);
 const config=lesson.calculator;
 assert.equal(config.steps.flatMap(step=>step.slice(0,-1)).length,config.replay.length);
 const native=env.CT01Math;let state=native.pristine();
 for(const [,key] of config.replay)state=env.ExplainerTrigPaletteKey(native,state,key);
 assert.equal(state.error,'');
 assert.equal(state.rows.map(r=>r.text).join(','),'sin⁻¹(9*sin(52)/12),180-Ans,Ans+52');
 assert.ok(Math.abs(state.rows[0].value-b.acute)<1e-12&&Math.abs(state.rows[1].value-b.obtuse)<1e-12);
 assert.ok(Math.abs(state.rows[2].value-(b.obtuse+B))<1e-12);
}

// G04: bearings use the same local north; elevation uses the level ground projection.
{
 const rad=Math.PI/180,reverse=(65+180)%360,included=reverse-140;
 assert.equal(reverse,245);assert.equal(included,105);
 const leg=(b,d)=>[d*Math.sin(b*rad),d*Math.cos(b*rad)];
 const u=leg(65,18),v=leg(140,24);
 const direct=Math.hypot(u[0]+v[0],u[1]+v[1]);
 assert.ok(Math.abs(direct-Math.sqrt(18**2+24**2-2*18*24*Math.cos(included*rad)))<1e-12);
 assert.equal(direct.toFixed(1),'33.5');
 const ground=Math.hypot(20,12),elevation=Math.atan(15/ground)/rad;
 assert.ok(Math.abs(ground-Math.sqrt(544))<1e-12);assert.equal(elevation.toFixed(1),'32.7');
 const lesson=lessons.G04,code=catalogue.find(c=>c.id==='G04').codes;
 assert.deepEqual(Object.keys(code),['aa-sl','aa-hl','ai-sl','ai-hl']);
 assert.ok(Object.values(code).every(s=>s==='3.3'));
 assert.equal(lesson.beats.filter(b=>!b.spoken).map(b=>b.id).join(','),'G04-05');
 assert.equal(lesson.beats.find(x=>x.challenge).id,'G04-05');
 const config=lesson.calculator;
 assert.equal(config.steps.flatMap(step=>step.slice(0,-1)).length,config.replay.length);
 const native=env.CT01Math;let state=native.pristine();
 for(const [,key] of config.replay)state=env.ExplainerTrigPaletteKey(native,state,key);
 assert.equal(state.error,'');assert.equal(state.rows[0].text,'tan⁻¹(15/√(544))');
 assert.ok(Math.abs(state.rows[0].value-elevation)<1e-12);
}

// G05: exact minor segment and both feasible sectors, independently of calculator rounding.
{
 const theta=2*Math.PI/3,r=8,aSector=r*r*theta/2,aTriangle=r*r*Math.sin(theta)/2;
 assert.ok(Math.abs(aSector-64*Math.PI/3)<1e-12&&Math.abs(aTriangle-16*Math.sqrt(3))<1e-12);
 assert.ok(aSector>aTriangle&&aSector-aTriangle<Math.PI*r*r/2);
 const lesson=lessons.G05,code=catalogue.find(c=>c.id==='G05').codes;
 assert.deepEqual(Object.keys(code),['aa-sl','aa-hl','ai-hl']);
 assert.equal(code['aa-sl'],'3.4');assert.equal(code['aa-hl'],'3.4');assert.equal(code['ai-hl'],'3.7');
 assert.equal(lesson.beats.filter(b=>!b.spoken).map(b=>b.id).join(','),'G05-05');
 assert.equal(lesson.beats.find(x=>x.challenge).id,'G05-05');
 const config=lesson.calculator;
 assert.equal(config.angleMode,'RAD');
 assert.equal(config.steps.flatMap(step=>step.slice(0,-1)).length,config.replay.length);
 const {ExplainerPolynomialReplay:poly}=await import('../explainers/polynomial-replay.mjs');
 let state=poly.initial();
 for(const [,key] of config.replay)state=poly.step(state,key);
 assert.equal(state.page,'result');assert.deepEqual(state.values,['1','-14','40']);
 assert.deepEqual(state.roots,[4,10]);
 assert.deepEqual(state.roots.map(r=>(28-2*r)/r),[5,.8]);
 for(const r of state.roots){
  const angle=(28-2*r)/r;
  assert.ok(angle>0&&angle<2*Math.PI);
  assert.equal(2*r+r*angle,28);
  assert.equal(r*r*angle/2,40);
 }
}

// G06: circle signs, exact values, the slider target and actual RAD button replay.
{
 const s=-3/5,c=-Math.sqrt(1-s*s),angle=5*Math.PI/6;
 assert.ok(Math.abs(c+4/5)<1e-12&&Math.abs(s/c-3/4)<1e-12);
 const lesson=lessons.G06,code=catalogue.find(c=>c.id==='G06').codes;
 assert.deepEqual(Object.keys(code),['aa-sl','aa-hl','ai-hl']);
 assert.equal(code['aa-sl'],'3.5');assert.equal(code['aa-hl'],'3.5');assert.equal(code['ai-hl'],'3.8');
 assert.equal(lesson.beats.filter(b=>!b.spoken).map(b=>b.id).join(','),'G06-05');
 const gate=lesson.beats.find(x=>x.challenge);
 assert.equal(gate.id,'G06-05');assert.ok(Math.abs(gate.angleControl.target/gate.angleControl.turns*2*Math.PI-angle)<1e-12);
 const config=lesson.calculator;
 assert.equal(config.angleMode,'RAD');
 assert.equal(config.steps.flatMap(step=>step.slice(0,-1)).length,config.replay.length);
 const native=env.CT01Math;let state=native.pristine();
 for(const [,key] of config.replay)state=env.ExplainerTrigPaletteKey(native,state,key,config.angleMode);
 assert.equal(state.error,'');
 assert.equal(state.rows.map(r=>r.text).join(','),'sin(5*pi/6),cos(5*pi/6),tan(5*pi/6)');
 assert.ok(Math.abs(state.rows[0].value-.5)<1e-12);
 assert.ok(Math.abs(state.rows[1].value+Math.sqrt(3)/2)<1e-12);
 assert.ok(Math.abs(state.rows[2].value+Math.sqrt(3)/3)<1e-12);
 assert.ok(Math.abs(native.evaluate('sin(30)')-.5)<1e-12);
}

// G07: the sine-only substitution preserves the equation; one and two-turn sets are complete.
{
 const s=x=>Math.sin(x);
 for(let i=0;i<=120;i++){
  const x=i*Math.PI/60;
  assert.ok(Math.abs((Math.cos(2*x)+3*s(x)-2)+(2*s(x)-1)*(s(x)-1))<1e-12);
 }
 const once=[Math.PI/6,Math.PI/2,5*Math.PI/6],twice=[Math.PI/6,Math.PI/3,7*Math.PI/6,4*Math.PI/3];
 assert.ok(once.every(x=>Math.abs(Math.cos(2*x)+3*s(x)-2)<1e-12));
 assert.ok(twice.every(x=>x>=0&&x<=2*Math.PI&&Math.abs(Math.sin(2*x)-Math.sqrt(3)/2)<1e-12));
 const lesson=lessons.G07,code=catalogue.find(c=>c.id==='G07').codes;
 assert.deepEqual(Object.keys(code),['aa-sl','aa-hl']);
 assert.equal(String(code['aa-sl']),'3.6,3.8');assert.equal(String(code['aa-hl']),'3.6,3.8');
 assert.equal(catalogue.find(c=>c.id==='F12').codes['aa-sl'],'3.7');
 assert.equal(catalogue.find(c=>c.id==='F12').codes['aa-hl'],'3.7');
 for(const course of ['aa-sl','aa-hl']){
  const u=new URL(lesson.calculator.pathByCourse[course],'https://example.test/explainers/');
  assert.equal(u.pathname,'/calculator-skills/trig-interval/index.html');
  assert.equal(u.searchParams.get('course'),course);
  assert.equal(u.searchParams.get('mode'),'try');
  assert.equal(u.searchParams.get('unit'),'rad');
  assert.equal(u.searchParams.get('level'),'-0.5');
 }
 assert.equal(lesson.beats.filter(b=>!b.spoken).map(b=>b.id).join(','),'G07-06');
 const gate=lesson.beats.find(x=>x.challenge);
 assert.equal(gate.id,'G07-06');assert.equal(gate.check.correct,twice.length);
 const config=lesson.calculator;
 assert.equal(config.steps.flatMap(step=>step.slice(0,-1)).length,config.replay.length);
 let state=env.ExplainerIntersectionReplay.initial(config);
 for(const [,key] of config.replay)state=env.ExplainerIntersectionReplay.step(state,key);
 assert.equal(state.state,'result');assert.equal(state.raw.join(','),'sin(2*x),sqrt(3)/2');
 assert.ok(Math.abs(state.marked[0].x-twice[0])<1e-12);
 const engine=env.TIScratchpadGraphGeneral;
 const roots=engine.roots(state.q[0].model,state.q[1].model,0,2*Math.PI);
 assert.equal(roots.length,4);
 roots.forEach(({x},i)=>assert.ok(Math.abs(x-twice[i])<1e-12));
}

{
 const lesson=lessons.S03, config=lesson.calculator;
 runInNewContext(read('calculator-skills/one-variable-stats/model.js'),env,{filename:'one-variable-stats/model.js'});
 const stat=env.CT29;
 let state=stat.create({values:config.values,freq:config.freq});
 for(const [,key] of config.replay)state=stat.press(state,key);
 assert.equal(state.page,'result');
 assert.equal(state.lastRun.freq,'freq');
 assert.equal(state.result.n,20);
 assert.equal(state.result.mean,1.6);
 assert.equal(state.result.median,1.5);
 assert.ok(state.result.sample>state.result.sd);
 assert.equal(config.steps.flatMap(step=>step.slice(0,-1)).length,config.replay.length);
 const linked=stat.request(new URL(config.path,'https://localhost/explainers/').searchParams);
 assert.equal(linked.linked,true);
 assert.equal(linked.data.values.join(','),config.values.join(','));
 assert.equal(linked.data.freq.join(','),config.freq.join(','));
 assert.deepEqual(Object.values(catalogue.find(c=>c.id==='S03').codes),['4.3','4.3','4.3','4.3']);
}
{
 const lesson=lessons.S25,model=env.CT29;
 const courses=['aa-sl','aa-hl','ai-sl','ai-hl'];
 const codes=catalogue.find(r=>r.id==='S25').codes;
 assert.deepEqual(Object.keys(codes).sort(),[...courses].sort());
 const x=[50,58,62,66,74], y=x.map(v=>Number((1.2*v+5).toFixed(1)));
 assert.equal(lesson.calculator.values.join(','),y.join(','));
 let board=model.create({values:lesson.calculator.values});
 for(const [,key] of lesson.calculator.replay)board=model.press(board,key);
 assert.equal(board.page,'result');
 assert.ok(Math.abs(board.result.mean-79.4)<1e-10);
 assert.ok(Math.abs(board.result.sd-9.6)<1e-10);
 for(const course of courses){
  assert.equal(codes[course],'4.3');
  const url=new URL(lesson.calculator.pathByCourse[course],'https://localhost/explainers/');
  const request=model.request(url.searchParams);
  assert.equal(url.searchParams.get('mode'),'try');
  assert.equal(url.searchParams.get('course'),course);
  assert.equal(request.linked,true);
  assert.equal(request.data.values.join(','),y.join(','));
  assert.equal(request.data.freq,null);
 }
 const falling=x.map(v=>200-2*v), rising=x.map(v=>2*v-48);
 assert.deepEqual([...falling].reverse(),rising);
 assert.ok(falling[0]>falling.at(-1)&&rising[0]<rising.at(-1));
}

{
 const config=lessons.S04.calculator;
 runInNewContext(read('calculator-skills/linear-regression/model.js'),env,{filename:'linear-regression/model.js'});
 const reg=env.CT31;
 let state=reg.init(config);
 for(const [,key] of config.replay)state=reg.press(state,key);
 assert.equal(state.page,'result');
 assert.equal(state.run.provenance.join(','),'0,1');
 assert.ok(Math.abs(state.run.m-1.6)<1e-12 && Math.abs(state.run.b-1.5)<1e-12);
 assert.ok(Math.abs(state.run.r-8/Math.sqrt(65))<1e-12);
 const linked=reg.request(new URL(config.path,'https://localhost/explainers/').searchParams);
 assert.equal(linked.linked,true);
 assert.equal(linked.data.x.join(','),config.x.join(','));
 assert.equal(linked.data.y.join(','),config.y.join(','));
 assert.equal(config.steps.flatMap(step=>step.slice(0,-1)).length,config.replay.length);
 assert.deepEqual(Object.values(catalogue.find(c=>c.id==='S04').codes),['4.4','4.4','4.4','4.4']);
 const rank=lessons.S12.calculator;
 runInNewContext(read('calculator-skills/spearman/model.js'),env,{filename:'spearman/model.js'});
 const rankModel=env.CT35;
 const final=rank.replay.reduce((state,[,key])=>reg.press(state,key),reg.init(rank));
 assert.equal(final.page,'result');
 assert.ok(Math.abs(final.run.r-.8)<1e-14);
 assert.ok(Math.abs(rankModel.spearman([10,20,30,40,50],[40,35,60,92,81]).r-final.run.r)<1e-14);
 assert.equal(rankModel.ranks([10,20,20,40]).join(','),'1,2.5,2.5,4');
 assert.ok(Math.abs(rankModel.spearman([10,20,20,40],[9,7,5,3]).r+Math.sqrt(.9))<1e-14);
 assert.equal(rankModel.spearman([1,2,3,4],[4,3,2,1]).r,-1);
 assert.equal(rankModel.spearman([1,2,3,4],[1,4,9,16]).r,1);
 assert.equal(rank.steps.flatMap(step=>step.slice(0,-1)).length,rank.replay.length);
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='S12').codes),[['ai-sl','4.10'],['ai-hl','4.10']]);

}

{
 const reg=env.CT31, {forward,reverse}=lessons.S05.calculators;
 const fit=c=>{
  assert.equal(c.steps.flatMap(step=>step.slice(0,-1)).length,c.replay.length);
  const state=c.replay.reduce((s,[,key])=>reg.press(s,key),reg.init(c));
  assert.equal(state.page,'result');
  const linked=reg.request(new URL(c.path,'https://localhost/explainers/').searchParams);
  assert.equal(linked.linked,true);
  assert.equal(linked.data.x.join(','),(c===reverse?c.y:c.x).join(','));
  assert.equal(state.run.provenance.join(','),c===reverse?'1,0':'0,1');
  return state.run;
 };
 const f=fit(forward),r=fit(reverse);
 assert.ok(Math.abs(f.m-1.6)<1e-12 && Math.abs(f.b-1.5)<1e-12);
 assert.ok(Math.abs(r.m-8/13)<1e-12 && Math.abs(r.b+23/26)<1e-12);
 assert.ok(Math.abs(f.m*2.5+f.b-5.5)<1e-12 && Math.abs(r.m*5.5+r.b-2.5)<1e-12);
 assert.ok(Math.abs(r.m-1/f.m)>0.009);
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='S05').codes),[['aa-sl','4.10'],['aa-hl','4.10']]);
}

{
 const config=lessons.S08.calculator;
 const state=config.replay.reduce((s,[,key])=>env.CT01Math.pressed(s,key),env.CT01Math.pristine('calc'));
 assert.equal(state.rows.at(-1).value,0);
 assert.equal(config.steps.flatMap(step=>step.slice(0,-1)).length,config.replay.length);
 const probs=[.2,.15,.3,.35];
 assert.ok(Math.abs(probs.reduce((s,n,i)=>s+(i+1)*n,0)-2.8)<1e-12);
 assert.deepEqual(Object.values(catalogue.find(c=>c.id==='S08').codes),['4.7','4.7','4.7','4.7']);
}

{
 runInNewContext(read('calculator-skills/binomial-test/binomial-math.js'),env,{filename:'binomial-math.js'});
 runInNewContext(read('explainers/binomial-distribution-replay.js'),env,{filename:'binomial-distribution-replay.js'});
 const {pdf,cdf}=lessons.S09.calculators,D=env.ExplainerDistributionReplay;
 const replay=c=>{
  assert.equal(c.steps.flatMap(step=>step.slice(0,-1)).length,c.replay.length);
  const state=c.replay.reduce((s,[,key])=>D.step(s,key),D.initial(c));
  assert.equal(state.page,'result');
  return state;
 };
 const exact=replay(pdf),tail=replay(cdf);
 assert.equal(exact.command,'binomPdf(10,0.25,0)');
 assert.equal(tail.command,'binomCdf(10,0.25,1,10)');
 assert.ok(Math.abs(exact.value+tail.value-1)<1e-14);
 assert.ok(Math.abs(tail.value-(1-.75**10))<1e-14);
 assert.ok(Math.abs(env.BinomialTest.mass(12,.15,2,2)-.292358490445973)<1e-14);
 assert.ok(Math.abs(env.BinomialTest.mass(12,.15,3,12)-.264181913776549)<1e-14);
 assert.deepEqual(Object.values(catalogue.find(c=>c.id==='S09').codes),['4.8','4.8','4.8','4.8']);
}

{
 runInNewContext(read('calculator-skills/normal/math.js'),env,{filename:'normal/math.js'});
 runInNewContext(read('calculator-skills/inverse-normal/inverse.js'),env,{filename:'inverse-normal/inverse.js'});
 const {forward,inverse}=lessons.S10.calculators,D=env.ExplainerDistributionReplay;
 const replay=c=>{
  assert.equal(c.steps.flatMap(step=>step.slice(0,-1)).length,c.replay.length);
  const state=c.replay.reduce((s,[,key])=>D.step(s,key),D.initial(c));
  assert.equal(state.page,'result');
  return state;
 };
 const area=replay(forward),bound=replay(inverse);
 assert.equal(area.command,'normCdf(85,120,100,15)');
 assert.equal(bound.command,'invNorm(0.95,100,15)');
 assert.ok(Math.abs(area.value-.750133526342675)<1e-14);
 assert.ok(Math.abs(bound.value-124.67280440427207)<1e-11);
 assert.equal(env.NspireInverseNormal.exerciseFrom(new URL(inverse.path,'https://localhost/explainers/').searchParams).linked,true);
 assert.deepEqual(Object.values(catalogue.find(c=>c.id==='S10').codes),['4.9','4.9','4.9','4.9']);
 const standard=lessons.S11.calculators.standard,z80=replay(standard);
 assert.equal(z80.command,'invNorm(0.8,0,1)');
 assert.ok(Math.abs(10/z80.value-11.881829498938899)<1e-10);
 assert.equal(env.NspireInverseNormal.exerciseFrom(new URL(standard.path,'https://localhost/explainers/').searchParams).linked,true);
 const lo=env.NspireInverseNormal.quantile(.2),hi=env.NspireInverseNormal.quantile(.9);
 const spread=42/(hi-lo),centre=162-hi*spread;
 assert.ok(Math.abs(spread-19.781715373076118)<1e-10);
 assert.ok(Math.abs(centre-136.64871169447662)<1e-10);
 assert.ok(Math.abs((120-centre)/spread-lo)<1e-12);
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='S11').codes),[['aa-sl','4.12'],['aa-hl','4.12']]);

}

{
 runInNewContext(read('calculator-skills/chi-square-independence/model.js'),env,{filename:'chi-square-independence/model.js'});
 const m=env.CT47,c=lessons.S13.calculator;
 let state=m.press(m.prefill(c.counts),'enter');
 assert.equal(state.page,'calc');
 assert.equal(c.replay.length,c.steps.flatMap(step=>step.slice(0,-1)).length);
 for(const [,key] of c.replay)state=m.press(state,key);
 assert.equal(state.page,'expected');
 assert.equal(state.result.df,2);
 assert.ok(Math.abs(state.result.stat-4.214285714285714)<1e-12);
 assert.ok(Math.abs(state.result.p-.12158485594365534)<1e-12);
 assert.equal(state.result.expected.map(row=>row.join(',')).join(';'),'20,17.5,12.5;20,17.5,12.5');
 assert.equal(state.result.small,false);
 const worked=m.calculate([[27,12,11],[13,22,15]]);
 assert.ok(Math.abs(worked.p-.014577434283051244)<1e-12);
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='S13').codes),[['ai-sl','4.11'],['ai-hl','4.11']]);
}

{
 runInNewContext(read('calculator-skills/chi-square-goodness-of-fit/model.js'),env,{filename:'chi-square-goodness-of-fit/model.js'});
 const m=env.CT48,c=lessons.S14.calculator;
 const state=c.replay.reduce((s,[,key])=>m.press(s,key),m.start({obs:c.obs}));
 assert.equal(state.page,'result');
 assert.equal(state.result.exp.join(','),'20,20,20,20');
 assert.ok(Math.abs(state.result.stat-10)<1e-12);
 assert.equal(state.result.df,3);
 assert.ok(Math.abs(state.result.p-.01856613546304325)<1e-12);
 const die=m.calculate([8,12,9,11,10,10],[10,10,10,10,10,10],5);
 assert.ok(Math.abs(die.stat-1)<1e-12);
 assert.ok(Math.abs(die.p-.9625657732472964)<1e-12);
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='S14').codes),[['ai-sl','4.11'],['ai-hl','4.11']]);
}

{
 runInNewContext(read('calculator-skills/t-tests/model.js'),env,{filename:'t-tests/model.js'});
 const m=env.CT46,c=lessons.S15.calculator;
 const state=c.replay.reduce((s,[,key])=>m.press(s,key),m.start());
 assert.equal(state.page,'result');
 assert.equal(state.result.task.pooled,'yes');
 assert.equal(state.result.task.alt,'ne');
 assert.ok(Math.abs(state.result.t-2.6843774609657967)<1e-12);
 assert.equal(state.result.df,8);
 assert.ok(Math.abs(state.result.p-.0277372098806)<1e-10);
 const oneTail=m.calculate({...state.result.task,alt:'gt'});
 assert.ok(Math.abs(oneTail.p*2-state.result.p)<1e-12);
 assert.equal(m.request(new URL(c.path,'https://localhost/explainers/').searchParams).error,'');
 assert.equal(new URL(c.path,'https://localhost/explainers/').searchParams.get('pooled'),'yes');
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='S15').codes),[['ai-sl','4.11'],['ai-hl','4.11']]);
}

{
 const branches=[[.5,.02],[.3,.05],[.2,.1]].map(([share,rate])=>share*rate);
 const total=branches.reduce((a,b)=>a+b,0);
 assert.ok(Math.abs(total-.045)<1e-14);
 assert.ok(Math.abs(branches[1]/total-1/3)<1e-14);
 assert.equal(100*.98+9900*.04,494);
 assert.equal(lessons.S16.calculator,undefined);
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='S16').codes),[['aa-hl','4.13']]);
}

{
 runInNewContext(read('calculator-skills/integral/math.js'),env,{filename:'integral/math.js'});
 runInNewContext(read('explainers/density-integral-replay.js'),env,{filename:'density-integral-replay.js'});
 const m=env.CT54Math,M=env.ExplainerDensityIntegral,c=lessons.S17.calculator;
 const state=c.replay.reduce((s,[,key])=>M.step(s,key),M.initial(c));
 assert.equal(state.state,'result');
 assert.ok(Math.abs(state.result.total-.499849)<1e-12);
 const integral=expr=>m.integrate(m.parse(expr),0,3).total;
 assert.ok(Math.abs(integral('(2/9)*x*(3-x)')-1)<1e-12);
 const mean=integral('(2/9)*x^2*(3-x)');
 assert.ok(Math.abs(mean-1.5)<1e-12);
 assert.ok(Math.abs(integral('(2/9)*x^3*(3-x)')-mean**2-.45)<1e-12);
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='S17').codes),[['aa-hl','4.14']]);
}

{
 runInNewContext(read('calculator-skills/linear-regression/model.js'),env,{filename:'linear-regression/model.js'});
 const measurement=lessons.S18,validation=lessons.S24,m=env.CT31;
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='S18').codes),[['ai-hl','4.12']]);
 assert.equal(measurement.calculator,undefined);
 assert.deepEqual(Object.keys(measurement.audio.clips),['S18-01','S18-09','S18-10','S18-11','S18-12','S18-14','S18-15']);
 assert.equal(measurement.audio.status,'ready');assert.equal(validation.audio.status,'ready');
 assert.equal(measurement.beats.find(b=>b.challenge).check.correct,'Consistent here, but misses some study time');
 const error=ys=>ys.reduce((total,predicted,i)=>total+(validation.calculator.y[i]-predicted)**2,0);
 assert.equal(error([1.5,5,8.5]),1.5);
 assert.deepEqual(Object.entries(catalogue.find(row=>row.id==='S24').codes),[['ai-hl','4.13']]);
 assert.equal(validation.beats.find(b=>b.challenge).check.correct,'The line');
 const L=x=>3.5*x-2,Q=x=>1.5*x*x-2.5*x+3;
 assert.deepEqual([L(2.5),Q(2.5)],[6.75,6.125]);
 assert.deepEqual([Math.abs(L(2.5)-7),Math.abs(Q(2.5)-7)],[0.25,0.875]);
 assert.equal(error([1,2,3].map(x=>Q(x))),0);
 const checked=validation.calculator.replay.reduce((s,[,key])=>m.press(s,key),m.init(validation.calculator));
 assert.equal(checked.page,'result');
 assert.equal(checked.run.m,3.5);assert.equal(checked.run.b,-2);
 assert.ok(Math.abs(checked.run.r2-49/52)<1e-12);
}

{
 const c=lessons.S19.calculator,D=env.ExplainerDistributionReplay;
 const state=c.replay.reduce((s,[,key])=>D.step(s,key),D.initial(c));
 assert.equal(state.page,'result');
 assert.equal(state.command,'normCdf(84,116,80,4)');
 assert.ok(Math.abs(state.value-.158655253931457)<1e-14);
 assert.equal(12**2+10**2,244);
 assert.equal(12/Math.sqrt(9),4);
 const target=new URL(c.path,'https://localhost/explainers/');
 assert.equal(target.pathname,'/calculator-skills/sampling-means/index.html');
 assert.deepEqual([...target.searchParams],[['mode','try'],['course','ai-hl']]);
 const exercise={};exercise.window=exercise;
 runInNewContext(read('calculator-skills/sampling-means/normal-math.js'),exercise);
 runInNewContext(read('calculator-skills/sampling-means/config.js'),exercise);
 const ct43=exercise.StatsLesson,a=ct43.assigned;
 assert.equal(ct43.validate(a),'');
 assert.equal(a.sd/Math.sqrt(a.n),2);
 assert.notEqual(a.mean,80,'Use an independent Try, not the already solved S19 problem.');
 const model=exercise.NspireNormal,expectedP=model.normalMass({...a,sd:2});
 const correct={lower:a.lower,upper:a.upper,mean:a.mean,sd:2,p:expectedP};
 const answers={se:'2',p:String(expectedP),basis:'exact'};
 const match=(actual,want)=>Math.abs(Number(actual)-want)<1e-8;
 assert.equal(ct43.grade(a,correct,answers,match),'');
 assert.notEqual(ct43.grade(a,{...correct,sd:a.sd},answers,match),'');
 assert.notEqual(ct43.grade(a,correct,{...answers,basis:'clt'},match),'');
 assert.equal(catalogue.find(c=>c.id==='S19').codes['ai-hl'].join(','),'4.14,4.15');
}

{
 for(const name of ['syllabus-index','selection','sidebar','practice-bridge']){
   runInNewContext(read('explainers/'+name+'.js'),env,{filename:name+'.js'});
 }
 for(const course of ['aa-sl','aa-hl','ai-sl','ai-hl']){
   const groups=env.ExplainerSidebar.coverage(env.QB_EXPLAINERS,course),prior=groups.find(g=>g.id==='prior');
   if(!priorCodes.size){assert.equal(prior,undefined);continue;}
   assert.equal(prior.title,'Prior Knowledge');
   assert.equal(groups[0].id,'1','Do not change the default DP explainer');
   assert.equal(prior.subtopics.map(sub=>sub.code).join(','),'P1,P2,P3,P4,P5');
   assert.equal(prior.subtopics.flatMap(sub=>sub.rows).length,priorCodes.size);
   assert.equal(env.ExplainerSelection.decode(groups,'prior').size,5);
   const p3=env.ExplainerSelection.decode(groups,'P3');
   assert.equal(env.ExplainerSelection.results(groups,p3,'').map(row=>row.id).join(','),'P11,P12');
   for(const sub of prior.subtopics)for(const row of sub.rows){
     assert.equal(env.ExplainerSelection.results(groups,new Set(),row.priorCode)[0]?.id,row.id);
     assert.equal(env.ExplainerPracticeBridge.choices(row,course,null).length,0);
   }
 }
}

{
 runInNewContext(read('calculator-skills/poisson/math.js'),env,{filename:'poisson/math.js'});
 runInNewContext(read('explainers/poisson-command-replay.js'),env,{filename:'poisson-command-replay.js'});
 const m=env.CT42Math,r=env.ExplainerPoissonCommand,l=lessons.S21;
 const expected={cdf:['1−poissCdf(4,0,2)',1-13*Math.exp(-4)],pdf:['poissPdf(3.2,4)',Math.exp(-3.2)*3.2**4/24]};
 for(const [key,cfg] of Object.entries(l.calculators)){
   const state=cfg.replay.reduce((old,[,key])=>r.press(old,key),r.start());
   assert.equal(state.result.expression,expected[key][0]);
   assert.ok(Math.abs(state.result.value-expected[key][1])<1e-14);
   const p=new URL(cfg.path,'https://localhost/explainers/').searchParams;
   assert.ok(Math.abs(m.event(Number(p.get('lambda')),p.get('event'),Number(p.get('a')))-state.result.value)<1e-14);
 }
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='S21').codes),[['ai-hl','4.17']]);
}

{
 const D=env.ExplainerDistributionReplay,S=lessons.S22,m=env.BinomialTest;
 const exact={alpha:['binomCdf(10,0.2,5,10)',0.0327934976],beta:['binomCdf(10,0.5,0,4)',386/1024]};
 for(const [key,cfg] of Object.entries(S.calculators)){
  const state=cfg.replay.reduce((old,[,key])=>D.step(old,key),D.initial(cfg));
  assert.equal(state.page,'result');
  assert.equal(state.command,exact[key][0]);
  assert.ok(Math.abs(state.value-exact[key][1])<1e-14);
  const target=new URL(cfg.path,'https://localhost/explainers/');
  assert.equal(target.pathname,'/calculator-skills/binomial-critical-region/index.html');
  assert.deepEqual([...target.searchParams],[['mode','try'],['course','ai-hl']]);
 }
 runInNewContext(read('calculator-skills/binomial-critical-region/replay.js'),env);
 runInNewContext(read('calculator-skills/binomial-critical-region/config.js'),env);
 const companion=env.StatsLesson;
 for (const [d,c] of [[companion.demo,7],[companion.assigned,6]]){
   const q=companion.solution(d);
   assert.equal(q.c,c);
   assert.ok(q.preceding>d.alpha && q.actual<=d.alpha);
   assert.ok(Math.abs(q.beta+q.power-1)<1e-14);
 }
 assert.equal(m.exactDecision(4,.5,4,4,.0625),'retain');
 assert.equal(m.exactDecision(4,.5,4,4,.0625,true),'reject');
 assert.equal(companion.cutoff({n:4,p0:.5,alpha:.0625}),4);
 assert.ok(m.mass(10,.2,4,10)>.05 && exact.alpha[1]<.05);
 assert.ok(Math.abs((1-exact.beta[1])-638/1024)<1e-14);
 assert.equal(S.beats.filter(b=>!b.spoken).map(b=>b.id).join(','),'S22-05');
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='S22').codes),[['ai-hl','4.18']]);
}

{
 const test={window:null,URL,URLSearchParams};test.window=test;
 runInNewContext(read('calculator-skills/markov-chains/model.js'),test);
 runInNewContext(read('explainers/markov-art.js'),test);
 const M=test.ExplainerMarkovModel,S=lessons.S23,T=M.worked.transition;
 assert.equal(M.KIND,24);
 const result={week2:[2,0.7,0.3],week10:[10,0.600390625,0.399609375]};
 for(const [key,cfg] of Object.entries(S.calculators)){
  const [n,x,y]=result[key],setup=cfg.prefilled?{...M.start(),vars:{t:T,s:[[1],[0]]}}:M.start();
  const state=cfg.replay.reduce((old,[,key])=>M.press(old,key),setup);
  const last=state.history.at(-1),q=M.request(new URL(cfg.path,'https://localhost/explainers/').searchParams);
  assert.equal(state.error,'');
  assert.equal(last.kind,'prediction');assert.equal(last.k,n);
  assert.ok(Math.abs(last.result[0][0]-x)<1e-14 && Math.abs(last.result[1][0]-y)<1e-14);
  assert.equal(q.error,'');assert.equal(M.matches(last,q.target),true);
 }
 assert.equal(JSON.stringify(M.stationary(T)),'[[3,5],[2,5]]');
 for(const p of [0,0.2,0.6,1]) for(const n of [0,1,2,10,20])
  assert.ok(Math.abs(M.predict(T,[p,1-p],n)[0]-(0.6+(p-0.6)*0.5**n))<1e-14);
 assert.equal(S.beats.filter(b=>!b.spoken).map(b=>b.id).join(','),'S23-05');
 assert.equal(catalogue.find(c=>c.id==='S23').codes['ai-hl'][0],'4.19');
}

{
 const t={window:null};t.window=t;
 runInNewContext(read('calculator-skills/derivative/math.js'),t);
 runInNewContext(read('explainers/derivative-replay.js'),t);
 const D=t.ExplainerDerivativeReplay,C=lessons.C01,cfg=C.calculator;
 const state=cfg.replay.reduce((old,[,key])=>D.step(old,key),D.initial(cfg));
 assert.equal(state.state,'result');assert.equal(state.cursor,3);
 assert.equal(state.mark.slope,6);
 assert.equal(D.label(state),'TI-Nspire graph: dy/dx = 6 at x = 3.');
 for(const h of [1,.1,.01,-.1,-.01])assert.ok(Math.abs(((2+h)**2-4)/h-(4+h))<1e-12);
 assert.equal(C.beats.filter(b=>!b.spoken).map(b=>b.id).join(','),'C01-05');
 for(const code of Object.values(catalogue.find(c=>c.id==='C01').codes))assert.equal(code.join(','),'5.1,5.2');
}

{
 const S=lessons.C02, C=env.CT01Math, cfg=S.calculator;
 const state=cfg.replay.reduce((old,[,key])=>C.pressed(old,key),C.pristine('calc'));
 assert.equal(state.rows.at(-1).value,17.25);
 const link=C.linked(new URL(cfg.path,'https://localhost/explainers/').searchParams);
 assert.equal(link.value,17.25);assert.equal(link.sf,4);
 const g=x=>(2*x**4-6*x**2+3)/x;
 assert.ok(Math.abs((g(2+.0001)-g(2-.0001))/.0002-17.25)<1e-7);
 assert.equal(S.beats.filter(b=>!b.spoken).map(b=>b.id).join(','),'C02-05');
 for(const code of Object.values(catalogue.find(c=>c.id==='C02').codes))assert.equal(code,'5.3');
}

{
 const t={window:null};t.window=t;
 runInNewContext(read('calculator-skills/zeros/math.js'),t);
 runInNewContext(read('explainers/derivative-sign-replay.js'),t);
 const D=t.ExplainerDerivativeSignReplay,C=lessons.C03,cfg=C.calculator;
 const state=cfg.replay.reduce((old,[,key])=>D.step(old,key),D.initial(cfg));
 assert.equal(JSON.stringify(state.zeros),'[-1,1]');
 assert.equal(JSON.stringify(state.samples),'[[0,3],[2,-9]]');
 assert.equal(D.label(state),'Graph Trace: (2, -9)');
 assert.equal(C.beats.filter(b=>!b.spoken).map(b=>b.id).join(','),'C03-05');
 for(const code of Object.values(catalogue.find(c=>c.id==='C03').codes))assert.equal(code,'5.2');
}

{
 const t={window:null};t.window=t;
 runInNewContext(read('calculator-skills/derivative/math.js'),t);
 runInNewContext(read('explainers/derivative-replay.js'),t);
 const D=t.ExplainerDerivativeReplay,C=lessons.C04,cfg=C.calculator;
 const state=cfg.replay.reduce((old,[,key])=>D.step(old,key),D.initial(cfg));
 assert.equal(state.state,'result');assert.equal(state.cursor,2);
 assert.equal(state.mark.slope,8);
 assert.equal(D.label(state),'TI-Nspire graph: dy/dx = 8 at x = 2.');
 assert.equal(state.q.f(2),1);
 assert.equal(8*(-1/8),-1);assert.equal(-2/8+5/4,1);
 assert.equal(2*3+(-2),4);
 assert.equal(C.beats.filter(b=>!b.spoken).map(b=>b.id).join(','),'C04-05');
 for(const code of Object.values(catalogue.find(c=>c.id==='C04').codes))assert.equal(code,'5.4');
}

{
 const t={window:null};t.window=t;
 runInNewContext(read('calculator-skills/integral/math.js'),t);
 runInNewContext(read('explainers/density-integral-replay.js'),t);
 const D=t.ExplainerDensityIntegral,C=lessons.C05,cfg=C.calculator;
 const state=cfg.replay.reduce((old,[,key])=>D.step(old,key),D.initial(cfg));
 assert.equal(state.state,'result');assert.equal(state.low,0);assert.equal(state.high,4);
 assert.ok(Math.abs(state.result.total-32/3)<1e-12);
 const tripleVolume=t=>24+6*t*t-t**3;
 assert.deepEqual([0,1,2,3,4].map(tripleVolume),[24,29,40,51,56]);
 assert.equal((tripleVolume(4)-tripleVolume(0))/3,32/3);
 assert.equal((tripleVolume(4)-tripleVolume(3))/3,5/3);
 for(const course of ['aa-sl','aa-hl','ai-sl','ai-hl']){
  const u=new URL(cfg.pathByCourse[course],'https://localhost/explainers/');
  assert.equal(u.searchParams.get('expr'),'4x-x^2');
  assert.equal(u.searchParams.get('mode'),'try');
  assert.equal(u.searchParams.get('course'),course);
  assert.deepEqual([u.searchParams.get('lower'),u.searchParams.get('upper')],['0','4']);
 }
 assert.equal(C.beats.filter(b=>!b.spoken).map(b=>b.id).join(','),'C05-05');
 for(const code of Object.values(catalogue.find(c=>c.id==='C05').codes))assert.equal(code,'5.5');
}

{
 const t={window:null};t.window=t;
 runInNewContext(read('calculator-skills/maximum/math.js'),t);
 runInNewContext(read('explainers/stationary-replay.js'),t);
 const D=t.ExplainerStationaryReplay,M=t.CT12MaxMath,C=lessons.C06,cfg=C.calculator;
 const state=cfg.replay.reduce((old,[,key])=>D.step(old,key),D.initial(cfg));
 assert.equal(state.state,'result');assert.equal(state.mark.x,0);assert.equal(state.mark.y,0);
 assert.equal(state.q.f(-1),-4);assert.equal(state.q.f(2),-4);assert.equal(state.q.f(3),0);
 assert.equal(JSON.stringify(M.compare(state.q,[-1,3]).winners.map(q=>q.x)),'[0,3]');
 assert.equal(JSON.stringify(M.turningPoints(state.q).map(q=>q.type)),'["max","min"]');
 assert.equal(M.turningPoints(M.parse('x^3')).length,0);
 assert.equal(C.beats.filter(b=>!b.spoken).map(b=>b.id).join(','),'C06-05');
 const peak=C.beats.find(b=>b.id==='C06-09');
 assert.equal(peak.visual,'calc-stationary-peak');
 assert.ok(peak.lines[0][1].includes(cfg.expr));
 assert.ok(!C.audio.clips['C06-03']&&C.audio.clips[peak.id]);
 assert.ok(C.audio.clips['C06-06']&&C.audio.clips['C06-07']);
 const codes=catalogue.find(c=>c.id==='C06').codes;
 assert.equal(codes['aa-sl'].join(','),'5.7,5.8');assert.equal(codes['ai-sl'],'5.6');
}

{
 const t={window:null};t.window=t;
 runInNewContext(read('calculator-skills/maximum/math.js'),t);
 runInNewContext(read('explainers/stationary-replay.js'),t);
 const D=t.ExplainerStationaryReplay,M=t.CT12MaxMath,C=lessons.C07,cfg=C.calculator;
 const state=cfg.replay.reduce((old,[,key])=>D.step(old,key),D.initial(cfg));
 assert.equal(state.state,'result');assert.equal(state.mark.x,10);assert.equal(state.mark.y,100);
 assert.equal(state.q.f(0),0);assert.equal(state.q.f(20),0);
 const x=Math.cbrt(500),h=500/(x*x);
 assert.ok(Math.abs(x-h)<1e-12 && Math.abs(4*x-2000/(x*x))<1e-12);
 assert.ok(Math.abs(2*x*x+4*x*h-6*500**(2/3))<1e-10);
 assert.equal(C.beats.filter(b=>!b.spoken).map(b=>b.id).join(','),'C07-06');
 const codes=catalogue.find(c=>c.id==='C07').codes;
 assert.equal(codes['aa-sl'],'5.8');assert.equal(codes['ai-sl'],'5.7');
}

const shell=read('assets/js/shell.js');
assert.match(shell,/id: 'explainers'[^\n]+alpha: true/);
assert.match(shell,/id: 'practice'/);
assert.doesNotMatch(shell,/id: 'practice'[^\n]+(?:alpha|beta): true/,'Practice left beta in December 2026');
console.log('Explainers: course catalogue, unique cue IDs and gated attempts, strict math, pen timings, calculator replay parity and Alpha flag passed.');
{
 const f='explainers/numerical-derivative-replay.js';
 runInNewContext(read(f),env,{filename:f});
 const M=env.ExplainerNumericalDerivative,C=lessons.C08,cfg=C.calculator;
 const state=cfg.replay.reduce((s,[,key])=>M.press(s,key),M.start());
 assert.equal(state.entry,'nderivative(2sin(x)-3cos(x)+4e^(x)+5ln(x),x=1)');
 const expected=2*Math.cos(1)+3*Math.sin(1)+4*Math.E+5;
 assert.ok(Math.abs(state.result-expected)<1e-8);
 assert.equal(state.result.toFixed(4),'19.4781');
 assert.equal(M.press({entry:'nderivative(ln(x),x=-1)'},'enter').result,null);
 assert.equal(M.press({entry:'nderivative(ln(x))'},'enter').result,null);
 assert.deepEqual(Object.keys(catalogue.find(c=>c.id==='C08').codes),['aa-sl','aa-hl','ai-hl']);
}
{
 const f='explainers/numerical-derivative-replay.js';
 runInNewContext(read(f),env,{filename:f});
 const M=env.ExplainerNumericalDerivative,C=lessons.C09,cfg=C.calculator;
 const state=cfg.replay.reduce((s,[,key])=>M.press(s,key),M.start());
 assert.equal(state.entry,'nderivative(((2*x+3)^2)/(x+1),x=0)');
 assert.ok(Math.abs(state.result-3)<1e-8);
 assert.deepEqual(Object.keys(catalogue.find(c=>c.id==='C09').codes),['aa-sl','aa-hl','ai-hl']);
 for(const x of [-4,-2,0,.5,1,7]){
  const numerical=(2*x+3)*(2*x+1)/(x+1)**2;
  assert.ok(Math.abs(numerical-(4-1/(x+1)**2))<1e-12);
 }
}
{
 const C=lessons.C10;
 assert.equal(C.calculator.replay.length,lessons.C03.calculator.replay.length);
 assert.equal(C.beats.find(b=>b.challenge).id,'C10-06');
 assert.equal(C.beats.filter(b=>b.spoken).length,8);
 assert.deepEqual(Object.keys(catalogue.find(c=>c.id==='C10').codes),['aa-sl','aa-hl','ai-hl']);
 const g2=x=>3-3*x*x;
 assert.ok(g2(-2)<0&&g2(0)>0&&g2(2)<0&&g2(-1)===0&&g2(1)===0);
 const quartic=x=>12*x*x, g=x=>1.5*x*x-.25*x**4, slope=x=>3*x-x**3, h2=x=>6*(x-1);
 assert.ok(quartic(-1)>0&&quartic(0)===0&&quartic(1)>0);
 assert.deepEqual([-1,1].map(g),[1.25,1.25]);
 assert.deepEqual([-1,1].map(slope),[-2,2]);
 assert.ok(h2(0)<0&&h2(1)===0&&h2(2)>0&&3*(1-1)**2===0);
 assert.equal(C.beats.find(b=>b.id==='C10-11').visual,'calc-curvature-main');
 assert.equal(C.beats.find(b=>b.id==='C10-12').visual,'calc-curvature-classify');
}
{
 const C=lessons.C11,t={};t.window=t;
 for(const f of ['calculator-skills/integral/math.js','explainers/density-integral-replay.js'])runInNewContext(read(f),t,{filename:f});
 const D=t.ExplainerDensityIntegral;
 for(const [name,value] of [['forward',8],['back',-2]]){
  const cfg=C.calculators[name];
  const state=cfg.replay.reduce((s,[,key])=>D.step(s,key),D.initial(cfg));
  assert.equal(state.result.total,value);
 }
 const antiderivative=t=>2*t**3-15*t*t+24*t;
 const cut=[0,1,4,5].map(antiderivative);
 assert.deepEqual(cut,[0,11,-16,-5]);
 assert.equal(cut.slice(1).reduce((a,v,i)=>a+Math.abs(v-cut[i]),0),49);
 assert.equal(C.beats.filter(b=>b.spoken).length,9);
 assert.deepEqual(Object.keys(catalogue.find(c=>c.id==='C11').codes),['aa-sl','aa-hl','ai-hl']);
}
{
 const C=lessons.C12,t={};t.window=t;
 assert.equal(C.beats.findIndex(b=>b.id==='C12-05')+1,C.beats.findIndex(b=>b.id==='C12-09'));
 assert.equal(C.beats.findIndex(b=>b.id==='C12-09')+1,C.beats.findIndex(b=>b.id==='C12-06'));
 for(const f of ['calculator-skills/integral/math.js','explainers/density-integral-replay.js'])runInNewContext(read(f),t,{filename:f});
 const D=t.ExplainerDensityIntegral,cfg=C.calculator;
 const state=cfg.replay.reduce((s,[,key])=>D.step(s,key),D.initial(cfg));
 assert.equal(state.low,0);assert.equal(state.high,.5);
 const u=x=>x*x+x+2;
 assert.deepEqual([u(0),u(.5)],[2,11/4]);
 assert.equal((u(.5)**2-u(0)**2)/2,57/32);
 assert.equal(state.result.total,57/32);
 assert.equal(C.beats.filter(b=>b.spoken).length,9);
 assert.equal(C.beats.find(b=>b.challenge).spoken,'');
 const entry=catalogue.find(c=>c.id==='C12');
 assert.deepEqual(Object.keys(entry.codes),['aa-sl','aa-hl','ai-hl']);
 assert.equal(entry.codes['aa-sl'],'5.10');assert.equal(entry.codes['ai-hl'],'5.11');
}
{
 const C=lessons.C13,t={};t.window=t;
 for(const f of ['calculator-skills/integral/math.js','explainers/density-integral-replay.js'])runInNewContext(read(f),t,{filename:f});
 const D=t.ExplainerDensityIntegral,cfg=C.calculator;
 const state=cfg.replay.reduce((s,[,key])=>D.step(s,key),D.initial(cfg));
 assert.equal(state.low,0);assert.equal(state.high,1);
 assert.ok(Math.abs(state.result.total-1/6)<1e-12);
 const F=x=>x**3/3-x;
 const signed=[[-2,-1],[-1,1],[1,2]].map(([a,b])=>F(b)-F(a));
 assert.ok(signed[0]>0 && signed[1]<0 && signed[2]>0);
 assert.ok(signed.every(v=>Math.abs(Math.abs(v)-4/3)<1e-12));
 assert.ok(Math.abs(signed.reduce((sum,v)=>sum+Math.abs(v),0)-4)<1e-12);
 assert.ok(Math.abs(signed.reduce((sum,v)=>sum+v,0)-4/3)<1e-12);
 assert.equal(C.beats.filter(b=>b.spoken).length,9);
 assert.equal(C.beats[6].at-C.beats[5].at,45);
 const entry=catalogue.find(c=>c.id==='C13');
 assert.deepEqual(Object.entries(entry.codes),[['aa-sl','5.11'],['aa-hl','5.11'],['ai-hl','5.12']]);
}
{
 const C=lessons.C14,cfg=C.calculator,M=env.CT01Math;
 const state=cfg.replay.reduce((s,[,key])=>M.pressed(s,key),M.pristine('calc'));
 assert.equal(state.rows.at(-1).value,38);
 const xs=[1,1.5,2,2.5,3],f=x=>Math.sqrt(1+x*x);
 assert.ok(Math.abs(xs.slice(1).reduce((a,x,i)=>a+(x-xs[i])*(f(x)+f(xs[i]))/2,0)-4.5098358150348865)<1e-12);
 const areas=[2,5,9,8].slice(1).map((v,i)=>[2,5,9][i]+v);
 assert.deepEqual(areas,[7,14,17]);
 assert.equal(C.beats[7].at-C.beats[6].at,40);
 assert.equal(C.beats[6].spoken,'');
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='C14').codes),[['ai-sl','5.8'],['ai-hl','5.8']]);
}
{
 const C=lessons.C15;
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='C15').codes),[['aa-hl','5.12']]);
 assert.equal(C.beats[7].at-C.beats[6].at,45);
 assert.equal(C.beats[6].spoken,'');
 assert.ok(!C.calculator&&C.beats.every(b=>!b.calculator));
 const f=x=>x*x+3*x,g=x=>x**3;
 for(const x of [-3,-1,0,1,3])for(const h of [-.5,-.25,.25,.5]){
  assert.equal((f(x+h)-f(x))/h,2*x+h+3);
  assert.equal((g(x+h)-g(x))/h,3*x*x+3*x*h+h*h);
 }
 assert.equal(Math.abs(-.25)/-.25,-1);assert.equal(Math.abs(.25)/.25,1);
}
{
 for(const id of ['C13','C14']){
  const l=lessons[id],entry=catalogue.find(c=>c.id===id);
  assert.deepEqual(Object.keys(l.calculator.pathByCourse),Object.keys(entry.codes));
  for(const [course,path] of Object.entries(l.calculator.pathByCourse)){
   const u=new URL(path,'https://lesson.invalid/explainers/');
   assert.equal(u.searchParams.get('mode'),'try');
   assert.equal(u.searchParams.get('course'),course);
   if(id==='C14'){
    assert.equal(u.pathname,'/calculator-skills/trapezoidal/index.html');
    assert.equal(u.searchParams.size,2);
   }else{
    const ai=course==='ai-hl';
    assert.equal(u.pathname,'/calculator-skills/'+(ai?'integral':'area-between')+'/index.html');
    assert.equal(u.searchParams.get(ai?'expr':'f'),'x^2-1');
    assert.equal(u.searchParams.get('g'),ai?null:'0');
    assert.equal(u.searchParams.get('lower'),'-2');
    assert.equal(u.searchParams.get('upper'),'2');
   }
  }
 }
}
{
 const C=lessons.C16,cfg=C.calculator,M=env.CT01Math;
 assert.equal(C.beats.findIndex(b=>b.id==='C16-04')+1,C.beats.findIndex(b=>b.id==='C16-08'));
 assert.equal(C.beats.findIndex(b=>b.id==='C16-08')+1,C.beats.findIndex(b=>b.id==='C16-05'));
 const state=cfg.replay.reduce((s,[,key])=>M.pressed(s,key),M.pristine('calc',cfg.initialEntry));
 assert.ok(!state.error,state.error);
 const value=x=>(Math.expm1(2*x)-2*x)/(x*x);
 assert.ok(Math.abs(state.rows.at(-1).value-value(.01))<1e-10);
 assert.equal(value(-.01).toFixed(5),'1.98673');
 assert.equal(value(.01).toFixed(5),'2.01340');
 const pause=C.beats.find(b=>b.id==='C16-06'),reveal=C.beats.find(b=>b.id==='C16-07');
 assert.equal(reveal.at-pause.at,40);
 assert.equal(pause.spoken,'');
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='C16').codes),[['aa-hl','5.13']]);
}
{
 const C=lessons.C17,cfg=C.calculator,M=env.CT01Math;
 const state=cfg.replay.reduce((s,[,key])=>M.pressed(s,key),M.pristine('calc',cfg.initialEntry));
 assert.ok(!state.error,state.error);
 assert.ok(Math.abs(state.rows.at(-1).value-12/(4*Math.PI*5**2))<1e-12);
 assert.equal(state.rows.at(-1).value.toPrecision(3),'0.0382');
 assert.equal(C.beats[5].at-C.beats[4].at,45);
 assert.equal(C.beats[4].spoken,'');
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='C17').codes),[['aa-hl','5.14']]);
}
{
 const targets={N05:['scalar-logarithms'],N06:['scalar-logarithms'],N22:['scalar-logarithms'],N11:['recurring-loan-payments','loan'],F07:['polynomial-roots']};
 for(const [id,[route,slot]] of Object.entries(targets)){
  const l=lessons[id],pathByCourse=(slot?l.calculators[slot]:l.calculator).pathByCourse;
  assert.deepEqual(Object.keys(pathByCourse).sort(),Object.keys(catalogue.find(c=>c.id===id).codes).sort());
  for(const [course,path] of Object.entries(pathByCourse)){
   const u=new URL(path,'https://lesson.invalid/explainers/');
   assert.equal(u.pathname,'/calculator-skills/'+route+'/index.html');
   assert.equal(u.searchParams.get('mode'),'try');
   assert.equal(u.searchParams.get('course'),course);
   assert.equal(u.searchParams.size,2);
  }
  assert.equal(l.audio.status,'ready');
 }
 for(const cc of ['ai-sl','ai-hl']){
  const u=new URL(lessons.N12.calculators.tickets.pathByCourse[cc],'https://lesson.invalid/explainers/');
  assert.equal(u.pathname,'/calculator-skills/linear-system/index.html');
  assert.equal(u.searchParams.get('mode'),'try');
  assert.equal(u.searchParams.get('course'),cc);
  assert.equal(u.searchParams.get('eq1'),'x+y=30');
  assert.equal(u.searchParams.get('eq2'),'8x+5y=198');
 }
 assert.ok(!lessons.N11.calculators.balance.pathByCourse&&!lessons.N11.calculators.annuity.pathByCourse);
}
{
 const C=lessons.C18,cfg=C.calculator,M=env.CT01Math;
 const state=cfg.replay.reduce((s,[,key])=>M.pressed(s,key),M.pristine('calc',cfg.initialEntry));
 const rate=r=>18/(4*Math.PI*r**2);
 assert.ok(!state.error,state.error);
 assert.ok(Math.abs(state.rows.at(-1).value-rate(3))<1e-12);
 assert.equal(state.rows.at(-1).value.toPrecision(3),'0.159');
 assert.equal(rate(6),rate(3)/4);
 assert.equal(C.beats[5].at-C.beats[4].at,40);
 assert.equal(C.beats[4].spoken,'');
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='C18').codes),[['ai-hl','5.9']]);
}
{
 const C=lessons.C19,d=(f,x)=>(f(x+1e-5)-f(x-1e-5))/2e-5;
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='C19').codes),[['aa-hl','5.15']]);
 assert.equal(C.beats[7].at-C.beats[6].at,40);
 assert.equal(C.beats[6].spoken,'');
 for(const x of [-7,-2,-1,0,1.5,6]){
  assert.ok(Math.abs(d(x=>.5*Math.atan((x+1)/2),x)-1/(x*x+2*x+5))<1e-9);
  assert.ok(Math.abs(d(x=>3*Math.atan(2*x),x)-6/(1+4*x*x))<1e-8);
 }
 for(const x of [-.3,0,.2,.3]){
  assert.ok(Math.abs(d(x=>Math.tan(5*x-1)/5,x)-1/Math.cos(5*x-1)**2)<1e-6);
 }
}
{
 const C=lessons.C20,d=(f,x)=>(f(x+1e-5)-f(x-1e-5))/2e-5;
 assert.deepEqual(Object.keys(catalogue.find(c=>c.id==='C20').codes),['aa-hl']);
 assert.deepEqual(Array.from(catalogue.find(c=>c.id==='C20').codes['aa-hl']),['5.15','5.16']);
 assert.equal(C.beats[7].at-C.beats[6].at,45);
 assert.equal(C.beats[6].spoken,'');
 for(const x of [-5,-2,0,.4,1.3,2]){
  assert.ok(Math.abs((2*x+7)/((x+1)*(x+3))-(2.5/(x+1)-.5/(x+3)))<1e-10);
  assert.ok(Math.abs(d(x=>2.5*Math.log(Math.abs(x+1))-.5*Math.log(Math.abs(x+3)),x)-(2*x+7)/((x+1)*(x+3)))<1e-8);
  assert.ok(Math.abs(d(x=>.5*x*Math.exp(2*x)-.25*Math.exp(2*x),x)-x*Math.exp(2*x))<1e-6);
  assert.ok(Math.abs(d(x=>-x*Math.cos(x)+Math.sin(x),x)-x*Math.sin(x))<1e-8);
 }
}
{
 const C=lessons.C21,M=env.ExplainerDensityIntegral,cfg=C.calculator;
 const state=cfg.replay.reduce((s,[,k])=>M.step(s,k),M.initial(cfg));
 assert.ok(Math.abs(state.result.total-32/5)<1e-10);
 assert.equal((state.result.total*Math.PI).toPrecision(3),'20.1');
 assert.equal(C.beats[5].at-C.beats[4].at,45);
 assert.equal(C.beats[4].spoken,'');
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='C21').codes),[['aa-hl','5.17'],['ai-hl','5.12']]);
 for(const [course,path] of Object.entries(cfg.pathByCourse)){
  const u=new URL(path,'https://lesson.invalid/explainers/');
  assert.equal(u.pathname,'/calculator-skills/volume-revolution/index.html');
  assert.equal(u.searchParams.get('mode'),'try');
  assert.equal(u.searchParams.get('course'),course);
 }
}
{
 const C=lessons.C22,cfg=C.calculator,M=env.CT01Math;
 const state=cfg.replay.reduce((s,[,key])=>M.pressed(s,key),M.pristine('calc',cfg.initialEntry));
 const g=t=>480*Math.exp(.035*t),f=x=>1/(1-x*x);
 const d=(fn,x)=>(fn(x+1e-5)-fn(x-1e-5))/2e-5;
 assert.ok(!state.error,state.error);
 assert.ok(Math.abs(state.rows.at(-1).value-g(12))<1e-9);
 assert.equal(Math.round(state.rows.at(-1).value),731);
 assert.equal(f(0),1);
 for(const x of [-.5,0,.4,.7]){
  assert.ok(Math.abs(d(f,x)-2*x*f(x)**2)<1e-6);
  assert.ok(Math.abs(d(g,x)-.035*g(x))<1e-6);
 }
 assert.equal(C.beats[6].at-C.beats[5].at,40);
 assert.equal(C.beats[5].spoken,'');
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='C22').codes),[['aa-hl','5.18'],['ai-hl','5.14']]);
}
{
 const C=lessons.C23,cfg=C.calculator,M=env.CT01Math;
 const state=cfg.replay.reduce((s,[,key])=>M.pressed(s,key),M.pristine('calc',cfg.initialEntry));
 assert.ok(!state.error,state.error);
 const step=([x,y])=>[x+.2,y+.2*(x+y)];
 assert.deepEqual(step(step([0,1])),[.4,1.48]);
 assert.ok(Math.abs(state.rows.at(-1).value-2*1.1**3)<1e-12);
 assert.ok(state.rows.at(-1).value<2*Math.exp(.3));
 assert.equal(C.beats[5].at-C.beats[4].at,40);
 assert.equal(C.beats[4].spoken,'');
 const entry=catalogue.find(c=>c.id==='C23');
 assert.deepEqual(Object.keys(entry.codes),['aa-hl','ai-hl']);
 assert.equal(entry.codes['aa-hl'],'5.18');
 assert.deepEqual(Array.from(entry.codes['ai-hl']),['5.15','5.16']);
}
{
 const C=lessons.C24,T=env.ExplainerTraceReplay,cfg=C.calculator;
 const state=cfg.replay.reduce((s,[,k])=>T.step(s,k),T.initial(cfg));
 assert.equal(state.raw,'4-3*exp(-3*x)');
 assert.equal(T.label(state),'Graph Trace f₁: (0, 1)');
 assert.deepEqual(Object.keys(catalogue.find(r=>r.id==='C24').codes),['aa-hl']);
 for(const x of [.25,1,2,3]){
  const y=x*(2*Math.log(x)+5), dy=2*Math.log(x)+7;
  assert.ok(Math.abs(dy-y/x-2)<1e-12);
  const a=4-3*Math.exp(-3*x),d=9*Math.exp(-3*x);
  assert.ok(Math.abs(state.q.f(x)-a)<1e-12);
  assert.ok(Math.abs(d+3*a-12)<1e-12);
 }
 assert.equal(C.beats[6].at-C.beats[5].at,45);
 assert.equal(C.beats.filter(b=>b.spoken).length,8);
 assert.equal(cfg.steps.flatMap(step=>step.slice(0,-1)).length,cfg.replay.length);
}
{
 const C=lessons.C25,row=catalogue.find(r=>r.id==='C25');
 assert.equal(row.codes['aa-hl'],'5.19');
 assert.equal(Object.keys(row.codes).length,1);
 assert.equal(C.beats[7].at-C.beats[6].at,45);
 assert.equal(C.beats.filter(b=>b.spoken).length,8);
 for(const x of [-.08,-.01,0,.01,.08]){
  assert.ok(Math.abs(Math.exp(x)*Math.cos(x)-(1+x-x**3/3))<=Math.abs(x)**4/4+1e-14);
  assert.ok(Math.abs(Math.sin(2*x)-(2*x-4*x**3/3+4*x**5/15))<=(2*Math.abs(x))**7/5040+1e-14);
 }
 const x=1.65;
 assert.ok(Math.abs(Math.sin(2*x)-(2*x-4*x**3/3+4*x**5/15))>.45);
}
{
 const C=lessons.C26,row=catalogue.find(r=>r.id==='C26'),cfg=C.calculator,M=env.CT01Math;
 const state=cfg.replay.reduce((s,[,k])=>M.pressed(s,k),M.pristine('calc',cfg.initialEntry));
 assert.ok(!state.error,state.error);
 assert.ok(Math.abs(state.rows.at(-1).value-Math.sqrt(52))<1e-12);
 assert.equal(C.beats[6].at-C.beats[5].at,40);
 assert.equal(C.beats.filter(b=>b.spoken).length,8);
 assert.deepEqual(Array.from(row.codes['ai-hl']),['5.13','3.12']);
 assert.equal(Object.keys(row.codes).length,1);
 const t=Math.PI/4,d=[-4*Math.sin(t),2*Math.cos(t)];
 assert.ok(Math.abs(Math.hypot(...d)-Math.sqrt(10))<1e-12);
 const position=t=>[t*t,2*t-t*t];
 const fd=(i,t)=>(position(t+1e-5)[i]-position(t-1e-5)[i])/2e-5;
 assert.ok(Math.abs(fd(0,3)-6)<1e-8);
 assert.ok(Math.abs(fd(1,3)+4)<1e-8);
}
{
 const C=lessons.C27,row=catalogue.find(r=>r.id==='C27');
 assert.equal(Object.keys(row.codes).length,1);
 assert.equal(row.codes['ai-hl'],'5.17');
 assert.equal(C.beats[6].at-C.beats[5].at,45);
 assert.equal(C.beats.filter(b=>b.spoken).length,8);
 const f=t=>[Math.exp(t)*Math.cos(2*t),Math.exp(t)*Math.sin(2*t)];
 const g=t=>[2*Math.exp(-2*t),Math.exp(t)];
 for(const t of [-1,0,.4,1]){
  const [x,y]=f(t),[u,v]=g(t);
  const deriv=(fn,i)=>(fn(t+1e-5)[i]-fn(t-1e-5)[i])/2e-5;
  assert.ok(Math.abs(deriv(f,0)-(x-2*y))<1e-7);
  assert.ok(Math.abs(deriv(f,1)-(2*x+y))<1e-7);
  assert.ok(Math.abs(deriv(g,0)+2*u)<1e-7);
  assert.ok(Math.abs(deriv(g,1)-v)<1e-7);
 }
 const step=([x,y])=>[x-.2*x,y+.1*y];
 assert.ok(Math.abs(step(step([2,1]))[0]-1.28)<1e-12);
 assert.ok(Math.abs(step(step([2,1]))[1]-1.21)<1e-12);
}
{
 const C=lessons.C28,row=catalogue.find(r=>r.id==='C28');
 assert.equal(Object.keys(row.codes).length,1);
 assert.equal(row.codes['ai-hl'],'5.18');
 assert.equal(C.beats[6].at-C.beats[5].at,40);
 assert.equal(C.beats.filter(b=>b.spoken).length,8);
 const f=t=>[3*Math.exp(-t)-Math.exp(-3*t),-3*Math.exp(-t)+3*Math.exp(-3*t)];
 assert.deepEqual(f(0),[2,0]);
 for(const t of [0,.5,1,2]){
  const [x,v]=f(t),a=3*Math.exp(-t)-9*Math.exp(-3*t);
  assert.ok(Math.abs(a+4*v+3*x)<1e-12);
 }
 const step=([x,v],h)=>[x+h*v,v-4*h*x];
 assert.deepEqual(step([1,0],.1),[1,-.4]);
 const energy=([x,v])=>x*x+v*v/4;
 const assess=(h,n)=>energy(Array.from({length:n}).reduce(p=>step(p,h),[1,0]));
 assert.ok(Math.abs(assess(.1,10)-(1.04)**10)<1e-12);
 assert.ok(1<assess(.05,20)&&assess(.05,20)<assess(.1,10));
}
{
 const C=lessons.C29,row=catalogue.find(r=>r.id==='C29'),cfg=C.calculator,M=env.ExplainerDensityIntegral;
 assert.equal(Object.keys(row.codes).length,1);
 assert.equal(row.codes['aa-hl'],'5.17');
 assert.equal(C.beats[6].at-C.beats[5].at,45);
 assert.equal(C.beats.filter(b=>b.spoken).length,8);
 const state=cfg.replay.reduce((s,[,k])=>M.step(s,k),M.initial(cfg));
 assert.ok(Math.abs(state.result.total-9)<1e-10);
 assert.equal((state.result.total*Math.PI).toPrecision(3),'28.3');
 const midpoint=(f,b,n)=>Array.from({length:n},(_,i)=>f(b*(i+.5)/n)).reduce((a,c)=>a+c,0)*b/n;
 assert.ok(Math.abs(midpoint(y=>5-(1+y*y),2,2000)-16/3)<1e-6);
 assert.ok(Math.abs(midpoint(y=>25-(1+y*y)**2,2,2000)-544/15)<1e-5);
}
// G22: exhaustively compare the least extra route covering all seven roads.
{
 const lesson=lessons.G22;
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='G22').codes),[['ai-hl','3.16']]);
 assert.equal(lesson.beats.find(b=>b.challenge).check.correct,'AC and BD');
 const weights={AB:1,AE:1,CE:2,AD:4,BC:5,BD:2,CD:8};
 const links=Object.entries(weights), nodes=[...'ABCDE'], goal=(1<<links.length)-1;
 const path=[...'ABDAECBDCEA'];
 const road=(a,b)=>[a,b].sort().join('');
 assert.equal(new Set(path.slice(1).map((b,i)=>road(path[i],b))).size,7);
 assert.equal(path.slice(1).reduce((d,b,i)=>d+weights[road(path[i],b)],0),28);
 const best=new Map([['A:0',0]]), active=[['A',0,0]];
 let answer=Infinity;
 while(active.length){
  active.sort((a,b)=>a[2]-b[2]); const [at,mask,cost]=active.shift();
  if(cost!==best.get(at+':'+mask))continue;
  if(at==='A'&&mask===goal){answer=cost;break;}
  nodes.filter(b=>b!==at).forEach(b=>{
   const k=road(at,b), id=links.findIndex(row=>row[0]===k);
   if(id<0)return;
   const next=mask|(1<<id), d=cost+weights[k], key=b+':'+next;
   if(d<(best.get(key)??Infinity)){best.set(key,d);active.push([b,next,d]);}
  });
 }
 assert.equal(answer,28);
}

{
 const L=lessons.G21, C=L.calculator, I=env.ExplainerIntersectionReplay;
 assert.deepEqual(Object.entries(catalogue.find(c=>c.id==='G21').codes),[['ai-hl','3.8']]);
 assert.equal(L.audio.status,'ready');
 assert.equal(L.beats[5].at-L.beats[4].at,40);
 assert.equal(L.beats[4].spoken,'');
 const end=C.replay.reduce((s,[,k])=>I.step(s,k),I.initial(C));
 assert.equal(end.error,null);
 assert.equal(end.raw.join(';'),'12+4*sin(x);14');
 assert.equal(end.marked.length,3);
 for(const [i,n] of [1,5,13].entries()){
  assert.ok(Math.abs(end.marked[i].x-n*Math.PI/6)<1e-8);
  assert.ok(Math.abs(end.marked[i].y-14)<1e-8);
 }
 assert.equal(env.TIScratchpadGraphGeneral.roots(end.q[0].model,end.q[1].model,0,8).length,3);
 runInNewContext(read('calculator-skills/trig-interval/math.js'),env,{filename:'trig-interval/math.js'});
 const params=new URL(C.pathByCourse['ai-hl'],'https://lesson.invalid/explainers/').searchParams,T=env.CT14Math;
 const q=T.make(...['fn','level','unit','left','right'].map(k=>params.get(k)),params.get('lc')==='1',params.get('rc')==='1');
 assert.equal(T.roots(q).length,3);
 assert.ok(T.assess('1.05, 5.24, 7.33',q));
 assert.ok(!T.assess('1.05, 5.24, 7.33, 11.52',q));
 assert.ok(!T.assess('1.05, 5.24',q));
}
{
 for(const id of ['C08','C09']){
  const l=lessons[id],paths=l.calculator.pathByCourse,codes=catalogue.find(c=>c.id===id).codes;
  assert.equal(l.audio.status,'ready');
  assert.deepEqual(Object.keys(paths),Object.keys(codes));
  for(const [course,path] of Object.entries(paths)){
   const u=new URL(path,'https://lesson.invalid/explainers/');
   assert.equal(u.pathname,'/calculator-skills/numerical-first-derivative/index.html');
   assert.equal(u.searchParams.get('mode'),'try');
   assert.equal(u.searchParams.get('course'),course);
  }
 }
}

{
 const l=lessons.C28, link=new URL(l.calculatorTry.path,'https://lesson.invalid/explainers/');
 assert.equal(link.pathname,'/calculator-skills/coupled-euler/index.html');
 assert.deepEqual(Object.fromEntries(link.searchParams),{mode:'try',course:'ai-hl',a:'0',b:'1',c:'-4',d:'0',x0:'1',y0:'0',h:'0.1'});
 assert.equal(l.audio.status,'ready');
}
