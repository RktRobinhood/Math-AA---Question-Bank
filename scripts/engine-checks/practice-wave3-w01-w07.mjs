export default {
  "t4-wave3-poisson-exposure-design/compare-two-error-budgets/words": (q,T) => {
    const {mode,times,l0,l1,sig,miss,focus}=q.params;
    const fact=[1];for(let i=1;i<=180;i++)fact[i]=fact[i-1]*i;
    const mass=(m,i)=>Math.pow(m,i)*Math.exp(-m)/fact[i];
    const tail=(m,k)=>{let s=0;for(let i=k;i<=145;i++)s+=mass(m,i);return s;};
    const cdf=(m,k)=>{let s=0;for(let i=0;i<k;i++)s+=mass(m,i);return s;};
    const rs=times.map(t=>{
      const k=Array.from({length:145},(_,i)=>i+1).find(k=>tail(t*l0,k)<=sig/100+1e-12);
      return {t,k,alpha:tail(t*l0,k),beta:cdf(t*l1,k)};
    });
    T.require(q.course==="ai-hl"&&q.calculator&&q.marks===12&&l1>l0,"AI HL upper-tail test");
    T.require(rs.every(x=>Number.isFinite(x.beta)&&x.alpha<=sig/100+1e-11&&tail(x.t*l0,x.k-1)>sig/100+1e-12),"each cutoff is the smallest legal");
    const i=rs.findIndex(x=>x.beta<=miss/100), x=rs[focus];
    let e;
    if(mode==="reverse"){T.require(i===1,"reverse targets a genuinely infeasible shorter plan");e=Math.ceil(rs[0].beta*100-1e-10);}
    else if(mode==="audit"){T.require(i===2&&rs[1].beta>miss/100,"middle fails even at its optimal cutoff");e=T.optionWhere(q,"e",a=>a==="no");}
    else {T.require(i===({first:0,middle:1,last:2,none:-1}[mode]),"target feasibility branch");e=T.optionWhere(q,"e",a=>a===(i<0?"none":String(rs[i].t)));}
    return {a:x.t*l0,b:x.k,c:x.alpha,d:x.beta,e};
  },
  "t3-wave3-equal-angle-hinge-panel/compare-two-hinge-planes-with-witnesses/equation":(q,T)=>{
    const {mode,n1,n2,point,Q,R,A,B}=q.params;
    const d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    const sq=a=>d(a,a), side=(n,v)=>d(n,v)-d(n,point);
    const same=(a,b)=>Math.abs(d(a,b))**2===sq(a)*sq(b);
    const sum=n1.map((x,i)=>x+n2[i]),diff=n1.map((x,i)=>x-n2[i]);
    T.require(q.course==="aa-hl"&&q.marks===13&&!q.calculator&&sq(n1)===sq(n2)&&!same(n1,n2),"AA HL non-parallel walls of equal normal length");
    T.require(same(A,sum)&&same(B,diff)&&!same(A,B),"plane normals independently derive from sum and difference");
    T.require(Math.abs(d(A,n1))===Math.abs(d(A,n2))&&Math.abs(d(B,n1))===Math.abs(d(B,n2)),"equal acute angles to both walls");
    const a=side(A,Q)*side(A,R),b=side(B,Q)*side(B,R);
    const modeOK=mode==="boundary-a"?a===0&&b<0:mode==="boundary-b"?b===0&&a<0:mode==="both"?a<0&&b<0:mode==="a"?a<0&&b>0:mode==="b"?b<0&&a>0:a>0&&b>0;
    T.require(modeOK,"meaningful signed-side class including exact boundary");
    const key=a<0?(b<0?"both":"a"):(b<0?"b":"neither");
    const cross=[n1[1]*n2[2]-n1[2]*n2[1],n1[2]*n2[0]-n1[0]*n2[2],n1[0]*n2[1]-n1[1]*n2[0]];
    const answer=q.parts[0].answer, idx=answer.values.indexOf("hinge");
    const correctDirection=answer.options[idx].match(/-?\d+/g).map(Number);
    T.require(same(correctDirection,cross)&&sq(cross)>0&&d(A,cross)===0&&d(B,cross)===0,"nonzero hinge direction in both panels");
    return {a:T.optionWhere(q,"a",x=>x==="hinge"),b:d(A,point),c:d(B,point),d:d(A,n1)**2/(sq(A)*sq(n1)),e:T.optionWhere(q,"e",x=>x===key)};
  },
};
