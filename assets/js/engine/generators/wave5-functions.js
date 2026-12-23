/* Original geometry-free AI modelling and functions, Wave 5. */
(function(root){
"use strict";
const E=root.QBEngine,{ans:A,fmt:F}=E;
const R=(t,...v)=>String.raw({raw:t},...v).replace(/@/g,"\\");
const n=F.num,m=x=>F.m(String(x)),fr=F.frac;
const p=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const q=(stem,params,...parts)=>({stem,params,parts});
const tbl=(base,head,rows)=>({...base,table:{head,rows}});
const ai="ai-sl",hl="ai-hl",aa="aa-sl";
const add=(id,title,home,code,skill,l,representation,build)=>{
 const type="w5-fn-"+id,unknown="reasoning";
 E.register({type,unknown,title,home,syllabus:Array.isArray(code)?code:[code],skills:skill.split(" "),levels:[l],format:"value",representation,calculator:l===4,source:"original-wave-5",build});
};
const choose=(r,labels,ans)=>A.choice(r,{text:labels[ans],value:ans},labels.flatMap((text,i)=>i===ans?[]:[{text,value:i}]));

add("sinusoid-return-same-phase","Find when a sinusoidal reading repeats in the same direction",ai,"2.5","AI-SL2.5.sinusoidal-model",1,"words",({rng:r})=>{
 const t=r.int(2,32),T=r.pick([6,8,10,12,14,16,18,20,24,28]),h=r.int(4,19),rise=r.bool();
 return q(R`A platform’s height varies sinusoidally with period $${T}$ seconds. At $t=${t}$ seconds the platform is at its mean height of $${h}$ metres and is moving ${rise?"upwards":"downwards"}.`, {t,T,h,rise},
  p("Find the next value of $t$ at which the platform is at its mean height and moving "+(rise?"upwards":"downwards")+".",2,A.int(t+T),
   R`Half a period later the platform is at its mean height but moving in the opposite direction. Add the full period: $${t}+${T}=${t+T}$.`));
});

add("inverse-square-distance-control","Change distance to achieve an intensity multiplier",ai,"2.5","AI-SL2.5.variation",1,"words",({rng:r})=>{
 const a=r.int(2,13),k=r.int(2,6),up=r.bool(),at=k*a;
 return q(R`The brightness of a lamp, measured at a distance of $d$ metres from the lamp, is inversely proportional to $d^2$. At first $d=${at}$.`, {at,k,up},
  p(R`Find the distance, in metres, at which the brightness is $${up?k*k:fr(1,k*k)}$ times its first value.`,2,A.int(up?a:k*at),
   R`Use the ratio $@dfrac{I_{@mathrm{new}}}{I_{@mathrm{old}}}=@left(@dfrac{d_{@mathrm{old}}}{d_{@mathrm{new}}}@right)^2$. The distance must be ${up?"divided":"multiplied"} by $${k}$, giving $${up?a:k*at}$ metres.`));
});

add("floor-from-exponential-differences","Find the unobserved floor of an exponential model",ai,["2.6","2.5"],"AI-SL2.6.find-parameters AI-SL2.5.exponential-model AI-SL2.5.horizontal-asymptote",3,"table",({rng:r})=>{
 const b=r.int(11,35),c=r.int(2,8),den=r.pick([2,3,4]),a=c*den**2,obs=[b+a,b+c*den,b+c];
 const variant=r.pick([["A material cools in a chamber.","Temperature"],["After pumping stops, the flow rate settles towards a background level.","Flow rate"]]);
 return tbl(q(R`${variant[0]} The values of $y$ in the table are modelled exactly by $y=B+A@,r^t$, where $A$, $B$ and $r$ are constants and $0<r<1$.`, {obs},
  p("Find the exact value of $r$.",2,A.frac(1,den),R`The successive decreases are $${obs[0]-obs[1]}$ and $${obs[1]-obs[2]}$. Their ratio is $${fr(1,den)}$ because $B$ cancels in both differences.`),
  p("Find the value of $B$, which $y$ approaches in the long term.",2,A.int(b),R`At $t=1$, $y_1-B=r(y_0-B)$. Rearrange for $B$, giving $${b}$.`),
  p("Find the exact value of $y$ predicted by the model at $t=3$.",2,A.frac(b*den+c,den),R`At $t=2$, $y$ is $${c}$ greater than $B$. At $t=3$ the difference is $${fr(c,den)}$, so $y$ is $${fr(b*den+c,den)}$.`)),
  ["$t$",m(0),m(1),m(2)],[[variant[1]+", $y$",...obs.map(m)]]);
});

add("two-decays-with-reversing-order","Locate when a smaller initial reading becomes larger","ai-sl","2.5","AI-SL2.5.exponential-model AI-SL2.5.horizontal-asymptote",3,"equation",({rng:r})=>{
 const B=r.int(8,31),d=r.int(2,9),b=r.pick([2,3]),k=r.int(2,5),h=r.int(1,4),C=d*b**k,[X,Y]=r.bool()?["A","B"]:["B","A"];
 const models=["Model "+X,"Model "+Y,"The two values stay equal"];
 const exponent=h>1?R`-@dfrac{t}{${h}}`:"-t";
 return q(R`Two models for the amount of a substance after $t$ hours, where $t@ge0$, are $${X}(t)=${B}+${2*C}@cdot${b}^{${exponent}}$ and $${Y}(t)=${B+d}+${C}@cdot${b}^{${exponent}}$.`, {B,d,b,h,C},
  p(`Find the value that $${Y}(t)-${X}(t)$ approaches as $t$ increases.`,1,A.int(d),
   R`The exponential terms tend to zero. The difference then tends to $(${B+d})-${B}=${d}$.`),
  p("Find the exact time, in hours, at which the two values are equal.",3,A.int(h*k),
   R`At equality, $${C}@cdot${b}^{${exponent}}=${d}$. Since $${C}=${d}@cdot${b}^{${k}}$, the exponent equals $-${k}$. This gives $t=${h*k}$.`),
  p("Which model gives the lower value after this time?",1,choose(r,models,0),
   R`The difference $${Y}(t)-${X}(t)$ is $${d}$ minus a positive exponential term that decreases. The difference is zero when the two values are equal and is positive after that, so Model ${X} is lower.`));
});


add("cubic-limited-run-window","Compare the lengths of two distinct time windows above a threshold",ai,"2.5","AI-SL2.5.cubic-model",3,"words",({rng:r})=>{
 const a=r.int(2,5),b=a+r.int(2,4),c=b+r.int(2,5),H=r.int(58,91),K=r.int(2,6);
 // Leading coefficient is positive, so the above-threshold intervals are (a,b) and (c,end].
 const horizon=c+(b-a)+r.pick([-1,1,2]);
 return q(R`During a test, the score shown by a machine after $t$ minutes is $S(t)=${H}+${K}(t-${a})(t-${b})(t-${c})$, for $0@le t@le ${horizon}$. A warning light is on when $S(t)>${H}$ and off at all other times.`, {a,b,c,horizon,H,K},
  p(R`Find the total time, in minutes, for which the light is on.`,3,A.int((b-a)+(horizon-c)),
   R`The score is equal to $${H}$ at $t=${a},${b},${c}$. Between the first two roots exactly two factors are negative; after the last all are positive. The light is on for $${b-a}$ minutes in the first interval and $${horizon-c}$ in the second.`),
  p("Find the longest time, in minutes, for which the light is on without going off.",2,A.int(Math.max(b-a,horizon-c)),
   R`Compare the lengths of the two intervals. The longer is $${Math.max(b-a,horizon-c)}$ minutes. The light is off between the two intervals, so do not add them.`));
});

add("in-range-unphysical-model","Check a model prediction against physical limits",ai,"2.6","AI-SL2.6.test-model AI-SL2.6.limitations",1,"words",({rng:r})=>{
 const cap=r.int(18,65),gap=r.int(1,9),t=r.int(4,38),mode=r.int(0,2);
 const y=mode===0?-gap:mode===1?cap+gap:r.pick([0,cap,r.int(1,cap-1)]);
 const opts=["It is impossible because the amount is negative.","It is impossible because the amount exceeds the tank's capacity.","The amount is possible, but the prediction could still be inaccurate."];
 const detail=mode===0?"A negative volume is impossible.":mode===1?"This amount is greater than the capacity of the tank.":"The amount is possible, because the tank can be empty, full or partly full. A prediction can be possible without being accurate.";
 return q(R`A tank has a capacity of $${cap}$ litres. A model for the amount of water in the tank was found from data. The model predicts $${y}$ litres at time $t=${t}$ minutes, which is inside the range of times in the data.`, {cap,y,t},
  p("What can be concluded about this prediction?",2,choose(r,opts,mode),detail));
});
add("bias-shift-held-out-check","Correct a signed model bias and test it on a separate observation",ai,"2.6","AI-SL2.6.test-model AI-SL2.6.find-parameters",3,"table",({rng:r})=>{
 const a=r.int(20,46),b=a+r.int(3,13),c=b+r.int(3,19),k=r.int(3,8)*r.sign(),test=r.pick([0,1,2,3,4,5,6,7,8])*(k>0?1:-1);
 const ref=r.bool()?-test:test,obs=[a,b,c],pred=[a+k,b+k,c+ref],newPred=c+ref-k,delta=Math.abs(ref-k)-Math.abs(ref);
 return tbl(q("The table shows the observed values and the values predicted by a model for three measurements, P, Q and R. To correct the model, the same constant $c$ is subtracted from every prediction. The value of $c$ is chosen so that the predictions for P and Q are equal to the observed values. Measurement R is then used to test the corrected model.", {obs,pred},
  p("Find the value of $c$.",2,A.int(k),
   R`For both P and Q, the predicted value minus the observed value is $${k}$. Subtracting this makes the values equal.`),
  p("Find the corrected prediction for R.",1,A.int(newPred),
   R`Subtract the same constant from the original prediction for R: $${pred[2]}-(${k})=${newPred}$.`),
  p("The absolute error is the positive difference between the predicted and observed values. For R, find the absolute error of the corrected prediction minus the absolute error of the original prediction.",2,A.int(delta),
   R`The original absolute error is $${Math.abs(ref)}$. The new one is $${Math.abs(ref-k)}$. Their difference is $${delta}$. A negative result means that the correction improved the prediction for R; a positive result means that it made the prediction worse.`)),
  ["Measurement","P","Q","R"],[["Observed",...obs.map(m)],["Predicted",...pred.map(m)]]);
});

add("difference-from-two-segment-tables","Recover two zeros by interpolating a difference graph",aa,"2.3","SL2.3.sum-difference",3,"table",({rng:r})=>{
 const u=r.int(1,8),d=r.int(2,8),e=r.int(2,8),g=[r.int(9,16),r.int(10,21),r.int(8,17)];
 const A0=r.int(2,8),B0=r.int(3,9),C0=r.int(2,8),sg=r.sign(),diff=[sg*A0,-sg*B0,sg*C0];
 const xs=[u,u+d,u+d+e],f=g.map((x,j)=>x+diff[j]),root1=u*(A0+B0)+d*A0,root2=(u+d)*(B0+C0)+e*B0;
 return tbl(q(R`The graph of $f$ and the graph of $g$ are each made of two straight line segments that join the points given in the table. Let $h(x)=f(x)-g(x)$.`, {xs,f,g},
  p(R`Find the exact value of $h(${u+d})$.`,1,A.int(diff[1]),
   R`At this value of $x$ the difference is $${f[1]}-${g[1]}=${diff[1]}$.`),
  p("Find the exact value of the smaller zero of $h$.",2,A.frac(root1,A0+B0),
   R`The values of $h$ at the ends of the first segment are $${diff[0]}$ and $${diff[1]}$. Start at $x=${u}$ and move $${fr(A0,A0+B0)}$ of the interval’s width: the zero is $${fr(root1,A0+B0)}$.`),
  p("Find the exact value of the larger zero of $h$.",2,A.frac(root2,B0+C0),
   R`On the next segment, start at $x=${u+d}$ and move $${fr(B0,B0+C0)}$ of its width. The zero is $${fr(root2,B0+C0)}$.`)),
  [m("x"),...xs.map(m)],[[m("f(x)"),...f.map(m)],[m("g(x)"),...g.map(m)]]);
});

add("flat-maximum-threshold-window","Distinguish a flat maximum from a wider qualifying interval",aa,"2.4","SL2.4.max-min SL2.4.interval-from-graph",3,"table",({rng:r})=>{
 const a=r.int(2,5),b=a+r.int(2,7),d=r.int(2,8),s1=r.int(2,4),s2=r.int(2,4);
 const c=b+d,M=r.int(33,60),gap=r.int(1,3),V=M-gap,z0=M-a*s1,z3=M-d*s2;
 const duration=(b-a)*s1*s2+gap*(s1+s2);
 return tbl(q(R`The table gives the height of a platform, in centimetres, at four times, in seconds. Between these times the graph of height against time is a straight line. A switch is on when the height is at least $${V}$ centimetres.`, {a,b,c,z0,z3,M,V},
  p("Find the time, in seconds, for which the platform stays at its maximum height.",2,A.int(b-a),
   R`The platform is at its maximum height from $${a}$ to $${b}$ seconds, which is $${b-a}$ seconds.`),
  p("Find the exact time, in seconds, at which the switch turns on.",2,A.frac(a*s1-gap,s1),
   R`While the platform rises, its height increases by $${s1}$ centimetres per second. It reaches $${V}$ centimetres at $t=${a}-${fr(gap,s1)}=${fr(a*s1-gap,s1)}$.`),
  p("Find the exact length of time, in seconds, for which the switch is on.",2,A.frac(duration,s1*s2),
   R`While the platform goes down, its height decreases by $${s2}$ centimetres per second. The time it takes to reach $${V}$ centimetres, in seconds, is $${fr(gap,s2)}$. Add the three times: $${b-a}+${fr(gap,s1)}+${fr(gap,s2)}=${fr(duration,s1*s2)}$.`)),
  ["Time (s)",m(0),m(a),m(b),m(c)],[["Height (cm)",m(z0),m(M),m(M),m(z3)]]);
});

add("composite-domain-reject-branch","Undo a two-stage calibration and reject its impossible branch",hl,"2.7","AI-AHL2.7.composite-equation AI-AHL2.7.inverse-domain-range",3,"words",({rng:r})=>{
 const h=r.int(3,12),m0=r.int(2,6),u=r.int(1,5),d=r.int(1,3),z=r.int(3,17),rad=d+m0*u;
 const c=h+d,reading=z+rad*rad;
 return q(R`The functions $f$ and $g$ are defined by $f(x)=${m0}x+${c}$ for $x@ge0$ and $g(u)=(u-${h})^2+${z}$ for $u@in@mathbb{R}$. It is given that $g(f(x))=${reading}$. Let $u=f(x)$.`, {h,m0,c,z,reading},
  p(R`Find the smaller solution of the equation $g(u)=${reading}$, where $u@in@mathbb{R}$.`,2,A.int(h-rad),
   R`The equation is $(u-${h})^2=${rad*rad}$. The two solutions are $${h-rad}$ and $${h+rad}$; the smaller is $${h-rad}$.`),
  p("Find the exact value of $x$.",2,A.int(u),
   R`The smaller value of $u$ gives a negative $x$ because it is less than $${c}$. Use the larger value $${h+rad}$ in $u=${m0}x+${c}$: $x=${u}$.`),
  p(R`Find the least possible value of $g(f(x))$ for $x@ge0$.`,2,A.int(z+d*d),
   R`For $x@ge0$, the values of $u$ satisfy $u@ge${c}>${h}$, so $(u-${h})^2$ is smallest when $x=0$. The least value is $${z+d*d}$.`));
});

add("log-axis-next-grid-label","Continue consecutive major labels on a logarithmic scale",hl,"2.10","AI-AHL2.10.log-scale",1,"table",({rng:r})=>{
 const p0=r.int(-3,2),fac=r.pick([2,3,4,5,6,7,8,9]),over=r.bool();
 const at=fac*10**p0,B=fac*10**(p0+1),C=fac*10**(p0+2),D=fac*10**(p0-1);
 // Round the display data only to remove IEEE 754 dust from representing powers of ten.
 const val=x=>Number(x.toPrecision(8));
 return tbl(q("A graph has a logarithmic scale, with base ten, on its horizontal axis. Three gridlines, A, B and C, are equally spaced along this axis. The value of $\\log_{10}x$ increases by $1$ from each gridline to the next. The table shows the values of $x$ at two of the gridlines.", {at:val(at),B:val(B),over},
  p(R`Find the missing value of $x$.`,2,A.dec(val(over?C:D)),
   R`Adding one to $@log_{10}x$ multiplies $x$ by $10$. ${over?"Multiply the value at B by":"Divide the value at B by"} $10$ to get $${n(val(over?C:D))}$.`)),
  ["Gridline A","Gridline B","Gridline C"],[over?[m(n(val(at))),m(n(val(B))),"?"]:["?",m(n(val(at))),m(n(val(B)))]]);
});

add("decrease-to-multiplier","Convert a fixed percentage decrease to its repeated multiplier",ai,"2.5","AI-SL2.5.exponential-model",0,"words",({rng:r})=>{
 const percent=r.int(4,86);
 return q(R`The amount of a substance decreases by $${percent}@%$ each day.`, {percent},
  p("Write down the number by which the amount is multiplied each day. Give your answer as a decimal.",1,A.dec((100-percent)/100),
   R`Keep $100@%-${percent}@%=${100-percent}@%$ of the previous amount. As a decimal this is $${n((100-percent)/100)}$.`));
});
})(typeof window==="undefined"?globalThis:window);
