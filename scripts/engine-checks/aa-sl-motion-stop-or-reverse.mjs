export default {
  "t5-kinematics-motion/stop-or-reverse/equation":(q,T)=>{
    const {touch,cross,a,end}=q.params;
    const c=[-a*touch*touch*cross,a*(2*touch*cross+touch*touch),-a*(cross+2*touch),a];
    const v=t=>c.reduce((sum,k,i)=>sum+k*t**i,0);
    const rest=Array.from({length:end+1},(_,t)=>t).filter(t=>v(t)===0);
    const reversals=rest.filter(t=>v(t-0.125)*v(t+0.125)<0);
    if(rest.length!==2||reversals.length!==1)throw Error("exactly two roots and one sign change expected");
    const t=reversals[0];
    const accel=(v(t+0.25)-v(t-0.25))/(2*0.25)-a*0.25**2;
    return {a:rest[0],b:rest[1],c:t,d:accel};
  }
};
