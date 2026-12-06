export default {
  "t5-wave3-weaker-score-optimisation/optimise-two-tests/words":(q,T)=>{
    const {mode,a,b,p,q:top,v,target}=q.params;
    const A=x=>p-a*a+2*a*x-x*x,B=x=>top-b*b+2*b*x-x*x;
    let low=a,high=b;
    for(let i=0;i<60;i++){let x=(low+high)/2;if(A(x)>B(x))low=x;else high=x;}
    const x=(low+high)/2,R=x=>Math.min(A(x),B(x)),continuous=R(x);
    let L=0,U=v;
    for(let i=0;i<52;i++){const m=L+(U-L)/3,n=U-(U-L)/3;if(R(m)>R(n))U=n;else L=m;}
    T.require(q.course.startsWith("ai-")&&q.calculator&&q.marks===13&&a<x&&x<b&&Math.abs(R((L+U)/2)-continuous)<1e-6,"crossing is global max of weaker model");
    const levels=Array.from({length:v+1},(_,i)=>R(i)),best=Math.max(...levels),winners=levels.flatMap((f,i)=>f===best?[i]:[]);
    T.require(winners.every(n=>n===Math.floor(x)||n===Math.ceil(x)),"all optimal integer settings are adjacent to crossing");
    const key=winners.length===2?"tie":winners[0]===Math.floor(x)?"lo":"hi";
    let last;
    if(mode==="gap"){T.require(continuous>=target&&best<target,"continuous passes but no integer does");last=T.optionWhere(q,"d",k=>k==="continuous");}
    else if(mode==="threshold")last=best;
    else if(mode==="rounding"){last=best-R(Math.round(x));T.require(last>0,"rounded setting is genuinely suboptimal");}
    else {T.require(key===({left:"lo",right:"hi",tie:"tie"}[mode]),"intended integer solution mode");last=T.optionWhere(q,"d",k=>k===key);}
    return {a,b:x,c:continuous,d:last};
  },

  "t1-wave3-indistinguishable-root-powers/distinguish-power-sets/words":(q,T)=>{
    const {mode,n,d,m,s,odd,even,r,rho}=q.params;
    const turn=8*n, wrap=a=>((a%turn)+turn)%turn;
    // Enumerate the transformed roots directly in integer units of pi/(4n).
    const phases=Array.from({length:n},(_,i)=>2*s+8*i);
    const set=(k,angle)=>new Set(phases.map(p=>wrap(k*(p+angle))));
    const overlap=angle=>{const higher=set(m,angle);return [...set(d,angle)].filter(x=>higher.has(x)).length;};
    const principal=phases.map(a=>wrap(a+turn/2)-turn/2).sort((a,b)=>Math.abs(a)-Math.abs(b))[0];
    const count=set(d,0).size;
    T.require(q.course==="aa-hl"&&!q.calculator&&q.marks===12&&count===set(m,0).size&&overlap(0)===count,"paper 1, equal original point sets computed independently");
    let last;
    if(mode==="rotation"||mode==="missing"){
      const e=overlap(even),o=overlap(odd);
      T.require(e===count&&o===0,"exactly one allowed input rotation separates the sets");
      last=T.optionWhere(q,"d",k=>k===(mode==="rotation"?(e===0?"x":"y"):(e>0?"x":"y")));
    }else if(mode==="intersection"){
      last=T.optionWhere(q,"d",k=>k===String(overlap(r)));
    }else if(mode==="smallest"){
      let positive=odd;
      while(positive<=turn*odd&&overlap(positive)!==count)positive+=odd;
      T.require(positive<=turn*odd,"at least a complete turn must restore the overlap");last=positive;
    }else if(mode==="radius"){
      const c=BigInt(rho)**BigInt(d),h=BigInt(rho)**BigInt(m);
      T.require(c<h&&overlap(0)===count,"same directions, distinct moduli after scaling");
      last=T.optionWhere(q,"d",k=>k===(c<h?"m":c>h?"n":"tie"));
    }else{
      const x=overlap(even+odd),y=overlap(even+2*odd);
      T.require(x===0&&y===count,"only one offset repair separates both candidate sets");
      last=T.optionWhere(q,"d",k=>k===(x===0?"x":"y"));
    }
    return {a:principal,b:count,c:T.optionWhere(q,"c",k=>k==="shift"),d:last};
  },
};
