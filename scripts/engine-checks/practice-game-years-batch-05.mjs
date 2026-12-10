// Independent answer checks for game-year Practice batch 05.
import assert from "node:assert/strict";
const E=globalThis.QBEngine;
const oracle_late=(()=>{
const memo=new Map();
function patternCount(r,s){
 const key=r+":"+s;if(memo.has(key))return memo.get(key);
 const counts={221:0,32:0}, per=new Array(6).fill(0);
 for(let m=0;m<2**s;m++){let n=0;for(let x=m;x;x&=x-1)n++;if(n<=5)per[n]++;}
 function run(i,left,used,mult){if(i===r){if(!left){const k=used.slice().sort((a,b)=>b-a).join("");if(Object.hasOwn(counts,k))counts[k]+=mult;}return;}
  for(let n=0;n<=Math.min(left,s);n++)run(i+1,left-n,n?[...used,n]:used,mult*per[n]);
 }
 run(0,5,[],1);memo.set(key,counts);return counts;
}
function binaryShots(p,score){
 let out=new Array(10).fill(0);
 for(let z=0;z<8;z++){let k=0,w=1;for(let j=0;j<3;j++){const hit=z>>j&1;k+=hit;w*=hit?p:100-p;}out[score*k]+=w;}
 return out;
}
const sq=(a,b)=>a*a+b*b, compare=(a,b)=>a===b?"tie":a>b?"two":"three";
function expected(q){
 const p=q.params;
 if(q.type.includes("camp-voronoi")){
  const t=q.table.rows.map(row=>row.slice(1).map(s=>Number(s.replace(/[$−]/g,ch=>ch==="−"?"-":""))));
  const A=t[0],B=t[1],x=(A[0]+B[0])/2;
  if(q.level===2)return [x,sq(x+p.delta-B[0],p.b-B[1])];
  const C=t[2],D=t[3],y=(A[1]+C[1])/2, before=sq(x-A[0],y-A[1]),after=sq(x-D[0],y-D[1]);
  return [x,y,after,after<before?0:after===before?1:2];
 }
 if(q.type.includes("card-hand-ranks")){
  const {221:two,32:full}=patternCount(p.ranks,p.suits),A=two*p.base,B=full*p.bonus;
  return q.level===3?[two,full]:[two,full,two/full,A>B?0:A===B?1:2];
 }
 if(q.type.includes("timing-window")){
  const T=p.T,on=[];
  for(let i=0;i<T;i++){const t=i+.5,y=p.m+p.amp*Math.sin(Math.PI*(t-p.h)/(T/2));if(y>=p.threshold-1e-10)on.push(i);}
  const intervals=on.filter((x,i)=>i===0||x!==on[i-1]+1).length;
  const gap=on.findIndex((x,i)=>i>0&&x!==on[i-1]+1);
  return q.level===3?[T,on[0],(gap<0?on.at(-1):on[gap-1])+1]:[intervals,on.length,on.filter(x=>x>=T/2).length/(T/2)];
 }
 if(q.type.includes("shot-plan")){
  const A=binaryShots(p.p,2),B=binaryShots(p.q,3),tail=(a,n)=>a.slice(n).reduce((x,y)=>x+y,0);
  const mean=a=>a.reduce((s,n,i)=>s+n*i,0)/1e6;
  if(q.level===4){const a=p.one===2?A:B;return [a.findIndex((w,i)=>w>0&&i>=p.target)/p.one,tail(a,p.target)/1e6];}
  return [mean(A),mean(B),compare(tail(A,4),tail(B,4)),compare(tail(A,5),tail(B,5))];
 }
 throw Error(q.type);
}

 return {solve:expected,keys:[
  "t1-games-2024-card-hand-ranks/balance-hand-tokens/words",
  "t1-games-2024-card-hand-ranks/choose-full-house/words",
  "t3-games-2023-camp-voronoi/new-site-at-vertex/table",
  "t3-games-2023-camp-voronoi/one-boundary/table",
  "t3-games-2025-timing-window/timing-window/words",
  "t3-games-2025-timing-window/wrapped-window/words",
  "t4-games-2026-shot-plan-comeback/change-target/words",
  "t4-games-2026-shot-plan-comeback/score-target/words"
]};
})();

function checker(q,test,solve) {
 const values=solve(q);
 test.require(values.length===q.parts.length,"Every part has an independent expected answer");
 return Object.fromEntries(q.parts.flatMap((p,i)=>{
  const value=values[i];
  if(p.answer.kind==="self") { test.require(value==="proof","Expected a proof"); return []; }
  if(p.answer.kind==="choice")return [[p.label,test.option(value?.choice??value)]];
  return [[p.label,value]];
 }));
}
export default Object.fromEntries([oracle_late].flatMap(o=>o.keys.map(id=>[id,(q,test)=>checker(q,test,o.solve)])));
