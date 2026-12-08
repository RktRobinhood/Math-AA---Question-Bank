/* Independent check: compare each triple using least squares in log space. */
const K="t1-v2-sensor-log/isolate-the-wrong-exponent/table";
function fits(rows){
 const n=rows.length,x=rows.reduce((s,p)=>s+p[0],0),y=rows.reduce((s,p)=>s+p[1],0);
 const m=(n*rows.reduce((s,p)=>s+p[0]*p[1],0)-x*y)/(n*rows.reduce((s,p)=>s+p[0]**2,0)-x*x);
 const b=(y-m*x)/n;
 return {m,b,res:rows.reduce((s,p)=>s+(p[1]-m*p[0]-b)**2,0)};
}
export default {[K]:(q,T)=>{
 const s=q.params, rows=s.times.map((t,i)=>[t,Math.log(s.shown[i])]), fitsByDrop=rows.map((_,i)=>fits(rows.filter((_,j)=>i!==j)));
 const consistent=fitsByDrop.flatMap((f,i)=>f.res<1e-16?[i]:[]);
 T.require(consistent.length===1,"exactly one consistent triple");
 const i=consistent[0],f=fitsByDrop[i];
 T.require(q.course==="aa-sl"&&q.syllabus.join()==="1.1,1.7,2.9"&&q.calculator&&q.level===5,"exact scope");
 T.require(new Set(s.times.slice(1).map((t,i)=>t-s.times[i])).size>1,"unequal intervals");
 const b=Math.exp(f.b+f.m*s.times[i]);
 return {a:s.times[i],b,c:{optionValue:b>s.shown[i]?"up":"down"},d:(Math.log(s.threshold)-f.b)/f.m};
}};
