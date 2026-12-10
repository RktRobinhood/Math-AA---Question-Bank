/* Construct raw samples with the given mean and sample SD; calculate directly. */
export default {
  "t4-cw5-confidence-summary/audit-width-from-two-batch-summaries/table":(q,T)=>{
    const {n,M,d,a,b,tcrit,mode,cap}=q.params;
    const batch=(mu,sd)=>{
      const step=sd*Math.sqrt((n-1)/2);
      return [mu-step,mu+step,...Array(n-2).fill(mu)];
    };
    const merged=j=>[...batch(M-j,a),...batch(M+j,b)];
    const sd=ys=>{const mu=T.mean(ys);return Math.sqrt(ys.reduce((sum,y)=>sum+(y-mu)**2,0)/(ys.length-1));};
    const half=j=>tcrit*sd(merged(j))/Math.sqrt(2*n);
    const legal=T.range(0,20).filter(j=>half(j)<=cap);
    T.require(q.course==="ai-hl"&&q.syllabus.join()==="4.14,4.16"&&q.calculator&&q.marks===13,"strict AI HL scope");
    T.require(T.close(T.mean(merged(d)),M)&&T.close(sd(batch(M,a)),a)&&T.close(sd(batch(M,b)),b),"raw samples preserve summary data");
    T.require(half(d)>half(0)&&half(20)>cap,"original interval is wider and reverse scan covers cap");
    T.require(mode==="reverse-gap"?legal.length>1:mode==="too-narrow"?legal.length===0:half(0)<cap&&cap<half(d),"mode's precision boundary is unambiguous");
    return {a:M,b:sd(merged(d))**2,c:half(d),d:half(0),e:mode==="reverse-gap"?legal.at(-1):T.option(mode==="too-narrow"?"no":"shifted")};
  }
};
