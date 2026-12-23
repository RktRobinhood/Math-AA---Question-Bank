/* Wave 4: original native Functions practice. */
(function(root){"use strict";
const {ans,fmt,register}=root.QBEngine,{num,lin,frac}=fmt;
const m=s=>"$"+s+"$",N=x=>m(num(x)), F=(a,b)=>m(frac(a,b));
const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const item=(text,value)=>({text,value}), C=(rng,yes,...wrong)=>ans.choice(rng,yes,wrong);
const iv=(a,b)=>"["+num(a)+",\\,"+num(b)+"]";
const point=(x,y)=>m(fmt.point(x,y));
const grp=x=>"("+num(x)+")", approx=x=>m(fmt.sf(x,3)), demo=x=>Number(x.toFixed(4));
const add=(suffix,code,skill,level,rep,title,build,options={})=>{
  const type="w4-fn-"+suffix,unknown="reasoning";
  register({id:type+"/"+unknown+"/"+rep,type,home:"aa-sl",unknown,representation:rep,format:"value",levels:[level],calculator:level>=4,syllabus:[code],skills:[skill],title,build,...options});
};
const bis=(f,a,b)=>{
 const side=Math.sign(f(a));for(let i=0;i<55;i++){const t=(a+b)/2;if(Math.sign(f(t))===side)a=t;else b=t;}return(a+b)/2;
};

add("perpendicular-drop","2.1","SL2.1.parallel-perpendicular",4,"words","Find the closest point on a straight route",({rng})=>{
 const a=rng.int(2,8),b=rng.int(1,7),h=rng.int(-4,2),k=rng.int(1,7),u=h+rng.int(1,4),v=k+rng.int(16,24);
 const x=h+(a*(u-h)+b*(v-k))*a/(a*a+b*b),y=k+(x-h)*b/a,dist=Math.hypot(x-u,y-v);
 return {params:{a,b,h,k,u,v},stem:"A straight route passes through "+point(h,k)+" and "+point(h+a,k+b)+". A visitor stands at "+point(u,v)+". The route extends without end in both directions. Distances are in kilometres.",
 parts:[
  P("Find the gradient of the perpendicular from the visitor to the route.",2,ans.frac(-a,b),"The route has gradient "+F(b,a)+", so its perpendicular has gradient "+F(-a,b)+"."),
  P("Find the x-coordinate of the closest point on the route. Give your answer to three significant figures.",2,ans.sf(x),"Equate the route and its perpendicular: "+m(num(k)+"+"+frac(b,a)+"("+lin(1,-h)+")="+num(v)+"-"+frac(a,b)+"("+lin(1,-u)+")")+".","The common x-coordinate is "+approx(x)+"."),
  P("Find the shortest distance from the visitor to the route, in kilometres, to three significant figures.",2,ans.sf(dist),"The common y-coordinate is approximately "+approx(y)+". Use the unrounded intersection.","The distance is approximately "+m("\\sqrt{"+grp(demo(x-u))+"^2+"+grp(demo(y-v))+"^2}")+", which gives "+approx(dist)+" kilometres.")
 ]};
});

add("cable-safe-segment","2.1","SL2.1.line-model",4,"words","Find the portion of a straight cable that satisfies two limits",({rng})=>{
 const p=rng.int(2,7),q=p+rng.int(2,5),k=rng.int(2,7),l=rng.int(1,3),t=l+rng.int(3,6);
 const Y=Number((k+p*t/q+.13).toFixed(3)), r=(Y-k)*q/p;
 return{params:{p,q,k,l,Y},stem:"A straight cable starts at a wall. At a horizontal distance of "+m("x")+" metres from the wall, its height above the floor is "+m("y="+num(k)+"+"+frac(p,q)+"x")+" metres, where "+m("x\\ge0")+". Lights can be attached only to the part of the cable that is at least "+N(l)+(l===1?" metre":" metres")+" horizontally from the wall and at most "+N(Y)+" metres above the floor.",parts:[
  P("Find the height of the lowest point of this part of the cable, in metres, to three significant figures.",2,ans.sf(k+p*l/q),"At "+m("x="+l)+", the height is "+m(num(k)+"+"+frac(p,q)+grp(l))+", or "+approx(k+p*l/q)+" metres."),
  P("Find the greatest horizontal distance from the wall at which a light can be attached, in metres, to three significant figures.",2,ans.sf(r),"Solve "+m(num(k)+"+"+frac(p,q)+"x="+num(Y))+" for "+m("x")+". Larger values exceed the height limit."),
  P("Find the length of the part of the cable to which lights can be attached, in metres, to three significant figures.",2,ans.sf(Math.hypot(r-l,Y-(k+p*l/q))),"Use "+m("\\sqrt{("+num(demo(r))+"-"+num(l)+")^2+("+num(Y)+"-"+num(demo(k+p*l/q))+")^2}")+". With unrounded coordinates of the endpoints, the length is "+approx(Math.hypot(r-l,Y-(k+p*l/q)))+" metres.")
 ]};
});

add("calibration-reject-time","2.2","SL2.2.function-model",4,"words","Use a model only within the times for which it is valid",({rng})=>{
 const a=rng.int(2,7),c=rng.int(3,8),H=rng.int(6,10),x0=rng.int(2,4)+.37;
 const F=x=>a*Math.sqrt(x)+c*x*x,good=Number(F(x0).toFixed(2)),bad=Number((F(H)*1.27).toFixed(2));
 return{params:{a,c,H,good,bad},stem:"The reading on an instrument at time "+m("t")+" seconds is modelled by "+m("f(t)="+a+"\\sqrt{t}+"+c+"t^2")+". The model is valid only for "+m("0\\le t\\le "+H)+".",parts:[
  P("Find the greatest reading given by the model, to three significant figures.",2,ans.sf(F(H)),"Both terms increase as "+m("t")+" increases, so the greatest reading is at "+m("t="+H)+". Evaluate "+m(a+"\\sqrt{"+H+"}+"+c+grp(H)+"^2")+" to get "+approx(F(H))+"."),
  P("Find the time at which the reading is "+N(good)+", in seconds, to three significant figures.",3,ans.sf(bis(x=>F(x)-good,0,H)),"Use a numerical solver on "+m(iv(0,H))+" with "+m(a+"\\sqrt{t}+"+c+"t^2="+num(good))+"."),
  P("Can the model be used to find the time for a reading of "+N(bad)+"?",1,C(rng,item("No. The reading is greater than any the model gives in its valid time interval.","no"),item("Yes. The model can be used for any positive reading.","any"),item("Yes. The formula can be rearranged to find the time.","swap")),"The reading "+N(bad)+" is greater than "+approx(F(H))+", the greatest reading for which the model is valid.")
 ]};
});

add("inverse-duplicate-witness","2.2","SL2.2.is-function",4,"equation","Find two values that show a function is not one-to-one",({rng})=>{
 const h=rng.int(3,7),L=rng.int(3,5),a=rng.int(2,9)/10,k=rng.int(2,12),v=k+rng.int(13,27)/10;
 const f=x=>k+(x-h)**2+a*(x-h)**4, x=bis(t=>f(t)-v,h-L,h);
 const formula=k+"+("+lin(1,-h)+")^2+"+num(a)+"("+lin(1,-h)+")^4";
 return{params:{h,L,a,k,v},stem:"The function "+m("f(x)="+formula)+" is defined on "+m(iv(h-L,h+L))+".",parts:[
  P("Use technology to find the value of "+m("x")+" less than "+N(h)+" for which "+m("f(x)="+num(v))+", to three significant figures.",2,ans.sf(x),"Solve "+m(formula+"="+num(v))+" on "+m(iv(h-L,h))+". That branch is decreasing and has one solution, approximately "+approx(x)+"."),
  P("Hence, using symmetry, find the other value of "+m("x")+" for which "+m("f(x)="+num(v))+", to three significant figures.",2,ans.sf(2*h-x),"Reflect about "+N(h)+". Evaluate "+N(2*h)+" minus the unrounded first result (approximately "+approx(x)+"), giving "+approx(2*h-x)+"."),
  P("Which domain makes "+m("f")+" one-to-one and includes the larger of these two values?",2,C(rng,item(m(iv(h,h+L)),"right"),item(m(iv(h-L,h)),"left"),item(m(iv(h-L,h+L)),"all")),"On the full domain, two values of "+m("x")+" give the same output. The function is increasing for "+m("x\\ge "+h)+", so this domain makes it one-to-one, and it includes the larger value.")
 ]};
});

add("arch-width-transfer","2.6","SL2.6.axis-symmetry",4,"words","Transfer a measured width to a different height on a parabola",({rng})=>{
 const H=rng.int(65,125)/10,Y=rng.int(15,30)/10,d=rng.int(29,54)/10,Z=H-rng.int(11,24)/10;
 const A=(H-Y)/(d*d), width=2*Math.sqrt((H-Z)/A);
 return{params:{H,Y,d,Z},stem:"An arch has a parabolic cross-section. Its highest point is "+N(H)+" metres above the floor, at "+m("x=0")+". At a height of "+N(Y)+" metres the arch is "+N(2*d)+" metres wide. The arch is modelled by "+m("y="+num(H)+"-Ax^2")+", where "+m("x")+" and "+m("y")+" are in metres and "+m("A>0")+".",parts:[
  P("Find the value of "+m("A")+", to three significant figures.",2,ans.sf(A),"The half-width is "+N(d)+". Solve "+m(num(Y)+"="+num(H)+"-A"+grp(d)+"^2")+", giving "+approx(A)+"."),
  P("Find the width of the arch at a height of "+N(Z)+" metres, in metres, to three significant figures.",3,ans.sf(width),"Solve "+m(num(Z)+"="+num(H)+"-Ax^2")+" for positive "+m("x")+", using the unrounded coefficient.","By symmetry the width is "+m("2\\sqrt{\\dfrac{"+num(H)+"-"+num(Z)+"}{A}}")+", or "+approx(width)+" metres."),
  P("What happens to the width as the height increases towards the highest point?",1,C(rng,item("It decreases.","decreases"),item("It increases.","increases"),item("It stays the same.","constant")),"At greater heights the two points on the arch are closer to the axis of symmetry.")
 ]};
});

add("mirror-quadratic-repair","2.6","SL2.6.vertex",4,"table","Find a quadratic from two equal values and its axis",({rng})=>{
 const h=rng.int(23,61)/10,L=rng.int(12,27)/10,a0=rng.int(31,84)/100,k0=rng.int(26,64)/10,t=h+rng.int(32,51)/10;
 const Y=Number((k0+a0*L*L).toFixed(3)),W=Number((k0+a0*(t-h)**2+.057).toFixed(3)),other=h+L;
 const a=(W-Y)/((t-h)**2-L**2), k=Y-a*L**2;
 return{params:{h,L,t,Y,W},stem:"The graph of a quadratic function "+m("f")+" has axis of symmetry "+m("x="+num(h))+". The table gives three exact values of "+m("f(x)")+", where "+m("u\\ne "+num(h-L))+".",table:{head:[m("x"),N(h-L),m("u"),N(t)],rows:[[m("f(x)"),N(Y),N(Y),N(W)]]},parts:[
  P("Find "+m("u")+" to three significant figures.",2,ans.sf(other),"The first "+m("x")+"-value is "+N(L)+" to the left of the axis of symmetry. Add that distance to "+N(h)+" to obtain "+N(other)+"."),
  P("Find the coefficient of "+m("x^2")+" in "+m("f(x)")+", to three significant figures.",3,ans.sf(a),"Write "+m("f(x)=A("+lin(1,-h)+")^2+K")+". Subtract the two equations from the table: "+m(num(W)+"-"+num(Y)+"=A("+grp(t-h)+"^2-"+grp(L)+"^2)")+"."),
  P("Find the "+m("y")+"-coordinate of the vertex, to three significant figures.",2,ans.sf(k),"Use "+m("K="+num(Y)+"-A"+grp(L)+"^2")+" with the unrounded coefficient. The "+m("y")+"-coordinate of the vertex is "+approx(k)+".")
 ]};
});

add("affine-restore-feature","2.11","SL2.11.image-point",4,"equation","Find a maximum of the original graph by undoing transformations",({rng})=>{
 const a=rng.int(21,45)/10,b=rng.int(13,28)/10,h=rng.int(2,6),k=rng.int(4,11),x=rng.int(12,39)/10,y=rng.int(19,47)/10;
 const g=lin(-b,h);
 return{params:{a,b,h,k,x,y},stem:"The graph of "+m("g(x)="+num(a)+"f("+g+")+"+k)+" has a maximum at "+point(x,y)+". This point is the image of a maximum on the graph of "+m("f")+".",parts:[
  P("Find the "+m("x")+"-coordinate of the maximum on the graph of "+m("f")+", to three significant figures.",2,ans.sf(h-b*x),"Substitute "+m("x="+num(x))+" into "+m(g)+". The "+m("x")+"-coordinate on the graph of "+m("f")+" is "+m(num(h)+"-"+num(b)+grp(x))+", giving "+approx(h-b*x)+"."),
  P("Find the "+m("y")+"-coordinate of the maximum on the graph of "+m("f")+", to three significant figures.",2,ans.sf((y-k)/a),"At this maximum, "+m(num(a)+"f(u)+"+k+"="+num(y))+", where "+m("u")+" is the value from part (a). Therefore "+m("f(u)")+" is "+m("\\dfrac{"+num(y)+"-"+num(k)+"}{"+num(a)+"}")+"."),
  P("Which feature of "+m("g(x)")+" causes the graph to be reflected left to right?",1,C(rng,item("The negative coefficient of "+m("x")+" inside "+m("f")+".","negative"),item("The positive number multiplying "+m("f")+".","vertical"),item("The constant added after "+m("f")+".","offset")),"The value of "+m(g)+" decreases as "+m("x")+" increases, so left and right are swapped.")
 ]};
});

add("decay-gap-matching","2.9","SL2.9.exp-model",4,"words","Compare two exponential decays with different limiting values",({rng})=>{
 const A=rng.int(32,63),B=rng.int(12,22),p=rng.int(65,79)/100,q=rng.int(87,96)/100,c=rng.int(4,11),d=rng.int(13,23);
 const t=Math.log(B/A)/Math.log(p/q);
 return{params:{A,B,p,q,c,d},stem:"The temperatures of two objects, in degrees Celsius, after "+m("t")+" minutes are modelled by "+m("U(t)="+c+"+"+A+"("+num(p)+")^t")+" and "+m("V(t)="+d+"+"+B+"("+num(q)+")^t")+", for "+m("t\\ge0")+". The objects are in different rooms, so each temperature approaches a different limiting value.",parts:[
  P("Find the difference between the initial value of "+m("U")+" and the limiting value of "+m("U")+", in degrees Celsius.",1,ans.int(A),"Initially "+m("U(0)="+(c+A))+". Subtract the limiting value "+N(c)+"."),
  P("At one time, "+m("U")+" and "+m("V")+" are the same amount above their own limiting values. Find this time, in minutes, to three significant figures.",3,ans.sf(t),"Subtract the limiting value from each function, giving "+m(A+grp(p)+"^t="+B+grp(q)+"^t")+". Divide to obtain "+m("\\left(\\dfrac{"+num(p)+"}{"+num(q)+"}\\right)^t="+frac(B,A))+", then take logarithms."),
  P("Find how far each temperature is above its limiting value at this time, in degrees Celsius, to three significant figures.",2,ans.sf(A*p**t),"Use "+m(A+grp(p)+"^t")+" at the unrounded time to get "+approx(A*p**t)+".")
 ]};
});

add("reciprocal-asymptote-absent-output","2.8","SL2.8.asymptotes",1,"equation","Write down the horizontal asymptote",({rng})=>{
 const h=rng.int(2,14),k=rng.nonzero(-14,14),a=rng.nonzero(-9,9);
 const f=num(k)+(a>0?"+":"-")+"\\dfrac{"+Math.abs(a)+"}{"+lin(1,-h)+"}";
 return{params:{h,k,a},stem:"Let "+m("f(x)="+f)+". The horizontal asymptote of the graph of "+m("f")+" has equation "+m("y=c")+".",parts:[
  P("Write down the value of "+m("c")+".",2,ans.int(k),"As "+m("x")+" gets larger, the fraction gets closer to zero. The horizontal asymptote is "+m("y="+num(k))+".")
 ]};
});

add("refine-bracket","2.10","SL2.10.solve-gdc",2,"table","Locate an intersection between two values",({rng})=>{
 const l=rng.int(1,9),d=rng.int(1,6),L=l*2,R=L+4*d,mid=(L+R)/2,seek=mid+rng.pick([-1,1])*d/3,F=x=>Math.round(3*(x-seek));
 const xs=[L,mid,R],g=xs.map(x=>2*x+1),f=g.map((val,i)=>val+F(xs[i]));
 return{params:{L,R,seek,mid},stem:"The graphs of "+m("f")+" and "+m("g")+" are continuous and intersect exactly once between "+m("x="+L)+" and "+m("x="+R)+". The "+m("x")+"-coordinate of the intersection lies between two consecutive values of "+m("x")+" in the table.",table:{head:[m("x"),...xs.map(N)],rows:[[m("f(x)"),...f.map(N)],[m("g(x)"),...g.map(N)]]},parts:[
  P("Write down the smaller of these two values of "+m("x")+".",2,ans.int(seek<mid?L:mid),"Compare the two rows in each column. At one value, "+m("f(x)<g(x)")+"; at the next, "+m("f(x)>g(x)")+"."),
  P("Write down the larger of these two values of "+m("x")+".",1,ans.int(seek<mid?mid:R),"The graphs intersect between those consecutive values of "+m("x")+".")
 ]};
});

add("unit-chain-ready","2.5","SL2.5.composite-expression",0,"words","Choose the quantity needed for the next calculation",({rng})=>{
 const rate=rng.int(3,13),cases=[
  ["minutes","pages","euros","A printer prints "+N(rate)+" pages per minute. Printing costs "+N(10)+" cents per page."],
  ["minutes","litres","euros","A tap delivers "+N(rate)+" litres of water per minute. Each litre costs "+N(2)+" cents."],
  ["hours","boxes","euros","A machine packs "+N(rate)+" boxes per hour. It costs "+N(2)+" euros to send each box."]
 ];
 const [a,b,c,stem]=rng.pick(cases);
 return{params:{a,b,c,rate},stem,parts:[
  P("Which quantity do you need to find before you can work out the total cost?",1,C(rng,item(b,"middle"),item(a,"first"),item(c,"final")),"First find how many "+b+" there are. Multiply that number by the cost for one to find the total.")
 ]};
},{supports:["SL2.5.composite-value","SL2.5.composite-expression"]});

add("reciprocal-linear-tradeoff","2.8","SL2.8.rational-model",5,"words","Find the minimum of a cost with a reciprocal term and a linear term",({rng})=>{
 const a=rng.int(81,179),b=rng.int(13,25)/10,s=Math.sqrt(a/b),B=Number((2.45*Math.sqrt(a*b)).toFixed(1)),disc=Math.sqrt(B*B-4*a*b);
 const f=x=>a/x+b*x,l=(B-disc)/(2*b),r=(B+disc)/(2*b),base=s*1.8;
 return{params:{a,b,B,base},stem:"The daily cost of running a machine at speed "+m("x")+", in euros, is "+m("C(x)=\\dfrac{"+a+"}{x}+"+num(b)+"x")+", where "+m("x>0")+". The cost must be at most "+N(B)+" euros per day. The machine now runs at speed "+m("x="+num(Number(base.toFixed(6))))+".",parts:[
  P("Use technology to find the value of "+m("x")+" for which the cost is a minimum, to three significant figures.",2,ans.sf(s),"Graph "+m("C(x)")+" for "+m("x>0")+" and find its minimum. Include both terms of the cost."),
  P("Find the minimum daily cost, in euros, to three significant figures.",2,ans.sf(f(s)),"Read the value of "+m("C")+" at the minimum, using the unrounded value of "+m("x")+"."),
  P("The cost is within the limit when "+m("p\\le x\\le q")+". Find the value of "+m("p")+", to three significant figures.",2,ans.sf(l),"Find the intersection of the graph of "+m("C")+" with the line "+m("y="+num(B))+" to the left of the minimum."),
  P("Find the value of "+m("q")+", to three significant figures.",2,ans.sf(r),"The cost increases again to the right of the minimum. Find the second intersection with the line "+m("y="+num(B))+"."),
  P("Find how much less the minimum daily cost is than the cost at the present speed, in euros, to three significant figures.",2,ans.sf(f(Number(base.toFixed(6)))-f(s)),"Find the cost at the present speed and subtract the minimum cost.")
 ]};
},{syllabus:["2.8","2.4"],skills:["SL2.8.rational-model","SL2.4.max-min","SL2.4.intersection"]});
})(globalThis);
