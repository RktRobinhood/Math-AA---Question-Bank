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
    levels:[5],calculator:false,title:"Test a claim about divisibility",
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
      const verdict=mode==="one"?"Find the only value of $c$ for which $F_c(n)$ is divisible by "+F(divisor)+" for exactly one value of $r$.":
        mode==="none"?"Find the smallest value of $c$ for which $F_c(n)$ is not divisible by "+F(divisor)+" for any integer $n$.":
        "Find the largest value of $c$ for which $F_c(n)$ is divisible by "+F(divisor)+" for exactly two values of $r$.";
      const count=mode==="one"?1:mode==="none"?0:2, candidate=rs.filter(c=>by[c].length===count);
      const result=mode==="two"?candidate.at(-1):candidate[0];
      const empty="Divisibility depends only on the remainder $r$, which is an integer from "+F(0)+" to "+F(m-1)+".";
      const symbol="F_c(n)="+scale+"\\left(("+vn("n",s)+")("+vn("n",s+1)+")-c\\right)";
      return {params:{m,s,scale,divisor,mode,sign,c,n0,n1,no},stem:"For any integer $n$, let $"+symbol+"$, where $c$ is an integer from "+F(0)+" to "+F(m-1)+". When $c="+c+"$, a student finds that $F_{"+c+"}(n)$ is divisible by "+F(divisor)+" for $n="+n0+"$ and for $n="+n1+"$. The student then claims that $F_{"+c+"}(n)$ is divisible by "+F(divisor)+" for every integer $n$.",
        parts:[
          P("Find the value of $F_"+c+"("+n1+")$.",2,ans.int(func(n1)),
            "$F_"+c+"("+n1+")="+fmt.num(func(n1))+"$; dividing this by "+F(divisor)+" gives "+F(func(n1)/divisor)+"."),
          P("Which value of $n$ shows that the student's claim is false?",2,pick(rng,[O("fails",F(no),"This gives a remainder that is not zero."),O("left",F(n0-2*m),"This $n$ has the same remainder as the first value that the student tested."),O("right",F((n0===r1?r2:r1)+m),"The value of $F_"+c+"(n)$ is divisible by "+F(divisor)+" here too.")],"fails"),
            "At $n="+no+"$ the value is "+F(func(no))+", which is not a multiple of "+F(divisor)+". The two values that the student tested differ by "+F(m)+", so they have the same remainder on division by "+F(m)+"."),
          P("Let $n="+m+"q+r$, where $q$ and $r$ are integers and $0\\le r<"+m+"$. Which expression is equal to $F_c(n)-F_c(r)$?",3,
            pick(rng,[
              O("identity","$"+divisor+"q("+m+"q+2r+"+k+")$","Expand the products and factorize the difference."),
              O("single-r","$"+divisor+"q("+m+"q+r+"+k+")$","Both products of $"+m+"q$ and $r$ contribute to the middle term."),
              O("extra-constant","$"+divisor+"q("+m+"q+2r+"+(k+1)+")$","Expand the two brackets in $F_c(n)$ again to check the constant."),
              O("no-constant","$"+divisor+"q("+m+"q+2r)$","The linear term in $n$ also contributes to the difference.")
            ],"identity"),
            "Before factorizing, the difference is $"+scale+"\\left(n^2-r^2+"+k+"(n-r)\\right)$. Substitute $n-r="+m+"q$ and $n+r="+m+"q+2r$. The result is a multiple of "+F(divisor)+" for every integer $q$."),
          P("When $c="+c+"$, for which values of $r$ is $F_{"+c+"}(n)$ divisible by "+F(divisor)+"?",2,
            pick(rng,[
              O("both",list([r1,r2]),"Check every value of $r$."),
              O("first","$r="+r1+"$ only","There is a second value of $r$ that works."),
              O("second","$r="+r2+"$ only","There is another value of $r$ that works."),
              O("different",list([r1,alt[0]]),"Check the value of the product for each of these values of $r$.")
            ],"both"),
            "Compute the remainder of $("+vn("r",s)+")("+vn("r",s+1)+")$ on division by "+F(m)+". It must equal "+F(c)+". This occurs at "+list([r1,r2])+"."),
          P(verdict,3,ans.int(result),
            empty,
            "In order of $r$ from "+F(0)+" to "+F(m-1)+", the remainders of the product are "+rs.map(r=>F(residue(g(r)))).join(", ")+". The values of $c$ that occur "+(count===0?"zero times":count===1?"exactly once":"exactly twice")+" are "+candidate.map(F).join(", ")+". The answer is "+F(result)+".")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
