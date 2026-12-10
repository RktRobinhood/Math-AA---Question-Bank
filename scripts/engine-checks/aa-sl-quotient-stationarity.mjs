export default {
  "t5-ext-stationary-conditions/two-from-stationary-point/equation":(q,T)=>{
    const {p,c,k}=q.params;
    const den=x=>x*x+c;
    const close=(x,y)=>Math.abs(x-y)<1e-8;
    const d=(fn,x,h=1/16)=>(fn(x+h)-fn(x-h))/(2*h);
    // Compute the symmetric secant from function values. Clearing its
    // denominator gives a polynomial in h²; eliminate the h² term.
    const secant=(a,b,x,h)=>d(u=>(a*u+b)/den(u),x,h)*den(x+h)*den(x-h);
    const s0=(a,b,x)=>(4*secant(a,b,x,1/8)-secant(a,b,x,1/4))/3;
    const B=A=>k*den(p)-A*p;
    const findA=Array.from({length:101},(_,i)=>i-50).filter(A=>close(s0(A,B(A),p),0));
    T.require(findA.length===1,"stationary point and value fix both coefficients");
    const [a]=findA,b=B(a);
    const f=x=>(a*x+b)/den(x);
    const roots=Array.from({length:41},(_,i)=>i-20).filter(x=>close(s0(a,b,x),0));
    T.require(roots.length===2&&roots.includes(p),"exactly two integer stationary roots");
    const other=roots.find(x=>x!==p),before=d(f,other-0.25),after=d(f,other+0.25);
    T.require(before*after<0,"other stationary point is an extremum");
    T.require(close(f(p),k)&&c>0&&q.calculator===false&&q.marks===7,"verified point, domain, paper and marks");
    return {a,b,c:other,d:T.option(before<0?"min":"max")};
  }
};
