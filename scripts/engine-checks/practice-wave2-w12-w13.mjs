export default {
  "t1-log-laws/reject-an-invalid-unknown-logarithm-base/equation":(q,T)=>{
    const {u,v}=q.params,r=u/v;
    const disc=Math.max(0,(1+r)**2-4*r);
    const roots=[(1+r+Math.sqrt(disc))/2,(1+r-Math.sqrt(disc))/2];
    const valid=roots.filter(x=>x>1e-10 && Math.abs(x-1)>1e-10 && (1+r)*x-r>0 && T.close(Math.log((1+r)*x-r)/Math.log(x),2));
    const other=T.close(roots[0],1)?roots[1]:roots[0];
    T.require(valid.length<=1);
    return {a:T.optionWhere(q,"a",v=>v==="domain"),b:other,c:valid.length,d:T.optionWhere(q,"d",v=>v==="positive-not-one")};
  },
  "t3-ahl-line-plane/use-line-angle-to-check-a-forward-ray-and-bounded-panel/equation":(q,T)=>{
    const p=q.params, s=p.p/p.hyp, H=Math.hypot(p.a,p.b);
    const k=Math.sign(p.z-p.pz)*Math.sqrt(s*s*H*H/(1-s*s));
    const lambda=(p.z-p.pz)/k,x=p.px+p.a*lambda,y=p.py+p.b*lambda;
    const eps=1e-8, le=(a,b)=>a<=b+eps, eq=(a,b)=>Math.abs(a-b)<eps;
    const [xl,xh,yl,yh]=[p.xlow,p.xhigh,p.ylow,p.yhigh].map(v=>v/p.den);
    const inside=le(xl,x)&&le(x,xh)&&le(yl,y)&&le(y,yh);
    const found=inside?(eq(x,xl)||eq(x,xh)||eq(y,yl)||eq(y,yh)?"boundary":"interior"):"miss";
    T.require(lambda>0&&T.close(p.pz+lambda*k,p.z)&&xl<xh&&yl<yh);
    return {a:Math.abs(k),b:k,c:lambda,d:x,e:y,f:T.optionWhere(q,"f",v=>v===found)};
  },
};
