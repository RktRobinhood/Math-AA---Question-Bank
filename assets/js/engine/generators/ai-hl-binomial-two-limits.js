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
      const inf=lo>hi?"There is no overlap. Changing $c$ to make one error less likely makes the other too likely."
        :lo===hi?"Only $c="+lo+"$ meets both requirements."
        :"Every integer from $"+lo+"$ to $"+hi+"$, inclusive, meets both requirements.";
      const labels={none:"No value of $c$ meets both requirements.",one:"Exactly one value of $c$ meets both requirements.",
        several:"More than one value of $c$ meets both requirements."};
      const judgement=ans.choice(rng,O(shape,labels[shape]),
        Object.keys(labels).filter(key=>key!==shape).map(key=>O(key,labels[key],
          "Compare the values of c found in parts (a) and (b). A suitable value must meet both requirements.")));
      return {
        params:{n,p,alternative,a,b,up},
        stem:"A factory checks whether a new machine "+(up?"increases":"reduces")+" the proportion of parts with a defect. "+
          "Let $p$ be the proportion of all parts made by the new machine that have a defect. The factory tests $"+H0+":p="+num(p)+"$ against $"+H1+":p"+(up?">":"<")+num(p)+"$. "+
          "A random sample of $"+n+"$ parts is inspected. Assume that parts are defective independently of each other, each with probability $p$. "+
          "Let $X$ be the number of defective parts in the sample. The factory will reject $"+H0+"$ when $X "+reject+" c$, where $c$ is an integer from $0$ to $"+n+"$. "+
          "The test must meet both requirements in the table.",
        table:{head:["Error","Requirement"],rows:[
          ["Type I","Probability less than $"+pct(a)+"$."],
          ["Type II","Probability less than $"+pct(b)+"$ when $p="+num(alternative)+"$."]
        ]},
        parts:[
          P("Find the "+(up?"smallest":"largest")+" value of $c$ that meets the requirement for the Type I error.",2,
            ans.int(aEdge,{misconceptions:[{value:aEdge+near,text:"This extra outcome makes the probability of a false alarm too large."}]}),
            "Under $"+H0+"$, use $X\\sim\\mathrm{B}("+n+",\\,"+num(p)+")$. A Type I error is rejecting in this model.",
            prob(reject,aEdge,p,alphaAt)+" This is below $"+pct(a)+"$.",
            prob(reject,aEdge+near,p,alphaNext)+" This is above $"+pct(a)+"$, so the Type I requirement gives $c "+reject+" "+aEdge+"$."),
          P("Find the "+(up?"largest":"smallest")+" value of $c$ that meets the requirement for the Type II error.",2,
            ans.int(bEdge,{misconceptions:[{value:bEdge-near,text:"This value of c misses a real change too often. Include the boundary in the rejection region, not in its complement."}]}),
            "Use $X\\sim\\mathrm{B}("+n+",\\,"+num(alternative)+")$. A Type II error is not rejecting in this model: $X "+keep+" c"+(up?"-1":"+1")+"$.",
            prob(keep,bEdge+near,alternative,betaAt)+" This is below $"+pct(b)+"$.",
            prob(keep,bEdge,alternative,betaNext)+" This is above $"+pct(b)+"$, so the Type II requirement gives $c "+keep+" "+bEdge+"$."),
          P("Which statement about the values of $c$ is correct?",1,judgement,
            "The two ranges require $c "+ge+" "+lo+"$ and $c "+le+" "+hi+"$ at the same time.",inf),
          P("The factory uses the value of $c$ from part (b). Find the probability that it concludes that the proportion of defective parts has "+(up?"increased":"decreased")+" when it has not changed.",2,
            ans.sf(alphaAtBetaEdge),
            "There has been no change, so use the model under $"+H0+"$. The incorrect conclusion is a rejection of $"+H0+"$.",
            prob(reject,bEdge,p,alphaAtBetaEdge)+" To three significant figures this is $"+sf(alphaAtBetaEdge)+"$.")
        ]
      };
    }
  });
})(typeof globalThis!=="undefined"?globalThis:this);
