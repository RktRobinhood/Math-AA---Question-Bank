// Independent exact binomial verification via integer-weighted Pascal coefficients.
export default {
  "t4-ai-critical-region/design-with-two-error-limits/table"(q,T){
    const {n,p,alternative,a,b,up}=q.params;
    const den=100n ** BigInt(n);
    const support=Array.from({length:n+1},(_,x)=>x);
    const mass=rate=>{
      const r=BigInt(Math.round(rate*100)), s=100n-r;
      const row=[1n];
      for(let power=1;power<=n;power++){
        for(let x=power;x>0;x--)row[x]=(row[x]??0n)+row[x-1];
      }
      return row.map((k,x)=>k*r**BigInt(x)*s**BigInt(n-x));
    };
    const nullMass=mass(p), altMass=mass(alternative);
    const reject=(x,c)=>up?x>=c:x<=c;
    function sum(row,f){
      return row.reduce((total,x,i)=>f(i)?total+x:total,0n);
    }
    const aAllowed=support.filter(c=>100n*sum(nullMass,x=>reject(x,c))<BigInt(a)*den);
    const bAllowed=support.filter(c=>100n*sum(altMass,x=>!reject(x,c))<BigInt(b)*den);
    const common=aAllowed.filter(c=>bAllowed.includes(c));
    T.require(q.course==="ai-hl" && q.calculator && q.table.rows.length===2,"calculator-enabled AI HL with two design requirements");
    T.require(aAllowed.length>0&&bAllowed.length>0,"both individual limits produce nonempty allowable regions");
    const aEdge=up?aAllowed[0]:aAllowed.at(-1), bEdge=up?bAllowed.at(-1):bAllowed[0];
    const range=common.length?"c \\ge "+common[0]+"$ and $c \\le "+common.at(-1):"There is no overlap";
    T.require(q.parts[2].working.join(" ").includes(range),"working identifies all feasible cutoffs, or correctly states the two ranges do not overlap");
    const typeIAtB=Number(sum(nullMass,x=>reject(x,bEdge)))/Number(den);
    return {a:aEdge,b:bEdge,c:{optionValue:common.length===0?"none":common.length===1?"one":"several"},d:typeIAtB};
  }
};
