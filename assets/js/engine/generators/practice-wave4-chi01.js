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
  const assessment=(bname,p)=>bname+": "+SF(p)+". "+decision(p)+" the model.";
  const pWork=(s,p,df)=>"On the calculator, find the upper-tail chi-squared probability above the unrounded statistic (about "+SF(s)+") with "+F(df)+" degrees of freedom. This gives $p="+fmt.sf(p,3)+"$.";
  register({
    type:"t4-cw4-chi-two-legal-groupings",home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],
    syllabus:["4.12"],skills:["AI-AHL4.12.combine-categories","AI-AHL4.12.reduce-df"],
    unknown:"audit-goodness-of-fit-across-legal-category-pools",representation:"table",format:"value",
    levels:[5],calculator:true,title:"Combine categories in a chi-squared goodness-of-fit test",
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
        stem:"A random sample of "+F(n)+" service response times is sorted into five bands, A to E, from shortest to longest. In a model for these times, the probabilities of bands A, B and C are fixed. The remaining probability is divided between D and E using one parameter, which is estimated from the observed data. The table shows the observed frequencies and the expected frequencies for this model. A $\\chi^2$ goodness-of-fit test is carried out at the "+F(alpha)+" significance level. Only adjacent bands can be combined, and every expected frequency used in the test must be greater than "+F(5)+".",
        table:{head:["Band","Observed","Expected"],rows:bands.map((b,i)=>[b,F(o[i]),F(e[i])])},
        parts:[
          P("Why must some bands be combined, and in which ways can this be done by combining only two bands?",3,
            choice(rng,[
              O("pools","The expected frequency of B is too small. Combine A and B, or combine B and C.","Each of these removes the only expected frequency that is too small."),
              O("one-pool","The expected frequency of B is too small. The only way is to combine B and C.","A and B are also adjacent, and their combined expected frequency is large enough."),
              O("tails","D and E must be combined because a parameter was estimated for them.","Estimating a parameter changes the degrees of freedom. The expected frequencies of D and E are large enough."),
              O("none","No bands need to be combined, because the total sample is large.","The condition is about each expected frequency, not the sample size.")],"pools"),
            "Band B has expected frequency "+F(e[1])+", which is not greater than "+F(5)+". Combining A and B, or combining B and C, leaves four bands, each with expected frequency greater than "+F(5)+"."),
          P("In test P, bands A and B are combined. In test Q, bands B and C are combined instead. The number of degrees of freedom is the same for both tests. Find this number.",2,
            ans.int(df),"Both tests have four categories. Subtract one for the fixed total and one for the estimated parameter: $4-1-1=2$."),
          ...["P","Q"].map((name,i)=>{
            const report=p=>"$\\chi^2="+fmt.sf(stats[i],3)+",\\quad p="+fmt.sf(p,3)+"$";
            return P("Find the test statistic and the $p$-value for test "+name+". Which values are correct to three significant figures?",2,
              choice(rng,[O("exact",report(ps[i]),"This uses the combined frequencies and the correct degrees of freedom."),
                O("fixed",report(fixedPs[i]),"This $p$-value uses too many degrees of freedom. One parameter was estimated from the data."),
                O("left",report(1-ps[i]),"This $p$-value uses the lower tail instead of the upper tail.")],"exact"),
              "For test "+name+", the observed frequencies are "+list(pooledObserved[i])+" and the expected frequencies are "+list(pooledExpected[i])+".",
              "Use those two lists. The sum of $\\dfrac{(O-E)^2}{E}$ is "+SF(stats[i])+".",pWork(stats[i],ps[i],df));
          }),
          P("In which tests is the model rejected at this significance level?",2,
            choice(rng,[O("both","Both P and Q."),O("p","P only."),O("q","Q only."),O("neither","Neither P nor Q.")],match(...reject)),
            assessment("P",ps[0])+" "+assessment("Q",ps[1])+" Not rejecting the model does not prove that it is true."),
          P("Which rule avoids choosing which bands to combine because of the result it gives?",1,
            choice(rng,[
              O("before","Decide which bands to combine, using the context, before looking at the data.","The choice cannot then depend on the result."),
              O("smallest","Use the test that gives the smaller $p$-value.","This makes the choice after seeing the results."),
              O("largest","Use the test that gives the larger $p$-value.","This also makes the choice after seeing the results.")
            ],"before"),
            "For example, bands that are given the same service rating could be combined. If no rule was chosen in advance and the two tests give different conclusions, both results should be reported."),
          P("A student forgets that one parameter was estimated from the data. Find the number of degrees of freedom that the student would use.",1,ans.int(fixedDf),
            "The incorrect calculation would be $4-1=3$. The frequencies and the test statistics would not change."),
          P("For which tests would the student reach a different conclusion from the correct one?",1,
            choice(rng,[O("both","Both P and Q."),O("p","P only."),O("q","Q only."),O("neither","Neither P nor Q.")],match(...flips)),
            "Find the upper-tail probabilities with "+F(fixedDf)+" degrees of freedom, using the same test statistics. "+
            assessment("P",fixedPs[0])+" "+assessment("Q",fixedPs[1]))
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
