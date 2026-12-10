/* Fit both lines directly from the six point pairs, not the construction formula. */
const key="t4-v07-reverse-replay-calibration/";
const sum=a=>a.reduce((n,x)=>n+x,0);
function regress(pairs,reverse=false){
 const u=pairs.map(p=>p[reverse?0:1]),v=pairs.map(p=>p[reverse?1:0]),mu=sum(u)/u.length,mv=sum(v)/v.length;
 const grad=sum(u.map((x,i)=>(x-mu)*(v[i]-mv)))/sum(u.map(x=>(x-mu)**2));
 const b=mv-grad*mu;
 return {g:grad,b,predict:x=>grad*x+b};
}
const base=(q,T,l)=>{T.require(q.course==="aa-sl"&&q.syllabus.join()===(l===5?"4.10,4.4":"4.10")&&q.level===l&&q.calculator===(l>=4),"course and calculator scope");T.require(q.graph.points.length===q.params.pairs.length&&q.graph.functions.length===0,"scatter plot does not reveal the fit");};
export default {
  [key+"read-the-mean-score-estimate/graph"]:(q,T)=>{base(q,T,1);const {pairs,y}=q.params;return {a:regress(pairs).predict(y)};},
  [key+"find-an-x-direction-residual/graph"]:(q,T)=>{base(q,T,2);const {pairs,i}=q.params,[u,v]=pairs[i],a=regress(pairs).predict(v);return {a,b:u-a};},
  [key+"rebuild-a-centered-calibration/graph"]:(q,T)=>{base(q,T,3);const {pairs,y,delta}=q.params,l=regress(pairs);return {a:l.b,b:l.predict(y+delta)};},
  [key+"fit-and-predict-length-from-data/graph"]:(q,T)=>{base(q,T,4);const {pairs,y,delta}=q.params,l=regress(pairs);T.require(q.table.rows.length===pairs.length,"every point has a table row");return {a:l.g,b:l.predict(y+delta)};},
  [key+"diagnose-the-wrong-fit-decision/graph"]:(q,T)=>{base(q,T,5);const {pairs,y,delta,cap}=q.params,l=regress(pairs),r=regress(pairs,true),target=y+delta;const a=l.predict(target),b=(target-r.b)/r.g;T.require(a<cap&&b>cap,"the two fits actually lead to opposite decisions");return {a,b,c:cap-a};}
};
