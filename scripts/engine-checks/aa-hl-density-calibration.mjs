export default {
  "t4-ahl-continuous-rv/fit-linear-density-to-reported-mean/equation":(q,T)=>{
    const {n,k}=q.params;
    const mu=n*(12+k)/24;
    // Solve using endpoint heights, not the generator's coefficient equations:
    // The total area fixes the sum and the centroid fixes their ratio.
    const bottom=(4*n-6*mu)/(n*n);
    const top=2/n-bottom;
    const slope=(top-bottom)/n;
    const mid=(top+bottom)/2;
    const rightArea=(mid+top)*n/4;
    T.require(bottom>0&&top>0,"density is positive throughout support");
    T.require(Math.abs((bottom+top)*n/2-1)<1e-12,"normalization");
    T.require(Math.abs(n*(bottom+2*top)/(3*(bottom+top))-mu)<1e-12,"centroid matches reported mean");
    T.require(Math.sign(rightArea-.5)===Math.sign(mu-n/2),"tail area coheres with skew direction");
    return {a:slope,b:bottom,c:rightArea};
  }
};
