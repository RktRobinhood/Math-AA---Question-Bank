/* AA SL 2.8: graph-first reciprocal calibration and operating windows. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const shifted=(h)=>fmt.lin(1,-h);
  const xline=h=>M("x="+h), yline=k=>M("y="+k);
  const formula=(a,h,k)=>fmt.num(k)+(a<0?"-":"+")+"\\dfrac{"+Math.abs(a)+"}{"+shifted(h)+"}";
  const lowGraph=(a,h,k,x0)=>{
    const y0=k+a/(x0-h);
    const fn={type:"rational",num:[a-k*h,k],den:[-h,1]};
    return {x:[h-4,h+10],y:[k-3.5,k+a/2+2.5],xStep:1,yStep:1,compact:true,functions:[{fn}],asymptotes:[{x:h},{y:k}],
      points:[{x:x0,y:y0}],alt:"A reciprocal curve with dashed vertical asymptote x = "+h+", dashed horizontal asymptote y = "+k+", and a marked point ("+x0+", "+y0+")."};
  };
  const lower=[
    ["read-the-calibration-asymptotes",1,"Read the asymptotes from a reciprocal graph"],
    ["recover-scale-from-one-point",2,"Use one plotted point to recover the scale"],
    ["reconstruct-the-rational-curve",3,"Recover a rational function and find its intercept"],
    ["set-the-first-safe-whole-number",4,"Reconstruct a calibration and apply an operating limit"]
  ];
  for(const [unknown,level,title] of lower)register({
    type:"fn-midterm-reciprocal-calibration",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus:["2.8"],
    skills:["SL2.8.asymptotes","SL2.8.transformed-reciprocal"],unknown,representation:"graph",
    levels:[level],calculator:false,format:"value",title,situationKey:"reciprocal-calibration-graph",
    build({rng}){
      const h=rng.int(-3,4),k=rng.int(2,7),a=rng.pick([4,6,8,10,12,14]),d=rng.pick([2,4,6].filter(v=>a%v===0)),x0=h+d,y0=k+a/d;
      const span=rng.int(5,8),t=span+rng.pick([.25,.5,.75]),target=k+a/t;
      const findH=P("Write down the value of "+M("h")+".",1,ans.int(h),"The vertical asymptote is "+xline(h)+".");
      const findK=P("Write down the value of "+M("k")+".",1,ans.int(k),"The horizontal asymptote is "+yline(k)+".");
      const findA=P("Find the value of "+M("a")+".",level===2?1:2,ans.int(a),
        "Read the marked point "+M(fmt.point(x0,y0))+" and substitute into the model.",
        M(y0+"="+k+"+\\dfrac{a}{"+(x0-h)+"}")+".",
        M(y0+"-"+k+"=\\dfrac{a}{"+(x0-h)+"}")+".",
        M("a="+fmt.paren(y0-k)+fmt.paren(x0-h)+"="+a)+".");
      const noContext="The graph of "+M("f(x)=k+\\dfrac{a}{x-h}")+" is shown. Both dashed asymptotes and the marked point can be read exactly from the grid.";
      const stem=level===4?noContext+" A controller uses the branch to the right of the vertical asymptote. It can choose only whole-number settings. Its output must be less than "+M("k+\\dfrac{a}{"+fmt.num(t)+"}")+".":noContext;
      const last=level===4?P("Find the smallest setting that meets the output limit.",3,ans.int(h+span+1),
        "On the permitted branch "+M("x>h")+". The output decreases as the setting increases.",
        "Equality with the limiting output gives "+M("x-h="+fmt.num(t))+".",
        "Choose the first whole number strictly above "+F(h+t)+": "+F(h+span+1)+"."):
        P("Find the "+M("x")+"-intercept. Give its "+M("x")+"-coordinate as an exact number.",3,ans.frac(h*k-a,k),
          M("f(x)="+formula(a,h,k))+".","For an intercept solve "+M("f(x)=0")+".",
          M("\\dfrac{"+a+"}{"+shifted(h)+"}="+(-k))+".",
          M(shifted(h)+"=-\\dfrac{"+a+"}{"+k+"}")+".",
          M("x="+fmt.num(h)+"-\\dfrac{"+a+"}{"+k+"}="+fmt.frac(h*k-a,k))+".");
      return {params:{h,k,a,d,x0,y0,t,target},stem,graph:lowGraph(a,h,k,x0),parts:level===1?[findH,findK]:level===2?[findH,findK,findA]:[findH,findK,findA,last]};
    }
  });
  register({
    type:"fn-midterm-reciprocal-calibration",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus:["2.8","2.7"],
    skills:["SL2.8.rational-equation","SL2.7.inequality"],unknown:"two-safe-calibration-windows",representation:"graph",
    levels:[5],calculator:false,format:"value",title:"Compare two reciprocal models on the allowed interval",situationKey:"two-reciprocal-operating-windows",
    build({rng}){
      const p=rng.int(0,4),e=rng.int(2,4),q=p+e,R=q+rng.int(2,3),S=R+rng.int(4,6),C=rng.int(10,18);
      const a=-(p-R)*(p-S),b=-(q-R)*(q-S),lo=q+1,hi=S+2,L=C-(S-p),U=C-(R-p);
      const f=x=>C+a/(x-p),g=x=>C-e+b/(x-q);
      const asFn=(h,k,s)=>({type:"rational",num:[s-h*k,k],den:[-h,1]});
      const graph={x:[lo-1,hi+1],y:[Math.floor(Math.min(f(lo),g(lo)))-.5,Math.ceil(Math.max(f(hi),g(hi)))+1.5],xStep:1,yStep:2,compact:true,
        functions:[{fn:asFn(p,C,a),domain:[lo,hi]},{fn:asFn(q,C-e,b),domain:[lo,hi],dashed:true}],
        points:[{x:R,y:L},{x:S,y:U}],alt:"The solid graph of f and dashed graph of g meet at the marked points ("+R+", "+L+") and ("+S+", "+U+"). Operating interval: "+lo+" through "+hi+" inclusive."};
      const stem="A controller can use either of two calibrations. Its output is shown by the solid graph for "+M("f")+" and the dashed graph for "+M("g")+". The controller permits "+M(lo+"\\le x\\le "+hi)+". The two marked intersections have integer coordinates.";
      const qpoly=M(fmt.factor(R)+fmt.factor(S));
      return {params:{p,q,R,S,C,a,b,lo,hi},graph,stem,parts:[
        P("Read the smaller input where the outputs match.",1,ans.int(R),"Read the left marked intersection: "+xline(R)+"."),
        P("Read the larger input where the outputs match.",1,ans.int(S),"Read the right marked intersection: "+xline(S)+"."),
        P("The two formulas are "+M("f(x)="+formula(a,p,C))+" and "+M("g(x)="+formula(b,q,C-e))+". Evaluate "+M("f("+lo+")-g("+lo+")")+" exactly.",2,ans.frac(e*(lo-R)*(lo-S),(lo-p)*(lo-q)),"Substitute the lower endpoint into both formulas and subtract."),
        P("The controller uses only integer settings. How many permitted settings have "+M("f(x)\\ge g(x)")+"?",4,ans.int(R-lo+1+hi-S+1),
          "Both denominators are positive on the operating interval. Clearing them in "+M("f(x)-g(x)")+" gives "+F(e)+" times "+qpoly+".",
          "The product is non-negative to the left of the first crossing and to the right of the second, including both crossings.",
          "Intersect those windows with the operating interval, then count "+F(R-lo+1)+" integers in the first and "+F(hi-S+1)+" in the second.")
      ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
