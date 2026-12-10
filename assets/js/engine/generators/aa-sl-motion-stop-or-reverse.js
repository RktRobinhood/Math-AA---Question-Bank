/* AA SL/HL 5.9: zero velocity need not imply a reversal. */
(function(root){
  "use strict";
  const E=root.QBEngine, {ans}=E;
  const P=(prompt,marks,answer,working)=>({prompt,marks,answer,working});
  E.registerAll({home:"aa-sl",calculator:false},[{
    type:"t5-kinematics-motion",notFor:["ai-sl","ai-hl"],unknown:"stop-or-reverse",representation:"equation",format:"value",levels:[3],
    syllabus:["5.9"],skills:["SL5.9.velocity-acceleration","SL5.9.rest-and-direction"],
    title:"Is the particle at rest or reversing?",
    build({rng}){
      const lo=rng.int(1,8), hi=lo+rng.int(2,7);
      const touch=rng.int(0,1)?lo:hi, cross=lo+hi-touch, a=rng.int(1,4)*(rng.int(0,1)?1:-1), end=hi+rng.int(1,4);
      const fmt=n=>n<0?'('+n+')':String(n);
      const lead=a===1?"":a===-1?"-":a;
      const acceleration=a*(cross-touch)**2;
      return {params:{touch,cross,a,end},stem:`A particle moves along a straight line. Its velocity, in metres per second, is $v(t)=${lead}(t-${touch})^{2}(t-${cross})$ for $0\\leq t\\leq${end}$, where $t$ is measured in seconds.`,parts:[
        P("Find the first time at which the particle is at rest, in seconds.",1,ans.int(lo),[`Set $v(t)=0$. The roots are $t=${touch}$ and $t=${cross}$, so the first time is $t=${lo}$.`]),
        P("Find the second time at which the particle is at rest, in seconds.",1,ans.int(hi),[`The later root is $t=${hi}$.`]),
        P("Find the time at which the particle changes direction, in seconds.",2,ans.int(cross,{misconceptions:[{value:touch,text:"The squared factor is positive on both sides of this time. Velocity is zero there, but it does not change sign."}]}),[
          `The squared factor $(t-${touch})^2$ is positive on both sides of $t=${touch}$. The factor $t-${cross}$ changes sign at $t=${cross}$, and the other factors are nonzero there.`,
          `Only $t=${cross}$ is a reversal.`]),
        P("Find the acceleration at the time when the particle changes direction, in metres per second squared.",3,ans.int(acceleration,{misconceptions:[{value:0,text:"At the reversal the velocity is zero, but acceleration is the derivative of velocity."}]}),[
          `$v'(t)=${lead}\\left(2(t-${touch})(t-${cross})+(t-${touch})^2\\right)$.`,
          `The first term vanishes when $t=${cross}$, so $v'(${cross})=${a}\\times${fmt(cross-touch)}^2=${acceleration}$.`])
      ]};
    }
  }]);
})(typeof globalThis !== "undefined" ? globalThis : this);
