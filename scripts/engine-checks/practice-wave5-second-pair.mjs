/* Independent checks for rational optima and sensor information in Wave 5. */
export default {
  "t5-cw5-rational-response-audit/test-rational-peak-report-and-restrict-domain/words":(q,T)=>{
    const {mode,p,a,reported,lo,hi}=q.params;
    const b=p*p/(a-2*p),f=x=>x*(a-x)/(x+b);
    const candidates=[lo,hi,...(lo<p&&p<hi?[p]:[])];
    const opt=candidates.reduce((x,y)=>f(x)>=f(y)?x:y);
    T.require(q.course==="aa-hl"&&q.syllabus.join()==="5.6,5.8"&&!q.calculator&&q.marks===13,"AA HL no-calculator scope and marks");
    T.require(b>0&&0<lo&&lo<hi&&hi<=a&&0<p&&p<a,"valid positive denominator, peak and restricted interval");
    T.require((mode==="height-conflict")!==T.close(f(p),reported,1e-10),"conflicting reports are mathematically impossible");
    T.require(T.close(T.extremum(f,lo,hi).value,f(opt),1e-7),"independent interval search checks the exact constrained answer");
    return {a:T.option("quotient"),b,c:f(p),d:T.option("global"),e:opt,f:f(opt)};
  },
  "t5-cw5-saddle-sensor-recovery/recover-saddle-trajectory-and-test-sensors/words":(q,T)=>{
    const {channel,u,v,k,h,i,j,l,x0,xT,c,d}=q.params;
    const a=(2*xT-x0)/3,b=x0-a;
    T.require(q.course==="ai-hl"&&q.syllabus.join()==="1.15,5.17"&&q.calculator&&q.marks===13,"AI HL technology scope and marks");
    T.require(h+i*u===k&&j+l*u===k*u&&h+i*v===-k&&j+l*v===-k*v&&u!==v&&k>0,"two distinct exact eigenpairs");
    T.require(a+b===x0&&2*a+b/2===xT&&Number.isInteger(a)&&Number.isInteger(b),"both readings recover exact coefficients");
    const crossing=a*b<0&&-b/a>1,time=crossing?Math.log(-b/a)/(2*k):null;
    if(crossing) T.require(T.close(a*Math.exp(k*time)+b*Math.exp(-k*time),0,1e-8),"computed crossing is on the y-axis");
    const projection=(alpha,beta,a0,b0,scale)=>a0*(alpha+beta*u)*scale+b0*(alpha+beta*v)/scale;
    T.require([1,2,4,8].every(scale=>projection(-u,1,0,c,scale)===projection(-u,1,d,c,scale))&&d!==0,"stable-only readout hides convergence or divergence");
    T.require(projection(-v,1,d,c,1)===(u-v)*d&&projection(-v,1,0,c,2)===0&&u*v!==0,"growing-only readout detects stability; y retains both modes");
    const long=a===0?"origin":a>0?"right":"left";
    const sensor={"stable-only":"same-and-split","unstable-zero":"converge-not-position","unstable-nonzero":"diverge-not-position","sees-both":"y"}[channel];
    return {a:k,b:T.option("stable"),c:a,d:b,e:crossing?time:T.option(long),f:T.option(sensor)};
  }
};
