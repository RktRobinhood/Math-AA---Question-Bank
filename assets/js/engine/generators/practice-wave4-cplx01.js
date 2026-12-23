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
      const min=A*(M/2)**2, mode=rng.pick(["below","above"]), displayed=mode==="below"?min-1:min+A*j*j;
      const count=mode==="below"?0:2;
      const summary=mode==="below"?"There is no possible value of $z$.":"The possible values of $z$ are "+C(above[0])+" and "+C(above[1])+".";
      const rname=s===1?"u":"v", vname=s===1?"v":"u", den=s===1?"1+t":"1-t";
      const accessible="At $t="+s+"$, the component $"+rname+"$ is fixed at "+F(M/2)+" and $"+vname+"$ is free.";
      return {params:{p,q,A,B,D,M,s,j,r,min,mode,displayed},stem:"For $t\\in\\mathbb{R}$, let $H_t(z)="+A+"z+t("+Z(B,D)+")\\overline z$. Consider the equation $H_t(z)="+Z(...r)+"$, where $z=x+y\\mathrm{i}$ and $x,y\\in\\mathbb{R}$.",
        parts:[
          P("Find the coefficient of $ty$ in the expansion of the real part of $H_t(z)$.",1,
            ans.int(D),"The product term is $("+Z(B,D)+")(x-y\\mathrm{i})$. Its real part is "+F(B)+" times $x$ plus "+F(D)+" times $y$."),
          P("Find the real part of the solution when $t=0$.",1,ans.int(make(M,0)[0]),
            "$H_0(z)="+A+"z$, so divide "+C(r)+" by "+F(A)+"."),
          P("Now consider $t=1$ and $t=-1$. For which of these values does the equation have infinitely many solutions?",3,
            pick(rng,s===1?"plus":"minus",[
              O("plus","Only $t=1$; there is no solution when $t=-1$."),
              O("minus","Only $t=-1$; there is no solution when $t=1$."),
              O("both","Both values of $t$."),
              O("neither","Neither value; there is no solution in either case.")]),
            "Since $("+Z(p,q)+")^2="+Z(B,D)+"$, it helps to write $z=("+Z(p,q)+")(u+v\\mathrm{i})$, with $u,v$ real. Then $H_t(z)="+A+"("+Z(p,q)+")((1+t)u+(1-t)v\\mathrm{i})$.",
            "The equations are therefore $("+den+")"+rname+"="+M+"$ and $("+(s===1?"1-t":"1+t")+")"+vname+"=0$. "+accessible+" At $t="+(-s)+"$ the first equation has $0$ on the left but not on the right, so there is no solution."),
          P("It is now given that $t="+s+"$ and $|z|="+fmt.surd(displayed)+"$. How many values of $z$ satisfy the equation and both of these conditions? Write down any such values in your working.",3,ans.int(count),
            accessible+" The squared modulus is $"+min+"+"+A+vname+"^2$. "+summary),
          P("When $t="+s+"$, there is one value of $R$, where $R>0$, for which exactly one solution of the equation satisfies $|z|=R$. Find $R^2$.",2,ans.int(min),
            "Only the minimum possible modulus gives one answer, because then $"+vname+"=0$. Its modulus is "+S(min)+"."),
          P("Now suppose that $t$ is not known, and that a solution of the equation satisfies $|z|=R$, where $R$ is the value in part (e). One possible value of $t$ is $"+s+"$. Find the other possible value of $t$.",2,ans.int(-3*s),
            "For $t\\ne\\pm1$, $"+rname+"=\\dfrac{"+M+"}{"+den+"}$ and $"+vname+"=0$. The condition $|z|=R$ gives $|"+den+"|=2$. One solution is $t="+s+"$; the other is $t="+(-3*s)+"$."),
          P("For this other value of $t$, find the imaginary part of $z$.",2,ans.int(zOther[1]),
            "The denominator "+(s===1?"$1+t$":"$1-t$")+" is now $-2$ instead of $2$. So $z$ is the negative of the solution with $|z|=R$ when $t="+s+"$: "+C(zOther)+".")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
