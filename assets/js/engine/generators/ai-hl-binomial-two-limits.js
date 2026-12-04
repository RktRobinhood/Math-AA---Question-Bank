/* AI HL: design a one-tailed binomial test around two error limits. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine, {num,pct,sf}=fmt;
  const skills=["AI-AHL4.18.critical-region","AI-AHL4.18.error-probability","AI-AHL4.18.proportion-test"];
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const H0="\\mathrm{H}_{0}", H1="\\mathrm{H}_{1}", ge="\\ge", le="\\le";
  const margin=0.0015;

  function cdf(n,p){
    let term=(1-p)**n,sum=0;
    return Array.from({length:n+1},(_,x)=>{
      sum+=term;
      term*=(n-x)/(x+1)*p/(1-p);
      return sum;
    });
  }

  // Construct increasing-tail cases once. Reflect the counted event for decreasing-tail versions.
  const cases={none:[],one:[],several:[]};
  for(const n of [20,24,28,32,36,40,44]){
    for(const p0 of [0.12,0.18,0.2,0.25,0.3]){
      const nullCdf=cdf(n,p0);
      for(const delta of [0.13,0.17,0.2,0.24]){
        const p1=Number((p0+delta).toFixed(2)), altCdf=cdf(n,p1);
        for(const a of [5,10]){
          const alpha=a/100, min=nullCdf.findIndex(v=>1-v<alpha)+1;
          if(min<2 || min>=n || alpha-(1-nullCdf[min-1])<margin || 1-nullCdf[min-2]-alpha<margin)continue;
          for(const b of [10,15,20,25,30,35,40]){
            const beta=b/100, max=altCdf.findIndex(v=>v>=beta);
            if(max<1 || max>=n || beta-altCdf[max-1]<margin || altCdf[max]-beta<margin)continue;
            if(Math.abs(max-min)>3)continue;
            const key=max<min?"none":max===min?"one":"several";
            cases[key].push({n,p0,p1,a,b,min,max,alphaAt:1-nullCdf[min-1],alphaNext:1-nullCdf[min-2],
              betaAt:altCdf[max-1],betaNext:altCdf[max], alphaAtBetaEdge:1-nullCdf[max-1]});
          }
        }
      }
    }
  }

  function prob(relation,k,p,val){
    return "$\\mathrm{P}(X "+relation+" "+k+" \\mid p="+num(p)+")="+sf(val,5)+"$.";
  }

  register({
    type:"t4-ai-critical-region",unknown:"design-with-two-error-limits",representation:"table",format:"value",
    home:"ai-hl",levels:[4],calculator:true,syllabus:["4.18"],skills,
    title:"Design a binomial test to meet two error limits",
    build({rng}){
      const shape=rng.pick(["none","one","several"]);
      const {n,p0,p1,a,b,min,max,alphaAt,alphaNext,betaAt,betaNext,alphaAtBetaEdge}=rng.pick(cases[shape]);
      const up=rng.bool();
      const p=up?p0:Number((1-p0).toFixed(2)), alternative=up?p1:Number((1-p1).toFixed(2));
      const aEdge=up?min:n-min, bEdge=up?max:n-max;
      const lo=up?aEdge:bEdge, hi=up?bEdge:aEdge;
      const reject=up?ge:le, keep=up?le:ge, near=up?-1:1;
      const inf=lo>hi?"There is no overlap. Moving the cutoff to fix one error makes the other too likely."
        :lo===hi?"Only $c="+lo+"$ meets both limits."
        :"Every integer from $"+lo+"$ to $"+hi+"$, inclusive, meets both limits.";
      const labels={none:"No integer cutoff meets both limits.",one:"Exactly one integer cutoff meets both limits.",
        several:"More than one integer cutoff meets both limits."};
      const judgement=ans.choice(rng,O(shape,labels[shape]),
        Object.keys(labels).filter(key=>key!==shape).map(key=>O(key,labels[key],
          "Compare the ranges of cutoffs that each limit permits; a workable cutoff has to be in both.")));
      return {
        params:{n,p,alternative,a,b,up},
        stem:"A factory checks whether a new machine "+(up?"increases":"reduces")+" the proportion of parts with a defect. "+
          "Let $p$ be the true proportion produced by the new machine. The team tests $"+H0+":p="+num(p)+"$ against $"+H1+":p"+(up?">":"<")+num(p)+"$. "+
          "It inspects $"+n+"$ randomly selected parts. Assume the outcomes are independent and each part has the same defect probability. "+
          "Let $X$ count the defective parts. The team will reject $"+H0+"$ when $X "+reject+" c$, where $c$ is an integer from $0$ to $"+n+"$. "+
          "The test must meet both requirements in the table.",
        table:{head:["Error","Requirement"],rows:[
          ["Type I","Probability less than $"+pct(a)+"$."],
          ["Type II","Probability less than $"+pct(b)+"$ when $p="+num(alternative)+"$."]
        ]},
        parts:[
          P("Considering only the Type I error limit, find the "+(up?"smallest":"largest")+" permitted value of $c$.",2,
            ans.int(aEdge,{misconceptions:[{value:aEdge+near,text:"This extra outcome makes the probability of a false alarm too large."}]}),
            "Under $"+H0+"$, use $X\\sim\\mathrm{B}("+n+",\\,"+num(p)+")$. A Type I error is rejecting in this model.",
            prob(reject,aEdge,p,alphaAt)+" This is below $"+pct(a)+"$.",
            prob(reject,aEdge+near,p,alphaNext)+" This is above $"+pct(a)+"$, so the Type I limit requires $c "+reject+" "+aEdge+"$."),
          P("Considering only the Type II error limit, find the "+(up?"largest":"smallest")+" permitted value of $c$.",2,
            ans.int(bEdge,{misconceptions:[{value:bEdge-near,text:"This cutoff misses a real change too often. Include the boundary in the rejection region, not in its complement."}]}),
            "Use $X\\sim\\mathrm{B}("+n+",\\,"+num(alternative)+")$. A Type II error is not rejecting in this model: $X "+keep+" c"+(up?"-1":"+1")+"$.",
            prob(keep,bEdge+near,alternative,betaAt)+" This is below $"+pct(b)+"$.",
            prob(keep,bEdge,alternative,betaNext)+" This is above $"+pct(b)+"$, so the Type II limit requires $c "+keep+" "+bEdge+"$."),
          P("Can the machine's test use an integer cutoff that meets both limits?",1,judgement,
            "The two ranges require $c "+ge+" "+lo+"$ and $c "+le+" "+hi+"$ at the same time.",inf),
          P("Suppose the team uses the cutoff from part (b). Find the probability that it concludes the defect rate has changed when in fact it has not.",2,
            ans.sf(alphaAtBetaEdge),
            "There has been no change, so use the model under $"+H0+"$. The incorrect conclusion is a rejection of $"+H0+"$.",
            prob(reject,bEdge,p,alphaAtBetaEdge)+" To three significant figures this is $"+sf(alphaAtBetaEdge)+"$.")
        ]
      };
    }
  });
})(typeof globalThis!=="undefined"?globalThis:this);
