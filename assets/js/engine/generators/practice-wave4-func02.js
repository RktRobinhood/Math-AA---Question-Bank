/* Original Practice Wave 4: local agreement does not identify a transformation. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const F=n=>"$"+fmt.num(n)+"$";
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const pick=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const arg=h=>h>0?"x-"+h:h<0?"x+"+(-h):"x";
  const shift=v=>v<0?String(v):v>0?"+"+v:"";
  const result=(xs,start)=>{if(!xs.length)return {xs:[],dist:-1};const dist=Math.min(...xs.map(x=>Math.abs(x-start)));return {dist,xs:xs.filter(x=>Math.abs(x-start)===dist)};};
  register({type:"t2-cw4-local-stretch-discrimination",home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],syllabus:["2.11"],
    skills:["SL2.11.image-point","SL2.11.composite-transform"],unknown:"distinguish-horizontal-and-vertical-stretch",representation:"words",format:"value",levels:[5],calculator:false,
    title:"Which stretch made the display?",
    build({rng}){
      const k=rng.int(2,4),a=rng.int(2,4),cap=k*a,h=rng.int(-4,4),v=rng.int(-4,4),
        side=rng.pick([-1,1]), mode=rng.pick(["nearer-left","nearer-right","tie","plateau","out-of-range"]),
        border=rng.int(a+1,cap-1), maximum=(k-1)*cap;
      const threshold=mode==="plateau"?maximum:k*(border-a);
      const start=h+(mode==="nearer-left"?-1:mode==="nearer-right"?1:0);
      const low=h-(mode==="nearer-right"?a:mode==="out-of-range"?a:cap+1);
      const high=h+(mode==="nearer-left"?a:mode==="out-of-range"?a:cap+1);
      const xs=Array.from({length:high-low+1},(_,i)=>low+i);
      const gap=x=>k*Math.min(Math.abs(x-h),cap)-Math.min(k*Math.abs(x-h),cap);
      const strict=result(xs.filter(x=>gap(x)>threshold),start),inclusive=result(xs.filter(x=>gap(x)>=threshold),start);
      const explanation=(row,what)=>row.xs.length?"For the "+what+" rule, the closest eligible "+(row.xs.length===1?"test is ":"tests are ")+
        row.xs.map(F).join(" and ")+", a move of "+F(row.dist)+".":"No permitted integer input meets this rule.";
      const input=arg(h), Y=shift(v);
      return {params:{k,a,cap,h,v,mode,side,threshold,start,low,high},stem:"The reference graph $y=f(x)$ equals the distance from $x$ to $0$ until that distance exceeds "+F(cap)+". Its height then stays at "+F(cap)+". Model V stretches vertically by factor $s>1$. Model H compresses horizontally by factor $\\dfrac{1}{s}$. Both transformations are then translated by vector $("+h+","+v+")$. The reading at $x="+(h+side)+"$ is "+F(v+k)+".",
        parts:[
          P("Which pair of rules describes the two displays?",2,pick(rng,"exact",[
            O("exact","V: $y=sf("+input+")"+Y+"$; H: $y=f(s("+input+"))"+Y+"$."),
            O("swapped","V: $y=f(s("+input+"))"+Y+"$; H: $y=sf("+input+")"+Y+"$."),
            O("both","Both: $y=sf(s("+input+"))"+Y+"$.")]),
            "A vertical stretch multiplies the output. A horizontal compression multiplies the input by $s$. Apply the translation last."),
          P("Find $s$. Both models must fit the given reading.",2,ans.int(k),
            "The point is one unit from the translated vertex. V gives a rise of $s$. H gives a rise of $\\min(s,"+cap+")$. The observed rise "+F(k)+" is below the reference cap, so both give $s="+k+"$."),
          P("Find the right endpoint of the interval of $x$ where the displays are equal.",2,ans.int(h+a),
            "Both displays initially rise at rate "+F(k)+" with the distance from the vertex. H reaches its plateau first, after "+F(a)+" units. Thus equality runs from "+F(h-a)+" to "+F(h+a)+", including the endpoints."),
          P("Find the largest possible value of V minus H.",2,ans.int(maximum),
            "When the distance reaches "+F(cap)+", both graphs are on their plateaus. The vertical difference is $(" + k + "-1)\\times "+cap+"="+maximum+"$. Before that, the difference either stays at zero or increases."),
          P("Start at $x="+start+"$. You may test any integer $x$ from "+F(low)+" to "+F(high)+". What is the smallest change in $x$ (as a distance) that gives a difference strictly greater than "+F(threshold)+"? Enter $-1$ if no test works.",2,ans.int(strict.dist),
            "Beyond the common segment, the gap grows by "+F(k)+" per unit of distance until it reaches "+F(maximum)+". "+explanation(strict,"strict")),
          P("Now allow the difference to be equal to "+F(threshold)+" as well. What is the smallest move? Enter $-1$ if no test works.",2,ans.int(inclusive.dist),
            "With equality allowed, a boundary input is eligible if it lies in the permitted range. "+explanation(inclusive,"inclusive")),
          P("Under the inclusive rule, how many permitted inputs give that smallest move? Enter $0$ if none work.",1,ans.int(inclusive.xs.length),
            explanation(inclusive,"inclusive"))
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
