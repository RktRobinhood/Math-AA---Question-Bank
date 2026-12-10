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
    levels:[5],calculator:false,title:"Recover an input when the reading hides its sign",
    build({rng}){
      const c=rng.int(1,5),h=rng.int(1,2),side=rng.pick([-1,1]),offsetSmall=h+1,
        offsetLarge=h+rng.int(2,4),l=c-(side<0?offsetLarge:offsetSmall),u=c+(side>0?offsetLarge:offsetSmall);
      const H=h*h, common=offsetSmall**2-H, max=offsetLarge**2-H, target=common+1;
      const left=c-h,right=c+h,which=side<0?"left":"right",mode=rng.pick(["both-flags","right-only","both-intervals"]);
      const outerLeft=interval(l,left),outerRight=interval(right,u),innerLeft=interval(left,c),innerRight=interval(c,right);
      const formula=(sign,inside)=>"$x="+c+sign+"\\sqrt{"+inside+"}$";
      let final;
      if(mode==="both-flags"){
        final=P("Without restricting the setting, the operator records whether $f(x)<0$ and whether $x\\geq "+c+"$. Do those two facts, together with the reading, always determine $x$?",3,pick(rng,"yes",[
          O("yes","Yes. The first fact recovers the sign of the output, and the second selects the square-root branch."),
          O("zero","No. At a reading of zero there is still no way to choose the branch."),
          O("center","No. The central setting counts as two different inputs."),
          O("one","Yes, but only when the reading is greater than "+F(H)+".")
        ]),"The first fact chooses the sign, unless the output is zero, where no sign choice is needed.",
          "Then solve the square equation on the indicated side. At the centre the two formulas meet at the same setting, not at two settings.");
      }else if(mode==="right-only"){
        final=P("The operator knows that $x\\geq "+c+"$, but not the sign of $f(x)$. For reading $r=\\dfrac{1}{2}$, how many settings are still possible?",3,ans.int(2),
          "Both $f(x)=\\dfrac{1}{2}$ and $f(x)=-\\dfrac{1}{2}$ have a solution to the right of, or at, the centre. Both are within the allowed settings and are distinct.");
      }else{
        final=P("The two outer intervals are "+outerLeft+" and "+outerRight+". Find the largest reading possible on both of these intervals.",3,ans.int(common),
          "Each outer interval starts at a zero and reaches its maximum at an endpoint of the original domain. The smaller of those two maxima is "+F(common)+".");
      }
      return {params:{c,h,l,u,target,mode},stem:"A device has a setting $x$ in "+interval(l,u)+". The underlying output is $f(x)=\\left(x-"+c+"\\right)^2-"+H+"$, but the saved reading is $r=\\left|f(x)\\right|$. The operator wants to reconstruct the setting from the reading. A reading identifies its setting if exactly one allowed setting produces it.",
        parts:[
          P("How many settings give a reading of zero?",2,ans.int(2),
            "The original output must be zero. The roots are "+F(left)+" and "+F(right)+", both allowed."),
          P("How many settings give the reading $r="+H+"$?",3,ans.int(3),
            "Test both possible signs of the original output. The positive case gives two outer settings. The negative case gives the central setting "+F(c)+". The centre counts only once."),
          P("The operator wants one continuous setting interval on which the reading identifies its setting, and every reading from zero to "+F(target)+" must remain possible. Choose the widest such interval.",3,pick(rng,which,[
            O("left",outerLeft),O("right",outerRight),O("inleft",innerLeft),O("inright",innerRight)
          ]),"The inner intervals only reach "+F(H)+". The smaller outer interval reaches "+F(common)+", while the larger reaches "+F(max)+". Thus only the larger outer interval can cover the requested readings without repeating any of them."),
          P("Choose the inverse formula for the interval in the preceding part. Its input $r$ ranges from zero to "+F(max)+" inclusive.",2,
            pick(rng,which,[
              O("left",formula("-","r+"+H)),O("right",formula("+","r+"+H)),
              O("innerleft",formula("-",H+"-r")),O("innerright",formula("+",H+"-r"))
            ]),"On the chosen interval the original output is nonnegative. Solve for $x$, keeping the square-root branch on the chosen side of the centre."),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
