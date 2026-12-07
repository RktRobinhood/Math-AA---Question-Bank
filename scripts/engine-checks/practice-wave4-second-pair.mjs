/* Independent answer verifiers for Wave 4’s Euler and scalar-product pair. */
const same=(a,b)=>a.slice().sort().join("|")===b.slice().sort().join("|");
const edge=(a,b)=>[a,b].sort().join("");
const terms=s=>[...s.matchAll(/\(([+-]?\d+),([+-]?\d+),([+-]?\d+)\)/g)].map(m=>m.slice(1).map(Number));
const sets=s=>[...s.matchAll(/\\\{([^}]+)\\\}/g)].map(m=>m[1].split(",").map(Number));
const dot=([a,b,c],[d,e,f])=>a*d+b*e+c*f;
export default {
 "t3-cw4-euler-optional-links/choose-a-parity-repair-and-certify-the-route/table":(q,T)=>{
  const {nodes,base,optional,variable,weights,start,routeCost}=q.params;
  const odd=es=>nodes.filter(v=>es.filter(e=>e.includes(v)).length%2);
  const reach=es=>{const seen=new Set([start]);for(let i=0;i<nodes.length;i++)for(const [a,b] of es){if(seen.has(a))seen.add(b);if(seen.has(b))seen.add(a);}return seen.size===nodes.length;};
  const candidates=[];
  for(let mask=0;mask<2**optional.length;mask++){
   const indices=optional.map((_,i)=>i).filter(i=>mask&(1<<i));
   const es=base.concat(indices.map(i=>optional[i]));
   if(!odd(es).length&&reach(es))candidates.push(indices);
  }
  T.require(q.course==="ai-hl"&&q.syllabus.join()==="3.16"&&q.calculator&&q.marks===13,"strict AI HL scope");
  T.require(candidates.length===2&&new Set([...base,...optional]).size===14,"exactly two permissible simple-graph additions");
  const [external,fixed]=[candidates.find(xs=>xs.includes(variable)),candidates.find(xs=>!xs.includes(variable))];
  const constant=xs=>xs.reduce((s,i)=>s+(i===variable?0:weights[i]),0);
  const threshold=constant(fixed)-constant(external);
  T.require(threshold>0&&routeCost>0&&routeCost!==threshold,"positive meaningful break-even and unique cheaper path");
  const active=base.concat((routeCost<threshold?external:fixed).map(i=>optional[i]));
  const parseRoute=s=>s.split(/\s*\u2192\s*/);
  const routeOK=s=>{const vs=parseRoute(s), walk=vs.slice(1).map((v,i)=>edge(vs[i],v)); return vs[0]===start&&vs.at(-1)===start&&same(walk,active);};
  const plans=s=>s.split(" or ").map(x=>(x.match(/\b[A-F]{2}\b/g)??[]).sort().join(","));
  const expected=candidates.map(xs=>xs.map(i=>optional[i]).sort().join(","));
  return {a:T.optionWhere(q,"a",(_,i,o)=>same(o.match(/[A-F]/g)??[],odd(base))),
   b:T.optionWhere(q,"b",(_,i,o)=>same(plans(o),expected)),c:threshold,d:T.optionWhere(q,"d",(_,i,o)=>routeOK(o))};
 },
 "t3-cw4-scalar-product-separating-probe/recover-vectors-and-design-a-separating-reading/words":(q,T)=>{
  const {u,v,dirs,A0,B0,norm2}=q.params;
  const R=Math.floor(Math.sqrt(norm2)), candidates=[];
  for(let x=-R;x<=R;x++)for(let y=-R;y<=R;y++){
   const z2=norm2-x*x-y*y;
   if(z2<0)continue;
   const abs=Math.sqrt(z2);
   if(!Number.isInteger(abs))continue;
   for(const z of abs===0?[0]:[-abs,abs]){
    const row=[x,y,z];if(dot(u,row)===A0&&dot(v,row)===B0)candidates.push(row);
   }
  }
  T.require(q.course==="aa-hl"&&q.syllabus.join()==="3.13"&&!q.calculator&&q.marks===14,"strict AA HL scope");
  T.require(candidates.length===2,"exactly two vectors reconstructed from the measured data");
  const readings=dirs.map(d=>[...new Set(candidates.map(w=>dot(w,d)))].sort((a,b)=>a-b));
  const index=readings.findIndex(rs=>rs.length===2);
  T.require(index>=0&&readings[1-index].length===1,"one probe separates and the other is blind");
  const [low,high]=readings[index],e=(high-low)/2,ambiguous=low+e;
  T.require(low+(e-0.25)<high-(e-0.25)&&low+e===high-e,"strict open upper endpoint with a closed-measurement overlap at equality");
  const diff=candidates[0].map((x,i)=>x-candidates[1][i]);
  const coeff=s=>{
   if(!s.endsWith("=0$"))return null;
   const m=[...s.matchAll(/([+-]?)(\d*)([pqr])/g)];
   if(m.length!==3)return null;
   const d=[0,0,0];for(const [,sign,num,key] of m)d["pqr".indexOf(key)]=(sign==="-"?-1:1)*Number(num||1);
   return d;
  };
  return {a:T.optionWhere(q,"a",(_,i,o)=>same(terms(o).map(x=>x.join(",")),candidates.map(x=>x.join(",")))),
   b:T.optionWhere(q,"b",(_,i,o)=>{const a=sets(o);return a.length===2&&a.every((rs,i)=>same(rs,readings[i]))&&o.endsWith(index===0?"the first distinguishes.":"the second distinguishes.");}),
   c:T.optionWhere(q,"c",(_,i,o)=>o==="$0\\le e<"+e+"$"),d:ambiguous,
   e:T.optionWhere(q,"e",(_,i,o)=>{const d=coeff(o);return d&&d.every((x,i)=>x*diff[0]===d[0]*diff[i]);})};
 }
};
