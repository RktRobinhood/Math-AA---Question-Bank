export default {
  "t4-ahl-continuous-rv/median-of-screened-density/equation":(q,T)=>{
    const {cut,split,end,w,v}=q.params;
    const blocks=Array.from({length:end},(_,i)=>i<split?w:v);
    const all=blocks.reduce((a,b)=>a+b,0), kept=blocks.slice(cut).reduce((a,b)=>a+b,0);
    const late=blocks.slice(split).reduce((a,b)=>a+b,0);
    const reportedMass=x=>blocks.reduce((sum,h,i)=>sum+(i<cut?0:h*Math.max(0,Math.min(1,x-i))),0);
    const med=T.bisect(x=>reportedMass(x)-kept/2,cut,end,80);
    T.require(0<late&&late<kept&&kept<all&&cut<med&&med<end&&Math.abs(med-split)>1e-6,
      "both pieces have positive mass and the median is inside one piece, not on the seam");
    return {a:1/all,b:kept/all,c:late/kept,d:T.approx(med,1e-8)};
  }
};
