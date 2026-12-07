/* Original Practice Wave 4: equal readings can hide unequal brightness. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const F=(n,d=1)=>"$"+fmt.frac(n,d)+"$";
  const FExact=(v)=>"$"+fmt.num(v)+"$";
  const D=(v)=>FExact(Number(v.toFixed(3)));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const choice=(rng,options,key)=>ans.choice(rng,options.find(o=>o.value===key),options.filter(o=>o.value!==key),options.length);
  const expr=(peak,factor,vertex)=>peak+"-"+(factor===1?"":factor)+"(t-"+vertex+")^2";
  const pair=(x,y)=>"$\\left("+x+","+y+"\\right)$";
  register({
    type:"t2-cw4-capped-brightness-agreement",home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],
    syllabus:["2.4"],skills:["SL2.4.intersection","SL2.4.interval-from-graph"],
    unknown:"distinguish-display-agreement-from-true-intersection",representation:"equation",format:"value",
    levels:[5],calculator:true,title:"When a meter hides the difference",
    build({rng}){
      const mode=rng.pick(["overlap","touch","true-only"]),reverse=rng.pick(["longest-window","infer-ceiling"]);
      const d=rng.int(1,3),width=d+rng.int(2,3),x=width+rng.int(1,5),a=rng.pick([1,2,3]);
      const H=a*(width+d)**2+rng.int(4,12),star=H-a*d*d;
      const shift4=mode==="overlap"?-a*rng.int(3,8*d+3):mode==="true-only"?rng.int(1,4*a*d*d):0;
      const c4=4*star+shift4,c=c4/4;
      const r=Math.sqrt((H-c)/a),window=mode==="overlap"?[x+d-r,x-d+r]:[x,x];
      const length4=rng.int(2,12), half8=length4, low8=8*x-half8,high8=8*x+half8;
      const reverse64=64*H-a*(8*d+half8)**2;
      const f=expr(H,a,x-d),g=expr(H,a,x+d);
      const only="Only at "+F(x)+".";
      const full="From "+D(window[0])+" to "+D(window[1])+", inclusive.";
      const otherRadius=Math.max(.5,r/2),wide="From "+D(x-d-otherRadius)+" to "+D(x+d+otherRadius)+", inclusive.";
      const intervalOpts=mode==="overlap"?[
        O("window",full,"Both actual intensities reach or exceed the ceiling throughout this interval."),
        O("only",only,"That is the true crossing, but there are other equal displayed readings."),
        O("wide",wide,"The meter matches at the ceiling only where the two above-ceiling intervals overlap.")
      ]:[
        O("only",only,mode==="touch"?"Both hit the ceiling at their one true crossing.":"Their one true crossing is below the ceiling."),
        O("wide",wide,"This spans times for which at least one model is below the ceiling, with different actual readings."),
        O("none","There are no matching times.","The actual readings agree at the true crossing, so the displayed readings must also agree there.")
      ];
      const intervalWorking=mode==="overlap"?[
        "Plot the two intensities and the horizontal line $y="+fmt.frac(c4,4)+"$. To get equal readings away from the actual crossing, both graphs must be at or above that ceiling.",
        "On the chosen time interval, the common portion starts at "+D(window[0])+", where the right-hand curve reaches the ceiling, and ends at "+D(window[1])+", where the left-hand curve drops below it. Only at "+F(x)+" are the actual intensities equal."
      ]:[
        "With ceiling "+F(c4,4)+", the horizontal line "+(mode==="touch"?"goes through":"is above")+" the graphs' true intersection at "+pair(x,star)+".",
        (mode==="touch"?"The times for which both intensities meet the ceiling have exactly one common point.":"There is no time for which both graphs reach the ceiling.")+" The equal display readings occur only at the genuine crossing, at "+F(x)+"."
      ];
      const inference=reverse==="infer-ceiling";
      const comparison=mode==="overlap"?[
        O("correct","At a different matching time the true intensities differ, although both readings show the ceiling.","The graphs intersect at only one time."),
        O("identical","The intensities agree at every time that the readings agree.","Two above-ceiling intensities need not be equal."),
        O("different","Matching readings can never correspond to equal true intensities.","They do at the genuine intersection.")
      ]:mode==="touch"?[
        O("correct","Both readings show the ceiling, and the true intensities are equal.","The true crossing lies on the ceiling."),
        O("different","They show the ceiling, but the true intensities are unequal.","The only matching time is the genuine crossing."),
        O("below","The true intensities are equal below the ceiling.","The crossing is exactly on the ceiling, not below it.")
      ]:[
        O("correct","The equal reading is below the ceiling and gives the true intensity.","Neither graph reaches the ceiling at the crossing."),
        O("capped","Both readings at the genuine crossing are capped.","The ceiling lies above the genuine crossing."),
        O("no","The meter loses all evidence of the genuine crossing.","The true crossing is visible because it is below the ceiling.")
      ];
      return {params:{mode,reverse,x,d,width,a,H,star,c4,length4,reverse64,window},
        stem:"Two settings for a stage light are tested in separate runs. Their actual intensities are $f(t)="+f+"$ and $g(t)="+g+"$ for $"+(x-width)+"\\le t\\le "+(x+width)+"$, where $t$ is the time in seconds. The same meter is used in each test. It displays the actual intensity unless the intensity exceeds a ceiling, in which case it displays the ceiling. For the first trial the ceiling is "+F(c4,4)+".",
        parts:[
          P("Use technology to find the point of intersection of the actual intensity graphs.",2,
            choice(rng,[O("true",pair(x,star),"This point is on both actual graphs."),
               O("fpeak",pair(x-d,H),"This is the maximum of the first graph, not their intersection."),
               O("gpeak",pair(x+d,H),"This is the maximum of the second graph, not their intersection."),
               O("ceiling",pair(x,fmt.frac(c4===4*star?c4+4:c4,4)),"Check the original equations at that time, without applying the meter ceiling.")],"true"),
            "Graph $f$ and $g$ on the given domain and use the intersection tool. The actual intensities agree at "+pair(x,star)+"."),
          P("Find the full set of times for which the displayed values are equal in the first trial. Give any non-integer endpoints to three decimal places.",4,
            choice(rng,intervalOpts,mode==="overlap"?"window":"only"),...intervalWorking),
          P(inference?
            "In a new trial, the equal-display interval runs from "+F(low8,8)+" to "+F(high8,8)+", inclusive. Find the new ceiling. Give an exact value.":
            "Find the largest ceiling for which the equal-display interval lasts at least "+F(length4,4)+" seconds. Give an exact value.",4,
            ans.frac(reverse64,64,{display:FExact(reverse64/64)}),
            inference?"At the left endpoint "+F(low8,8)+", the rising graph $g$ is just reaching the ceiling. Its distance in time from its peak is "+F(8*d+half8,8)+".":
            "The graphs are mirror images about $t="+x+"$. An interval of length "+F(length4,4)+" has endpoints "+F(low8,8)+" and "+F(high8,8)+".",
            "At the left endpoint the lower intensity is $g$. Substitution gives $g\\left("+fmt.frac(low8,8)+"\\right)="+fmt.num(reverse64/64)+"$."+
            (inference?" This is the ceiling.":" Any higher ceiling shrinks the overlap, so this is the largest possible value.")),
          P(mode==="overlap"?
            "In the first trial, what can you conclude at a matching time other than "+F(x)+"?":
            "At the matching time in the first trial, what statement describes the readings and the true intensities?",2,
            choice(rng,comparison,"correct"),
            mode==="overlap"?"All matching times except "+F(x)+" hide a difference in the two true intensities.":
            mode==="touch"?"At "+F(x)+", both actual intensities equal the ceiling "+F(star)+". If the ceiling were lowered, a whole interval of apparent agreement would appear.":
            "At "+F(x)+", the actual intensities agree at "+F(star)+", which the meter displays unchanged. Raising the ceiling leaves this true crossing visible.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
