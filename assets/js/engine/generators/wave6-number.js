/* Wave 6 original AI HL Topic 1: rational powers, log laws and complex numbers. */
(function(g){"use strict";
const E=g.QBEngine,{ans:A,fmt:F}=E,{num,frac,sf}=F,T=String.raw;
const N=x=>T`$${num(x)}$`,P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const Q=(params,stem,parts)=>({params,stem,parts});
const C=(r,k,o)=>{const list=o.map(([value,text])=>({value,text}));return A.choice(r,list.find(x=>x.value===k),list.filter(x=>x.value!==k));};
const add=(slug,title,code,level,rep,tags,build)=>{const prefix="AI-AHL"+code+".";return E.register({type:"w6-number-"+slug,title,home:"ai-hl",syllabus:[code],levels:[level],unknown:"reason",representation:rep,format:"value",skills:tags.split(" ").map(x=>prefix+x),source:"original-wave6",calculator:level===4,build});};
const cx=(a,b)=>num(a)+(b<0?" - ":" + ")+(Math.abs(b)===1?"":num(Math.abs(b)))+T`\mathrm{i}`;

add("power-identity-backsolve","Find an unknown exponent","1.10",3,"equation","simplify-algebraic roots-as-powers evaluate-numerical",({rng:r})=>{
 const p=r.int(2,7),q=r.int(3,5),d=r.int(1,5),k=3*q-d,m=k-2*p;
 return Q({p,q,d},T`For all $x>0$, $x^{\frac{m}{6}}\sqrt[3]{x^{${p}}}=\dfrac{\sqrt{x^{${q}}}}{x^{${frac(d,6).replace("\\dfrac","\\frac")}}}$, where $m$ is an integer.`,[
 P("The right-hand side can be written as $x^{k}$. Find the exact value of $k$.",2,A.frac(k,6),T`The square root gives exponent $${frac(q,2)}$. Subtract $${frac(d,6)}$ when dividing: $${frac(k,6)}$.`),
 P("Find the value of $m$.",2,A.int(m),T`The left side has exponent $\dfrac{m+${2*p}}{6}$. Equate the two exponents to get $m=${num(m)}$.`),
 P("Find the value of each side when $x=64$.",1,A.int(2**k),T`Since $64=2^{6}$, the value is ${k===6?"$64$":T`$64^{${frac(k,6).replace("\\dfrac","\\frac")}}=2^{${k}}$`}.`)
 ]);
});
add("power-fourth-root-filter","Solve an equation with fractional powers","1.10",3,"equation","roots-as-powers evaluate-numerical",({rng:r})=>{
 const a=r.int(2,5),b=a+r.int(2,6),c=b-a,k=a*b;
 return Q({a,b},T`Consider the equation $x^{\frac{1}{2}}+${c}x^{\frac{1}{4}}=${k}$ for $x\geq 0$. The substitution $u=x^{\frac{1}{4}}$ gives a quadratic equation in $u$.`,[
 P("Find the larger root of the quadratic equation in $u$.",2,A.int(a),T`$u^2+${c}u-${k}=(u-${a})(u+${b})$. The larger root is $${a}$.`),
 P("Why does the smaller root for $u$ not give a value of $x$?",1,C(r,"domain",[["domain","The value of $x^{\\frac{1}{4}}$ cannot be negative."],["quadratic","A real quadratic cannot have a negative root."],["power","Raising a negative root to the fourth power gives a negative value."]]),T`The smaller root is $${-b}$, but $u=x^{\frac{1}{4}}$, so $u\geq 0$.`),
 P("Find the solution of the original equation.",2,A.int(a**4),T`Raise the positive root to the fourth power: $${a}^{4}=${a**4}$.`)
 ]);
});
add("power-competing-crossover","Compare two functions with fractional powers","1.10",4,"words","evaluate-numerical simplify-algebraic",({rng:r})=>{
 const a=r.int(13,24)/10,b=r.int(162,319)/10,x0=r.int(3,6),cross=(b/a)**(6/7),minimum=Math.floor(cross)+1;
 return Q({a,b,x0},T`Let $A(x)=${num(a)}x^{\frac{2}{3}}$ and $B(x)=${num(b)}x^{-\frac{1}{2}}$ for $x>0$. Give answers that are not integers to $3$ significant figures.`,[
 P(T`Find the value of $\dfrac{A(${x0})}{B(${x0})}$.`,2,A.sf((a/b)*x0**(7/6)),T`Dividing the powers gives $x^{\frac{2}{3}+\frac{1}{2}}=x^{\frac{7}{6}}$. Substitute $x=${x0}$.`),
 P("Find the value of $x$ for which $A(x)=B(x)$.",3,A.sf(cross),T`Solve $x^{\frac{7}{6}}=\dfrac{${num(b)}}{${num(a)}}$ by raising to the power $\dfrac{6}{7}$. This gives $x\approx${sf(cross)}$.`),
 P("Find the smallest positive integer $x$ for which $A(x)>B(x)$.",2,A.int(minimum),T`The ratio increases with $x$. Use the first integer greater than the unrounded answer to part (b): $${minimum}$.`)
 ]);
});
add("power-geometric-cancellation","Combine two functions with fractional powers","1.10",4,"words","evaluate-numerical simplify-algebraic roots-as-powers",({rng:r})=>{
 const a=r.int(43,96)/10,b=r.int(103,181)/10,x=r.int(23,58)/10,k=r.int(11,39),[p,q]=r.pick([[2,3],[3,4],[5,6]]);
 const ax=a*x**(p/q),stable=Math.sqrt(a*b),delta=100*((1+k/100)**(p/q)-1);
 return Q({a,b,x,k,p,q},T`The readings of two sensors, A and B, depend on a variable $x>0$. They are $A=${num(a)}x^{\frac{${p}}{${q}}}$ and $B=${num(b)}x^{-\frac{${p}}{${q}}}$. Let $G=\sqrt{AB}$. Give numerical answers to $3$ significant figures.`,[
 P(T`Find the value of $A$ when $x=${num(x)}$.`,2,A.sf(ax),T`Substitute and evaluate the positive fractional power to get $${sf(ax)}$.`),
 P("Simplify $AB$ and hence find the value of $G$.",2,A.sf(stable),T`In the product the exponents add to zero, so $G=\sqrt{${num(a)}\times ${num(b)}}$ for every value of $x$.`),
 P(T`Find the percentage increase in $A$ when $x$ increases by $${k}\%$.`,2,A.sf(delta),T`The value of $x$ is multiplied by $${num(1+k/100)}$. Raise this to the power $\dfrac{${p}}{${q}}$, subtract $1$ and multiply by $100$.`)
 ]);
});
add("log-identity-weight","Find a constant in a logarithm identity","1.9",2,"equation","expand combine",({rng:r})=>{
 const k=r.int(2,5),d=r.int(2,4),m=r.int(2,6),p=k*d+m,a=r.int(2,7),b=r.int(2,3);
 return Q({k,d,m,p,a,b},T`For all $x>0$, $\ln(${a}x^{${p}})-k\ln(x^{${d}})=\ln(${a})+${m}\ln(x)$, where $k$ is a constant.`,[
 P("Find the value of $k$.",2,A.int(k),T`Expand the first logarithm. The coefficient of $\ln(x)$ on the left is $${p}-${d}k$, so it equals $${m}$.`),
 P(T`When $x$ is multiplied by $${b}$, the value of the expression increases by $\ln(R)$. Find the value of $R$.`,2,A.int(b**m),T`The value of $\ln(x)$ increases by $\ln(${b})$, so the expression increases by $${m}\ln(${b})=\ln(${b}^{${m}})$.`)
 ]);
});
add("log-average-missing-input","Find an unknown number from the mean of three logarithms","1.9",2,"words","combine solve-equation",({rng:r})=>{
 const c=12*r.int(1,6),p=r.pick([2,3,4]),q=r.pick([2,3,4]),a=c/p,b=c/q;
 return Q({c,a,b},T`The mean of the natural logarithms of three positive numbers is $\ln(${c})$. Two of the numbers are $${a}$ and $${b}$.`,[
 P("Find the product of the three numbers.",2,A.int(c**3),T`The sum of the three logs is $3\ln(${c})$. After combining the logarithms and exponentiating, the product is $${c}^{3}$.`),
 P("Find the third number.",2,A.int(c*p*q),T`Divide the product by $${a}\times ${b}$ to obtain $${c*p*q}$.`)
 ]);
});
add("conjugate-reflection-components","Reflect a complex number in the real axis","1.12",1,"equation","conjugate argand-diagram modulus-argument",({rng:r})=>{
 const x=r.nonzero(-9,9),y=r.nonzero(-9,9);
 return Q({x,y},T`On an Argand diagram, the point representing $z=${cx(x,y)}$ is reflected in the real axis. The image represents the complex number $w$.`,[
 P("Write down the imaginary part of $w$.",1,A.int(-y),T`The reflection changes the sign of the imaginary part, giving $${-y}$.`),
 P("How does the modulus of $w$ compare with the modulus of $z$?",1,C(r,"equal",[["equal","It is the same."],["double","It is twice as large."],["opposite","It has the opposite sign."]]),"The image is the same distance from the origin.")
 ]);
});
add("conjugate-mix-reverse","Solve an equation with a complex number and its conjugate","1.12",3,"equation","equate-parts conjugate arithmetic",({rng:r})=>{
 const a=r.int(2,9),b=r.int(1,a-1),x=r.nonzero(-8,8),y=r.nonzero(-8,8),u=(a+b)*x,v=(a-b)*y;
 return Q({a,b,u,v},T`The complex number $z=x+y\mathrm{i}$, where $x$ and $y$ are real, satisfies $${a}z+${b===1?"":b}\overline z=${cx(u,v)}$.`,[
 P("Find the value of $x$.",2,A.int(x),T`The real part of the left-hand side is $(${a}+${b})x$, which equals $${num(u)}$.`),
 P("Find the value of $y$.",2,A.int(y),T`The imaginary part of the left-hand side is $(${a}-${b})y$, which equals $${num(v)}$.`),
 P(T`Find the value of $z\overline z$.`,1,A.int(x*x+y*y),T`Multiplication by the conjugate gives $x^{2}+y^{2}$.`)
 ]);
});
add("complex-circle-row","Find a complex number from a distance on an Argand diagram","1.12",4,"equation","modulus-argument equate-parts argand-diagram",({rng:r})=>{
 const a=r.nonzero(-6,8),b=r.int(2,8),delta=r.int(8,17),radius=r.int(27,63),v=b+delta/10,R=radius/10,h=Math.sqrt(radius*radius-delta*delta)/10,x=a-h,angle=Math.atan2(v,x);
 return Q({a,b,v,R},T`On an Argand diagram, the distance between the points representing $z$ and $w=${cx(a,b)}$ is $${num(R)}$. The imaginary part of $z$ is $${num(v)}$. There are two possible values of $z$. In this question, $z$ is the one with the smaller real part. Give answers to $3$ significant figures, with angles in radians.`,[
 P("Find the horizontal distance between the points representing $z$ and $w$.",2,A.sf(h),T`Use $|z-w|^2=(\Re z-(${num(a)}))^2+(${num(delta/10)})^2$. The horizontal distance is the positive value of $|\Re z-(${num(a)})|$.`),
 P("Find the real part of $z$.",2,A.sf(x),T`Subtract the horizontal distance from the real part of $w$: $${sf(x)}$.`),
 P("Find the principal argument of $z$.",2,A.sf(angle),T`Use the unrounded real part and the given imaginary part, and check the quadrant. The principal argument is $${sf(angle)}$ radians.`)
 ]);
});
add("polar-cancel-vertical","Find a modulus so that a sum is real","1.13",2,"equation","polar-to-cartesian geometric-interpretation",({rng:r})=>{
 const a=r.int(2,18),e=r.pick([-1,1]),ma=e<0?"-":"",mb=e>0?"-":"";
 return Q({a,e},T`Let $z=${a}\mathrm{e}^{${ma}\frac{\pi}{3}\mathrm{i}}$ and $w=r\mathrm{e}^{${mb}\frac{\pi}{6}\mathrm{i}}$, where $r>0$. It is given that $z+w$ is real. You may use $\sin\left(\frac{\pi}{6}\right)=\cos\left(\frac{\pi}{3}\right)=\dfrac{1}{2}$ and $\sin\left(\frac{\pi}{3}\right)=\cos\left(\frac{\pi}{6}\right)=\dfrac{\sqrt{3}}{2}$.`,[
 P(T`The exact value of $r$ can be written as $k\sqrt{3}$. Find the value of $k$.`,2,A.int(a),T`The imaginary parts have opposite signs. Their sizes are $\dfrac{${a}\sqrt{3}}{2}$ and $\dfrac{r}{2}$. Equate them.`),
 P("Find the value of $z+w$.",2,A.int(2*a),T`The real parts are $\dfrac{${a}}{2}$ and $\dfrac{r\sqrt{3}}{2}$. Their sum is $${2*a}$.`)
 ]);
});
add("polar-ordered-map-inverse","Reverse a rotation and a translation","1.13",3,"equation","geometric-interpretation multiply-divide-powers",({rng:r})=>{
 const a=r.nonzero(-7,7),b=r.nonzero(-7,7),u=r.nonzero(-12,12),v=r.nonzero(-12,12),e=r.pick([-1,1]);
 const z=[e*(v-b),-e*(u-a)];
 return Q({a,b,u,v,e},T`The complex number $z$ is first multiplied by $\mathrm{e}^{${e<0?"-":""}\frac{\pi}{2}\mathrm{i}}$, which gives a rotation about the origin on an Argand diagram. Then $${cx(a,b)}$ is added, which gives a translation. The result is $${cx(u,v)}$.`,[
 P("Find the real part of $z$.",2,A.int(z[0]),T`Subtract the translation first, then undo the rotation with the opposite quarter-turn. This gives real part $${num(z[0])}$.`),
 P("Find the imaginary part of $z$.",1,A.int(z[1]),T`The same inverse quarter-turn gives imaginary part $${num(z[1])}$.`),
 P("The same translation is now applied to $z$ first, followed by the same rotation. Find the square of the distance between the new image and the original image.",3,A.int(2*(a*a+b*b)),T`The images differ by the translation vector rotated through a quarter-turn minus the original translation vector. These two equal-length vectors are perpendicular. The squared distance is $2((${num(a)})^{2}+(${num(b)})^{2})$.`)
 ]);
});
add("polar-inverse-wave-compensation","Find a signal from the sum of two signals","1.13",4,"words","sum-sinusoids cartesian-to-polar polar-to-cartesian",({rng:r})=>{
 const A0=r.int(24,97)/10,B=r.int(26,105)/10,a=r.int(3,13)/10,b=-r.int(3,12)/10,w=r.int(2,8);
 const X=A0*Math.cos(a)-B*Math.cos(b),Y=A0*Math.sin(a)-B*Math.sin(b),c=Math.hypot(X,Y),p=Math.atan2(Y,X);
 return Q({A0,B,a,b,w},T`The sum of two signals is $${num(A0)}\sin(${w}t+${num(a)})$. The first signal is $${num(B)}\sin(${w}t-${num(-b)})$. The second signal is $C\sin(${w}t+\phi)$, where $C>0$ and $-\pi<\phi\leq\pi$. Give answers to $3$ significant figures, with angles in radians.`,[
 P(T`The second signal is the imaginary part of $z\,\mathrm{e}^{${w}t\mathrm{i}}$, where $z=C\mathrm{e}^{\phi\mathrm{i}}$. Find the imaginary part of $z$.`,2,A.sf(Y),T`Write the sum and the first signal in the same way, and subtract the complex number for the first signal from the one for the sum. The imaginary part of $z$ is $${num(A0)}\sin(${num(a)})-${num(B)}\sin(${num(b)})$.`),
 P("Find the value of $C$.",2,A.sf(c),T`$C$ is the modulus of $z$, which is about $${sf(c)}$. Do not subtract the amplitudes.`),
 P("Find the value of $\\phi$.",2,A.sf(p),T`Use the unrounded real and imaginary parts to find the argument of $z$ in the given interval.`)
 ]);
});
})(typeof window==="undefined"?globalThis:window);
