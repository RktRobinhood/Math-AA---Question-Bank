/* Independent exact checks of the student-facing divisibility task. */
export default {
  "t1-cw4-divisibility-remainder-proof/test-and-repair-a-divisibility-claim/words":(q,T)=>{
    const {m,s,scale,c,mode,n0,n1,divisor}=q.params;
    const value=(n,offset)=>scale*((n+s)**2+n+s-offset);
    const ints=T.range(0,m-1), matches=offset=>ints.filter(r=>value(r,offset)%divisor===0);
    const current=matches(c);
    T.require(q.course==="aa-sl"&&q.syllabus.join()==="1.6"&&!q.calculator&&q.marks===12,"strict AA SL Paper 1 scope");
    T.require(n0!==n1&&value(n0,c)%divisor===0&&value(n1,c)%divisor===0&&(n0-n1)%m===0,"two passing tests really are from the same remainder class");
    T.require(current.length===2&&ints.some(r=>value(r,c)%divisor!==0),"initial claim is false with two successful remainders");
    for(let n=-3*m;n<=3*m;n++){
      const r=((n%m)+m)%m;
      for(const offset of ints)T.require((value(n,offset)%divisor===0)===matches(offset).includes(r),"reduction applies to negatives and positives");
    }
    const a=mode==="one"?1:mode==="none"?0:2, feasible=ints.filter(i=>matches(i).length===a);
    T.require(feasible.length>0&&(mode!=="one"||feasible.length===1),"reverse instruction has its intended solution");
    const number=(text)=>Number(text.replace(/[^\d-]/g,""));
    const expected=(qv,r)=>value(m*qv+r,c)-value(r,c);
    const rows=T.range(-2,2).flatMap(qv=>ints.map(r=>[qv,r]));
    const formula=(text,qv,r)=>{
      const parsed=text.match(/^.(\d+)q\((\d+)q\+(\d*)r(?:\+(\d+))?(-c)?\).$/);
      return parsed?Number(parsed[1])*qv*(Number(parsed[2])*qv+Number(parsed[3]||1)*r+Number(parsed[4]||0)-(parsed[5]?c:0)):NaN;
    };
    return {a:value(n1,c),b:T.optionWhere(q,"b",(_,i,text)=>value(number(text),c)%divisor!==0),
      c:T.optionWhere(q,"c",(_,i,text)=>rows.every(([qv,r])=>formula(text,qv,r)===expected(qv,r))),
      d:T.optionWhere(q,"d",(_,i,text)=>{const a=[...text.matchAll(/r=(\d+)/g)].map(m=>Number(m[1]));return a.length===current.length&&a.every(r=>current.includes(r));}),
      e:mode==="two"?feasible.at(-1):feasible[0]};
  }
};
