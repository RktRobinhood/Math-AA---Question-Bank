export default {
  "t1-ai-approx-bounds/rounded-area-claim-and-witness/words": (q, T) => {
    const { l, w, claims } = q.params;
    const fits = ([x,y]) => Math.round(x)===l && Math.round(y)===w;
    const product = ([x,y]) => x*y;
    // Search a fine grid around each display and verify the inclusive lower edge.
    const areas = T.range(l-1,l+1,1/16).flatMap(x=>T.range(w-1,w+1,1/16).map(y=>[x,y]).filter(fits).map(product));
    const least = Math.min(...areas), goodValue = l*w;
    T.require(fits([l-0.5,w-0.5]) && !fits([l+0.5,w+0.5]));
    const nearUpper = e => product([l+0.5-e,w+0.5-e]);
    const upper = 2*nearUpper(1/1024)-nearUpper(2/1024)+2/(1024**2);
    T.require(T.close(upper,(l+0.5)*(w+0.5)) && areas.every(a=>a<upper));
    const results=claims.map(x=>areas.every(a=>a>=x)?"guaranteed":areas.some(a=>a>=x)?"possible":"impossible");
    T.require(new Set(results).size===3);
    return { a:least, b:upper, c:T.optionWhere(q,"c",v=>v===results[0]), d:T.optionWhere(q,"d",v=>v===results[1]), e:T.optionWhere(q,"e",v=>v===results[2]),
      f:T.optionWhere(q,"f",v=>fits(v) && product(v)>=goodValue),g:T.optionWhere(q,"g",v=>fits(v)&&product(v)<goodValue) };
  },
  "fn-ai-sinusoidal-model/compare-threshold-time-across-observation-windows/graph": (q,T) => {
    const {periods,h1,h2,H,amps,baselines}=q.params;
    // Bracket and numerically solve threshold crossings, then measure each positive interval.
    const duration=(i,limit)=>{
      const f=t=>baselines[i]+amps[i]*Math.cos(8*Math.PI*t/periods[i])-H;
      const changes=[0,...T.roots(f,0,limit,240).filter(x=>x>1e-8&&x<limit-1e-8),limit];
      return changes.slice(1).reduce((sum,b,j)=>sum+(f((changes[j]+b)/2)>=0?b-changes[j]:0),0);
    };
    const f0=duration(0,periods[0]/4)/(periods[0]/4), f1=duration(1,periods[1]/4)/(periods[1]/4);
    T.require(T.close(f0,1/3)&&T.close(f1,1/3));
    const b=duration(0,h1/4), c=duration(1,h1/4), d=duration(0,h2/4), e=duration(1,h2/4);
    T.require((b-c)*(d-e)<0 && Math.min(Math.abs(b-c),Math.abs(d-e))>=0.499999);
    return {a:f0,b,c,d,e,f:T.optionWhere(q,"f",v=>v===(b>c?"a-b":"b-a"))};
  },
};
