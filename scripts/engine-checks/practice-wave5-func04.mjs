/* Enumerate intersections on monotone pieces, and test the sign evidence. */
export default {
  "t2-cw5-hidden-modulus-branch/identify-input-after-taking-output-modulus/words":(q,T)=>{
    const {c,h,l,u,target,mode}=q.params;
    const f=x=>(x-c)**2-h*h, value=x=>Math.abs(f(x));
    const pieces=[[l,c-h],[c-h,c],[c,c+h],[c+h,u]];
    const roots=k=>{
      const all=[];
      for(const [a,b] of pieces){
        if(T.close(value(a),k)){all.push(a);continue;}
        if(T.close(value(b),k)){all.push(b);continue;}
        if((value(a)-k)*(value(b)-k)<0)all.push(T.bisect(x=>value(x)-k,a,b));
      }
      return all.filter((x,i)=>!all.slice(0,i).some(y=>T.close(x,y)));
    };
    const viable=pieces.map(([a,b],i)=>({i,range:[value(a),value(b)].sort((x,y)=>x-y)}))
      .filter(x=>x.range[0]===0&&x.range[1]>=target);
    T.require(q.course==="aa-hl"&&q.syllabus.join()==="2.14,2.16"&&!q.calculator&&q.marks===13,"strict AA HL scope");
    T.require(viable.length===1&&[0,3].includes(viable[0].i),"only one outer interval covers the stipulated range");
    T.require(roots(0).length===2&&roots(h*h).length===3,"zeros and central root counted only once");
    const ds=[0,.5,h*h,Math.min(value(l),value(u)),Math.max(value(l),value(u))];
    for(const z of ds){
      const xs=roots(z), keys=xs.map(x=>[f(x)<-1e-10,x>=c].join());
      T.require(new Set(keys).size===xs.length,"combined evidence always determines the input");
    }
    const key=viable[0].i===0?"left":"right";
    return {a:roots(0).length,b:roots(h*h).length,c:T.option(key),d:T.option(key),
      e:mode==="both-flags"?T.option("yes"):mode==="right-only"?roots(.5).filter(x=>x>=c).length:Math.min(value(l),value(u))};
  }
};
