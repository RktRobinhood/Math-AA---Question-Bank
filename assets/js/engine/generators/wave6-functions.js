/* Original bounded function and modelling activities, Wave 6. */
(function(root){
"use strict";
const E=root.QBEngine,{ans:A,fmt:F}=E;
const R=(t,...v)=>String.raw({raw:t},...v).replace(/@/g,"\\");
const m=x=>F.m(String(x)), fr=F.frac, lin=F.lin, pm=(x,c)=>F.lin(1,-c,x);
const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const Q=(stem,params,...parts)=>({stem,params,parts});
const table=(q,head,rows)=>({...q,table:{head,rows}});
const choose=(r,items,i)=>A.choice(r,{text:items[i],value:i},items.flatMap((text,j)=>j===i?[]:[{text,value:j}]));
const add=(id,title,home,code,skills,l,representation,build)=>{
 E.register({type:"w6-fn-"+id,unknown:"reasoning",title,home,syllabus:[code],skills:skills.split(" "),levels:[l],format:"value",representation,calculator:false,source:"original-wave-6",build});
};
const aa="aa-sl",ai="ai-sl",hl="ai-hl";

add("negative-distance-intercept","Find a gradient from two intercepts",aa,"2.1","SL2.1.gradient SL2.1.intercepts",1,"words",({rng:r})=>{
 const a=r.int(2,13)*r.sign(), b=r.int(2,19)*r.sign();
 return Q(R`A line has $x$-intercept $${a}$ and $y$-intercept $${b}$.`,{a,b},
 P("Find the exact gradient of the line.",2,A.frac(-b,a),
 R`The points are $(${a},0)$ and $(0,${b})$. The change in $y$ is $${b}$ and the change in $x$ is $${-a}$, so the gradient is $${fr(-b,a)}$.`));
});

add("rate-gap-reconstruct-plans","Find the price of one plan from its difference from another",aa,"2.1","SL2.1.line-model SL2.1.gradient SL2.1.intersection-lines",3,"table",({rng:r})=>{
 const s=r.int(2,7),c=r.int(4,14),k=r.int(1,s-1)*r.sign(),cross=r.int(6,13);
 const x0=r.int(1,4),x1=cross+r.int(2,6),g0=k*(x0-cross),g1=k*(x1-cross);
 // Both starting fees are nonnegative; publish Plan A's fee high enough when needed.
 const a0=c+Math.max(0,k*cross),b=a0-k*cross;
 return table(Q(R`A company sells electricity under two plans. For each plan, the total price is a fixed fee plus a constant charge for each unit used. Plan A has a fixed fee of $${a0}$ euros and a charge of $${s}$ euros per unit. The table shows the price of Plan B minus the price of Plan A for two numbers of units.`,{s,a0,x0,x1,g0,g1},
 P("Find Plan B’s charge per unit, in euros.",2,A.int(s+k),
 R`The difference changes by $${g1-g0}$ euros over $${x1-x0}$ units, so its gradient is $${k}$. Add this to the charge for Plan A: $${s+k}$ euros per unit.`),
 P("Find Plan B’s fixed fee, in euros.",2,A.int(b),
 R`For $0$ units the difference is $${g0}-(${k})(${x0})=${-k*cross}$. Add this to $${a0}$ euros to get $${b}$ euros.`),
 P("Find the number of units for which the two plans have the same total price.",2,A.int(cross),
 R`Set the difference equal to zero: $${lin(k,-k*cross)}=0$, giving $x=${cross}$ units.`)),
 ["Number of units","Price of Plan B minus price of Plan A"],[[m(x0),m(g0)+" euros"],[m(x1),m(g1)+" euros"]]);
});

add("blocked-input-range-gaps","Find the range of a function after removing two values from its domain",aa,"2.2","SL2.2.domain SL2.2.range",2,"table",({rng:r})=>{
 const x=r.int(3,15),y=r.int(14,32),d=r.int(2,7), f=[y,y+d,y+d,y+2*d,y+3*d,y+3*d];
 const masks={2:[],3:[],4:[]};
 for(let i=0;i<f.length-1;i++)for(let j=i+1;j<f.length;j++){
  const remaining=f.filter((_,k)=>k!==i && k!==j);
  masks[new Set(remaining).size].push([i,j]);
 }
 const miss=r.pick(masks[r.pick([2,3,4])]), xs=f.map((_,i)=>x+i),out=f.filter((_,i)=>!miss.includes(i)), vals=[...new Set(out)];
 return table(Q(R`The table shows values of $f(x)$. The domain of the function $f$ contains all the values of $x$ in the table except $x=${xs[miss[0]]}$ and $x=${xs[miss[1]]}$. There are no other values in the domain.`,{xs,f,miss},
 P("Find the number of different values in the range of $f$.",2,A.int(vals.length),
 R`Remove the rows for the two values that are not in the domain. The remaining values of $f(x)$ are $${out.join(",")}$, so the range is $@{${vals.join(",")}@}$, which has $${vals.length}$ different values.`),
 P("Write down the least value in the range of $f$.",1,A.int(Math.min(...vals)),
 R`Take the least of the remaining values: $${Math.min(...vals)}$.`)),
 ["Value of $x$","Value of $f(x)$"],xs.map((v,i)=>[m("x="+v),m("f(x)="+f[i])]));
});

add("key-features-different-baseline","Compare a graph with its vertical translation",aa,"2.4","SL2.4.zeros-intercepts SL2.4.max-min",3,"table",({rng:r})=>{
 const x=[r.int(0,5)];for(let i=0;i<4;i++)x.push(x.at(-1)+r.int(2,7));
 const a=r.int(3,9),b=r.int(2,6),c=r.int(2,8),e=r.int(3,9), y=[-a,b,c+b,b,-e];
 const N=x[0]*(a+b)+(x[1]-x[0])*a,D=a+b;
 return table(Q("The graph of $f$ is made by joining the points in the table, in order, with straight line segments. The function is not defined outside the values of $x$ in the table. Let $g(x)=f(x)-B$, where $B$ is a constant. The second and fourth values of $x$ in the table are zeros of $g$.",{x,y},
 P("The function $f$ has two zeros. Find the exact value of the smaller zero.",2,A.frac(N,D),
 R`On the first segment $f(x)$ increases by $${D}$ from $-${a}$, so the zero is $${fr(a,D)}$ of the way from $${x[0]}$ to $${x[1]}$: $x=${fr(N,D)}$.`),
 P("Find the value of $B$.",1,A.int(b),
 R`The value of $f(x)$ is $${b}$ at both of these values of $x$, so $B=${b}$.`),
 P("Find the maximum value of $g(x)$.",2,A.int(c),
 R`The maximum on a straight line segment is at one of its ends. The greatest value of $f(x)$ in the table is $${b+c}$, so the maximum value of $g(x)$ is $${b+c}-${b}=${c}$.`)),
 ["Value of $x$","Value of $f(x)$"],x.map((v,i)=>[m("x="+v),m("f(x)="+y[i])]));
});

add("two-branches-clearance","Use a quadratic inequality to check the height above a track",aa,"2.7","SL2.7.inequality SL2.7.solve-equation",2,"words",({rng:r})=>{
 const a=r.int(6,18),d=r.int(2,5),s=r.int(1,4),y=r.int(5,13),cap=a+d+r.int(2,6),low=y+s*d*d;
 return Q(R`The height of a cable above a straight track is $C(x)=${s===1?"":s}(${pm("x",a)})^2+${y}$ metres, where $x$ metres is the distance from the start of the track and $0@le x@le ${cap}$. A vehicle can pass under the cable only where this height is at least $${low}$ metres.`,{a,d,s,y,cap,low},
 P(R`Find the smaller value of $x$ for which $C(x)=${low}$.`,2,A.int(a-d),
 R`This gives $(${pm("x",a)})^2=${d*d}$. The two solutions are $${a-d}$ and $${a+d}$.`),
 P("Find the total length of track where the vehicle can pass under the cable, in metres.",2,A.int(cap-2*d),
 R`The height is at least $${low}$ metres in two intervals: from $0$ to $${a-d}$ and from $${a+d}$ to $${cap}$. The two lengths add to $${cap-2*d}$ metres.`));
});

add("reciprocal-centre-meeting","Find where two reciprocal graphs meet",aa,"2.8","SL2.8.rational-equation SL2.8.asymptotes",2,"equation",({rng:r})=>{
 const c=r.int(1,11)*r.sign(),a=c+r.int(3,8),u=r.int(2,7),v=r.int(2,9),b=r.int(2,12),den=u+v,X=u*a+v*c;
 return Q(R`Let $f(x)=${b}+@dfrac{${u}}{${pm("x",c)}}$ and $g(x)=${b}-@dfrac{${v}}{${pm("x",a)}}$.`,{c,a,u,v,b},
 P("The graphs of $f$ and $g$ have the same horizontal asymptote, $y=k$. Write down the value of $k$.",1,A.int(b),
 R`Each reciprocal term approaches zero as $|x|$ increases, so both functions approach $y=${b}$.`),
 P("Find the exact $x$-coordinate of the point where the two graphs meet.",3,A.frac(X,den),
 R`Set $f(x)=g(x)$ and subtract $${b}$ from both sides. Then $${u}(${pm("x",a)})=-${v}(${pm("x",c)})$, giving $x=${fr(X,den)}$. This lies strictly between $${c}$ and $${a}$, so it is in both domains.`));
});

add("reflection-translation-order","Compare a reflection and a translation in different orders",aa,"2.11","SL2.11.composite-transform SL2.11.image-point",3,"words",({rng:r})=>{
 const x=r.int(1,13)*r.sign(),y=r.int(2,9)*r.sign(),h=r.int(2,9)*r.sign(),v=r.int(2,9)*r.sign(),acrossY=r.bool();
 const ax=acrossY?-x+h:x+h,ay=acrossY?y+v:-y+v,bx=acrossY?-x-h:x+h,by=acrossY?y+v:-y-v;
 return Q(R`The point $P=(${x},${y})$ lies on a graph. Transformation A is a reflection in the $${acrossY?"y":"x"}$-axis followed by a translation by the vector $@begin{pmatrix}${h}@@${v}@end{pmatrix}$. Transformation B is the same translation followed by the same reflection.`,{x,y,h,v,acrossY},
 P(R`Find the $${acrossY?"x":"y"}$-coordinate of the image of $P$ under transformation A.`,2,A.int(acrossY?ax:ay),
 R`Reflect $P$ to $(${acrossY?-x:x},${acrossY?y:-y})$ and then translate to $(${ax},${ay})$.`),
 P(R`Find the $${acrossY?"x":"y"}$-coordinate of the image of $P$ under transformation B.`,2,A.int(acrossY?bx:by),
 R`Translate $P$ to $(${x+h},${y+v})$ and then reflect to $(${bx},${by})$.`),
 P("Find the distance between these two images of $P$.",2,A.int(acrossY?2*Math.abs(h):2*Math.abs(v)),
 R`The two images have the same $${acrossY?"y":"x"}$-coordinate. The distance is the positive difference between their $${acrossY?"x":"y"}$-coordinates, which is $${acrossY?2*Math.abs(h):2*Math.abs(v)}$.`));
});

add("mean-error-can-hide-offsets","Check a model's predictions against recorded values",ai,"2.6","AI-SL2.6.test-model AI-SL2.6.limitations",1,"table",({rng:r})=>{
 const x=r.int(12,23),z=r.int(13,25),d=r.int(1,6)*r.sign(),e=r.int(1,6)*r.sign(),one=x+d,two=z+e,threshold=r.int(2,5);
 const opts=["Neither day","Monday only","Tuesday only","Both days"], key=Number(Math.abs(d)<=threshold)+2*Number(Math.abs(e)<=threshold);
 return table(Q(R`A model predicts outdoor temperatures in degrees Celsius. A prediction is acceptable if it differs from the measured temperature by at most $${threshold}^{@circ}@mathrm{C}$.`,{x,z,one,two,threshold},
 P("Find the difference between the predicted and measured temperatures on Monday, in degrees Celsius.",1,A.int(Math.abs(d)),
 R`The difference is $|${one}-${x}|=${Math.abs(d)}$ degrees Celsius.`),
 P("On which days are the predictions acceptable?",1,choose(r,opts,key),
 R`The differences are $${Math.abs(d)}$ degrees Celsius on Monday and $${Math.abs(e)}$ degrees Celsius on Tuesday. A difference of $${threshold}$ or less is acceptable.`)),
 ["Day","Measured","Predicted"],[["Monday",m(x),m(one)],["Tuesday",m(z),m(two)]]);
});
add("logistic-gap-to-capacity","Find a constant in a logistic model from its initial value",hl,"2.9","AI-AHL2.9.logistic-model AI-AHL2.9.carrying-capacity",2,"words",({rng:r})=>{
 const d=r.pick([2,3,4,5,6,7,8]),i=r.int(12,69),K=d*i, gap=K-i,k=r.pick([2,3,4,5,6,7,8,9]);
 return Q(R`The number of fish in a lake at time $t$ years is modelled by $H(t)=@dfrac{${K}}{1+a@, @mathrm{e}^{-@frac{t}{${k}}}}$ for $t@ge0$, where $a$ is a positive constant. At $t=0$ the number of fish is $${gap}$ less than the carrying capacity of the lake.`,{K,gap,k},
 P("Find the number of fish at $t=0$.",1,A.int(i),
 R`The carrying capacity is $${K}$. Subtract the given difference: $${K}-${gap}=${i}$.`),
 P("Find the exact value of $a$.",2,A.int(d-1),
 R`At $t=0$ the exponential term is $1$. Thus $1+a=${fr(K,i)}$ and $a=${d-1}$.`));
});

add("log-difference-slope-two-axis","Use a straight line on a log–log graph",hl,"2.10","AI-AHL2.10.transform-data AI-AHL2.10.predict-from-line",3,"table",({rng:r})=>{
 const x0=r.pick([2,3,4,5,6,7]), y0=r.int(2,9), s=r.pick([-3,-2,2,3]),p=r.pick([2,3,4]),j=p===4||Math.abs(s)===3?2:r.int(2,3), x1=x0*p, den=s<0?p**(-s):1, nom=s<0?y0:y0*p**s, power=p**j;
 const facn=s>0?power**s:1,facd=s<0?power**(-s):1;
 return table(Q(R`When $@log_{10}y$ is plotted against $@log_{10}x$, the points lie on a straight line. The table shows two pairs of values of $x$ and $y$.`,{x0,y0,x1,nom,den,power},
 P(R`Which is the exact increase in $@log_{10}x$ from the first pair of values to the second?`,1,
 choose(r,[m(R`@log_{10}(${p})`),m(R`@log_{10}(${x1-x0})`),m(R`@log_{10}@left(@dfrac{1}{${p}}@right)`),m(R`@log_{10}(${x1})+@log_{10}(${x0})`)].filter((_,i)=>i!==1||x1-x0!==p),0),
 R`Subtract the logarithms; taking the logarithm of the quotient gives $@log_{10}@left(@dfrac{${x1}}{${x0}}@right)=@log_{10}(${p})$.`),
 P("Find the exact gradient of the straight line.",2,A.int(s),
 R`The second value of $y$ divided by the first is $${fr(nom,y0*den)}=${p}^{${s}}$. Therefore the change in $@log_{10}y$ is $${s}@log_{10}(${p})$. Divide by the change in $@log_{10}x$ to get $${s}$.`),
 P(R`When $x$ is multiplied by $${power}$, $y$ is multiplied by $c$. Find the exact value of $c$.`,2,A.frac(facn,facd),
 R`Multiplying $x$ by $${power}$ adds $@log_{10}(${power})$ to $@log_{10}x$, so it adds $${s}@log_{10}(${power})$ to $@log_{10}y$. This gives $c=${power}^{${s}}=${fr(facn,facd)}$.`)),
 ["Value of $x$","Value of $y$"],[[m("x="+x0),m("y="+y0)],[m("x="+x1),m("y="+fr(nom,den))]]);
});

})(typeof window==="undefined"?globalThis:window);
