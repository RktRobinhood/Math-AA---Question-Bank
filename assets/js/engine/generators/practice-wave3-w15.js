/* Original Wave 3 Challenge W15 (ledger #319). */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans}=E,T=String.raw;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const choose=(rng,opts,key)=>ans.choice(rng,opts.find(o=>o.value===key),opts.filter(o=>o.value!==key),opts.length);
  const F=(n,d=1)=>ans.frac(n,d).display.replace(/\d{4,}/g, x=>x.replace(/\B(?=(\d{3})+(?!\d))/g,"\\,"));
  const show=(a,d=1)=>F(a,d).slice(1,-1);
  E.register({
    type:"t5-wave3-same-volume-profiles",home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],syllabus:["5.12","5.11"],
    skills:["AI-AHL5.12.volume-x-axis","AI-AHL5.11.exact-definite-integral","AI-AHL5.11.rewrite-integrand"],
    unknown:"use-volume-and-radius-to-distinguish-profiles",representation:"words",format:"value",levels:[5],calculator:true,
    title:"Compare two solids of revolution with the same volume",
    build({rng}){
      const R=rng.int(3,9),L=2*rng.int(3,12), j=rng.int(3,4*R);
      const lo=12*R-2*j,hi=12*R-j; // minima with signs - and +, in twelfths.
      const level=rng.pick([-2,-1,0,1,2]), floor=level===-2?2*lo-6:level===-1?2*lo:level===0?lo+hi:level===1?2*hi:2*hi+6;
      const volumeNum=L*(180*R*R+j*j);
      const mode=rng.pick(["threshold","plus-cap","minus-cap"]);
      const sign=mode==="minus-cap"?"negative":"positive";
      const designFloor=rng.int(2,6*R-2);
      const capPair=mode==="minus-cap"?[3*designFloor,12]:[3*designFloor,6];
      const cap=Math.min(R,capPair[0]/capPair[1]);
      const atFloor=level===2?"neither":level>=0?"positive":"both";
      const compare=T`For positive $k$, the smallest radius is at the midpoint and equals $R-\dfrac{k}{3}$. For negative $k$, the smallest radius is at the two ends and equals $R-\dfrac{2|k|}{3}$. For the volume in the question, these radii are ${F(hi,12)} and ${F(lo,12)} centimetres respectively.`;
      const choices=[O("positive","Only the positive value.","The solid is narrowest in the middle for positive $k$ and at the ends for negative $k$. Compare both radii with the given minimum."),
        O("negative","Only the negative value.","For the same $|k|$, the negative value gives the smaller minimum radius."),
        O("both","Both values.","Compare the smallest radius for each value of $k$ with the given minimum."),
        O("neither","Neither value.","A smallest radius exactly equal to the given minimum is allowed.")];
      const end=mode==="threshold"?
        P(T`The radius of the solid must be at least ${F(floor,24)} centimetres at every point. Which of the two possible values of $k$ satisfy this condition?`,3,choose(rng,choices,atFloor),compare,T`Compare each of these radii with ${F(floor,24)} centimetres.`):
        P(T`A new solid has the same $R$ and $L$ but can have any volume. The value of $k$ must be ${sign}, with $-${R}\le k\le ${R}$, and the radius must be at least ${F(6*R-designFloor,6)} centimetres at every point. Find the exact largest possible value of $|k|$.`,3,cap===R?ans.int(R):ans.frac(...capPair),compare,
          T`For ${sign} $k$, the condition on the radius gives $|k|\le ${show(...capPair)}$. Also $|k|\le R=${R}$. The largest possible value of $|k|$ is the smaller of these, which is ${cap===R?F(R):F(...capPair)}.`);
      return {params:{R,L,j,level,floor,mode,designFloor},stem:T`A solid is formed by rotating the curve $y=r(x)$, for $0\le x\le L$, through $2\pi$ radians about the $x$-axis. Here $r(x)=R+k\left(u^2-\dfrac{1}{3}\right)$ and $u=\dfrac{2x}{L}-1$, where $R=${R}$, $L=${L}$ and $-R\le k\le R$. All lengths are in centimetres. The volume of the solid is exactly $${show(volumeNum,180)}\pi$ cubic centimetres.`,
        parts:[
          P(T`The area between the curve and the $x$-axis for $0\le x\le L$ does not depend on $k$. Find this area, in square centimetres.`,3,ans.int(R*L),T`Since $\mathrm{d}x=\dfrac{L}{2}\mathrm{d}u$, the integral of $k\left(u^2-\dfrac{1}{3}\right)$ is zero: from $-1$ to $1$, the integrals of $u^2$ and of $\dfrac{1}{3}$ are both $\dfrac{2}{3}$. The area is $LR=${R*L}$.`),
          P(T`Which expression gives the volume of the solid, in cubic centimetres, in terms of $k$?`,4,choose(rng,[
            O("quadratic",T`$\pi L\left(R^2+\dfrac{4}{45}k^2\right)$`,"The integral of the term in $k^2$ is not zero."),
            O("flat",T`$\pi LR^2$`,"The integral of the term in $k$ is zero, but the integral of the term in $k^2$ is not."),
            O("linear",T`$\pi L\left(R^2+\dfrac{4}{45}Rk\right)$`,"The linear term integrates to zero."),
            O("one-sided",T`$\pi L\left(R^2+\dfrac{8}{45}k^2\right)$`,"Include the factor from changing variables as well as both halves of the integral.")],"quadratic"),
            T`Use $V=\pi\int_{0}^{L} r(x)^2\,\mathrm{d}x$. Expand as $R^2+2Rk\left(u^2-\dfrac{1}{3}\right)+k^2\left(u^4-\dfrac{2}{3}u^2+\dfrac{1}{9}\right)$. Over $-1\le u\le 1$ the middle integral is zero. The final integral without $k^2$ is $\dfrac{2}{5}-\dfrac{4}{9}+\dfrac{2}{9}=\dfrac{8}{45}$. Multiplying all terms by $\dfrac{\pi L}{2}$ gives the result.`),
          P(T`Hence find the exact value of $|k|$.`,3,ans.frac(j,4),T`Divide the given volume by $\pi L$ and subtract $R^2$. Then $\dfrac{4}{45}k^2=${show(j*j,180)}$, so $k=\pm${show(j,4)}$. The volume alone does not determine the sign.`),
          end]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
