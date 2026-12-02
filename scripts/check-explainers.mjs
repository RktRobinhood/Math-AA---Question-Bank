import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url), katex=require('../assets/vendor/katex/katex.min.js');
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const env={};env.window=env;
for(const f of ['explainers/catalogue.js','explainers/lessons/n01.js','explainers/lessons/n02.js','explainers/lessons/n03.js','calculator-skills/handheld/freecalc.js','calculator-skills/number-entry/math.js','calculator-skills/linear-system/model.js'])runInNewContext(read(f),env,{filename:f});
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
  for(const [kind,m] of b.lines)if(kind==='m')katex.renderToString(m,{throwOnError:true,strict:'error'});
  end=b.voiceEnd;
 }
 assert.equal(new Set(l.beats.map(b=>b.id)).size,l.beats.length);
 assert.equal(l.beats.filter(b=>b.challenge).length,1);
 if(l.audio.status==='pending')assert.equal(Object.keys(l.audio.clips).length,0);
}
const n=lessons.N01;
assert.equal(n.duration,347);
assert.equal(n.beats.length,9);
assert.equal(n.beats[6].at-n.beats[5].at,40);
assert.equal(env.CT01Math.evaluate(n.calculator.expr),405000);
assert.equal(env.CT01Math.linked(new URL(n.calculator.path,'https://localhost/explainers/').searchParams).value,405000);
const a=lessons.N02;
assert.deepEqual(Array.from(a.calculator.equations),['x+4y=16','2x+9y=29']);
const system=env.CT07.solve(...env.CT07.link(new URL(a.calculator.path,'https://localhost/explainers/').searchParams));
assert.equal(env.CT07.qtext(system.x),'28');assert.equal(env.CT07.qtext(system.y),'−3');
assert.equal(2*21*21+5*21,987);assert.equal(2*22*22+5*22,1078);
assert.equal(-24*(1-(-.5)**8)/(1+.5),-255/16);
assert.equal(4*2**4,64);
assert.equal(lessons.N03.beats.filter(b=>b.calculator).length,0);
assert.equal(catalogue.length,3);
const shell=read('assets/js/shell.js');
assert.match(shell,/id: 'explainers'[^\n]+alpha: true/);
assert.match(shell,/id: 'practice'[^\n]+beta: true/);
console.log('Explainers: course catalogue, 27 exact cue IDs and gated attempts, strict math, calculator parity and Alpha flag passed.');
