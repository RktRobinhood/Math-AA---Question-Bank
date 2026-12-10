// Independent answer checks for game-year Practice batch 03.
import assert from "node:assert/strict";
const E=globalThis.QBEngine;
const oracle_mid1=(()=>{
const range=n=>Array.from({length:n},(_,i)=>i), rows=q=>q.table.rows, sax=x=>x.replace(/[$,\\]/g,""), close=(a,b)=>Math.abs(a-b)<1e-8;
function grid(q){
  const r=rows(q).length,w=q.table.head.length-1,cols=range(w),rr=range(r);
  const length=Number(q.stem.match(/bar occupying \$(\d+)\$/)[1]);
  const cells=rr.flatMap(y=>cols.map(x=>[y,x])).filter(([y,x])=>rows(q)[y][x+1]!=="X");
  const usable=new Set(cells.map(JSON.stringify));
  const tests=[0,0],withToken=[0,0];
  for(let orientation=0;orientation<2;orientation++)for(const [y,x] of cells){
    const covers=range(length).map(i=>JSON.stringify([y+(orientation?i:0),x+(orientation?0:i)]));
    if(covers.every(p=>usable.has(p))){
      tests[orientation]++;
      withToken[orientation]+=cells.filter(p=>!covers.includes(JSON.stringify(p))).length;
    }
  }
  if(q.level===2)return {values:[withToken[1],withToken[0]+withToken[1]]};
  const row=rows(q).findIndex(r=>r.includes("X")),col=rows(q)[row].indexOf("X")-1;
  const border=Number(row===0||row===r-1)+Number(col===0||col===w-1);
  return {values:[...tests,withToken[0]+withToken[1]],caseId:["interior","edge","corner"][border]};
}
function route(q){
  const f=q.graph.functions[0], [b,m]=f.fn.coeffs, p=q.graph.points[0];
  const el=E.graph.toSVG(q.graph);assert(el.includes("<svg")&&!/NaN|undefined/.test(el));
  const x=(p.x-m*(b-p.y))/(1+m*m),y=b+m*x;
  const d=(x)=>Math.hypot(x-p.x,b+m*x-p.y);
  if(q.level===3)return {values:[-1/m,x,y,d(x)],caseId:Math.sign(p.y-m*p.x-b)};
  const [A,B]=q.graph.points.slice(1);
  assert(close(A.y,b+m*A.x)&&close(B.y,b+m*B.x));
  assert(close(f.domain[0],A.x)&&close(f.domain[1],B.x));
  assert(A.x<B.x);
  const candidates=[[A.x,A.y,"A"],[B.x,B.y,"B"]];
  if(x>A.x+1e-8&&x<B.x-1e-8)candidates.push([x,y,"interior"]);
  candidates.sort((a,b)=>d(a[0])-d(b[0]));
  const [qx,qy,key]=candidates[0];
  const caseId=key==="interior"?"interior":(close(qx,x)?"boundary-":"clipped-")+key;
  return {values:[x,key,qx,qy,d(qx)],caseId};
}
function play(tileCount,tileValue){
  let queue=range(tileCount).map(()=>tileValue),score=0;
  while(queue.length>1){
    const next=[];
    for(let i=0;i<queue.length;i+=2){assert(queue[i]===queue[i+1]);const out=queue[i]+queue[i+1];score+=out;next.push(out);}
    queue=next;
  }
  return {tile:queue[0],score};
}
function merge(q){
  const t=rows(q).map(r=>r.slice(1).map(s=>Number(sax(s))));
  if(q.level===2){const m=play(...t[0]);return {values:[m.tile,m.score]};}
  assert(rows(q)[3].slice(1).every(s=>!/[0-9]/.test(s)),"Unknown tray does not give the starting count or value away");
  const [scoreB,finalB]=[...q.stem.matchAll(/\$(\d+)\$/g)].map(g=>Number(g[1]));
  const b1=play(...t[2]).score, a=play(...t[0]).score+play(...t[1]).score;
  const winners=[1,2,4,8,16,32,64,128].filter(n=>Number.isSafeInteger(finalB/n)&&play(n,finalB/n).score+b1===scoreB);
  assert.equal(winners.length,1);
  return {values:[b1,winners[0],a,Math.abs(a-scoreB),Math.sign(a-scoreB)],caseId:Math.sign(a-scoreB)};
}

 return {solve:q=>({"2012":grid,"2013":route,"2014":merge}[q.type.match(/20\d\d/)[0]])(q).values,keys:[
  "t1-games-2012-inventory-grid/blocked-inventory-grid/table",
  "t1-games-2012-inventory-grid/open-inventory-grid/table",
  "t1-games-2014-merge-scoring/compare-score-plans/table",
  "t1-games-2014-merge-scoring/complete-merge-tray/table",
  "t2-games-2013-satnav-nearest/bounded-road-nearest/graph",
  "t2-games-2013-satnav-nearest/perpendicular-road-foot/graph"
]};
})();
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
  "t3-games-2015-intercept/ball-frame/table",
  "t3-games-2015-intercept/crossing-versus-intercept/table",
  "t3-games-2015-intercept/release-window/table"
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
export default Object.fromEntries([oracle_mid1,oracle_mid2].flatMap(o=>o.keys.map(id=>[id,(q,test)=>checker(q,test,o.solve)])));
