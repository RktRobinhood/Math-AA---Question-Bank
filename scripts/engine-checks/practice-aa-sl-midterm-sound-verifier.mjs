/* Read the published input cases and calculate meter readings independently. */
function verify(q,T){
  const {p,q:r,swap,n,a,b,m,h}=q.params;
  const meter=I=>10*Math.log(I/1e-12)/Math.LN10;
  const u=10**(-n),x=swap?r:p;
  T.require(q.course==="aa-sl"&&q.calculator===(q.level===4)&&q.table.rows.length===2,"course, mode, and two usable table rows");
  if(q.level===1)return {a:meter(10**(x-12)),b:meter(10**(r-12))-meter(10**(p-12))};
  if(q.level===2)return {a:10**x,b:10**r/10**p};
  if(q.level===3)return {a:(a*10**m*u)/(a*u),b:meter(a*10**m*u)-meter(a*u),c:meter(a*10**(m+p)*u)-meter(a*10**m*u)};
  if(q.level===4){const A=a*u,B=h*u,total=A+B;return {a:total,b:meter(total),c:meter(total)-meter(A)};}
  const limit=10*(13-n),max=1e-12*Math.exp(limit*Math.LN10/10);
  const hits=Array.from({length:10},(_,i)=>i).filter(i=>meter(a*u+i*b*u)<=limit+1e-8);
  const count=hits.at(-1),excess=(a+(count+1)*b)*u-max;
  T.require(count>=1&&excess>0&&q.parts[0].answer.tolerance<0.01*max,"discrete boundary and small-answer marking");
  return {a:max,b:max-a*u,c:count,d:excess};
}
export default {"t1-midterm-sound-meter/read-a-sound-meter/table": verify,
"t1-midterm-sound-meter/recover-a-test-intensity-ratio/table": verify,
"t1-midterm-sound-meter/compare-two-intensities/table": verify,
"t1-midterm-sound-meter/combine-two-intensities/table": verify,
"t1-midterm-sound-meter/choose-how-many-speakers/table": verify};
