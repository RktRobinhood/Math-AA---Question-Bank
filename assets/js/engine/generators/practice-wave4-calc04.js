/* Original Practice Wave 4: a false equilibrium from a finite Euler step. */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans,fmt}=E,R=fmt.rat;
  const F=(n,d=1)=>"$"+fmt.frac(n,d)+"$";
  const V=q=>F(q.n,q.d);
  const O=(value,text,why)=>({value,text,why});
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const choice=(r,items,id)=>ans.choice(r,items.find(o=>o.value===id),items.filter(o=>o.value!==id),items.length);
  E.register({
    type:"t5-cw4-euler-true-equilibrium",home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],
    syllabus:["5.18"],skills:["AHL5.18.eulers-method","AHL5.18.separable"],
    unknown:"prevent-a-false-equilibrium-under-euler",representation:"words",format:"value",
    levels:[5],calculator:false,title:"When Euler reaches equilibrium too soon",
    build({rng:r}){
      const mode=r.pick(["hit","overshoot","nonmonotone"]);
      const A=r.int(12,28),y0=r.int(2,8),H=r.int(4,5),j=r.int(2,3);
      const T=mode==="nonmonotone"?r.int(4,7):1;
      const k=mode==="nonmonotone"?fmt.Q(r.pick([8,9]),10*T):
        mode==="hit"?fmt.Q(H*H,H+j):fmt.Q(2*H*H,2*(H+j)-1);
      const h=mode==="nonmonotone"?fmt.Q(T,2):fmt.Q(1,H),steps=mode==="nonmonotone"?2:j+1;
      const one=fmt.Q(1),qa=fmt.Q(A);
      const values=[fmt.Q(y0)];
      for(let i=0;i<steps;i++){
        const w=R.mul(R.mul(h,k),R.add(one,R.mul(i,h)));
        values.push(R.add(values.at(-1),R.mul(w,R.sub(qa,values.at(-1)))));
      }

      const factor=n=>fmt.Q(k.n*T*((1+T)*n-T),k.d*n*n);
      const lower=mode==="nonmonotone"?2:1;
      let min=lower;
      while(factor(min).n>=factor(min).d)min++;
      const bad=mode==="nonmonotone"?"A student says that when one step stays below the target, two steps must also do so. Which response is correct?":"A student says that getting a strictly increasing list below the target is enough to guarantee an accurate numerical answer. Which response is correct?";
      const verdict=mode==="nonmonotone"?[
        O("no","False: two steps may sample a larger coefficient, enough to cross the target.","A smaller step changes where the slope is evaluated."),
        O("yes","True: the smaller step always improves the qualitative behavior.","Check the second evaluation point before making this claim."),
        O("exact","True: the exact solution and Euler agree after each transition.","Euler freezes each slope rather than following the continuously changing rate.")
      ]:[
        O("no","False: the condition controls shape, not how small the error is.","The condition only checks the signs of the numerical gaps."),
        O("yes","True: any approximation that stays below the target must be close to the exact solution.","Two values can both lie below the same target and yet be far apart."),
        O("exact","True: a sequence below the target is exactly the same as the solution curve.","Euler varies with step size; the exact solution does not.")
      ];
      return {params:{mode,A,y0,T,h,k,steps,lower},stem:"A display's signal intensity $y$ approaches a target. For $x\\ge0$, the model is $y'=k(x+1)(A-y)$, with $y(0)=y_0$. Here $A="+A+"$, $y_0="+y0+"$ and $k="+fmt.frac(k.n,k.d)+"$.",
        parts:[
          P("Solve the model by separation. Which expression is the exact solution?",4,choice(r,[
            O("exp-minus","$A-(A-y_0)\\mathrm{e}^{-k\\left(x+\\dfrac{x^2}{2}\\right)}$","The gap stays positive for all finite x."),
            O("exp-plus","$A-(A-y_0)\\mathrm{e}^{k\\left(x+\\dfrac{x^2}{2}\\right)}$","The gap must decrease, not grow."),
            O("wrong-integral","$A-(A-y_0)\\mathrm{e}^{-k(x+x^2)}$","The integral of x is one half x squared."),
            O("wrong-gap","$(A-y_0)\\mathrm{e}^{-k\\left(x+\\dfrac{x^2}{2}\\right)}$","This is the gap, not the signal intensity.")],"exp-minus"),
            "Let $g=A-y$. Then $g'=-k(x+1)g$, so $\\ln g=-k\\left(x+\\dfrac{x^2}{2}\\right)+C$. The initial gap is $g(0)=A-y_0$.",
            "Thus $y=A-(A-y_0)\\mathrm{e}^{-k\\left(x+\\dfrac{x^2}{2}\\right)}$. The gap is strictly positive at every finite $x$; the exact solution never reaches its target in finite time."),
          P("Use Euler's method with step size "+V(h)+". Find the first new value of $y$.",1,
            ans.frac(values[1].n,values[1].d),"At $x=0$, apply $y_1=y_0+hk(A-y_0)$ to get "+V(values[1])+"."),
          P("Continue with the same step size. After "+F(steps)+" steps, how does the Euler estimate compare with the target?",2,
            choice(r,[
              O("below","It is still below the target.","Check the multiplier on the final gap."),
              O("equal","It reaches the target exactly.","The final gap is zero if its multiplier is zero."),
              O("above","It has gone above the target.","A negative gap means the estimate exceeds the target.")
            ],mode==="hit"?"equal":"above"),
            "The gaps stay positive until the last step. Its multiplier is "+V(R.sub(one,R.mul(R.mul(h,k),R.add(one,R.mul(steps-1,h)))))+".",
            mode==="hit"?"Euler lands at $A$ although the exact solution cannot. If continued, its zero slope keeps the estimate there.":"Euler overshoots $A$, which is impossible for this exact solution."),
          P("Now use $n$ equal steps on $[0,T]$. Which inequality is true exactly when all $n$ steps give a strictly larger estimate that is still below $A$?",3,choice(r,[
            O("strict","$kT((1+T)n-T)<n^2$","The last evaluated slope has the largest multiplier."),
            O("weak","$kT((1+T)n-T)\\le n^2$","Equality at the last step lands exactly on the target."),
            O("left-only","$kT<n$","This checks only the first multiplier, not the last one."),
            O("full-end","$kT(1+T)<n$","Euler's final evaluation uses the left endpoint of the last step, not T.")],"strict"),
            "Write $g_i=A-y_i$ and $h=\\dfrac{T}{n}$. The next gap is $g_{i+1}=[1-hk(1+ih)]g_i$. Positivity and strict decrease require $0<hk(1+ih)<1$.",
            "This multiplier is largest at $i=n-1$. Substitution gives $kT((1+T)n-T)<n^2$."),
          P("Using $T="+T+"$, find the least integer $n"+(lower===2?"\\ge2":"\\ge1")+"$ that satisfies this condition.",2,ans.int(min),
            "Check the strict bound for successive allowed integers. The least is "+F(min)+".",
            min===lower?"This is the first allowed integer.":"All smaller allowed step counts have a largest multiplier at least one."),
          P(bad,2,choice(r,verdict,"no"),mode==="nonmonotone"?
            "The maximum is "+V(factor(1))+" for one step and "+V(factor(2))+" for two. Only the first is below one. More steps do not universally preserve this property.":
            "The strict factor condition preserves the direction and side of approach. It supplies no bound on how close the approximations are to the exact solution.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
