/* Original Wave 5 Number and Algebra, native AI course routes. */
(function(root){
"use strict";
const {ans:A,fmt:F,register}=root.QBEngine,T=String.raw;
const I=A.int,M=x=>"$"+x+"$",N=F.num,R=F.frac,S=x=>F.sf(x,3), SF=x=>A.sf(x,3);
const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working}), Q=(params,stem,...parts)=>({params,stem,parts});
const O=(text,value,why)=>({text,value,why}), C=(r,y,...n)=>A.choice(r,y,n);
const V=(...x)=>T`\left(${x.map(N).join(",\\,")}\right)`;
const AI="ai-sl",H="ai-hl";
function add(id,home,code,ids,level,rep,title,build,extra={}){
 register({type:"w5-number-"+id,home,syllabus:[code],skills:ids.split(" "),unknown:"reasoning",levels:[level],calculator:level===4,representation:rep,format:"value",title,build,...extra});
}
add("signed-bin-model",AI,"1.8","AI-SL1.8.set-up-system",1,"words","Set up a system from a total and a signed difference",({rng:r})=>{
 const y=r.int(9,31),d=r.int(2,14),big=r.bool(),sum=2*y+d;
 const diff=big?"a-b":"b-a",other=big?"b-a":"a-b",text=(q,v)=>M(T`a+b=${sum},\quad ${q}=${v}`);
 return Q({sum,d,big},T`Two boxes, $A$ and $B$, contain a total of $${sum}$ books. Box $${big?"A":"B"}$ contains $${d}$ more books than the other box. Let $a$ and $b$ be the numbers of books in $A$ and $B$ respectively.`,
  P("Which pair of equations represents this information?",2,C(r,O(text(diff,d),"correct"),O(text(other,d),"reverse"),O(M(T`a+b=${d},\quad ${diff}=${sum}`),"swap")),T`The total gives $a+b=${sum}$. Subtract the smaller number from the larger number to obtain $${diff}=${d}$.`));
});
add("cubic-missing-column",AI,"1.8","AI-SL1.8.polynomial-equation",1,"equation","Keep the zero coefficient when entering a cubic",({rng:r})=>{
 const a=r.pick([2,3,4,5]),b=r.nonzero(-13,13),c=r.nonzero(-18,18),omit=r.bool(),pos=omit?1:2;
 const coefficients=omit?[a,0,b,c]:[a,b,0,c],w=[a,b,c,0],flip=coefficients.map((x,i)=>i===pos?0:i===3?-x:x);
 const vector=z=>M(V(...z));
 return Q({coefficients},T`A calculator solves polynomial equations. The coefficients are entered in the order $x^3$, $x^2$, $x$, constant. The equation to be solved is $${F.poly(coefficients)}=0$.`,
  P("Which list of coefficients should be entered?",2,C(r,O(vector(coefficients),"correct"),O(vector(w),"shift"),O(vector(flip),"flip")),T`Enter a coefficient for $${omit?"x^2":"x"}$ even though it is zero. In the required order, the list is $${V(...coefficients)}$.`));
});
add("weighed-swap",AI,"1.8","AI-SL1.8.set-up-system AI-SL1.8.solve-system",3,"words","Recover individual masses from a total and the effect of a swap",({rng:r})=>{
 const a=r.int(3,12),b=a+r.int(2,9),p=r.int(2,6),q=r.int(3,7),k=r.int(2,p),u=r.int(2,6),v=r.int(2,6),W=p*a+q*b,change=k*(b-a);
 return Q({p,q,k,u,v,W,change},T`Identical small blocks each have mass $s$ kilograms, and identical large blocks each have mass $l$ kilograms. A batch of $${p}$ small and $${q}$ large blocks has mass $${W}$ kilograms. When $${k}$ of the small blocks are replaced by $${k}$ large blocks, the mass of the batch increases by $${change}$ kilograms.`,
  P("Find the mass of one large block, in kilograms.",2,I(b),T`The total mass gives $${p}s+${q}l=${W}$. The replacement gives $${k}(l-s)=${change}$, because each replacement adds the difference between the two masses. Solving the system gives $l=${b}$.`),
  P("Find the mass of one small block, in kilograms.",2,I(a),T`Use $l-s=${b-a}$ with the large-block mass, giving $s=${a}$.`),
  P(T`Find the total mass of $${u}$ small blocks and $${v}$ large blocks, in kilograms.`,1,I(u*a+v*b),T`Use the two masses: $${u}\cdot${a}+${v}\cdot${b}=${u*a+v*b}$.`));
});
add("recover-polynomial-record",AI,"1.8","AI-SL1.8.polynomial-equation AI-SL1.8.select-roots",3,"table","Find a coefficient of a cubic from one zero",({rng:r})=>{
 const u=-r.int(2,8),v=r.int(2,7),w=v+r.int(1,6),b=-(u+v+w),c=u*v+u*w+v*w,d=-u*v*w;
 const q=Q({b,d,v},T`Let $f(x)=x^3+bx^2+cx+d$. The table gives the values of $b$ and $d$. It is known that $x=${v}$ is a zero of $f$.`,
  P("Find the value of $c$.",2,I(c),T`Substitute the given zero: $${v}^3+\left(${N(b)}\right)\cdot${v}^2+c\cdot${v}+${N(d)}=0$. Solve for $c$, giving $${N(c)}$.`),
  P("Find the smallest zero of $f$.",2,I(u),T`Enter the coefficients $${V(1,b,c,d)}$ in a polynomial solver, or draw the graph of $f$. The smallest zero is $${N(u)}$.`),
  P("Find the largest zero of $f$.",1,I(w),T`The largest of the three zeros is $${N(w)}$.`));
 q.table={head:[M("b"),M("c"),M("d")],rows:[[M(N(b)),"Unknown",M(N(d))]]};return q;
});
add("upper-tolerance-budget",AI,"1.6","AI-SL1.6.percentage-error AI-SL1.6.reverse-percentage-error",1,"words","Translate a stated percentage tolerance into the greatest acceptable reading",({rng:r})=>{
 const p=r.int(2,12),t=5*r.int(4,24),value=t*(100+p)/100;
 return Q({p,t},T`An object with a mass of exactly $${t}$ grams is used to check a scale. The reading on the scale is acceptable if the percentage error is at most $${p}\%$.`,
  P("Find the greatest acceptable reading, in grams.",2,A.exact(value,N(value)),T`The percentage is of the exact mass. Add $${p}\%$ of $${t}$ to $${t}$, giving $${N(value)}$ grams.`));
});
add("fin-loan-input-sign",AI,"1.7","AI-SL1.7.number-of-payments AI-SL1.7.find-payment",1,"words","Enter a loan in a finance application",({rng:r})=>{
 const years=r.int(2,7),annual=r.pick([4,6,12]),loan=r.int(12,73)*100, periods=years*annual;
 return Q({years,annual,loan},T`A student borrows €$${N(loan)}$ and repays the loan over $${years}$ years, with $${annual}$ equal payments each year. The student uses the finance application on a calculator and enters the loan as a positive present value, because the student receives this money.`,
  P("Find the total number of payments.",1,I(periods),T`Multiply $${annual}$ payments per year by $${years}$ years to obtain $${periods}$.`),
  P("What is the sign of the payment amount in the finance application?",1,C(r,O("Negative, because the student pays this money.","negative"),O("Positive, because the loan is positive.","positive"),O("Zero, because the loan is fully repaid.","zero")),"The student receives the loan and pays the repayments, so they have opposite signs. The value that is zero at the end is the balance, not the payment."));
});
add("fund-balancing-gift",AI,"1.7","AI-SL1.7.future-value-deposits AI-SL1.7.compare-interpret",3,"words","Compare a starting amount with equal yearly deposits",({rng:r})=>{
 const n=2,p=r.pick([2,4,5,6,8]),k=r.int(2,7)*(p===5?4:25),gift=(200+p)*k,dep=r.int(5,26)*25;
 const U=100+p,growth=F.dp(U/100,2),A0=(gift*U*U+100*dep*(200+p))/10000,D=k*U*U/100;
 return Q({n,p,dep,gift},T`Two savings plans pay interest of $${p}\%$ per year, compounded annually. Plan A starts with €$${N(gift)}$, and €$${dep}$ is added at the end of each year. Plan B starts with nothing, and an equal amount is added at the end of each year. The two balances are compared just after the second end-of-year deposit.`,
  P("Find the balance of Plan A at this time, in euros.",3,A.exact(A0,F.dp(A0,2)),T`The starting amount earns interest for two years, the first deposit earns interest for one year, and the second deposit earns no interest. The balance is $${N(gift)}\left(${growth}\right)^2+${dep}\left(${growth}\right)+${dep}$, or €$${F.dp(A0,2)}$.`),
  P("Both plans have the same balance at this time. Find how much greater each deposit in Plan B is than each deposit in Plan A, in euros.",2,A.exact(D,F.dp(D,2)),T`Let each deposit in Plan B be €$d$ greater. The first extra amount is worth $${growth}d$ at the end of year two, and the second is worth $d$. Their total must equal the value of the starting amount in Plan A. Solve $d\left(${growth}+1\right)=${N(gift)}\left(${growth}\right)^2$ to get €$${F.dp(D,2)}$.`));
});
add("matrix-order-dimensions",H,"1.14","AI-AHL1.14.multiply",1,"words","Determine which order of rectangular matrix multiplication is defined",({rng:r})=>{
 const [a,b,c]=r.sample([2,3,4,5,6,7,8],3),reverse=r.bool(),l=reverse?c:a,h=reverse?a:c;
 const valid=reverse?"QP":"PQ",invalid=reverse?"PQ":"QP",display=(x,y)=>M(T`${x}\times${y}`);
 const pp=reverse?[b,a]:[a,b],qq=reverse?[c,b]:[b,c];
 return Q({pp,qq},T`Matrix $P$ has dimensions ${display(...pp)} and matrix $Q$ has dimensions ${display(...qq)}.`,
  P("Which product is defined, and what are its dimensions?",2,C(r,O(M(valid)+" with dimensions "+display(l,h),"valid"),O(M(invalid)+" with dimensions "+display(l,h),"wrong-order"),O(M(valid)+" with dimensions "+display(h,l),"reversed-size")),T`The inner dimensions agree only for $${valid}$. In row-by-column multiplication, the outer dimensions give the size ${display(l,h)}.`));
});
add("matrix-det-sign-control",H,"1.14","AI-AHL1.14.determinant AI-AHL1.14.unknown-entries AI-AHL1.14.inverse",3,"equation","Find an unknown matrix entry from the determinant",({rng:r})=>{
 const a=r.int(2,6),b=r.int(2,6),k=r.int(2,6),h=r.nonzero(-5,7),c=a*k,t=b*k+h,target=a*h;
 const mat=T`\begin{pmatrix}${a}&${b}\\${c}&x\end{pmatrix}`;
 return Q({a,b,c,target},T`Let $A=${mat}$, where $x$ is a real number.`,
  P("Find the value of $x$ for which $A$ has no inverse.",2,I(b*k),T`The determinant is $${a}x-${b*c}$. Set it to zero and solve, giving $x=${b*k}$.`),
  P(T`Find the value of $x$ for which $\det A=${target}$.`,2,I(t),T`Solving $${a}x-${b*c}=${target}$ gives $x=${t}$.`),
  P("For the value of $x$ in part (b), find the exact value of the entry in the second row and second column of $A^{-1}$.",1,A.frac(1,h),T`To find $A^{-1}$, the entries $${a}$ and $x$ change places, so this entry is $${a}$ divided by the determinant $${target}$. This gives $${R(1,h)}$.`));
});
add("power-scale-cancellation",H,"1.10","AI-AHL1.10.evaluate-numerical AI-AHL1.10.simplify-algebraic",2,"words","Find the effect of changing two variables with rational exponents",({rng:r})=>{
 const a=r.int(2,6),b=r.int(2,9),[power,den]=r.pick([[1,2],[1,3],[2,3],[1,4],[3,4]]),td=r.pick([2,3]);
 const f=a**power,v=a**den,t=b**td;
 return Q({power,den,td,v,t},T`In a model, $S=kV^{${R(power,den)}}T^{-${R(1,td)}}$, where $V$ and $T$ are positive and $k$ is a positive constant. The value of $V$ is multiplied by $${N(v)}$ and the value of $T$ is multiplied by $${N(t)}$.`,
  P(T`Find the number by which $V^{${R(power,den)}}$ is multiplied.`,1,I(f),T`Take the root of degree $${den}$ of $${N(v)}$${power===1?".":T`, then raise it to the power $${power}$.`} This gives $${f}$.`),
  P("Find the exact value of the new value of $S$ divided by the original value of $S$.",2,A.frac(f,b),T`Taking the power $-${R(1,td)}$ of $${N(t)}$ gives $${R(1,b)}$. Multiply the two factors. The original values of $V$ and $T$ and the constant $k$ cancel.`));
});
add("eigenmode-tolerance",H,"1.15","AI-AHL1.15.powers-by-diagonalisation AI-AHL1.15.eigenvectors",4,"equation","Use eigenvectors to find when a difference becomes small",({rng:r})=>{
 const p=r.int(3,12),q=r.int(7,18),w=r.int(3,11)/100,rate=r.int(47,73)/100,step=r.int(2,4);
 const count=Math.ceil(Math.log(w/(2*q))/Math.log(rate)),diff=2*q*(-rate)**step;
 return Q({p,q,w,rate,step},T`A signal is represented by a vector with two components. Its initial value is $${V(p+q,p-q)}$. In each step, the vector is multiplied by a matrix $A$. The vectors $${V(1,1)}$ and $${V(1,-1)}$ are eigenvectors of $A$, with eigenvalues $1$ and $-${rate}$ respectively.`,
  P(T`After $${step}$ steps, find the first component minus the second component. Give your answer to three significant figures.`,3,SF(diff),T`The initial vector is $${p}${V(1,1)}+${q}${V(1,-1)}$. The first term contributes equally to both components, so it cancels in the difference. The difference is $2\cdot${q}(-${rate})^{${step}}\approx${S(diff)}$.`),
  P(T`Find the least number of steps for which the absolute value of this difference is at most $${w}$.`,3,I(count),T`The absolute value after $n$ steps is $2\cdot${q}\left(${rate}\right)^n$. Solve the inequality with logarithms or by trying values of $n$. The least integer is $${count}$.`));
});
})(typeof window==="undefined"?globalThis:window);
