/* AA SL: read a graph of the discriminant, then compare actual roots. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const modes=[
    ["read-the-discriminant-plot",1,"Read a zero and a negative discriminant"],
    ["infer-the-number-of-intersections",2,"Use the sign of a plotted discriminant to count intersections"],
    ["count-settings-by-root-count",3,"Count values of k by the sign of the discriminant"],
    ["recover-a-discriminant-model",4,"Reconstruct the discriminant from the plot"],
    ["enforce-a-minimum-intersection-gap",5,"Use the discriminant to find when two roots are far enough apart"]
  ];
  for(const [unknown,level,title] of modes)register({
    type:"fn-midterm-discriminant-plot",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],
    syllabus:["2.7"],skills:["SL2.7.discriminant","SL2.7.discriminant-parameter"],
    unknown,representation:"graph",levels:[level],calculator:false,format:"value",title,
    situationKey:"light-beam-track-discriminant",
    build({rng}){
      const m=rng.int(6,10),s=rng.int(2,4),g=rng.int(2,5);
      const a=rng.int(1,3),b=rng.int(1,3),lo=m-s,hi=m+s,L=lo-a,U=hi+b;
      const side=rng.pick([-1,1]),edge=side===-1?lo:hi;
      const D=k=>(k-m)**2-s*s;
      const graph={x:[lo-1.6,hi+1.6],y:[-s*s-s,2*s+3],xLabel:"k",yLabel:"D",xStep:1,yStep:s,compact:true,
        functions:[{fn:{type:"poly",coeffs:[m*m-s*s,-2*m,1]},domain:[lo-1.25,hi+1.25]}],
        points:[{x:lo,y:0},{x:m,y:-s*s},{x:hi,y:0}],
        alt:"Graph of D against k. The upward-opening curve has marked zeros at ("+lo+", 0) and ("+hi+", 0), and a marked minimum at ("+m+", "+(-s*s)+"). It lies below the horizontal axis between the zeros and above it on the visible portions outside them."};
      let stem="The equation of a straight line depends on a real constant "+M("k")+". The "+M("x")+"-coordinates of the points where the line meets a given curve are the real solutions of a quadratic equation in "+M("x")+". The graph shows the discriminant "+M("D")+" of this equation against "+M("k")+".";
      const read=P("Write down the value of "+M("D")+" when "+M("k="+m)+".",1,ans.int(-s*s),
        "The marked minimum is at "+M(fmt.point(m,-s*s))+". Its vertical coordinate gives "+M("D")+".");
      const zero=P("Write down the "+(side===-1?"smaller":"larger")+" value of "+M("k")+" for which "+M("D=0")+".",1,ans.int(edge),
        "Read the "+(side===-1?"left":"right")+" crossing of the horizontal axis.");
      const at=(k,n,reason)=>P("Write down the number of points where the line meets the curve when "+M("k="+k)+".",1,ans.int(n),reason);
      const atSetting=k=>{
        const sign=Math.sign(D(k));
        if(sign<0)return at(k,0,"The plotted point is below the horizontal axis, so "+M("D<0")+" and there are no real solutions.");
        if(sign===0)return at(k,1,"The graph is on the horizontal axis, so "+M("D=0")+" and the repeated root gives one point.");
        return at(k,2,"The graph is above the horizontal axis, so "+M("D>0")+" and there are two distinct real roots.");
      };
      const window=" The value of "+M("k")+" can be any whole number from "+F(L)+" to "+F(U)+", inclusive.";
      const form=M("D(k)="+fmt.factor(lo,"k")+fmt.factor(hi,"k"));
      const model=" The discriminant is a quadratic function of "+M("k")+" with leading coefficient "+F(1)+".";
      let parts,settings;
      if(level===1)parts=[zero,read];
      if(level===2){
        const shown=[lo-1,lo,m-1,m,m+1,hi,hi+1];
        settings=Array.from({length:3},()=>shown.splice(rng.int(0,shown.length-1),1)[0]);
        parts=settings.map(atSetting);
      }
      if(level===3){
        stem+=window;
        parts=[zero,P("For how many of these values of "+M("k")+" does the line not meet the curve?",2,ans.int(2*s-1),
          "The graph is below the horizontal axis strictly between its two zeros.",M(lo+"<k<"+hi)+" contains "+F(2*s-1)+" whole numbers."),
          P("For how many of these values of "+M("k")+" does the line meet the curve at two distinct points?",2,ans.int(a+b),
            "Count the given whole numbers smaller than "+F(lo)+" or larger than "+F(hi)+".",
            "The two zeros do not count: they give one point each.")];
      }
      const kCheck=side===-1?lo-a-2:hi+b+2;
      if(level===4){
        stem+=model;
        parts=[zero,P("The discriminant can be written as "+M("D(k)=k^2+bk+c")+". Find the value of "+M("b")+".",2,ans.int(-2*m),
          "Read both zeros and use the leading coefficient to obtain "+form+".",M("b=-("+lo+"+"+hi+")="+(-2*m))+"."),
          P("Hence find the value of "+M("D("+kCheck+")")+".",2,ans.int(D(kCheck)),
            "Substitute in "+form+".",M("D("+kCheck+")="+fmt.num(D(kCheck)))+".")];
      }
      const t=Math.ceil(Math.sqrt(s*s+g*g)-1e-10);
      if(level===5){
        stem+=model+window+" For each value of "+M("k")+", the quadratic equation in "+M("x")+" also has leading coefficient "+F(1)+".";
        parts=[zero,P("The discriminant can be written as "+M("D(k)=k^2+bk+c")+". Find the value of "+M("b")+".",2,ans.int(-2*m),
          "Read the two zeros on the graph. Then "+form+" gives "+M("b="+(-2*m))+"."),
          P("The line meets the curve at two points whose "+M("x")+"-coordinates differ by at least "+F(g)+". Find the least possible value of "+M("D")+".",2,ans.int(g*g),
            "The leading coefficient is "+F(1)+", so the quadratic formula gives a difference between the two solutions of "+M("\\sqrt D")+".",
            M("\\sqrt D\\ge "+g+"\\iff D\\ge "+g*g)+"."),
          P("For how many of the given values of "+M("k")+" do the "+M("x")+"-coordinates of the two points differ by at least "+F(g)+"?",3,
            ans.int(Math.max(0,m-t-L+1)+Math.max(0,U-(m+t)+1)),
            "Using the graph's two zeros and its midpoint, "+M("D(k)=(k-"+m+")^2-"+s*s)+".",
            M("(k-"+m+")^2\\ge "+(s*s+g*g))+" gives the whole numbers "+M("k\\le "+(m-t))+" or "+M("k\\ge "+(m+t))+".",
            "Keep only values from "+F(L)+" through "+F(U)+", including both limits.")];
      }
      return {params:{m,s,g,a,b,L,U,lo,hi,side,kCheck,settings},graph,stem,parts};
    }
  });
})(typeof window==="undefined"?globalThis:window);
