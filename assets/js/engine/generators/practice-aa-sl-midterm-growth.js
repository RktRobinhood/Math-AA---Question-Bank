/* AA SL midterm visual practice: growth chart and logarithmic readback. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, V=n=>M(fmt.num(n));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const B=(b,h)=>String(b)+"^{"+fmt.lin(1,-h,"t")+"}";
  const inverse=(v,b,h,k)=>h+Math.log(v-k)/Math.log(b);
  const pts=(b,h,k)=>[0,1,2].map(n=>({x:h+n,y:k+b**n}));
  const coords=ps=>ps.map(p=>"("+p.x+", "+p.y+")").join(", ");
  function view(b,h,k,log){
    const p=pts(b,h,k);
    if(log){
      const ps=p.map(({x,y})=>({x:y,y:x}));
      return {x:[k-2,k+b*b+2],y:[h-4,h+4],xStep:1,yStep:1,compact:true,
        points:ps,asymptotes:[{x:k}],functions:[{fn:{type:"log",base:b,h:k,k:h}}],
        alt:"An increasing logarithmic curve. Dashed vertical asymptote x = "+k+". Marked points: "+coords(ps)+"."};
    }
    return {x:[h-4,h+4],xLabel:"t",y:[k-2,k+b*b+2],xStep:1,yStep:1,compact:true,
      points:p,asymptotes:[{y:k}],functions:[{fn:{type:"exp",b,h,k}}],
      alt:"An increasing exponential curve. Dashed horizontal asymptote y = "+k+". Marked points: "+coords(p)+"."};
  }
  const modes=[
    ["read-the-growth-chart",1,false,"Read a value and an asymptote from an exponential graph"],
    ["read-the-log-chart",1,true,"Read a value and an asymptote from a logarithmic graph"],
    ["reverse-a-marked-reading",2,false,"Use an exponential graph to read an inverse value"],
    ["read-back-a-log-setting",2,true,"Use a logarithmic graph in both directions"],
    ["recover-a-growth-rule",3,false,"Find the base of an exponential function and use the function"],
    ["recover-a-log-rule",3,true,"Find the base of a logarithmic function and use the function"],
    ["choose-the-first-calibrated-setting",4,false,"Use logarithms to find the smallest suitable setting"],
    ["limit-the-next-step-increase",5,false,"Find settings that meet two exponential conditions"]
  ];
  for(const [unknown,level,log,title] of modes)register({
    type:"fn-midterm-growth-readback",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],
    syllabus:level>=4?["2.9","1.7"]:["2.9"],
    skills:level>=4?["SL2.9.find-parameters","SL1.7.solve-with-logs"]:log?["SL2.9.log-graph","SL2.9.exp-log-inverse"]:["SL2.9.exp-graph","SL2.9.exp-log-inverse"],
    unknown,representation:"graph",levels:[level],calculator:level>=4,format:"value",title,situationKey:"optical-density-readback-calibration",
    build({rng}){
      const b=rng.pick([2,3]),h=rng.int(1,8),k=rng.int(1,9),d=rng.pick([1,2]),u=h+d,w=k+b**d,j=rng.pick([1,2,3]),graph=view(b,h,k,log);
      const pointsText="The coordinates of the marked points are integers and the dashed line is an asymptote.";
      const expStem="When an optical scanner is at setting "+M("t")+", its reading is "+M("F(t)")+". The graph of "+M("y=F(t)")+" is shown. "+pointsText;
      const logStem="When the reading of an optical scanner is "+M("x")+", its setting is "+M("H(x)")+". The graph of "+M("y=H(x)")+" is shown. "+pointsText;
      const K=P(log?"Write down the value of "+M("a")+" in the equation "+M("x=a")+" of the asymptote.":"Write down the value of "+M("k")+" in the equation "+M("y=k")+" of the asymptote.",1,ans.int(k),
        log?"Read the dashed vertical line at "+M("x="+k)+".":"Read the dashed horizontal line at "+M("y="+k)+".");
      const X=log?P("Write down "+M("H("+w+")")+".",1,ans.int(u),"The point "+M(fmt.point(w,u))+" is marked on the graph."):
        P("Write down "+M("F("+u+")")+".",1,ans.int(w),"The point "+M(fmt.point(u,w))+" is marked on the graph.");
      const Rev=log?P("Find the value of "+M("x")+" for which "+M("H(x)="+(h+1))+".",2,ans.int(k+b),"Trace horizontally from the setting "+V(h+1)+", then down to the reading "+V(k+b)+"."):
        P("Find "+M("F^{-1}("+(k+1)+")")+".",2,ans.int(h),"Trace horizontally from the reading "+V(k+1)+", then down to the setting "+V(h)+".");
      const recoverExp=P("The function has the form "+M("F(t)=k+c^{"+fmt.lin(1,-h,"t")+"}")+", where "+M("c>1")+". Find the value of "+M("c")+".",2,ans.int(b),
        "The plotted point at setting "+V(h+1)+" has reading "+V(k+b)+". Subtract "+M("k="+k)+" to get "+V(b)+".");
      const recoverLog=P("The function has the form "+M("H(x)="+h+"+\\log_{c}(x-a)")+ ", where "+M("c>1")+". Find the value of "+M("c")+".",2,ans.int(b),
        "At the marked point "+M(fmt.point(k+b,h+1))+", the logarithm equals one. Therefore the base is the horizontal distance from the asymptote, "+V(b)+".");
      const extra=level===3?(log?P("Find the exact value of "+M("x")+" for which "+M("H(x)="+(h+3+j))+".",2,ans.int(k+b**(3+j)),
        "Subtract "+V(h)+" from the given setting, then write the logarithmic equation as a power.",M("x="+k+"+"+b+"^{"+(3+j)+"}")+"."):
        P("Calculate "+M("F("+(h+3+j)+")")+". This value is not on the part of the graph shown.",2,ans.int(k+b**(3+j)),M("F(t)="+k+"+"+B(b,h))+". Substitute that setting.")):null;
      let stem=log?logStem:expStem,parts;
      const u1=rng.pick([2,3,4]),u2=u1+rng.int(2,4),m1=rng.pick([1.25,1.5,1.75]),m2=rng.pick([1.25,1.5,1.75]);
      const minimum=k+m1*b**(u1-1),stepcap=(b-1)*m2*b**u2;
      if(level===1)parts=[X,K];
      if(level===2)parts=[X,Rev];
      if(level===3)parts=[K,log?recoverLog:recoverExp,extra];
      if(level===4){
        stem+=" The scanner can only be set to whole numbers. The reading must be at least "+V(minimum)+".";
        const at=inverse(minimum,b,h,k);
        parts=[K,recoverExp,
          P("Solve "+M("F(t)="+fmt.num(minimum))+". Give your answer to three significant figures.",2,ans.sf(at),
            M("t="+h+"+\\frac{\\ln("+fmt.num(minimum-k)+")}{\\ln("+b+")}")+"."),
          P("Hence find the smallest whole-number setting for which the reading is at least "+V(minimum)+".",1,ans.int(h+u1),"Take the first integer above the unrounded solution: "+V(h+u1)+".")];
      }
      if(level===5){
        stem+=" The scanner can only be set to whole numbers. A setting "+M("t")+" is suitable if it meets two conditions: the reading "+M("F(t)")+" is at least "+V(minimum)+", and increasing the setting from "+M("t")+" to "+M("t+1")+" increases the reading by no more than "+V(stepcap)+".";
        const at=inverse(minimum,b,h,k),last=h+Math.log(stepcap/(b-1))/Math.log(b);
        parts=[K,recoverExp,
          P("Find the smallest real value of "+M("t")+" for which "+M("F(t)\\ge "+fmt.num(minimum))+". Give your answer to three significant figures.",2,ans.sf(at),
            "Set "+M("F(t)="+fmt.num(minimum))+" and isolate the power before taking logs.",M("t="+h+"+\\frac{\\ln("+fmt.num(minimum-k)+")}{\\ln("+b+")}")+"."),
          P("Find the greatest real value of "+M("t")+" for which "+M("F(t+1)-F(t)\\le "+fmt.num(stepcap))+". Give your answer to three significant figures.",3,ans.sf(last),
            "The increase in the reading is "+M("F(t+1)-F(t)="+(b===2?"":(b-1)+"\\times ")+B(b,h))+". The constant term cancels.",
            "Set this increase equal to "+V(stepcap)+" and solve for "+M("t")+"."),
          P("Find the number of suitable whole-number settings.",1,ans.int(u2-u1+1),
            "Use the unrounded limits. The suitable integers go from "+V(h+u1)+" to "+V(h+u2)+", inclusive.")];
      }
      return {params:{b,h,k,d,u1,u2,minimum,stepcap,log,j},graph,stem,parts};
    }
  });
})(typeof window==="undefined"?globalThis:window);
