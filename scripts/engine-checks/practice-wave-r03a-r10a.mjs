export default {
  "t3-ahl-trig-symmetry/compare-heights-at-reflected-inputs/equation": (q,T) => {
    const {p,d,q:coef,angle}=q.params;
    const f=x=>p/(d+Math.sin(x))+coef/Math.cos(x);
    const delta=x=>f(x)-f(Math.PI-x);
    const value=delta(angle*Math.PI/180);
    T.require(d>1 && coef!==0 && Math.abs(Math.cos(Math.PI/2))<1e-14);
    for(const x of [Math.PI/12,Math.PI/7,Math.PI/3,Math.PI*2/3,Math.PI*10/11]) {
      T.require(T.close(delta(x)*Math.cos(x),2*coef)&&Math.abs(delta(x))>1e-8);
    }
    return {a:T.optionWhere(q,"a",v=>v==="remaining"),b:value,c:T.optionWhere(q,"c",v=>v==="no")};
  },
  "w3-functions-geometry-voronoi-added-edge/trim-old-edge-after-site-insertion/graph": (q,T) => {
    const {m,n,a,b}=q.params, A=[0,0],B=[2*m,0],C=[0,2*n],D=[a,b];
    const dist=(site,x,y)=>Math.hypot(x-site[0],y-site[1]);
    const old=(x,y)=>dist(A,x,y)-dist(B,x,y);
    const x=T.bisect(z=>old(z,0),0,2*m);
    const oldEnd=T.bisect(y=>dist(C,x,y)-dist(A,x,y),0,2*n);
    const newer=y=>dist(D,x,y)-dist(A,x,y), end=T.bisect(newer,0,oldEnd);
    T.require(T.close(oldEnd,n) && newer(0)>0 && newer(oldEnd)<0 && T.close(newer(end),0));
    T.require(T.close(old(x,end),0) && dist(C,x,end)>dist(A,x,end));
    for (const y of T.range(0,n,0.125)) {
      if (y<end-1e-8) T.require(newer(y)>0);
      if (y>end+1e-8) T.require(newer(y)<0);
    }
    return {a:x,b:end,c:T.optionWhere(q,"c",v=>v==="lower"),d:T.optionWhere(q,"d",v=>v==="d-closer")};
  },
};
