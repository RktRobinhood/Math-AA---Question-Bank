/* Verify the marks through an independent numeric angular integral and actual wall coordinates. */
export default {
  "t3-cw5-viewing-window/restore-original-viewing-angle/words":(q,T)=>{
    const {left,right,nextLeft,cap,d,mode}=q.params;
    const pos=n=>d*Math.tan(n*Math.PI/12), f=x=>d/(d*d+x*x);
    const old=T.integrate(f,pos(left),pos(right)), widest=T.integrate(f,pos(nextLeft),pos(cap));
    const needed=old+Math.atan(pos(nextLeft)/d);
    const label=needed>=Math.PI/2-1e-8?"unbounded":T.close(old,widest)?"at-cap":old>widest?"beyond":"inside";
    T.require(q.course==="aa-hl"&&q.syllabus.join()==="3.9,5.15"&&!q.calculator&&q.marks===13,"strict AA HL Paper 1 scope");
    T.require(label===mode&&pos(right)<=pos(cap)&&pos(left)<pos(nextLeft),"correct limiting and wall cases");
    T.require(T.close(old/Math.PI,(right-left)/12)&&T.close(widest/Math.PI,(cap-nextLeft)/12),"numeric integral and exact coefficients agree");
    T.require(q.graph.shapes.some(x=>x.type==="angle"&&x.right),"printed plan shows perpendicular");
    return {a:T.option("atan"),b:old/Math.PI,c:needed/Math.PI,d:T.option(label),e:widest/Math.PI};
  }
};
