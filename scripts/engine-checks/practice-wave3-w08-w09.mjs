// Independent solution oracles: quadratic roots plus reciprocal-domain intersection;
// raw moment Pearson and rank-by-count Spearman for each retained file.
export default {
  "n1-wave3-log-product-bounds/classify-bounded-quadratic-settings/equation": (q,T) => {
    const {mode,policy,d,l,u,s,delta}=q.params, p=d*d;
    const valid = total => {
      const disc = total*total-4*p;
      if(disc < -1e-10) return [];
      if(Math.abs(disc)<1e-10) return total/2>=l && total/2<=u?[total/2]:[];
      const high=(total+Math.sqrt(disc))/2;
      return [p/high,high].filter(a=>a>=l-1e-9 && a<=u+1e-9);
    };
    const roots=valid(s), lo=Math.max(l,p/u), hi=Math.min(u,p/l);
    T.require(q.marks===13 && !q.calculator && roots.length<=2 && l<d && d<u,"AA paper and finite positive domain");
    T.require(roots.every(x=>T.close(x+p/x,s)),"each admissible root yields the reported total");
    T.require(mode==="none"?roots.length===0:mode==="one"||mode==="tied"?roots.length===1:mode==="reverse"?roots.length>=1:roots.length===2,"intended solution-count branch");
    const gap=Math.max(Math.abs(lo-p/lo),Math.abs(hi-p/hi)), lastTotal=hi+p/hi;
    T.require(valid(lastTotal).length===2 && valid(lastTotal+0.001).length<2,"attained limiting sum and excluded right-neighbour");
    let end=gap;
    if(policy!=="maximum"){
      const lower=Math.hypot(delta,2*d), possible=valid(lower).length===2;
      const label=possible?(valid((lower+lastTotal)/2).length===2 && lastTotal-lower>1e-8?"range":"point"):"impossible";
      T.require(policy===label,"intended safety conclusion from actual roots and attainable bounds");
      end=T.optionWhere(q,"e",x=>x===label);
    }
    return {a:p,b:l+p/l,c:u+p/u,d:roots.length,e:end};
  },
  "t4-wave3-paired-correlation-audit/audit-pearson-and-spearman-across-corrections/table": (q,T) => {
    const {mode,rows,cut}=q.params;
    const sum=a=>a.reduce((s,v)=>s+v,0);
    const rank=a=>a.map(x=>1+a.filter(t=>t<x).length+(a.filter(t=>t===x).length-1)/2);
    const r=(x,y)=>{
      const n=x.length,sx=sum(x),sy=sum(y),xx=sum(x.map(v=>v*v)),yy=sum(y.map(v=>v*v)),xy=sum(x.map((v,i)=>v*y[i]));
      return (n*xy-sx*sy)/Math.sqrt((n*xx-sx*sx)*(n*yy-sy*sy));
    };
    const scores=list=>{
      const x=list.map(row=>row[1]),y=list.map(row=>row[2]);
      return [r(x,y),r(rank(x),rank(y))];
    };
    const sets=[rows,rows.filter(x=>x[0]!=="P"),rows.filter(x=>x[0]!=="Q")];
    const v=sets.map(scores);
    T.require(q.calculator && q.marks===12 && sets.map(x=>x.length).join(",")==="9,8,8","AI paper and one entire paired row removed each time");
    T.require(v.flat().every(x=>Number.isFinite(x) && Math.abs(x)>.02 && Math.abs(x)<=1),"defined and unambiguous coefficients");
    T.require(sets.every(x=>new Set(x.map(r=>r[2])).size < x.length),"rank ties survive either correction");
    const stable=[0,1].map(i=>v.every(a=>a[i]>0)), stableKey=stable.every(Boolean)?"both":stable[0]?"pearson":stable[1]?"spearman":"neither";
    let end;
    if(mode==="positive" || mode==="direction"){
      T.require(mode==="positive"?stableKey==="neither":stableKey==="pearson"||stableKey==="spearman","intentional sign pattern");
      end=T.optionWhere(q,"g",x=>x===stableKey);
    } else if(mode==="reverse"){
      const thresholds=[];
      for(let m=0;m<=100;m++) if(v.slice(1).every(row=>row.every(x=>x>=m/100))) thresholds.push(m/100);
      T.require(thresholds.length>1 && thresholds.length<100 && stable.every(Boolean),"meaningful reverse threshold");
      end=thresholds.at(-1);
    } else {
      const count=v.slice(1).map(a=>a.filter(x=>x>=cut).length), [pa,qa]=count.map(x=>x===2);
      T.require(mode==="both"?pa&&qa:mode==="neither"?!pa&&!qa:Number(pa)+Number(qa)===1,"intentional pass pattern");
      T.require(v.slice(1).flat().every(x=>Math.abs(x-cut)>.015),"policy not decided by rounding");
      end=T.optionWhere(q,"g",x=>x===(pa?(qa?"both":"p"):(qa?"q":"neither")));
    }
    return {a:v[0][0],b:v[0][1],c:v[1][0],d:v[1][1],e:v[2][0],f:v[2][1],g:end};
  },
};
