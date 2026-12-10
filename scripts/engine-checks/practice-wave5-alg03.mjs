/* Independently enumerate the original polynomial coefficients and test surviving candidates. */
export default {
  "t1-cw5-asymptote-record/infer-and-test-two-rational-candidates/words":(q,T)=>{
    const {h,q:t,r,s,x,mode,observed}=q.params;
    const valid=[];
    for(const B of T.range(-100,100)){
      const C=-h*t*t-B*t, num=x=>h*x*x+B*x+C;
      if((num(r)===0)===(num(s)===0))continue;
      valid.push({B,pole:num(r)!==0?"right":"left",value:num(x)/((x-r)*(x-s)),u:num(r)/(r-s)});
    }
    const p=valid.find(x=>x.pole==="right"),n=valid.find(x=>x.pole==="left");
    T.require(q.course==="aa-hl"&&q.syllabus.join()==="1.11,2.13"&&!q.calculator&&q.marks===13,"strict AA HL Paper 1 scope");
    T.require(valid.length===2&&p.value>h&&n.value<h,"two distinct viable models and a nonmatching check");
    T.require(p.B>n.B&&p.u!==0&&n.u===0,"original numerators and pole residues");
    const survivors=valid.filter(m=>T.close(m.value,observed));
    if(mode==="reading")T.require(survivors.length===1,"recorded value distinguishes one candidate");
    return {a:h,b:T.option("right"),c:p.u,d:Math.min(...valid.map(x=>x.B)),
      e:T.option(mode==="choose-x"?"allowed":mode==="impossible"?"neither":survivors[0].pole)};
  }
};
