export default {
  "t5-ext-closed-interval-extremes/endpoint-tied-extreme/equation":(q,T)=>{
    const {p,a,c}=q.params, f=x=>a*(x*x-p*p)**2+c;
    const derivative=x=>{
      const h=1e-3, centered=h=>(f(x+h)-f(x-h))/(2*h);
      return (4*centered(h/2)-centered(h))/3;
    };
    const stationaries=Array.from({length:10},(_,i)=>i+1).filter(x=>Math.abs(derivative(x))<1e-6);
    T.require(stationaries.length===1,"exactly one positive stationary point");
    const [m]=stationaries;
    const f0=f(0),b=T.bisect(x=>f(x)-f0,m,m*2);
    T.require(b>m&&Math.abs(f(b)-f0)<1e-7,"distinct endpoints tie");
    const order=Math.sign(a);
    T.require(Array.from({length:101},(_,i)=>order*(f(i*b/100)-f0)).every(y=>y<=1e-7),"tie is an actual interval extreme");
    T.require(q.calculator===false&&q.level===3&&q.marks===7,"seven exact Paper 1 marks");
    return {a:m,b:f(m),c:T.approx(b,1e-6),d:f0};
  }
};
