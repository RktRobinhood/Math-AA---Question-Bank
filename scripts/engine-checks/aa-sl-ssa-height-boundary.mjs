export default {
  "t3-ambiguous-case/triangle-count-threshold/words": q => {
    const {k,off,far}=q.params;
    const c=[Math.sqrt(3)*k,k], b=2*k;
    const rayHits=r=>{
      // Intersect a circle centered on C with the horizontal positive half-line.
      const discriminant=(2*c[0])**2-4*(b**2-r**2);
      if(discriminant< -1e-8)return 0;
      if(Math.abs(discriminant)<1e-8)return c[0]>0?1:0;
      const d=Math.sqrt(discriminant)/2;
      return [c[0]-d,c[0]+d].filter(x=>x>1e-8).length;
    };
    return {a:c[1],b:rayHits(k-off),c:rayHits(k),d:rayHits(k+off),e:rayHits(b+far)};
  }
};
