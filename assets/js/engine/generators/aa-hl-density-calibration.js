/* Recover a linear density from its total probability and mean. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  register({
    type:"t4-ahl-continuous-rv",unknown:"fit-linear-density-to-reported-mean",representation:"equation",format:"value",
    home:"aa-hl",levels:[3],calculator:false,syllabus:["4.14"],
    skills:["AHL4.14.pdf-normalise","AHL4.14.continuous-mean","AHL4.14.pdf-probability"],
    title:"Recover a probability density from a reported mean",
    build({rng}){
      const n=rng.int(4,12);
      const k=[-3,-2,-1,1,2,3][rng.int(0,5)];
      const mean=fmt.frac(n*(12+k),24), a=fmt.frac(4-k,4*n), b=fmt.frac(k,2*n*n), prob=fmt.frac(8+k,16);
      const pdf=`f(x)=\\begin{cases}a+bx,&0\\le x\\le ${n},\\\\0,&\\text{otherwise.}\\end{cases}`;
      return {params:{n,k},stem:`The time $X$ in minutes taken to finish a puzzle is modelled by the probability density $${pdf}$. The model has mean $${mean}$ minutes. Give exact answers.`,parts:[
        P("Find the value of $b$.",4,ans.frac(k,2*n*n),
          `Total probability is $1$, so $${n}a+\\dfrac{${n*n}}{2}b=1$.`,
          `Using $\\mathrm{E}(X)=\\int_{0}^{${n}}x(a+bx)\\,\\mathrm{d}x$, the mean condition is $\\dfrac{${n*n}}{2}a+\\dfrac{${n*n*n}}{3}b=${mean}$.`,
          `Subtract $\\dfrac{${n}}2$ times the first equation from the second. This gives $\\dfrac{${n*n*n}}{12}b=\\dfrac{${n*k}}{24}$, so $b=${b}$.`),
        P("Find the value of $a$.",1,ans.frac(4-k,4*n),
          `Substitute $b$ into the total probability equation: $a=\\dfrac1{${n}}-\\dfrac{${n}}2 b=${a}$.`),
        P(`Find the probability that a puzzle takes more than $${fmt.frac(n,2)}$ minutes to finish.`,2,ans.frac(8+k,16,{
          misconceptions:[{value:(8-k)/16,text:"This is the area below the halfway time. Integrate from the halfway time to the upper endpoint."}]
        }),
          `Let $h=${fmt.frac(n,2)}$. Use the right-hand half of the support. $\\displaystyle \\mathrm{P}(X>h)=\\int_{h}^{${n}}(a+bx)\\,\\mathrm{d}x=${prob}$.`)
      ]};
    }
  });
})(typeof globalThis!=="undefined"?globalThis:this);
