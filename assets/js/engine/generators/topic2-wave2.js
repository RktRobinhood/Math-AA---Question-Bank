/* Original Functions templates targeting the post-Wave-1 coverage gaps. */
(function(root) {
  "use strict";
  const {ans,fmt,register}=root.QBEngine;
  const {num,lin,frac}=fmt;
  const m=x=>"$"+x+"$";
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const item=(text,value)=>({text,value});
  const C=(rng,yes,...wrong)=>ans.choice(rng,yes,wrong);
  const iv=(a,b)=>"["+num(a)+",\\,"+num(b)+"]";
  const set=(...entries)=>"\\{"+entries.map(num).join(",")+"\\}";
  const add=(name,home,code,skill,level,rep,title,build,extra={})=>{
    const type="fn-wave2-"+name,unknown="reasoning";
    register({id:type+"/"+unknown+"/"+rep,home,type,unknown,representation:rep,format:"value",levels:[level],calculator:level>=4,syllabus:[code],skills:[skill],title,build,...extra});
  };

  add("range-with-overlap","aa-sl","2.2","SL2.2.range",3,"table","Find the range of a function made of three line segments",({rng})=>{
    const x=rng.int(-8,4),y=rng.int(-5,4),w=rng.int(4,7),d=rng.int(2,w-1),jump=rng.int(2,5),u=x+w+3;
    const far=y+w+d+jump;
    const pieces=[[x,x+w,y,y+w],[u,u+w,y+d,y+d+w],[u+w+3,u+w+5,far,far+2]];
    const q=y+d+rng.int(1,w-d),a=x+q-y,b=u+q-y-d;
    return{params:{pieces,q},stem:"The graph of a function "+m("f")+" consists of three straight line segments. The table gives the values of "+m("x")+" for each segment and the values of "+m("f(x)")+" at its two ends. The function is not defined for any other values of "+m("x")+".",
      table:{head:["Segment","Values of "+m("x"),"Value of "+m("f(x)")+" at left end","Value of "+m("f(x)")+" at right end"],rows:pieces.map(([l,h,L,H],i)=>[m(num(i+1)),m(iv(l,h)),m(num(L)),m(num(H))])},parts:[
        P("Which is the range of "+m("f")+"?",3,C(rng,
          item(m(iv(y,y+w+d)+"\\cup"+iv(far,far+2)),"union"),
          item(m(iv(y,far+2)),"filled"),item(m(iv(y+d,y+w)+"\\cup"+iv(far,far+2)),"overlap"),item(m(iv(y,y+w+d)),"drop")),
          "The intervals of values of "+m("f(x)")+" for the first two segments overlap, so join them. The third interval is separate."),
        P("There are two values of "+m("x")+" for which "+m("f(x)="+num(q))+". Find the smaller of these values.",2,ans.int(a),
          "Each segment has gradient "+m("1")+".", "The two values of "+m("x")+" are "+m(num(a)+"\\text{ and }"+num(b))+".")
      ]};
  });

  add("touch-beats-sign-scan","aa-sl","2.3","SL2.3.read-graph",3,"graph","Find a solution where the graph does not cross the axis",({rng})=>{
    const r=rng.int(-5,-2),s=rng.int(1,4),scale=rng.pick([.2,.25,.5]);
    const co=[-scale*r*s*s,scale*(2*r*s+s*s),-scale*(r+2*s),scale];
    const xs=[r-1,r+1,s-1,s+1],fy=x=>scale*(x-r)*(x-s)**2;
    return{params:{xs,co},stem:"The graph of "+m("y=f(x)")+" is shown. The equation "+m("f(x)=0")+" has exactly two solutions, and both are shown on the graph. A student finds the sign of "+m("f(x)")+" for the four values of "+m("x")+" in the table. The student looks for a solution only between two neighbouring values of "+m("x")+" where the signs are different.",
      graph:{x:[r-1.6,s+1.6],y:[Math.min(-6,fy(r-1.4)),Math.max(5,fy(s+1.4),fy((2*r+s)/3)*1.15)],xStep:1,yStep:5,
        functions:[{fn:{type:"poly",coeffs:co}}],alt:"A graph crossing the x-axis on the left and touching it on the right. The horizontal tick marks are spaced one unit apart."},
      table:{head:[m("x"),...xs.map(x=>m(num(x)))],rows:[["Sign of "+m("f(x)"),...xs.map(x=>m(fy(x)>0?"+":"-"))]]},parts:[
        P("Write down the solution that the student can find with this method.",2,ans.int(r),"The sign changes only between the first two values of "+m("x")+". Read where the graph crosses the "+m("x")+"-axis between them."),
        P("Write down the other solution.",1,ans.int(s),"Read where the graph touches the "+m("x")+"-axis."),
        P("Why does this method not find the other solution?",2,C(rng,item("The graph touches the axis and stays on the same side.","touch"),item("The graph crosses the axis twice between the same two values of $x$.","double"),item("The value of $f(x)$ there is positive.","above")),"Where the graph only touches the axis, "+m("f(x)")+" has the same sign on both sides.")
      ]};
  });

  add("ai-cubic-interval-rate","ai-sl","2.5","AI-SL2.5.cubic-model",3,"words","Compare rates of change in a cubic model",({rng})=>{
    const a=rng.int(2,7),u=rng.int(2,6),d=rng.int(1,4),start=rng.int(20,90);
    const F=x=>start+a*x**3;
    const low=F(u+d)-F(u),high=F(u+2*d)-F(u+d);
    return{params:{a,u,d,start},stem:"The number of particles in a chamber of radius "+m("r")+" cm is modelled by "+m("N(r)="+start+"+"+a+"r^{3}")+". The radius is increased from "+m(num(u))+" cm to "+m(num(u+d))+" cm, and then from "+m(num(u+d))+" cm to "+m(num(u+2*d))+" cm.",parts:[
      P("Find the increase in the number of particles during the first of these two changes.",2,ans.int(low),"Find "+m("N("+u+")")+" and "+m("N("+(u+d)+")")+", and subtract."),
      P("The average rate of change of "+m("N")+" is greater during the second change than during the first. Find how much greater, in particles per centimetre.",3,ans.int((high-low)/d),"In both changes the radius increases by "+m(num(d))+" cm.","Find the difference between the two increases in the number of particles, then divide by "+m(num(d))+".")
    ]};
  });

  add("ai-order-equivalence","ai-hl","2.7","AI-AHL2.7.composite-equation",3,"words","Find when two composite functions are equal",({rng})=>{
    const d=rng.int(2,5),k=rng.int(1,7),q=rng.int(1,8),div=2*q+d;
    const tex="\\dfrac{x^{2}}{"+div+"}+"+k;
    return{params:{d,k,div},stem:"Let "+m("f(x)="+tex)+" and "+m("g(x)="+lin(1,d))+" for "+m("x\\ge 0")+".",parts:[
      P("Which expression gives the result of applying "+m("g")+" first and then "+m("f")+"?",1,C(rng,item(m("f(g(x))"),"fog"),item(m("g(f(x))"),"gof"),item(m("f(x)+g(x)"),"add")),
        "The result of "+m("g")+" is substituted into "+m("f")+"."),
      P("Find the value of "+m("x")+" for which "+m("f")+" and "+m("g")+" give the same result when they are applied in either order.",4,ans.int(q),
        "Set "+m("f(g(x))=g(f(x))")+". The constant "+m(num(k))+" cancels.",
        "Expand "+m("(x+"+d+")^{2}")+" and cancel the squared terms. Divide by "+m(num(d))+", giving "+m("2x+"+d+"="+div)+".")
    ]};
  });

  add("ai-log-ruler-interpolation","ai-hl","2.10","AI-AHL2.10.log-scale",3,"table","Find a value on a logarithmic axis",({rng})=>{
    const a=rng.int(1,4),r=rng.int(2,3),t=rng.int(2,3),n=t+rng.int(1,2),u=rng.int(1,6),d=rng.int(2,4),right=u+d*n,k=u+d*t;
    const end=a*r**n,expected=a*r**t;
    return{params:{a,u,right,k,end},stem:"An axis has a logarithmic scale with base "+m("10")+". Its tick marks are "+m(num(d))+" mm apart. The table shows the distances of three of the tick marks from one end of the axis, and the values written at two of them.",
      table:{head:["Distance (mm)",m(num(u)),m(num(k)),m(num(right))],rows:[["Value",m(num(a)),"?",m(num(end))]]},parts:[
        P("Find the exact missing value.",3,ans.int(expected),
          "This tick mark is "+m(frac(t,n))+" of the way from the first tick mark in the table to the last.",
          "On a logarithmic scale, equal distances mean that the value is multiplied by the same number. In "+m(num(n))+" equal steps the value is multiplied by "+m(num(end/a))+", so in one step it is multiplied by "+m(num(r))+"."),
        P("Suppose instead that the scale is linear, with the same values at the first and last tick marks in the table. Find the exact missing value in this case.",2,ans.frac(n*a+t*(end-a),n),
          "On a linear scale, equal distances mean equal increases in the value. Add "+m(frac(t,n))+" of the difference between the two given values to the smaller one.")
      ]};
  });

  add("ahl-inverse-by-odd-symmetry","aa-hl","2.14","AHL2.14.use-symmetry",4,"equation","Use symmetry to find values of an inverse function",({rng})=>{
    const a=rng.int(2,9),b=rng.int(2,8),v=rng.int(15,49),F=x=>x**5+a*x;
    let lo=0,hi=4;for(let i=0;i<55;i++){const c=(lo+hi)/2;if(F(c)<v)lo=c;else hi=c}const w=(lo+hi)/2;
    return{params:{a,b,v},stem:"Let "+m("f(x)=x^{5}+"+a+"x")+" for all real "+m("x")+". The function "+m("f")+" is increasing, so it has an inverse. Let "+m("g(x)=f(x)+"+b)+".",parts:[
      P("Find "+m("f^{-1}("+v+")")+". Give your answer to three significant figures.",2,ans.sf(w),
        "Solve "+m("x^{5}+"+a+"x="+v)+" with your calculator. The only solution is in the interval "+m(iv(0,4))+"."),
      P("Find "+m("g^{-1}("+num(b-v)+")")+" by using your answer to part (a) and the symmetry of the graph of "+m("f")+". Give your answer to three significant figures.",2,ans.sf(-w),
        "Subtract "+m(num(b))+". This gives the value of "+m("x")+" for which "+m("f(x)="+num(-v))+".",
        "The function "+m("f")+" is odd, so "+m("f(-x)=-f(x)")+". The answer is the negative of the answer to part (a)."),
      P("Is "+m("g")+" an odd function?",1,C(rng,item("No","no"),item("Yes, because its highest power is odd.","power"),item("Yes, because its inverse exists.","inverse")),
        "If an odd function is defined at "+m("x=0")+", its value there is "+m("0")+". But "+m("g(0)="+b)+".")
    ]};
  });

  add("ahl-comparison-at-discrete-inputs","aa-hl","2.15","AHL2.15.graphical-inequality",1,"table","Solve an inequality from a table of values",({rng})=>{
    const a=rng.int(-8,4),d=rng.int(2,5),xs=Array.from({length:5},(_,i)=>a+i*d),f=xs.map(()=>rng.int(-9,9));
    const c=rng.shuffle([-2,-1,0,1,2]),g=f.map((v,i)=>v+c[i]),le=xs.filter((_,i)=>c[i]>=0);
    return{params:{xs,f,g},stem:"The functions "+m("f")+" and "+m("g")+" are defined only for the five values of "+m("x")+" in the table.",table:{head:[m("x"),...xs.map(x=>m(num(x)))],rows:[[m("f(x)"),...f.map(x=>m(num(x)))],[m("g(x)"),...g.map(x=>m(num(x)))]]},parts:[
      P("Which is the solution set of "+m("g(x)\\ge f(x)")+"?",2,C(rng,item(m(set(...le)),"weak"),
        item(m(set(...xs.filter((_,i)=>c[i]>0))),"strict"),item(m(set(...xs.filter((_,i)=>c[i]<=0))),"reversed"),item(m(set(...xs)), "all")),
        "Compare the two values in each column. Include the values of "+m("x")+" for which the two functions are equal.")
    ]};
  });

  add("line-translation-crossing","aa-sl","2.1","SL2.1.intersection-lines",3,"equation","Find where a line meets a translated line",({rng})=>{
    const a=rng.int(2,6),s=rng.int(1,4),b=rng.int(-9,9),x=rng.int(2,7),u=rng.int(2,5),v=rng.nonzero(-6,7);
    const c=b+(a+s)*u-v+s*x;
    return{params:{a,s,b,u,v,c},stem:"Line "+m("L")+" has equation "+m("y="+lin(a,b))+" and line "+m("K")+" has equation "+m("y="+lin(a+s,c))+". Line "+m("K")+" is translated by the vector "+m("\\begin{pmatrix}"+num(u)+"\\\\"+num(v)+"\\end{pmatrix}")+".",parts:[
      P("Find the "+m("y")+"-intercept of the translated line.",2,ans.int(c-(a+s)*u+v),"The point on "+m("K")+" with "+m("x="+num(-u))+" moves onto the "+m("y")+"-axis. Add "+m(num(v))+" to its "+m("y")+"-coordinate."),
      P("Find the "+m("x")+"-coordinate of the point where the translated line meets "+m("L")+".",3,ans.int(-x),"The translated line has the same gradient as "+m("K")+".","Equate the two expressions for "+m("y")+". The gradients differ by "+m(num(s))+", so the lines meet at exactly one point.")
    ]};
  });

  add("reciprocal-mid-output","aa-sl","2.8","SL2.8.rational-equation",4,"equation","Solve a rational equation using the mean of two values",({rng})=>{
    const a=rng.int(5,12),b=rng.int(1,9),h=rng.int(2,8),d=rng.int(2,5),e=d+rng.int(2,6);
    const F=x=>b+a/(x-h),u=h+d,v=h+e,goal=(F(u)+F(v))/2,hit=h+2*d*e/(d+e);
    return{params:{a,b,h,u,v},stem:"Let "+m("f(x)="+b+"+\\dfrac{"+a+"}{"+lin(1,-h)+"}")+" for "+m("x\\ne "+h)+". The mean of "+m("f("+u+")")+" and "+m("f("+v+")")+" is "+m("M")+".",parts:[
      P("Find the value of "+m("M")+". Give your answer to three significant figures.",2,ans.sf(goal),"Find both values of the function and their mean. Keep the unrounded value of "+m("M")+" for the next part."),
      P("Find the value of "+m("x")+" for which "+m("f(x)=M")+". Give your answer to three significant figures.",3,ans.sf(hit),
        "Rearrange "+m("f(x)=M")+" to give "+m("x="+h+"+\\dfrac{"+a+"}{M-"+b+"}")+", and use the unrounded value of "+m("M")+".")
    ]};
  });

  add("reflect-coordinate-prerequisite","aa-sl","2.11","SL2.11.reflect",0,"words","Reflect a point in an axis",({rng})=>{
    const x=rng.nonzero(-9,9),y=rng.nonzero(-9,9),axis=rng.pick(["x","y"]);
    return{params:{x,y,axis},stem:"The point "+m(fmt.point(x,y))+" is reflected in the "+m(axis)+"-axis.",parts:[
      P("Only one of the coordinates changes. Find the new value of this coordinate.",1,ans.int(axis==="x"?-y:-x),
        "The image is at the same distance from the "+m(axis)+"-axis, on the opposite side, so the "+m(axis==="x"?"y":"x")+"-coordinate changes sign.")
    ]};
  });

  add("ai-regime-crossing-gap","ai-hl","2.9","AI-AHL2.9.piecewise-model",3,"words","Solve equations with a piecewise model",({rng})=>{
    const a=rng.int(2,8),d=rng.int(5,9),c=d+rng.int(1,3),near=d-rng.int(1,3),span=c-near,s=c+span;
    const r=rng.pick(Array.from({length:d-1},(_,i)=>i+1).filter(x=>x!==near));
    const target=rng.int(15,35),B=target+span*span,A=target-a*r,end=s+rng.int(1,3);
    return{params:{A,a,B,c,d,end,target},stem:"The temperature in an oven at time "+m("t")+" minutes is "+m("T(t)")+" degrees Celsius. For "+m("0\\le t<"+d)+", the temperature is modelled by "+m("T(t)="+lin(a,A,"t"))+". For "+m(d+"\\le t\\le "+end)+", it is modelled by "+m("T(t)="+B+"-"+ "("+lin(1,-c,"t")+")^{2}")+".",parts:[
      P("Find the value of "+m("t")+" in the interval "+m("0\\le t<"+d)+" for which the temperature is "+m(num(target)+"^{\\circ}\\mathrm{C}")+".",2,ans.int(r),
        "Set the first formula equal to "+m(num(target))+" and check that the solution is less than "+m(num(d))+"."),
      P("Find the value of "+m("t")+" in the interval "+m(d+"\\le t\\le "+end)+" for which the temperature is "+m(num(target)+"^{\\circ}\\mathrm{C}")+".",3,ans.int(s),
        "The quadratic gives two positive times, "+m(num(near))+" and "+m(num(s))+".",
        "The smaller value is less than "+m(num(d))+", where the second formula does not apply, so reject it.")
    ]};
  });

  add("aa-rectangular-constraint-design","aa-sl","2.6","SL2.6.model",5,"words","Find the maximum area of a fenced rectangle with a minimum side length",({rng})=>{
    const s=rng.int(10,19),offset=rng.int(1,4),front=2*s+2*offset,F=4*s,cap=s-offset;
    return{params:{F,front},stem:"A rectangular plot lies against a long wall. The two sides perpendicular to the wall and the side opposite the wall use exactly "+m(num(F))+" metres of fence. The side opposite the wall must be at least "+m(num(front))+" metres long. Let "+m("x")+" metres be the length of each side perpendicular to the wall.",parts:[
      P("Write an expression for the area of the plot, in square metres, in terms of "+m("x")+".",2,ans.expr(fmt.poly([-2,F,0]),["x"]),
        "The remaining fence has length "+m(lin(-2,F))+". Multiply this by "+m("x")+"."),
      P("Find the greatest possible value of "+m("x")+".",2,ans.int(cap),
        "The minimum length gives "+m(lin(-2,F)+"\\ge "+front)+". Solve this inequality."),
      P("Suppose that there is no minimum length for the side opposite the wall. Find the maximum area in this case, in square metres.",2,ans.int(2*s*s),
        "The quadratic opens down, with axis of symmetry at "+m(num(s))+"."),
      P("The side opposite the wall must be at least "+m(num(front))+" metres long, as before. Find the maximum area of the plot, in square metres.",2,ans.int(cap*front),
        "The area increases as "+m("x")+" increases up to "+m(num(cap))+", so use "+m("x="+cap)+"."),
      P("Why is the area in part (c) not possible for this plot?",1,C(rng,
        item("For this area, the side opposite the wall is too short.","frontage"),item("For this area, more fence is needed.","fence"),item("The minimum length changes the position of the vertex of the parabola.","vertex")),
        "The vertex is at "+m("x="+s)+", which is greater than the greatest possible value of "+m("x")+".")
    ]};
  },{"syllabus":["2.6","2.4"],"skills":["SL2.6.model","SL2.4.max-min"],"niceOk":true});
})(globalThis);
