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
    title:"Vertical or horizontal stretch?",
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
      const explanation=(row,what)=>row.xs.length?"The closest "+(row.xs.length===1?"integer":"integers")+" to "+F(start)+" with $"+what+"$ "+(row.xs.length===1?"is ":"are ")+
        row.xs.map(F).join(" and ")+", at a distance of "+F(row.dist)+".":"No integer in the given range satisfies $"+what+"$.";
      const input=arg(h), Y=shift(v), move="$|"+arg(start)+"|$";
      return {params:{k,a,cap,h,v,mode,side,threshold,start,low,high},stem:"The function $f$ is defined by $f(x)=|x|$ for $|x|\\le "+cap+"$ and $f(x)="+cap+"$ for $|x|>"+cap+"$. Graph V is obtained from the graph of $y=f(x)$ by a vertical stretch with scale factor $s$, where $s>1$. Graph H is obtained from the graph of $y=f(x)$ by a horizontal stretch with scale factor $\\dfrac{1}{s}$. Each of the two graphs is then translated by the vector $\\begin{pmatrix}"+h+"\\\\"+v+"\\end{pmatrix}$. After the translation, both graphs pass through the point $("+(h+side)+",\\,"+(v+k)+")$.",
        parts:[
          P("Which are the equations of the two graphs after the translation?",2,pick(rng,"exact",[
            O("exact","V: $y=sf("+input+")"+Y+"$; H: $y=f(s("+input+"))"+Y+"$."),
            O("swapped","V: $y=f(s("+input+"))"+Y+"$; H: $y=sf("+input+")"+Y+"$."),
            O("both","Both: $y=sf(s("+input+"))"+Y+"$.")]),
            "A vertical stretch multiplies the output. A horizontal compression multiplies the input by $s$. Apply the translation last."),
          P("Find the value of $s$.",2,ans.int(k),
            "The given point is one unit horizontally from the vertex of each graph. V rises by $s$ over this unit, and H rises by $s$ or by "+F(cap)+", whichever is smaller. The rise is "+F(k)+", which is less than "+F(cap)+", so both graphs give $s="+k+"$."),
          P("Find the greatest value of $x$ for which the two graphs have the same $y$-coordinate.",2,ans.int(h+a),
            "On each side of the vertex, both graphs first rise by "+F(k)+" for each unit of $x$. H becomes horizontal first, after "+F(a)+" units. So the graphs coincide for $"+(h-a)+"\\le x\\le "+(h+a)+"$."),
          P("Let $D(x)$ be the $y$-coordinate on graph V minus the $y$-coordinate on graph H. Find the maximum value of $D(x)$.",2,ans.int(maximum),
            "When the horizontal distance from the vertex reaches "+F(cap)+", both graphs are horizontal. The difference is $(" + k + "-1)\\times "+cap+"="+maximum+"$. Before that, the difference either stays at zero or increases."),
          P("Consider the integers $x$ from "+F(low)+" to "+F(high)+", inclusive. Find the smallest value of "+move+" for which $D(x)>"+threshold+"$. Enter $-1$ if there is no such integer.",2,ans.int(strict.dist),
            "Beyond the part where the graphs coincide, $D(x)$ increases by "+F(k)+" for each unit until it reaches "+F(maximum)+". "+explanation(strict,"D(x)>"+threshold)),
          P("For the same integers, find the smallest value of "+move+" for which $D(x)\\ge "+threshold+"$. Enter $-1$ if there is no such integer.",2,ans.int(inclusive.dist),
            "An integer with $D(x)="+threshold+"$ now counts, if there is one in the given range. "+explanation(inclusive,"D(x)\\ge "+threshold)),
          P("How many of these integers give the smallest value in part (f)? Enter $0$ if there are none.",1,ans.int(inclusive.xs.length),
            explanation(inclusive,"D(x)\\ge "+threshold))
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
