export default {
  "t4-wave3-density-two-targets/fit-variance-and-central-probability/words":(q,T)=>{
    const {mode,p,q:den,L,U}=q.params, w=p/den;
    const quadrature=(fn,min,max)=>{
      const h=(max-min)/80;let total=fn(min)+fn(max);
      for(let i=1;i<80;i++)total+=(i%2?4:2)*fn(min+h*i);
      return total*h/3;
    };
    const stats=k=>{
      const f=x=>1+k*x*x, c=1/quadrature(f,-1,1);
      const mean=c*quadrature(x=>x*f(x),-1,1);
      return {c,mean,medianCheck:c*quadrature(f,-1,0),variance:c*quadrature(x=>x*x*f(x),-1,1)-mean*mean,prob:c*quadrature(f,-w,w)};
    };
    const vl=stats(L/5).variance, pu=stats(U/5).prob;
    const tests=[-1,L/5-.05,L/5,L/5+.05,U/5-.05,U/5,U/5+.05,10].filter(x=>x>=-1);
    const enoughV=x=>x>vl-2e-8, enoughP=x=>x>pu-2e-8;
    for(const k of tests){
      const r=stats(k);
      T.require(Math.abs(r.mean)<1e-10&&Math.abs(r.medianCheck-.5)<1e-10&&Math.abs(r.c*(2+2*k/3)-1)<1e-10,"independent quadrature checks symmetry and normalisation");
      T.require(enoughV(r.variance)===(k>=L/5-1e-9)&&enoughP(r.prob)===(k<=U/5+1e-9),"independent integration confirms both bound directions");
    }
    const feasible=enoughV(stats(U/5).variance)&&enoughP(stats(L/5).prob);
    T.require(q.course==="aa-hl"&&!q.calculator&&q.marks===13&&q.syllabus.length===1&&q.syllabus[0]==="4.14","strict worksheet same-syllabus fit");
    let last;
    if(mode==="max-probability")last=stats(L/5).prob;
    else if(mode==="max-variance")last=stats(U/5).variance;
    else if(mode==="interval"){T.require(feasible&&U>L,"two distinct feasible endpoints");last=stats(L/5).prob-pu;}
    else if(mode==="empty"){T.require(!feasible&&U<L,"must relax the central requirement");last=pu-stats(L/5).prob;}
    else if(mode==="strict"){
      T.require(feasible&&L===U&&stats(L/5).prob===pu,"inclusive singleton fails strict target");last=T.optionWhere(q,"e",k=>k==="none");
    }else{
      T.require(mode==="empty"?!feasible:feasible,"intentional feasibility case");last=T.optionWhere(q,"e",k=>k===(feasible?"lo":"none"));
    }
    return {a:T.optionWhere(q,"a",k=>k==="c"),b:T.optionWhere(q,"b",k=>k==="both"),c:T.optionWhere(q,"c",k=>k==="right"),d:T.optionWhere(q,"d",k=>k===(feasible?"interval":"none")),e:last};
  }
};
