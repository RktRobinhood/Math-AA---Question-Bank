export default {
  "t5-wave3-same-volume-profiles/use-volume-and-radius-to-distinguish-profiles/words":(q,T)=>{
    const {R,L,j,level,floor,mode,designFloor}=q.params;
    const profile=(x,k)=>R+k*((2*x/L-1)**2-1/3);
    const integrate=f=>{
      const n=120,h=L/n;
      let y=f(0)+f(L);
      for(let i=1;i<n;i++)y+=(i%2===0?2:4)*f(i*h);
      return y*h/3;
    };
    const close=(a,b,tol=1e-8)=>Math.abs(a-b)<tol;
    const minimum=k=>Math.min(...Array.from({length:121},(_,i)=>profile(L*i/120,k)));
    const k=j/4;
    T.require(close(integrate(x=>profile(x,k)),R*L)&&close(integrate(x=>profile(x,-k)),R*L),"independent quadrature checks equal area");
    const reference=integrate(x=>profile(x,0)**2),v=integrate(x=>profile(x,k)**2);
    T.require(close(v,integrate(x=>profile(x,-k)**2))&&v>reference,"different shapes have equal volume, larger than cylinder");
    const one=integrate(x=>profile(x,1)**2);
    const magnitude=Math.sqrt((v-reference)/(one-reference));
    T.require(close(magnitude,k),"independently invert volume using integrated unit benchmark");
    let last;
    if(mode==="threshold"){
      const a=minimum(k)>=floor/24-1e-9,b=minimum(-k)>=floor/24-1e-9;
      const fit=a?(b?"both":"positive"):(b?"negative":"neither");
      T.require(fit===(level>=2?"neither":level>=0?"positive":"both"),"all tolerance boundaries are intentional");
      last=T.optionWhere(q,"d",x=>x===fit);
    }else{
      const direction=mode==="minus-cap"?-1:1, needed=R-designFloor/6;
      let a=0,b=R;
      for(let i=0;i<42;i++){
        const mid=(a+b)/2;
        if(minimum(direction*mid)>=needed-1e-12)a=mid;else b=mid;
      }
      last=(a+b)/2;
      T.require(last>0&&minimum(direction*last)>=needed-1e-8,"feasible global radius bound at exact endpoint");
    }
    T.require(q.course==="ai-hl"&&q.calculator&&q.marks===13&&q.syllabus.includes("5.12")&&q.syllabus.includes("5.11"),"AI HL calculus content and calculator fit");
    return {a:integrate(x=>profile(x,k)),b:T.optionWhere(q,"b",x=>x==="quadratic"),c:magnitude,d:last};
  }
};
