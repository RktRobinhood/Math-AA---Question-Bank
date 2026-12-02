import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const require=createRequire(import.meta.url);
const {validate,stateAt,normalizeSeekTime}=require('../calculator-skills/handheld/watch-lesson.js');
require('../calculator-skills/handheld/hold-timeline.js');

const spec={
 id:'CT01',title:'Calculator Walkthrough',intro:'Follow two steps.',
 chapters:[{id:'entry',title:'Enter'},{id:'answer',title:'Read the result'}],
 beats:[
  {chapter:'entry',end:2,hold:4,coach:'Watch the entry.',spoken:'Enter the numbers.',keys:[
   {id:'two',label:'2',at:.2},{id:'add',label:'+',at:.45},{id:'three',label:'3',at:.7}]},
  {chapter:'answer',end:4,hold:2,coach:'Read the result.',spoken:'Then read the result.',keys:[{id:'evaluate',label:'Enter',at:.3}]}
 ]
};
const a=validate(spec), h=TeachingHolds.make([[0,2,4],[2,4,2]]);
assert.equal(h.duration,10);
const awkwardDuration=87.088;
assert.equal(normalizeSeekTime(87.085,awkwardDuration),awkwardDuration,'range last 5 ms step maps to actual end');
assert.equal(normalizeSeekTime(awkwardDuration,awkwardDuration),awkwardDuration);
assert.equal(normalizeSeekTime(100,awkwardDuration),awkwardDuration);
assert.equal(normalizeSeekTime(87.075,awkwardDuration),87.075,'ordinary end-near seek can still play');
assert.equal(normalizeSeekTime('bad',awkwardDuration),0);
assert.equal(normalizeSeekTime(-1,awkwardDuration),0);
assert.deepEqual(a.groups.map(g=>g.keys.length),[3,1]);
assert.equal(stateAt(h,a,2).key,null);
assert.equal(stateAt(h,a,3).key.id,'two');
assert.deepEqual(stateAt(h,a,7).crossed.map(k=>k.id),['two','add','three']);
assert.equal(stateAt(h,a,9).key.id,'evaluate');
assert.equal(stateAt(h,a,1).crossed.length,0);
const slowed=TeachingHolds.make([[0,2,4],[2,4,2]],1.4);
for(const t of [0,1,2,3,5,7,9,10]){
 const next=slowed.remap(h,t);
 assert.equal(stateAt(slowed,a,next).key?.id,stateAt(h,a,t).key?.id);
}
function bad(mut){const x=structuredClone(spec);mut(x);assert.throws(()=>validate(x),/Watch lesson/);}
assert.doesNotThrow(()=>validate({...spec,initialFraming:'full'}));
bad(x=>x.initialFraming='fullscreen');
bad(x=>delete x.chapters[0].id);
bad(x=>x.chapters[1].id='entry');
bad(x=>x.beats[1].keys[0].id=x.beats[0].keys[0].id);
bad(x=>x.beats[0].keys[1].at=0);
bad(x=>x.beats[0].hold=0);
bad(x=>x.beats[0].end=0);
bad(x=>delete x.beats[0].spoken);
bad(x=>x.recording={file:'wrong.mp3',audioSha256:'10',scriptSha256:'13'});
const measured=structuredClone(spec);
measured.recording={file:'signed.mp3',audioSha256:'1'.repeat(64),scriptSha256:'2'.repeat(64)};
measured.beats[0].keys.unshift({id:'voice-one',label:'1',phase:'voice',at:.25});
const measuredEvents=validate(measured);
assert.equal(stateAt(h,measuredEvents,.49).key,null);
assert.equal(stateAt(h,measuredEvents,.5).key.id,'voice-one');
assert.equal(stateAt(h,measuredEvents,2).key.id,'voice-one');
assert.equal(stateAt(h,measuredEvents,3).key.id,'two');
assert.equal(stateAt(slowed,measuredEvents,.5).key.id,'voice-one');
bad(x=>x.beats[0].keys[0].phase='voice');
const outOfOrder=structuredClone(measured);
outOfOrder.beats[0].keys.push(outOfOrder.beats[0].keys.shift());
assert.throws(()=>validate(outOfOrder),/invalid physical key/);
console.log('Watch template: ordered chapter/action validation, deterministic seek, pause remapping, and invalid data guards pass.');

// The document listener must leave ordinary page navigation alone before focus enters Watch.
{
 const handlers=new Map(), actions=[];
 const mock=(inside,interactive=false)=>({
   inside, closest:()=>interactive?{}:null,
   addEventListener(){}, setAttribute(){},
 });
 const stage=mock(true), body=mock(false), play=mock(true,true), unset={};
 Object.assign(stage,{contains:t=>t?.inside===true});
 play.click=()=>actions.push('toggle');
 const seek=Object.assign(mock(true,true),{min:'0',max:'20',value:'10',dispatchEvent:()=>actions.push('seek')});
 const window={};
 const document={body,addEventListener:(key,handler)=>handlers.set(key,handler)};
 runInNewContext(readFileSync(new URL('../calculator-skills/handheld/watch-player.js',import.meta.url),'utf8'),
   {window,document,matchMedia:()=>({matches:false}),Event});
 const player=window.CalculatorWatchPlayer;
 let active=true;
 player.mount({player:stage,surface:mock(true),play,seek,expand:mock(true,true),feedback:unset,active:()=>active});
 const key=(target,key,extra={})=>{
   let stopped=false;
   handlers.get('keydown')({target,key,preventDefault:()=>{stopped=true;},...extra});
   return stopped;
 };
 for(const outside of [body,mock(false,true)]){
   for(const k of [' ','ArrowRight','f','k','j','l'])assert.equal(key(outside,k),false);
 }
 assert.deepEqual(actions,[]);
 assert.equal(key(stage,'ArrowRight'),true);assert.equal(seek.value,'15');
 assert.equal(key(play,'ArrowLeft'),true);assert.equal(seek.value,'10');
 assert.equal(key(seek,'ArrowRight'),true);assert.equal(seek.value,'11');
 assert.equal(key(stage,' '),true);assert.equal(actions.at(-1),'toggle');
 assert.equal(key(play,' ',{}),false,'native button activation handles space');
 assert.equal(key(mock(true,true),'ArrowRight'),false,'other controls keep their own arrows');
 assert.equal(key(stage,'ArrowRight',{ctrlKey:true}),false);
 active=false;assert.equal(key(stage,'k'),false,'Try does not intercept Watch shortcuts');
 console.log('Watch keyboard scope: ordinary navigation, focused seek/play, and Try isolation pass.');
}
