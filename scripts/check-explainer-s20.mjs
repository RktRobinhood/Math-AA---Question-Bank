/* S20's calculator is the already released CT49, not a second confidence interval implementation. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import Model from '../calculator-skills/confidence-intervals/model.js';
import katex from '../assets/vendor/katex/katex.min.js';

const window={QB_EXPLAINERS:{lessons:{}}};
for(const name of ['catalogue.js','lessons/s20.js','confidence-interval-art.js']){
  runInNewContext(readFileSync(new URL('../explainers/'+name,import.meta.url),'utf8'),{window});
}
const catalogue=window.QB_EXPLAINERS,lesson=catalogue.lessons.S20,entry=catalogue.catalogue.find(row=>row.id==='S20');
assert.equal(JSON.stringify(entry.codes),'{"ai-hl":"4.16"}');
let spoken=0,silent=0,math=0;
for(const [i,beat] of lesson.beats.entries()){
  const next=lesson.beats[i+1]?.at??lesson.duration;
  const completed=Math.max(beat.diagramEnd??0,...beat.write.map(([start,duration])=>start+duration));
  assert.equal(beat.lines.length,beat.write.length);
  assert.ok(next-beat.at-completed>=3,beat.id+' board hold');
  if(beat.challenge){
    assert.equal(beat.spoken,'');assert.equal(beat.voiceEnd,beat.at);assert.equal(next-beat.at,40);
    silent++;
  }else{
    assert.ok(beat.spoken.trim());spoken++;
  }
  for(const [kind,value] of beat.lines){
    if(kind==='m'){katex.renderToString(value,{throwOnError:true,strict:'error'});math++}
  }
}
assert.equal(spoken,9);assert.equal(silent,1);
for(const [method,cfg] of Object.entries(lesson.calculators)){
  const request=Model.request(new URL(cfg.path,'https://qb.example/explainers/').searchParams);
  assert.equal(request.linked,true);assert.equal(request.error,'');
  const replay=cfg.replay.reduce((state,[,key])=>{
    const checked=Model.press(state,key);assert.ok(!checked.error,key+': '+checked.error);return checked;
  },Model.start());
  assert.equal(replay.page,'result');
  const r=replay.result,expected=Model.calculate(request.target);
  assert.equal(r.low,expected.low);assert.equal(r.high,expected.high);
  assert.equal(r.df,method==='t'?15:null);
  const known=method==='t'?[17.86855045,22.13144955,2.13144955,1]:[68.08007203,75.91992797,1.95996398,2];
  [r.low,r.high,r.z,r.se].forEach((value,i)=>assert.ok(Math.abs(value-known[i])<1e-8,method+' number '+i));
  console.log(method,r.low,r.high);
}
const nodes=[],node=(tag,attrs)=>({tag,attrs,style:{}});
const image={setAttribute(){},append(a){nodes.push(a);}};
const draw=window.ExplainerConfidenceIntervalArt.draw('ci-repeated-sampling',image,{
  svg:node,trace:items=>({draw:f=>items.forEach(a=>a.completion=f)}),
  clamp:x=>Math.max(0,Math.min(x,1)),reduced:()=>false
});
draw(22);
const lines=nodes.filter(x=>x.completion!==undefined);
assert.equal(lines.length,8);assert.ok(lines.every(x=>x.completion===1));
const intervals=lines.map(x=>x.attrs.d.match(/M(\d+) [\d.]+H(\d+)/).slice(1).map(Number));
assert.equal(intervals.filter(([low,high])=>low<=115&&high>=115).length,7);
assert.ok(intervals.every(([low,high])=>high-low===80),'Known sigma illustration uses an identical margin');
draw(0);assert.ok(lines.every(x=>x.completion===0),'Rewind resets all strokes');
console.log(`S20: ${spoken} narrated, ${silent} silent, ${math} strict KaTeX lines; both CT49 methods and coverage diagram passed.`);
