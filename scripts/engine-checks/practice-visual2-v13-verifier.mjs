const K="t5-v2-green-windows/";
const derivative=(s,c)=>x=>x*(3*s.a*x-6*s.a*s.b)+c;
function read(q,T,l){
 const s=q.params;
 T.require(q.course==="ai-sl"&&q.syllabus.join()==="5.3"&&q.level===l&&q.calculator===(l>=4),"course, level and calculator");
 const bars=q.graph.shapes.filter(x=>x.type==="line").map(x=>[x.from[0],x.to[0]]);
 T.require(bars.length===2&&bars[0][1]<bars[1][0]&&bars[0][0]<bars[0][1]&&bars[1][0]<bars[1][1],"disjoint increasing checked intervals");
 T.require(JSON.stringify(bars)===JSON.stringify([[s.start,s.L],[s.R,s.end]]),"diagram geometry");
 return {s,bars};
}
function sample(bars){return bars.flatMap(([l,r])=>Array.from({length:101},(_,i)=>l+(r-l)*i/100));}
function min(s,c,bars){return Math.min(...sample(bars).map(derivative(s,c)));}
function first(s,bars){
 const base=min(s,0,bars);
 return Math.round(-base);
}
export default {
 [K+"read-unchecked-gap/graph"]:(q,T)=>{const {bars}=read(q,T,1);const [[a,L],[R,b]]=bars; return {a:[R-L,L-a,b-R,L-a+b-R][q.params.mode]};},
 [K+"gradient-at-marked-boundary/graph"]:(q,T)=>{const {s,bars}=read(q,T,2);return {a:derivative(s,s.c)(s.left?bars[0][1]:bars[1][0])};},
 [K+"recover-control-from-gradient/graph"]:(q,T)=>{
  const {s,bars}=read(q,T,3),x=s.left?bars[0][1]:bars[1][0],y=s.left?bars[1][0]:bars[0][1];
  const found=Array.from({length:101},(_,i)=>i).filter(c=>derivative(s,c)(x)===s.g);
  T.require(found.length===1,"coefficient determined by one gradient");return {a:found[0],b:derivative(s,found[0])(y)};
 },
 [K+"audit-continuous-gradient-rule/graph"]:(q,T)=>{
  const {s,bars}=read(q,T,4),m=min(s,s.c,bars),delta=Array.from({length:20},(_,i)=>i).find(i=>min(s,s.c+i,bars)>=0);
  T.require(delta!==undefined,"small whole-number correction exists");return {a:m,b:delta};
 },
 [K+"design-two-check-windows/graph"]:(q,T)=>{
  const {s,bars}=read(q,T,5);
  if(s.mode==="threshold"){
   const c=first(s,bars), full=first(s,[[bars[0][0],s.b],[s.b,bars[1][1]]]);
   T.require(min(s,c,bars)===0&&min(s,c-1,bars)<0&&full>c,"threshold tight, and gap matters");
   return {a:c,b:full-c};
  }
  const zeros=Array.from({length:s.end+1},(_,i)=>i).filter(x=>derivative(s,s.c)(x)===0);
  const [[a,L],[R,b]]=bars;
  const plans=s.left?[[[a,L-1],[R,b]],[[a,L],[R+1,b]],[[a,L+1],[R,b]]]:[[[a,L],[R+1,b]],[[a,L-1],[R,b]],[[a,L],[R-1,b]]];
  const wins=plans.map((p,i)=>min(s,s.c,p)>=0?i:-1).filter(i=>i>=0);
  T.require(zeros.length===2&&wins.length===1&&min(s,s.c,bars)<0,"one move repairs an actual failing plan");
  return {a:zeros[0],b:zeros[1],c:{optionValue:wins[0]}};
 }
};
