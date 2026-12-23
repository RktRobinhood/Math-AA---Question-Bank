/* Original Functions practice extensions for the four IB Mathematics courses. */
(function (root) {
  "use strict";
  const E=root.QBEngine,{ans,fmt}=E;
  const {num,poly,lin,frac,point,factor,br,paren,sf}=fmt;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const sq=(h)=>"("+lin(1,-h)+")^{2}";
  const cube=(h)=>"("+lin(1,-h)+")^{3}";
  const fx=(a,h,k,p=2)=>fmt.expr([[a,p===2?sq(h):cube(h)],[k,""]]);
  const m=(s)=>"$"+s+"$";
  const Q=(u,v,w)=>"\\dfrac{"+u+"}{"+v+"}"+(w? w : "");
  const iv=(a,b,cl=true,cr=true)=>(cl?"[":"(")+a+",\\, "+b+(cr?"]":")");
  const S=(x)=>ans.self(m(x));
  const add=(id,home,code,skill,level,rep,title,build,options={})=>E.registerAll({home,calculator:level>=4},[{
    id:"fn-scale-"+id+"/reasoning/"+rep,type:"fn-scale-"+id,unknown:"reasoning",representation:rep,format:"value",levels:[level],
    syllabus:[code],skills:[skill],title,build,...options
  }]);
  const polyprod=(roots,a=1)=>{let p=[a];for(const r of roots){let n=[0,...p];p.forEach((v,i)=>n[i]-=r*v);p=n;}return p.reverse();};
  const term=(a,s)=>fmt.expr([[a,s]]);
  const candidate=(rng,right,wrong)=>ans.choice(rng,right,wrong);
  const opt=(text,value,why)=>({text,value,why});

  // Common functions, notation, and evidence from tables.
  add("finite-range","aa-sl","2.2","SL2.2.range",1,"table","Add the distinct outputs of a finite function",({rng})=>{
    const a=rng.int(-8,1),b=a+rng.int(2,6),c=b+rng.int(2,7),r=rng.int(-4,4);
    const x=[r-3,r,r+1,r+4,r+6],y=rng.shuffle([a,a,b,c,c]);
    return {params:{x,y},stem:"The table gives all the inputs and outputs of a function.",table:{head:["Input",...x.map(v=>m(num(v)))],rows:[["Output",...y.map(v=>m(num(v)))]]},parts:[
      P("Find the sum of the distinct numbers in the range.",2,ans.int(a+b+c),"The range is the set of output values, with each value written once.", "List "+m("\\{"+[a,b,c].join(", ")+"\\}")+"; their sum is "+m(num(a+b+c))+".")
    ]};
  });
  add("inverse-input-audit","aa-sl","2.2","SL2.2.inverse-undo",2,"table","Check where a finite inverse is defined",({rng})=>{
    const x=[0,1,2,3];
    const start=rng.int(-8,4),lo=rng.int(9,19),gap=rng.int(2,5),xs=x.map(i=>i+start),ys=rng.shuffle([lo,lo+gap,lo+2*gap,lo+3*gap]),k=rng.int(0,3);
    const target=ys[k],off=lo+1;
    return {params:{xs,ys,target,off},stem:"The table gives all the inputs and outputs of the function "+m("f")+".",table:{head:["Input",...xs.map(v=>m(num(v)))],rows:[["Output",...ys.map(v=>m(num(v)))]]},parts:[
      P("Find "+m("f^{-1}("+target+")")+".",2,ans.int(xs[k]),"An inverse undoes the original function, so look for the input with output "+m(num(target))+".","The matching input is "+m(num(xs[k]))+"."),
      P("Is "+m("f^{-1}("+off+")")+" defined?",1,candidate(rng,opt("No",0),[opt("Yes, because the domain of the inverse is all real numbers.",1,"The input of the inverse must be among the original outputs."),opt("Yes, because it lies between two listed outputs.",2,"The table gives all the outputs, and there are no other outputs between them.")]),"The domain of the inverse is the range of "+m("f")+".","The number "+m(num(off))+" is not one of the outputs.")
    ]};
  });
  add("line-axis-area","aa-sl","2.1","SL2.1.intercepts",2,"equation","Find a triangle area from both intercepts",({rng})=>{
    const a=rng.int(2,9),b=rng.int(3,10);
    return {params:{a,b},stem:"The line "+m(b+"x + "+a+"y = "+a*b)+" and the coordinate axes enclose a triangle.",parts:[
      P("Find the "+m("x")+"-intercept.",1,ans.int(a),"Set "+m("y=0")+". The intercept is "+m(num(a))+"."),
      P("Find the area of the triangle.",3,ans.frac(a*b,2),"Set "+m("x=0")+" to find the height "+m(num(b))+".","Area "+m("=\\dfrac{1}{2}\\times "+a+"\\times "+b+" = "+frac(a*b,2))+".")
    ]};
  });
  add("graph-other-branch","aa-sl","2.4","SL2.4.symmetry",2,"graph","Use symmetry to locate a matching marked height",({rng})=>{
    const h=rng.int(-3,3),k=rng.int(-5,1),d=rng.int(2,5),c=h-d,Y=k+d*d;
    return {params:{h,k,c,Y},stem:"The graph of a quadratic has vertex "+m("\\mathrm{V}")+" and passes through the point "+m("\\mathrm{A}")+". Point "+m("\\mathrm{B}")+" is also on the graph. It has the same "+m("y")+"-coordinate as "+m("\\mathrm{A}")+" and is on the other side of the axis of symmetry.",graph:{x:[h-d-2,h+d+2],y:[k-2,Y+5],xStep:1,yStep:5,functions:[{fn:{type:"poly",coeffs:[h*h+k,-2*h,1]}}],points:[{x:h,y:k,label:"V"},{x:c,y:Y,label:"A"}],alt:"A parabola with one marked branch point and its vertex."},parts:[
      P("The equation of the axis of symmetry is "+m("x=h")+". Write down the value of "+m("h")+".",1,ans.int(h),"The axis is the vertical line through the vertex."),
      P("Find the "+m("x")+"-coordinate of "+m("\\mathrm{B}")+".",2,ans.int(h+d),"The two points are the same horizontal distance from the axis.","Their average "+m("x")+"-coordinate is "+m(num(h))+", so the missing coordinate is "+m(num(h+d))+".")
    ]};
  });

  // AA HL: recover algebraic structure, classify intervals and handle domain traps.
  add("ahl-two-remainders","aa-hl","2.12","AHL2.12.remainder-theorem",3,"equation","Recover a cubic from two independent remainders",({rng})=>{
    const a=rng.nonzero(-6,6),b=rng.nonzero(-9,9),u=rng.int(1,4),v=-rng.int(1,4);
    const R=x=>x**3+a*x+b, F=poly([1,0,0,0])+" + ax + b";
    return {params:{u,v,ru:R(u),rv:R(v)},stem:"Let "+m("p(x)="+F)+". When "+m("p(x)")+" is divided by "+m(lin(1,-u))+" the remainder is "+m(num(R(u)))+". When it is divided by "+m(lin(1,-v))+" the remainder is "+m(num(R(v)))+".",parts:[
      P("Find "+m("a")+".",3,ans.int(a),"Use the remainder theorem for each division.",m(lin(u,0,"a")+" + b = "+num(R(u)-u**3))+" and "+m(lin(v,0,"a")+" + b = "+num(R(v)-v**3))+".","Subtract the two equations to eliminate "+m("b")+"."),
      P("Find "+m("b")+".",2,ans.int(b),"Substitute "+m("a="+a)+" in either linear equation.","This gives "+m("b="+b)+".")
    ]};
  });
  add("ahl-root-product","aa-hl","2.12","AHL2.12.sum-product-roots",2,"equation","Recover two roots from the given root and Vieta constraints",({rng})=>{
    const r=-rng.int(2,8),s=rng.int(1,4),t=s+rng.int(2,6),a=rng.int(2,4),p=polyprod([r,s,t],a);
    return {params:{p,r},stem:"The polynomial "+m("p(x)="+poly(p))+" has three real roots. One root is "+m(num(r))+".",parts:[
      P("Find the sum of the other two roots.",2,ans.int(s+t),"The sum of all roots is minus the quadratic coefficient divided by the leading coefficient.","Subtract the known root to obtain "+m(num(s+t))+"."),
      P("Find the product of the other two roots.",2,ans.int(s*t),"The product of all roots is minus the constant divided by the leading coefficient.","Divide by the known root to obtain "+m(num(s*t))+".")
    ]};
  });
  add("ahl-hole-pole","aa-hl","2.13","AHL2.13.vertical-asymptotes",3,"equation","Distinguish a removable hole from a true vertical asymptote",({rng})=>{
    const h=rng.int(-7,-1),p=rng.int(2,8),r=rng.int(10,15),c=rng.int(2,5);
    const top=polyprod([h,r],c),den=polyprod([h,p]);
    return {params:{top,den,h,p},stem:"The function "+m("f(x)="+Q(poly(top),poly(den)))+" is defined for all real values of "+m("x")+" for which the denominator is not zero.",parts:[
      P("Find the "+m("x")+"-coordinate of the hole in the graph of "+m("f")+".",2,ans.int(h),"Factorise both polynomials and cancel the common factor. The value of "+m("x")+" where this factor is zero is still not in the domain.",m(factor(h))+" is common."),
      P("The graph has one vertical asymptote. Find the value of "+m("x")+" at this asymptote.",2,ans.int(p),"After cancelling, the denominator is "+m(factor(p))+".","The simplified numerator is nonzero at "+m("x="+p)+"."),
      P("Find the "+m("y")+"-coordinate of the hole.",2,ans.frac(c*(h-r),h-p),"Substitute the "+m("x")+"-coordinate of the hole into the simplified expression.","The value is "+m(frac(c*(h-r),h-p))+".")
    ]};
  });
  add("ahl-rational-range-disc","aa-hl","2.13","AHL2.13.range-rational",3,"equation","Find range boundaries of a rational function using attainability",({rng})=>{
    const h=rng.int(-5,5),k=rng.int(-5,5),a=rng.int(2,9),p=rng.int(2,6);
    const rhs=fmt.expr([[1,sq(h)],[p,""]]);
    return {params:{h,k,a,p},stem:"The function "+m("f(x)="+fmt.expr([[k,""],[1,Q(a,rhs)]]))+" is defined for every real "+m("x")+".",parts:[
      P("Find the greatest value of "+m("f(x)")+".",3,ans.frac(k*p+a,p),"The denominator is at least "+m(num(p))+" because a square cannot be negative.","It is equal to this when "+m("x="+h)+", and the fraction is greatest there."),
      P("What is the range of "+m("f")+"?",2,ans.pick({text:m(iv(k,frac(k*p+a,p),false,true)),value:"open-closed"},[{text:m(iv(k,frac(k*p+a,p),true,true)),value:"closed-closed",why:"The value "+m(k)+" is approached but never reached."},{text:m("\\left("+k+",\\, "+frac(k*p+a,p)+"\\right)"),value:"open-open",why:"The greatest value is reached when the squared term is zero."},{text:m(iv(k,"\\infty",false,false)),value:"unbounded",why:"The denominator is never smaller than "+m(p)+"."}]),"The fraction is always positive.","It tends to zero as "+m("x\\to\\infty")+" and as "+m("x\\to-\\infty")+". The range is "+m(iv(k,frac(k*p+a,p),false,true))+".")
    ]};
  });
  add("ahl-reciprocal-symmetry","aa-hl","2.14","AHL2.14.odd-even-test",2,"equation","Test whether a vertical shift makes a rational function odd",({rng})=>{
    const a=rng.int(2,6),b=rng.pick([-3,-2,-1,1,2,3]),d=rng.int(-7,7),c=rng.int(2,7);
    const e=rng.bool()?0:rng.pick([-3,-2,-1,1,2,3]), q=b*c+e;
    const legal=opt("It is odd.","odd"), neither=opt("It is neither odd nor even.","neither");
    return {params:{a,b,c,d,e,q},
      stem:"Let "+m("f(x)="+Q(poly([a,b,d,q]),poly([1,0,c])))+" and "+m("g(x)=f(x)+m")+".",
      parts:[
        P("Find the exact value of "+m("m")+" for which "+m("g(0)=0")+".",1,ans.frac(-q,c),
          "Substitute "+m("x=0")+" to obtain "+m("f(0)="+frac(q,c))+", so "+m("m=-f(0)")+"."),
        P("For this value of "+m("m")+", is "+m("g")+" odd, even or neither?",2,
          candidate(rng,e===0?legal:neither,[e===0?neither:legal,opt("It is even.","even")]),
          "If "+m("g")+" is odd, "+m("g(x)+g(-x)")+" is zero for all values of "+m("x")+", not only at "+m("x=0")+".",
          "Here "+m("\\dfrac{g(x)+g(-x)}{2}")+" is equal to "+m(e===0?"0":Q(term(-e,"x^2"),c+"(x^2+"+c+")"))+". "+
            (e===0?"This shows that the function is odd.":"This is not always zero, so the function is not odd. The cubic term in the numerator means that it is not even."))
    ]};
  });
  add("ahl-restricted-sqrt","aa-hl","2.14","AHL2.14.inverse-restricted",3,"equation","Invert a left-branch quadratic without taking the right square root",({rng})=>{
    const a=rng.int(2,5),h=rng.int(-5,5),k=rng.int(-7,1),j=rng.int(2,6),Y=k+a*j*j;
    const inside=Q(lin(1,-k,"x"),a),inverse=fmt.expr([[h,""],[-1,"\\sqrt{"+inside+"}"]]);
    return {params:{a,h,k,Y},stem:"Let "+m("f(x)="+fx(a,h,k))+" with domain "+m("x\\le "+h)+".",parts:[
      P("What is the domain of the inverse function?",2,ans.pick({text:m(iv(k,"\\infty",true,false)),value:"from-k"},[{text:m(iv(k,"\\infty",false,false)),value:"open",why:"The vertex belongs to the graph, so its height is included."},{text:m("(-\\infty,\\, "+h+"]"),value:"own-domain",why:"That is the domain of "+m("f")+", which is the range of the inverse."},{text:m("(-\\infty,\\, "+k+"]"),value:"below",why:"The parabola opens upwards."}]),"The range of the original left-hand branch is "+m("y\\ge "+k)+".","This is the domain of the inverse."),
      P("Find "+m("f^{-1}("+Y+")")+".",3,ans.int(h-j),"Solve "+m("y="+fx(a,h,k))+" for the original input.","Only the negative square-root branch makes the original input at most "+m(num(h))+".",m("f^{-1}(x)="+inverse)+" gives "+m(num(h-j))+".")
    ]};
  });
  add("ahl-cross-pole-inequality","aa-hl","2.15","AHL2.15.rational-inequality",3,"equation","Solve a rational inequality without multiplying by an unknown sign",({rng})=>{
    const a=-rng.int(2,8),b=rng.int(1,4),c=b+rng.int(2,7),n=polyprod([a,c]);
    const right=m(iv(a,b,true,false)+"\\cup"+iv(c,"\\infty",true,false));
    return {params:{a,b,c,n},stem:"Consider the inequality "+m(Q(poly(n),factor(b))+"\\ge 0")+".",parts:[
      P("Write down the value of "+m("x")+" for which the left-hand side is not defined.",1,ans.int(b),"The denominator is zero at "+m("x="+b)+"."),
      P("Which of these is the solution of the inequality?",4,candidate(rng,opt(right,"right"),[
        opt(m(iv(a,b)+"\\cup"+iv(c,"\\infty",true,false)),"incl-pole","The denominator cannot be zero, even though the inequality includes equality."),
        opt(m(iv("-\\infty",a,false,true)+"\\cup"+iv(b,c,false,true)),"wrong-sign","Test a point in each interval; do not assume the denominator stays positive."),
        opt(m(iv(a,c)),"numerator-only","The denominator can change sign, so the numerator alone does not determine the sign.")]),
      "Divide the number line at the two zeros and at the value in part (a).","The signs in order are "+m("-,+, -, +")+". Include the two zeros, but not the value in part (a).")
    ]};
  });
  add("ahl-cubic-sign-repeated","aa-hl","2.15","AHL2.15.polynomial-inequality",3,"equation","Use a repeated root without switching the sign there",({rng})=>{
    const h=-rng.int(2,7),r=rng.int(2,8),a=rng.int(1,4),n=polyprod([h,h,r],a);
    return {params:{h,r,a,n},stem:"Let "+m("p(x)="+poly(n))+".",parts:[
      P("Find the smaller zero of "+m("p")+".",2,ans.int(h),"Factor the polynomial.",m("p(x)="+term(a,factor(h)+"^{2}"+factor(r)))+"."),
      P("Which of these is the solution of "+m("p(x)<0")+"?",3,candidate(rng,opt(m(iv("-\\infty",h,false,false)+"\\cup"+iv(h,r,false,false)),"strict-with-hole"),[
        opt(m(iv("-\\infty",r,false,false)),"missing-hole","The repeated root gives zero and must be excluded."),
        opt(m(iv(h,r,false,false)),"one-side","The squared factor has the same sign on both sides of its zero."),
        opt(m(iv(r,"\\infty",false,false)),"reversed","The linear factor is negative to the left of the larger root.")]),
        "The squared factor is positive except at its zero.","The linear factor is negative left of the larger root. Exclude both zeros because the inequality does not include zero.")
    ]};
  });
  add("ahl-modulus-inverse-level","aa-hl","2.16","AHL2.16.modulus-equation",3,"equation","Count branches of a modulus parabola against a horizontal level",({rng})=>{
    const h=rng.int(-5,5),d=rng.int(4,8),j=rng.int(1,d-1),Y=d*d-j*j;
    return {params:{h,d,j,Y},stem:"Let "+m("f(x)=\\left|"+poly([1,-2*h,h*h-d*d])+"\\right|")+".",parts:[
      P("How many distinct real solutions does "+m("f(x)="+Y)+" have?",2,ans.int(4),"Remove the modulus to obtain two quadratic equations, with right-hand sides "+m(num(Y))+" and "+m(num(-Y))+".","After completing the square, "+m("("+lin(1,-h)+")^{2}")+" is equal to a positive number in each equation, and the two numbers are different."),
      P("Two of the solutions are to the left of the axis of symmetry of the graph. Find the one that is closer to the axis.",3,ans.int(h-j),"The solutions closer to the axis satisfy "+m("("+lin(1,-h)+")^{2}="+j*j)+".","Take the negative square root to obtain "+m(num(h-j))+".")
    ]};
  });
  add("ahl-squared-collapse","aa-hl","2.16","AHL2.16.squared-or-composite",2,"equation","Track sign loss and duplicate outputs after squaring",({rng})=>{
    const a=rng.int(2,6),h=rng.int(-7,7),d=rng.int(2,6),Y=(a*d)**2;
    return {params:{a,h,d,Y},stem:"Let "+m("f(x)="+term(a,factor(h)))+" and "+m("g(x)=[f(x)]^{2}")+".",parts:[
      P("There are two values of "+m("x")+" for which "+m("g(x)="+num(Y))+". Find the smaller value.",2,ans.int(h-d),m("f(x)")+" can be the positive or the negative square root of "+m(num(Y))+".",m("f(x)=-"+a*d)+" gives the smaller value."),
      P("Find the difference between these two values of "+m("x")+".",2,ans.int(2*d),"The two values are the same distance from "+m(num(h))+", on opposite sides.","That distance is "+m(num(d))+", so the difference is "+m(num(2*d))+".")
    ]};
  });

  add("inverse-reflect-coordinates","aa-sl","2.2","SL2.2.inverse-undo",0,"equation","Reflect a point onto the inverse graph",({rng})=>{
    const x=rng.int(-9,-1),y=rng.int(1,9);
    return {params:{x,y},stem:"The point "+m(point(x,y))+" lies on the graph of "+m("y=f(x)")+". The function "+m("f")+" has an inverse.",parts:[
      P("Find "+m("f^{-1}("+y+")")+".",2,ans.int(x),"The given point means "+m("f("+x+")="+y)+".","The inverse reverses this input and output.")
    ]};
  });
  add("transform-fixed-height","aa-sl","2.11","SL2.11.image-point",2,"equation","Find the image of a point after a horizontal reflection and a translation",({rng})=>{
    const a=rng.nonzero(-7,7),b=rng.int(1,8),h=rng.int(2,9),k=-rng.int(2,8);
    return {params:{a,b,h,k},stem:"The point "+m(point(a,b))+" lies on the graph of "+m("y=f(x)")+". A new graph has equation "+m("y=f("+lin(-1,h)+")"+fmt.signed(k))+".",parts:[
      P("Find the "+m("x")+"-coordinate of the image of this point on the new graph.",2,ans.int(h-a),"The value inside "+m("f")+" must still be "+m(num(a))+".",m(lin(-1,h)+"="+a)+", so "+m("x="+num(h-a))+"."),
      P("Find the "+m("y")+"-coordinate of the image.",1,ans.int(b+k),"The vertical translation changes the "+m("y")+"-coordinate by "+m(num(k))+".")
    ]};
  });

  // Applications SL and HL: fit, validate, interpret and restrict contextual models.
  add("ai-tariff-break-even","ai-sl","2.5","AI-SL2.5.piecewise-linear",4,"words","Choose the correct piece of a tiered tariff before solving",({rng})=>{
    const b=rng.int(3,9),r=rng.int(5,9),s=rng.int(2,r-2),d=rng.int(2,7),f=rng.int(5,14),at=f+r*b,t=at+s*d;
    return {params:{b,r,s,f,t},stem:"A company that rents tools charges a fixed fee of "+m(fmt.unit(f,"euros"))+". It also charges "+m(fmt.unit(r,"euros"))+" per hour for the first "+m(fmt.unit(b,"hours"))+" and "+m(fmt.unit(s,"euros"))+" per hour after that. Part of an hour is charged in proportion.",parts:[
      P("Find the total charge, in euros, for "+m(fmt.unit(b,"hours"))+".",2,ans.int(at),"Add the fixed fee and the hourly charge.",m(f+"+"+r+"\\times "+b+"="+at)+"."),
      P("The total charge is "+m(fmt.unit(t,"euros"))+". Find the time, in hours, for which the tool was rented.",3,ans.int(b+d),"The charge is greater than the charge in part (a), so both hourly rates are used.","Divide the remaining charge by the second rate, then add the time charged at the first rate.",m(b+"+"+Q(t-at,s)+"="+(b+d))+" hours.")
    ]};
  },{niceOk:true});
  add("ai-quadratic-reconstruction-context","ai-sl","2.5","AI-SL2.5.quadratic-model",4,"words","Find a quadratic model for an arch from its width and one height",({rng})=>{
    const w=rng.int(5,9),a=rng.int(1,w-1),h=rng.int(3,9),v=rng.int(1,w-1),x=w+v,c=h/(w*w-v*v);
    return {params:{w,h,x,a},stem:"The height of an arch above horizontal ground is modelled by a quadratic function of the horizontal distance from its left-hand end. The width of the arch at ground level is "+m(fmt.unit(2*w,"m"))+". Its height is "+m(fmt.unit(h,"m"))+" at a distance of "+m(fmt.unit(x,"m"))+" from the left-hand end.",parts:[
      P("Find the horizontal distance, in metres, from the left-hand end to the highest point.",2,ans.int(w),"The highest point is on the axis of symmetry.","This is halfway between the two ends of the arch."),
      P("Find the greatest height of the arch, in metres.",3,ans.sf(c*w*w),"Write the height as "+m("C\\,x("+lin(-1,2*w)+")")+".","Use the measured height to find "+m("C")+" and substitute the midpoint."),
      P("Find the height of the arch, in metres, at a distance of "+m(fmt.unit(a,"m"))+" from the left-hand end.",2,ans.sf(c*a*(2*w-a)),"Substitute this distance into the equation of the arch.")
    ]};
  });
  add("ai-power-scaling","ai-sl","2.5","AI-SL2.5.variation",2,"words","Use two measurements to identify a power model",({rng})=>{
    const x=rng.int(2,5),a=rng.int(2,7),n=rng.pick([2,3]),r=rng.pick([2,3]),y=a*x**n,z=a*(r*x)**n;
    return {params:{x,y,r,z},stem:"A model has the form "+m("y=ax^{n}")+", where "+m("n")+" is a positive integer. When "+m("x="+x)+", "+m("y="+num(y))+". When "+m("x="+r*x)+", "+m("y="+num(z))+".",parts:[
      P("Find "+m("n")+".",2,ans.int(n),"Divide the two values of "+m("y")+". The value of "+m("x")+" is multiplied by "+m(num(r))+", so "+m("y")+" is multiplied by "+m(r+"^{n}")+".",m(r+"^{n}="+num(z/y))+"."),
      P("Find "+m("a")+".",2,ans.int(a),"Substitute one pair of values of "+m("x")+" and "+m("y")+" and the value of "+m("n")+" into the model.","Divide "+m("y")+" by "+m("x^{n}")+".")
    ]};
  });
  add("ai-validation-errors","ai-sl","2.6","AI-SL2.6.test-model",4,"table","Choose a model using its errors on new data",({rng})=>{
    const x=rng.int(1,5),y=rng.int(18,27),g=rng.int(2,6),bad=rng.int(4,7),better=rng.bool();
    const actual=[y,y+g,y+2*g,y+3*g],near=actual.map((v,j)=>v+[1,-2,2,0][j]),far=actual.map((v,j)=>v+[bad,-bad,bad,-bad][j]),a=better?near:far,b=better?far:near;
    return {params:{actual,a,b},stem:"Two models, A and B, are used to predict a quantity at different times. The table shows the observed values and the values predicted by each model. The absolute error is the positive difference between an observed value and the predicted value. The models are compared by using the mean of the absolute errors.",table:{head:["Time",...Array.from({length:4},(_,i)=>m(num(x+i)))],rows:[["Observed",...actual.map(v=>m(num(v)))],["Model A",...a.map(v=>m(num(v)))],["Model B",...b.map(v=>m(num(v)))]]},parts:[
      P("Find the mean absolute error for Model A.",2,ans.frac(better?5:4*bad,4),"In each column, find the positive difference between the observed and predicted values.","Find the mean of the four differences."),
      P("Find the mean absolute error for Model B.",2,ans.frac(better?4*bad:5,4),"Use the same method with the values for Model B."),
      P("Which model has the smaller mean absolute error?",1,candidate(rng,opt(better?"Model A":"Model B",better?"A":"B"),[opt(better?"Model B":"Model A",better?"B":"A","Compare the answers to parts (a) and (b)."),opt("The mean absolute errors are equal.","tie","The mean absolute errors are different.")]),"Compare the answers to parts (a) and (b).")
    ]};
  },{niceOk:true});
  add("ai-extrapolation-domain","ai-sl","2.6","AI-SL2.6.predict-reliability",2,"words","Separate the validity of a formula from the evidence for a prediction",({rng})=>{
    const a=rng.int(2,6),b=rng.int(9,18),r=rng.int(7,14),j=r+rng.int(2,7),j0=rng.int(2,r-2);
    return {params:{a,b,r,j,j0},stem:"The number of people who attend a club is recorded each week from week "+m(num(1))+" to week "+m(num(r))+". The attendance in week "+m("t")+" is modelled by "+m("N(t)="+lin(a,b,"t"))+".",parts:[
      P("Use the model to estimate the attendance in week "+m(num(j0))+".",1,ans.int(a*j0+b),"Substitute "+m("t="+num(j0))+" into the model."),
      P("The model is used to estimate the attendance in week "+m(num(j))+". Which statement about this estimate is correct?",2,candidate(rng,opt("The model gives a value, but this is extrapolation, so it may not be reliable.",1),[
        opt("This is interpolation, because the equation is defined for this week.",0,"Interpolation means estimating within the range of the data. Compare this week with the weeks recorded."),
        opt("The model does not give a value for this week.",2,"Substitute this week into the model.")]),"This week is outside the range of the data.","The trend may not continue after the last recorded week.")
    ]};
  });

  // AI HL: composition in context, nonlinear models, logarithmic scales and transformed data.
  add("ai-functional-calibration","ai-hl","2.7","AI-AHL2.7.composite-equation",4,"words","Reverse two conversions in the right order",({rng})=>{
    const a=rng.int(2,4),b=rng.int(3,7),p=rng.int(2,5),q=rng.int(4,8),t=rng.int(2,8),raw=a*t+b,Y=p*raw+q;
    return {params:{a,b,p,q,Y},stem:"A machine has a control that is set to a number "+m("x")+". The output of the machine is "+m("f(x)="+lin(a,b))+". When the output is "+m("y")+", a screen displays the number "+m("g(y)="+lin(p,q,"y"))+".",parts:[
      P("Find the number displayed in terms of "+m("x")+", in the form "+m("Ax+B")+".",2,ans.expr(lin(p*a,p*b+q),["x"]),"The number displayed is "+m("(g\\circ f)(x)")+".","Substitute and expand to obtain "+m(lin(p*a,p*b+q))+"."),
      P("The number displayed is "+m(num(Y))+". Find the output of the machine.",2,ans.int(raw),"Solve "+m("g(y)="+num(Y))+".","Subtract "+m(num(q))+", then divide by "+m(num(p))+"."),
      P("Hence find the value of "+m("x")+".",2,ans.int(t),"Solve "+m("f(x)="+num(raw))+".")
    ]};
  },{niceOk:true});
  add("ai-compose-valid-input","ai-hl","2.7","AI-AHL2.7.inverse-domain-range",2,"words","Find the settings that give an allowed range of values",({rng})=>{
    const m0=rng.int(2,7),a=rng.int(3,7),l=rng.int(1,5),h=l+rng.int(3,7),p=m0*l+a,q=m0*h+a;
    return {params:{m0,a,p,q},stem:"A machine has a control that is set to a number "+m("s")+". The output is "+m("r="+lin(m0,a,"s"))+". The output must be in the interval "+m(iv(p,q))+".",parts:[
      P("Find the smallest possible value of "+m("s")+".",2,ans.int(l),"The output increases as "+m("s")+" increases.","Solve "+m(lin(m0,a,"s")+"="+num(p))+"."),
      P("Find the greatest possible value of "+m("s")+".",2,ans.int(h),"Solve "+m(lin(m0,a,"s")+"="+num(q))+".")
    ]};
  });
  add("ai-logistic-target","ai-hl","2.9","AI-AHL2.9.logistic-model",4,"words","Find when a logistic model reaches a target fraction of capacity",({rng})=>{
    const L=rng.int(8,22)*25,c=rng.int(4,15),k=rng.int(2,7)/10,f=rng.pick([2,3,4,5]),Y=L*(f-1)/f,t=Math.log(c*(f-1))/k;
    const model=Q(num(L),"1+"+c+"\\mathrm{e}^{-"+num(k)+"t}");
    return {params:{L,c,k,Y},stem:"The total number of people who have joined an online course after "+m("t")+" weeks is modelled by "+m("N(t)="+model)+".",parts:[
      P("Write down the carrying capacity of the model.",1,ans.int(L),"As time increases, the exponential term tends to zero.","The denominator tends to one."),
      P("Find the time, in weeks, when "+m("N(t)")+" is "+m(frac(f-1,f))+" of the carrying capacity.",4,ans.sf(t),"Set "+m("N(t)")+" equal to this fraction of the carrying capacity.","Rearranging gives "+m("\\mathrm{e}^{-"+num(k)+"t}="+frac(1,c*(f-1)))+".","Take natural logarithms and divide by "+m(num(-k))+".")
    ]};
  });
  add("ai-half-life-delay","ai-hl","2.9","AI-AHL2.9.half-life",4,"words","Infer half-life from two later observations, then predict a threshold",({rng})=>{
    const from=rng.int(2,8),d=rng.int(3,9),a=rng.int(8,18)*4,div=rng.pick([3,5,6,7]),t=from+d*Math.log2(div),goal=frac(a,div);
    return {params:{from,d,a,div},stem:"The mass of a radioactive substance decreases exponentially with time "+m("t")+", in hours. The mass is "+m(fmt.unit(a,"mg"))+" when "+m("t="+num(from))+" and "+m(fmt.unit(a/2,"mg"))+" when "+m("t="+num(from+d))+".",parts:[
      P("Find the half-life of the substance, in hours.",2,ans.int(d),"The second mass is half of the first mass.","The half-life is the time between the two measurements."),
      P("Find the value of "+m("t")+" when the mass is "+m(goal+"\\text{ mg}")+".",3,ans.sf(t),"The time after the first measurement is "+m("t-"+num(from))+".",m("(t-"+from+")\\div "+d+"=\\log_{2} "+div)+".","Solve for "+m("t")+".")
    ]};
  });
  add("ai-piecewise-join-slope","ai-hl","2.9","AI-AHL2.9.piecewise-join",3,"equation","Find the quadratic part of a continuous piecewise function",({rng})=>{
    const h=rng.int(2,7),d=rng.int(2,5),a=rng.int(2,6),b=rng.int(2,9),A=rng.int(2,5),B=a*h+b,Y=A*d*d+B;
    return {params:{h,d,a,b,Y},stem:"A piecewise function is equal to "+m("p(t)="+lin(a,b,"t"))+" for "+m("0\\le t\\le "+h)+" and to "+m("Q(t)=A("+lin(1,-h,"t")+")^{2}+B")+" for "+m("t>"+h)+". The function is continuous at "+m("t="+h)+", and "+m("Q("+(h+d)+")="+Y)+".",parts:[
      P("Find "+m("B")+".",2,ans.int(B),"At "+m("t="+h)+" the squared term is zero, so "+m("B=p("+h+")")+".","Substitute "+m("t="+h)+" into "+m("p(t)")+"."),
      P("Find "+m("A")+".",3,ans.int(A),"Substitute "+m("t="+(h+d))+" into "+m("Q(t)")+" and use "+m("Q("+(h+d)+")="+Y)+".","Subtract "+m("B")+" and divide by "+m(d+"^{2}")+".")
    ]};
  });
  add("ai-sinusoid-cycle-window","ai-hl","2.9","AI-AHL2.9.sinusoidal-phase",4,"words","Use a maximum and the period to find when a height is reached",({rng})=>{
    const m0=rng.int(5,15),A=rng.int(4,10),t0=rng.int(2,8),p=rng.int(7,19),ratio=rng.pick([.25,.35,.45,.65,.75]),Y=m0+A*ratio,ansT=t0+p*Math.acos(ratio)/(2*Math.PI);
    return {params:{m0,A,t0,p,Y},stem:"A marker on a machine moves up and down. Its height is "+m("H")+" metres above a fixed level at time "+m("t")+" seconds. The height is modelled by a sinusoidal function with mean value "+m(fmt.unit(m0,"m"))+", amplitude "+m(fmt.unit(A,"m"))+" and period "+m(fmt.unit(p,"s"))+". The marker is at its greatest height when "+m("t="+t0)+".",parts:[
      P("Find the value of "+m("t")+" when the height is next a minimum.",2,ans.dec(t0+p/2),"The next minimum follows the maximum by half a period."),
      P("Find the first value of "+m("t")+" after "+m("t="+t0)+" for which the height is "+m(fmt.unit(Y,"m"))+".",3,ans.sf(ansT),"Use the model "+m("H="+num(m0)+"+"+num(A)+"\\cos\\left("+Q("2\\pi",p)+"(t-"+t0+")\\right)")+".","Subtract the mean value and divide by the amplitude to find the value of the cosine.","Take the smallest positive angle with this cosine and solve for "+m("t")+".")
    ]};
  });
  add("ai-logarithmic-combination","ai-hl","2.10","AI-AHL2.10.log-scale",4,"words","Convert a logarithmic scale back before adding intensities",({rng})=>{
    const l=rng.int(41,62),d=rng.int(2,14),L=l+d,ratio=10**(d/10),sum=L+10*Math.log10(1+1/ratio);
    return {params:{l,L},stem:"The sound level, "+m("L")+" decibels (dB), is given by "+m("L=10\\log_{10}\\left("+Q("I","I_{0}")+"\\right)")+", where "+m("I")+" is the intensity of the sound and "+m("I_{0}")+" is a constant. Two machines produce sound levels of "+m(fmt.unit(l,"dB"))+" and "+m(fmt.unit(L,"dB"))+" when each is used alone. When both are used together, the intensity is the sum of the two intensities.",parts:[
      P("Find the ratio of the higher intensity to the lower intensity.",2,ans.sf(ratio),"The difference in level is ten times the base-ten logarithm of the ratio of the intensities.","Divide the difference by ten, then raise ten to this power."),
      P("Find the sound level, in dB, when both machines are used.",3,ans.sf(sum),"Add the intensities, not the sound levels.","The total intensity is the higher intensity multiplied by one plus the reciprocal of the ratio.","Take the base-ten logarithm of this multiplier, multiply by ten and add the result to the higher level.")
    ]};
  });
  add("ai-linearised-power-predict","ai-hl","2.10","AI-AHL2.10.predict-from-line",4,"table","Use a line on a log-log graph to find values of the original variables",({rng})=>{
    const n=rng.pick([2,3]),c=rng.int(-2,2),q=rng.int(11,19)/10,Y=10**(c+n*q);
    return {params:{n,c,q},stem:"Two variables are related by "+m("y=Ax^{n}")+". The graph of "+m("\\log_{10} y")+" against "+m("\\log_{10} x")+" is a straight line. The table gives the coordinates of two points on this line.",table:{head:["Quantity","First point","Second point"],rows:[[m("\\log_{10} x"),m("1"),m("2")],[m("\\log_{10} y"),m(num(c+n)),m(num(c+2*n))]]},parts:[
      P("Find the value of "+m("n")+".",2,ans.int(n),"The gradient of the line is "+m("n")+".","Divide the difference in "+m("\\log_{10} y")+" by the difference in "+m("\\log_{10} x")+"."),
      P("Find the value of "+m("y")+" when "+m("\\log_{10} x="+num(q))+".",3,ans.sf(Y),"Use one of the points and the gradient to find "+m("\\log_{10} y")+".","Raise ten to this power to find "+m("y")+".")
    ]};
  });
  add("ai-semilog-two-stage","ai-hl","2.10","AI-AHL2.10.linear-form",5,"table","Use semi-log lines to compare two decreasing populations",({rng})=>{
    const c=rng.int(15,25)/10,r=rng.int(2,5)/10,off=rng.int(2,8)/10,q=c-off,a=rng.int(1,6)/10,t=2,logy=c-r*t,k=Math.log(10)*r,l=c+1;
    const other=r+a,cross=(l-c)/a,goal=10**q,when=off/r,res=10**(logy-.1)-10**logy;
    return {params:{c,r,a,q,l,t,obslog:logy-.1},stem:"The size of a population at time "+m("t")+" is modelled by "+m("P")+". The graph of "+m("\\log_{10} P")+" against "+m("t")+" is a straight line, and the table gives two points on this line. The size of a second population is modelled by "+m("Q")+", where "+m("\\log_{10} Q="+lin(-other,l,"t"))+".",table:{head:["Time",m("0"),m("1")],rows:[[m("\\log_{10} P"),m(num(c)),m(num(c-r))]]},parts:[
      P("Find the gradient of the graph of "+m("\\log_{10} P")+" against "+m("t")+".",2,ans.dec(-r),"Divide the change in "+m("\\log_{10} P")+" by the change in "+m("t")+"."),
      P("The model for "+m("P")+" can be written in the form "+m("P=A\\mathrm{e}^{-kt}")+". Find the value of "+m("k")+".",2,ans.sf(k),"Write "+m("P")+" as a power of ten.","Use "+m("10^{x}=\\mathrm{e}^{x\\ln 10}")+" to find "+m("k")+"."),
      P("Find the value of "+m("t")+" for which "+m("P=Q")+".",2,ans.sf(cross),"When "+m("P=Q")+", their base-ten logarithms are also equal.","Set the two linear expressions equal and solve."),
      P("Find the value of "+m("t")+" for which "+m("P")+" is "+m(Math.abs(q-1)<1e-10?"10":"10^{"+num(q)+"}")+".",2,ans.sf(when),"This means that "+m("\\log_{10} P="+num(q))+".","Solve the linear equation for "+m("t")+"."),
      P("When "+m("t="+num(t))+", the observed size of the first population has base-ten logarithm "+m(num(logy-.1))+". Find the observed size minus the size predicted by the model.",2,ans.sf(res),"Find both sizes as powers of ten before subtracting.","The answer is negative because the observed size is smaller than the predicted size.")
    ]};
  },{"syllabus":["2.10","2.1"],"skills":["AI-AHL2.10.linear-form","SL2.1.gradient"]});


  // Higher-demand functions for AA SL, added alongside the shared foundations.
  add("graph-sum-from-plots","aa-sl","2.3","SL2.3.sum-difference",2,"graph","Combine values read from the graphs of two functions",({rng})=>{
    const a=rng.int(2,4),b=rng.int(1,5),c=-rng.int(1,3),d=rng.int(2,7),x0=rng.pick([-2,-1,1,2].filter(x=>(a-c)*x!==d-b));
    const A=a*x0+b,B=c*x0+d;
    const x=[-3,3],y=[Math.min(a*x[0]+b,c*x[1]+d)-2,Math.max(a*x[1]+b,c*x[0]+d)+2];
    return {params:{x0},stem:"The graph shows the linear functions "+m("f")+" and "+m("g")+". The points on both lines with "+m("x="+x0)+" are marked.",graph:{x,y,xStep:1,yStep:2,functions:[{fn:{type:"poly",coeffs:[b,a]},label:"f"},{fn:{type:"poly",coeffs:[d,c]},label:"g",dashed:true}],asymptotes:[],points:[{x:x0,y:A},{x:x0,y:B}],alt:"A rising solid line f and a descending dashed line g. The points at the stated input are marked."},parts:[
      P("Write down the value of "+m("f("+x0+")")+".",1,ans.int(A),"Read the "+m("y")+"-coordinate of the marked point on the graph of "+m("f")+"."),
      P("Find "+m("(f-g)("+x0+")")+".",2,ans.int(A-B),"Read "+m("g("+x0+")")+" from the marked point on the graph of "+m("g")+".","Subtract this value from "+m("f("+x0+")")+".")
    ]};
  });
  add("composite-pullback-radical","aa-sl","2.5","SL2.5.composite-expression",3,"equation","Find the domain of a composite function with a square root",({rng})=>{
    const a=rng.int(2,6),h=rng.int(1,5),u=rng.int(1,7),k=h+a*u,j=rng.int(2,6),input=u-j*j;
    return {params:{a,h,k,input},stem:"Let "+m("f(x)=\\sqrt{"+lin(1,-h)+"}")+" and "+m("g(x)="+lin(-a,k))+".",parts:[
      P("Find the greatest value of "+m("x")+" in the domain of "+m("f\\circ g")+".",3,ans.int(u),"The expression under the square root cannot be negative.",m(lin(-a,k-h)+"\\ge 0")+".","Dividing by a negative coefficient reverses the inequality."),
      P("The value of "+m("(f\\circ g)("+input+")")+" can be written in the form "+m("n\\sqrt{"+a+"}")+". Find the value of "+m("n")+".",2,ans.int(j),"Substitute into the composite function.",m("(f\\circ g)("+input+")=\\sqrt{"+a*j*j+"}="+j+"\\sqrt{"+a+"}")+".")
    ]};
  });
  add("quadratic-equal-heights","aa-sl","2.6","SL2.6.find-equation",3,"table","Find a quadratic from two equal values and its y-intercept",({rng})=>{
    const h=rng.int(3,8),d=rng.int(1,h-1),a=rng.pick([-3,-2,2,3]),k=rng.int(-6,8),u=h-d,v=h+d,y=a*d*d+k,y0=a*h*h+k;
    return {params:{u,v,y,y0},stem:"The table gives three values of the quadratic function "+m("f(x)=a(x-h)^{2}+k")+".",table:{head:[m("x"),m("0"),m(num(u)),m(num(v))],rows:[[m("f(x)"),m(num(y0)),m(num(y)),m(num(y))]]},parts:[
      P("Find "+m("h")+".",2,ans.int(h),"The two points with equal values of "+m("f(x)")+" are the same distance from the axis of symmetry.","Find the mean of their "+m("x")+"-coordinates."),
      P("Find "+m("a")+".",2,ans.int(a),"Write equations for "+m("f(0)")+" and "+m("f("+u+")")+", and subtract.",m("f(0)-f("+u+")=a("+h+"^{2}-"+d+"^{2})")+"."),
      P("Find "+m("k")+".",1,ans.int(k),"Substitute the value of "+m("a")+" into one of these equations and solve.")
    ]};
  });
  add("quadratic-integer-threshold","aa-sl","2.7","SL2.7.discriminant-parameter",3,"equation","Count integer parameters giving no real roots or one repeated root",({rng})=>{
    const h=rng.int(2,7),k=rng.int(1,4),up=k+rng.int(3,8);
    return {params:{h,k,up},stem:"Consider "+m(fmt.expr([[1,"x^{2}"],[-2*h,"x"],[h*h-k,""],[1,"n"]])+"=0")+", where "+m("n")+" is an integer and "+m("0\\le n\\le "+up)+".",parts:[
      P("Find the value of "+m("n")+" for which the equation has one repeated root.",2,ans.int(k),"Complete the square to obtain "+m(sq(h)+"="+lin(-1,k,"n"))+".","There is one repeated root when the right-hand side is zero."),
      P("Find the number of possible values of "+m("n")+" for which the equation has no real roots.",3,ans.int(up-k),"There are no real roots when the right-hand side is negative.","The possible values of "+m("n")+" are the integers from "+m(num(k+1))+" to "+m(num(up))+" inclusive.")
    ]};
  });
  add("reciprocal-asymptote-from-samples","aa-sl","2.8","SL2.8.find-constants",5,"table","Find a reciprocal model and a value that it does not take",({rng})=>{
    const h=rng.int(1,4),k=rng.int(3,8),a=rng.int(2,6)*12,x1=h+1,x2=h+2,x3=h+3,u=h+4;
    const f=x=>k+a/(x-h);
    return {params:{x1,x2,x3,y1:f(x1),y2:f(x2),y3:f(x3),u},stem:"A model of the form "+m("y=c+"+Q("a","x-b"))+" with "+m("a>0")+" fits the values in the table exactly. All the values of "+m("x")+" in the table are greater than "+m("b")+".",table:{head:[m("x"),...([x1,x2,x3].map(v=>m(num(v))))],rows:[[m("y"),...([f(x1),f(x2),f(x3)].map(v=>m(num(v))))]]},parts:[
      P("Find "+m("b")+".",3,ans.int(h),"Subtract consecutive values of "+m("y")+" to eliminate "+m("c")+".",m(Q("y_{1}-y_{2}","y_{2}-y_{3}")+"="+Q("x_{3}-b","x_{1}-b"))+" because the values of "+m("x")+" are equally spaced.","Substitute the values from the table and solve."),
      P("Find "+m("a")+".",2,ans.int(a),"Use the difference between the first two values of "+m("y")+" and the value of "+m("b")+"."),
      P("Find "+m("c")+".",1,ans.int(k),"Substitute one pair of values from the table and solve."),
      P("Find the value of "+m("y")+" when "+m("x="+u)+".",2,ans.int(f(u)),"Substitute into the model."),
      P("Why is "+m("y")+" never equal to "+m("c")+"?",2,ans.pick({text:"The numerator of the fraction is not zero, so the fraction is never zero.",value:"nonzero"},[{text:"The denominator of the fraction is zero when "+m("y=c")+".",value:"denominator",why:"A zero denominator gives the vertical asymptote."},{text:"The table does not show the value "+m("c")+".",value:"table",why:"The reason must be true for every value of "+m("x")+", not only those in the table."},{text:"The value of "+m("y")+" is always less than "+m("c")+".",value:"below",why:"To the right of the vertical asymptote the fraction is positive."}]),"The line "+m("y=c")+" is the horizontal asymptote. The graph gets closer to it but does not reach it.")
    ]};
  },{"syllabus":["2.8","2.2"],"skills":["SL2.8.find-constants","SL2.2.range"]});
  add("exponential-shift-three-observations","aa-sl","2.9","SL2.9.find-parameters",3,"table","Fit a shifted exponential by taking consecutive differences",({rng})=>{
    const a=rng.int(2,7),b=rng.int(2,4),c=rng.int(-7,9),x=rng.int(2,5),ys=[0,1,2].map(j=>a*b**j+c);
    return {params:{ys,x},stem:"The table gives some values of "+m("y=AB^{x-"+x+"}+C")+", where "+m("A>0")+" and "+m("B>1")+".",table:{head:[m("x"),...Array.from({length:3},(_,i)=>m(num(x+i)))],rows:[[m("y"),...ys.map(v=>m(num(v)))]]},parts:[
      P("Find "+m("B")+".",2,ans.int(b),"Subtract consecutive values of "+m("y")+" to eliminate "+m("C")+".","Dividing the later difference by the earlier one gives "+m("B")+"."),
      P("Find "+m("A")+".",2,ans.int(a),m("y_{2}-y_{1}=A(B-1)")+".","Divide the first difference by "+m("B-1")+"."),
      P("The horizontal asymptote is "+m("y=C")+". Find the value of "+m("C")+".",1,ans.int(c),"At the first value of "+m("x")+", the power of "+m("B")+" is one.","Subtract "+m("A")+" from the first value of "+m("y")+" to find "+m("C")+".")
    ]};
  });
  add("gdc-nonpolynomial-two-crossings","aa-sl","2.10","SL2.10.solve-gdc",4,"equation","Find two solutions of an exponential equation with the GDC",({rng})=>{
    const a=rng.int(3,6),b=rng.pick([2,3,4]),f=x=>b**x-x-a;
    const bis=(l,r)=>{for(let i=0;i<64;i++){const m0=(l+r)/2;if(Math.sign(f(m0))===Math.sign(f(l)))l=m0;else r=m0;}return (l+r)/2;};
    const l=bis(-a,0),r=bis(0,6);
    return {params:{a,b},stem:"The equation "+m(b+"^{x}=x+"+a)+" has two solutions.",parts:[
      P("Find the solution in the interval "+m(iv(-a,0))+", to three significant figures.",3,ans.sf(l),"Use the GDC to solve the equation, with the ends of this interval as the bounds.",m(b+"^{x}-(x+"+a+")")+" is zero at one point in this interval."),
      P("Find the solution in the interval "+m(iv(0,6))+", to three significant figures.",2,ans.sf(r),"Use the same method with the ends of this interval as the bounds.")
    ]};
  });



  add("ai-model-tiebreak","ai-sl","2.6","AI-SL2.6.choose-model",3,"table","Use a middle value to choose between a linear and an exponential model",({rng})=>{
    const A=rng.int(2,9)*2,r=rng.int(2,5),linear=rng.bool(),C=A*r*r,B=linear?(A+C)/2:A*r;
    const pred=linear?A+3*(C-A)/2:C*r;
    return{params:{A,B,C},stem:"The table shows the observed values of a quantity "+m("y")+" at time "+m("t")+". A linear model and an exponential model are chosen so that both pass through the first and last points. Only one of them also passes through the middle point.",table:{head:[m("t"),m("0"),m("1"),m("2")],rows:[["Observed "+m("y"),m(num(A)),m(num(B)),m(num(C))]]},parts:[
      P("Find the value of "+m("y")+" predicted by the linear model when "+m("t=1")+".",2,ans.int((A+C)/2),"In a linear model, equal steps in "+m("t")+" give equal differences in "+m("y")+".","The middle value is the mean of the first and last values."),
      P("Find the value of "+m("y")+" predicted by the exponential model when "+m("t=1")+".",2,ans.int(A*r),"In an exponential model, equal steps in "+m("t")+" give equal ratios of the values of "+m("y")+".","The middle value is the positive square root of the product of the first and last values."),
      P("Use the model that agrees with all three observed values to predict the value of "+m("y")+" when "+m("t=3")+".",2,ans.int(pred),"Compare the answers to parts (a) and (b) with the observed value at "+m("t=1")+".","Continue with the same difference or ratio, according to the model that fits.")
    ]};
  });
  add("ai-discrete-fee-optimum","ai-sl","2.5","AI-SL2.5.quadratic-model",5,"words","Find the ticket prices that give the greatest revenue",({rng})=>{
    const a=2*rng.int(3,8),k=rng.int(5,10),N=a*(2*k+1),p=rng.int(1,k-3),q=p+rng.int(1,k-p-1),cap=k-rng.int(1,3);
    const y=x=>N-a*x, R=x=>x*y(x), top=R(k);
    return{params:{p,q,yp:y(p),yq:y(q),cap},stem:"A theatre models the number of tickets sold as a linear function of the ticket price. It expects to sell "+m(num(y(p)))+" tickets at "+m(fmt.unit(p,"euros"))+" and "+m(num(y(q)))+" tickets at "+m(fmt.unit(q,"euros"))+". The price must be a positive whole number of euros, and the model is used only for prices at which it predicts that at least one ticket is sold.",parts:[
      P("Find the decrease in the predicted number of tickets sold for each increase of one euro in the price.",2,ans.int(a),"Divide the change in the number of tickets by the change in the price."),
      P("Find the number of tickets that the linear function gives for a price of zero.",2,ans.int(N),"Use one of the given prices and the rate of change in part (a)."),
      P("Find the greatest possible revenue from ticket sales predicted by the model, in euros.",3,ans.int(top),"Multiply the price by the predicted number of tickets. This gives a quadratic function with a maximum.","The vertex is halfway between two whole-number prices, and these two prices give the same revenue."),
      P("Two prices give this revenue. Find the smaller of these prices, in euros.",1,ans.int(k),"The two whole-number prices closest to the vertex give the greatest revenue.","Choose the smaller one."),
      P("The theatre decides that the price cannot be more than "+m(fmt.unit(cap,"euros"))+". Find the greatest possible revenue now, in euros.",2,ans.int(R(cap)),"This price is less than the price at the vertex, so the revenue is increasing up to this price.","The greatest revenue is at this price.")
    ]};
  },{"syllabus":["2.5","2.4"],"skills":["AI-SL2.5.quadratic-model","SL2.4.max-min"],"niceOk":true});


})(typeof window==="undefined"?globalThis:window);
