/* Independent enumeration of every switch pattern and bisection of the weighted balance. */
export default {
  "t4-cw5-switch-reports/source-inference-from-two-binomial-reports/words":(q,T)=>{
    const {n,a,b,q:initial,mode,rule}=q.params;
    const cases=[a,b].map(p=>{
      let one=0, any=0, total=0;
      for(let bits=0;bits<2**n;bits++){
        let count=0, mass=1;
        for(let shift=0;shift<n;shift++){
          const twice=Boolean(bits&(1<<shift));
          count+=Number(twice);
          mass*=twice?p:1-p;
        }
        total+=mass;
        if(count>0)any+=mass;
        if(count===1)one+=mass;
      }
      T.require(T.close(total,1)&&0<one&&one<any&&any<1,"valid full pattern distribution");
      return [one,any];
    });
    const post=(w,i)=>w*cases[0][i]/(w*cases[0][i]+(1-w)*cases[1][i]);
    const fair=[0,1].map(i=>T.bisect(w=>post(w,i)-.5,0,1));
    T.require(q.course==="aa-sl"&&q.syllabus.join()==="4.8,4.11"&&q.calculator&&q.marks===14,"strict AA SL Paper 2 scope and marks");
    T.require(Math.abs(fair[0]-fair[1])>.03,"one selection probability cannot balance both reports");
    return {a:cases[0][0],b:post(initial,0),c:post(initial,1),d:fair[rule],
      e:mode==="same-policy"?T.option("no"):mode==="switch-report"?post(fair[rule],1-rule):fair[1-rule]};
  }
};
