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
      const bad=mode==="nonmonotone"?"A student says that if the estimate with one step is less than $A$, then both estimates with two steps must also be less than $A$. Which response is correct?":"A student says that if the estimates increase at every step and are all less than $A$, then they must be close to the exact values. Which response is correct?";
      const verdict=mode==="nonmonotone"?[
        O("no","False: the second of two steps uses a larger value of $x$, so the gradient can be large enough to take the estimate above $A$.","With a smaller step, the gradient is found at different values of $x$."),
        O("yes","True: a smaller step always keeps the estimate on the correct side of $A$.","Check the second step before deciding."),
        O("exact","True: the estimates are equal to the exact values after each step.","Euler's method uses a constant gradient in each step, but the gradient of the solution changes all the time.")
      ]:[
        O("no","False: the estimates can increase and stay below $A$ but still have large errors.","The condition does not say how large the errors are."),
        O("yes","True: any estimate that is less than $A$ must be close to the exact value.","Two values can both be less than $A$ and still be far apart."),
        O("exact","True: estimates that are less than $A$ are always equal to the exact values.","The estimates depend on the step size; the exact values do not.")
      ];
      return {params:{mode,A,y0,T,h,k,steps,lower},stem:"The variable $y$ satisfies the differential equation $\\dfrac{\\mathrm{d}y}{\\mathrm{d}x}=k(x+1)(A-y)$ for $x\\ge0$, with $y(0)=y_0$. In this question $A="+A+"$, $y_0="+y0+"$ and $k="+fmt.frac(k.n,k.d)+"$.",
        parts:[
          P("Solve the differential equation by separating the variables. Which expression is the exact solution for $y$?",4,choice(r,[
            O("exp-minus","$A-(A-y_0)\\mathrm{e}^{-k\\left(x+\\dfrac{x^2}{2}\\right)}$","The difference between $A$ and $y$ stays positive for all values of $x$."),
            O("exp-plus","$A-(A-y_0)\\mathrm{e}^{k\\left(x+\\dfrac{x^2}{2}\\right)}$","The difference between $A$ and $y$ must decrease, not increase."),
            O("wrong-integral","$A-(A-y_0)\\mathrm{e}^{-k(x+x^2)}$","The integral of $x$ is one half of $x^2$."),
            O("wrong-gap","$(A-y_0)\\mathrm{e}^{-k\\left(x+\\dfrac{x^2}{2}\\right)}$","This is $A-y$, not $y$.")],"exp-minus"),
            "Let $g=A-y$. Then $g'=-k(x+1)g$, so $\\ln g=-k\\left(x+\\dfrac{x^2}{2}\\right)+C$. The initial value is $g(0)=A-y_0$.",
            "Thus $y=A-(A-y_0)\\mathrm{e}^{-k\\left(x+\\dfrac{x^2}{2}\\right)}$. The value of $A-y$ is positive for all $x$, so the exact solution never reaches $A$."),
          P("Use Euler's method with step size "+V(h)+". Find the estimate of $y$ after one step.",1,
            ans.frac(values[1].n,values[1].d),"At $x=0$, apply $y_1=y_0+hk(A-y_0)$ to get "+V(values[1])+"."),
          P("The same step size is used for more steps. How does the estimate of $y$ after "+F(steps)+" steps compare with $A$?",2,
            choice(r,[
              O("below","It is less than $A$.","Calculate $A-y$ after the last step."),
              O("equal","It is equal to $A$.","This is correct only if $A-y$ is zero after the last step."),
              O("above","It is greater than $A$.","This is correct only if $A-y$ is negative after the last step.")
            ],mode==="hit"?"equal":"above"),
            "The value of $A-y$ is positive before the last step. In the last step it is multiplied by "+V(R.sub(one,R.mul(R.mul(h,k),R.add(one,R.mul(steps-1,h)))))+".",
            mode==="hit"?"The estimate is equal to $A$, although the exact solution never reaches $A$. In any further steps the gradient is zero, so the estimate does not change.":"The estimate is greater than $A$, which is impossible for the exact solution."),
          P("Euler's method is now used with $n$ equal steps from $x=0$ to $x=T$. Which inequality gives the condition for every step to increase the estimate and for every estimate to be less than $A$?",3,choice(r,[
            O("strict","$kT((1+T)n-T)<n^2$","Consider the last step, where $x+1$ is greatest."),
            O("weak","$kT((1+T)n-T)\\le n^2$","If the two sides are equal, the last estimate is equal to $A$."),
            O("left-only","$kT<n$","This checks only the first step, not the last one."),
            O("full-end","$kT(1+T)<n$","In the last step, Euler's method uses the value of $x$ at the start of the step, not $T$.")],"strict"),
            "Write $g_i=A-y_i$ and $h=\\dfrac{T}{n}$. Then $g_{i+1}=[1-hk(1+ih)]g_i$. For $g_i$ to be positive and decreasing, $0<hk(1+ih)<1$.",
            "The expression $hk(1+ih)$ is greatest at $i=n-1$. Substitution gives $kT((1+T)n-T)<n^2$."),
          P("Using $T="+T+"$, find the least integer $n"+(lower===2?"\\ge2":"\\ge1")+"$ that satisfies this condition.",2,ans.int(min),
            "Check the inequality for each integer in turn. The least is "+F(min)+".",
            min===lower?"This is the first integer allowed.":"The inequality is not true for any smaller integer allowed."),
          P(bad,2,choice(r,verdict,"no"),mode==="nonmonotone"?
            "The greatest value of $hk(1+ih)$ is "+V(factor(1))+" for one step and "+V(factor(2))+" for two steps. Only the first is less than one, so using more steps does not always keep the estimates below $A$.":
            "The condition in part (d) makes the estimates increase and stay below $A$. It does not say how close they are to the exact values.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
