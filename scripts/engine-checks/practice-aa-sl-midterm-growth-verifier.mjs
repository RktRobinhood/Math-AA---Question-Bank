/* Recover the model from the marked chart; use numerical inversion and bound enumeration for applied questions. */
function verify(q,T){
  const graph=q.graph,{log,d,j,minimum,stepcap}=q.params;
  const [a,z]=graph.asymptotes,c=log?a.x:a.y,p=graph.points;
  const h=log?p[0].y:p[0].x;
  const b=(log?p[1].x:p[1].y)-c;
  T.require(q.course==="aa-sl"&&q.calculator===(q.level>=4)&&p.length===3&&a&&z===undefined&&b>1,"appropriate AA SL chart with tool use only in higher bands");
  const f=t=>c+b**(t-h);
  T.require(p.every(v=>Math.abs((log?v.x:v.y)-f(log?v.y:v.x))<1e-10),"marked data match an invertible chart");
  const w=f(h+d);
  const inverse=(fun,target)=>{let l=-100,r=100;for(let i=0;i<80;i++){const m=(l+r)/2;if(fun(m)<target)l=m;else r=m;}return (l+r)/2;};
  const scan=Array.from({length:51},(_,i)=>i-10);
  if(q.level===1)return {a:log?h+d:w,b:c};
  if(q.level===2)return {a:log?h+d:w,b:log?f(h+1):h};
  if(q.level===3)return {a:c,b,c:f(h+3+j)};
  const first=inverse(f,minimum),dF=t=>f(t+1)-f(t);
  const low=scan.find(t=>f(t)>=minimum);
  T.require(Math.floor(first)<low&&Math.ceil(first)===low,"equality setting lies strictly between allowed integers");
  if(q.level===4)return {a:c,b,c:first,d:low};
  const last=inverse(dF,stepcap),ok=scan.filter(t=>dF(t)<=stepcap&&f(t)>=minimum);
  T.require(ok.length>=3&&last>first&&ok.every((v,i)=>!i||v===ok[i-1]+1),"nontrivial connected set of allowed whole settings");
  return {a:c,b,c:first,d:last,e:ok.length};
}
export default {
  "fn-midterm-growth-readback/read-the-growth-chart/graph": verify,
  "fn-midterm-growth-readback/read-the-log-chart/graph": verify,
  "fn-midterm-growth-readback/reverse-a-marked-reading/graph": verify,
  "fn-midterm-growth-readback/read-back-a-log-setting/graph": verify,
  "fn-midterm-growth-readback/recover-a-growth-rule/graph": verify,
  "fn-midterm-growth-readback/recover-a-log-rule/graph": verify,
  "fn-midterm-growth-readback/choose-the-first-calibrated-setting/graph": verify,
  "fn-midterm-growth-readback/limit-the-next-step-increase/graph": verify
};
