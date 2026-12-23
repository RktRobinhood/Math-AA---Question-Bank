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
    levels:[5],calculator:true,title:"Compare two light intensities shown on a meter",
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
        O("window",full,"Both intensities are greater than or equal to the maximum reading in this interval."),
        O("only",only,"The intensities are equal at this time, but the displayed values are also equal at other times."),
        O("wide",wide,"The displayed values are both at the maximum reading only when both intensities are at least this value.")
      ]:[
        O("only",only,mode==="touch"?"Both intensities equal the maximum reading at their point of intersection.":"The point of intersection is below the maximum reading."),
        O("wide",wide,"At some of these times, at least one intensity is below the maximum reading and the two intensities are different."),
        O("none","There are no such times.","The intensities are equal at the point of intersection, so the displayed values are also equal there.")
      ];
      const intervalWorking=mode==="overlap"?[
        "Plot the two intensities and the horizontal line $y="+fmt.frac(c4,4)+"$. For equal displayed values away from the point of intersection, both graphs must be on or above this line.",
        "Both graphs are on or above the line from "+D(window[0])+", where the graph of $g$ meets the line, to "+D(window[1])+", where the graph of $f$ meets the line. The actual intensities are equal only at $t="+x+"$."
      ]:[
        "The horizontal line $y="+fmt.frac(c4,4)+"$ "+(mode==="touch"?"goes through":"is above")+" the point of intersection of the graphs, "+pair(x,star)+".",
        (mode==="touch"?"There is only one time at which both intensities reach the maximum reading.":"There is no time at which both intensities reach the maximum reading.")+" The displayed values are equal only at the point of intersection, when $t="+x+"$."
      ];
      const inference=reverse==="infer-ceiling";
      // One list for every case, so neither the prompt nor the options answer part (b).
      const comparison=[
        O("overlap","The displayed values are also equal at some times when the actual intensities are different.","This needs both intensities to be at least the maximum reading at times when they are different."),
        O("touch","The displayed values are equal only when both actual intensities are equal to the maximum reading.","Compare the intensity at the point of intersection with the maximum reading."),
        O("true-only","The displayed values are equal only when both actual intensities are equal and below the maximum reading.","Compare the intensity at the point of intersection with the maximum reading."),
        O("never","The displayed values are different when the actual intensities are equal.","Equal intensities always give equal displayed values.")
      ];
      return {params:{mode,reverse,x,d,width,a,H,star,c4,length4,reverse64,window},
        stem:"Two settings of a stage light are tested. The intensities of the light are $f(t)="+f+"$ and $g(t)="+g+"$ for $"+(x-width)+"\\le t\\le "+(x+width)+"$, where $t$ is the time in seconds. A meter displays the intensity, but it cannot display a value greater than its maximum reading. When the intensity is greater than the maximum reading, the meter displays the maximum reading. At first, the maximum reading is "+F(c4,4)+".",
        parts:[
          P("Find the coordinates of the point of intersection of the graphs of $f$ and $g$.",2,
            choice(rng,[O("true",pair(x,star),"This point is on both actual graphs."),
               O("fpeak",pair(x-d,H),"This is the maximum of the first graph, not their intersection."),
               O("gpeak",pair(x+d,H),"This is the maximum of the second graph, not their intersection."),
               O("ceiling",pair(x,fmt.frac(c4===4*star?c4+4:c4,4)),"Use the equations of $f$ and $g$, not the values displayed by the meter.")],"true"),
            "Graph $f$ and $g$ on the given domain and use the intersection tool. The graphs intersect at "+pair(x,star)+"."),
          P("Find all the values of $t$ for which the displayed values for the two settings are equal. Give any non-integer endpoints to three decimal places.",4,
            choice(rng,intervalOpts,mode==="overlap"?"window":"only"),...intervalWorking),
          P(inference?
            "The maximum reading of the meter is now changed. The displayed values are equal from $t="+fmt.frac(low8,8)+"$ to $t="+fmt.frac(high8,8)+"$, inclusive, and at no other times. Find the new maximum reading. Give an exact answer.":
            "The maximum reading of the meter can be changed. Find the greatest maximum reading for which the displayed values are equal for at least "+F(length4,4)+" seconds. Give an exact answer.",4,
            ans.frac(reverse64,64,{display:FExact(reverse64/64)}),
            inference?"At the left endpoint "+F(low8,8)+", the graph of $g$ is increasing and reaches the maximum reading. This is "+F(8*d+half8,8)+" seconds before the maximum point of $g$.":
            "The graphs are mirror images about $t="+x+"$. An interval of length "+F(length4,4)+" has endpoints "+F(low8,8)+" and "+F(high8,8)+".",
            "At the left endpoint the lower intensity is $g$. Substitution gives $g\\left("+fmt.frac(low8,8)+"\\right)="+fmt.num(reverse64/64)+"$."+
            (inference?" This is the new maximum reading.":" A higher maximum reading gives a shorter interval, so this is the greatest possible value.")),
          P("Which statement is correct when the maximum reading is "+F(c4,4)+"?",2,
            choice(rng,comparison,mode),
            mode==="overlap"?"At all the times found in part (b) except $t="+x+"$, the two actual intensities are different.":
            mode==="touch"?"At $t="+x+"$, both actual intensities are equal to the maximum reading, "+F(star)+".":
            "At $t="+x+"$, both actual intensities are "+F(star)+", which is below the maximum reading.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
