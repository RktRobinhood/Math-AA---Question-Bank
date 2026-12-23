/* Wave 2: original numbers and algebra practice, with native marking. */
(function(root) {
"use strict";
const E=root.QBEngine,{ans,fmt}=E,{num,frac,lin,signed,poly,piFrac}=fmt;
const {abs,sign}=Math;
const M=s=>`$${s}$`,N=x=>M(num(x)),F=(a,b)=>M(frac(a,b));
const P=(prompt,marks,answer,working)=>({prompt,marks,answer,working});
const Q=(params,stem,parts,extra={})=>({params,stem,parts,...extra});
const tb=(head,rows)=>({head,rows});
E.registerAll({}, [{"type": "t1-w2-ratio-interval-endpoints", "home": "ai-sl", "unknown": "ratio-interval-endpoints", "representation": "words", "format": "value", "syllabus": ["1.6"], "levels": [3], "skills": ["AI-SL1.6.write-bounds", "AI-SL1.6.bounds-of-calculation"], "calculator": false, "title": "Find the bounds for a ratio of two rounded lengths", "source": "ai-sl-2026-may-tz3-p2-q04.b",build({rng}){
const n=rng.int(2,5),d=rng.int(5,8),A=2*n,B=2*d;
return Q({A,B},`The lengths of two parts are ${N(A)} mm and ${N(B)} mm, each rounded to the nearest ${N(2)} mm. The exact length of the first part divided by the exact length of the second part is $R$.`,[
 P("Write down the lower bound for the length of the first part, in mm.",1,ans.int(A-1),[`Half of ${N(2)} mm is ${N(1)} mm, so the lower bound is ${N(A-1)} mm.`]),
 P("Find the lower bound for $R$. Give an exact answer.",2,ans.frac(A-1,B+1),[`Divide the lower bound for the first length by the upper bound for the second length: ${F(A-1,B+1)}.`]),
 P("Find the upper bound for $R$. Give an exact answer.",2,ans.frac(A+1,B-1),[`Divide the upper bound for the first length by the lower bound for the second length: ${F(A+1,B-1)}.`])
]);
}}]);
E.registerAll({}, [{"type": "t1-w2-amortisation-statement-order", "home": "ai-sl", "unknown": "amortisation-statement-order", "representation": "table", "format": "value", "syllabus": ["1.7"], "levels": [3], "skills": ["AI-SL1.7.outstanding-balance", "AI-SL1.7.total-interest"], "calculator": false, "title": "Find the interest and the amount repaid from a loan statement", "source": "ai-sl-2025-may-tz1-p2-q02.d",build({rng}){
const B=100*rng.int(12,42), interest=rng.int(8,29), principal=rng.int(22,55), pay=interest+principal, C=B-principal, extra=rng.int(18,37);
const table=tb(["Item","Amount in euros"],[["Opening balance",N(B)],["Regular payment",N(pay)],["Closing balance",N(C)]]);
return Q({B,pay,C,extra},`The table shows part of the statement of a loan for one month. Interest is added to the opening balance before the regular payment is made. An extra payment of ${N(extra)} euros is then made on the last day of the same month, and no more interest is charged that month.`,[
 P("Find how much of the regular payment was used to reduce the amount owed, in euros.",2,ans.int(principal),[`This is the difference between the opening and closing balances: $${B}-${C}=${principal}$.`]),
 P("Find the interest charged for this month, in euros.",2,ans.int(interest),[`The rest of the regular payment is the interest: $${pay}-${principal}=${interest}$.`]),
 P("Find the balance after the extra payment, in euros.",2,ans.int(C-extra),[`Subtract the extra payment from the closing balance, giving $${C}-${extra}=${C-extra}$.`])
],{table});
}}]);
E.registerAll({}, [{"type": "t1-w2-validate-gdc-solutions-in-context", "home": "ai-sl", "unknown": "validate-gdc-solutions-in-context", "representation": "table", "format": "value", "syllabus": ["1.8"], "levels": [3], "skills": ["AI-SL1.8.polynomial-equation", "AI-SL1.8.select-roots"], "calculator": false, "title": "Choose the solution that is possible in context", "source": "ai-sl-2026-may-tz1-p1-q11.c",build({rng}){
const r=rng.int(4,15),s=rng.int(2,9),t=r+rng.int(1,6),p=rng.int(2,5),z=p*r+t;
const table=tb(["Solution","Value of $x$"],[["First",N(-s)],["Second",N(r)]]);
return Q({r,s,t,p},`In a game, a player has $x$ coins and $y$ cards. The values of $x$ and $y$ satisfy $${poly([1,s-r,-r*s])}=0$ and $y=${p}x+${t}$. The table shows the two solutions of the first equation given by a calculator.`,[
 P("Write down the value of $x$ that must be rejected.",2,ans.int(-s),[`Reject ${N(-s)} because the number of coins cannot be negative.`]),
 P("Find the number of cards.",2,ans.int(z),[`Substitute the other value of $x$ into the second equation, giving ${N(z)}.`]),
 P("Find how many more cards than coins the player has.",1,ans.int(z-r),[`The difference is $${z}-${r}=${z-r}$.`])
],{table});
}}]);
E.registerAll({}, [{"type": "t1-w2-complex-quotient-axis-landing", "home": "ai-hl", "unknown": "complex-quotient-axis-landing", "representation": "equation", "format": "value", "syllabus": ["1.13"], "levels": [3], "skills": ["AI-AHL1.13.multiply-divide-powers", "AI-AHL1.13.geometric-interpretation", "AI-AHL1.13.polar-to-cartesian"], "calculator": false, "title": "Find the quotient of two complex numbers in exponential form", "source": "ai-hl-2026-may-tz2-p1-q13.c",build({rng}){
const a=rng.int(2,8),b=rng.int(2,7),m=rng.pick([1,2,4]),side=rng.pick([-1,1]),r=a*b;
const polar=(k,j)=>num(k)+(j?"\\mathrm{e}^{\\left("+piFrac(j,6)+"\\right)\\mathrm{i}}":"");
return Q({a,b,m,side,r},`Let $z=${polar(r,m)}$ and $w=${polar(b,m-3*side)}$.`,[
 P("Find the modulus of $\\dfrac{z}{w}$.",2,ans.int(a),[`Divide the two moduli: $${r}\\div${b}=${a}$.`]),
 P("Find the imaginary part of $\\dfrac{z}{w}$.",2,ans.int(side*a),["Subtract the angles. The quotient has argument $"+piFrac(side,2)+"$ and is purely imaginary.",`The imaginary part is ${N(side*a)}.`]),
 P("Write down the real part of $\\dfrac{z}{w}$.",2,ans.int(0),["The quotient lies on the imaginary axis, so its real part is $0$."])
]);
}}]);
E.registerAll({}, [{"type": "t1-w2-partial-fractions-cancelled-pole", "home": "aa-hl", "unknown": "partial-fractions-cancelled-pole", "representation": "equation", "format": "value", "syllabus": ["1.11"], "levels": [1], "skills": ["AHL1.11.cover-up-or-compare", "AHL1.11.distinct-linear-factors"], "calculator": false, "title": "Partial fractions when a factor cancels", "source": "aa-hl-2026-may-tz2-p1-q11.a",build({rng}){
const a=rng.int(2,12),b=a+rng.int(2,6),p=rng.int(2,10),d=-(p*b);
const factor=x=>"\\left(x-"+x+"\\right)";
return Q({a,b,p,d},`The expression $R(x)=\\dfrac{${lin(p,d)}}{${factor(a)}${factor(b)}}$ can be written as $\\dfrac{A}{x-${a}}+\\dfrac{B}{x-${b}}$ for all values of $x$ for which $R(x)$ is defined.`,[
 P("Find the value of $B$.",1,ans.int(0),[`The numerator contains the factor $x-${b}$, which cancels the same factor in the denominator. Thus $B=0$.`]),
 P("The simplified form of $R(x)$ is defined for one value of $x$ for which $R(x)$ is not defined. Find this value.",1,ans.int(b),[`The factor $x-${b}$ cancels, but $R(x)$ is still not defined at $x=${b}$.`])
]);
}}]);
E.registerAll({}, [{"type": "t1-w2-matrix-eigenline-check", "home": "ai-hl", "unknown": "matrix-eigenline-check", "representation": "table", "format": "mcq", "syllabus": ["1.15"], "levels": [2], "skills": ["AI-AHL1.15.verify-eigenvector", "AI-AHL1.15.eigenvectors"], "calculator": false, "title": "Identify an eigenvector and its eigenvalue", "source": "ai-hl-2026-may-tz1-p2-q05.d",build({rng}){
const a=rng.int(2,9),raw=rng.int(1,6),b=raw===a?raw+1:raw,v=rng.pick([1,-1]),A=a+v*b;
const vectors=rng.shuffle([[1,v],[1,0],[0,1]]),names=["P","Q","R"],good=names[vectors.findIndex(x=>x[0]===1&&x[1]===v)];
const table=tb(["Vector","First component","Second component"],vectors.map(([x,y],i)=>[names[i],N(x),N(y)]));
const choice=(x,why)=>({text:"Vector "+x,value:x,why});
return Q({a,b,vectors},`A transformation is represented by the matrix $\\begin{pmatrix}${a}&${b}\\\\${b}&${a}\\end{pmatrix}$. The table shows three vectors, P, Q and R.`,[
 P("Which vector is an eigenvector of this matrix?",2,ans.choice(rng,choice(good),names.filter(x=>x!==good).map(x=>choice(x,"The image of this vector has two nonzero components, so it is not a multiple of the vector."))),[`Multiply each vector by the matrix. Only the image of vector ${good} is a multiple of the vector itself.`]),
 P("Find the corresponding eigenvalue.",2,ans.int(A),[`Divide the first component of the image by the first component of the vector. The eigenvalue is ${N(A)}.`])
],{table});
}}]);
E.registerAll({}, [{"type": "t1-w2-third-report-check", "home": "aa-hl", "unknown": "third-report-check", "representation": "equation", "format": "value", "syllabus": ["1.16"], "levels": [2], "skills": ["AHL1.16.consistency-condition", "AHL1.16.set-up-system"], "calculator": false, "title": "Check whether three linear equations are consistent", "source": "aa-hl-2026-may-tz2-p2-q07.a",build({rng}){
const A=rng.int(5,19),B=rng.int(5,20),k=rng.int(2,5),off=rng.int(-3,3),v=k*A+B,K=v+off;
return Q({A,B,k,off},`Consider the system of equations $x+y=${A}$, $y+z=${B}$ and $${k}x+${k+1}y+z=c$, where $c$ is a constant.`,[
 P("Find the value of $c$ for which the system is consistent.",3,ans.int(v),[`Multiply the first equation by ${N(k)} and add the second. This gives the left-hand side of the third equation, so $c=${v}$.`]),
 P(`Does the system have a solution when $c=${K}$?`,1,((o)=>ans.pick(o[off?0:1],[o[off?1:0],o[2]]))([{text:"No, the third equation contradicts the first two.",value:"none"},{text:"Yes, and there are infinitely many.",value:"many"},{text:"Yes, and there is exactly one.",value:"one",why:"The left-hand side of the third equation is a combination of the first two, so the solution cannot be unique."}]),[off?"The first two equations fix the value of the left-hand side of the third equation, and this value of $c$ is different.":"Choose any value for $y$, then find $x$ and $z$ from the first two equations. Each such choice also satisfies the third."])
]);
}}]);
E.registerAll({}, [{"type": "t1-w2-verify-broken-inverse", "home": "ai-hl", "unknown": "verify-broken-inverse", "representation": "equation", "format": "value", "syllabus": ["1.14"], "levels": [2], "skills": ["AI-AHL1.14.inverse", "AI-AHL1.14.unknown-entries", "AI-AHL1.14.determinant"], "calculator": false, "title": "Find a missing entry in an inverse matrix", "source": "ai-hl-2022-may-tz2-p1-q15.b",build({rng}){
const a=rng.int(2,8),b=rng.int(1,7),c=rng.int(1,8),d=rng.int(2,7),
  det=a*d-b*c||a*d-b*(c+1),C=det===a*d-b*c?c:c+1;
const mat=(w,x,y,z)=>"\\begin{pmatrix}"+w+"&"+x+"\\\\"+y+"&"+z+"\\end{pmatrix}";
return Q({a,b,C,d},`The matrix $A=${mat(a,b,C,d)}$ has inverse $A^{-1}=${frac(1,abs(det))=== "1" ? "" : frac(1,abs(det))}${mat("q",-(Math.sign(det))*b,-(Math.sign(det))*C,Math.sign(det)*a)}$, where $q$ is an integer.`,[
 P("Find the determinant of $A$.",2,ans.int(det),[`Use the diagonal products: $${a*d}-${b*C}=${det}$.`]),
 P("Find the value of $q$.",2,ans.int(Math.sign(det)*d),[`To find the inverse, the entries $${a}$ and $${d}$ change places. ${det>0?"":"The determinant is negative but the fraction in front of the matrix is positive, so the sign also changes. "}So $q=${Math.sign(det)*d}$.`])
]);
}}]);
E.registerAll({}, [{"type": "t1-w2-parity-condition-repair", "home": "aa-sl", "unknown": "parity-condition-repair", "representation": "equation", "format": "value", "syllabus": ["1.6"], "levels": [3], "skills": ["SL1.6.integer-proof", "SL1.6.conditional-proof"], "calculator": false, "title": "Find when a divisibility statement is true", "source": "aa-sl-2024-nov-tz2-p1-q04",build({rng}){
const k=rng.int(3,21),m=rng.int(2,9),expr=m+"(n+"+k+")";
return Q({k,m},`A student claims that $${expr}$ is divisible by $${2*m}$ for every integer $n$.`,[
 P(`Show that the claim is false by finding the value of $${expr}$ when $n=${k+1}$. Give this value.`,2,ans.int(m*(2*k+1)),[`Substitution gives ${N(m*(2*k+1))}. This is not divisible by ${N(2*m)}.`]),
 P("Determine whether the claim is true when $n$ is odd or when $n$ is even. Justify your answer.",3,
  ans.self(k%2?"The claim is true when $n$ is odd and false when $n$ is even.":"The claim is true when $n$ is even and false when $n$ is odd."),
  [`A multiple of $${2*m}$ is exactly ${N(m)} times an even integer. Thus $${expr}$ is divisible by $${2*m}$ exactly when $n+${k}$ is even.`,
   "The sum of two integers is even exactly when they have the same parity."])
]);
}}]);
E.registerAll({}, [{"type": "t1-w2-exclude-periodic-subsequence", "home": "aa-sl", "unknown": "exclude-periodic-subsequence", "representation": "equation", "format": "value", "syllabus": ["1.8", "1.3"], "levels": [5], "skills": ["SL1.8.convergence", "SL1.8.sum-to-infinity", "SL1.8.applications", "SL1.8.sn-vs-sinf", "SL1.3.nth-term"], "calculator": false, "title": "Use every third term of an infinite geometric sequence", "source": "aa-sl-2026-may-tz3-p2-q09.a",build({rng}){
const c=rng.pick([2,3,4,5]),a=rng.int(3,18),pick=rng.pick([1,2,3]),start=c**(pick-1),cube=c**3;
const kept=a*cube,den=start*(cube-1),total=a*c,dt=c-1,remove=total*den-kept*dt;
return Q({a,c,pick},`An infinite geometric sequence $u_{1}, u_{2}, u_{3}, \\ldots$ has first term ${N(a)} and common ratio ${F(1,c)}. A new sequence is formed from the terms $u_{${pick}}, u_{${pick+3}}, u_{${pick+6}}, \\ldots$`,[
 P("Find the first term of the new sequence.",2,ans.frac(a,start),[`The first term is $u_{${pick}}$, so its value is ${F(a,start)}.`]),
 P("Find the common ratio of the new sequence.",2,ans.frac(1,cube),[`From one term to the next, the original ratio is used three times, giving ${F(1,cube)}.`]),
 P("Find the exact sum of all the terms of the new sequence.",2,ans.frac(kept,den),[`The new ratio is between zero and one. Apply the infinite sum formula to obtain ${F(kept,den)}.`]),
 P("Find the exact sum of all the terms of the original sequence that are not in the new sequence.",2,ans.frac(remove,dt*den),[`Subtract this sum from the sum of the original sequence, ${F(total,dt)}, leaving ${F(remove,dt*den)}.`])
]);
}}]);
E.registerAll({}, [{"type": "t1-w2-recurrence-invariant-induction", "home": "aa-hl", "unknown": "recurrence-invariant-induction", "representation": "equation", "format": "value", "syllabus": ["1.15", "1.3"], "levels": [5], "skills": ["AHL1.15.induction-divisibility", "AHL1.15.induction-structure", "AHL1.15.conjecture", "SL1.3.find-r-u1"], "calculator": false, "title": "Prove by induction a result about a recurrence relation", "source": "aa-hl-2026-may-tz2-p1-q07",build({rng}){
const d=rng.int(3,16),r=rng.int(2,7),v=rng.int(1,d-1),b=v*(r-1),x=d-v;
const u=n=>d*r**(n-1)-v;
return Q({d,r,v},`A sequence is defined by $u_{1}=${x}$ and $u_{n+1}=${r}u_{n}+${b}$ for all positive integers $n$.`,[
 P("Find the second term.",1,ans.int(u(2)),[`Use the recurrence once, giving ${N(u(2))}.`]),
 P("Find the third term.",1,ans.int(u(3)),[`Use the recurrence again, giving ${N(u(3))}.`]),
 P(`Find the smallest non-negative integer $c$ for which $u_{1}+c$ is divisible by $${d}$.`,2,ans.int(v),[`The next multiple of ${N(d)} at or above $u_{1}$ is ${N(d)}. So $c=${v}$.`]),
 P(`Prove by induction that $u_{n}+c$ is divisible by $${d}$ for every positive integer $n$, using your value of $c$.`,4,
 ans.self(`Base case: $u_{1}+${v}=${d}$. If $${d}$ divides $u_{n}+${v}$, then it also divides $u_{n+1}+${v}=${r}(u_{n}+${v})$. The statement follows by induction.`),
 [`The base case is $u_{1}+${v}=${d}$.`,
  `The recurrence relation gives $u_{n+1}+${v}=${r}u_{n}+${b+v}=${r}(u_{n}+${v})$.`,
  `If $u_{n}+${v}$ is a multiple of $${d}$, then so is $${r}(u_{n}+${v})$. So the statement is also true for $n+1$.`])
]);
}}]);
E.registerAll({}, [{"type": "t1-w2-linear-factor-prerequisite", "home": "aa-hl", "unknown": "linear-factor-prerequisite", "representation": "equation", "format": "value", "syllabus": ["1.11"], "levels": [0], "skills": ["AHL1.11.distinct-linear-factors"], "calculator": false, "title": "Find when a factor of a denominator is zero", "source": "aa-hl-2026-may-tz1-p1-q12.a",build({rng}){
const a=rng.int(2,11),x=rng.nonzero(-11,11),b=-a*x;
return Q({a,b},`The denominator of a fraction has a factor $${lin(a,b)}$.`,[
 P("Find the value of $x$ for which this factor is zero.",1,ans.int(x),[`Set the factor equal to zero and solve: $${lin(a,b)}=0$, so $x=${x}$.`])
]);
}}]);
E.registerAll({}, [{"type": "t1-w2-log-ratio-compare", "home": "ai-hl", "unknown": "log-ratio-compare", "representation": "equation", "format": "value", "syllabus": ["1.9"], "levels": [1], "skills": ["AI-AHL1.9.ratio-quotient-law", "AI-AHL1.9.combine"], "calculator": false, "title": "Find the difference between two logarithms", "source": "ai-hl-2025-may-tz1-p1-q10.a",build({rng}){
const b=rng.int(2,7), factor=rng.int(2,8), exponent=rng.pick([-4,-3,-2,-1,1,2,3,4]);
const pair=[factor*b**Math.abs(exponent),factor], [s,k]=exponent>0?pair:pair.reverse();
const quotient=exponent>0?num(b**exponent):frac(1,b**(-exponent));
const power=exponent===1?String(b):`${b}^{${exponent}}`;
return Q({b,k,s},`Let $p=${num(s)}$ and $q=${num(k)}$.`,[
 P(`Find the value of $\\log_{${b}}p-\\log_{${b}}q$.`,2,ans.int(exponent),[
  `The quotient law makes this $\\log_{${b}}\\left(${quotient}\\right)$.`,
  `Write the ratio as a power of $${b}$: $\\log_{${b}}(${power})=${exponent}$.`
 ])
]);
}}]);
})(typeof globalThis==="undefined"?this:globalThis);
