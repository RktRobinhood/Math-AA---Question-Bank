/* Independent Higher Level checks for inverse-angle recovery and pooled goodness of fit. */
function tail(stat,df){
  const lo=Math.sqrt(stat), hi=12, n=512, h=(hi-lo)/n;
  const density=df===2?t=>t*Math.exp(-t*t/2):t=>Math.sqrt(2/Math.PI)*t*t*Math.exp(-t*t/2);
  return h/3*(density(lo)+density(hi)+Array.from({length:n-1},(_,i)=>(i%2===0?4:2)*density(lo+(i+1)*h)).reduce((a,b)=>a+b,0));
}
export default {
  "t3-cw4-principal-angle-recovery/test-angle-recovery-from-combined-principal-readings/words":(q,T)=>{
    const {a,mode,n,d,targetN,targetD}=q.params,l=n/d,t=targetN/targetD;
    const obs=(θ,w=l)=>a*Math.asin(Math.sin(Math.PI*θ))/Math.PI+w*Math.acos(Math.cos(Math.PI*θ))/Math.PI;
    const direct=Array.from({length:193},(_,i)=>i/192).filter(θ=>Math.abs(obs(θ)-t)<1e-8);
    T.require(q.course==="aa-hl"&&q.syllabus.join()==="3.9"&&!q.calculator&&q.marks===12,"strict AA HL calculator-free scope");
    T.require(direct.length===(mode.endsWith("flat")?97:mode.endsWith("collision")?2:1),"correct number of grid preimages");
    const frac=(v,w)=>globalThis.QBEngine.fmt.piFrac(v,w);
    const mid=frac(1,2),prefix="$\\theta=";
    const text=direct.length===97?
      "$"+(direct[0]===0?"0":mid)+"\\le\\theta\\le "+(direct.at(-1)===1?"\\pi":mid)+"$":
      direct.map(θ=>prefix+frac(Math.round(θ*192),192)+"$").join(" or ")+(direct.length===1?" only":"");
    for(const w of [-a-1,-a,-a/2,0,a/2,a,a+1]){
      const vals=[0,.25,.5,.75,1].map(θ=>obs(θ,w));
      const steps=vals.slice(1).map((v,i)=>Math.sign(Math.round((v-vals[i])*1e9)));
      const strict=steps.every(x=>x===1)||steps.every(x=>x===-1);
      T.require(strict===(Math.abs(w)>a),"the threshold agrees with actual principal readings");
      T.require(T.close(obs(0,w),0)&&T.close(obs(1,w),w)&&T.close(obs(2,w),0),"full-turn endpoint continuity witnesses");
    }
    return {a:T.optionWhere(q,"a",x=>x==="ranges"),b:T.optionWhere(q,"b",(_,i,txt)=>txt===text),
      c:T.optionWhere(q,"c",x=>x==="strict"),d:T.optionWhere(q,"d",x=>x==="never")};
  },
  "t4-cw4-chi-two-legal-groupings/audit-goodness-of-fit-across-legal-category-pools/table":(q,T)=>{
    const {o,e,n}=q.params;
    const grouping=(left,right)=>[[left,right],...[0,1,2,3,4].filter(i=>i!==left&&i!==right).map(i=>[i])];
    const all=[0,1,2,3].map(i=>grouping(i,i+1));
    const sums=(bands,data)=>bands.map(group=>group.reduce((sum,i)=>sum+data[i],0));
    const legal=all.map(group=>sums(group,e).every(v=>v>5));
    T.require(q.course==="ai-hl"&&q.syllabus.join()==="4.12"&&q.calculator&&q.marks===14,"strict AI HL technology scope");
    T.require(e.reduce((x,y)=>x+y,0)===n&&o.reduce((x,y)=>x+y,0)===n&&e[3]===o[3]&&e[4]===o[4],"sample totals and fitted ratio match");
    T.require(e.some(v=>v<=5)&&legal.join()==="true,true,false,false","exactly two legal one-merge schemes");
    const vals=all.slice(0,2).map(group=>{
      const observed=sums(group,o), expected=sums(group,e);
      return observed.reduce((s,v,i)=>s+v*v/expected[i],0)-n;
    });
    const good=vals.map(x=>tail(x,2)), fixed=vals.map(x=>tail(x,3));
    T.require(good.concat(fixed).every(p=>Math.abs(p-.05)>=.0089),"all p-values safely separated from the decision boundary");
    const pick=list=>list[0]?(list[1]?"both":"p"):(list[1]?"q":"neither");
    const status=good.map(x=>x<.05), flips=status.map((x,i)=>x!==(fixed[i]<.05));
    const combo=(label,index)=>T.optionWhere(q,label,(_,j,txt)=>{
      const m=txt.match(/^\$\\chi\^2=([\d.]+),\\quad p=([\d.]+)\$/);
      if(!m)return false;
      const round=x=>Number(x.toPrecision(3));
      return Number(m[1])===round(vals[index])&&Number(m[2])===round(good[index]);
    });
    return {a:T.optionWhere(q,"a",x=>x==="pools"),b:2,c:combo("c",0),d:combo("d",1),
      e:T.optionWhere(q,"e",x=>x===pick(status)),f:T.optionWhere(q,"f",x=>x==="before"),g:3,h:T.optionWhere(q,"h",x=>x===pick(flips))};
  }
};
