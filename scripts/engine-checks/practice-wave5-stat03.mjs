/* Verify independent transition squares and iterative evolution of each initial mixture. */
export default {
  "t4-cw5-even-week-transition/infer-weekly-model-from-two-week-matrix/words":(q,T)=>{
    const {n,q:den,d,mode,w}=q.params;
    const displayed=(value)=>{
      const s=value.replace(/\$/g,"");const f=s.match(/^(-?)\\dfrac{(\d+)}{(\d+)}$/);
      return f?(f[1]?-1:1)*Number(f[2])/Number(f[3]):Number(s);
    };
    const [a,b]=q.table.rows[0].slice(1).map(displayed);
    const p=b/(1-a+b), root=Math.sqrt(a-b), mats=[];
    for(const s of [-1,1]){
      const lam=s*root, B=p*(1-lam),A=B+lam;
      const f=x=>A*x+B*(1-x);
      T.require(T.close(f(f(1)),a)&&T.close(f(f(0)),b),"weekly root actually squares to recorded columns");
      if(Math.min(A,B)>=-1e-10&&Math.max(A,B)<=1+1e-10)mats.push({s,A,B,f});
    }
    const plus=mats.find(x=>x.s===1),minus=mats.find(x=>x.s===-1);
    T.require(q.course==="ai-hl"&&q.syllabus.join()==="4.19,1.15"&&q.calculator&&q.marks===15,"strict AI HL scope");
    T.require(T.close(p,n/den)&&T.close(root,1/d)&&mats.length===(mode==="one-model"?1:2),"stationarity and probability admissibility");
    let f;
    if(mode==="odd-week"){
      T.require(Number.isInteger(w)&&w%2===1,"odd week");
      f=1;
      for(let i=0;i<w;i++)f=minus.f(f);
      T.require(T.close(plus.f(plus.f(1)),minus.f(minus.f(1)))&&!T.close(plus.f(1),minus.f(1)),"odd versus even observation");
    }else if(mode==="stationary"){
      T.require(T.close(plus.f(p),p)&&T.close(minus.f(p),p),"both models preserve the starting mix");
      f=T.option("no");
    }else{f=plus.B;}
    return {a:p,b:a-b,c:root,d:plus.A,e:mats.length,f};
  }
};
