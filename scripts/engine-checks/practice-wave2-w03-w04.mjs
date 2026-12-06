const count = a => a.reduce((x,y)=>x+y,0);
function outcomes(p,n,predicate) {
  let total=0;
  for (let mask=0;mask<2**n;mask++) {
    const a=Array.from({length:n},(_,i)=>(mask>>i)&1);
    const k=count(a);
    if(predicate(a)) total+=p**k*(1-p)**(n-k);
  }
  return total;
}
export default {
  "t4-ai-critical-region/extra-trial-only-when-the-decision-is-open/words": (q,T) => {
    const {a,d,ac,bc}=q.params,p=a/d,h=1-p;
    const take=a=>count(a.slice(0,4))===2;
    const decide=a=>count(a.slice(0,4))>=3 || (take(a)&&a[4]===1);
    T.require(outcomes(p,5,a=>decide(a)!==(count(a)>=3))===0);
    const alpha=outcomes(p,5,decide), beta=outcomes(h,5,a=>!decide(a));
    const fixed=outcomes(p,4,a=>count(a)>=2);
    T.require(alpha<=ac/1000 && beta<=bc/1000 && fixed>ac/1000 && fixed>bc/1000);
    T.require(![0,1,2,3,4,5].some(c=>outcomes(p,4,a=>count(a)>=c)<=ac/1000 &&
      outcomes(h,4,a=>count(a)<c)<=bc/1000));
    return {a:p,b:fixed,c:T.optionWhere(q,"c",v=>v==="limits"),d:T.optionWhere(q,"d",v=>v==="tie"),
      e:alpha,f:beta,g:4+outcomes(p,4,take)};
  },
  "t3-ambiguous-case/choose-a-measurement-to-distinguish-two-triangles/equation": (q,T) => {
    const {d,h,r,isNear}=q.params;
    const roots=[];
    for(let x=1;x<=d+r;x++) if((x-d)**2+h*h===r*r) roots.push(x);
    T.require(roots.length===2);
    const [a,b]=roots, s=x=>Math.sin(Math.acos((x-d)/r));
    T.require(T.close(s(a),s(b)) && a*h/2<d*h/2 && b*h/2>d*h/2);
    return {a,b,c:s(a),d:T.optionWhere(q,"d",v=>v==="area"),e:isNear?a:b};
  },
};
