/* Square-layer block builds. Original mathematical scenario, inspired by block-building games. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, N=fmt.num;
  const type="t1-games-2011-square-layers", title="Block-build Staircase";
  const proof=["AHL1.15.induction-series","AHL1.15.induction-structure"];
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const total=(n,s)=>s*s*n*(n+1)*(2*n+1)/6;
  function notation(s){
    const c=s===1?"":String(s*s), left=s===1?"(k+1)^2":s*s+"(k+1)^2";
    const over6=(x)=>"\\dfrac{"+x+"}{6}";
    return {
      formula:(k)=>over6(c+k+"("+k+"+1)(2"+k+"+1)"),
      step:M("\\begin{aligned}S_{k+1}&=S_k+"+left+"\\\\&="+over6(c+"(k+1)[k(2k+1)+6(k+1)]")+"\\\\&="+over6(c+"(k+1)(k+2)(2k+3)")+"\\end{aligned}")
    };
  }
  for(const [unknown,level] of [["induct-square-layers",3],["square-layer-budget",5]]) register({
    type,home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],syllabus:["1.15"],skills:proof,unknown,title,representation:"table",
    levels:[level],calculator:false,format:"value",situationKey:"block-build-staircase",
    build({rng}){
      const s=rng.int(1,5), n=rng.int(4,level===3?14:16), {formula,step}=notation(s), caseId=level===5?rng.int(0,2):null;
      const stock=level===5?total(n,s)+(caseId===0?0:caseId===1?1:s*s*(n+1)**2-rng.int(1,4)):null;
      let stem="In a block-building game, a staircase is made from solid square layers. Layer "+M("k")+", counted from the top, has "+M(s===1?"k\\times k":s+"k\\times "+s+"k")+" blocks. The total number of blocks in the first "+M("n")+" layers is "+M("S_n")+".";
      if(level===5)stem+=" You have "+M(N(stock))+" blocks available.";
      const table={head:["Layer","Side (blocks)"],rows:[1,2,3].map(k=>[M(N(k)),M(N(s*k))])};
      const model=[
        "Base case: the first layer has "+M(s+"^2="+s*s)+" blocks, agreeing with the formula at "+M("n=1")+".",
        "Assume the formula holds for "+M("n=k")+" for an integer "+M("k\\ge 1")+". The next layer adds "+M(s===1?"(k+1)^2":s*s+"(k+1)^2")+" blocks.",
        step,
        "This is the formula with "+M("n=k+1")+". Therefore the result holds for every positive integer by induction."
      ];
      const parts=[P("Use mathematical induction to prove that "+M("S_n="+formula("n"))+" for every positive integer "+M("n")+".",level===3?4:5,ans.self(model.join(" ")),...model)];
      if(level===3)parts.push(P("Find the number of blocks needed for "+M(N(n))+" layers.",2,ans.int(total(n,s)),
        "Substitute "+M("n="+n)+" into the proved formula to find "+M("S_{"+n+"}="+N(total(n,s)))+" blocks."));
      else {
        parts.push(P("Find the greatest number of complete layers that can be built with the available blocks.",3,ans.int(n),
          "Each new layer uses a positive number of blocks, so the totals strictly increase.",
          "Compare the two consecutive totals: "+M("S_{"+n+"}="+N(total(n,s))+"\\le "+N(stock)+" < S_{"+(n+1)+"}="+N(total(n+1,s)))+"."));
        parts.push(P("Find the number of blocks left after this staircase is built.",1,ans.int(stock-total(n,s)),
          "Subtract the blocks used from the blocks available: "+M(N(stock)+"-"+N(total(n,s))+"="+N(stock-total(n,s)))+"."));
        parts.push(P("Find the number of additional blocks needed to build one more complete layer.",1,ans.int(total(n+1,s)-stock),
          "The next layer takes "+M((s*(n+1))**2)+" blocks. Subtract the "+M(stock-total(n,s))+" that are still unused."));
      }
      return {stem,table,parts,params:{s,n,stock,caseId}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
