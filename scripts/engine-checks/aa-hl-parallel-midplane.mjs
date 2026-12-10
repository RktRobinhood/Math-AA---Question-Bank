export default {
  "t3-ahl-line-plane/between-parallel-planes/equation":(q,T)=>{
    const {b,c,left,right,y,z,initial}=q.params, norm=Math.hypot(1,b,c);
    const signed=x=>[(x+b*y+c*z-left)/norm,(x+b*y+c*z-right)/norm];
    const endpoints=signed(initial);
    const x=T.bisect(x=>Math.abs(signed(x)[0])-Math.abs(signed(x)[1]),left-b*y-c*z,right-b*y-c*z,80);
    const [l,r]=signed(x);
    const dist=Math.abs(endpoints[0]-l);
    T.require(endpoints[0]>0&&endpoints[1]<0&&T.close(l,-r)&&dist>0&&dist<Math.abs(initial-x),"P is inside the slab and moving along x is longer than moving in the normal direction");
    return {a:Math.abs(l-r),b:T.approx(x,1e-8),c:dist,d:T.option("normal")};
  }
};
