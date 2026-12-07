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
    levels:[5],calculator:false,title:"When a turning point becomes a stationary point of inflexion",
    build({rng}){
      const A=rng.int(1,4),d=rng.int(1,4),c=rng.int(-4,4),
        sign=rng.pick([-1,1]), mode=rng.pick(["impossible-claim","reverse-observation","outside-range"]);
      const H=2*A*d*d*d, left=c-d, right=c+d,
        boundary=sign*H, flat=c+sign*d, min=c-2*sign*d;
      const shift=c===0?"x":c>0?"x-"+c:"x+"+(-c);
      const grad=T`$f'(x)=${mult(A,"u^3")}-${3*A*d*d}u+m$`;
      const second=(v,k)=>T`$${v}u^2${k<0?"-":"+"}${Math.abs(k)}$`;
      const relation=
        T`At ${F(left)} the gradient is $m+${H}$; at ${F(right)} it is $m-${H}$. The gradient increases, decreases, then increases on the three intervals.`;
      const classification=
        "For two minima and one maximum, the gradient must cross zero in each interval. That requires the first value to be positive and the second to be negative.";
      const factor=sign===1?T`(u-${d})^2(u+${2*d})`:T`(u+${d})^2(u-${2*d})`;
      let final;
      if(mode==="reverse-observation"){
        const target=c-sign*d;
        final=P(T`For a different value of $m$, the gradient at $x=${target}$ is zero. Find that value of $m$.`,2,ans.int(-boundary),
          T`The curve changes concavity there. Set its gradient $m${sign===1?"+":"-"}${H}$ equal to zero to get $m=${-boundary}$.`);
      }else if(mode==="outside-range"){
        const test=sign*(H+rng.int(1,4));
        final=P(T`For another curve, $m=${test}$. How many local minima does it have?`,2,ans.int(1),
          relation,"The two listed gradients now have the same sign. The gradient crosses zero exactly once, from negative to positive, so there is one local minimum.");
      }else{
        final=P("Can any one curve in the family have two stationary points of inflexion?",2,pick(rng,"no",[
          O("no",T`No. The gradients at the two points of inflexion differ by ${F(2*H)}.`),
          O("yes","Yes. For the middle value of the parameter, both gradients are zero."),
          O("always","Yes. The gradients are zero wherever the second derivative is zero.")
        ]),relation,"The two gradients cannot both be zero for the same parameter.");
      }
      return {params:{A,d,c,sign,mode,H,flat,min},stem:T`The gradient of a curve is ${grad}, where $u=${shift}$ and $m$ is a real constant. Changing $m$ changes the gradient but not where the curve changes concavity.`,
        parts:[
          P("Which expression gives the second derivative?",2,pick(rng,"second",[
            O("second",second(3*A,-3*A*d*d)),O("add",second(3*A,3*A*d*d)),O("factor",second(6*A,-3*A*d*d)),O("drop",T`$${3*A}u^2$`)
          ]),T`Since $u=${shift}$, its derivative with respect to $x$ is $1$. Differentiating gives ${second(3*A,-3*A*d*d)}.`),
          P("Find the smaller x-coordinate where the curve changes concavity.",2,ans.int(left),
            T`The second derivative is zero at $u=-${d}$ and $u=${d}$. It is positive outside these values and negative between them, so the concavity changes at both. The smaller x-coordinate is ${F(left)}.`),
          P("Find the positive number $H$ such that the curve has two local minima and one local maximum exactly when $-H<m<H$.",3,ans.int(H),
            relation,classification,T`Solving the two inequalities gives $-${H}<m<${H}$.`),
          P(T`Take $m=${boundary}$. Find the x-coordinate of the stationary point of inflexion.`,2,ans.int(flat),
            T`At $x=${flat}$ the gradient is zero and the second derivative changes sign. It is a point of inflexion with a horizontal tangent.`),
          P("For that same value of the parameter, find the x-coordinate of the local minimum.",2,ans.int(min),
            T`The gradient factors as $${A===1?"":A}${factor}$. Its sign changes from negative to positive only at $x=${min}$.`),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
