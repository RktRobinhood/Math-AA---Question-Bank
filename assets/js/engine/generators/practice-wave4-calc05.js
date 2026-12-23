/* Original Practice Wave 4: a probe's value depends on what the instrument reports. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const F=n=>"$"+fmt.num(n)+"$";
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const pick=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const direction=n=>n>0?"rising":n<0?"falling":"horizontal";
  const both=(a,b)=>"The slope is "+a+" in model A and "+b+" in model B.";
  const pt=([x,y])=>"$("+x+","+y+")$";
  register({type:"t5-cw4-slope-field-probe",home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],
    syllabus:["5.15"],skills:["AI-AHL5.15.gradient-at-point","AI-AHL5.15.match-field","AI-AHL5.15.zero-gradient-curve","AI-AHL5.15.sketch-solution"],unknown:"distinguish-slope-fields-with-limited-readings",representation:"words",format:"value",
    levels:[5],calculator:true,title:"Distinguish between two slope fields",
    build({rng}){
      const a=rng.int(-4,4),b=rng.int(-4,4),k=rng.int(2,5),l=rng.int(2,5),s=rng.pick([-1,1]),edge=rng.pick(["A","B"]);
      const at=(u,v)=>[a+u,b+v],sign=s===1?"rising":"falling",opp=direction(-s);
      const points={I:at(s,s),L:at(...(edge==="A"?[s,s*k]:[s*l,s])),X:at(2*s,0)};
      const shown=rng.pick([["I","L","X"],["L","X","I"],["X","I","L"],["I","X","L"],["L","I","X"],["X","L","I"]]);
      const nm=t=>"P_"+(shown.indexOf(t)+1), report=t=>"$"+nm(t)+"$";
      const probes=shown.map(t=>O(t,report(t)+" at "+pt(points[t])));
      const named=shown.map(t=>"$"+nm(t)+pt(points[t]).slice(1));
      const minus=n=>n>0?"-"+n:n<0?"+"+(-n):"";
      const bright=edge==="A"?s*(1-l*k):s*(k*l-1);
      const boundary=edge==="A"?k*s:s;
      return {params:{a,b,k,l,s,edge,points,shown},stem:"Two models, A and B, give two different slope fields. Let $u=x"+minus(a)+"$ and $v=y"+minus(b)+"$. In model A, $y'="+k+"u-v$. In model B, $y'=u-"+l+"v$. An instrument shows whether the slope at a point is rising, horizontal or falling, but it does not show the value of the gradient. The slopes are considered at the points "+named[0]+", "+named[1]+" and "+named[2]+".",
        parts:[
          P("Find the gradient at "+pt(points.X)+" in model A.",1,ans.int(2*s*k),"Here $u="+(2*s)+"$ and $v=0$, so model A gives "+F(2*s*k)+"."),
          P("Why can the instrument not distinguish between the two models at "+pt(points.X)+"?",2,
            pick(rng,"same",[O("same",both(sign,sign)),O("flip",both(sign,opp)),O("zero",both("horizontal","horizontal"))]),
            "The two slopes are "+F(2*s*k)+" and "+F(2*s)+". The instrument shows only that both are "+sign+"."),
          P("On which line is the slope horizontal in each model?",2,pick(rng,"exact",[
            O("exact","A: $v="+k+"u$; B: $v=\\dfrac{u}{"+l+"}$."),
            O("swapped","A: $v=\\dfrac{u}{"+l+"}$; B: $v="+k+"u$."),
            O("reversed","A: $v="+k+"u$; B: $v="+l+"u$.")]),
            "Set each derivative equal to zero. The gradient is zero at every point on this line, but the line is not a solution curve."),
          P("At which of the three points is the slope rising in one model and falling in the other?",2,pick(rng,"I",probes),
            "At "+report("I")+", the gradients are "+F(s*(k-1))+" and "+F(s*(1-l))+". They have opposite signs. At "+report("L")+" one gradient is exactly zero; at "+report("X")+" both signs agree."),
          P("A second instrument shows only whether the slope is horizontal or not horizontal. At which of the three points can it distinguish between the two models?",2,pick(rng,"L",probes),
            "At "+report("L")+", model "+edge+" gives $0$ and the other model gives "+F(bright)+". At each of the other two points, the slope is not horizontal in either model."),
          P("In model "+edge+", the slope at "+pt(points.L)+" is horizontal. Find the gradient in this model at the point one unit to the right of "+pt(points.L)+".",1,
            ans.int(edge==="A"?k:1),"At the first point $v="+boundary+"$ and the gradient is zero. Increasing $x$ by one increases $u$ by one; in model "+edge+" the gradient rises by "+F(edge==="A"?k:1)+"."),
          P("Does the horizontal slope at "+report("L")+" show that $y="+points.L[1]+"$ is a solution of the differential equation in model "+edge+"?",2,pick(rng,"no",[
            O("no","No. The gradient is not zero at another point on this line."),
            O("yes","Yes. One horizontal slope shows that $y$ is constant."),
            O("unknown","It is not possible to decide without another measurement.")]),
            "For a constant solution, the derivative must be zero at every point on the line. It is not zero at the point one unit to the right.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
