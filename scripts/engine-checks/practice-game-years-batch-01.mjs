// Independent answer checks for game-year Practice batch 01.
import assert from "node:assert/strict";
const range=n=>Array.from({length:n},(_,i)=>i);
const sax=x=>x.replace(/[$,\\]/g,"");
const rows=q=>q.table.rows;
const choices=i=>({choice:i});
function square(q){
  const n=Number(q.parts[1].prompt.match(/\$(\d+)\$/)?.[1]),s=Number(sax(rows(q)[0][1])),values=range(30).map(i=>((i+1)*s)**2);
  assert(rows(q).every(([k,l])=>Number(sax(k))*s===Number(sax(l))));
  // Cross-check the geometric layer sum against the algebraic formula at several indices.
  let running=0;
  values.forEach((v,i)=>{const j=i+1;running+=v;assert.equal(s*s*j*(j+1)*(2*j+1),6*running);});
  assert.equal(q.parts[0].answer.kind,"self");
  assert(q.parts[0].working.join(" ").includes("positive integer by induction"));
  if(q.level===3)return {values:["proof",values.slice(0,n).reduce((a,b)=>a+b,0)]};
  const stock=Number(sax(q.stem.match(/You have (\$[^$]+\$)/)[1]));
  let ix=0,used=0;
  while(used+values[ix]<=stock)used+=values[ix++];
  const left=stock-used,more=values[ix]-left;
  return {values:["proof",ix,left,more],caseId:left===0?"exact":more<=4?"nearly-next":"one-extra"};
}
function gauss(a,b,c,d,E,R){
  const y=(R-E*b/a)/(d-c*b/a);
  return [(E-c*y)/a,y];
}
const oracle2017=(f,L)=>{
  const {a,b,c,d,lift,x,y,E,R}=f;
  if(L===2)return [Array(x).fill(a).concat(Array(y).fill(c)).reduce((v,z)=>v+z,0),Array(x).fill(b).concat(Array(y).fill(d)).reduce((v,z)=>v+z,0)];
  const [X,Y]=gauss(a,b,c,d,E,R), out=[(d-c*b/a)*a,X,Y];
  const live=[];
  for(let i=0;i<=R;i++)for(let j=0;j<=R;j++)if(i*b+j*d===R)live.push([i,j]);
  if(L===4)return [...out,choices(live.some(([i,j])=>i*a+j*c===E)?0:1)];
  assert(Math.abs(X-x)<1e-10&&Math.abs(Y-y)<1e-10);
  const updatedY=gauss(a,b,c+lift,d,E,R)[1];
  let grant=0, match;
  while(grant<=lift*y){
    match=live.find(([i,j])=>i*a+j*(c+lift)===E+grant);
    if(match)break;
    grant++;
  }
  assert(match);
  return [...out,updatedY,grant,match[1]];
};
const total=(a)=>a.reduce((s,n)=>s+n,0), cmp=(a,b)=>a>b?0:a<b?1:2;
function compareRates([a,b],[c,d]){return cmp(a*d,c*b);}
function numbers(text){return Array.from(text.matchAll(/\d+/g),x=>Number(x[0]));}
function plainInt(text){return Number(text.replace(/[^0-9]/g,''));}
function tabulated(q){
  const E=globalThis.QBEngine, f=q.params,l=q.level,rows=q.table.rows;
  if(q.type.includes('2020')){
    const maps=Array.from(rows,r=>[numbers(r[1]),numbers(r[2])]);
    maps.flat().forEach(([wins,rounds])=>assert(wins>0&&wins<rounds));
    const [A,B]=maps, method=f.method;
    const voice=[A[0][0]+B[0][0],A[0][1]+B[0][1]], text=[A[1][0]+B[1][0],A[1][1]+B[1][1]];
    const pooled=method===0?voice:text, chosen=maps[f.map][method];
    const within=compareRates(...A),overall=compareRates(voice,text);
    assert.equal(within,compareRates(...B));assert.notEqual(within,2);
    const equalMix=(A[method][0]/A[method][1]+B[method][0]/B[method][1])/2;
    return {answers:l===2?[chosen[0]/chosen[1],pooled[0]/pooled[1]]:[within,overall,equalMix],
      scenario:overall===2?'tie':overall===within?'same':'reversal',key:JSON.stringify([maps,method,l===2?f.map:null])};
  }
  if(q.type.includes('2021')){
    const points=Array.from(rows,r=>r.slice(0,2).map(plainInt)),times=points.map(p=>p[0]), T=times.at(-1);
    const area=ps=>ps.slice(1).map(([x1,y1],j)=>{
      const [x0,y0]=ps[j];
      return (x1-x0)*Math.min(y0,y1)+(x1-x0)*Math.abs(y1-y0)/2; // rectangle + triangle
    });
    const data=rows.filter(r=>r[2]==='Initial').map(r=>r.slice(0,2).map(plainInt));
    const d=times[1]-times[0], fine=q.graph.functions.at(-1).fn;
    assert(times.every((t,i)=>t===i*d));
    for(const [x,y] of points){assert(y>0);assert.equal(E.graph.evaluate(fine,x),y);}
    const svg=E.graph.toSVG(q.graph,{width:320,height:230});
    assert(svg.startsWith('<svg')&&!/NaN|Infinity/.test(svg));
    if(l===2){
      const areas=area(points);
      return {answers:[d,areas[f.i]+areas[f.i+1]],scenario:String(f.i),key:JSON.stringify([points,f.i])};
    }
    assert(svg.includes('stroke-dasharray'));
    assert.equal(data.length,3); assert(data.every(([x,y],i)=>x===i*2*d&&E.graph.evaluate(q.graph.functions[0].fn,x)===y));
    const R=Number(q.stem.match(/a constant speed of \$([0-9]+)\$ m\/s/)[1]);
    const v=R*T,a=total(area(data)),b=total(area(points)), x=a-v,y=b-v;
    assert([x,y].every(k=>Math.abs(k)===0||Math.abs(k)===T));
    return {answers:[a,b,x,y,Math.sign(x)+1,Math.sign(y)+1],scenario:`${Math.sign(x)},${Math.sign(y)}`,key:JSON.stringify([points,R])};
  }

  throw Error("Unexpected table family: "+q.type);
}

function verify(q,test) {
  const values=q.type.includes('2011')?square(q).values:q.type.includes('2017')?oracle2017(q.params,q.level):tabulated(q).answers;
  test.require(values.length===q.parts.length,"Every part has an independent expected answer");
  return Object.fromEntries(q.parts.flatMap((p,i)=>{
    const value=values[i];
    if(p.answer.kind==="self") { test.require(value==="proof","Expected an induction proof"); return []; }
    if(p.answer.kind==="choice")return [[p.label,test.option(value?.choice??value)]];
    return [[p.label,value]];
  }));
}
export default Object.fromEntries([
  "t4-games-2020-team-log-rates/rate-for-one-group-versus-all-maps/table",
  "t4-games-2020-team-log-rates/audit-within-map-and-pooled-rates/table",
  "t1-games-2011-square-layers/induct-square-layers/table",
  "t1-games-2011-square-layers/square-layer-budget/table",
  "t5-games-2021-racing-trapezia/estimate-two-equal-time-intervals/graph",
  "t5-games-2021-racing-trapezia/compare-initial-and-recovered-replay-estimates/graph",
  "t1-games-2017-mars-budget/spending-totals/table",
  "t1-games-2017-mars-budget/whole-project-plan/table",
  "t1-games-2017-mars-budget/budget-repair/table"
].map(id=>[id,verify]));
