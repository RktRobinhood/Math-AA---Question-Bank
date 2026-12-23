/* Ten original 2021-syllabus practice families; exam references are skill metadata only. */
(function(root) {
"use strict";
const E=root.QBEngine,{ans:A,fmt:F}=E;
const {num,sf}=F;
const R=(ss,...xs)=>String.raw({raw:ss},...xs).replace(/@/g,"\\");
const I=(lo,hi,expr,v="x")=>R`@int_{${lo}}^{${hi}}${expr}@,@mathrm{d}${v}`;
const q=(stem,params,...parts)=>({stem,params,parts});
const p=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const J=(x)=>A.int(x), S=(x)=>A.sf(x,3), X=(x)=>A.self(x);
const T=(x)=>F.m(String(x));
const add=(name,unknown,representation,level,home,code,skills,title,build)=>
 E.register({type:"w5-calculus-"+name,unknown,representation,format:"value",levels:[level],home,syllabus:[code],skills:skills.split(" "),title,calculator:level===4||(home==="ai-sl"&&level===2),source:"original-wave-5",build});
const area=(id,u,r,l,s,t,b)=>add(id,u,r,l,"ai-sl","5.5",s,t,b);
const opt=(id,u,r,l,s,t,b)=>add(id,u,r,l,"ai-sl","5.7",s,t,b);
const aa=(id,u,r,l,c,s,t,b)=>add(id,u,r,l,"aa-sl",c,s,t,b);

area("area-share-by-strip","proportion-from-unintegrated-strip","equation",2,
"SL5.5.definite-integral-gdc SL5.5.area-positive","Find part of an area as a percentage of the whole",({rng:r})=>{
 const a=r.int(2,7),b=r.int(3,18),w=r.int(2,6),l=r.int(1,4),u=l+w,H=u+r.int(2,6);
 const expr=R`@dfrac{${b}}{x+${a}}`,val=(m,n)=>b*Math.log((n+a)/(m+a));
 const strip=val(l,u),whole=val(0,H),pct=100*strip/whole;
 return q(R`The region $R$ is bounded by the curve $y=${expr}$, the $x$-axis and the lines $x=0$ and $x=${H}$. The region $S$ is the part of $R$ for which $${l}@le x@le${u}$.`,{a,b,l,u,H},
 p("Find the area of $S$. Give your answer to three significant figures.",2,S(strip),
   R`Integrate the positive height: $${I(l,u,expr)}@approx${sf(strip)}$ square units.`),
 p("Find the area of $S$ as a percentage of the area of $R$. Give your answer to three significant figures.",2,S(pct),
   R`The area of $R$ is $${I(0,H,expr)}@approx${sf(whole)}$. Divide the unrounded area of $S$ by the unrounded area of $R$ and multiply by $100$: $${sf(pct)}@%$.`));
});

area("two-nozzle-meter","reconstruct-independent-accumulation","table",2,
"SL5.5.total-change-from-rate SL5.5.definite-integral-gdc","Find the volume from each of two pipes",({rng:r})=>{
 const a=r.int(3,12),k=r.int(2,8)/5,L=r.int(2,7),v=Math.ceil(a+k*L)+r.int(2,8),pre=r.int(11,51),post=pre+L*v;
 const expr=R`${a}+${k===1?"":num(k)}t`,n1=a*L+k*L*L/2,n2=L*v-n1;
 const item=q(R`A meter measures the total volume of water that flows into a tank through two pipes, A and B. The table shows the meter readings at the start and at the end of a test. During the test, water flows through pipe A at a rate of $${expr}$ litres per minute, where $t$ is the time in minutes from the start.`,{a,k,L,pre,post},
 p("Find the volume of water, in litres, that flows through pipe A during the test. Give your answer to three significant figures.",2,S(n1),
   R`Integrate the rate over the test interval: $${I(0,L,expr,"t")}@approx${sf(n1)}$ litres.`),
 p("Find the volume of water, in litres, that flows through pipe B during the test. Give your answer to three significant figures.",2,S(n2),
   R`The total volume through both pipes is $${post}-${pre}=${L*v}$ litres. Subtract the unrounded volume for pipe A to obtain $${sf(n2)}$ litres.`));
 return {...item,table:{head:["Time (minutes)",T(0),T(L)],rows:[["Meter reading (litres)",T(pre),T(post)]]}};
});

area("quadratic-area-budget","recover-partition-then-height","equation",3,
"SL5.5.area-expression SL5.5.area-positive","Split an area using a proportion, then find the height at the cut",({rng:r})=>{
 const a=r.int(2,9),L=r.int(3,8),d=r.int(2,5),n=r.int(1,d-1),n3=n**3,d3=d**3;
 const cutN=L*n,heightN=a*cutN**2,wholeN=a*L**3;
 return q(R`A region is bounded by the curve $y=${a}x^{2}$, the $x$-axis and the line $x=${L}$. The line $x=c$ divides the region into two parts. The area of the part to the left of this line is $${F.frac(n3,d3)}$ of the total area.`,{a,L,n:n3,d:d3},
  p("Find the exact total area of the region.",2,A.frac(wholeN,3),
    R`The antiderivative is $@dfrac{${a}x^{3}}{3}$. Hence $${I(0,L,a+"x^{2}")}= @dfrac{${a}(@,${L}@,)^{3}}{3}=${F.frac(wholeN,3)}$.`),
  p("Find the exact value of $c$.",2,A.frac(cutN,d),
    R`Equate $@dfrac{${a}c^{3}}{3}$ to $${F.frac(n3,d3)}$ of the whole area. Thus $@left(@dfrac{c}{${L}}@right)^{3}=${F.frac(n3,d3)}$. Taking the positive cube root gives $c=${F.frac(cutN,d)}$.`),
  p("Find the exact value of $y$ on the curve when $x=c$.",1,A.frac(heightN,d*d),
    R`Substitute $c=${F.frac(cutN,d)}$ into $y=${a}c^{2}=${F.frac(heightN,d*d)}$.`));
});

area("folded-shift-panel","compose-mirrored-area-with-offset","equation",3,
"SL5.5.area-expression SL5.5.area-positive","Find the total area of two panels using transformations",({rng:r})=>{
 const a=r.int(2,8),b=r.int(4,19),c=r.int(2,12),L=r.int(2,5),j=r.int(2,4),w=j*L;
 const firstN=a*L**3+3*b*L,fullN=(1+j)*firstN+3*c*w;
 return q(R`Two panels are next to each other and meet at $x=${L}$. The base of each panel is on the $x$-axis. The height of the first panel is $h(x)=${a}x^{2}+${b}$ for $0@le x@le${L}$. The top edge of the second panel is obtained from the top edge of the first by a reflection in a vertical line, a horizontal stretch to a width of $${w}$ units and a translation of $${c}$ units up. The height of the second panel is $h@left(${L}-@dfrac{x-${L}}{${j}}@right)+${c}$ for $${L}< x@le${L+w}$.`,{a,b,c,L,j},
  p("Find the exact area of the first panel.",2,A.frac(firstN,3),
    R`The first area is $${I(0,L,a+"x^{2}+"+b)}=@dfrac{${a}(@,${L}@,)^{3}}{3}+${b}(@,${L}@,)=${F.frac(firstN,3)}$ square units.`),
  p("Find the exact total area of the two panels.",3,A.frac(fullN,3),
    R`The reflection does not change the area. The horizontal stretch multiplies the area by $${j}$. The translation adds a rectangle of area $${c}(@,${w}@,)=${c*w}$. Thus the total is $(1+${j})@left(@,${F.frac(firstN,3)}@,@right)+${c*w}=${F.frac(fullN,3)}$ square units. Another method is to integrate the two height functions on their intervals.`));
});

opt("admissible-cost-table","choose-feasible-tabulated-minimizer","table",1,
"AI-SL5.7.optimal-input","Choose the setting with the lowest cost",({rng:r})=>{
 const l=r.int(2,8),d=r.int(2,7),price=r.int(18,42),inc=r.int(3,10),winner=r.int(0,2);
 const xs=Array.from({length:5},(_,i)=>l+i*d), min=xs[winner+1];
 const vals=xs.map((x,i)=>i===0?price-inc:i===4?price-2*inc:price+(i===winner+1?0:inc*(i+1)));
 const item=q(R`The table shows the estimated cost of production for five settings of a machine. Only settings from $${xs[1]}$ to $${xs[3]}$, inclusive, are allowed.`,{xs,vals},
  p("Write down the allowed setting that gives the lowest estimated cost.",2,J(min),
    R`Discard the two outside settings, $${xs[0]}$ and $${xs[4]}$. For the allowed settings, the lowest cost is $${price}$ currency units at setting $${min}$.`));
 return {...item,table:{head:["Machine setting",...xs.map(T)],rows:[["Cost (currency units)",...vals.map(T)]]}};
});

opt("rising-cap-boundary","minimize-monotone-model-on-subinterval","words",1,
"AI-SL5.7.optimal-input","Find a minimum at an endpoint of an interval",({rng:r})=>{
 const l=r.int(4,17),u=l+r.int(2,10),v=r.int(1,l-1),fall=r.int(0,1);
 const result=fall?u:l,direction=fall?"decreases":"increases",which=fall?"largest":"smallest";
 return q(R`A pump can run at any speed from $${l}$ to $${u}$ cycles per minute, inclusive. A model shows that the power used by the pump ${direction} as the speed increases from $${v}$ to $${u+3}$ cycles per minute.`,{l,u,v,fall},
 p("Write down the speed, in cycles per minute, at which the pump uses the least power.",1,J(result),
   R`The power ${direction} as the speed increases, so use the ${which} possible speed, $${result}$ cycles per minute. A derivative is not needed.`));
});

opt("average-cost-reciprocal","differentiate-average-not-total-cost","words",3,
"AI-SL5.7.form-objective AI-SL5.7.optimal-input AI-SL5.7.optimum-value","Minimise an average cost rather than total cost",({rng:r})=>{
 const b=r.int(2,8),c=r.int(5,24),m=r.int(3,12),a=b*m*m,lo=r.int(1,m-1),hi=m+r.int(2,7);
 const v=2*b*m+c;
 return q(R`A process runs for $x$ hours, where $x$ is a real number and $${lo}@le x@le${hi}$. The total cost, in currency units, is $C(x)=${b}x^{2}+${c}x+${a}$. Let $M(x)$ be the average cost per hour.`,{a,b,c,lo,hi},
 p("Write down an expression for $M(x)$ in terms of $x$.",1,A.expr(R`M(x)=${b}x+${c}+@dfrac{${a}}{x}`,["x"]),
   R`Divide total cost by the number of hours: $M(x)=@dfrac{C(x)}{x}=${b}x+${c}+@dfrac{${a}}{x}$.`),
 p("Find the value of $x$ for which $M'(x)=0$.",2,J(m),
   R`$M'(x)=${b}-@dfrac{${a}}{x^{2}}$, so $x^{2}=@dfrac{${a}}{${b}}=${m*m}$. Only $x=${m}$ is in the interval.`),
 p("Which fact shows that this value of $x$ gives the least average cost in the interval?",1,A.pick({text:"$M'(x)$ is negative before this value and positive after it.",value:"sign"},[{text:"$M'(x)$ is zero at this value.",value:"zero",why:"That is also true at a greatest value."},{text:"$M(x)$ is positive at this value.",value:"positive",why:"The sign of the cost does not show that it is least."},{text:"$M'(x)$ is positive before this value and negative after it.",value:"reversed",why:"That would describe a greatest value."}]),
   R`For $0<x<${m}$, $@dfrac{${a}}{x^{2}}>${b}$, so $M'(x)<0$. For $x>${m}$, $@dfrac{${a}}{x^{2}}<${b}$, so $M'(x)>0$. This value of $x$ is in the given interval.`),
 p("Find the minimum average cost per hour.",1,J(v),
   R`$M(${m})=${b}(@,${m}@,)+${c}+@dfrac{${a}}{${m}}=${v}$ currency units per hour.`));
});

opt("disjoint-operating-bands","compare-stationary-with-feasible-band-ends","equation",3,
"AI-SL5.7.optimal-input AI-SL5.7.optimum-value AI-SL5.7.test-optimality","Find a maximum on two separate intervals",({rng:r})=>{
 const a=r.int(2,7),m=r.int(8,22),u=r.int(1,4),v=r.pick([1,2,3,4,5].filter(z=>z!==u));
 const l=m-u-r.int(1,3),b=m-u,c=m+v,d=c+r.int(1,6),M=a*Math.max(m-l,d-m)**2+r.int(60,150),win=u<v?b:c,F=x=>M-a*(x-m)**2;
 return q(R`The output of a device is modelled by $G(x)=${M}-${a}(x-${m})^{2}$, where the setting $x$ is in millimetres. For safety, only settings with $${l}@le x@le${b}$ or $${c}@le x@le${d}$ are allowed. The setting does not have to be an integer.`,{a,m,M,l,b,c,d},
 p("Ignoring the safety condition, find the setting that gives the maximum output.",1,J(m),
   R`The model is a downward parabola with its vertex at $x=${m}$. This setting is not allowed.`),
 p("At which settings must the outputs be compared to find the greatest output for an allowed setting?",2,
   A.pick({text:R`$x=${b}$ and $x=${c}$`,value:"inner"},[{text:R`$x=${l}$ and $x=${d}$`,value:"outer",why:"The output falls as the setting moves away from the stationary point."},{text:R`$x=${l}$ and $x=${c}$`,value:"left-ends",why:"In the first interval, the output increases as $x$ increases."},{text:R`$x=${m}$ only`,value:"stationary",why:"The stationary setting is not allowed."}]),
   R`The output increases on the first interval, so it is greatest at $x=${b}$. It decreases on the second interval, so it is greatest at $x=${c}$.`),
 p("Find the allowed setting that gives the greatest output.",1,J(win),
   R`Compare $G(${b})=${F(b)}$ and $G(${c})=${F(c)}$. The larger is at $x=${win}$ millimetres.`),
 p("Find the greatest output for an allowed setting.",1,J(F(win)),
   R`Substitute the chosen setting: $G(${win})=${F(win)}$.`));
});

aa("reverse-chain-calibrated-dose","fit-a-nonlinear-boundary-then-invert","words",4,"5.10",
"SL5.10.inspection-substitution SL5.10.find-function-from-derivative","Find a function from its derivative and solve for the time",({rng:r})=>{
 const k=r.int(5,21)/100,b=r.int(2,8),t0=r.int(1,2),t1=t0+1,reading=r.int(20,53),gain=r.int(12,35);
 const expr=R`${3*b}(@,${num(k)}@,)t^{2}@mathrm{e}^{${num(k)}t^{3}}`;
 const C=reading-b*Math.exp(k*t0**3),level=b*Math.exp(k*t1**3)+C,target=reading+gain;
 const tt=Math.cbrt(Math.log((target-C)/b)/k);
 return q(R`The reading $M(t)$ of a sensor satisfies $M'(t)=${expr}$ for $t@ge0$, where $t$ is the time in minutes. When $t=${t0}$, the reading is $${reading}$.`,{k,b,t0,t1,reading,gain},
  p("Find an expression for $M(t)$.",2,
    A.expr(R`M(t)=${reading}+${b}(@mathrm{e}^{${num(k)}t^{3}}-@mathrm{e}^{${num(k)}(@,${t0}@,)^{3}})`,["t"],{rel:0.003,ranges:{t:[0.2,Math.max(t0,2)]}}),
    R`Since the derivative of $${num(k)}t^{3}$ is $3(@,${num(k)}@,)t^{2}$, the antiderivative is $${b}@mathrm{e}^{${num(k)}t^{3}}+C$. Substitution at $t=${t0}$ gives $C=${reading}-${b}@mathrm{e}^{${num(k)}(@,${t0}@,)^{3}}$.`),
  p(R`Find the value of $M(${t1})$. Give your answer to three significant figures.`,2,S(level),
    R`Use the exact constant: $M(${t1})=${reading}+${b}(@mathrm{e}^{${num(k)}(@,${t1}@,)^{3}}-@mathrm{e}^{${num(k)}(@,${t0}@,)^{3}})@approx${sf(level)}$.`),
  p(R`Find the time, in minutes, at which the reading is $${target}$. Give your answer to three significant figures.`,2,S(tt),
    R`Solve $@mathrm{e}^{${num(k)}t^{3}}=@mathrm{e}^{${num(k)}(@,${t0}@,)^{3}}+@dfrac{${gain}}{${b}}$. Taking a logarithm and cube root gives $t@approx${sf(tt)}$ minutes. The derivative is positive for $t>0$, so this is the only solution.`));
});

aa("calibrated-relative-decline","recover-decay-from-relative-gradient","words",4,"5.6",
"SL5.6.product-rule SL5.6.chain-rule","Use the value of a derivative divided by a function to find a constant",({rng:r})=>{
 const a=r.int(2,8),b=r.int(3,12),s=r.int(1,4),H=s+r.int(2,5),d=r.int(5,23)/100;
 const zz=s+a,k=d+1/zz,F=t=>b*(t+a)*Math.exp(-k*t),pct=100*(1-F(H)/F(s));
 return q(R`A signal has strength $S(t)=${b}(t+${a})@mathrm{e}^{-kt}$ for $t@ge0$, where $t$ is in minutes and $k$ is a positive constant. When $t=${s}$, the value of $@dfrac{S'(t)}{S(t)}$ is $-${num(d)}$.`,{a,b,s,H,d},
  p(R`Find an expression for $@dfrac{S'(t)}{S(t)}$ in terms of $t$ and $k$.`,2,
    A.expr(R`@dfrac{1}{t+${a}}-k`,["t","k"]),
    R`The product and chain rules give $S'(t)=${b}@mathrm{e}^{-kt}-${b}k(t+${a})@mathrm{e}^{-kt}$. Divide by $${b}(t+${a})@mathrm{e}^{-kt}$.`),
  p("Find the value of $k$, to three significant figures.",2,S(k),
    R`At $t=${s}$, $@dfrac{1}{${zz}}-k=-${num(d)}$, so $k=${num(d)}+@dfrac{1}{${zz}}@approx${sf(k)}$.`),
  p(R`Find the percentage decrease in $S$ from $t=${s}$ to $t=${H}$. Give your answer to three significant figures.`,2,S(pct),
    R`Use the exact $k$ from the previous part. $S(${s})@approx${sf(F(s))}$ and $S(${H})@approx${sf(F(H))}$. Apply $100@left(1-@dfrac{S(${H})}{S(${s})}@right)@approx${sf(pct)}@%$ using unrounded values.`));
});
})(typeof window==="undefined"?globalThis:window);
