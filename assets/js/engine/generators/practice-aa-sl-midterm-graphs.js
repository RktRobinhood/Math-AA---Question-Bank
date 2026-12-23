/* Original AA SL classroom review: two drawn functions and parameter discriminants. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=s=>"$"+s+"$", F=n=>M(fmt.num(n));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const X=[0,1,2,3,4,5,6];
  const vals=(start,steps)=>steps.reduce((a,d)=>[...a,a.at(-1)+d],[start]);
  const choose=(rng,n)=>rng.pick(n);
  function graphCase(rng,level){
    const f=vals(rng.int(0,1),rng.shuffle([1,1,1,1,2,2]));
    const g=vals(rng.int(0,1),rng.shuffle([1,1,1,1,2,2])).reverse();
    const eligible=X.filter(x=>f[x]>=1&&f[x]<=5);
    const a=choose(rng,eligible);
    const b=choose(rng,X.filter(x=>x!==a&&x!==g[a]&&g[x]!==a&&x>=1&&x<=5&&((level!==2&&level!==4)||x!==f[a])));
    const multi=X.filter(x=>x>=1&&x<=5&&f[x]>=1&&f[x]<=5&&g[f[x]]!==x&&x!==a);
    const c=multi.length?choose(rng,multi):choose(rng,X.filter(x=>x>=1&&x<=5&&f[x]>=1&&f[x]<=5&&(level===1||level===2||x!==a)));
    const pts=vs=>X.map(x=>[x,vs[x]]);
    const points=[...pts(f),...pts(g)].filter(([x,y],i,all)=>all.findIndex(p=>p[0]===x&&p[1]===y)===i);
    const list=vs=>X.map(x=>"("+x+", "+vs[x]+")").join(", ");
    const graph={x:[-.7,6.7],y:[-.7,10],xStep:1,yStep:1,xLabel:"x",yLabel:"y",compact:true,
      functions:[{fn:{type:"pwl",points:pts(f)},domain:[0,6]},{fn:{type:"pwl",points:pts(g)},domain:[0,6],dashed:true}],
      points:points.map(([x,y])=>({x,y})),
      alt:"Two graphs with integer marked coordinates, joined by straight segments. Solid f: "+list(f)+". Dashed g: "+list(g)+"."};
    return {f,g,a,b,c,graph};
  }
  const graphRead=(n,x,y)=>"On the "+(n==="f"?"solid":"dashed")+" graph, "+M(n+"("+x+")="+y)+".";
  const inverse=(n,x,y)=>"Read from output "+F(y)+" back to input "+F(x)+", so "+M(n+"^{-1}("+y+")="+x)+".";
  const composition=(x,y,z)=>[graphRead("f",x,y),graphRead("g",y,z),M("(g\\circ f)("+x+")="+z)+"."];
  const rev=(c,u,v)=>[inverse("g",u,v),inverse("f",c,u)];
  const graphModes=[
    ["read-one-value",1,"Read a value from the correct graph"],
    ["chain-two-graphs",2,"Read a composite value and undo one graph"],
    ["reverse-the-two-stage-converter",3,"Evaluate a composite function and solve for its input"],
    ["check-a-recorded-pair",4,"Use two graphs to work forwards and backwards"],
    ["choose-inputs-for-an-output-band",5,"Find the inputs that keep a composite function in a given range"]
  ];
  for(const [unknown,level,title] of graphModes)register({
    type:"fn-midterm-graph-converter",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus:["2.5","2.3"],
    skills:level===1?["SL2.3.read-graph","SL2.2.inverse-undo"]:["SL2.3.read-graph","SL2.5.composite-value"],unknown,representation:"graph",
    levels:[level],calculator:false,format:"value",title,situationKey:"paired-converter-graphs",
    build({rng}){
      const {f,g,a,b,c,graph}=graphCase(rng,level);
      const u=f[c],v=g[u],w=g[b], forward=g[f[a]];
      const span=level===5?rng.pick([1,2]):2;
      const bound=rng.pick([1,2,3].filter(x=>f[x+span]<=6));
      const upper=bound+span;
      const get=P("Write down "+M("f("+a+")")+".",1,ans.int(f[a]),graphRead("f",a,f[a]));
      const chain=P("Find "+M("(g\\circ f)("+a+")")+".",2,ans.int(forward),...composition(a,f[a],forward));
      const undo=P("Find "+M("g^{-1}("+w+")")+".",2,ans.int(b),inverse("g",b,w));
      const back=P("Find the value of "+M("x")+" for which "+M("(g\\circ f)(x)="+v)+".",3,ans.int(c),...rev(c,u,v),
        "The value of "+M("x")+" is "+F(c)+".");
      const stem="The diagram shows the graphs of "+M("y=f(x)")+" (solid line) and "+M("y=g(x)")+" (dashed line), each for "+M("0\\le x\\le 6")+". All marked points have integer coordinates.";
      const bandLow=g[f[upper]],bandHigh=g[f[bound]];
      let parts;
      if(level===1)parts=[get,P("Write down "+M("g^{-1}("+w+")")+".",1,ans.int(b),inverse("g",b,w))];
      if(level===2)parts=[chain,undo];
      if(level===3)parts=[get,chain,back];
      if(level===4)parts=[chain,undo,back];
      if(level===5)parts=[chain,back,
        P("Find the smallest integer value of "+M("x")+" for which "+M("(g\\circ f)(x)")+" is at least "+F(bandLow)+" and at most "+F(bandHigh)+".",2,ans.int(bound),
          "Work backwards from the greatest allowed value of "+M("(g\\circ f)(x)")+".",...rev(bound,f[bound],bandHigh),
          "The composite function decreases, because "+M("f")+" is increasing and "+M("g")+" is decreasing."),
        P("Find the greatest integer value of "+M("x")+" for which "+M("(g\\circ f)(x)")+" is in this range.",2,ans.int(upper),"Work backwards from the least allowed value of "+M("(g\\circ f)(x)")+".",...rev(upper,f[upper],bandLow),"The values of "+M("x")+" at both ends of the range are included.")];
      const out={params:{f,g,a,b,c,bound},graph,stem,parts};
      return out;
    }
  });

  function discCase(rng,level){
    let m=rng.int(2,7),s=rng.int(2,6);
    if(level===5&&rng.int(0,2)===0){[m,s]=rng.pick([[8,4],[9,3]]);}
    const n=rng.int(8,13),lo=m-s,hi=m+s;
    const A=rng.pick([1,2,3]),B=rng.pick([1,2]),k=rng.int(-4,8);
    const c0=s*s-m*m;
    return {m,s,n,lo,hi,A,B,k,c0};
  }
  const dModes=[
    ["identify-the-parameter-coefficient",1,"Distinguish a coefficient from a parameter"],
    ["substitute-before-the-discriminant",2,"Find the discriminant at a given parameter"],
    ["find-both-repeated-root-settings",3,"Solve the quadratic inside the discriminant"],
    ["count-integer-parameter-settings",4,"Find all settings with fewer than two intersections"],
    ["count-positive-intersections",5,"Distinguish two real intersections from two positive ones"]
  ];
  for(const [unknown,level,title] of dModes)register({
    type:"fn-midterm-parameter-parabolas",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus:["2.7"],
    skills:["SL2.7.discriminant","SL2.7.discriminant-parameter"],unknown,representation:"equation",levels:[level],
    calculator:false,format:"value",title,situationKey:"parabola-setting-contact",
    build({rng}){
      const {m,s,n,lo,hi,A,B,k,c0}=discCase(rng,level);
      const C=fmt.lin(2*m,c0,"k"), bc=fmt.lin(-2,B,"k"), cc=fmt.lin(2*m,c0+A,"k");
      const numeralC=2*m*k+c0, D=4*((k-m)**2-s*s);
      const stem="Consider the equation "+M("x^2-2kx+"+(C[0]==="-"?"(" + C + ")":C)+"=0")+", where "+M("k")+" is a real constant.";
      const expanded=fmt.poly([1,-2*m,-c0],"k");
      const identity=M("\\frac{\\Delta}{4}=k^2-"+("(" + C + ")")+"="+expanded);
      const factor=M("\\frac{\\Delta}{4}="+fmt.factor(lo,"k")+fmt.factor(hi,"k"));
      const low=P("Find the smaller value of "+M("k")+" for which the equation has exactly one distinct real root.",3,ans.int(lo),
        "Exactly one distinct real root means a repeated root, so "+M("\\Delta=0")+".",identity,factor);
      const high=P("Find the larger value of "+M("k")+" for which the equation has exactly one distinct real root.",2,ans.int(hi),factor,
        "Set both factors to zero. The larger value is "+F(hi)+".");
      let parts, stem2=stem;
      if(level===1)parts=[P("For "+M("k="+k)+", write down the coefficient of "+M("x")+".",1,ans.int(-2*k),
        "The coefficient is the number multiplying "+M("x")+". It is "+M("-2k")+" before substitution.")];
      if(level===2)parts=[
        P("For "+M("k="+k)+", find the constant term (the term with no "+M("x")+").",1,ans.int(numeralC),
          M(C)+" is equal to "+F(numeralC)+" for this value of "+M("k")+"."),
        P("For the same value of "+M("k")+", find the discriminant.",2,ans.int(D),M("b^2-4ac="+fmt.paren(-2*k)+"^2-4(1)"+fmt.paren(numeralC)+"="+D)+".")];
      if(level===3)parts=[low,high];
      if(level===4)parts=[low,high,
        P("Find the number of integer values of "+M("k")+" for which the equation has fewer than two distinct real roots.",2,ans.int(2*s+1),
          "The discriminant must be zero or negative, so "+M(lo+"\\le k\\le "+hi)+".",
          "Counting both ends gives "+F(hi-lo+1)+" values.")];
      if(level===5){
        const zeroAt=-c0/(2*m),lower=Math.floor(zeroAt)+1,positive=[];
        for(let i=-n;i<=n+hi;i++)if(i<lo||i>hi)if(i>0&&i>=lower)positive.push(i);
        const count=positive.length;
        const intersection=P("When "+M("k="+k)+", the "+M("x")+"-coordinates of the points where the parabola "+M("y=x^2+"+("(" + bc + ")")+"x+"+(cc[0]==="-"?"(" + cc + ")":cc))+" meets the line "+M("y="+fmt.lin(B,A))+" satisfy an equation of the form "+M("x^2+px+q=0")+". Find the value of "+M("p")+".",1,ans.int(-2*k),
          "Set the two expressions for "+M("y")+" equal and subtract "+M(fmt.lin(B,A))+" from both sides. The term in "+M("x")+" is then "+M("-2kx")+".",
          "For this value of "+M("k")+", the coefficient is "+F(-2*k)+".");
        stem2+=" Only integer values of "+M("k")+" from "+F(-n)+" to "+F(n+hi)+", inclusive, are considered.";
        parts=[intersection,low,high,
          P("Find the number of these values of "+M("k")+" for which the equation has two distinct positive real roots. A root equal to zero is not positive.",3,ans.int(count),
            factor,"Two distinct real roots require "+M("k<"+lo+"\\quad\\text{or}\\quad k>"+hi)+".",
            "For an upward-opening parabola with two roots, both roots are positive exactly when its vertex is to the right of zero and its value at zero is positive. The vertex is at "+M("x=k")+" and its value at zero is "+M(C)+".",
            "For integer values of "+M("k")+", both of these conditions hold when "+M("k\\ge "+Math.max(1,lower))+".",
            ...(Number.isInteger(zeroAt)&&zeroAt>0&&(zeroAt<lo||zeroAt>hi)?["At "+M("k="+zeroAt)+", the constant term is zero. One root is zero, so this value is excluded."]:[]),
            "Count the integers in the given range that satisfy both conditions: "+F(count)+".")];
      }
      return {params:{m,s,n,A,B,k,c0},stem:stem2,parts};
    }
  });
})(typeof window==="undefined"?globalThis:window);
