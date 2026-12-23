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
        alt:"A rising logarithmic readback curve. Dashed vertical asymptote x = "+k+". Marked points: "+coords(ps)+"."};
    }
    return {x:[h-4,h+4],xLabel:"t",y:[k-2,k+b*b+2],xStep:1,yStep:1,compact:true,
      points:p,asymptotes:[{y:k}],functions:[{fn:{type:"exp",b,h,k}}],
      alt:"A rising exponential chart. Dashed horizontal asymptote y = "+k+". Marked points: "+coords(p)+"."};
  }
  const modes=[
    ["read-the-growth-chart",1,false,"Read an output and an asymptote from a growth graph"],
    ["read-the-log-chart",1,true,"Read an output and an asymptote from a log graph"],
    ["reverse-a-marked-reading",2,false,"Use a growth graph to read an inverse value"],
    ["read-back-a-log-setting",2,true,"Use a log graph in both directions"],
    ["recover-a-growth-rule",3,false,"Recover the base and verify an unseen output"],
    ["recover-a-log-rule",3,true,"Recover a logarithmic rule from its graph"],
    ["choose-the-first-calibrated-setting",4,false,"Read a chart and use logs to find the first allowed setting"],
    ["limit-the-next-step-increase",5,false,"Find settings that meet two exponential constraints"]
  ];
  for(const [unknown,level,log,title] of modes)register({
    type:"fn-midterm-growth-readback",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],
    syllabus:level>=4?["2.9","1.7"]:["2.9"],
    skills:level>=4?["SL2.9.find-parameters","SL1.7.solve-with-logs"]:log?["SL2.9.log-graph","SL2.9.exp-log-inverse"]:["SL2.9.exp-graph","SL2.9.exp-log-inverse"],
    unknown,representation:"graph",levels:[level],calculator:level>=4,format:"value",title,situationKey:"optical-density-readback-calibration",
    build({rng}){
      const b=rng.pick([2,3]),h=rng.int(1,8),k=rng.int(1,9),d=rng.pick([1,2]),u=h+d,w=k+b**d,j=rng.pick([1,2,3]),graph=view(b,h,k,log);
      const pointsText="The marked points and dashed asymptote can be read exactly from the grid.";
      const expStem="An optical scanner has a setting "+M("t")+". The growth chart shows its adjusted reading "+M("y=F(t)")+". "+pointsText;
      const logStem="A scanner uses its measured reading "+M("x")+" to calculate a setting "+M("H(x)")+". Its logarithmic readback graph is shown. "+pointsText;
      const K=P(log?"Write down the value of "+M("a")+" in the equation "+M("x=a")+" of the asymptote.":"Write down the value of "+M("k")+" in the equation "+M("y=k")+" of the asymptote.",1,ans.int(k),
        log?"Read the dashed vertical line at "+M("x="+k)+".":"Read the dashed horizontal line at "+M("y="+k)+".");
      const X=log?P("Write down "+M("H("+w+")")+".",1,ans.int(u),"At input "+V(w)+", the marked output is "+V(u)+"."):
        P("Write down "+M("F("+u+")")+".",1,ans.int(w),"At setting "+V(u)+", the marked output is "+V(w)+".");
      const Rev=log?P("Find the scanner reading "+M("x")+" for which "+M("H(x)="+(h+1))+".",2,ans.int(k+b),"Trace horizontally from the setting "+V(h+1)+", then down to the reading "+V(k+b)+"."):
        P("Find "+M("F^{-1}("+(k+1)+")")+".",2,ans.int(h),"Trace horizontally from the reading "+V(k+1)+", then down to the setting "+V(h)+".");
      const recoverExp=P("The model is "+M("F(t)=k+c^{"+fmt.lin(1,-h,"t")+"}")+", where "+M("c>1")+". Find "+M("c")+".",2,ans.int(b),
        "The plotted point at setting "+V(h+1)+" has output "+V(k+b)+". Subtract the baseline "+V(k)+" to get "+V(b)+".");
      const recoverLog=P("The readback has the form "+M("H(x)="+h+"+\\log_{c}(x-a)")+ " with "+M("c>1")+". Find "+M("c")+".",2,ans.int(b),
        "At the marked point "+M(fmt.point(k+b,h+1))+", the logarithm equals one. Therefore the base is the horizontal distance from the asymptote, "+V(b)+".");
      const extra=level===3?(log?P("Find the exact reading "+M("x")+" for which "+M("H(x)="+(h+3+j))+".",2,ans.int(k+b**(3+j)),
        "Subtract "+V(h)+" from the desired setting, then write the logarithmic equation as a power.",M("x="+k+"+"+b+"^{"+(3+j)+"}")+"."):
        P("Calculate the output at setting "+V(h+3+j)+", which is outside the part of the graph shown.",2,ans.int(k+b**(3+j)),M("F(t)="+k+"+"+B(b,h))+". Substitute that setting.")):null;
      let stem=log?logStem:expStem,parts;
      const u1=rng.pick([2,3,4]),u2=u1+rng.int(2,4),m1=rng.pick([1.25,1.5,1.75]),m2=rng.pick([1.25,1.5,1.75]);
      const minimum=k+m1*b**(u1-1),stepcap=(b-1)*m2*b**u2;
      if(level===1)parts=[X,K];
      if(level===2)parts=[X,Rev];
      if(level===3)parts=[K,log?recoverLog:recoverExp,extra];
      if(level===4){
        stem+=" The scanner is adjusted only at whole-number settings. It needs a reading of at least "+V(minimum)+".";
        const at=inverse(minimum,b,h,k);
        parts=[K,recoverExp,
          P("Find the setting at which the reading equals the minimum. Give your answer to three significant figures.",2,ans.sf(at),
            M("t="+h+"+\\frac{\\ln("+fmt.num(minimum-k)+")}{\\ln("+b+")}")+"."),
          P("Find the smallest permitted whole-number setting.",1,ans.int(h+u1),"Use the first integer above the unrounded equality setting: "+V(h+u1)+".")];
      }
      if(level===5){
        stem+=" The scanner allows any whole-number setting. To make a readable capture, its adjusted reading at that setting must be at least "+V(minimum)+". For a smooth adjustment, increasing the setting by exactly one must increase the reading by no more than "+V(stepcap)+".";
        const at=inverse(minimum,b,h,k),last=h+Math.log(stepcap/(b-1))/Math.log(b);
        parts=[K,recoverExp,
          P("Find the lowest real setting allowed by the readability rule, to three significant figures.",2,ans.sf(at),
            "Set "+M("F(t)="+fmt.num(minimum))+" and isolate the power before taking logs.",M("t="+h+"+\\frac{\\ln("+fmt.num(minimum-k)+")}{\\ln("+b+")}")+"."),
          P("Find the greatest real setting allowed by the smooth adjustment rule, to three significant figures.",3,ans.sf(last),
            "The amount of change for one step is "+M("F(t+1)-F(t)="+(b===2?"":(b-1)+"\\times ")+B(b,h))+". The constant baseline cancels.",
            "Set the change equal to "+V(stepcap)+" and solve for the upper boundary."),
          P("How many whole-number settings satisfy both rules?",1,ans.int(u2-u1+1),
            "Use the unrounded limits. The permitted integers go from "+V(h+u1)+" to "+V(h+u2)+", inclusive.")];
      }
      return {params:{b,h,k,d,u1,u2,minimum,stepcap,log,j},graph,stem,parts};
    }
  });
})(typeof window==="undefined"?globalThis:window);
