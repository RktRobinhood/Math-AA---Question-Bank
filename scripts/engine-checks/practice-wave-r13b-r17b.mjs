export default {
  "t1-ai-matrix-algebra/audit-a-recurrence-register-order/equation":(q,T)=>{
    const {a,b,previous:p,current:c}=q.params;
    const original=([u,v])=>[a*u+b*v,u];
    const reverse=([u,v])=>original([v,u]).reverse();
    const matrix=fn=>{
      const c1=fn([1,0]), c2=fn([0,1]);
      return [c1[0],c2[0],c1[1],c2[1]];
    };
    for (const [i,fn] of [[0,original],[1,reverse]]) {
      const actual=q.parts[i].answer.options[q.parts[i].answer.correct].match(/\\begin\{pmatrix\}\s*([0-9\s&\\]+)\\end\{pmatrix\}/);
      T.require(Boolean(actual));
      T.require(JSON.stringify(actual[1].match(/\d+/g).map(Number))===JSON.stringify(matrix(fn)));
    }
    const ok=[original([c,p]),reverse([p,c])], wrong=original([p,c]);
    T.require(JSON.stringify(ok[0])===JSON.stringify(ok[1].slice().reverse())&&JSON.stringify(ok[1])!==JSON.stringify(wrong));
    const which=(label,value)=>T.optionWhere(q,label,v=>JSON.stringify(v)===JSON.stringify(value));
    return {c:which("c",ok),d:which("d",wrong)};
  },
  "fn-ai-sinusoidal-model/overlap-of-two-sensor-threshold-intervals/graph":(q,T)=>{
    const {period,H,models}=q.params;
    const evaluations=models.map(m=>t=>m.base+m.amp*Math[m.kind](2*Math.PI*t/period)-H);
    const roots=f=>T.roots(f,0,period,480).filter(t=>t>1e-8&&t<period-1e-8);
    const intervals=(fs,points)=>points.slice(1).flatMap((t,i)=>fs.every(f=>f((t+points[i])/2)>=0)?[[points[i],t]]:[]);
    const theoretical=evaluations.map(f=>intervals([f],[0,...roots(f),period]));
    const all=[0,...evaluations.flatMap(roots).sort((a,b)=>a-b),period];
    const joint=intervals(evaluations,all), duration=joint.reduce((sum,[l,r])=>sum+r-l,0);
    T.require(joint.length>0&&duration>0&&duration<period);
    const possible=(label,idx)=>T.optionWhere(q,label,v=>Array.isArray(v)&&v.length===theoretical[idx].length
      &&v.every(([l,r],i)=>T.close(l*period/12,theoretical[idx][i][0])&&T.close(r*period/12,theoretical[idx][i][1])));
    T.require(evaluations.every((f,i)=>roots(f).every(t=>Math.abs(evaluations[1-i](t))>1e-6)));
    return {a:possible("a",0),b:possible("b",1),c:duration,d:T.optionWhere(q,"d",v=>v==="threshold")};
  },
};
