/* Original Practice Challenge W2-16 from the reviewed ledger #319. */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans,fmt}=E;
  const M=x=>"$"+x+"$",S=x=>{
    if(x>=.001)return M(fmt.sf(x));
    const [coefficient,exponent]=x.toExponential(2).split("e");
    return M(coefficient+"\\times 10^{"+Number(exponent)+"}");
  };
  const P=(prompt,marks,answer,working)=>({prompt,marks,answer,working});
  const O=(v,text,why)=>({value:v,text,why});
  function binomialLower(n,w,p){
    let t=(1-p)**n,sum=t;
    for(let j=1;j<=w;j++){t*=((n-j+1)/j)*(p/(1-p));sum+=t;}
    return sum;
  }
  E.register({
    home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],calculator:true,
    type:"t4-ai-test-proportion",unknown:"compare-a-directional-proportion-and-severity-association",
    representation:"table",format:"mcq",levels:[5],syllabus:["4.18","4.11"],
    skills:["AI-AHL4.18.proportion-test","AI-SL4.11.chi-squared-independence","AI-SL4.11.conclusion"],
    title:"Choose two tests for one table of waiting times",
    build({rng}){
      const n=rng.pick([50,60,70]),w=Math.round(.4*n)+rng.int(-1,1);
      const p=rng.pick([.4,.6]), high=rng.pick([false,true]), rev=rng.pick([false,true]);
      const low=high?rng.int(3,4):Math.floor(w/2)-1,s=rev?w-low:low;
      const A=[n-w,s,w-s],B=[n-w,w-s,s];
      const px=binomialLower(n,w,p),chi=2*(2*s-w)**2/w,py=Math.exp(-chi/2);
      const verdict=(a,b)=>a?(b?"both":"decrease"):(b?"association":"neither");
      const conclusions=[
        O("both","There is sufficient evidence for both Claim I and Claim II.","Compare each $p$-value separately with the significance level."),
        O("decrease","There is sufficient evidence for Claim I, but not for Claim II.","Use the binomial test for Claim I and the $\\chi^2$ test for Claim II."),
        O("association","There is sufficient evidence for Claim II, but not for Claim I.","Use the binomial test for Claim I and the $\\chi^2$ test for Claim II."),
        O("neither","There is not sufficient evidence for either claim.","A p-value less than the significance level is evidence against $H_0$ for that test."),
      ];
      return {
        params:{n,w,p,A,B},
        table:{head:["Site","No wait","Short wait","Long wait"],rows:[["A",...A.map(M)],["B",...B.map(M)]]},
        stem:"A company takes a random sample of customer visits to two sites, A and B. The table shows the number of visits with no wait, a short wait and a long wait. All visits are independent. In the past, the probability that a customer at Site A had to wait (a short or a long wait) was "+M(p.toFixed(2))+". Claim I is that this probability is now lower. Claim II is that the length of wait is not independent of the site. Both claims are tested at the "+M("5\\%")+" significance level.",
        parts:[
          P("Which tests should be used for Claim I and Claim II, in that order?",2,ans.choice(rng,
            O("tests","A lower-tail one-sample binomial test; a chi-squared test for independence.",""),[
            O("swapped","A chi-squared test for independence; a lower-tail one-sample binomial test.","Claim I compares one site with a fixed probability. Claim II uses all the categories at both sites."),
            O("gof","An upper-tail one-sample binomial test; a chi-squared goodness-of-fit test.","A claimed decrease requires a lower tail. Claim II is about two variables, not about one fixed distribution."),
            O("both-sites","A comparison of the two sites’ wait proportions; a chi-squared test for independence.","Claim I compares Site A with its own past probability, not with Site B.")
          ],4),[
            "For Claim I, use "+M("H_0:p="+p.toFixed(2))+" against "+M("H_1:p<"+p.toFixed(2))+", where "+M("p")+" is the probability that a customer at Site A has to wait.",
            "For Claim II, "+M("H_0")+" is that the length of wait is independent of the site."]),
          P("Find the $p$-value for Claim I. Give your answer to three significant figures.",2,ans.sf(px),[
            "Add the short and long waits at Site A, giving "+M(w)+" out of "+M(n)+".",
            "Find "+M("\\mathrm{P}(X\\le "+w+")")+" under "+M("X\\sim\\mathrm{B}("+n+","+p.toFixed(2)+")")+". The p-value is "+S(px)+"."]),
          P("Find the $\\chi^2$ test statistic for Claim II. Give your answer to three significant figures.",3,ans.sf(chi),[
            "Under independence, multiply each row total by the corresponding column total and divide by the grand total.",
            "Here both rows have expected counts "+M("("+String(n-w)+","+String(w/2)+","+String(w/2)+")")+", each at least five.",
            "Summing "+M("\\dfrac{(O-E)^2}{E}")+" gives "+S(chi)+". There are "+M("(2-1)(3-1)=2")+" degrees of freedom."]),
          P("Which conclusion is correct at the $5\\%$ significance level?",2,ans.choice(rng,conclusions.find(x=>x.value===verdict(px<.05,py<.05)),conclusions.filter(x=>x.value!==verdict(px<.05,py<.05)),4),[
            "The p-value for Claim I is "+S(px)+". The chi-squared upper-tail probability on "+M("2")+" degrees of freedom is "+S(py)+".",
            "Compare each p-value with "+M("0.05")+" for its own claim. Not rejecting $H_0$ does not prove that it is true."]),
          P("The short and long wait categories are now combined into one ‘wait’ category. Which statement is correct?",2,ans.choice(rng,
            O("lost","The two sites have the same observed proportion of visits with a wait. The table no longer shows how long the waits are.",""),[
            O("proof","The new table proves that the distributions of short and long waits are the same at both sites.","The new table does not separate short and long waits, so it cannot show this."),
            O("increase","The sites now look more different, because the two wait counts have been added.","Adding short and long produces the same observed proportion at both sites."),
            O("benchmark","The result for Claim I changes, because that test used all three categories.","Claim I was already about the probability of having to wait.")
          ],4),[
            "In the new table, both rows have the same observed counts.",
            "Whether a visit involves a wait and how long it lasts are different questions. The binomial test for Claim I used only whether there was a wait, so its result does not change."]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
