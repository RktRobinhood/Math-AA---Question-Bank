/* Original Practice Wave 4: two legal category pools in a goodness-of-fit test. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const choice=(rng,options,key)=>ans.choice(rng,options.find(o=>o.value===key),options.filter(o=>o.value!==key),options.length);
  const F=n=>"$"+fmt.num(n)+"$";
  const SF=n=>"$"+fmt.sf(n,3)+"$";
  const list=a=>"$"+a.map(n=>fmt.num(n)).join(",\\ ")+"$";
  const alpha=.05;
  // Fixed, independently screened original fixtures. Each stores the three
  // prespecified expected counts, then the three observed counts, in band order.
  const bank={"sensitive-stable":[[8,4,9,11,8,2],[8,3,9,13,5,2],[8,4,10,15,1,6],[8,4,11,13,7,3],[9,3,11,11,9,3],[10,3,11,13,8,3],[9,5,10,12,10,2],[9,4,10,2,6,15],[9,5,11,4,2,19],[8,3,14,11,8,6],[8,3,10,13,5,3],[9,3,13,2,7,16],[9,3,14,13,7,6],[10,5,11,18,2,6],[10,4,12,2,10,14]],"sensitive-change":[[8,3,10,13,4,4],[8,4,9,10,8,3],[8,3,9,12,5,3],[8,4,10,14,1,7],[8,4,11,2,6,15],[8,3,13,14,2,8],[9,4,11,3,5,16],[9,4,10,3,6,14],[9,3,12,15,2,7],[8,3,11,13,4,5],[8,5,11,14,4,6],[8,5,12,2,9,14],[8,4,14,2,4,20],[9,3,10,14,4,4],[9,5,10,15,4,5],[12,4,14,6,3,21]],"both-keep":[[8,3,9,5,4,11],[8,3,10,6,10,5],[8,4,9,6,1,14],[9,3,10,5,9,8],[8,4,11,3,6,14],[8,3,12,5,2,16],[8,4,10,13,1,8],[9,4,10,5,6,12],[8,3,13,5,8,11],[9,3,11,7,2,14],[8,5,11,5,3,16],[8,4,12,11,6,7],[8,5,10,6,4,13],[10,3,11,8,1,15],[8,3,11,6,10,6]],"both-reject-one-change":[[8,3,10,14,4,3],[8,3,12,2,2,19],[9,4,11,15,6,3],[9,3,12,3,1,20],[8,3,11,14,4,4],[8,5,11,2,3,19],[9,3,11,3,2,18],[8,5,10,2,4,17],[9,3,10,15,4,3],[9,5,10,3,3,18],[8,5,9,14,6,2],[8,4,13,14,6,5],[8,3,14,2,1,22],[8,4,9,15,3,3],[11,4,13,19,3,6]],"both-reject-stable":[[8,3,12,15,3,5],[9,3,11,2,2,19],[9,5,10,17,4,3],[8,4,14,15,5,6],[9,4,13,16,5,5],[9,3,12,2,2,20],[8,4,16,16,4,8],[8,5,10,15,6,2],[8,4,15,15,5,7],[10,3,11,3,2,19],[9,4,15,17,4,7],[12,3,15,20,4,6],[10,5,15,2,5,23],[11,5,14,19,6,5],[10,4,14,18,4,6]],"both-reject-two-change":[[8,4,15,14,5,8],[10,5,15,3,5,22],[10,4,16,17,4,9],[8,5,14,2,4,21],[11,4,21,18,5,13],[13,5,21,5,5,29],[11,5,19,4,4,27],[11,5,20,4,4,28]]};
  const bands=["A","B","C","D","E"];
  const pool=(counts,j)=>counts.slice(0,j).concat(counts[j]+counts[j+1],counts.slice(j+2));
  function statistic(o,e){return o.reduce((s,n,i)=>s+(n-e[i])**2/e[i],0);}
  function rightTail(stat,df) {
    const z=stat/2;
    if(df===2)return Math.exp(-z);
    // Regularized lower gamma for shape 3/2; subtract from one for df=3.
    let term=1,sum=1;
    for(let i=1;i<200;i++){
      term*=z/(1.5+i);sum+=term;
      if(term<1e-16*sum)break;
    }
    return 1-Math.exp(-z)*z**1.5*sum/(.75*Math.sqrt(Math.PI));
  }
  const decision=(p)=>p<alpha?"Reject":"Do not reject";
  const assessment=(bname,p)=>bname+": "+SF(p)+". "+decision(p)+" the fitted model.";
  const pWork=(s,p,df)=>"On the calculator use the chi-square right-tail probability above the unrounded statistic (about "+SF(s)+") with "+F(df)+" degrees of freedom. This gives $p="+fmt.sf(p,3)+"$.";
  register({
    type:"t4-cw4-chi-two-legal-groupings",home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],
    syllabus:["4.12"],skills:["AI-AHL4.12.combine-categories","AI-AHL4.12.reduce-df"],
    unknown:"audit-goodness-of-fit-across-legal-category-pools",representation:"table",format:"value",
    levels:[5],calculator:true,title:"When a chi-square decision depends on grouping",
    build({rng}){
      const mode=rng.pick(Object.keys(bank)), fixture=rng.pick(bank[mode]), reversed=rng.pick([true,false]);
      const firstExpected=fixture.slice(0,3),firstObserved=fixture.slice(3);
      if(reversed){firstExpected.reverse();firstObserved.reverse();}
      const tail=[rng.int(8,19),rng.int(9,24)],e=firstExpected.concat(tail),o=firstObserved.concat(tail);
      const n=o.reduce((s,k)=>s+k,0), pooledObserved=[pool(o,0),pool(o,1)],pooledExpected=[pool(e,0),pool(e,1)];
      const df=2,fixedDf=3;
      const stats=pooledObserved.map((po,i)=>statistic(po,pooledExpected[i]));
      const ps=stats.map(s=>rightTail(s,df)), fixedPs=stats.map(s=>rightTail(s,fixedDf));
      const reject=ps.map(p=>p<alpha),fixedReject=fixedPs.map(p=>p<alpha), flips=reject.map((x,i)=>x!==fixedReject[i]);
      const match=(a,b)=>a?(b?"both":"p"):(b?"q":"neither");
      return {params:{mode,fixture,reversed,o,e,n,pooledObserved,pooledExpected,df,fixedDf,stats,ps,fixedPs,reject,fixedReject,flips},
        stem:"An independent random sample of "+F(n)+" service response times is sorted into bands A to E, from shortest to longest. A model assigns fixed probabilities to bands A, B and C. It splits the remaining probability between D and E using one parameter fitted from the observed ratio of D to E. The expected counts in the table come from this fit. Test the model at the "+F(alpha)+" significance level. Only adjacent bands may be combined, and every expected count used in the test must be greater than "+F(5)+".",
        table:{head:["Band","Observed","Expected"],rows:bands.map((b,i)=>[b,F(o[i]),F(e[i])])},
        parts:[
          P("Why is pooling needed, and which two alternatives combine as few bands as possible?",3,
            choice(rng,[
              O("pools","B has a low expected count. Merge A with B, or merge B with C.","Either single merge removes the only expected count at or below the permitted minimum."),
              O("one-pool","B has a low expected count. Merge B with C only.","A and B are also adjacent and have a sufficiently large combined expected count."),
              O("tails","D and E must be merged because their counts were fitted.","The fitting changes the degrees of freedom; it does not make these expected counts too small."),
              O("none","No pooling is needed because the total sample is large.","The minimum applies to each expected count, not the sample size.")],"pools"),
            "Band B has expected count "+F(e[1])+". Keeping it alone breaks the rule. The alternatives are P: merge A and B, or Q: merge B and C. Either leaves four bands, each with expected count greater than "+F(5)+"."),
          P("Both procedures combine one pair: P combines A and B, and Q combines B and C. Find the degrees of freedom used in each test.",2,
            ans.int(df),"Both groupings retain four categories. Subtract one for the fixed total and one for the fitted D–E split: $4-1-1=2$."),
          ...["P","Q"].map((name,i)=>{
            const report=p=>"$\\chi^2="+fmt.sf(stats[i],3)+",\\quad p="+fmt.sf(p,3)+"$";
            return P("Find the test statistic and p-value for "+name+" to three significant figures. Select the matching pair.",2,
              choice(rng,[O("exact",report(ps[i]),"This uses the pooled counts and the fitted-model degrees of freedom."),
                O("fixed",report(fixedPs[i]),"This p-value treats the fitted parameter as fixed."),
                O("left",report(1-ps[i]),"This p-value uses the lower tail instead of the upper tail.")],"exact"),
              "For "+name+", the pooled observed counts are "+list(pooledObserved[i])+" and expected counts are "+list(pooledExpected[i])+".",
              "Use those two lists. The sum of $\\dfrac{(O-E)^2}{E}$ is "+SF(stats[i])+".",pWork(stats[i],ps[i],df));
          }),
          P("Which procedures reject the fitted model at this significance level?",2,
            choice(rng,[O("both","Both P and Q."),O("p","P only."),O("q","Q only."),O("neither","Neither P nor Q.")],match(...reject)),
            assessment("P",ps[0])+" "+assessment("Q",ps[1])+" Not rejecting is not proof that the model is true."),
          P("Which rule would avoid picking a grouping for its result?",1,
            choice(rng,[
              O("before","Choose a context-based pooling rule before inspecting the data.","This prevents choosing a grouping because of the resulting decision."),
              O("smallest","Use whichever permitted grouping gives the smaller p-value.","This selects evidence after seeing the results."),
              O("largest","Use whichever permitted grouping gives the larger p-value.","This also selects evidence after seeing the results.")
            ],"before"),
            "For example, the analyst could decide in advance which neighbouring times receive the same service rating. If no rule was set and the decisions disagree, report the sensitivity."),
          P("What degrees of freedom would someone use if they incorrectly treated every model parameter as fixed?",1,ans.int(fixedDf),
            "The incorrect calculation would be $4-1=3$. The observed and expected lists, and the test statistics, would not change."),
          P("Which decisions would change under this incorrect assumption?",1,
            choice(rng,[O("both","Both P and Q."),O("p","P only."),O("q","Q only."),O("neither","Neither P nor Q.")],match(...flips)),
            "Recalculate the right-tail probabilities with "+F(fixedDf)+" degrees of freedom, holding the statistics fixed. "+
            assessment("P",fixedPs[0])+" "+assessment("Q",fixedPs[1]))
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
