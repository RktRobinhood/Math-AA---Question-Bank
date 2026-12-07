/* Original Practice Wave 4: infer a parameter despite an unknown reporting window. */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans,fmt}=E;
  const F=(n,d=1)=>"$"+fmt.frac(n,d)+"$";
  const O=(value,text,why)=>({value,text,why});
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const choice=(r,items,id)=>ans.choice(r,items.find(o=>o.value===id),items.filter(o=>o.value!==id),items.length);
  const modes=["clipped","positive-both","endpoint","unclipped","short-impossible","both-impossible"];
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
        mode==="both-impossible"?end+r.int(1,3):2*d+2*r.int(1,Math.floor((c-d-1)/2));
      const fullR=D<=end?D/2:null,shortR=D>short?null:D<=2*d?D/2:D-d;
      const fullA=fullR===null?null:aMax-fullR**2,shortA=shortR===null?null:aMax-shortR**2;
      const obs=mode==="clipped"?c+(fullR+shortR)/2:
        mode==="positive-both"?c+(shortR+c)/2:mode==="endpoint"?short+.5:
        mode==="unclipped"?short+1:null;
      const longRate=obs===null?null:(obs-c)**2-fullR**2,shortRate=obs===null?null:(obs-c)**2-shortR**2;
      const rising=mode==="clipped"?r.pick([true,false]):true,
        selected=obs===null?(fullA===null?"neither":"full"):(longRate>0)===rising&&(shortRate>0)===rising?"both":(longRate>0)===rising?"full":"short";
      const fullLabel="$[0,"+end+"]$",shortLabel="$[0,"+short+"]$";
      const model="A simulation models a tank's level, in centimetres, by $L_a(t)="+fmt.group(H)+"+\\frac{t^3}{3}-"+c+"t^2+at$ for $0\\le t\\le "+end+"$ minutes and $0\\le a\\le "+aMax+"$. The level was strictly decreasing for a total of "+F(D)+" minutes in its reporting interval. The two possible intervals were "+shortLabel+" or "+fullLabel+".";
      const observation=obs===null?"":" A separate measurement at $t="+obs+"$ minutes shows the level "+(rising?"rising":"falling")+".";
      const eq="$L_a'(t)=(t-"+c+")^2+a-"+aMax+"$";
      const reason="For a fixed $a$, set $s=\\sqrt{"+aMax+"-a}$. The level decreases exactly where the derivative is negative, between $"+c+"-s$ and $"+c+"+s$; then intersect with the reporting interval.";
      const shortRule="The shorter window keeps length $2s$ if $s\\le "+d+"$ and length $"+d+"+s$ otherwise. Both branches increase strictly, so there is at most one solution. To check on a GDC, graph the derivative only over this interval and read where it is below zero.";
      const fullRule="Both roots lie within the full reporting interval. The full duration is $2s$, increasing strictly with $s$.";
      const comparison=[
        O("full","Only the full interval.","Check the full window against the reported duration and any later evidence."),
        O("short","Only the short interval.","Check the short window against the reported duration and any later evidence."),
        O("both","Either interval.","If both candidates fit, the evidence cannot identify the reporting interval."),
        O("neither","Neither interval.","Neither candidate can meet the evidence.")
      ];
      const pairOptions=[
        O("roots","$"+c+"-s$ and $"+c+"+s$; between the roots.","The squared difference must be less than the threshold."),
        O("outside","$"+c+"-s$ and $"+c+"+s$; outside the roots.","Outside the roots the derivative is nonnegative."),
        O("not-centered","$-s$ and $s$; between the roots.","The centre is shifted from zero by "+F(c)+".")
      ];
      const candidate=(name,x,rule,steps,marks)=>x!==null?
        P("Find the value of $a$ if the report used the "+name+" interval.",marks,ans.int(x),rule,steps):
        P("Can the "+name+" window produce the reported duration?",marks,choice(r,[
          O("no","No, even the longest decreasing interval is too short.","Check the maximum permitted radius."),
          O("yes","Yes, changing $a$ can make the duration as long as needed.","The physical time domain puts a limit on the duration."),
          O("unknown","There is not enough information to tell.","The possible radii and window length are both known.")],"no"),rule,steps);
      const fullStep=fullA===null?"The longest possible duration is "+F(end)+" minutes.":"Here $s="+fullR+"$, so $a="+aMax+"-"+fullR+"^2="+fullA+"$.";
      const shortStep=shortA===null?"The longest possible duration is "+F(short)+" minutes.":"Here $s="+shortR+"$, so $a="+aMax+"-"+shortR+"^2="+shortA+"$.";
      const conclusion=obs===null?(fullA===null?"Both windows are shorter than the reported duration.":"The full window works; the shorter window is too short."):
        "At the later observation the rates for the full and short candidates are "+F(longRate*16,16)+" and "+F(shortRate*16,16)+" centimetres per minute respectively. "+
        (selected==="both"?"Both predict the reported direction, so the evidence does not distinguish them.":"Only the "+selected+" window's candidate predicts the reported direction.");
      return {params:{mode,c,d,H,D,obs,rising},stem:model+observation,parts:[
        P("Find the derivative $L_a'(t)$.",2,choice(r,[
          O("correct","$t^2-"+(2*c)+"t+a$","Differentiate term by term."),
          O("unreduced","$t^2-"+c+"t+a$","Differentiating a squared term brings down a factor of two."),
          O("constant","$t^2-"+(2*c)+"t+at$","The derivative of the last term is constant in time.")],"correct"),"Differentiate term by term and complete the square: "+eq+"."),
        P("Let $s=\\sqrt{"+aMax+"-a}$, with $s>0$. Where are the zero-gradient times and where does the level decrease?",3,
          choice(r,pairOptions,"roots"),reason,"If $s=0$, a zero gradient at one instant gives no decreasing interval."),
        candidate("full",fullA,fullRule,fullStep,2),
        candidate("short",shortA,shortRule,shortStep,3),
        P(obs===null?"Which window is consistent with the report?":"Which window is consistent with both the report and the later observation?",3,
          choice(r,comparison,selected),conclusion)
      ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
