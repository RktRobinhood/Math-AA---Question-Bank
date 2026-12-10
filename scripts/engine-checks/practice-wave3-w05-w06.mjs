// Independently enumerate feasible frequency tables and integrate using an expanded polynomial in t.
export default {
  "t4-wave3-frequency-audit/recover-sharp-count-bounds-from-mean-and-median/table": (q,T) => {
    const {mode,n,f,scores,total,lower,claim}=q.params, good=[];
    for (let x=1;x<n-f-1;x++) for (let y=1;y<n-f-x;y++) {
      const row=[f,x,y,n-f-x-y];
      const data=scores.flatMap((score,i)=>Array(row[i]).fill(score));
      if (T.sum(data)!==total || T.median(data)!==scores[2]) continue;
      const count=data.filter(x=>lower?x<scores[2]:x>=scores[2]).length;
      good.push({row,count});
    }
    const min=Math.min(...good.map(x=>x.count)), max=Math.max(...good.map(x=>x.count));
    T.require(q.marks===13 && q.calculator && good.length>=3, "AI calculator scope and nontrivial range of feasible tables");
    T.require(good.every(t=>t.row[3]-t.row[1]===good[0].row[3]-good[0].row[1]), "same count difference in every feasible table");
    T.require(new Set(good.map(t=>t.count)).size===max-min+1,"every integer between the attainable extremes is possible");
    let end;
    if (mode==="largest-threshold") end=min;
    else if (mode==="exact-tally") {
      const matches=good.filter(x=>x.count===claim);
      T.require(matches.length===1 && claim>min && claim<max,"inverse report selects exactly one table");
      end=matches[0].row[3];
    } else {
      const meets=good.filter(x=>x.count>=claim).length;
      const correct=meets===good.length?"guaranteed":meets===0?"impossible":"possible";
      T.require(correct===mode,"intentional verdict");
      end=T.optionWhere(q,"e",x=>x===correct);
    }
    return {a:total,b:good[0].row[3]-good[0].row[1],c:min,d:max,e:end};
  },
  "t5-wave3-compare-two-peaks/compare-peaks-with-signed-accumulation/equation": (q,T) => {
    const {mode,a,b,s,start,end,k,outerNumerator,innerNumerator,localNumerator,lowerNumerator,upperNumerator}=q.params;
    const c=(a+b)/2;
    const cp=(scale,m)=>[-scale,scale*(a+m+b),-scale*(a*m+a*b+b*m),scale*a*b*m];
    const gain=(scale,m,l,r)=> {
      const [v,w,x,y]=cp(scale,m);
      const H=t=>v*t**4/4+w*t**3/3+x*t*t/2+y*t;
      return H(r)-H(l);
    };
    const rate=(scale,m,t)=>T.poly(cp(scale,m),t);
    // Difference is linear in m. Use integrated basis functions to reconstruct it.
    const sigma = (l,r) => gain(1,c-1,l,r)-gain(1,c,l,r);
    const outer=outerNumerator/3, base=sigma(a,b), inner=sigma(c-s/2,c+s/2);
    T.require(q.marks===13 && !q.calculator && a<c && c<b, "AA non-calculator scope and marks");
    const testm=c+0.125;
    const sample=[(start+a)/2,(a+testm)/2,(testm+b)/2,(b+end)/2];
    T.require(sample.map(t=>Math.sign(rate(1,testm,t))).join(",")==="1,-1,1,-1","two peaks and neither endpoint can be greatest");
    const aOut=T.optionWhere(q,"a",x=>x==="peaks");
    if (mode==="identify" || mode==="incompatible") {
      const H=outer/base, innerExpected=inner*H, agrees=T.close(innerExpected,innerNumerator/48);
      T.require(agrees === (mode==="identify"), "intentional compatible or inconsistent measurements");
      const d=T.optionWhere(q,"d",x=>x===(agrees?"agree":"bad"));
      if (!agrees) return {a:aOut,b:base,c:H,d,e:innerExpected};
      const h=c-s/2, R=localNumerator/16;
      // Along the outer-report constraint, evaluate independent k=1 and k=2 models.
      const r1=rate(1,c-H,h),r2=rate(2,c-H/2,h);
      const recovered=1+(R-r1)/(r2-r1), m=c-H/recovered;
      T.require(recovered>0 && m>a && m<b && T.close(gain(recovered,m,a,b),outer)
        && T.close(gain(recovered,m,c-s/2,c+s/2),innerNumerator/48),"local reading identifies one compatible model");
      return {a:aOut,b:base,c:H,d,e:recovered,f:m};
    }
    const K=base*k, min=lowerNumerator/3, max=upperNumerator/3, mLo=c-max/K, mHi=c-min/K;
    T.require(mLo>a && mHi<b && T.close(gain(k,mLo,a,b),max) && T.close(gain(k,mHi,a,b),min),"reported bounds invert to valid interior parameters");
    const label=min===0&&max===0?"tie":max<0?"left-only":min>0?"right-only":max===0?"touch-left":min===0?"touch-right":"straddle";
    T.require(label===mode,"intentional signed interval");
    return {a:aOut,b:K,c:c-outer/K,d:mLo,e:mHi,f:T.optionWhere(q,"f",x=>x===label)};
  },
};
