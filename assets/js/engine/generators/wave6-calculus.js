/* Original native calculus progression; no examination material reproduced. */
(function(root){"use strict";
const E=root.QBEngine,{ans:A,fmt:F}=E;
const R=(s,...x)=>String.raw({raw:s},...x).replace(/@/g,"\\");
const Q=(stem,params,...parts)=>({stem,params,parts});
const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const math=x=>F.m(String(x)),j=A.int,sf=A.sf,ex=A.exact,self=A.self,fr=F.frac;
const plus=(a,b)=>b===0?String(a):String(a)+(b<0?"-":"+")+Math.abs(b);
const dx=v=>v===0?"x":v>0?"(x-"+v+")":"(x+"+Math.abs(v)+")";
const N=(name,title,home,syllabus,skills,L,rep,build)=>E.register({type:"w6-calculus-"+name,title,home,syllabus:syllabus.split(" "),skills:skills.split(" "),levels:[L],representation:rep,format:"value",unknown:"reasoning",calculator:L===4,source:"original-wave-6",build});
const answerChoice=(r,win,opts)=>A.choice(r,opts.find(x=>x.value===win),opts.filter(x=>x.value!==win));

N("tangent-axis-intercept-from-local-reference","Find where a tangent meets the x-axis","aa-sl","5.4","SL5.4.tangent-gradient SL5.4.tangent-meets-axes-or-curve",2,"words",({rng:r})=>{
 const h=r.int(2,8),m=r.int(2,7),z=r.int(2,6),a=r.int(2,7),c=m*z;
 return Q(R`Let $f(x)=${a}${dx(h)}^{2}+${m}${dx(h)}+${c}$. The tangent to the graph of $f$ at $x=${h}$ is drawn.`,{h,m,z,a},
 P(R`Find the gradient of this tangent.`,1,j(m),R`Differentiating gives $f'(x)=${2*a}${dx(h)}+${m}$. At $x=${h}$ the first term is zero.`),
 P("Find the $x$-coordinate of the point where the tangent meets the $x$-axis.",2,j(h-z),R`The tangent has equation $y=${m}${dx(h)}+${c}$. Setting $y=0$ gives $x-${h}=-${z}$, so $x=${h-z}$.`));
});

N("stationary-spacing-from-slope","Find the distance between two stationary points","ai-sl","5.6","AI-SL5.6.solve-gradient-zero AI-SL5.6.classify-from-derivative",2,"equation",({rng:r})=>{
 const h=r.int(1,7),d=r.int(1,5),a=r.int(1,4),n=r.int(2,5),k=a*d*d,x=h+n,v=a*n*n-k;
 return Q(R`The derivative of a function $f$ is $f'(x)=${a}${dx(h)}^{2}-k$, where $k$ is a constant. The gradient of the graph of $f$ at $x=${x}$ is $${v}$.`,{h,d,a,n,k,x,v},
 P("Find the value of $k$.",1,j(k),R`Substitution gives $${v}=${a}@times ${n}^{2}-k$, so $k=${k}$.`),
 P("The graph of $f$ has two stationary points. Find the difference between their $x$-coordinates.",2,j(2*d),R`Setting $f'(x)=0$ gives $${dx(h)}^{2}=${d*d}$. The $x$-coordinates are $${h}-${d}$ and $${h}+${d}$, so the difference is $${2*d}$.`),
 P("At which stationary point is the value of $f(x)$ greater?",1,A.pick({text:R`The one at $x=${h-d}$, because $f$ decreases between them`,value:"left"},[{text:R`The one at $x=${h+d}$, because $f$ increases between them`,value:"right",why:"The gradient is negative between the two points."},{text:R`The one at $x=${h+d}$, because its $x$-coordinate is greater`,value:"larger-x",why:"A greater value of $x$ does not always give a greater value of $f(x)$."},{text:"They are equal, because both gradients are zero",value:"equal",why:"A zero gradient does not give the value of the function."}]),R`Between the two stationary points $${dx(h)}^{2}<${d*d}$, so $f'(x)<0$ and the function decreases.`));
});

N("contract-retarget-demand","Find a constant from the price that gives the maximum revenue","ai-sl","5.7","AI-SL5.7.form-objective AI-SL5.7.parameter-from-optimum",2,"words",({rng:r})=>{
 const m=r.int(4,11),b=r.int(2,8),s=r.int(1,m-1),v=m+s,k=2*m*b;
 return Q(R`A club sells tickets at a price of $x$ euros each. The number of tickets sold is modelled by $k-${b}x$ for $0@le x@le${v}$, where $k$ is a constant. The revenue is greatest when the price is $${m}$ euros.`,{m,b,v},
 P("Write an expression for the revenue, in euros, in terms of $x$ and $k$.",1,A.expr(R`R(x)=x(k-${b}x)`,["x","k"]),R`Multiply the price $x$ by the number of tickets sold, $k-${b}x$.`),
 P("Find the value of $k$.",2,j(k),R`At the maximum, $R'(x)=k-${2*b}x=0$. Substituting $x=${m}$ gives $k=${k}$.`));
});

N("product-slope-neutral-factor","Use the product rule with a table of values","aa-sl","5.6","SL5.6.product-rule SL5.6.rules-with-values",2,"table",({rng:r})=>{
 const x=r.int(1,8),u=r.int(2,7),v=r.int(2,6),w=r.nonzero(-5,5),y=u*w;
 const item=Q(R`Let $H(t)=f(t)g(t)$, where $f$ and $g$ are differentiable functions. The table shows some of their values and derivatives at $t=${x}$.`,{x,u,v,w,y},
 P(R`Find the value of $g'(${x})$ for which $H'(${x})=0$.`,2,j(w),R`The product rule gives $0=f'(${x})g(${x})+f(${x})g'(${x})$. Using the table and rearranging gives $g'(${x})=${w}$.`),
 P(R`The value of $g'(${x})$ is now $1$ greater than in part (a). Find the value of $H'(${x})$.`,1,j(u),R`Only the term $f(${x})g'(${x})$ changes. It increases by $f(${x})@times1=${u}$, from zero.`));
 return {...item,table:{head:["Quantity","Value"],rows:[[math(R`f(${x})`),math(u)],[math(R`g(${x})`),math(v*u)],[math(R`f'(${x})`),math(fr(-w,v))]]}};
});

N("reverse-chain-offset-calibration","Find the constants in an antiderivative","aa-sl","5.10","SL5.10.linear-composites SL5.10.find-function-from-derivative",2,"equation",({rng:r})=>{
 const h=r.int(2,6),a=r.int(2,4),b=r.int(1,4),k=r.int(2,9),x=h+1,c=r.int(2,9),p=a*(x-h)+b,p0=b;
 const Ftex=R`k[${a}${dx(h)}+${b}]^{3}+C`;
 return Q(R`The derivative of $F$ is $F'(x)=${3*k*a}[${a}${dx(h)}+${b}]^{2}$. The function can be written as $F(x)=${Ftex}$, where $k$ and $C$ are constants. It is given that $F(${h})=${k*p0**3+c}$.`,{h,a,b,c,k},
 P("Find the value of $k$.",2,j(k),R`The derivative of the bracket is $${a}$. By the chain rule, $F'(x)=3@times${a}k[${a}${dx(h)}+${b}]^{2}$. So $${3*a}k=${3*k*a}$ and $k=${k}$.`),
 P("Find the value of $C$.",1,j(c),R`At $x=${h}$ the value of the bracket is $${p0}$. Subtract $${k}@times${p0}^{3}$ from the given $F(${h})$.`));
});

N("stationarity-before-curvature","Check whether the second derivative test can be used","ai-hl","5.10","AI-AHL5.10.find-second-derivative AI-AHL5.10.concavity",2,"equation",({rng:r})=>{
 const p=r.int(1,6),a=r.int(2,5),b=r.nonzero(-5,5),m=r.nonzero(-4,4),c=r.int(2,16),x=p+1;
 const ftex=R`${a}${dx(p)}^{3}+${Math.abs(b)===1?"":Math.abs(b)}${dx(p)}^{2}`;const expr=(b>0?ftex:ftex.replace("+","-"))+"+"+c;
 return Q(R`Let $f(x)=${expr}+k${dx(p)}$. The gradient at $x=${x}$ is $${3*a+2*b+m}$, where $k$ is a constant.`,{p,a,b,m,c,x},
 P("Find the value of $k$.",1,j(m),R`$f'(x)=${3*a}${dx(p)}^{2}${b>0?"+":"-"}${Math.abs(2*b)}${dx(p)}+k$. At $x=${x}$ the value of $${dx(p)}$ is $1$, giving $k=${m}$.`),
 P(R`Find $f''(${p})$.`,1,j(2*b),R`$f''(x)=${6*a}${dx(p)}${b>0?"+":"-"}${Math.abs(2*b)}$. Substitute $x=${p}$.`),
 P(R`Does the second derivative test show that $f$ has a local maximum or minimum at $x=${p}$?`,2,A.pick({text:R`No, because the gradient at $x=${p}$ is not zero`,value:"not-stationary"},[{text:R`Yes, a local minimum, because $f''(${p})>0$`,value:"min",why:"The test applies only at a stationary point."},{text:R`Yes, a local maximum, because $f''(${p})>0$`,value:"max",why:"The test applies only at a stationary point."},{text:R`No, because $f''(${p})=0$`,value:"zero",why:"The second derivative is not zero here."}]),R`The second derivative test can be used only at a stationary point. Here $f'(${p})=k=${m}$, which is not zero.`));
});

N("double-zero-is-not-inflexion","Find a point of inflexion from the second derivative","ai-hl","5.10","AI-AHL5.10.concavity AI-AHL5.10.points-of-inflexion",2,"equation",({rng:r})=>{
 const a=r.int(1,5),b=a+r.int(2,6),C=r.nonzero(-4,4),up=C>0;
 return Q(R`A twice differentiable function has $f''(x)=${C===1?"":C===-1?"-":C}${dx(a)}^{2}${dx(b)}$. Its second derivative is zero at $x=${a}$ and $x=${b}$.`,{a,b,C},
 P("Find the $x$-coordinate of the point of inflexion.",2,j(b),R`The squared factor is positive on either side of $${a}$, so there is no sign change there. The unsquared factor changes sign at $${b}$, so this is the point of inflexion.`),
 P(R`What is the concavity just to the left and just to the right of $x=${a}$?`,1,((o,i)=>A.pick(o[i],[o[1-i],o[2],o[3]]))([{text:"Concave down on both sides",value:"down"},{text:"Concave up on both sides",value:"up"},{text:"Concave down on the left and concave up on the right",value:"down-up",why:"The squared factor does not change sign."},{text:"Concave up on the left and concave down on the right",value:"up-down",why:"The squared factor does not change sign."}],up?0:1),R`Near $x=${a}$ the factor $${dx(b)}$ stays negative, and the squared factor is positive on both sides. The constant determines whether the product is negative or positive.`));
});

N("rate-band-width","Find the least rate of increase and how long the rate stays small","ai-hl","5.10","AI-AHL5.10.greatest-rate-of-change AI-AHL5.10.points-of-inflexion",4,"words",({rng:r})=>{
 const a=r.int(47,97),b=r.int(1,2),c=r.int(1,2),H=12;
 const t=Math.sqrt(a/(2*c))-b,v=a/(t+b)+2*c*t;
 const high=Math.ceil((v+.22)*10)/10;
 const B=2*b*c-high,C=a-high*b,disc=B*B-8*c*C,span=Math.sqrt(disc)/(2*c);
 return Q(R`The volume of water in a tank at time $t$ minutes is $R(t)=${a}@ln(t+${b})+${c===1?"":c}t^{2}$ litres, for $0@le t@le${H}$.`,{a,b,c,H,high},
 P("Find the value of $t$ when the volume is increasing most slowly. Give your answer to three significant figures.",2,sf(t),R`$R'(t)=@dfrac{${a}}{t+${b}}+${2*c}t$. Its derivative is zero when $t+${b}=@sqrt{@dfrac{${a}}{${2*c}}}$. The second derivative of $R$ changes from negative to positive, so the rate is least at $t@approx${F.sf(t)}$.`),
 P("Find the least rate of increase of the volume, in litres per minute. Give your answer to three significant figures.",1,sf(v),R`Substitute the unrounded value of $t$ into $R'(t)$. The rate is approximately $${F.sf(v)}$ litres per minute.`),
 P(R`Find the length of time, in minutes, for which the rate of increase is at most $${F.num(high)}$ litres per minute. Give your answer to three significant figures.`,3,sf(span),R`Draw the graphs of $y=R'(t)$ and $y=${F.num(high)}$. They meet at two values of $t$, and the rate is less than $${F.num(high)}$ between them. Subtract the smaller value from the larger without rounding first; the length of time is about $${F.sf(span)}$ minutes.`));
});

N("order-after-reversed-input","Find where a transformed function is increasing","aa-sl","5.2","SL5.2.increasing-decreasing-intervals SL5.2.sign-at-point",3,"words",({rng:r})=>{
 const a=r.int(2,7),b=r.int(2,6),c=r.int(2,6),d=r.int(1,7),l=a-b,u=a+c,p=r.int(1,8),T=p+a;
 return Q(R`A function $f$ has domain $[${l},${u}]$. It is increasing on $[${l},${a}]$ and decreasing on $[${a},${u}]$. Let $g(x)=${d}-f(${T}-x)$ for all values of $x$ for which $f(${T}-x)$ is defined.`,{a,b,c,d,l,u,T},
 P("The domain of $g$ is $p@le x@le q$. Find the value of $p$.".replace(/@/g,"\\"),1,j(T-u),R`The greatest value in the domain of $f$ is $${u}$, which gives the least value of $x$ for $g$: $x=${T}-${u}=${T-u}$.`),
 P("Find the value of $q$.",1,j(T-l),R`The least value in the domain of $f$ gives the greatest value of $x$ for $g$: $x=${T}-${l<0?"("+l+")":l}=${T-l}$.`),
 P("The function $g$ is increasing on one side of $x=r$ and decreasing on the other side. Find the value of $r$.",1,j(T-a),R`This is where $${T}-x=${a}$, giving $r=${T-a}$.`),
 P("On which interval is $g$ increasing?",2,A.pick({text:R`$[${T-a},${T-l}]$`,value:"right"},[{text:R`$[${T-u},${T-a}]$`,value:"other",why:"Replacing $x$ by a number minus $x$ and subtracting $f$ each change increasing to decreasing."},{text:R`$[${T-u},${T-l}]$`,value:"whole",why:"The function $g$ is not increasing on its whole domain."},...(l>=T-a&&a<=T-l?[]:[{text:R`$[${l},${a}]$`,value:"unmoved",why:"That is where $f$ is increasing, not $g$."}])]),R`When $x$ increases from $${T-a}$ to $${T-l}$, the value of $${T}-x$ decreases from $${a}$ to $${l}$. There $f$ is increasing, so $f(${T}-x)$ decreases and $g(x)$ increases. On the other interval $g$ is decreasing.`));
});

N("pair-of-gradient-readings","Find two constants from two gradients","ai-sl","5.3","SL5.3.negative-powers SL5.3.gradient-at-point SL5.3.unknown-coefficients",3,"equation",({rng:r})=>{
 const a=4*r.nonzero(-6,6),b=r.nonzero(-9,9),j0=r.int(2,8),m1=b-a,m2=b-a/4;
 return Q(R`Let $f(x)=@dfrac{A}{x}+Bx+${j0}$ for $x>0$, where $A$ and $B$ are constants. The gradients of the graph of $f$ at $x=1$ and $x=2$ are $${m1}$ and $${m2}$, respectively.`,{a,b,j0,m1,m2},
 P("Find the value of $A$.",2,j(a),R`$f'(x)=B-@dfrac{A}{x^{2}}$. The two gradients are $B-A$ and $B-@dfrac{A}{4}$. Subtract the first from the second to get $@dfrac{3A}{4}=${m2-m1}$.`),
 P("Find the value of $B$.",2,j(b),R`Use the first gradient: $B-A=${m1}$, so $B=${b}$.`),
 P("Find the value of $f(2)$.",1,j(a/2+2*b+j0),R`Substitute $x=2$ in $f(x)$, not in its derivative: $@dfrac{${a}}{2}+2(${b})+${j0}=${a/2+2*b+j0}$.`));
});
})(typeof globalThis!=="undefined"?globalThis:this);
