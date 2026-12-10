export default {
  "t3-wave3-hidden-walk-measurement/choose-a-diagnostic-walk-measurement/words":(q,T)=>{
    const {rows,b,c,mode,low,hi,read}=q.params;
    const ways=(k,to)=>{
      let starts=[0];
      for(let j=0;j<k;j++){
        starts=starts.flatMap(i=>i===0?[...rows[0],to]:rows[i]);
      }
      return rows.map((_,j)=>starts.filter(i=>i===j).length);
    };
    let first=null;
    for(let k=1;k<=7;k++){
      const left=ways(k,b),right=ways(k,c);
      const flip=i=>i===b?c:i===c?b:i;
      T.require(left.every((x,i)=>x===right[flip(i)]),"swapping endpoints pairs all directed walks");
      if(k>=low&&k<=hi&&first===null&&left[b]!==right[b])first=k;
    }
    T.require(q.course==="ai-hl"&&q.calculator&&q.marks===12&&q.syllabus.length===1&&q.syllabus[0]==="3.15","AI HL calculator and same-tag worksheet scope");
    if(mode==="limit")T.require(first===null,"measurement limit prevents a diagnostic");
    if(mode==="decode")T.require(first!==null&&ways(first,b)[b]!==ways(first,c)[b],"diagnostic readings are distinct");
    return {a:T.optionWhere(q,"a",k=>k==="b"),b:ways(2,b)[b],c:T.optionWhere(q,"c",k=>k==="no"),
      d:mode==="pooled"?T.optionWhere(q,"d",k=>k==="no"):mode==="decode"?T.optionWhere(q,"d",k=>k===(ways(first,b)[b]===read?"b":"c")):first??0};
  }
};
