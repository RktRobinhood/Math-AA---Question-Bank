/* Independent answer verifiers for the first Wave 4 practice pair. */
export default {
  "t5-cw4-finite-rail-tangents/count-contacts-under-height-range/words": (q,T) => {
    const {L,b,a,tested,window} = q.params;
    const curve=x=>a*x*x/2;
    const tangentHeight=u=>curve(u)+(curve(u+1)-curve(u-1))*(b-u)/2;
    const maxHeight=tangentHeight(b);
    const getContacts=y=>{
      const delta=2*(maxHeight-y)/a;
      if(delta<0)return [];
      const root=Math.sqrt(delta);
      return (root===0?[b]:[b-root,b+root])
        .filter(x=>x>=-1e-10&&x<=L+1e-10);
    };
    const [wl,wh]=window;
    const changes=[wl,wh,tangentHeight(0),tangentHeight(L),maxHeight]
      .filter(x=>x>=wl&&x<=wh).sort((x,y)=>x-y);
    const probes=[...changes];
    for(let i=1;i<changes.length;i++)probes.push((changes[i-1]+changes[i])/2);
    const all=probes.map(y=>getContacts(y).length===2);
    const classification=all.every(Boolean)?"all":all.some(Boolean)?"some":"none";
    T.require(q.course==="ai-sl"&&q.calculator&&q.marks===13&&q.syllabus.join()==="5.4,2.2","AI SL calculator Challenge syllabus");
    T.require(wl<wh&&Number.isInteger(2*wl)&&Number.isInteger(2*wh),"closed half-integer range");
    T.require(probes.every(y=>getContacts(y).every(x=>T.close(tangentHeight(x),y))),"each retained contact hits the stated height");
    return {a:(curve(2)-curve(0))/2,b:T.optionWhere(q,"b",x=>x==="height"),
      c:getContacts(tested).length,d:T.optionWhere(q,"d",x=>x===classification)};
  },
  "t4-cw4-missing-ogive-median/estimate-median-with-missing-count/table": (q,T) => {
    const {edges,cumulative,lo,hi,threshold,witness,rawLow,rawHigh}=q.params;
    const rank=cumulative.at(-1)/2;
    const points=m=>cumulative.map((x,i)=>[edges[i],i===2?m:x]);
    const median=m=>{
      const p=points(m);
      const idx=p.findIndex(([,count])=>count>=rank);
      const [[x0,y0],[x1,y1]]=p.slice(idx-1,idx+1);
      return x1-(y1-rank)*(x1-x0)/(y1-y0);
    };
    const rows=T.range(lo,hi).map(m=>[m,median(m)]);
    const weak=rows.find(([,value])=>value<=threshold+1e-10)[0];
    const strict=rows.find(([,value])=>value<threshold-1e-10)[0];
    const p=points(witness);
    const frequencies=p.slice(1).map(([,c],i)=>c-p[i][1]);
    const expand=values=>values.flatMap((x,i)=>Array(frequencies[i]).fill(x));
    T.require(q.course==="aa-sl"&&q.calculator&&q.marks===13&&q.syllabus.join()==="4.2","strict AA SL scope");
    T.require(weak===witness&&rows.every(([,x],i)=>!i||x<rows[i-1][1]),"unique crossing and sharp ordered bounds");
    T.require([rawLow,rawHigh].every(xs=>xs.every((x,i)=>x>edges[i]&&x<=edges[i+1])),"all listed raw times are in the stated class");
    T.require(T.median(expand(rawLow))<threshold&&T.median(expand(rawHigh))>threshold,"two independently expanded raw records certify opposite medians");
    return {a:T.optionWhere(q,"a",x=>x==="difference"), b:Math.min(...rows.map(([,x])=>x)),c:Math.max(...rows.map(([,x])=>x)),
      d:weak,e:strict,f:T.optionWhere(q,"f",x=>x==="both")};
  }
};
