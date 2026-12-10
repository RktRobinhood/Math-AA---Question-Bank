/* Independent coordinate, signed-area and identifiability checks. */
export default {
  "t3-cw5-affine-print-audit/reconstruct-print-map-with-incomplete-measurements/table":(q,T)=>{
    const {mode,axis,p,q:r,s,t,u,v,det,reading,missing,alt}=q.params;
    const B=[s+2*p,t+2*r],D=[s+p+2*u,t+r+2*v];
    const signedArea=((B[0]-s)*(D[1]-t)-(B[1]-t)*(D[0]-s))/2;
    const determinant=signedArea/2, givenIndex=axis==="x"?0:1, missingIndex=1-givenIndex;
    const candidates=T.range(-20,20).map(value=>axis==="x"?[u,value]:[value,v]);
    const fixed=candidates.filter(([a,b])=>p*b-r*a===determinant);
    const opposing=candidates.filter(([a,b])=>p*b-r*a===-determinant);
    T.require(q.course==="ai-hl"&&q.syllabus.join()==="3.9,1.14"&&q.calculator&&q.marks===13,"exact AI HL scope and marks");
    T.require(D[givenIndex]===reading&&D[missingIndex]===missing&&determinant===det,"coordinates reproduce signed printed area and reported axis");
    T.require((axis==="x"?p:r)!==0&&fixed.length===1&&fixed[0].join()===[u,v].join(),"determinant and reported axis identify one matrix");
    T.require(det===0?mode==="zero-area":opposing.length===1&&opposing[0][missingIndex]!==fixed[0][missingIndex],"unsigned nonzero area admits a distinct opposite-sign witness");
    let last;
    if(mode==="zero-area"){
      T.require((B[0]-s)*(D[1]-t)===(B[1]-t)*(D[0]-s),"independent collinearity check in the collapsed triangle");
      last=T.option("line");
    }else if(mode==="missing-orientation"){
      const otherD=missingIndex===0?s+p+2*opposing[0][0]:t+r+2*opposing[0][1];
      T.require(otherD===alt&&otherD!==missing,"opposite orientation changes the unmeasured coordinate");
      last=otherD;
    }else if(mode==="axis-consistent"||mode==="axis-conflict"){
      T.require([0,1,-1].every(k=>p*(v+k*r)-r*(u+k*p)===det&&s+3*p===B[0]+p),"even with area fixed, the on-axis measurement cannot resolve the second column");
      last=T.option(mode==="axis-consistent"?"redundant":"conflict");
    }else last=T.option("missing");
    return {a:(B[0]-s)/2,b:T.option("det"),c:determinant,d:axis==="x"?fixed[0][0]:fixed[0][1],e:D[missingIndex],f:last};
  }
};
