export default {
  "t4-binomial/least-trials-for-at-least-two-successes/words":(q,T)=>{
    const {p,limit}=q.params;
    // Probability mass flows between the zero, one and at-least-two states.
    let zero=1,one=0,two=0,previous=0,n=0;
    while(two<=limit&&n<100) {
      previous=two;
      [zero,one,two]=[zero*(1-p),zero*p+one*(1-p),two+one*p];
      n++;
    }
    T.require(n<100&&previous<=limit&&two>limit&&T.close(zero+one+two,1));
    return {a:T.optionWhere(q,"a",v=>v==="zero-and-one"),b:n,c:previous,d:two,e:T.optionWhere(q,"e",v=>v==="monotone")};
  },
  "t5-ai-trapezoidal/cancellation-of-trapezoidal-error/equation":(q,T)=>{
    const {center,b,k,L,R}=q.params;
    const f=x=>T.poly([b,0,0,k],x-center);
    // Area under a line through the measured endpoints, computed by quadrature.
    const chord=(l,r)=>T.integrate(x=>f(l)+(f(r)-f(l))*(x-l)/(r-l),l,r,8);
    const I=(l,r)=>T.integrate(f,l,r,24);
    const a=chord(center-1,center), bb=chord(center,center+1), c=I(center-1,center), d=I(center,center+1);
    const f2=T.range(L,R-1).reduce((sum,x)=>sum+chord(x,x+1),0), g=I(L,R);
    T.require(f(L)>0&&f(R)>0&&Math.abs(a-c)>0.1&&T.close(a+bb,c+d));
    T.require((a-c)*(bb-d)<0&&Math.abs(f2-g)>0.5);
    return {a,b:bb,c,d,e:T.optionWhere(q,"e",v=>v==="exact"),f:f2,g,h:T.optionWhere(q,"h",v=>v==="extra")};
  },
};
