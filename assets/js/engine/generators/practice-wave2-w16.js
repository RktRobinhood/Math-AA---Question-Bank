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
    title:"Choose two tests for one table of service waits",
    build({rng}){
      const n=rng.pick([50,60,70]),w=Math.round(.4*n)+rng.int(-1,1);
      const p=rng.pick([.4,.6]), high=rng.pick([false,true]), rev=rng.pick([false,true]);
      const low=high?rng.int(3,4):Math.floor(w/2)-1,s=rev?w-low:low;
      const A=[n-w,s,w-s],B=[n-w,w-s,s];
      const px=binomialLower(n,w,p),chi=2*(2*s-w)**2/w,py=Math.exp(-chi/2);
      const verdict=(a,b)=>a?(b?"both":"decrease"):(b?"association":"neither");
      const conclusions=[
        O("both","There is evidence of a decrease at Site A and of an association across sites.","Compare each result separately with the stated significance level."),
        O("decrease","There is evidence of a decrease at Site A, but not of an association across sites.","Use the binomial result for the decrease and the chi-squared result for association."),
        O("association","There is evidence of an association across sites, but not of a decrease at Site A.","Use the binomial result for the decrease and the chi-squared result for association."),
        O("neither","There is insufficient evidence for either claim.","A p-value less than the significance level counts as evidence against its own starting hypothesis."),
      ];
      return {
        params:{n,w,p,A,B},
        table:{head:["Site","No wait","Short wait","Long wait"],rows:[["A",...A.map(M)],["B",...B.map(M)]]},
        stem:"A service team takes one random sample of independent visits, recording the site and the wait category for each. The observed counts are shown. An earlier fixed benchmark for Site A put the probability of any wait at "+M(p.toFixed(2))+". Claim I: this probability at Site A is now lower. Claim II: site and wait category are associated. Test at the "+M("5\\%")+" significance level.",
        parts:[
          P("Which pair of tests addresses Claim I and Claim II, respectively?",2,ans.choice(rng,
            O("tests","A lower-tail one-sample binomial test; a chi-squared test for independence.",""),[
            O("swapped","A chi-squared test for independence; a lower-tail one-sample binomial test.","The first test has a fixed benchmark and one site; the second uses all categories at both sites."),
            O("gof","An upper-tail one-sample binomial test; a chi-squared goodness-of-fit test.","A claimed decrease requires a lower tail. Association is a two-variable test, not fit to a fixed distribution."),
            O("both-sites","A comparison of the two sites’ wait proportions; a chi-squared test for independence.","Site B is not the fixed historical benchmark in Claim I.")
          ],4),[
            "For Claim I, use "+M("H_0:p="+p.toFixed(2))+" against "+M("H_1:p<"+p.toFixed(2))+", with success meaning any wait at Site A.",
            "For Claim II, the hypothesis is independence of site and the three-category wait variable."]),
          P("Find the p-value for Claim I. Give three significant figures.",2,ans.sf(px),[
            "Add the short and long waits at Site A, giving "+M(w)+" out of "+M(n)+".",
            "Find "+M("\\mathrm{P}(X\\le "+w+")")+" under "+M("X\\sim\\mathrm{B}("+n+","+p.toFixed(2)+")")+". The p-value is "+S(px)+"."]),
          P("Find the chi-squared test statistic for the full table. Give three significant figures.",3,ans.sf(chi),[
            "Under independence, multiply each row total by the corresponding column total and divide by the grand total.",
            "Here both rows have expected counts "+M("("+String(n-w)+","+String(w/2)+","+String(w/2)+")")+", each at least five.",
            "Summing "+M("\\dfrac{(O-E)^2}{E}")+" gives "+S(chi)+". There are "+M("(2-1)(3-1)=2")+" degrees of freedom."]),
          P("Which conclusion is supported at the stated significance level?",2,ans.choice(rng,conclusions.find(x=>x.value===verdict(px<.05,py<.05)),conclusions.filter(x=>x.value!==verdict(px<.05,py<.05)),4),[
            "The p-value for Claim I is "+S(px)+". The chi-squared upper-tail probability on "+M("2")+" degrees of freedom is "+S(py)+".",
            "Compare each p-value with "+M("0.05")+" for its own claim. Not rejecting the starting hypothesis does not prove it."]),
          P("What changes if short and long are merged into one ‘any wait’ category?",2,ans.choice(rng,
            O("lost","The two sites have the same observed any-wait proportion. The comparison no longer tracks how long waits last.",""),[
            O("proof","The recoded data prove the sites’ full wait distributions are identical.","The recoding erases the short–long distinction and makes no claim about the full distribution."),
            O("increase","The sites now look more different, because the two wait counts have been added.","Adding short and long produces the same observed proportion at both sites."),
            O("benchmark","The recoding changes Claim I’s result, because Claim I previously used all three categories.","Claim I was already defined as the probability of any wait.")
          ],4),[
            "After recoding, each row has the same observed counts for no wait and any wait.",
            "Whether a visit involves a wait and how long it lasts are different questions. The binomial analysis already used only the first of those distinctions."]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
