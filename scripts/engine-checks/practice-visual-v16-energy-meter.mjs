/* Integrate after binomial expansion; find monotone crossing by bisection. */
const key="t5-v16-course-energy-meter/";
function int(s,x){
 const {a,b,q,n}=s,m=n-1;let comb=1,v=0;
 for(let j=0;j<=m;j++){
   v+=q*comb*a**j*b**(m-j)*x**(j+1)/(j+1);
   comb*= (m-j)/(j+1);
 }
 return v;
}
function base(q,T,l){
 T.require(q.course==="aa-sl"&&q.syllabus.join()==="5.10"&&q.level===l&&q.calculator===(l>=4),"course and calculator scope");
 T.require(q.graph.alt.includes("distance")&&q.params.x>0&&q.params.x<q.params.L,"checkpoint strictly inside course");
}
export default {
 [key+"match-a-rate-to-an-antiderivative/graph"]:(q,T)=>{base(q,T,1);const s=q.params;T.require(q.stem.includes("rate"),"rate stated");const choices=q.parts[0].answer.values; const ok=choices.filter(([u,d,e])=>e-1===s.n-1&&u*e/d===s.q);T.require(ok.length===1,"exactly one rule differentiates to the rate");return {a:{optionValue:ok[0]}};},
 [key+"reverse-the-chain-in-the-rate/graph"]:(q,T)=>{base(q,T,2);const s=q.params;
   return {a:int(s,1)/((s.a+s.b)**s.n-s.b**s.n)};},
 [key+"use-the-start-to-fix-the-meter/graph"]:(q,T)=>{base(q,T,3);const s=q.params;
   return {a:s.H+int(s,-s.b/s.a),b:s.H+int(s,s.x)};},
 [key+"find-first-crossing-of-the-meter-target/graph"]:(q,T)=>{base(q,T,4);const s=q.params,a=int(s,s.L), target=a*s.ratio[0]/s.ratio[1];
   let lo=0,hi=s.L;
   for(let i=0;i<60;i++){let m=(lo+hi)/2;if(int(s,m)<target)lo=m;else hi=m;}
   T.require(lo>0&&hi<s.L,"unique crossing is on the course");
   return {a,b:(lo+hi)/2};},
 [key+"compare-meters-with-the-same-finish/graph"]:(q,T)=>{base(q,T,5);const s=q.params,a=int(s,s.L)/s.L, v=s.H+int(s,s.x), steady=s.H+a*s.x;
   const [b,c]=s.swap?[steady,v]:[v,steady];
   T.require(steady>v&&Math.abs(v-s.k)>0.1&&Math.abs(steady-s.k)>0.1,"strictly distinguishable interior readings");
   T.require([b,c].every(x=>(Number(x.toPrecision(3))>=s.k)===(x>=s.k)),"rounded display preserves the decision");
   const id=b>=s.k?c>=s.k?"both":"A":c>=s.k?"B":"neither";
   return {a,b,c,d:{optionValue:id}};}
};
