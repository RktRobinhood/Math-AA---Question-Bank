/* Independent Lagrange interpolation, geometric recurrence, and threshold enumeration. */
export default {
  "t2-cw5-model-agreement/plan-before-choosing-a-model/words":(q,T)=>{
    const {day,data,trigger,mode,winner}=q.params;
    const days=T.range(0,5);
    const quad=t=>Math.round(data[0]*(t-1)*(t-2)/2-data[1]*t*(t-2)+data[2]*t*(t-1)/2);
    const [x,y,z]=data, exp=[x,y,z];
    for(let i=3;i<6;i++)exp.push(Math.round(exp.at(-1)*y/x));
    const pairs=days.map(t=>[quad(t),exp[t]]);
    const possible=days.find(t=>pairs[t].some(v=>v>=trigger));
    const together=days.find(t=>pairs[t].every(v=>v>=trigger));
    const mixed=T.range(1,exp[day]+1).filter(k=>pairs[day].filter(v=>v>=k).length===1);
    T.require(q.course==="ai-sl"&&q.syllabus.join()==="2.5,2.6"&&q.calculator&&q.marks===13,"strict AI SL scope");
    T.require(data.every((v,i)=>quad(i)===v)&&y*y===x*z,"observations fit both models exactly");
    T.require(possible===day&&together===day+1&&mixed.length>1,"there is a genuine planning discrepancy");
    T.require(!mixed.includes(quad(day))&&mixed.includes(exp[day]),"equality handled at both decision boundaries");
    const largest=T.range(1,exp[day]+1).filter(k=>days.find(t=>pairs[t].every(v=>v>=k))===day).at(-1);
    const retained=pairs[day].indexOf(pairs[day][winner]);
    const revised=days.find(t=>pairs[t][retained]>=trigger);
    T.require(largest===quad(day)&&retained===winner,"reverse deadline and new reading are unambiguous");
    return {a:exp[day],b:quad(day),c:possible,d:together,e:mode==="first-guarantee"?largest:mode==="new-count"?revised:mixed.length};
  }
};
