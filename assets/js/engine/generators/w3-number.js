/* Wave 3: original numbers and algebra practice for native IB course routes. */
(function(root) {
 "use strict";
 const {ans,fmt,register}=root.QBEngine, {num,frac}=fmt;
 const m=x=>"$"+x+"$", N=x=>m(num(x)), F=(n,d)=>m(frac(n,d));
 const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
 const item=(text,value)=>({text,value});
 const choice=(rng,yes,...wrong)=>ans.choice(rng,yes,wrong);
 const prettyMatrix=M=>"\\begin{pmatrix}"+M.map(row=>row.map(num).join("&")).join("\\\\")+"\\end{pmatrix}";
 const complex=(a,b)=>fmt.expr([[a,""],[b,"\\mathrm{i}"]]);
 const add=(name,home,code,skill,level,rep,title,build,options={})=>{
  const type="w3-number-"+name,unknown="reasoning";
  register({id:type+"/"+unknown+"/"+rep,type,home,syllabus:[code],skills:Array.isArray(skill)?skill:[skill],levels:[level],representation:rep,unknown,format:"value",calculator:level>=4,title,build,...options});
 };

 add("product-certificate","aa-sl","1.6",["SL1.6.inequality-proof","SL1.6.deduce-inequality"],4,"words","Prove and use an inequality for a product",({rng})=>{
  const s=rng.int(2011,4349)/10, delta=s*rng.int(14,38)/100;
  const p=Math.round((s*s-delta*delta)*25)/100;
  return {params:{s,p},stem:"The positive real numbers "+m("x")+" and "+m("y")+" satisfy "+m("x+y="+num(s))+".",parts:[
   P("Which identity proves that "+m("4xy\\le (x+y)^2")+" for all real values of "+m("x")+" and "+m("y")+"?",2,choice(rng,
    item(m("(x+y)^2-4xy=(x-y)^2"),"square"),
    item(m("(x+y)^2-4xy=x^2+y^2"),"omit"),
    item(m("(x+y)^2-4xy=(x-y)(x+y)"),"diff"),
    item(m("(x+y)^2-4xy=4(x-y)^2"),"scale")),
    "Expand both sides of the identity. A square is nonnegative, so the difference on the left is nonnegative."),
   P("Find the greatest possible value of "+m("xy")+", to three significant figures.",2,ans.sf(s*s/4),
    "From the inequality, "+m("xy\\le\\dfrac{(x+y)^2}{4}")+". The two sides are equal when "+m("x=y")+", so this is the greatest value."),
   P("Given that "+m("xy="+num(p))+", use the identity to find the difference between the larger and the smaller number, to three significant figures.",2,ans.sf(Math.sqrt(s*s-4*p)),
    "Substitute the values of "+m("x+y")+" and "+m("xy")+" into the identity, then take the positive square root.")
  ]};
 });

 add("balanced-block-read","aa-sl","1.2","SL1.2.sum",1,"table","Sum consecutive terms of an arithmetic sequence",({rng})=>{
  const l=rng.int(3,19),w=rng.int(1,5),v=rng.int(-10,25),d=rng.nonzero(-8,8);
  const r=l+2*w,last=v+2*w*d,count=r-l+1;
  const u=n=>"u_{"+n+"}";
  return {params:{l,w,v,d},stem:"Two terms of an arithmetic sequence are given in the table.",
   table:{head:[m("n"),N(l),N(r)],rows:[[m("u_n"),N(v),N(last)]]},parts:[
    P("Find the sum of the terms from "+m(u(l))+" to "+m(u(r))+" inclusive.",2,ans.int(count*(v+last)/2),
     "Count both endpoints: "+m(r+"-"+l+"+1="+count)+" terms. Use the arithmetic series formula with "+m(u(l))+" as the first term of this sum and "+m(u(r))+" as the last: "+m(frac(count,2)+"\\left("+num(v)+(last<0?"-"+num(-last):"+"+num(last))+"\\right)="+num(count*(v+last)/2))+".")
   ]};
 },{notFor:["ai-sl","ai-hl"]});

 add("geometric-recovery-leg","aa-sl","1.3",["SL1.3.model","SL1.3.nth-term"],2,"words","Find the height of a bounce from a decrease in height",({rng})=>{
  const b=rng.int(2,5),a=rng.int(1,b-1),n=rng.int(2,5),u=rng.int(3,13),top=u*b*b;
  const first=n,after=n+2;
  return {params:{a,b,n,fall:u*(b*b-a*a)},stem:"After each bounce, a ball reaches a maximum height that is "+F(a,b)+" of its previous maximum height. The maximum height after bounce "+N(after)+" is "+N(u*(b*b-a*a))+" cm less than the maximum height after bounce "+N(first)+".",parts:[
   P("Find the maximum height after bounce "+N(first)+", in centimetres.",2,ans.int(top),"Two bounces multiply the maximum height by the square of the ratio. The decrease is the earlier maximum height multiplied by one minus this square."),
   P("Find the maximum height after bounce "+N(first+1)+", in centimetres.",2,ans.int(u*a*b),"Multiply the earlier maximum height by the ratio once, not twice.")
  ]};
 });

 add("depreciation-discrete-loss","aa-sl","1.4","SL1.4.depreciation",2,"words","Separate first-year loss from next-year loss",({rng})=>{
  const r=rng.int(2,8),base=rng.int(2,9),at=rng.int(1,7),P0=base*100;
  const ask=P0*(10-r)/10;
  return{params:{r,firstloss:P0,at},stem:"Each year, a display screen loses "+m(10*r+"\\%")+" of its value at the start of that year. In year "+N(at)+" it loses "+N(P0)+" euros.",parts:[
   P("Find its value at the start of year "+N(at)+", in euros.",2,ans.frac(P0*10,r),"The loss is the value at the start of the year multiplied by the depreciation rate."),
   P("Find the value that it loses in the following year, in euros.",2,ans.int(ask),"The following year begins with a smaller value. Its loss is "+F(10-r,10)+" of the previous loss.")
  ]};
 });

 add("change-base-reciprocal","aa-sl","1.7","SL1.7.change-of-base",1,"equation","Recognise the reciprocal when a logarithm swaps its base",({rng})=>{
  const p=rng.int(2,11),d=rng.int(2,10),u=rng.int(2,9),temp=rng.int(1,8);
  const q=p*d+temp;
  return{params:{p,q,u},stem:"It is given that "+m("\\log_{a} b="+frac(p,q))+", where "+m("a")+" and "+m("b")+" are positive and not equal to "+N(1)+".",parts:[
   P("Find the exact value of "+m("\\log_b(a^{"+u+"})")+".",2,ans.frac(u*q,p),"Swapping the base and argument takes the reciprocal. Then use the power law for the new argument.")
  ]};
 });

 add("infinite-tail-fraction-test","aa-sl","1.8","SL1.8.convergence",1,"table","Identify an infinite geometric series that has a finite sum",({rng})=>{
  const d=rng.int(2,16),a=rng.int(1,d-1),b=rng.int(2,14),k=rng.int(2,10);
  const terms=[b,-b,b],labels=["P","Q","R"];
  const ratios=[[-a,d],[-d,a],[k,1]];
  const order=rng.shuffle([0,1,2]);
  const chosen=labels[order.indexOf(0)];
  return{params:{order,ratios},stem:"The table shows the first term and the common ratio of three infinite geometric series.",
   table:{head:["Series","First term","Common ratio"],rows:order.map((v,i)=>[labels[i],N(terms[v]),F(...ratios[v])])},parts:[
    P("Which series has a finite sum?",2,choice(rng,item(chosen,chosen),...labels.filter(s=>s!==chosen).map(s=>item(s,s))),
     "The common ratio must have absolute value less than one. A negative ratio does not by itself prevent convergence.")
   ]};
 });

 add("log-two-measurements-repair","ai-hl","1.9",["AI-AHL1.9.combine","AI-AHL1.9.solve-equation"],3,"table","Correct a total of two logarithmic readings",({rng})=>{
  const a=rng.int(2,6),b=rng.int(2,6),p=rng.int(1,4),q=rng.int(1,4);
  const shift=rng.nonzero(-2,2),observed=a*b*10**Math.max(shift,0),scale=10**Math.max(-shift,0);
  const c=p+q;
  return{params:{a,b,p,q,observed,scale},stem:"The table shows two readings from an instrument and their total, as written in a report. The two readings are correct, but the total is wrong.",
   table:{head:["Quantity","Value"],rows:[["First reading",m(p+"+\\log_{10}("+a+")")],["Second reading",m(q+"+\\log_{10}("+b+")")],["Total in the report",m(c+"+\\log_{10}\\left("+frac(observed,scale)+"\\right)")]]},parts:[
   P("The correct total can be written in the form "+m(c+"+\\log_{10} k")+". Find the value of "+m("k")+".",2,ans.int(a*b),"Add the constants and use the product law for the two logarithms."),
   P("Find the exact value of the correct total minus the total in the report.",3,ans.int(-shift),"The constants cancel. Combine the difference of logarithms into the logarithm of a quotient. The quotient is a power of ten, so its logarithm is the exponent.")
  ]};
 });

 add("weighted-pole-reconstruction","aa-hl","1.11",["AHL1.11.distinct-linear-factors","AHL1.11.cover-up-or-compare"],3,"equation","Find partial fractions from two function values",({rng})=>{
  const p=rng.int(1,7),gap=rng.int(2,6),q=p+gap,A=rng.nonzero(-6,7),k=rng.int(1,3),c=rng.nonzero(-6,7),B=2*k*c;
  const x=q+k,y=q+2*k,U=A+2*c*(x-p),V=A+c*(y-p);
  return{params:{p,q,x,y,U,V},stem:"Let "+m("R(x)=\\dfrac{A}{x-"+p+"}+\\dfrac{B}{x-"+q+"}")+", where "+m("A")+" and "+m("B")+" are constants. Let "+m("T(x)=(x-"+p+")R(x)")+" for all values of "+m("x")+" at which "+m("R(x)")+" is defined. It is given that "+m("T("+x+")="+num(U))+" and "+m("T("+y+")="+num(V))+".",parts:[
   P("Find "+m("B")+".",3,ans.int(B),"Multiplying "+m("R(x)")+" by "+m("x-"+p)+" gives "+m("T(x)=A+B\\dfrac{x-"+p+"}{x-"+q+"}")+". Substitute the two given values of "+m("x")+".",
    "Subtract the two equations to eliminate "+m("A")+" and solve the resulting linear equation."),
   P("Find "+m("A")+".",2,ans.int(A),"Substitute the value of "+m("B")+" into either of the two equations.")
  ]};
 });

 add("argand-perpendicular-bisector","aa-hl","1.12",["AHL1.12.argand-diagram","AHL1.12.modulus-argument-values"],4,"equation","Locate the real point equidistant from two complex numbers",({rng})=>{
  const a=rng.int(1,8),dx=rng.int(2,6),c=a+dx,b=rng.int(2,8),d=b+rng.int(1,4);
  const w=(c*c+d*d-a*a-b*b)/(2*dx), magnitude=Math.hypot(w-a,b),theta=Math.atan2(b,a-w);
  return{params:{a,b,c,d},stem:"Let "+m("u="+complex(a,b))+" and "+m("v="+complex(c,d))+". A real number "+m("w")+" is equally far from "+m("u")+" and "+m("v")+" in the complex plane.",parts:[
   P("Find "+m("w")+". Give your answer to three significant figures.",2,ans.sf(w),"Equate the squared moduli of the two differences. The squared terms in the real unknown cancel."),
   P("Find "+m("|u-w|")+" to three significant figures.",2,ans.sf(magnitude),"Use the real and imaginary differences as perpendicular displacements."),
   P("Find the principal argument of "+m("u-w")+", in radians to three significant figures.",2,ans.sf(theta),"The real part is negative and the imaginary part is positive. Choose the angle in the second quadrant.")
  ]};
 });

 add("subtracted-rounding-error","ai-sl","1.6",["AI-SL1.6.bounds-of-calculation","AI-SL1.6.max-percentage-error"],4,"words","Find the largest relative error after subtracting rounded readings",({rng})=>{
  const b=rng.int(21,80),d=rng.int(4,19),a=b+d;
  const steps=rng.pick([[1,2],[2,1],[1,1]]),[u,v]=steps.map(x=>x/2);
  // Different instruments can have different rounding step sizes; choose consistent displays.
  const B=steps[1]===2?b+b%2:b, A=steps[0]===2?a+a%2:a, estimate=A-B;
  const e=u+v,min=estimate-e,max=estimate+e;
  return{params:{A,B,u,v},stem:"Two sensors display the readings "+N(A)+" and "+N(B)+". The first reading is rounded to the nearest "+(steps[0]===1?"unit":N(steps[0])+" units")+" and the second to the nearest "+(steps[1]===1?"unit":N(steps[1])+" units")+". The displayed difference, "+m(A+"-"+B)+", is used to estimate the true difference.",parts:[
   P("Find the lower bound for the true difference.",2,ans.dec(min),"Subtract the highest possible second reading from the lowest possible first reading."),
   P("Find the upper bound for the true difference.",1,ans.dec(max),"Subtract the lowest possible second reading from the highest possible first reading."),
   P("Find the upper bound for the percentage error when the displayed difference is used as an estimate of the true difference. Give your answer to three significant figures.",3,ans.sf(100*e/min),
    "The absolute error has the same bound at either end. Dividing by the smaller possible true difference makes the relative error larger.")
  ]};
 });

 add("annuity-shifted-stream","ai-sl","1.7",["AI-SL1.7.future-value-deposits","AI-SL1.7.compare-interpret"],3,"table","Compare deposit streams shifted by one period",({rng})=>{
  const d=rng.int(3,13),rate=rng.pick([1,2,4,5,8]),t=rng.int(3,7),first=rng.bool(),X=first?"A":"B",Y=first?"B":"A",when=[["End of month one","End of month "+N(t)],["End of month two","End of month "+N(t+1)]];
  return{params:{d,rate,t,first},stem:"In each of two savings plans, "+N(t)+" monthly deposits of "+N(d)+" euros are made. Plan "+X+" has its first deposit at the end of month one, and Plan "+Y+" starts one month later. Both accounts pay "+m(rate+"\\%")+" interest each month, which is added just before the deposit for that month. The balances of the two plans are compared just after the last deposit in Plan "+Y+".",
   table:{head:["Plan","First deposit","Last deposit"],rows:[["A",...when[first?0:1]],["B",...when[first?1:0]]]},parts:[
    P("Which plan has the greater balance?",1,choice(rng,item("Plan "+X,X),item("Plan "+Y,Y),item("They have the same balance","same")),"Every deposit in "+X+" was made one period earlier, so it earns one extra period of interest."),
    P("The balance of Plan "+X+" is "+m("p\\%")+" greater than the balance of Plan "+Y+". Find the exact value of "+m("p")+".",2,ans.int(rate),"Each term of "+X+"'s balance is the corresponding term of "+Y+"'s balance multiplied by the same one-period growth factor."),
    P("Find the exact value of the balance of Plan "+Y+" divided by the balance of Plan "+X+". Give your answer as a fraction.",2,ans.frac(100,100+rate),"Reverse the direction of the comparison by taking the reciprocal of the multiplier.")
  ]};
 });

 add("eigenline-reconstruct-column","ai-hl","1.15",["AI-AHL1.15.eigenvectors","AI-AHL1.15.diagonalise"],3,"equation","Find a matrix from its action on two eigenvectors",({rng})=>{
  const a=rng.nonzero(-5,6),d=rng.nonzero(-5,6),r=rng.nonzero(-6,6),s=rng.pick([-2,-1,1,2]),h=r+2*s;
  const A=[[r+s,s],[s,r+s]], v=[[a],[a]],w=[[d],[-d]];
  return{params:{r,h,a,d},stem:"The real matrix "+m("M")+" satisfies "+m("M"+prettyMatrix(v)+"="+prettyMatrix([[h*a],[h*a]]))+" and "+m("M"+prettyMatrix(w)+"="+prettyMatrix([[r*d],[-r*d]]))+".",parts:[
   P("Find the larger eigenvalue of "+m("M")+".",2,ans.int(Math.max(r,h)),"Each result is a scalar multiple of the vector that is multiplied by "+m("M")+". Compare the two scalars."),
   P("Find the entry in the first row and second column of "+m("M")+".",3,ans.int(A[0][1]),
    "Scale the two vectors to obtain "+m(prettyMatrix([[1],[1]]))+" and "+m(prettyMatrix([[1],[-1]]))+". Subtract these vectors and divide by two to obtain "+m(prettyMatrix([[0],[1]]))+". Do the same to the results. This gives the second column of "+m("M")+".")
  ]};
 });
})(globalThis);
