// Independent answer checks for game-year Practice batch 04.
import assert from "node:assert/strict";
const E=globalThis.QBEngine;
const oracle_mid2=(()=>{
const choices=i=>({choice:i}), setups=new Map();
const oracle2015=(f,L)=>{
  const {a,b,c,d,u,v,h,k,T,limit}=f;
  if(L===2)return [c+h*T,d+k*T];
  const crossing=(t,s)=>a+u*t===c+h*s&&b+v*t===d+k*s;
  const hits=[];
  for(let t=0;t<=20;t++)for(let s=0;s<=20;s++)if(crossing(t,s))hits.push([t,s]);
  assert.equal(hits.length,1);
  const [[t,s]]=hits;
  assert.notEqual(u*k-h*v,0);
  if(L===4){
    const same=Array.from({length:T+1},(_,w)=>w).some(w=>crossing(w,w));
    return [t,s,a+u*t,choices(same?0:t===s?2:1)];
  }
  const real=Array.from({length:T+1},(_,w)=>w).some(w=>Array.from({length:limit+1},(_,wait)=>wait).some(wait=>crossing(Math.max(0,w-wait),w)));
  return [t,s,s-t,choices(real?0:s<t?1:2)];
};
const oracle2016=(f,L)=>{
  const {s,a,b,N,target}=f;
  let parkRare=0,plazaRare=0,plazaNot=0;
  for(let i=0;i<20;i++)for(let j=0;j<20;j++){
    if(i<s){ if(j<a)parkRare++; }else if(j<b)plazaRare++;else plazaNot++;
  }
  if(L===2)return [parkRare/400,plazaNot/400];
  const total=parkRare+plazaRare;
  if(L===4)return [total/400,parkRare/total,choices(parkRare===plazaRare?2:parkRare>plazaRare?0:1)];
  let x=0,c1,c2;const [p,q]=target;
  do{c1=a*x;c2=c1+b*(N-x);if(q*c1>=p*c2)break;x++;}while(x<=N);
  assert(x>0&&x<=N);
  return [total/400,x,c1/c2,choices(q*c1===p*c2?0:1)];
};
function exhaustive(n,level,rb,rc,rd,flip,cap){
  const key=JSON.stringify([n,level,rb,rc,rd,flip,cap]);if(setups.has(key))return setups.get(key);
  const m=2*n,half=i=>i<n?0:1,index=i=>i%n+1;
  let count=0,targetCount=0,counter=0;
  for(let A=0;A<m;A++){
    if(level===2&&(half(A)!==(flip?0:1)||index(A)!==(rc===0?cap:cap+1)))continue;
    if(level===4&&flip&&half(A)!==0)continue;
    for(let B=0;B<m;B++){
      if(A===B||(half(A)^half(B))!==rb)continue;
      if(level===2){count+=Number(index(B)<=cap);continue;}
      if(A===0||level===4&&A===n)counter++;
      for(let C=0;C<m;C++){
        if(C===A||C===B)continue;
        if(level===4){count+=Number((half(B)^half(C))===rc);continue;}
        for(let D=0;D<m;D++)if(D!==A&&D!==B&&D!==C&&(half(C)^half(D))===rd){
          if(rb===0){
            count++;
            if((half(A)^half(C))===rc)targetCount++;
          }else for(let X=0;X<m;X++)if(X!==A&&X!==B&&X!==C&&X!==D&&(half(X)^half(A))===Number(flip)){
            count++;
            if((half(A)^half(C))===rc)targetCount++;
          }
        }
      }
    }
  }
  const data={count,targetCount,counter};setups.set(key,data);return data;
}
const factorial=n=>Array.from({length:n},(_,i)=>i+1).reduce((a,b)=>a*b,1);
const oracle2018=(f,L)=>{
  const {n,relB,relC,relD,cap,flip}=f, p=exhaustive(n,L,relB,relC,relD,flip,cap),m=2*n;
  const pc=p.count;
  if(L===2)return [pc,pc*factorial(m-2)];
  if(L===4)return [p.counter/(flip?1:2),pc*factorial(m-3),pc/(m*(m-1)*(m-2))];
  const s=exhaustive(n,L,0,relC,relD,false,0), t=exhaustive(n,L,1,relC,relD,relB===1,0), a=s.targetCount*t.count,b=t.targetCount*s.count;
  return [s.count*factorial(m-4),s.targetCount/s.count,t.targetCount/t.count,choices(a===b?2:a>b?0:1)];
};

 return {solve:q=>({"2015":oracle2015,"2016":oracle2016,"2018":oracle2018}[q.type.match(/20\d\d/)[0]])(q.params,q.level),keys:[
  "t1-games-2018-bracket/compare-bracket-policies/table",
  "t1-games-2018-bracket/open-bracket-slots/table",
  "t1-games-2018-bracket/three-qualifier-placement/table",
  "t4-games-2016-creature-survey/encounter-joint/table",
  "t4-games-2016-creature-survey/rebalance-survey/table",
  "t4-games-2016-creature-survey/recover-location/table"
]};
})();
const oracle_mid3=(()=>{
const total=(a)=>a.reduce((s,n)=>s+n,0), cmp=(a,b)=>a>b?0:a<b?1:2;
function compareRates([a,b],[c,d]){return cmp(a*d,c*b);}
function numbers(text){return Array.from(text.matchAll(/\d+/g),x=>Number(x[0]));}
function plainInt(text){return Number(text.replace(/[^0-9]/g,''));}
function decimalOrFrac(text){const xs=text.replace(/\\,/g,'').match(/[\d.]+/g).map(Number);return xs.length===2?xs[0]/xs[1]:xs[0];}
function compareFraction(a,b){return a.n*b.d>b.n*a.d?1:a.n*b.d<b.n*a.d?-1:0;}
function median(a){
  const c=[...a].sort((a,b)=>a-b);
  return (c[(c.length-1)>>1]+c[c.length>>1])/2;
}
function oracle(q){
  const f=q.params,l=q.level,rows=q.table.rows;
  if(q.type.includes('2019')){
    const [a,b]=Array.from(rows, r=>numbers(r[1]));
    assert.notEqual(a.length,b.length);
    assert(a.length>=3&&b.length>=3&&[...a,...b].every(x=>x>0));
    const aMean=total(a)/a.length,bMean=total(b)/b.length, aMed=median(a),bMed=median(b);
    const m=cmp(aMean,bMean), med=cmp(aMed,bMed);
    const way=m===2?(med===2?'double-tie':'mean-tie'):med===2?'median-tie':m===med?'agreement':'reversal';
    const pool=total(a.concat(b))/(a.length+b.length), equal=Math.abs((aMean+bMean)/2-pool)<1e-12;
    return {answers:l===2?[aMean,bMed]:[m,med,pool,equal?0:2],scenario:way,key:JSON.stringify([a.sort((x,y)=>x-y),b.sort((x,y)=>x-y)])};
  }
  const a=BigInt(plainInt(rows[0][1])),p=BigInt(f.p),d=BigInt(f.d);
  assert.equal(decimalOrFrac(rows[1][1]),100*(Number(p)/Number(d)-1));
  let cost={n:a,d:1n},spend={n:0n,d:1n},prev={n:0n,d:1n};
  function advance(){
    prev=cost;
    spend={n:spend.n*(cost.d/spend.d)+cost.n,d:cost.d};
    cost={n:cost.n*p,d:cost.d*d};
  }
  const val=(x)=>Number(x.n)/Number(x.d);
  if(l===2){for(let i=0;i<f.n;i++)advance();return {answers:[val(prev),val(spend)],scenario:String(f.n),key:JSON.stringify([String(a),f.p,f.d,f.n])};}
  const budget=BigInt(plainInt(rows[2][1])),B={n:budget,d:1n};
  let maximum=0;
  while(compareFraction({n:spend.n*(cost.d/spend.d)+cost.n,d:cost.d},B)<=0){advance();maximum++;assert(maximum<20);}
  const left=val(B)-val(spend),next=val(cost)-left;
  assert(left>=0&&next>0);
  // A budget is at, just below, or just above the nearest boundary.
  return {answers:[(Number(a*d)+Number(budget*(p-d)))/Number(a*d),maximum,next],
    scenario:left===0?'exact':left<next?'above':'below',key:JSON.stringify([String(a),f.p,f.d,String(budget)])};
}

 return {solve:q=>oracle(q).answers,keys:[
  "t1-games-2022-upgrade-budget/compare-one-upgrade-with-total-cost/table",
  "t1-games-2022-upgrade-budget/solve-and-check-an-upgrade-budget/table",
  "t4-games-2019-bird-card-centres/compare-centres-and-pool/table",
  "t4-games-2019-bird-card-centres/read-card-mean-and-median/table"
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
export default Object.fromEntries([oracle_mid2,oracle_mid3].flatMap(o=>o.keys.map(id=>[id,(q,test)=>checker(q,test,o.solve)])));
