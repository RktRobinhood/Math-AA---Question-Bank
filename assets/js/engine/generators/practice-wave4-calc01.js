/* Original Practice Wave 4: infer a parameter despite an unknown reporting window. */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans,fmt}=E;
  const F=(n,d=1)=>"$"+fmt.frac(n,d)+"$";
  const O=(value,text,why)=>({value,text,why});
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const choice=(r,items,id)=>ans.choice(r,items.find(o=>o.value===id),items.filter(o=>o.value!==id),items.length);
  const modes=["clipped","positive-both","endpoint","unclipped","short-impossible"];
  E.register({
    type:"t5-cw4-unknown-reporting-window",home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],
    syllabus:["5.3","5.2","2.2"],skills:["SL5.3.unknown-coefficients","SL5.2.increasing-decreasing-intervals","SL5.2.sign-at-point","SL2.2.domain"],
    unknown:"recover-coefficient-from-decrease-duration",representation:"words",format:"value",
    levels:[5],calculator:true,title:"Which reporting window fits the level record?",
    build({rng:r}){
      const mode=r.pick(modes),c=r.int(6,11),d=r.int(2,3),H=2*c**3;
      const aMax=c*c,end=2*c,short=c+d;
      const D=mode==="endpoint"?2*d:mode==="unclipped"?2*r.int(1,d-1):
        mode==="short-impossible"?2*r.int(Math.floor(short/2)+1,c):
        2*d+2*r.int(1,Math.floor((c-d-1)/2));
      const fullR=D<=end?D/2:null,shortR=D>short?null:D<=2*d?D/2:D-d;
      const fullA=fullR===null?null:aMax-fullR**2,shortA=shortR===null?null:aMax-shortR**2;
      const obs=mode==="clipped"?c+(fullR+shortR)/2:
        mode==="positive-both"?c+(shortR+c)/2:mode==="endpoint"?short+.5:
        mode==="unclipped"?short+1:null;
      const longRate=obs===null?null:(obs-c)**2-fullR**2,shortRate=obs===null?null:(obs-c)**2-shortR**2;
      const rising=mode==="clipped"?r.pick([true,false]):true,
        selected=obs===null?(fullA===null?"neither":"full"):(longRate>0)===rising&&(shortRate>0)===rising?"both":(longRate>0)===rising?"full":"short";
      const fullLabel="$[0,"+end+"]$",shortLabel="$[0,"+short+"]$";
      const model="The level of water in a tank at time $t$ minutes is modelled, in centimetres, by $L_a(t)="+fmt.group(H)+"+\\frac{t^3}{3}-"+c+"t^2+at$ for $0\\le t\\le "+end+"$, where $a$ is a constant and $0\\le a\\le "+aMax+"$. A report says that the level was strictly decreasing for a total of "+F(D)+" minutes, but it does not say which time interval was used. The interval was either the short interval "+shortLabel+" or the full interval "+fullLabel+".";
      const observation=obs===null?"":" A separate measurement shows that the level was "+(rising?"rising":"falling")+" at $t="+obs+"$.";
      const eq="$L_a'(t)=(t-"+c+")^2+a-"+aMax+"$";
      const reason="For a fixed $a$, set $s=\\sqrt{"+aMax+"-a}$. The level decreases exactly where the derivative is negative, between $"+c+"-s$ and $"+c+"+s$. Only the part of this that is inside the reported interval is counted.";
      const shortRule="In the short interval, the level decreases for $2s$ minutes if $s\\le "+d+"$ and for $"+d+"+s$ minutes otherwise. Both expressions increase as $s$ increases, so there is at most one solution. To check on a calculator, graph the derivative on this interval only and read where it is below zero.";
      const fullRule="Both roots are inside the full interval. The level decreases for $2s$ minutes, which increases as $s$ increases.";
      const comparison=[
        O("full","Only the full interval.","Check the full interval against all the information given."),
        O("short","Only the short interval.","Check the short interval against all the information given."),
        O("both","Either interval.","This is correct only if both intervals fit all the information given."),
        O("neither","Neither interval.","This is correct only if neither interval fits the information given.")
      ];
      const pairOptions=[
        O("roots","$"+c+"-s$ and $"+c+"+s$; between these times.","The derivative is negative between the two times."),
        O("outside","$"+c+"-s$ and $"+c+"+s$; outside these times.","Outside these times the derivative is positive."),
        O("not-centered","$-s$ and $s$; between these times.","The two times are on each side of $t="+c+"$, not of $t=0$.")
      ];
      const candidate=(name,x,rule,steps,marks)=>x!==null?
        P("Find the value of $a$ if the "+name+" interval was used.",marks,ans.int(x),rule,steps):
        P("Is it possible that the "+name+" interval was used?",marks,choice(r,[
          O("no","No, even the longest decreasing interval is too short.","Check the greatest possible value of $s$."),
          O("yes","Yes, a suitable value of $a$ can make the level decrease for as long as needed.","The length of the interval limits how long the level can decrease."),
          O("unknown","There is not enough information to tell.","The possible values of $s$ and the length of the interval are both known.")],"no"),rule,steps);
      const fullStep=fullA===null?"The longest possible time for which the level decreases is "+F(end)+" minutes.":"Here $s="+fullR+"$, so $a="+aMax+"-"+fullR+"^2="+fullA+"$.";
      const shortStep=shortA===null?"The longest possible time for which the level decreases is "+F(short)+" minutes.":"Here $s="+shortR+"$, so $a="+aMax+"-"+shortR+"^2="+shortA+"$.";
      const conclusion=obs===null?(fullA===null?"Both intervals are too short.":"The full interval fits the report; the short interval is too short."):
        "At the time of the separate measurement, the rates of change for the values of $a$ in parts (c) and (d) are "+F(longRate*16,16)+" and "+F(shortRate*16,16)+" centimetres per minute respectively. "+
        (selected==="both"?"Both rates have the correct sign, so either interval is possible.":"Only the value of $a$ for the "+selected+" interval gives a rate with the correct sign.");
      return {params:{mode,c,d,H,D,obs,rising},stem:model+observation,parts:[
        P("Find the derivative $L_a'(t)$.",2,choice(r,[
          O("correct","$t^2-"+(2*c)+"t+a$","Differentiate term by term."),
          O("unreduced","$t^2-"+c+"t+a$","Differentiating a squared term brings down a factor of two."),
          O("constant","$t^2-"+(2*c)+"t+at$","The derivative of the last term is constant in time.")],"correct"),"Differentiate term by term and complete the square: "+eq+"."),
        P("Let $s=\\sqrt{"+aMax+"-a}$, with $s>0$. At which times is $L_a'(t)=0$, and when is the level decreasing?",3,
          choice(r,pairOptions,"roots"),reason,"If $s=0$, the derivative is zero at one time only and the level never decreases."),
        candidate("full",fullA,fullRule,fullStep,2),
        candidate("short",shortA,shortRule,shortStep,3),
        P(obs===null?"Which interval could have been used in the report?":"Which interval is consistent with both the report and the separate measurement?",3,
          choice(r,comparison,selected),conclusion)
      ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
