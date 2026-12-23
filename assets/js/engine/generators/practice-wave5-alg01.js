/* AA HL Wave 5: use conjugate roots to certify a whole quartic root set. */
(function(root){
  "use strict";
  const {register,ans}=root.QBEngine,T=String.raw;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const pick=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const F=n=>ans.int(n).display;
  const skills=["AHL1.14.conjugate-root","AHL1.14.roots-geometry","AHL2.12.factorise-solve","AHL2.12.root-property"];
  register({type:"t1-cw5-quartic-circle",home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],
    syllabus:["1.14","2.12"],skills,unknown:"certify-four-roots-on-one-circle",representation:"words",format:"value",
    levels:[5],calculator:false,title:"When are all four roots on one circle?",
    build({rng}){
      const R=rng.int(2,7),m=rng.int(1,2*R-2), H=m*m+2*R*R, k=2*R-m, L=H-k*k;
      const mode=rng.pick(["lower-endpoint","upper-endpoint","counterexample"]);
      const given=H-(k+1)**2;
      const rel=(sign,coeff)=>T`$w^2${sign}${2*m}w+B-${coeff}=0$`;
      const why=T`If $z$ is on the circle, then $\overline z=\dfrac{${R*R}}{z}$, so $w=z+\overline z$ lies between $${-2*R}$ and $${2*R}$. Conversely, for any $w$ in this closed interval, the roots of $z^2-wz+${R*R}=0$ are a conjugate pair or a repeated real root. Their product is $${R*R}$, giving modulus $${R}$.`;
      let final;
      if(mode==="lower-endpoint"){
        final=P("When $B=L$, find the repeated real root.",2,ans.int(R),
          T`At the lower endpoint, the larger $w$ is $${2*R}$. Its quadratic is $(z-${R})^2=0$, so the repeated real root is $${R}$.`);
      }else if(mode==="upper-endpoint"){
        final=P("When $B=H$, which statement about the roots is correct?",2,pick(rng,"pair",[
          O("pair","There are two distinct non-real conjugate roots, each repeated."), O("four","There are four distinct non-real roots."),
          O("real","There is one repeated real root and a non-real conjugate pair."), O("same","There is one real root of multiplicity four.")
        ]),T`The two $w$ values coincide at $${m}$. The one quadratic $z^2-${m===1?"":m}z+${R*R}=0$ is repeated and has negative discriminant.`);
      }else{
        final=P(T`A student claims that all the roots must lie on the circle because their product is $${R**4}$. For $B=${given}$, find the number of roots that lie on the circle, counted with multiplicity.`,2,ans.int(2),
          T`The larger $w$ is $${2*R+1}$, outside the interval, but the other is $${2*m-2*R-1}$, strictly inside. Thus only one conjugate pair lies on the circle. The root product is still $${R**4}$.`);
      }
      return {params:{R,m,H,L,mode,given},stem:T`The polynomial $P_B(z)=z^4-${2*m}z^3+Bz^2-${2*m*R*R}z+${R**4}$ is defined for each real constant $B$. This question is about the values of $B$ for which all the roots of $P_B(z)=0$ lie on the circle $|z|=${R}$. Since zero is not a root, let $w=z+\dfrac{${R*R}}{z}$.`,
        parts:[
          P("Which equation in $w$ is equivalent to $P_B(z)=0$?",2,pick(rng,"right",[
            O("right",rel("-",2*R*R)),O("plus",rel("+",2*R*R)),O("one",rel("-",R*R)),O("square",rel("-",R**4))
          ]),T`Divide the quartic equation by $z^2$. Expanding $w^2$ gives the first and last terms of that equation plus $${2*R*R}$. Collect terms to get ${rel("-",2*R*R)}.`),
          P(T`Find the greatest value of $w$ when $|z|=${R}$.`,2,ans.int(2*R),why),
          P("All four roots, counted with multiplicity, lie on the circle when $L\\le B\\le H$. Find the value of $L$.",3,ans.int(L),
            T`The two values of $w$ are $${m}\pm\sqrt{${H}-B}$. Both must lie in the closed interval. Since $${m}>0$, the upper bound is the tighter one: $\sqrt{${H}-B}\leq${k}$. Thus the lower endpoint is ${F(L)}.`),
          P("Find the value of $H$.",2,ans.int(H),T`The two values of $w$ must be real. The expression under the square root is nonnegative exactly when $B\leq${H}$. The equality is included.`),
          P("Find the number of integer values of $B$ for which there are four distinct non-real roots, all on the circle.",2,ans.int(H-L-1),
            "Exclude both endpoints: at one endpoint a quadratic has a repeated real root, and at the other the two quadratics coincide. The valid integers are strictly between the endpoints."),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
