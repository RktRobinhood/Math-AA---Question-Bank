/* AA HL Wave 5: recover branch information after applying a modulus to output. */
(function(root){
  "use strict";
  const {register,ans}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const F=n=>ans.int(n).display;
  const pick=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const skills=["AHL2.14.inverse-restricted","AHL2.14.restrict-domain","AHL2.16.modulus-equation","AHL2.16.modulus-graph"];
  const interval=(l,u)=>"$\\left["+l+","+u+"\\right]$";
  register({type:"t2-cw5-hidden-modulus-branch",home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],
    syllabus:["2.14","2.16"],skills,unknown:"identify-input-after-taking-output-modulus",representation:"words",format:"value",
    levels:[5],calculator:false,title:"Find x from the modulus of a quadratic function",
    build({rng}){
      const c=rng.int(1,5),h=rng.int(1,2),side=rng.pick([-1,1]),offsetSmall=h+1,
        offsetLarge=h+rng.int(2,4),l=c-(side<0?offsetLarge:offsetSmall),u=c+(side>0?offsetLarge:offsetSmall);
      const H=h*h, common=offsetSmall**2-H, max=offsetLarge**2-H, target=common+1;
      const left=c-h,right=c+h,which=side<0?"left":"right",mode=rng.pick(["both-flags","right-only","both-intervals"]);
      const outerLeft=interval(l,left),outerRight=interval(right,u),innerLeft=interval(left,c),innerRight=interval(c,right);
      const formula=(sign,inside)=>"$x="+c+sign+"\\sqrt{"+inside+"}$";
      let final;
      if(mode==="both-flags"){
        final=P("The restriction in part (c) is removed. The engineer also knows whether $f(x)<0$ and whether $x\\geq "+c+"$. Do these two facts, together with the value of $r$, always determine $x$?",3,pick(rng,"yes",[
          O("yes","Yes. The first fact gives the sign of $f(x)$, and the second gives the sign of the square root."),
          O("zero","No. When $r=0$, there is no way to choose the sign of the square root."),
          O("center","No. The setting $x="+c+"$ counts as two different settings."),
          O("one","Yes, but only when $r>"+H+"$.")
        ]),"The first fact gives the sign of $f(x)$. If $f(x)=0$, no sign is needed.",
          "The second fact then shows which square root to use. When $x="+c+"$, both square roots give the same setting.");
      }else if(mode==="right-only"){
        final=P("The restriction in part (c) is removed. The engineer knows that $x\\geq "+c+"$ but does not know the sign of $f(x)$. Find the number of possible settings when $r=\\dfrac{1}{2}$.",3,ans.int(2),
          "Both $f(x)=\\dfrac{1}{2}$ and $f(x)=-\\dfrac{1}{2}$ have one solution with $x\\geq "+c+"$. The two solutions are different, and both are in the interval.");
      }else{
        final=P("Find the greatest value of $r$ that is possible both on "+outerLeft+" and on "+outerRight+".",3,ans.int(common),
          "On each interval, $r$ is zero at one endpoint and greatest at the other. The smaller of the two greatest values is "+F(common)+".");
      }
      return {params:{c,h,l,u,target,mode},stem:"Let $f(x)=\\left(x-"+c+"\\right)^2-"+H+"$, where $x$ is a setting on a machine in the interval "+interval(l,u)+". The machine shows only the value $r=\\left|f(x)\\right|$. An engineer wants to find the setting $x$ from the value of $r$.",
        parts:[
          P("Find the number of settings for which $r=0$.",2,ans.int(2),
            "The value of $f(x)$ must be zero. The roots are "+F(left)+" and "+F(right)+", and both are in the interval."),
          P("Find the number of settings for which $r="+H+"$.",3,ans.int(3),
            "Consider both $f(x)="+H+"$ and $f(x)=-"+H+"$. The first equation gives two settings. The second gives only the setting $x="+c+"$."),
          P("The settings are now restricted to a single interval. Each value of $r$ must come from at most one setting in this interval, and every value of $r$ from "+F(0)+" to "+F(target)+" must be possible. Which is the widest such interval?",3,pick(rng,which,[
            O("left",outerLeft),O("right",outerRight),O("inleft",innerLeft),O("inright",innerRight)
          ]),"On "+innerLeft+" and "+innerRight+", the greatest value of $r$ is "+F(H)+". On the other two intervals, the greatest values are "+F(common)+" and "+F(max)+". Only the interval with the greatest value "+F(max)+" gives every required value of $r$, and it gives each value only once."),
          P("Which formula gives $x$ in terms of $r$ on the interval in part (c), for $0\\le r\\le "+max+"$?",2,
            pick(rng,which,[
              O("left",formula("-","r+"+H)),O("right",formula("+","r+"+H)),
              O("innerleft",formula("-",H+"-r")),O("innerright",formula("+",H+"-r"))
            ]),"On this interval $f(x)\\ge0$, so $r=f(x)$. Solve for $x$ and choose the sign of the square root that gives values of $x$ in the interval."),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
