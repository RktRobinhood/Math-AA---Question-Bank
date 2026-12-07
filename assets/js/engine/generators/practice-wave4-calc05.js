/* Original Practice Wave 4: a probe's value depends on what the instrument reports. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const F=n=>"$"+fmt.num(n)+"$";
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const pick=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const direction=n=>n>0?"rising":n<0?"falling":"horizontal";
  const both=(a,b)=>a+" in model A; "+b+" in model B.";
  const pt=([x,y])=>"$("+x+","+y+")$";
  register({type:"t5-cw4-slope-field-probe",home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],
    syllabus:["5.15"],skills:["AI-AHL5.15.gradient-at-point","AI-AHL5.15.match-field","AI-AHL5.15.zero-gradient-curve","AI-AHL5.15.sketch-solution"],unknown:"distinguish-slope-fields-with-limited-readings",representation:"words",format:"value",
    levels:[5],calculator:true,title:"Which slope-field reading would settle it?",
    build({rng}){
      const a=rng.int(-4,4),b=rng.int(-4,4),k=rng.int(2,5),l=rng.int(2,5),s=rng.pick([-1,1]),edge=rng.pick(["A","B"]);
      const at=(u,v)=>[a+u,b+v],sign=s===1?"rising":"falling",opp=direction(-s);
      const points={I:at(s,s),L:at(...(edge==="A"?[s,s*k]:[s*l,s])),X:at(2*s,0)};
      const shown=rng.pick([["I","L","X"],["L","X","I"],["X","I","L"],["I","X","L"],["L","I","X"],["X","L","I"]]);
      const nm=t=>"P_"+(shown.indexOf(t)+1), report=t=>"$"+nm(t)+"$";
      const probes=shown.map(t=>O(t,report(t)+" at "+pt(points[t])));
      const minus=n=>n>0?"-"+n:n<0?"+"+(-n):"";
      const bright=edge==="A"?s*(1-l*k):s*(k*l-1);
      const boundary=edge==="A"?k*s:s;
      return {params:{a,b,k,l,s,edge,points,shown},stem:"Two slope fields show the possible directions of short tangent segments. Write $u=x"+minus(a)+"$ and $v=y"+minus(b)+"$. Model A gives $y'="+k+"u-v$; model B gives $y'=u-"+l+"v$. A full reading reports rising, horizontal or falling, not the magnitude of the slope.",
        parts:[
          P("Evaluate the gradient in model A at "+pt(points.X)+".",1,ans.int(2*s*k),"Here $u="+(2*s)+"$ and $v=0$, so model A gives "+F(2*s*k)+"."),
          P("Why does a full reading at "+pt(points.X)+" fail to distinguish the models?",2,
            pick(rng,"same",[O("same",both(sign,sign)),O("flip",both(sign,opp)),O("zero",both("horizontal","horizontal"))]),
            "The two slopes are "+F(2*s*k)+" and "+F(2*s)+". The device reports their common direction, not their different magnitudes."),
          P("Which two lines contain the horizontal segments?",2,pick(rng,"exact",[
            O("exact","A: $v="+k+"u$; B: $v=\\dfrac{u}{"+l+"}$."),
            O("swapped","A: $v=\\dfrac{u}{"+l+"}$; B: $v="+k+"u$."),
            O("reversed","A: $v="+k+"u$; B: $v="+l+"u$.")]),
            "Set each derivative to zero separately. This fixes a line of locations, not a horizontal solution curve."),
          P("The three candidate probes are "+shown.map(t=>report(t)+" at "+pt(points[t])).join(", ")+". At which probe do the models predict strictly opposite directions?",2,pick(rng,"I",probes),
            "At "+report("I")+", the gradients are "+F(s*(k-1))+" and "+F(s*(1-l))+". They have opposite signs. At "+report("L")+" one gradient is exactly zero; at "+report("X")+" both signs agree."),
          P("The replacement instrument can only report horizontal or not horizontal. Which probe now distinguishes the models?",2,pick(rng,"L",probes),
            "At "+report("L")+", model "+edge+" gives $0$ and the other model gives "+F(bright)+". A pair of opposite nonzero slopes would both be reported as not horizontal."),
          P("In model "+edge+", the segment at "+pt(points.L)+" is horizontal. Move one unit to the right, keeping $y$ fixed. What gradient does the model give at the new point?",1,
            ans.int(edge==="A"?k:1),"At the first point $v="+boundary+"$ and the gradient is zero. Increasing $x$ by one increases $u$ by one; in model "+edge+" the gradient rises by "+F(edge==="A"?k:1)+"."),
          P("Does the horizontal segment at "+report("L")+" show that $y="+points.L[1]+"$ is a constant solution in model "+edge+"?",2,pick(rng,"no",[
            O("no","No. At the same height, the model also gives a nonzero gradient."),
            O("yes","Yes. A single horizontal segment fixes the solution at that height."),
            O("unknown","The exact magnitude at the first point is needed before we can answer.")]),
            "For a constant solution, the derivative must be zero along the entire horizontal line. The point one unit to the right disproves that.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
