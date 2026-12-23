/* Original Wave 3 Practice calculus. */
(function(root){
"use strict";
const E=root.QBEngine,{ans:A,fmt:F}=E;
const R=(ss,...xs)=>String.raw({raw:ss},...xs).replace(/@/g,"\\");
const p=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const q=(stem,params,...parts)=>({stem,params,parts});
const HI="ai-hl", HA="aa-hl", SA="aa-sl", SI="ai-sl";
const n=F.num, frac=F.frac, tex=x=>F.m(String(x)), s=x=>F.sf(x,3), dec=x=>A.sf(x,3), show=x=>A.self(x);
const tidy=x=>x.replace(/\d{5,}/g,d=>n(Number(d)));
const exact=(a,b)=>A.frac(a,b,{display:tex(tidy(frac(a,b)))});
const bisect=(f,a,b)=>{for(let j=0;j<48;j++){const x=(a+b)/2; if(f(x)<0)a=x;else b=x;} return (a+b)/2;};
const add=(id,u,rep,l,home,code,skills,title,build,notFor)=>E.register({
 type:"w3-calculus-"+id,unknown:u,representation:rep,format:"value",levels:[l],home,
 syllabus:[code],skills:skills.split(" "),title,calculator:l===4,source:"original-wave-3",build,...(notFor?{notFor}:{}),
});

add("minimum-acceleration-from-jerk","acceleration-time-and-value","words",4,HA,"5.12","AHL5.12.higher-derivatives","Locate the least acceleration using the third derivative",({rng:r})=>{
 const a=r.int(2,9),b=r.int(2,9),c=r.int(10,50);
 const jerk=t=>210*a*t**4+120*b*t**3-6*c;
 const acceleration=t=>42*a*t**5+30*b*t**4-6*c*t;
 const t=bisect(jerk,0,2),acc=acceleration(t);
 return q(R`A cart moves along a straight rail. Its position relative to a marker is $s(t)=${a}t^7+${b}t^6-${c}t^3$ metres, for $0@le t@le2$ seconds.`, {a,b,c},
  p("Find an expression, in terms of $t$, for the rate of change of the cart’s acceleration.",2,A.expr(R`${210*a}t^4+${120*b}t^3-${6*c}`,["t"]),
   R`Acceleration is $s''(t)=${42*a}t^5+${30*b}t^4-${6*c}t$. Differentiate once more to obtain $s'''(t)$.`),
  p("Find the time, in seconds, at which the cart’s acceleration is least. Give your answer to three significant figures.",2,dec(t),
   R`The acceleration decreases when $s'''(t)<0$ and increases when $s'''(t)>0$. The third derivative increases from a negative value and has one zero on $[0,2]$, at $t@approx${s(t)}$ seconds.`),
  p("Find this minimum acceleration in metres per second squared, to three significant figures.",1,dec(acc),
   R`Substitute the unrounded time into $s''(t)$, not $s'''(t)$. This gives $s''(t)@approx${s(acc)}$.`));
});

add("limit-referenced-calibration","positive-threshold","words",4,HA,"5.13","AHL5.13.indeterminate-form-condition AHL5.13.lhopital","Find a limit and solve an equation numerically",({rng:r})=>{
 const k=r.pick([2,3,4,6,7,8,9,10,11,12])/5,P=r.int(4,19),target=1+P/100,t=bisect(x=>Math.expm1(k*x)/(k*x)-target,0,1);
 return q(R`A pulse of duration $t$ seconds is sent to a sensor. The response ratio of the sensor is $R(t)=@dfrac{@mathrm{e}^{${n(k)}t}-1}{${n(k)}t}$, where $t>0$. The baseline is the limit of $R(t)$ as $t@to0^+$.`, {k,P},
  p("Use l’Hôpital’s rule to find the exact baseline.",2,A.int(1),R`Both numerator and denominator tend to zero. The ratio of their derivatives is $@mathrm{e}^{${n(k)}t}$, which tends to $1$ as $t@to0^+$.`),
  p(R`For $0<t@le1$, $R(t)$ is increasing. Find the duration, in seconds, for which $R(t)$ is $${P}@%$ greater than the baseline. Give your answer to three significant figures.`,3,dec(t),
   R`Solve $R(t)=${n(target)}$ for $t>0$. The solution is $t@approx ${s(t)}$ seconds.`));
});

add("equal-slopes-cubic","inflection-and-coefficients","equation",3,HI,"5.10","AI-AHL5.10.find-second-derivative AI-AHL5.10.points-of-inflexion","Find a point of inflexion from two equal gradients",({rng:r})=>{
 const m=r.int(2,6),d=r.int(1,5),u=d+r.int(1,6),S=r.int(8,95)*r.sign(),l=u-d,h=u+d,j=-3*m*u,c=S+3*m*l*h;
 return q(R`Let $f(x)=${m}x^3+qx^2+cx$, where $q$ and $c$ are constants. The tangents to the graph of $f$ at $x=${l}$ and $x=${h}$ have the same gradient, $${S}$.`, {m,l,h,S},
  p("Find the $x$-coordinate of the point of inflexion.",2,A.int(u),R`The graph of $f'$ is a quadratic; its axis lies halfway between the two equal values, at $x=${u}$. The derivative $f''$ changes sign there.`),
  p("Find $q$.",2,A.int(j),R`Use $f''(x)=${6*m}x+2q$ and $f''(${u})=0$. This gives $q=${j}$.`),
  p("Find $c$.",1,A.int(c),R`Substitute $x=${l}$ into $f'(x)=${3*m}x^2+2qx+c$ and set it equal to $${S}$. This gives $c=${c}$.`));
});

add("substitution-reversed-middle","signed-composite-integral","equation",3,HI,"5.11","AI-AHL5.11.inspection-substitution AI-AHL5.11.exact-definite-integral","Follow a substitution whose inner function reverses direction",({rng:r})=>{
 const a=r.int(4,9),c=r.int(2,9),g=r.int(2,5),h=r.int(1,g-1),d=r.int(2,7),l=a-g,u=a+h,U=g*g+c,V=h*h+c,N=d*(V**3-U**3);
 return q(R`Let $I=@displaystyle@int_{${l}}^{${u}} ${d}(x-${a})@bigl((x-${a})^2+${c}@bigr)^2@,@mathrm{d}x$. Use $u=(x-${a})^2+${c}$.`, {a,c,g,h,d},
  p("Which are the limits of the integral in terms of $u$, with the lower limit first?",2,A.pick({text:R`$${U}$ then $${V}$`,value:"kept"},[{text:R`$${V}$ then $${U}$`,value:"sorted",why:"Keep the order of the $x$-limits, even when the first $u$-value is greater."},{text:R`$${l}$ then $${u}$`,value:"x-bounds",why:"These are the $x$-limits."},{text:R`$${l-a}$ then $${u-a}$`,value:"not-squared",why:"Square the bracket and add the constant to find $u$."}]),R`At $x=${l}$, $u=${U}$; at $x=${u}$, $u=${V}$. Keep this order even though $${U}>${V}$.`),
  p("Find $I$ exactly.",2,exact(N,6),R`Since $@mathrm{d}u=2(x-${a})@,@mathrm{d}x$, evaluate $@dfrac{${d}}{6}[u^3]_{${U}}^{${V}}=${tidy(frac(N,6))}$.`),
  p(R`Why can this substitution be used even though $u$ has a turning point at $x=${a}$?`,1,A.pick({text:"The integrand has the form $h(u)$ multiplied by the derivative of $u$ throughout the interval.",value:"chain"},[{text:"The substitution $u$ is increasing throughout the interval.",value:"increasing",why:"It decreases first and then increases."},{text:"The turning point is outside the interval.",value:"outside",why:"Compare the turning point with the $x$-limits."},{text:"The integrand is never zero.",value:"never-zero",why:"The factor from the derivative of $u$ is zero at the turning point."}]),
   R`Split at $x=${a}$ if needed. The $u$-path goes from $${U}$ down to $${c}$ and then up to $${V}$. The parts of the integral over the same values of $u$ in opposite directions cancel.`));
});

add("axis-crossing-disk-switch","outer-radius-switch","equation",4,HI,"5.12","AI-AHL5.12.volume-y-axis AI-AHL5.12.composite-volume","Choose a disk radius when the region crosses the axis",({rng:r})=>{
 const k=r.int(2,9),c=r.int(22,65)/10,Y=2*k,t=k*Math.log(c),V=Math.PI*(c*c*t+k*(Math.exp(4)-c*c)/2);
 return q(R`For $0@le y@le ${Y}$, a region is bounded by $x=-${n(c)}$ and $x=@mathrm{e}^{@frac{y}{${k}}}$. It is rotated about the $y$-axis. Coordinates are in centimetres.`, {k,c},
  p("Why is each horizontal cross-section of the solid a full disk, with no hole in the centre?",1,A.pick({text:"The axis of rotation passes through the region.",value:"axis"},[{text:"The two boundary curves meet.",value:"meet",why:"One boundary is always left of the axis and the other is always right of it."},{text:"The two boundaries are the same distance from the axis.",value:"same",why:"One of the distances changes with $y$."},{text:"The region touches the axis at one point only.",value:"touches",why:"The region extends to both sides of the axis."}]),"The endpoints lie on opposite sides of the axis, so the segment includes every distance from zero out to the farther endpoint."),
  p("For small values of $y$, the radius of the disk is given by one expression. For larger values of $y$, it is given by a different expression. Find the value of $y$ at which the expression changes. Give your answer to three significant figures.",2,dec(t),R`The endpoints are equally far from the axis when $@mathrm{e}^{@frac{y}{${k}}}=${n(c)}$. Thus $y=${k}@ln(${n(c)})@approx${s(t)}$.`),
  p("Calculate the volume of the solid, in cubic centimetres. Give your answer to three significant figures.",3,dec(V),R`Write $t=${k}@ln(${n(c)})$. The volume is $@pi@left(@int_{0}^{t} ${n(c)}^2@,@mathrm{d}y+@int_{t}^{${Y}} @mathrm{e}^{@frac{2y}{${k}}}@,@mathrm{d}y@right)@approx${s(V)}$.`));
});

add("parallel-slope-field-calibration","recover-flat-location","table",3,HI,"5.15","AI-AHL5.15.gradient-at-point AI-AHL5.15.zero-gradient-curve","Recover the zero-gradient line from parallel marked segments",({rng:r})=>{
 const a=r.int(2,7),b=r.int(2,6),d=r.int(1,3),x=r.int(3,8),y=r.int(2,7),j=r.int(2,6),w=x+1,X=x+b*d,Y=y+a*d,c=j-a*x+b*y,z=a*w+c;
 const obj=q(R`A slope field is generated by $@dfrac{@mathrm{d}y}{@mathrm{d}x}=${a}x-by+c$, with $b>0$. The segments at the points P and Q are parallel. The table gives their gradient.`, {a,x,y,X,Y,j,w},
  p("Find $b$.",2,A.int(b),R`The gradients are equal, so $${a}(${X}-${x})=b(${Y}-${y})$. This gives $b=${b}$.`),
  p("Find $c$.",1,A.int(c),R`At $(${x},${y})$ the gradient is $${j}$. Substituting gives $c=${c}$.`),
  p(R`Find the exact $y$-coordinate of the point with $x=${w}$ at which the segment is horizontal.`,2,exact(z,b),R`Set the gradient equal to zero: $${a}(${w})-${b}y+(${c})=0$, so $y=${frac(z,b)}$.`));
 return {...obj,table:{head:["Point",tex("x"),tex("y"),"Gradient"],rows:[["P",tex(x),tex(y),tex(j)],["Q",tex(X),tex(Y),tex(j)]]}};
});

add("reverse-second-order-euler","initial-velocity","words",3,HI,"5.18","AI-AHL5.18.convert-to-system AI-AHL5.18.euler-system","Recover initial velocity from a two-step Euler position",({rng:r})=>{
 const d=r.int(3,8),k=r.int(2,d-1),x=r.int(3,12),v=r.int(3,9),a=r.int(2,8),M=d*d*x+(2*d-k)*v+a;
 return q(R`The position $x$ of a slider satisfies $x''=${a}-${k}x'$ and $x(0)=${x}$. Euler’s method with step size $${frac(1,d)}$ is used for $x$ and $x'$. The estimated position after two steps is $${frac(M,d*d)}$.`, {d,k,x,a,M},
  p("Let $v=x'$. Write an expression for $v'$ in terms of $v$.",1,A.expr(R`v'=${a}-${k}v`,["v"]),R`Set $v=x'$. Then $v'=x''=${a}-${k}v$.`),
  p("Find the exact initial velocity.",3,A.int(v),R`With starting velocity $v_0$, $x_1=${x}+@dfrac{v_0}{${d}}$ and $v_1=v_0+@dfrac{${a}-${k}v_0}{${d}}$. Then $x_2=x_1+@dfrac{v_1}{${d}}$. Equating this to $${frac(M,d*d)}$ gives $v_0=${v}$.`),
  p("Find the exact value of the Euler estimate of the velocity after the first step.",1,exact(d*v+a-k*v,d),R`Use $v_1=${v}+@dfrac{${a}-${k}(${v})}{${d}}=${frac(d*v+a-k*v,d)}$.`));
});

add("phase-portrait-angular-direction","axis-crossing-and-radius","equation",3,HI,"5.17","AI-AHL5.17.gradient-direction AI-AHL5.17.match-portrait","Separate rotation from shrinking in a phase portrait",({rng:r})=>{
 const a=r.int(2,8),b=r.int(2,9),d=r.int(2,7),sg=r.sign();
 return q(R`A phase-plane system has $x'=-${a}x${sg===1?"-":"+"}${b}y$ and $y'=${sg===1?"":"-"}${b}x-${a}y$. A trajectory passes through $(${d},0)$.`, {a,b,d,sg},
  p("Find the vertical component of velocity at this point.",1,A.int(sg*b*d),R`With $x=${d}$ and $y=0$, $y'=${sg*b*d}$.`),
  p("What is the direction of motion around the origin at this point?",1,((o,i)=>A.pick(o[i],[o[1-i],o[2]]))([{text:"Anticlockwise",value:"anti"},{text:"Clockwise",value:"clock"},{text:"Straight towards the origin",value:"straight",why:"The velocity has a nonzero vertical component at this point."}],sg===1?0:1),
   R`On the positive $x$-axis the velocity points ${sg===1?"upwards":"downwards"}, so the angle ${sg===1?"increases":"decreases"}.`),
  p(R`The squared distance to the origin is $D=x^2+y^2$. Find the exact value of $@dfrac{D'}{D}$ at any point other than the origin.`,2,A.int(-2*a),
   R`Expand $D'=2xx'+2yy'$. The cross terms cancel and $D'=-${2*a}(x^2+y^2)=-${2*a}D$.`),
  p("What happens to the distance from the origin as $t$ increases?",1,A.pick({text:"It decreases",value:"towards"},[{text:"It increases",value:"away",why:"The derivative of the squared distance is negative."},{text:"It stays constant",value:"constant",why:"The derivative of the squared distance is not zero."}]),"The squared distance is positive and its derivative is negative, so the distance decreases."));
});

add("perpendicular-motion-closest","closest-time","words",3,HI,"5.9","AI-AHL5.9.related-rates AI-AHL5.9.chain-rule","Use a distance derivative to find when approaching turns to receding",({rng:r})=>{
 const u=r.int(2,8),v=r.int(2,8),x=r.int(1,6),y=Math.floor(u*x/v)+r.int(2,12),den=u*u+v*v,tn=v*y-u*x;
 const task=q(R`Two robots move along straight tracks that meet at a right angle at C. At $t=0$, P is $${x}$ ${x===1?"metre":"metres"} east of C and moves east at $${u}$ metres per second. Q is $${y}$ ${y===1?"metre":"metres"} north of C and moves south at $${v}$ metres per second. The time $t$ is in seconds, and the motion ends when Q reaches C.`, {u,v,x,y},
  p("Let $D$ be the straight-line distance between the robots. Write an expression for $D^2$ in terms of $t$.",2,A.expr(R`(${x}+${u}t)^2+(${y}-${v}t)^2`,["t"]),"Apply Pythagoras to their distances from the crossing."),
  p("Find the exact time, in seconds, at which the robots are closest together.",2,exact(tn,den),R`Minimising $D$ is equivalent to minimising $D^2$. Its derivative is zero when $${u}(${x}+${u}t)=${v}(${y}-${v}t)$, so $t=${frac(tn,den)}$.`),
  p("Why is the distance smallest, not greatest, at this time?",1,A.pick({text:"The coefficient of $t^2$ in $D^2$ is positive.",value:"positive"},[{text:"The derivative of $D^2$ is zero at this time.",value:"zero",why:"That is also true at a greatest value."},{text:"Both robots are moving at constant speed.",value:"speed",why:"Constant speed alone does not decide between smallest and greatest."},{text:"One robot has reached the crossing.",value:"crossing",why:"The closest time need not be when a robot is at the crossing."}]),
   R`$D^2$ is a quadratic with positive coefficient $${den}$ on $t^2$. Also $D$ increases whenever $D^2$ increases, since distance is non-negative.`));
 const C=[0,0],P=[3,0],Q=[0,3];
 return {...task,graph:{
  alt:"Start positions. The tracks meet at a right angle at C. P starts to the right of C and moves right, away from C. Q starts above C and moves down, towards C.",
  shapes:[
   {type:"line",from:C,to:P},
   {type:"line",from:P,to:[5,0],arrow:"mid"},
   {type:"line",from:Q,to:C,arrow:"mid"},
   {type:"angle",at:C,from:P,to:Q,right:true,label:"90°"},
   {type:"point",at:C,label:"C",dir:[-1,-1]},
   {type:"point",at:P,label:"P",dir:[0,-1]},
   {type:"point",at:Q,label:"Q",dir:[0,1]},
  ]}};
});

add("gradient-from-uneven-times","compare-secant-estimates","table",2,SA,"5.1","SL5.1.gradient-from-graph","Choose and compare secants using unequal sampling intervals",({rng:r})=>{
 const t=r.int(6,14),k=r.int(2,7),b=r.int(2,8),c=r.int(60,100),d=r.int(2,4),e=r.int(1,d-1),z=e+r.int(1,3);
 const h=x=>c+b*x+k*x*x,U=b+k*(e-d),V=b+k*z;
 const obj=q(R`The table gives the height $h$, in metres, of a lift platform at four times, in seconds. Two students estimate the instantaneous vertical velocity of the platform at $${t}$ seconds.`, {t,k,b,c,d,e,z},
  p(R`Student A uses the heights at $${t-d}$ seconds and $${t+e}$ seconds. Find this estimate, in metres per second.`,1,A.int(U),R`The height changes by $${h(e)-h(-d)}$ metres over $${d+e}$ seconds, so the slope is $${U}$.`),
  p(R`Student B uses the heights at $${t}$ seconds and $${t+z}$ seconds. Find this estimate, in metres per second.`,1,A.int(V),R`The height changes by $${h(z)-h(0)}$ metres over $${z}$ seconds, so the slope is $${V}$.`),
  p("Do these estimates give the exact instantaneous velocity?",1,A.pick({text:"No, they give average velocities over intervals.",value:"average"},[{text:"Yes, the shorter interval gives the exact value.",value:"shorter",why:"A shorter interval gives a better estimate, not an exact value."},{text:"Yes, the mean of the two estimates is exact.",value:"mean",why:"The mean of two estimates is still an estimate."},{text:"No, velocity cannot be found from heights.",value:"heights",why:"Vertical velocity is the rate of change of height."}]),
   "Each estimate is the gradient of a chord. The instantaneous velocity is the gradient of the tangent, which is the limit of the gradient of a chord as the time interval tends to zero."));
 return {...obj,table:{head:["Time (s)",...[t-d,t,t+e,t+z].map(tex)],rows:[["Height (m)",...[-d,0,e,z].map(j=>tex(h(j)))]]}};
});

add("two-reversals-flow-budget","net-versus-intake","words",4,SI,"5.5","SL5.5.definite-integral-gdc SL5.5.area-positive","Separate intake from net change when a flow reverses twice",({rng:r})=>{
 const M=r.pick([5,6,7,8,10,11,12,13,14,15]),C=r.int(5,8),end=C+r.int(1,3),lo=(C-Math.sqrt(M))/2,hi=(C+Math.sqrt(M))/2;
 const G=t=>M*t+((C-2*t)**3-C**3)/6,gross=G(hi)-G(lo),net=G(end);
 return q(R`A pump can move water into or out of a tank. Its flow rate is $r(t)=${M}-(2t-${C})^2$ litres per minute for $0@le t@le ${end}$. The rate is positive when water enters the tank and negative when water leaves it. The pump changes direction twice.`, {M,C,end},
  p("Find the first time, in minutes, at which the pump changes direction. Give your answer to three significant figures.",1,dec(lo),R`Solving $r(t)=0$ gives $t=@dfrac{${C}@pm@sqrt{${M}}}{2}$. The first time is $${s(lo)}$ minutes.`),
  p("Find the second time, in minutes, at which the pump changes direction. Give your answer to three significant figures.",1,dec(hi),R`The second time is $${s(hi)}$ minutes. The pump moves water into the tank between the two roots.`),
  p("Find the total amount of water, in litres, that enters the tank. Do not subtract the water that leaves. Give your answer to three significant figures.",2,dec(gross),R`Integrate $r(t)$ only between the two unrounded times. This gives $${s(gross)}$ litres.`),
  p("Find the net change in the amount of water in the tank, in litres, to three significant figures.",2,dec(net),R`Integrate $r(t)$ from $0$ to $${end}$, including the negative parts. The change is $${s(net)}$ litres.`));
},["aa-sl","aa-hl"]);

add("shifted-inverse-drain","time-to-clearance","words",3,HI,"5.14","AI-AHL5.14.set-up AI-AHL5.14.separate-variables AI-AHL5.14.interpret-model","Calibrate a differential equation with a restricted physical domain",({rng:r})=>{
 const B=r.int(2,8),L=r.int(8,13),J=r.int(5,L-2),K=r.int(1,J-2),k=r.int(2,7),H=L*L-J*J,W=2*k,t0=frac(H,W);
 return q(R`The fluid surface is at height $h$ centimetres above the base of a tank. While $h>${B}$, the rate at which $h$ decreases is inversely proportional to $h-${B}$, the height of the surface above a side outlet. Initially $h=${B+L}$, and after $${t0}$ minutes, $h=${B+J}$.`, {B,L,J,K,H,W},
  p(R`Write an expression for $@dfrac{@mathrm{d}h}{@mathrm{d}t}$ in terms of $h$ and a positive constant $k$.`,1,A.expr(R`-@dfrac{k}{h-${B}}`,["h","k"],{ranges:{h:[B+1,B+9]}}),R`The rate is inversely proportional to $h-${B}$ and the height is decreasing, so the derivative is negative.`),
  p("Find the exact value of $k$.",2,A.int(k),R`Separating and integrating gives $(h-${B})^2=${L*L}-2kt$. Using $h=${B+J}$ at $t=${t0}$ gives $k=${k}$.`),
  p(R`Find the exact time in minutes, measured from the start, when $h=${B+K}$.`,2,exact(L*L-K*K,2*k),R`The model applies because $${B+K}>${B}$. Solving $${K*K}=${L*L}-${2*k}t$ gives $t=${frac(L*L-K*K,2*k)}$.`));
});
})(typeof window==="undefined"?globalThis:window);
