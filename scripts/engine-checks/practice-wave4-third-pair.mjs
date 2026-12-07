/* Independent answer verifiers for Wave 4’s incomplete distribution / unknown window pair. */
const fraction=tex=>{
  const m=tex.match(/^\\dfrac\{(\d+)\}\{(\d+)\}$/);
  if(m)return Number(m[1])/Number(m[2]);
  return /^\d+$/.test(tex)?Number(tex):NaN;
};
const affine=(tex,z)=>{
  const m=tex.match(/^\$(-?\d*)z(?:([+-])(.+))?\$$/);
  if(!m)return NaN;
  const c=m[1]===""?1:m[1]==="-"?-1:Number(m[1]);
  return c*z+(m[2]?(m[2]==="+"?1:-1)*fraction(m[3]):0);
};
export default {
  "t4-cw4-qualification-distribution/bound-qualifying-probability-from-a-mean/table":(q,T)=>{
    const {n,k,p0,p1,p2,b,m,mode}=q.params, fromTable=([0,1,2,k].reduce((s,x,i)=>s+x*[p0,p1,p2,b][i],0));
    // Both possible nonzero slopes divide the constructed grid. Enumerate
    // compatible integer-grid tables instead of applying the authored bounds.
    const multiplier=(k-2)*(k-1), total=n*multiplier, mass=(n-p0)*multiplier;
    const feasible=[];
    for(let top=0;top<=mass;top++){
      const remaining=mass-top, remainder=fromTable*multiplier-k*top;
      const two=remainder-remaining,one=remaining-two;
      if(one>=0&&two>=0)feasible.push([top/total,one/total,two/total,(top+two)/total]);
    }
    const a=feasible[0],z=feasible.at(-1), reference=b/n, qualifies=(p2+b)/n;
    T.require(q.course==="aa-sl"&&q.syllabus.join()==="4.7"&&!q.calculator&&q.marks===12,"strict AA SL scope");
    T.require(fromTable===m&&[p0,p1,p2,b].reduce((u,v)=>u+v,0)===n,"given table matches both summaries");
    T.require(a[0]<reference&&reference<z[0]&&feasible.every((v,i)=>!i||v[3]<feasible[i-1][3]),"two attained sharp bounds and a strict trade-off");
    const e=mode==="weak"?feasible.filter(v=>v[0]>=reference&&v[3]>=qualifies)[0][0]:
      T.optionWhere(q,"g",value=>value===(mode==="strict"?"never":mode==="unique"?"not-unique":"impossible"));
    if(mode==="weak")T.require(feasible.filter(v=>v[0]>=reference&&v[3]>=qualifies).length===1,"exactly one weak improvement witness");
    if(mode==="strict")T.require(!feasible.some(v=>v[0]>reference&&v[3]>qualifies),"strict simultaneous improvement impossible");
    if(mode==="inconsistent")T.require((k*(n-p0)+1)/n>Math.max(...[k-1,k].map(x=>x*(n-p0)/n)),"altered mean exceeds support maximum");
    return {a:fromTable/n,b:T.optionWhere(q,"b",(_,i,txt)=>{
      const [x,y]=txt.split(" and ");return [a,z].every(v=>T.close(affine(x,v[0]),v[1])&&T.close(affine(y,v[0]),v[2]));
    }),c:a[0],d:z[0],e:Math.min(...feasible.map(v=>v[3])),f:Math.max(...feasible.map(v=>v[3])),g:e};
  },
  "t5-cw4-unknown-reporting-window/recover-coefficient-from-decrease-duration/words":(q,T)=>{
    const {mode,c,d,H,D,obs,rising}=q.params;
    const derivative=(x,a)=>x*x-2*c*x+a;
    const duration=(a,end)=>{
      const f=x=>derivative(x,a);
      if(f(c)>=0)return 0;
      const left=f(0)===0?0:T.bisect(f,0,c);
      const right=f(end)<=0?end:T.bisect(f,c,end);
      return right-left;
    };
    const candidates=[2*c,c+d].map(w=>T.range(0,c*c).filter(a=>Math.abs(duration(a,w)-D)<1e-7));
    T.require(q.course==="ai-sl"&&q.syllabus.join()==="5.3,5.2,2.2"&&q.calculator&&q.marks===13,"strict AI SL scope");
    T.require(candidates.every(list=>list.length<=1),"distinct parameters cannot produce an equal positive duration in a window");
    T.require(derivative(c,c*c)===0&&duration(c*c,c+d)===0,"stationary instant does not count toward decreasing duration");
    T.require(obs===null||(obs>c+d&&obs<=2*c),"later observation is outside short and inside physical window");
    if(mode==="endpoint")T.require(derivative(c+d,candidates[1][0])===0,"short root on closed-window boundary");
    const fit=candidates.map(list=>list.length>0&&(obs===null||(derivative(obs,list[0])>0)===rising));
    const which=fit[0]?(fit[1]?"both":"full"):(fit[1]?"short":"neither");
    // Root-option geometry is checked on a fresh radius, unrelated to the case generator's inversion.
    const r=1+c%3, a=c*c-r*r;
    T.require([c-r,c+r].every(t=>derivative(t,a)===0)&&derivative(c,a)<0&&H>=2*c**3,"derivative roots bound decreasing interval");
    const value=(j,label)=>candidates[j][0]??T.optionWhere(q,label,x=>x==="no");
    return {a:T.optionWhere(q,"a",(_,i,text)=>{const terms=text.match(/^\$t\^2-(\d+)t\+a\$$/);return terms&&Number(terms[1])===2*c;}),
      b:T.optionWhere(q,"b",(_,i,text)=>text.startsWith("$"+c+"-s$ and $"+c+"+s$; between")),
      c:value(0,"c"),d:value(1,"d"),e:T.optionWhere(q,"e",x=>x===which)};
  }
};
