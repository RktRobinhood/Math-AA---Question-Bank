const cross=(x1,y1,x2,y2,y)=>x1+(x2-x1)*(y-y1)/(y2-y1);
export default {
  "t2-v2-raised-gate/four-contacts-with-required-span/graph":(item,T)=>{
    const {xs,ys,example,n,den}=item.params;
    const contacts=y=>{
      const all=[];
      for(let j=0;j<4;j++) if(Math.min(ys[j],ys[j+1])<=y&&y<=Math.max(ys[j],ys[j+1])) {
        const x=cross(xs[j],ys[j],xs[j+1],ys[j+1],y);
        if(!all.some(other=>Math.abs(other-x)<1e-10))all.push(x);
      }
      return all.sort((a,b)=>a-b);
    };
    const catalogue=Array.from({length:Math.max(...ys)+1},(_,h)=>[h,contacts(h)]).filter(x=>x[1].length===4);
    const allowable=catalogue.filter(([,a])=>a.at(-1)-a[0]>=n/den-1e-10);
    const ex=contacts(example);
    T.require(item.syllabus.join(",")==="2.10"&&item.course==="aa-sl","only AA SL 2.10");
    T.require(allowable.length>=2&&ex.length===4,"width cap preserves more than one whole-number height");
    return {a:catalogue[0][0],b:ex[0],c:ex.at(-1),d:allowable.at(-1)[0]};
  }
};
