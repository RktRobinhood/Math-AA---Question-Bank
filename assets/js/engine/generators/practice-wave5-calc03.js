/* Wave 5 AA SL: second-derivative signs constrain how the turning points change. */
(function(root){
  "use strict";
  const {register,ans}=root.QBEngine, T=String.raw;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const pick=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const F=n=>ans.int(n).display;
  const mult=(n,s)=>n===1?s:n+s;
  register({type:"t5-cw5-gradient-shift-inflexion",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],
    syllabus:["5.7","5.8"],skills:["SL5.7.find-second-derivative","SL5.7.concavity","SL5.8.classify-stationary-points","SL5.8.points-of-inflexion"],
    unknown:"use-concavity-to-audit-changing-stationary-points",representation:"words",format:"value",
    levels:[5],calculator:false,title:"Stationary points and points of inflexion of a family of curves",
    build({rng}){
      const A=rng.int(1,4),d=rng.int(1,4),c=rng.int(-4,4),
        sign=rng.pick([-1,1]), mode=rng.pick(["impossible-claim","reverse-observation","outside-range"]);
      const H=2*A*d*d*d, left=c-d, right=c+d,
        boundary=sign*H, flat=c+sign*d, min=c-2*sign*d;
      const shift=c===0?"x":c>0?"x-"+c:"x+"+(-c);
      const grad=T`$f'(x)=${mult(A,"u^3")}-${3*A*d*d}u+m$`;
      const second=(v,k)=>T`$${v}u^2${k<0?"-":"+"}${Math.abs(k)}$`;
      const relation=
        T`At ${F(left)} the gradient is $m+${H}$; at ${F(right)} it is $m-${H}$. The gradient increases, then decreases between these values, then increases again.`;
      const classification=
        "For two local minima and one local maximum, the gradient must be zero once in each of these three intervals. So the first value must be positive and the second must be negative.";
      const factor=sign===1?T`(u-${d})^2(u+${2*d})`:T`(u+${d})^2(u-${2*d})`;
      let final;
      if(mode==="reverse-observation"){
        const target=c-sign*d;
        final=P(T`For a different value of $m$, the gradient of the curve at $x=${target}$ is zero. Find this value of $m$.`,2,ans.int(-boundary),
          T`The gradient at this point is $m${sign===1?"+":"-"}${H}$. Set this equal to zero to get $m=${-boundary}$.`);
      }else if(mode==="outside-range"){
        const test=sign*(H+rng.int(1,4));
        final=P(T`Find the number of local minimum points of the curve when $m=${test}$.`,2,ans.int(1),
          relation,"These two gradients now have the same sign. The gradient crosses zero exactly once, from negative to positive, so there is one local minimum.");
      }else{
        final=P("Is there a value of $m$ for which the curve has two stationary points of inflexion?",2,pick(rng,"no",[
          O("no",T`No. The gradients at the two points of inflexion differ by ${F(2*H)}.`),
          O("yes","Yes. When $m=0$, both gradients are zero."),
          O("always","Yes. The gradients are zero wherever the second derivative is zero.")
        ]),relation,"The two gradients cannot both be zero for the same value of $m$.");
      }
      return {params:{A,d,c,sign,mode,H,flat,min},stem:T`The gradient of a curve is ${grad}, where $u=${shift}$ and $m$ is a real constant. The $x$-coordinates of the points of inflexion do not depend on $m$.`,
        parts:[
          P("Which expression is equal to $f''(x)$?",2,pick(rng,"second",[
            O("second",second(3*A,-3*A*d*d)),O("add",second(3*A,3*A*d*d)),O("factor",second(6*A,-3*A*d*d)),O("drop",T`$${3*A}u^2$`)
          ]),T`Since $u=${shift}$, its derivative with respect to $x$ is $1$. Differentiating gives ${second(3*A,-3*A*d*d)}.`),
          P("The curve has two points of inflexion. Find the smaller of their $x$-coordinates.",2,ans.int(left),
            T`The second derivative is zero at $u=-${d}$ and $u=${d}$. It is positive outside these values and negative between them, so the concavity changes at both. The smaller $x$-coordinate is ${F(left)}.`),
          P("The curve has two local minimum points and one local maximum point if and only if $-H<m<H$, where $H>0$. Find the value of $H$.",3,ans.int(H),
            relation,classification,T`Solving the two inequalities gives $-${H}<m<${H}$.`),
          P(T`When $m=${sign===1?"H":"-H"}$, the curve has a stationary point of inflexion. Find its $x$-coordinate.`,2,ans.int(flat),
            T`At $x=${flat}$ the gradient is zero and the second derivative changes sign. It is a point of inflexion with a horizontal tangent.`),
          P(T`Find the $x$-coordinate of the local minimum point when $m=${sign===1?"H":"-H"}$.`,2,ans.int(min),
            T`The gradient can be factorized as $${A===1?"":A}${factor}$. Its sign changes from negative to positive only at $x=${min}$.`),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
