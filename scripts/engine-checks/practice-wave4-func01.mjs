/* Independent AI SL verifier: numerical intersection and threshold search on the actual graphs. */
export default {
  "t2-cw4-capped-brightness-agreement/distinguish-display-agreement-from-true-intersection/equation":(q,T)=>{
    const {mode,reverse,x,d,width,a,H,c4,length4,window}=q.params;
    const min=x-width,max=x+width,ceiling=c4/4;
    const f=t=>H-a*(t-(x-d))**2,g=t=>H-a*(t-(x+d))**2;
    const at=T.bisect(t=>f(t)-g(t),min,max), value=f(at), lower=t=>Math.min(f(t),g(t));
    const overlap=ceiling<value;
    const begin=overlap?T.bisect(t=>lower(t)-ceiling,min,at):at;
    const end=overlap?T.bisect(t=>lower(t)-ceiling,at,max):at;
    T.require(q.course==="ai-sl"&&q.syllabus.join()==="2.4"&&q.calculator&&q.marks===12,"strict AI SL calculator scope");
    T.require(T.close(begin,window[0])&&T.close(end,window[1]),"window agrees with both actual graphs");
    T.require(mode===(overlap?"overlap":ceiling===value?"touch":"true-only"),"qualitative case agrees with the graph crossing");
    const actualDisplay=t=>Math.abs(Math.min(f(t),ceiling)-Math.min(g(t),ceiling))<1e-8;
    for(let i=0;i<=150;i++){const t=min+i*(max-min)/150;T.require(actualDisplay(t)===(Math.abs(t-at)<1e-8||(t>=begin-1e-8&&t<=end+1e-8)),"correct display intersection set");}
    const desired=length4/4, lo=at-desired/2, hi=at+desired/2;
    const rev=lower(lo);
    T.require(T.close(rev,lower(hi))&&rev>0&&rev<value,"both endpoints are within the window and below the true crossing");
    T.require(lower(lo-.01)<rev&&lower(hi+.01)<rev,"half-width is sharp");
    if(reverse==="longest-window")T.require(lower(lo+.01)>rev&&lower(hi-.01)>rev,"higher ceilings shrink the interval");
    const numberText=s=>s.replace(/\\[a-z]+/gi,"").replace(/[{}$()]/g,"").trim();
    return {a:T.optionWhere(q,"a",(_,i,text)=>{const a=numberText(text).split(",").map(Number);return a.length===2&&T.close(a[0],at)&&T.close(a[1],value);}),
      b:T.optionWhere(q,"b",(_,i,text)=>{const a=numberText(text);if(!overlap)return a==="Only at "+x+".";const m=a.match(/^From ([\d.]+) to ([\d.]+), inclusive\.$/);return m&&Math.abs(Number(m[1])-begin)<.000501&&Math.abs(Number(m[2])-end)<.000501;}),
      c:rev,d:T.optionWhere(q,"d",(_,i,text)=>text.startsWith(overlap?"The displayed values are also equal at some times when the actual intensities are different":ceiling===value?"The displayed values are equal only when both actual intensities are equal to the maximum reading":"The displayed values are equal only when both actual intensities are equal and below"))};
  }
};
