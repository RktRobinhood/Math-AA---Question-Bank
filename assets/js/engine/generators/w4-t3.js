/* Wave 4: original geometry and trigonometry Practice families. */
(function(root){
"use strict";
const E=root.QBEngine,{ans:A,fmt:F}=E;
const AA="aa-sl",D=Math.PI/180, P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const Q=(stem,params,...parts)=>({stem,params,parts});
const R=(chunks,...values)=>String.raw({raw:chunks},...values).replace(/@/g,"\\");
const n=F.num,s=x=>F.sf(x,3),dec=x=>A.sf(x,3),Fq=F.frac,tex=x=>F.m(String(x));
const add=(id,title,code,skills,level,representation,build)=>E.register({
 type:"w4-t3-"+id,unknown:"result",title,home:AA,syllabus:Array.isArray(code)?code:[code],skills:skills.split(" "),
 levels:[level],calculator:level===4||level===5,format:"value",representation,source:"original-wave-4",build,
});

// 3.8 exact: recover equation data from solution geometry, rather than find roots.
add("two-roots-recover-target","Recover a shifted cosine equation from two known solutions","3.8","SL3.8.solve-basic",2,"equation",({rng:r})=>{
 const c=r.int(12,145),d=r.pick([60,90,120]),a=2*r.int(2,8),b=r.int(9,20),H=b+(d===60?a/2:d===120?-a/2:0);
 return Q(R`For angles in degrees, $${a}@cos(x-c)+${b}=H$ has consecutive solutions $x=${c-d}^{@circ}$ and $x=${c+d}^{@circ}$. Between these two solutions, $@cos(x-c)$ has exactly one maximum, at $x=c$.`, {a,b,l:c-d,u:c+d},
  P("Find $c$ in degrees.",2,A.int(c),R`The two intersections are equally far from the maximum. The midpoint is $c=${c}^{@circ}$.`),
  P("Find the exact value of $H$.",2,A.int(H),R`Using the right-hand solution gives $H=${a}@cos${d}^{@circ}+${b}=${H}$.`));
});

// 3.8 exact: translation plus endpoint membership, with no general solution required.
add("tangent-endpoint-policy","Distinguish open and closed ends of a shifted tangent solution interval","3.8","SL3.8.solve-basic SL3.8.compound-angle",2,"equation",({rng:r})=>{
 const shift=5*r.int(1,8),sg=r.sign(),base=shift+45*sg,L=base+180*r.int(-2,0),count=r.int(1,3),U=L+180*count,left=r.int(0,1),right=r.int(0,1);
 const m=count-1+left+right;
 // With one period and both ends open, there is no solution; use count only as a valid answer.
 const interval=R`$${L}^{@circ}${left?"@le":"<"} x ${right?"@le":"<"} ${U}^{@circ}$`;
 return Q(R`Consider $@tan(x-${shift}^{@circ})=${sg}$ for ${interval}. Both $x=${L}^{@circ}$ and $x=${U}^{@circ}$ satisfy the equation, but they may not be in the interval.`, {shift,sg,L,U,left,right},
  P("Find the number of solutions in this interval.",2,A.int(m),
    R`Successive solutions are $180^{@circ}$ apart. There are $${count-1}$ strictly inside; ${left?"include":"exclude"} the lower endpoint and ${right?"include":"exclude"} the upper endpoint. The count is $${m}$.`),
  P(R`The lower end of the interval is changed to $${L-30}^{@circ}$. The inequality signs and the upper end do not change. Find the number of solutions in the new interval.`,2,A.int(count+right),
    R`The solution at $${L}^{@circ}$ is now strictly inside the interval. No other solution lies in the added $30^{@circ}$, because the next solution to the left is $180^{@circ}$ away. The new count is $${count+right}$.`));
});

// 3.8 technology: model equality produces both feasible and infeasible algebra branches.
add("fundamental-harmonic-crossings","Reject an impossible cosine value, then solve in a given interval","3.8","SL3.8.quadratic-in-trig SL3.8.graphical",4,"equation",({rng:r})=>{
 const m=r.int(16,24)/100,d=r.int(26,60)/100,disc=1-8*m*(d-m);
 const u=2*(d-m)/(1+Math.sqrt(disc)),v=(1+Math.sqrt(disc))/(4*m),t=Math.acos(u),last=2*Math.PI+t;
 return Q(R`Two signals are $f(x)=@cos x$ and $g(x)=${n(d)}+${n(m)}@cos(2x)$ on $-@pi@le x@le3@pi$. All angles are in radians.`, {m,d},
  P(R`Let $u=@cos x$. Write the equation $f(x)=g(x)$ as a quadratic equation in $u$.`,2,A.expr(R`${n(2*m)}u^2-u+${n(d-m)}=0`,["u"],{equation:true,ranges:{u:[-0.95,0.95]}}),
   R`Substitute $@cos(2x)=2u^2-1$ and move all terms to one side.`),
  P(R`Find the solution of this quadratic equation that is a possible value of $@cos x$, to three significant figures.`,2,dec(u),
   R`The quadratic roots are approximately $${s(u)}$ and $${s(v)}$. Reject the second because $@cos x$ cannot exceed $1$.`),
  P("Find the largest solution of $f(x)=g(x)$ in the given interval, to three significant figures.",2,dec(last),
   R`With the unrounded $u$, put $t=@arccos u$. The solutions in the interval are $-t$, $t$, $2@pi-t$ and $2@pi+t$. The greatest is $${s(last)}$ radians.`));
});

// 3.8 technology: unsigned error requires two signs and gives separate solution branches.
add("unsigned-signal-tolerance","Find when a sine reading is a given distance from a reference level","3.8","SL3.8.graphical SL3.8.solve-basic",4,"words",({rng:r})=>{
 const a=r.int(28,47)/10, d=r.int(2,8)/10, h=d+r.int(6,11)/10, hi=(d+h)/a,lo=(d-h)/a, p=Math.asin(hi),q=2*Math.PI+Math.asin(lo);
 // The amplitude chosen here is strictly larger than both levels, including at max d/h.
 return Q(R`The reading on a sensor at time $t$ seconds is $y(t)=${n(a)}@sin t$ for $0@le t<2@pi$, with angles in radians. The reference level is $${n(d)}$. A light flashes each time the difference between the reading and the reference level is exactly $${n(h)}$, above or below.`, {a,d,h},
  P("At which two readings does the light flash?",2,A.pick({text:R`$${n(d-h)}$ and $${n(d+h)}$`,value:"both-sides"},[{text:R`$${n(-h)}$ and $${n(h)}$`,value:"about-zero",why:"The difference is measured from the reference level, not from zero."},{text:R`$${n(-d-h)}$ and $${n(d+h)}$`,value:"mirrored",why:"Subtract the difference from the reference level to find the lower reading."},{text:R`$${n(d)}$ and $${n(d+h)}$`,value:"one-side",why:"At the reference level the difference is zero."}]),
   R`The reading is $${n(h)}$ below or $${n(h)}$ above the reference level. Subtract $${n(h)}$ from $${n(d)}$, and add $${n(h)}$ to $${n(d)}$.`),
  P("Find the number of times the light flashes in this interval.",1,A.int(4),
   "Both readings lie strictly between the minimum and maximum of $y$, and neither is zero. In one full cycle, the graph reaches each of these readings twice."),
  P("Find the time of the first flash, in seconds, to three significant figures.",2,dec(p),
   R`The first flash is at the earlier solution for the positive reading. Solve $@sin t=${Fq(Math.round(10*(d+h)),Math.round(10*a))}$ before $@dfrac{@pi}{2}$. It is at $${s(p)}$.`),
  P("Find the time of the last flash, in seconds, to three significant figures.",2,dec(q),
   R`The last flash is at the later solution for the negative reading, which is between $@dfrac{3@pi}{2}$ and $2@pi$. Use $2@pi+@arcsin@left(${Fq(Math.round(10*(d-h)),Math.round(10*a))}@right)@approx${s(q)}$.`));
});

add("double-angle-recover-signed-ratio","Find cosine, with its sign, from sine and the sine of the double angle","3.6","SL3.6.double-angle-values SL3.6.ratio-from-ratio",2,"equation",({rng:r})=>{
 const [a,b,c]=r.pick([[3,4,5],[5,12,13],[8,15,17],[7,24,25],[20,21,29],[12,35,37]]);
 const sg=r.sign(),tg=r.sign(),flip=r.int(0,1),v=flip?b:a,w=flip?a:b;
 return Q(R`For an angle $@theta$, $@sin@theta=${Fq(sg*v,c)}$ and $@sin(2@theta)=${Fq(sg*tg*2*v*w,c*c)}$.`, {numerator:sg*v,den:c,n2:sg*tg*2*v*w},
  P(R`Find the exact value of $@cos@theta$.`,2,A.frac(tg*w,c),R`Divide $@sin(2@theta)$ by $2@sin@theta$, using $@sin(2@theta)=2@sin@theta@cos@theta$. This gives $${Fq(tg*w,c)}$.`),
  P(R`Find the exact value of $@cos(2@theta)$.`,2,A.frac(w*w-v*v,c*c),R`Use $@cos^2@theta-@sin^2@theta=${Fq(w*w-v*v,c*c)}$. The squares are positive even when $@sin@theta$ or $@cos@theta$ is negative.`));
});

add("double-angle-interval-compatibility","Use the double angle identity to check two measurements","3.6","SL3.6.double-angle-values SL3.6.ratio-from-ratio",4,"words",({rng:r})=>{
 const a=r.int(21,69)/100,b=a+r.int(13,26)/100,lo=1-2*b*b,hi=1-2*a*a,ok=r.int(0,1);
 const y=ok?Math.round((lo+hi)*500)/1000:Math.round((hi+.061)*1000)/1000;
 return Q(R`One instrument shows that $${n(a)}@le@sin@theta@le${n(b)}$. A second instrument, measuring the same angle $@theta$, gives $@cos(2@theta)=${n(y)}$. All these values are exact.`, {a,b,y},
  P(R`Use the first measurement to find the least possible value of $@cos(2@theta)$, to three significant figures.`,2,dec(lo),
   R`Write $@cos(2@theta)=1-2@sin^2@theta$. All possible values of $@sin@theta$ are positive, so the least value of $@cos(2@theta)$ uses the greatest value of $@sin@theta$, $${n(b)}$. The result is $${s(lo)}$.`),
  P(R`Use the first measurement to find the greatest possible value of $@cos(2@theta)$, to three significant figures.`,2,dec(hi),
   R`The greatest value of $@cos(2@theta)$ uses $@sin@theta=${n(a)}$, giving $${s(hi)}$.`),
  P("Can both measurements be correct?",1,((o,i)=>A.pick(o[i],[o[1-i],o[2]]))([{text:R`Yes, a value of $@sin@theta$ in the interval gives the second measurement.`,value:"yes"},{text:R`No, no value of $@sin@theta$ in the interval gives the second measurement.`,value:"no"},{text:"It cannot be decided without the angle.",value:"angle",why:"The double angle identity links the two measurements directly."}],ok?0:1),
   R`Compare the second measurement with the unrounded interval found in parts (a) and (b). It is ${ok?"inside":"above"} that interval, so the two measurements ${ok?"can":"cannot"} both be correct for the same angle.`));
});

add("annular-ribbon-from-two-edges","Use the difference in two curved edge lengths to recover an annular sector","3.4","SL3.4.arc-length SL3.4.sector-area",4,"words",({rng:r})=>{
 const e=r.int(27,50)/10,J=r.int(86,147)/10,d=r.int(23,51)/10,K=J+d,T=d/e,r0=J/T,area=(J+K)*e/2;
 return Q(R`A curved strip is the part of a sector between two concentric circular arcs. The difference between the radii of the arcs is $${n(e)}$ centimetres. The inner arc is $${n(J)}$ centimetres long and the outer arc is $${n(K)}$ centimetres long. The two arcs have the same central angle.`, {e,J,K},
  P("Find the central angle in radians, to three significant figures.",2,dec(T),
   R`Subtracting the two equations $s=r@theta$ cancels the inner radius. Divide the difference in arc length by the difference in radius to get $@theta@approx${s(T)}$.`),
  P("Find the radius of the inner arc in centimetres, to three significant figures.",2,dec(r0),
   R`Use the unrounded central angle and the inner arc: $r_{@text{inner}}=@dfrac{${n(J)}}{@theta}@approx${s(r0)}$.`),
  P("Find the area of the strip in square centimetres, to three significant figures.",2,dec(area),
   R`Subtract the inner sector area from the outer sector area. Factoring the difference of two squares gives the mean of the two arc lengths multiplied by the difference between the radii: $A@approx${s(area)}$.`));
});

add("two-overlapping-circular-sweeps","Combine two unequal segments to measure an overlap",["3.4","3.2"],"SL3.4.sector-area SL3.4.segment-shaded SL3.2.cosine-rule-angle",5,"words",({rng:r})=>{
 const a=r.int(8,15),b=a+r.int(3,6),d=Math.floor(.68*(a+b))+r.int(0,2),al=2*Math.acos((a*a+d*d-b*b)/(2*a*d)),be=2*Math.acos((b*b+d*d-a*a)/(2*b*d));
 const L=a*a*(al-Math.sin(al))/2+b*b*(be-Math.sin(be))/2,portion=100*L/(Math.PI*a*a);
 return Q(R`Two scanners cover circular regions with radii $${a}$ metres and $${b}$ metres on level ground. The centres of the circles are $${d}$ metres apart. The circles intersect at $P$ and $Q$. Give your answers to three significant figures.`, {a,b,d},
  P("Find the smaller angle subtended by the chord $PQ$ at the centre of the smaller circle, in radians.",2,dec(al),
   R`Join one intersection to the two centres. The triangle has sides $${a}$, $${b}$ and $${d}$. The cosine rule gives half the required angle; doubling gives $${s(al)}$ radians.`),
  P("Find the smaller angle subtended by the chord $PQ$ at the centre of the larger circle, in radians.",2,dec(be),
   R`Use the cosine rule in the same way at the centre of the larger circle, then double that angle. The result is $${s(be)}$ radians.`),
  P("Calculate the area covered by both scanners, in square metres.",3,dec(L),
   R`The overlap consists of one segment from each circle. For radius $r$ and its angle $u$ in radians, subtract triangle from sector: $A=@dfrac{r^{2}}{2}(u-@sin u)$. Add the two segment areas to get $${s(L)}$.`),
  P("Find the percentage of the area covered by the smaller scanner that is not covered by the larger scanner.",2,dec(100-portion),
   R`Divide the overlap by the area of the smaller circle, $${a}^{2}@pi$, and subtract the percentage from $100@%$. This gives $${s(100-portion)}@%$.`));
});

add("fraction-turn-to-degrees","Read the degrees in a proper fraction of one turn","3.4","SL3.4.convert",0,"words",({rng:r})=>{
 const d=r.pick([5,8,9,10,12,15,18,20,24]),u=r.int(1,d-1);
 return Q(R`A wheel rotates through $${Fq(u,d)}$ of one full turn.`, {u,d},
  P("Find the angle through which the wheel rotates, in degrees.",1,A.int(360*u/d),
   R`A full turn is $360^{@circ}$. Multiply by $${Fq(u,d)}$ to get $${360*u/d}^{@circ}$.`));
});

add("quarter-cycle-model-direction","Find the period and the coefficient of a sine model from a table","3.7","SL3.7.read-features SL3.7.model-context",2,"table",({rng:r})=>{
 const q=r.int(2,8),m=r.int(12,27),b=r.int(3,9)*r.sign(),shift=r.int(1,8);
 const obj=Q(R`A periodic measurement is modelled by $y=d+a@sin@left(@dfrac{2@pi(t-${shift})}{T}@right)$, where $T>0$. The first and last rows of the table are consecutive points where the graph crosses the line $y=d$. The middle row is the maximum or minimum point between them.`, {q,m,b,shift},
  P("Find the period $T$.",2,A.int(4*q),R`The graph crosses $y=d$ twice in the table with one maximum or minimum between, so these times are half a period apart. The period is $${4*q}$.`),
  P("Find the value of $a$.",2,A.int(b),
   R`In the middle row, a quarter of a period has passed, so the value of sine is $1$ and $y=d+a$. The table gives $d=${m}$, so $a=${m+b}-${m}=${b}$.`));
 return {...obj,table:{head:["Time", "Measurement"],rows:[[tex(shift),tex(m)],[tex(shift+q),tex(m+b)],[tex(shift+2*q),tex(m)]]}};
});

add("compass-turn-wrap","Find a bearing after a clockwise turn past north","3.3","SL3.3.bearings",0,"words",({rng:r})=>{
 const start=r.int(311,353),ending=r.int(4,46),sweep=360-start+ending;
 return Q(R`A camera starts pointing at a bearing of $${start}^{@circ}$ and rotates clockwise by $${sweep}^{@circ}$. Bearings are measured clockwise from north.`, {start,sweep},
  P("Find the final bearing of the camera. Give your answer as a three-figure bearing.",1,A.int(ending,{display:tex(R`${String(ending).padStart(3,"0")}^{@circ}`)}),
   R`The total is $${start}+${sweep}=${360+ending}$ degrees. Subtract a full turn. Write the bearing as $${String(ending).padStart(3,"0")}^{@circ}$.`));
});
})(typeof window==="undefined"?globalThis:window);
