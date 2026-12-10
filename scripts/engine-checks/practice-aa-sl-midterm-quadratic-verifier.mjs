/* Independent graph reconstruction and numeric interval intersection. */
function verify(q,T){
  const graph=q.graph,p=graph.points;
  const [lo,hi]=[p[0].x,p[1].x],v=p[2].x,k=p[2].y,a=k/((v-lo)*(v-hi));
  const f=x=>a*(x-lo)*(x-hi);
  T.require(q.course==="aa-sl"&&!q.calculator&&lo<v&&v<hi&&a<0&&p.every(p=>Math.abs(p.y-f(p.x))<1e-8),"original graph and all marked coordinates agree");
  if(q.level===1)return {a:lo,b:k};
  if(q.level===2)return {a:lo,b:hi,c:a};
  if(q.level===3)return {a:k,b:f(p[3].x),c:T.optionWhere(q,"c",([K,B,A])=>[lo,hi,v].every(x=>Math.abs(K+B*x+A*x*x-f(x))<1e-8))};
  const solve=(fn,left,right,threshold,increasing)=>{let l=left,r=right;for(let i=0;i<60;i++){const m=(l+r)/2;if((fn(m)<threshold)===increasing)l=m;else r=m;}return (l+r)/2;};
  const {need,c,c2}=q.params;
  const fa=solve(f,lo,v,need,true),fb=solve(f,v,hi,need,false);
  if(q.level===4)return {a:lo,b:hi,c:a,d:fb-fa};
  const other=x=>c2-(x-c)**2;
  const ga=solve(other,c-20,c,need,true),gb=solve(other,c,c+20,need,false);
  const x=Math.max(fa,ga),y=Math.min(fb,gb);
  T.require(y>x,"nonempty overlapping opening");
  return {a:v,b:a,c:fb-fa,d:x,e:y-x};
}
export default {
  "fn-midterm-quadratic-profile/read-the-floor-crossings/graph": verify,
  "fn-midterm-quadratic-profile/connect-the-two-quadratic-forms/graph": verify,
  "fn-midterm-quadratic-profile/check-two-records-of-the-profile/graph": verify,
  "fn-midterm-quadratic-profile/check-the-width-at-a-marked-height/graph": verify,
  "fn-midterm-quadratic-profile/find-the-shared-access-width/graph": verify
};
