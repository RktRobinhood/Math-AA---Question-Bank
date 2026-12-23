/* Original Practice Wave 4: a divisibility guarantee and its complete set of remainders. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine;
  const F=n=>"$"+fmt.num(n)+"$";
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const pick=(rng,options,key)=>ans.choice(rng,options.find(o=>o.value===key),options.filter(o=>o.value!==key),options.length);
  const vn=(v,k)=>k?v+"+"+k:v;
  register({
    type:"t1-cw4-divisibility-remainder-proof",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],
    syllabus:["1.6"],skills:["SL1.6.integer-proof","SL1.6.conditional-proof"],
    unknown:"test-and-repair-a-divisibility-claim",representation:"words",format:"value",
    levels:[5],calculator:false,title:"Can two tests prove a divisibility claim?",
    build({rng}){
      const m=rng.pick([3,5,7]),s=rng.int(0,2),scale=rng.int(2,4),divisor=scale*m;
      const residue=n=>((n%m)+m)%m,g=n=>(n+s)*(n+s+1);
      const rs=Array.from({length:m},(_,i)=>i),by=rs.map(c=>rs.filter(r=>residue(g(r))===c));
      const mode=rng.pick(["one","none","two"]),sign=rng.pick([-1,1]);
      const c=rng.pick(rs.filter(c=>by[c].length===2)),[r1,r2]=by[c];
      const n0=rng.pick([r1,r2]),n1=n0+sign*m;
      const no=rng.pick(rs.filter(r=>!by[c].includes(r)))-m;
      const func=n=>scale*(g(n)-c), k=2*s+1;
      const list=a=>"$r="+a.join("\\text{ or }r=")+"$";
      const setAt=(c,d)=>by[c][0]===d||by[c][1]===d;
      const alt=rs.filter(r=>!setAt(c,r));
      const verdict=mode==="one"?"Find the only value of $c$ for which exactly one remainder $r$ gives divisibility.":
        mode==="none"?"Find the smallest value of $c$ for which no integer makes the expression divisible by "+F(divisor)+".":
        "Find the largest value of $c$ for which exactly two remainders $r$ give divisibility.";
      const count=mode==="one"?1:mode==="none"?0:2, candidate=rs.filter(c=>by[c].length===count);
      const result=mode==="two"?candidate.at(-1):candidate[0];
      const empty="Divisibility depends on the remainder of "+F(0)+" through "+F(m-1)+", not on which integer representative was tested.";
      const symbol="F_c(n)="+scale+"\\left(("+vn("n",s)+")("+vn("n",s+1)+")-c\\right)";
      return {params:{m,s,scale,divisor,mode,sign,c,n0,n1,no},stem:"For any integer $n$, put $"+symbol+"$, with integer $c$ from "+F(0)+" to "+F(m-1)+". At $c="+c+"$, a student finds that the expression is divisible by "+F(divisor)+" at $n="+n0+"$ and $n="+n1+"$, then claims it works for every integer.",
        parts:[
          P("Evaluate $F_"+c+"("+n1+")$ to check the second test.",2,ans.int(func(n1)),
            "$F_"+c+"("+n1+")="+fmt.num(func(n1))+"$; the quotient on dividing by "+F(divisor)+" is "+F(func(n1)/divisor)+". The other test gives "+F(func(n0))+"."),
          P("Which value of $n$ disproves the student's claim?",2,pick(rng,[O("fails",F(no),"This leaves a nonzero remainder."),O("left",F(n0-2*m),"This leaves the same remainder as the first successful test."),O("right",F((n0===r1?r2:r1)+m),"This represents the other successful remainder.")],"fails"),
            "At $n="+no+"$ the expression gives "+F(func(no))+", not a multiple of "+F(divisor)+". The two passing inputs differ by "+F(m)+", so they repeat a single remainder."),
          P("Write $n="+m+"q+r$, where $q$ is any integer and $0\\le r<"+m+"$. Which expression equals $F_c(n)-F_c(r)$?",3,
            pick(rng,[
              O("identity","$"+divisor+"q("+m+"q+2r+"+k+")$","Expand the products and factor the change."),
              O("single-r","$"+divisor+"q("+m+"q+r+"+k+")$","Both cross terms contribute r."),
              O("extra-constant","$"+divisor+"q("+m+"q+2r+"+(k+1)+")$","The middle coefficient comes from expanding the original consecutive factors."),
              O("no-constant","$"+divisor+"q("+m+"q+2r)$","The product's linear term also changes.")
            ],"identity"),
            "The unfactored difference is $"+scale+"\\left(n^2-r^2+"+k+"(n-r)\\right)$. Factor $n-r="+m+"q$ and substitute $n+r="+m+"q+2r$. The result is a multiple of "+F(divisor)+" regardless of the sign of $q$."),
          P("For $c="+c+"$, which remainders $r$ give divisibility?",2,
            pick(rng,[
              O("both",list([r1,r2]),"These and only these satisfy the remainder test."),
              O("first","$r="+r1+"$ only","There is a second remainder that works."),
              O("second","$r="+r2+"$ only","There is another remainder that works."),
              O("different",list([r1,alt[0]]),"Check the remaining products before picking the second class.")
            ],"both"),
            "Compute the remainder of $("+vn("r",s)+")("+vn("r",s+1)+")$ on division by "+F(m)+". It must equal "+F(c)+". This occurs at "+list([r1,r2])+"."),
          P(verdict,3,ans.int(result),
            empty,
            "In order of $r$ from "+F(0)+" to "+F(m-1)+", the product remainders are "+rs.map(r=>F(residue(g(r)))).join(", ")+". The values of $c$ with the requested number of occurrences are "+candidate.map(F).join(", ")+". The answer is "+F(result)+".")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
