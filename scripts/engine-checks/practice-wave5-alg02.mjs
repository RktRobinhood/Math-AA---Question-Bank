/* Reconstruct the two errors from the original observations; evaluate independently. */
export default {
  "t1-cw5-clock-scale/separate-clock-and-scale-errors/words":(q,T)=>{
    const {base,a,b,c,time,checkTime,ra,rb,mode,recorded,replacement}=q.params;
    const r=ra/(a*base**time), s=rb/(b*(base*base)**time);
    const h=(Math.log(s)-Math.log(r))/Math.log(base), k=r/Math.exp(h*Math.log(base));
    const actual=(coef,basis,t)=>coef*k*basis**(t+h);
    const guess=actual(c,base**3,checkTime);
    T.require(q.course==="aa-sl"&&q.syllabus.join()==="1.7,2.9"&&!q.calculator&&q.marks===14,"strict AA SL Paper 1 scope");
    T.require(T.close(actual(a,base,time),ra)&&T.close(actual(b,base**2,time),rb),"distinct bases reconstruct both readings");
    T.require(!T.close(guess,recorded)&&Number.isInteger(ra)&&Number.isInteger(rb),"valid contradictory integer check");
    T.require(T.close(base**h,s/r)&&h!==1&&h!==0,"exact log is nontrivial");
    const displayedBase=base**3;
    const equalBaseRatio=replacement/(b*displayedBase**(checkTime/3));
    if(mode!=="new-reading")T.require(checkTime!==time&&T.close(displayedBase**(1/3),base),"different written exponent is the same growth factor at a new time");
    if(mode!=="new-reading")T.require(mode==="same-base"?T.close(equalBaseRatio,r):!T.close(equalBaseRatio,r),"same-base readings either coincide or contradict");
    return {a:r,b:s/r,c:T.option("clock"),d:k,e:Math.round(guess),
      f:T.option(mode==="new-reading"?"no":T.close(equalBaseRatio,r)?"many":"zero")};
  }
};
