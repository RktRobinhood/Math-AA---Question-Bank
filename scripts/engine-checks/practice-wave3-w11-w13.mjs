export default {
  "t3-wave3-rail-cable-choice/compare-rail-sockets/words":(q,T)=>{
    const {mode,A,B,d,x,y,budget}=q.params;
    const squared=(u,v)=>u.reduce((s,n,i)=>s+(n-v[i])**2,0);
    const a=[0,A[0],A[1]], b=[d,-B[0],B[1]], rail=t=>[t,0,0];
    const dist=(u,v)=>Math.sqrt(squared(u,v));
    const u=dist(a,rail(0)),v=dist(b,rail(d));
    const m=-(u+v)/d,c=-u/m;
    const L=t=>dist(a,rail(t))+dist(b,rail(t));
    T.require(q.calculator&&q.marks===13&&/^ai-/.test(q.course)&&c>0&&c<d,"AI Challenge and interior ideal point");
    T.require(L(c)<=L(c-.01)&&L(c)<=L(c+.01)&&L(c)<=Math.min(L(x),L(y)),"straight route is shorter than neighbouring or fixed sockets");
    if(mode==="reverse"){
      const below=(d-c)*u/c;
      T.require(c===Math.round(c)&&Math.abs(below-v)<1e-8,"reverse socket recovers correct offset");
      return {a:u,b:-u/c,c:below,d:Math.sqrt(below**2-B[0]**2),e:L(c)};
    }
    const l=L(x),r=L(y),closer=Math.abs(x-c)<Math.abs(y-c);
    const key=l<=budget?(r<=budget?"both":"left"):(r<=budget?"right":"none");
    const contradiction=closer!==(l<r);
    const condition=mode==="audit"?true:mode==="both"||mode==="none"?key===mode:
      (key==="left"||key==="right")&&contradiction===(mode==="far");
    T.require(condition&&x<c&&y>c&&Math.min(Math.abs(l-budget),Math.abs(r-budget))>.05,"both sides and deliberate budget decision without rounding ambiguity");
    return {a:u,b:v,c:m,d:c,e:l,f:T.optionWhere(q,"f",x=>x===(mode==="audit"?(contradiction?"yes":"no"):key))};
  },
  "t1-wave3-withdrawal-two-reserves/compare-maximal-withdrawals/words":(q,T)=>{
    const {p,q:initB,m,s,n,R,target,j,mode}=q.params;
    const before=(init,i,yrs,w=0)=>{let value=init;for(let t=1;t<=yrs;t++){value+=value*m[i]/100;if(t===s)value-=w;}return value;};
    const plans=[p,initB].map((init,i)=>{
      const legal=w=>before(init,i,s,w)>=R-1e-9&&before(init,i,n,w)>=target-1e-9;
      let low=-1,high=Math.ceil(before(init,i,s))+1;
      while(high-low>1){const mid=Math.floor((high+low)/2);if(legal(mid))low=mid;else high=mid;}
      T.require((low<0?!legal(0):legal(low))&&!legal(low+1),"last allowed whole withdrawal and next one fail");
      return low;
    });
    const [a,b]=plans;
    const expected=a<0?(b<0?"neither":"onlyB"):(b<0?"onlyA":a===b?"both":a>b?"A":"B");
    T.require(q.calculator&&q.marks===13&&/^aa-/.test(q.course)&&n>s&&expected===mode,"AA calculator and exact reserve class");
    const diff=t=>p*Math.exp(t*Math.log1p(m[0]/100))-initB*Math.exp(t*Math.log1p(m[1]/100));
    let lo=0,hi=n;
    T.require(diff(lo)>0&&diff(hi)<0,"one interior crossover in annual-model span");
    for(let i=0;i<60;i++){const mid=(lo+hi)/2;if(diff(mid)>0)lo=mid;else hi=mid;}
    return {a:before(p,0,s),b:(lo+hi)/2,c:before(initB,1,n)-before(initB,1,n,100),d:plans[j]<0?before(p,0,n):plans[j],e:T.optionWhere(q,"e",x=>x===expected)};
  },
};
