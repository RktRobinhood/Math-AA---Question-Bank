/* Original Practice Wave 5 Challenges: fit a rational maximum; recover a saddle from sensor readings. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, T=String.raw;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const pick=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const F=(n,d=1)=>ans.frac(n,d).display, tex=(n,d=1)=>F(n,d).slice(1,-1);
  const I=(lo,hi)=>T`$[${lo},${hi}]$`;
  register({type:"t5-cw5-rational-response-audit",home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],
    syllabus:["5.6","5.8"],skills:["SL5.6.quotient-rule","SL5.8.stationary-point-conditions","SL5.8.closed-interval-extremes"],
    unknown:"test-rational-peak-report-and-restrict-domain",representation:"words",format:"value",
    levels:[5],calculator:false,title:"Check a peak report and find the best allowed setting",
    build({rng}){
      const mode=rng.pick(["left","lower-boundary","inside","upper-boundary","right","height-conflict"]);
      const p=rng.int(3,10),m=rng.int(1,7),a=2*p+m,r=rng.int(1,2),s=rng.int(1,2);
      const reported=mode==="height-conflict"?m+rng.int(1,3):m;
      const [lo,hi]=({
        left:[p-2,p-1],"lower-boundary":[p,p+s],inside:[p-r,p+s],
        "upper-boundary":[p-r,p],right:[p+1,p+2],"height-conflict":[p-r,p+s]
      })[mode];
      const best=Math.min(Math.max(p,lo),hi);
      const D=(num,den)=>T`$\dfrac{${num}}{${den}}$`;
      return {params:{mode,p,m,a,reported,lo,hi},
        stem:T`A machine’s response at setting $x$ is $R(x)=\dfrac{x(${a}-x)}{x+b}$, where $0\le x\le ${a}$ and $b>0$. A report says the response peaks at setting $x=${p}$ and that the peak height is ${F(reported)}. Assume the reported setting is correct. Check the reported height.`,
        parts:[
          P("Which expression gives $R'(x)$?",3,pick(rng,"quotient",[
            O("quotient",D(T`${a}b-2bx-x^2`,"(x+b)^2")),
            O("sign",D(T`${a}b-2bx+x^2`,"(x+b)^2")),
            O("power",D(T`${a}b-2bx-x^2`,"x+b")),
            O("factor",D(T`${a}b-2bx-x^2`,"x^2+b^2"))]),
            T`The quotient rule gives numerator $(${a}-2x)(x+b)-x(${a}-x)$ and denominator $(x+b)^2$. Expand the numerator and collect terms.`),
          P(T`Use the reported peak setting to find the exact value of $b$.`,2,ans.frac(p*p,m),
            T`The peak is inside the domain, so $R'(${p})=0$. The numerator there is $${m===1?"":m}b-${p*p}$, giving $b=${tex(p*p,m)}$.`),
          P(T`With that value of $b$, calculate the actual peak height.`,2,ans.int(m),
            T`Substitute $x=${p}$ and $b=${tex(p*p,m)}$ into $R(x)$ to get ${F(m)}.`,
            reported===m?"The reported height agrees.":"The reported height is not possible with the reported peak setting."),
          P("Which argument shows the peak is a maximum over the entire domain?",2,pick(rng,"global",[
            O("global",T`With $H$ the actual peak height, $H-R(x)=\dfrac{(x-${p})^2}{x+b}$ is never negative.`),
            O("stationary","A stationary point is always a global maximum."),
            O("ends",T`$R(x)$ is zero at both endpoints, so every interior point is a global maximum.`)]),
            T`Since $x+b>0$, the displayed difference is non-negative and is zero only when $x=${p}$. Alternatively the numerator of $R'(x)$ decreases strictly on the domain and changes sign from positive to negative at $x=${p}$.`),
          P(T`A safety limit restricts the allowed settings to ${I(lo,hi)}, including both endpoints. Find the setting that now gives the greatest response.`,2,ans.int(best),
            best===p?T`The permitted interval includes the global peak at $x=${p}$, even if it is an endpoint.`:
              T`The response is ${best===hi?"increasing":"decreasing"} throughout this interval, so use the ${best===hi?"right":"left"} endpoint at $x=${best}$.`),
          P("Find this greatest allowed response. Give an exact value.",2,ans.frac(best*(a-best)*m,best*m+p*p),
            T`Substitute $x=${best}$ into $R(x)$ using the recovered value of $b$. The response is ${F(best*(a-best)*m,best*m+p*p)}.`)
        ]};
    }
  });

  const C=(k,x)=>k===1?x:k===-1?"-"+x:k+x;
  const L=k=>T`$y=${C(k,"x")}$`, point=(x,y)=>T`$(${x},${y})$`;
  const S=k=>k>0?T`$y-${C(k,"x")}$`:T`$y+${C(-k,"x")}$`;
  const E=(k,sgn)=>T`\mathrm{e}^{${sgn<0?"-":""}${C(k,"t")}}`;
  register({type:"t5-cw5-saddle-sensor-recovery",home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],
    syllabus:["1.15","5.17"],skills:["AI-AHL1.15.eigenvalues","AI-AHL1.15.eigenvectors","AI-AHL5.17.particular-solution","AI-AHL5.17.long-term"],
    unknown:"recover-saddle-trajectory-and-test-sensors",representation:"words",format:"value",
    levels:[5],calculator:true,title:"Recover a path from sensor readings",
    build({rng}){
      const mode=rng.pick(["positive-cross","negative-cross","positive-no-cross","negative-no-cross","converge"]);
      const channel=rng.pick(["stable-only","unstable-zero","unstable-nonzero","sees-both"]);
      const u=rng.int(1,3),v=-rng.int(1,3),q=rng.int(1,2),k=(u-v)*q;
      const h=q*(-u-v), i=2*q, j=-2*q*u*v, l=-h;
      const cross=mode.endsWith("-cross"), sign=mode.startsWith("negative")?-1:1;
      const a=mode==="converge"?0:sign*rng.int(1,3), b=mode==="converge"?rng.pick([-1,1])*2*rng.int(1,5):
        (cross?-sign*2*(Math.abs(a)+rng.int(1,4)):sign*2*rng.int(1,5));
      const x0=a+b,xT=2*a+b/2;
      const c=rng.int(2,7),d=rng.pick([-1,1])*rng.int(1,3),t0=(v-u)*c;
      const state=(g,s)=>point(g+s,u*g+v*s);
      const joint=(a0,b0,a1,b1)=>state(a0,b0)+" and "+state(a1,b1);
      const long=a===0?"origin":a>0?"right":"left";
      const expression=T`$x(t)=A${E(k,1)}+B${E(k,-1)}$`;
      const time=Math.log(-b/a)/(2*k);
      let sensor;
      if(channel==="stable-only"){
        sensor=P(T`For a separate run, a sensor reports ${S(u)}. At $t=0$ it reads ${F(t0)}. Which pair of starting points gives the same readings for all $t$, with one run converging to the origin and the other diverging?`,3,
          pick(rng,"same-and-split",[
            O("same-and-split",joint(0,c,d,c)),O("different",joint(0,c,d,c+1)),O("both-diverge",joint(d,c,-d,c)),O("both-converge",joint(0,c,0,c+1))
          ]),
          T`For $x(t)=A${E(k,1)}+B${E(k,-1)}$, the corresponding $y(t)$ is $uA${E(k,1)}+vB${E(k,-1)}$, where $u=${u}$ and $v=${v}$. The sensor cancels the growing term. Its initial reading fixes $B=${c}$ but not $A$.`,
          T`The two states are ${joint(0,c,d,c)}. The first has no growing term, but the second does.`);
      } else if(channel==="unstable-zero"||channel==="unstable-nonzero"){
        const start=channel==="unstable-zero"?0:(u-v)*d;
        sensor=P(T`For a separate run, a sensor reports ${S(v)}. At $t=0$ it reads ${F(start)}. What does the reading tell you?`,3,
          pick(rng,start===0?"converge-not-position":"diverge-not-position",[
            O("converge-not-position","The run converges to the origin, but the starting point is not determined."),
            O("diverge-not-position","The run diverges, but the starting point is not determined."),
            O("neither","It tells you neither the long-term behavior nor the starting point."),
            O("both","It determines both the long-term behavior and the starting point.")]),
          T`The sensor cancels the decaying term, so its initial reading is $(u-v)A$ for $u=${u}$ and $v=${v}$. This determines $A$, but not $B$.`,
          start===0?"The reading is zero, so there is no growing term.":"The reading is non-zero, so the growing term is present.");
      } else {
        sensor=P(T`For a separate run, the $x$ sensor is unavailable. Which replacement can recover the starting point from its readings at $t=0$ and $t=T$?`,3,
          pick(rng,"y",[
            O("y","Measure $y$."),O("stable",T`Measure ${S(u)}.`),O("unstable",T`Measure ${S(v)}.`)
          ]),
          T`The $y$ sensor sees both modes because the two eigenvectors have non-zero $y$-components. Their contributions change by factors $2$ and $\dfrac{1}{2}$, so two readings determine both coefficients.`,
          T`Each alternative cancels one mode. Even a complete record from that sensor would leave one coefficient unknown.`);
      }
      return {params:{mode,channel,u,v,k,h,i,j,l,x0,xT,c,d},stem:T`A point $(x,y)$ moves in the plane. Its velocity is $\begin{pmatrix}x'\\y'\end{pmatrix}=\begin{pmatrix}${h}&${i}\\${j}&${l}\end{pmatrix}\begin{pmatrix}x\\y\end{pmatrix}$. A sensor records $x(0)=${x0}$ and $x(T)=${xT}$, where $T=\dfrac{\ln 2}{${k}}$ seconds.`,
        parts:[
          P("Find the positive eigenvalue of the matrix.",2,ans.int(k),
            T`Set $\det(M-\lambda I)=0$, where $M$ is the given matrix. The determinant simplifies to $\lambda^2-${k*k}$, giving eigenvalues ${F(k)} and ${F(-k)}.`),
          P("Which line contains the starting positions whose paths approach the origin?",2,pick(rng,"stable",[
            O("stable",L(v)),O("unstable",L(u)),O("x-axis","$y=0$")]),
            T`The first row of the eigenvector equations gives an eigenvector ${point(1,v)} for $\lambda=-${k}$, and ${point(1,u)} for $\lambda=${k}$. Only the negative eigenvalue gives decay.`),
          P(T`Write ${expression}. Find $A$.`,2,ans.int(a),
            T`The factors at time $T$ are $2$ and $\dfrac{1}{2}$. Solve $A+B=${x0}$ and $2A+\dfrac{B}{2}=${xT}$ to get $A=${a}$.`),
          P(T`Find $B$ in the same expression for $x(t)$.`,2,ans.int(b),
            T`Use $B=x(0)-A$. This gives $B=${b}$.`),
          cross?
            P(T`At what time after the start does this point cross the $y$-axis? Give your answer in seconds to three significant figures.`,2,ans.sf(time,3),
              T`Set $x(t)=0$. This gives $${E(2*k,1)}=${tex(-b,a)}$, so $t=\dfrac{1}{${2*k}}\ln\left(${tex(-b,a)}\right)$.`,
              T`Later, the term with positive eigenvalue dominates. The point heads away from the origin along the ${a>0?"positive":"negative"} $x$ direction of the line ${L(u)}.`):
            P(T`What is the long-term behavior of this point?`,2,pick(rng,long,[
              O("origin","It approaches the origin."),O("right",T`It moves away, tending to the ray of ${L(u)} with $x>0$.`),
              O("left",T`It moves away, tending to the ray of ${L(u)} with $x<0$.`)
            ]),
            a===0?"Only the decaying term remains, so both coordinates tend to zero.":
              T`The growing term dominates and has ${a>0?"positive":"negative"} coefficient. The decaying term tends to zero, so the position approaches the indicated direction along ${L(u)}.`),
          sensor
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
