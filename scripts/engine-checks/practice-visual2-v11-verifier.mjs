const K="t5-v2-scoring-ring/";
const x=(s,u)=>{const w=u-s.t-2;return s.A*(w**3-3*w)/2;};
const edge=(s,u)=>Math.sqrt(s.d*s.d+x(s,u)**2)+s.p;
const range=(s,a,b)=>Array.from({length:601},(_,i)=>a+(b-a)*i/600+s.t);
function basic(q,T,n){T.require(q.course==="ai-sl"&&q.calculator===(n!==3)&&q.level===n&&q.graph.shapes.some(x=>x.type==="circle"),"AI SL calculator and complete board");return q.params;}
export default {
 [K+"read-score-from-disc/graph"]:(q,T)=>{const s=basic(q,T,1);return {a:{optionValue:Math.hypot(s.x,s.d)+s.p<s.R?15:10}};},
 [K+"compute-ring-clearance/graph"]:(q,T)=>{const s=basic(q,T,2),a=Math.hypot(s.x,s.d);return {a,b:Math.floor(a+s.p)+1};},
 [K+"find-and-classify-local-offsets/graph"]:(q,T)=>{const s=basic(q,T,3),us=range(s,.5,3.5);return {a:us.reduce((a,b)=>x(s,b)>x(s,a)?b:a),b:Math.min(...us.map(u=>x(s,u)))};},
 [K+"compare-ring-with-farthest-edge/graph"]:(q,T)=>{const s=basic(q,T,4),b=Math.max(...range(s,s.a,s.b).map(u=>edge(s,u)));return {a:edge(s,s.t+s.a),b,c:Math.floor(b)+1};},
 [K+"expose-isolated-failing-settings/graph"]:(q,T)=>{
  const s=basic(q,T,5),us=range(s,.5,3.5),cross=[];
  for(let i=1;i<us.length;i++) if((edge(s,us[i-1])<s.small)!==(edge(s,us[i])<s.small)){
    let a=us[i-1],b=us[i];
    const below=edge(s,a)<s.small;
    for(let j=0;j<52;j++){const m=(a+b)/2;if((edge(s,m)<s.small)===below)a=m;else b=m;}
    cross.push((a+b)/2);
  }
  const touch=us.filter(u=>edge(s,u)>=s.R-1e-8);
  T.require(cross.length===4&&touch.length===2,"four crossings close to two touch settings");
  return {a:s.rev?cross[3]:cross[0],b:touch.length,c:touch[0]};
 }
};
