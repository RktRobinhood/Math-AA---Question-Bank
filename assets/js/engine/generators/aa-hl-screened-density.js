/* A percentile after screening a piecewise continuous distribution. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const K=(w)=>w===1?"k":w+"k";
  register({
    type:"t4-ahl-continuous-rv",unknown:"median-of-screened-density",representation:"equation",format:"value",
    home:"aa-hl",levels:[3],calculator:false,syllabus:["4.14"],
    skills:["AHL4.14.pdf-normalise","AHL4.14.pdf-probability","AHL4.14.median-mode"],
    title:"Find the median after short waits are removed",
    build({rng}){
      let left,right,w,v;
      do { left=rng.int(3,8);right=rng.int(3,8);w=rng.int(1,4);v=rng.int(1,4); } while(w===v||w*left===v*right);
      const cut=rng.int(2,5), split=cut+left, end=split+right;
      const all=w*split+v*right, kept=w*left+v*right, late=v*right, early=w*left, firstHalf=2*early>kept;
      const den=2*(firstHalf?w:v), num=firstHalf?den*cut+kept:den*split+kept-2*early;
      const pdf=`f(x)=\\begin{cases}${K(w)},&0\\le x<${split},\\\\${K(v)},&${split}\\le x\\le ${end},\\\\0,&\\text{otherwise.}\\end{cases}`;
      const a=fmt.frac(kept,all), b=fmt.frac(late,kept), med=fmt.frac(num,den);
      return {params:{cut,split,end,w,v},stem:`The waiting time $X$ in minutes at a help desk has probability density function $${pdf}$ A report includes only waits of at least $${cut}$ minutes. Give exact answers.`,parts:[
        P("Find the value of $k$.",2,ans.frac(1,all),
          `The full area is $${K(w)}\\times${split}+${K(v)}\\times${right}=${all}k$. Set it equal to $1$, so $k=${fmt.frac(1,all)}$.`),
        P("Find the probability that a wait is included in the report.",1,ans.frac(kept,all),
          `The two included ranges give area $${K(w)}\\times${left}+${K(v)}\\times${right}=${kept}k=${a}$.`),
        P(`Among the waits included in the report, find the proportion that last at least $${split}$ minutes.`,2,ans.frac(late,kept,{misconceptions:[{value:late/all,text:"This uses all waits as the denominator, not only those in the report."}]}),
          `The late waits have area $${late}k$. Divide by the area of all included waits, $${kept}k$, to obtain $${b}$.`),
        P("Find the median waiting time in the report, in minutes.",2,ans.frac(num,den),
          `The median splits the included area in half, at area $\\dfrac{${kept}k}{2}$ counted from $${cut}$, not from $0$.`,
          firstHalf?`The first included piece already contains more than half the included area. Solve $${K(w)}(m-${cut})=\\dfrac{${kept}k}{2}$ to get $m=${med}$.`
          :`The first included piece has area $${early}k$, less than half the included area. Solve $${early}k+${K(v)}(m-${split})=\\dfrac{${kept}k}{2}$ to get $m=${med}$.`)
      ]};
    }
  });
})(typeof globalThis!=="undefined"?globalThis:this);
