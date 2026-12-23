/* Original AA SL graph <-> equation practice, with paper sketches and exact checks. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const right=(h)=>fmt.lin(1,-h);
  const pts=(x,y)=>M(fmt.point(x,y));
  const frac=(a,b)=>fmt.frac(a,b);
  const formR=(a,h,k)=>fmt.num(k)+(a<0?"-":"+")+"\\dfrac{"+Math.abs(a)+"}{"+right(h)+"}";
  const formE=(c,d,b,k)=>fmt.num(k)+(c<0?"-":"+")+(Math.abs(c)===d?"":frac(Math.abs(c),d))+(b<1?"\\left(\\dfrac{1}{"+Math.round(1/b)+"}\\right)":(Math.abs(c)===d?"":"\\times ")+b)+"^x";
  const RX=[["read-reciprocal-asymptotes",1,"graph"],["sketch-a-shifted-reciprocal",2,"equation"],["read-a-signed-reciprocal",3,"graph"],["sketch-from-a-rational-quotient",4,"equation"],["translate-and-sketch-a-reciprocal",5,"graph"]];
  const EX=[["read-an-exponential-asymptote",1,"graph"],["sketch-an-exponential-from-two-points",2,"equation"],["find-the-exponential-base",3,"graph"],["sketch-a-reflected-or-decaying-exponential",4,"equation"],["recover-a-hidden-exponential-asymptote",5,"graph"]];
  for(const [unknown,level,representation] of RX)register({
    type:"fn-midterm-reciprocal-sketch",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],
    syllabus:level===5?["2.8","2.11"]:["2.8"],
    skills:level===1?["SL2.8.asymptotes"]:level===3?["SL2.8.find-constants"]:level===5?["SL2.8.rational-intercepts","SL2.8.sketch-rational"]:["SL2.8.asymptotes","SL2.8.sketch-rational"],
    unknown,representation,levels:[level],calculator:false,format:"value",title:"Reciprocal graph, equation and sketch",situationKey:"signed-reciprocal-sketch",
    build({rng:r}){
      const h=r.int(-4,5),k=r.pick([-5,-4,-3,-2,2,3,4,5]),a=r.pick([-12,-8,-6,-4,4,6,8,12]),x=h+r.pick([-2,2]),y=k+a/(x-h);
      const s=r.pick([-3,-2,2,3]),d=r.pick([-3,-2,2,3].filter(d=>k+d!==0)),H=h-s,K=k+d;
      const model={type:"rational",num:[a-k*h,k],den:[-h,1]};
      const graph={x:[h-5,h+5],y:[k-Math.abs(a)/2-2,k+Math.abs(a)/2+2],xLabel:"x",yLabel:"y",xStep:1,yStep:1,compact:true,functions:[{fn:model}],asymptotes:[{x:h},{y:k}],points:[{x,y,label:"P"}],
        alt:"Reciprocal curve with vertical asymptote x = "+h+", horizontal asymptote y = "+k+", and a marked point P at ("+x+", "+y+")."};
      const guided="The graph of a reciprocal function $f$ is shown. The dashed lines are its asymptotes. The coordinates of the marked point $P$ are integers.";
      const V=P("The equation of the vertical asymptote is "+M("x=h")+". Write down the value of "+M("h")+".",1,ans.int(h),"Read the dashed vertical line at "+M("x="+h)+".");
      const W=P("The equation of the horizontal asymptote is "+M("y=k")+". Write down the value of "+M("k")+".",1,ans.int(k),"Read the dashed horizontal line at "+M("y="+k)+".");
      const A=P("Find the value of "+M("a")+".",2,ans.int(a),"Read point P and use "+M("a=(x-h)(y-k)")+".",M("a="+fmt.paren(x-h)+fmt.paren(y-k)+"="+a)+".");
      const sketch=(q,j,PX,PY,marks)=>P("On paper, sketch the graph of "+M(level===5?"y=g(x)":"y=f(x)")+". Label both asymptotes and mark one point on each branch.",marks,
        ans.self("Asymptotes "+M("x="+q)+" and "+M("y="+j)+". Mark "+pts(PX,PY)+" and "+pts(2*q-PX,2*j-PY)+". On the right of the vertical asymptote the curve is "+(a>0?"above":"below")+" the horizontal asymptote; on the left it is "+(a>0?"below":"above")+"."),
        "Draw each branch approaching both its asymptotes. Do not join the branches across the vertical asymptote.");
      let stem=guided,parts;
      if(level===1)parts=[V,W];
      if(level===2){
        stem="Consider the function "+M("f(x)="+formR(a,h,k))+".";
        parts=[P("Find "+M("f("+fmt.num(x)+")")+".",1,ans.int(y),"Substitute into the formula."),
          sketch(h,k,x,y,2)];
      }
      if(level===3){
        stem+=" The function has the form "+M("f(x)=k+\\dfrac{a}{x-h}")+".";
        parts=[V,W,A,P("Find the exact "+M("x")+"-intercept of the graph.",2,ans.frac(h*k-a,k),
          "Using the coefficients you found, set the function equal to zero and solve for "+M("x")+".",M("x="+frac(h*k-a,k))+".")];
      }
      if(level===4){
        stem="Consider the function "+M("f(x)=\\dfrac{"+fmt.lin(k,a-k*h)+"}{"+right(h)+"}")+".";
        parts=[
          P("The equation of the vertical asymptote is "+M("x=p")+". Find the value of "+M("p")+".",1,ans.int(h),"Set the denominator to zero; the numerator is nonzero there."),
          P("The equation of the horizontal asymptote is "+M("y=q")+". Find the value of "+M("q")+".",2,ans.int(k),
            "Rewrite the quotient as "+M(formR(a,h,k))+". The fraction tends to zero as the magnitude of "+M("x")+" grows."),
          sketch(h,k,x,y,3)];
      }
      if(level===5){
        stem+=" The function "+M("g")+" is defined by "+M("g(x)=f("+fmt.lin(1,s)+")"+(d<0?"-":"+")+Math.abs(d))+".";
        parts=[
          P("The equation of the vertical asymptote of the graph of "+M("g")+" is "+M("x=p")+". Find the value of "+M("p")+".",2,ans.int(H),
            "Read the original vertical asymptote. Shift it by the negative of the amount added inside the function."),
          P("The equation of the horizontal asymptote of the graph of "+M("g")+" is "+M("y=q")+". Find the value of "+M("q")+".",2,ans.int(K),
            "Read the original horizontal asymptote, then apply the shift outside the function."),
          P("Find the exact "+M("x")+"-intercept of the graph of "+M("g")+".",2,ans.frac(H*K-a,K),
            "Use point $P$ to find the numerator $a$. The two translations do not change it.",
            "Set "+M(formR(a,H,K))+" equal to zero and solve."),
          sketch(H,K,x-s,y+d,2)];
      }
      return {stem,parts,graph:representation==="graph"?graph:undefined,params:{h,k,a,x,y,s,d,H,K}};
    }
  });
  for(const [unknown,level,representation] of EX)register({
    type:"fn-midterm-exponential-sketch",home:"aa-sl",notFor:[ "aa-hl","ai-sl","ai-hl"],syllabus:["2.9"],
    skills:level===1?["SL2.9.exp-graph"]:level===3||level===5?["SL2.9.find-parameters"]:["SL2.9.exp-graph"],
    unknown,representation,levels:[level],calculator:false,format:"value",title:"Exponential graph, equation and sketch",situationKey:"signed-growth-decay-sketch",
    build({rng:r}){
      const g=r.pick([2,3]),dec=r.pick([true,false]),b=dec?1/g:g,k=r.pick([-6,-5,-4,-3,-2,2,3,4,5,6]);
      const c=r.pick([-2,-1,1,2]),A=dec?c*g*g:c;
      const p=[0,1,2].map(x=>({x,y:k+(dec?c*g**(2-x):c*g**x),label:"PQR"[x]}));
      const [y0,y1,y2]=p.map(s=>s.y);
      const values=[k,y0,y1,y2],show=level!==5;
      const graph={x:[-0.7,2.7],y:[Math.min(...values)-2,Math.max(...values)+2],xLabel:"x",yLabel:"y",xStep:1,yStep:1,compact:true,
        functions:[{fn:{type:"exp",a:A,b,h:0,k},domain:[-0.55,2.55]}],asymptotes:show?[{y:k}]:[],points:p,
        alt:"Exponential curve with marked points "+p.map(({x,y,label})=>label+" ("+x+", "+y+")").join(", ")+(show?". Horizontal asymptote y = "+k:". The horizontal asymptote is not labelled")+"."};
      const mode=dec=== (A>0)?"decreasing":"increasing";
      const paper=(marks)=>P("On paper, sketch the graph of "+M("y=f(x)")+". Label the horizontal asymptote and mark two points with their exact coordinates.",marks,
        ans.self("The horizontal asymptote is "+M("y="+k)+". The curve is "+mode+" and lies "+(A>0?"above":"below")+" the asymptote. It passes through "+pts(0,y0)+" and "+pts(1,y1)+"."),
        "The curve gets closer to the asymptote toward the "+(dec?"right":"left")+". Do not cross it.");
      const asymptote=P("The equation of the horizontal asymptote is "+M("y=k")+". Write down the value of "+M("k")+".",1,ans.int(k),"The horizontal asymptote is the dashed line.");
      const factor=P("Find the exact value of "+M("b")+".",2,ans.frac(dec?1:g,dec?g:1),
        "Subtract "+M("k")+" from the "+M("y")+"-values at "+M("x=0")+" and "+M("x=1")+". Then divide the second result by the first.",
        M("b="+frac(y1-k,y0-k))+".");
      let parts,stem="The graph of an exponential function $f$ is shown. The coordinates of the marked points are integers.";
      if(level===1)parts=[asymptote,P("Write down the "+M("y")+"-intercept.",1,ans.int(y0),"Read where the curve meets the vertical axis.")];
      if(level===2){
        stem="Consider the function "+M("f(x)="+formE(A,1,b,k))+".";
        parts=[P("The equation of the horizontal asymptote is "+M("y=q")+". Write down the value of "+M("q")+".",1,ans.int(k),"The exponential term tends to zero at one end of the graph."),paper(2)];
      }
      if(level===3){
        stem+=" The function has the form "+M("f(x)=k+Ab^x")+" with "+M("b>0")+".";
        parts=[asymptote,P("Find the value of "+M("A")+".",2,ans.int(A),"At "+M("x=0")+", the power is one. Subtract $k$ from the $y$-intercept."),factor];
      }
      if(level===4){
        const e=r.int(1,2),j=dec?g**e:1/g**e,num=j>=1?A*j:A,den=j>=1?1:g**e;
        stem="Consider the function "+M("f(x)="+formE(A,1,b,k))+".";
        parts=[P("Find the exact value of "+M("f("+fmt.num(-e)+")")+".",2,ans.frac(k*den+num,den),"Substitute the input. A negative power is the reciprocal of the positive power."),
          P("The equation of the horizontal asymptote is "+M("y=q")+". Write down the value of "+M("q")+".",1,ans.int(k),"The exponential term tends to zero at one end of the graph, so only the constant term is left."),
          paper(3)];
        return {stem,parts,params:{g,dec,b,k,c,A,y0,y1,y2,e}};
      }
      if(level===5){
        stem+=" The horizontal asymptote is not shown. The function has the form "+M("f(x)=k+Ab^x")+" with "+M("b>0")+" and "+M("b\\ne 1")+".";
        parts=[
          P("Find the exact value of "+M("b")+".",3,ans.frac(dec?1:g,dec?g:1),
            "Subtract consecutive $y$-values. The constant $k$ cancels, and the difference between the last two values is $b$ times the difference between the first two.",
            M("b="+frac(y2-y1,y1-y0))+"."),
          P("Find the value of "+M("A")+".",2,ans.int(A),"Subtract the first two equations to get "+M("f(1)-f(0)=A(b-1)")+"."),
          P("The equation of the horizontal asymptote is "+M("y=k")+". Find the value of "+M("k")+".",1,ans.int(k),"Since "+M("f(0)=k+A")+", subtract "+M("A")+" from "+M("f(0)")+"."),
          P("Find the exact value of "+M("f(-1)")+".",2,ans.frac(dec?k+A*g:k*g+A,dec?1:g),"Substitute $x=-1$ into your equation. The power is the reciprocal of $b$.")];
      }
      return {stem,parts,graph:representation==="graph"?graph:undefined,params:{g,dec,b,k,c,A,y0,y1,y2}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
