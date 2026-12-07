/* Independent cubic discriminant and gradient sign checks for the AA SL variant. */
export default {
  "t5-cw5-gradient-shift-inflexion/use-concavity-to-audit-changing-stationary-points/words":(q,T)=>{
    const {A,d,c,sign,mode,H,flat,min}=q.params;
    const B=-3*A*d*d, derivative=(x,m)=>A*(x-c)**3+B*(x-c)+m;
    const second=x=>3*A*(x-c)**2+B;
    const discriminant=m=>-4*A*B**3-27*A*A*m*m;
    const thresholds=T.range(0,600).filter(m=>discriminant(m)===0);
    T.require(q.course==="aa-sl"&&q.syllabus.join()==="5.7,5.8"&&!q.calculator&&q.marks===13,"AA SL Paper 1 scope and marks");
    T.require(thresholds.length===1&&thresholds[0]===H&&discriminant(H-1)>0&&discriminant(H+1)<0,"one positive boundary and correct number of distinct roots on both sides");
    const concave=T.range(c-2*d,c+2*d).filter(x=>second(x)===0);
    T.require(concave.length===2&&concave.every(x=>second(x-.25)*second(x+.25)<0),"both zeroes change concavity");
    const m=sign*thresholds[0], stationary=concave.find(x=>derivative(x,m)===0);
    const turning=T.range(c-3*d,c+3*d).find(x=>derivative(x,m)===0&&derivative(x-.25,m)<0&&derivative(x+.25,m)>0);
    T.require(stationary===flat&&turning===min&&stationary!==turning,"one stationary inflexion and one local minimum");
    const other=concave.find(x=>x!==stationary);
    return {a:T.option("second"),b:concave[0],c:thresholds[0],d:stationary,e:turning,
      f:mode==="impossible-claim"?T.option("no"):mode==="reverse-observation"?-derivative(other,0):1};
  }
};
