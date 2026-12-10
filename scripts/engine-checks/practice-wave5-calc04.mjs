/* Independent numeric differentiation and exact-on-quadratics Simpson integration. */
export default {
  "t5-cw5-tangent-area-window/identify-a-tangent-from-area-windows/words":(q,T)=>{
    const {k,m,b,c,right,full,mode,recorded}=q.params;
    const curve=x=>k*x*x+b*x+c;
    const gap=(x,t)=>curve(x)-curve(t)-(curve(t+.5)-curve(t-.5))*(x-t);
    const area=(t,L=0,U=right)=>T.integrate(x=>gap(x,t),L,U,8);
    const domain=T.range(0,right,.25), solutions=domain.filter(t=>T.close(area(t),full));
    const which=(L,U)=>!T.close(area(solutions[0],L,U),area(solutions[1],L,U));
    const val=mode==="identify"?solutions.find(t=>T.close(area(t,0,2),recorded)):
      mode==="new-minimum"?domain.find(t=>T.close(area(t),recorded)):domain.filter(t=>T.close(area(t),recorded)).length;
    T.require(q.course==="aa-sl"&&q.syllabus.join()==="5.4,5.11"&&!q.calculator&&q.marks===12,"strict AA SL scope");
    T.require(solutions.length===2&&solutions[0]+solutions[1]===2*m&&solutions.every(Number.isInteger),"two distinct symmetric exact solutions");
    T.require(which(0,2)&&!which(m-1,m+1),"the symmetric window cannot identify the tangent");
    T.require(T.close(gap(m+1,m),k)&&T.close(area(0),area(right))&&area(m)<full&&area(0)>full,"unique minimum and equal endpoint maxima");
    return {a:T.option("line"),b:k,c:solutions[0],d:T.option("a"),e:val};
  }
};
