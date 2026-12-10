/* Original Practice Wave 4: a modulus can restore a coordinate lost by a conjugate measurement. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const F=n=>"$"+fmt.num(n)+"$", S=n=>"$"+fmt.surd(n)+"$";
  const Z=(x,y)=>(x?String(x):"")+(y?(x&&y>0?"+":"")+(y===-1?"-":y===1?"":String(y))+"\\mathrm{i}":"")||"0";
  const C=([x,y])=>"$"+Z(x,y)+"$";
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const pick=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  register({type:"t1-cw4-conjugate-modulus-recovery",home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],
    syllabus:["1.12","1.16"],skills:["AHL1.12.conjugate","AHL1.12.equate-parts","AHL1.12.modulus-argument-values","AHL1.16.set-up-system","AHL1.16.consistency-condition","AHL1.16.general-solution"],unknown:"test-when-a-modulus-restores-unique-recovery",representation:"words",format:"value",
    levels:[5],calculator:false,title:"Can a modulus recover a lost complex coordinate?",
    build({rng}){
      const p=rng.int(1,4),q=rng.nonzero(-4,4),A=p*p+q*q,B=p*p-q*q,D=2*p*q,M=2*rng.nonzero(-4,4),s=rng.pick([1,-1]),j=rng.int(1,3);
      const toZ=(u,v)=>[p*u-q*v,q*u+p*v], make=(fixed,free)=>s===1?toZ(fixed,free):toZ(free,fixed);
      const r=make(A*M,0), z=make(M/2,0), zOther=z.map(x=>-x), above=[make(M/2,j),make(M/2,-j)];
      const min=A*(M/2)**2, mode=rng.pick(["below","equal","above"]), displayed=mode==="below"?min-1:mode==="equal"?min:min+A*j*j;
      const count=mode==="below"?0:mode==="equal"?1:2;
      const summary=mode==="below"?"There is no possible input.":mode==="equal"?"The only possible input is "+C(z)+".":"The possible inputs are "+C(above[0])+" and "+C(above[1])+".";
      const rname=s===1?"u":"v", vname=s===1?"v":"u", den=s===1?"1+t":"1-t";
      const accessible="At $t="+s+"$, the component $"+rname+"$ is fixed at "+F(M/2)+" and $"+vname+"$ is free.";
      return {params:{p,q,A,B,D,M,s,j,r,min,mode,displayed},stem:"For real $t$, an instrument records $H_t(z)="+A+"z+t("+Z(B,D)+")\\overline z$. The recorded output is "+C(r)+". Write $z=x+y\\mathrm{i}$ with real $x,y$.",
        parts:[
          P("On expanding the real part of $H_t(z)$, find the coefficient of $ty$.",1,
            ans.int(D),"The product term is $("+Z(B,D)+")(x-y\\mathrm{i})$. Its real part is "+F(B)+" times $x$ plus "+F(D)+" times $y$."),
          P("At $t=0$, find the real part of the only possible $z$.",1,ans.int(make(M,0)[0]),
            "$H_0(z)="+A+"z$, so divide "+C(r)+" by "+F(A)+"."),
          P("Consider the systems at $t=1$ and $t=-1$. Which setting has infinitely many possible inputs?",3,
            pick(rng,s===1?"plus":"minus",[
              O("plus","Only $t=1$; the other setting has no solution."),
              O("minus","Only $t=-1$; the other setting has no solution."),
              O("both","Both; both systems become dependent."),
              O("neither","Neither; both systems are inconsistent.")]),
            "Write $z=("+Z(p,q)+")(u+v\\mathrm{i})$, with $u,v$ real. Then $H_t(z)="+A+"("+Z(p,q)+")((1+t)u+(1-t)v\\mathrm{i})$.",
            "With this output, the equations are $("+den+")"+rname+"="+M+"$ and $("+(s===1?"1-t":"1+t")+")"+vname+"=0$. "+accessible+" At $t="+(-s)+"$ the required nonzero component cannot be obtained."),
          P("At $t="+s+"$, the instrument also reports $|z|="+fmt.surd(displayed)+"$. How many inputs now fit both readings? State them on paper.",3,ans.int(count),
            accessible+" The squared modulus is $"+min+"+"+A+vname+"^2$. "+summary),
          P("Give the square of the positive modulus that would make recovery unique if $t="+s+"$ is known.",2,ans.int(min),
            "Only the minimum possible modulus gives one answer, because then $"+vname+"=0$. Its modulus is "+S(min)+"."),
          P("Now $t$ is unknown. The output is as before and the modulus equals the unique-recovery modulus from part (e). Besides $t="+s+"$, which setting is possible?",2,ans.int(-3*s),
            "In the nonsingular case, $"+rname+"=\\dfrac{"+M+"}{"+den+"}$ and $"+vname+"=0$. The observed modulus gives $|"+den+"|=2$. One root is the already handled $t="+s+"$; the other is $t="+(-3*s)+"$."),
          P("At the other setting you found, give the imaginary part of $z$.",2,ans.int(zOther[1]),
            "The denominator "+(s===1?"$1+t$":"$1-t$")+" is now $-2$, rather than $2$. So $z$ is the negative of the unique input from the singular setting: "+C(zOther)+".")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
