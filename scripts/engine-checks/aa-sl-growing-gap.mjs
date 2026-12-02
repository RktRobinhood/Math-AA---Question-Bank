export default{
 "t5-increasing-decreasing/two-rising-levels-gap/equation":(q,T)=>{
  const {h,k,v,b,d,n}=q.params;
  const A=t=>-k*t*t+(v+2*k*h)*t+b+d,B=t=>v*t+b,G=t=>A(t)-B(t);
  const midDerivative=(f,t)=>(f(t+.25)-f(t-.25))/.5;
  const grid=Array.from({length:8*h+1},(_,i)=>i/4);
  const max=grid.reduce((a,t)=>G(t)>G(a)?t:a);
  T.require(grid.every(x=>G(x)>0&&midDerivative(A,x)>0&&midDerivative(B,x)>0),"A stays above B, and both volumes rise on the stated interval");
  T.require(grid.filter(t=>G(t)===G(max)).length===1&&max>0&&max<2*h,"unique interior maximum difference");
  T.require(midDerivative(G,n)>0&&midDerivative(G,h+1)<0&&midDerivative(A,h+1)<midDerivative(B,h+1),"the gap initially grows, then shrinks even while A grows");
  return {a:midDerivative(G,n),b:max,c:G(max),d:{optionValue:"smaller-gap"}};
 }
};
