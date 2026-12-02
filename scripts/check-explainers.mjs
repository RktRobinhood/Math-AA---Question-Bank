import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url), katex=require('../assets/vendor/katex/katex.min.js');
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const env={};env.window=env;
for(const f of ['explainers/catalogue.js',...Array.from(read('explainers/index.html').matchAll(/src="(lessons\/[a-z][0-9]+\.js)(?:\?[^"]*)?"/g),m=>'explainers/'+m[1]),'calculator-skills/finance-solver/model.js','explainers/log-replay-model.js','calculator-skills/counting/model.js','explainers/binomial-replay-model.js','calculator-skills/handheld/freecalc.js','calculator-skills/number-entry/math.js','calculator-skills/linear-system/model.js','calculator-skills/complex/model.js'])runInNewContext(read(f),env,{filename:f});
const {catalogue,lessons}=env.QB_EXPLAINERS;
const ids=new Set();
for(const row of catalogue){
 assert.ok(!ids.has(row.id));ids.add(row.id);
 assert.ok(Object.keys(row.codes).length>0);
 const l=lessons[row.id];assert.ok(l);
 let end=0;
 for(const [i,b] of l.beats.entries()){
  assert.match(b.id,new RegExp('^'+row.id+'-\\d{2}$'));
  assert.ok(b.at>=end&&b.voiceEnd>=b.at&&b.voiceEnd<=(l.beats[i+1]?.at??l.duration));
  if(b.challenge){assert.equal(b.spoken,'');assert.ok(b.hint);}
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
  for(const [kind,m] of b.lines)if(kind==='m')katex.renderToString(m,{throwOnError:true,strict:'error'});
  end=b.voiceEnd;
 }
 assert.equal(new Set(l.beats.map(b=>b.id)).size,l.beats.length);
 assert.equal(l.beats.filter(b=>b.challenge).length,1);
 if(l.audio.status==='pending')assert.equal(Object.keys(l.audio.clips).length,0);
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
assert.equal(n.duration,347);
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
assert.ok(22/7>Math.PI);
runInNewContext(read('explainers/calculator-replay.js'),env,{filename:'calculator-replay.js'});
let piState=env.CT01Math.pristine('calc');
for(const [,key] of bounds.calculator.replay)piState=env.ExplainerPaletteKey(env.CT01Math,piState,key);
assert.equal(piState.rows.at(-1).text,bounds.calculator.expr);
assert.ok(Math.abs(piState.rows.at(-1).value-.04024994347707008)<1e-12);
assert.equal(env.CT01Math.roundSF(piState.rows.at(-1).value,3),.0402);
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
let ps=poly.initial();
for(const [,key] of systems.calculators.polynomial.replay)ps=poly.step(ps,key);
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
const shell=read('assets/js/shell.js');
assert.match(shell,/id: 'explainers'[^\n]+alpha: true/);
assert.match(shell,/id: 'practice'[^\n]+beta: true/);
console.log('Explainers: course catalogue, unique cue IDs and gated attempts, strict math, pen timings, calculator replay parity and Alpha flag passed.');
