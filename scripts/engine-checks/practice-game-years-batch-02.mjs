// Independent answer checks for game-year Practice batch 02.
import assert from "node:assert/strict";
const E=globalThis.QBEngine;
const oracle_early=(()=>{
const azimuth=(from,to)=>{
  const e=to[0]-from[0],n=to[1]-from[1], d=Math.sqrt(e**2+n**2);
  const a=Math.acos(n/d)*180/Math.PI;
  return Math.round(e>=0?a:360-a)%360;
};
const distance=([ax,ay],[bx,by])=>Math.sqrt((ax-bx)**2+(ay-by)**2);
const Oracle={
  2007(q){
    const {A,B,C,limit}=q.params;
    if(q.level===2)return {answers:[azimuth(A,B),azimuth(B,C)],
      cases:[B[0]===C[0]||B[1]===C[1]?"cardinal":"diagonal",
        (C[0]===B[0])?(C[1]>B[1]?"N":"S"):(C[1]===B[1])?(C[0]>B[0]?"E":"W"):((C[1]>B[1]?"N":"S")+(C[0]>B[0]?"E":"W"))]};
    const route=distance(A,B)+distance(B,C), direct=distance(A,C);
    const decision=route<=limit?"both":direct<=limit?"direct":"neither";
    return {answers:[azimuth(A,C),Math.round(route),direct,decision],
      cases:[decision,...(Math.abs(route-limit)<1e-8?["route at limit"]:[])]};
  },
  2008(q){
    const {rA,rB,theta,beta,speedA,speedB}=q.params;
    const a=2*Math.PI*rA*(theta/360);
    if(q.level===2)return {answers:[a,beta],cases:[beta<90?"acute":beta===90?"right":"obtuse"]};
    const b=2*Math.PI*rB*(theta/360);
    const A=rA*speedB, B=rB*speedA;
    const decision=A<B?"A":A>B?"B":"tie";
    return {answers:[a,b/speedB,decision,a/(b/speedB)],cases:[decision]};
  },
  2009(q){
    const {a,b,n,k,thresholdNumerator,thresholdDenominator}=q.params;
    const d=enumHands(a,b,n), exact=d[k];
    if(q.level===2)return {answers:[enumHands(a,0,k)[k],exact],cases:[]};
    const total=d.reduce((x,y)=>x+y,0), old=d.slice(k).reduce((x,y)=>x+y,0);
    if(q.level===4)return {answers:[exact,old/total,(a-Number(q.params.firstCoin))/(a+b-1)],cases:[old*2<total?"below half":old*2===total?"half":"above half",q.params.firstCoin?"first coin":"first plain"]};
    assert.equal(thresholdDenominator,total);
    assert.ok(thresholdNumerator>=0&&thresholdNumerator<=total);
    const newer=enumHands(a+1,b-1,n).slice(k).reduce((x,y)=>x+y,0);
    assert.ok(newer>old);
    const decision=old>=thresholdNumerator?"original":newer>=thresholdNumerator?"swap":"neither";
    return {answers:[old/total,newer/total,(newer-old)/total,decision],
      cases:[decision,...(old===thresholdNumerator?["original equals target"]:newer===thresholdNumerator?["swap equals target"]:[])]};
  },
  2010(q){
    const {lo,hi,px,py,x,height,L,R}=q.params;
    const a=q.level===2?q.params.coefficient:py/(px*px-(lo+hi)*px+lo*hi);
    const b=-a*(lo+hi),c=a*lo*hi,f=t=>(a*t+b)*t+c;
    const mid=-b/(2*a), scope=q.graph.functions[0];
    assert.equal(scope.domain[0],lo);
    assert.equal(scope.domain[1],hi);
    assert.equal(E.graph.evaluate(scope.fn,mid),f(mid));
    const val=f(x), state=val>height?"above":val===height?"touch":"below";
    if(q.level===2)return {answers:[val,state],cases:[state]};
    if(q.level===4)return {answers:[a,mid,f(mid),val,state],cases:[state]};
    const yL=f(L),yR=f(R);
    let sampled=f(L);
    for(let i=1;i<=200;i++)sampled=Math.min(sampled,f(L+(R-L)*i/200));
    const multiplier=height/sampled, which=yL<yR?"left":yL>yR?"right":"both";
    return {answers:[a,mid,yL,yR,which,multiplier],cases:[which,multiplier<1?"lower":multiplier===1?"unchanged":"raise"]};
  }
};
const memo=new Map();
function enumHands(a,b,n){
  const key=[a,b,n].join("|");
  if(memo.has(key))return memo.get(key);
  // List actual sets of distinct card positions, rather than computing binomial coefficients.
  const tally=Array(n+1).fill(0);
  function visit(next,left,coins){
    if(left===0){tally[coins]++;return;}
    for(let i=next;i<=a+b-left;i++)visit(i+1,left-1,coins+(i<a?1:0));
  }
  visit(0,n,0);
  memo.set(key,tally);
  return tally;
}

 return {solve:q=>Oracle[q.type.match(/20\d\d/)[0]](q).answers,keys:[
  "t1-games-2009-deck-composition/buy-upgrade-chance/table",
  "t1-games-2009-deck-composition/exact-hand-count/table",
  "t1-games-2009-deck-composition/upgrade-deck-threshold/table",
  "t2-games-2010-quadratic-clearance/read-cartoon-height/graph",
  "t2-games-2010-quadratic-clearance/rebuild-cartoon-arc/graph",
  "t2-games-2010-quadratic-clearance/wide-barrier-boost/graph",
  "t3-games-2007-navigation/route-distance-limit/diagram",
  "t3-games-2007-navigation/waypoint-bearings/diagram",
  "t3-games-2008-arc-routes/arc-length-and-angle/diagram",
  "t3-games-2008-arc-routes/race-and-tie-speed/diagram"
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
export default Object.fromEntries([oracle_early].flatMap(o=>o.keys.map(id=>[id,(q,test)=>checker(q,test,o.solve)])));
