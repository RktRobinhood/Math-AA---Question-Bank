/* Independent reflected-line intersections and continuous coverage oracle. */
export default {
  "t2-cw4-reflected-path-choice/guarantee-a-reflected-path-before-or-after-measuring/diagram":(q,T)=>{
    const {h,e,L,U,R,V,X,centre,promised,mode}=q.params;
    const intercept=(target,mirror)=>{
      const reflected=2*mirror-1;
      const m=(reflected-2)/(target-h);
      return h+(mirror-2)/m;
    };
    const bands=q.graph.shapes.slice(0,2).map((s,i)=>{
      const y=s.from[1], factor=intercept(h+1,y)-h;
      return [s.from[0],s.to[0]].map(x=>h+(x-h)/factor);
    });
    T.require(q.course==="aa-sl"&&q.syllabus.join()==="2.1,2.2"&&!q.calculator&&q.marks===13,"strict AA SL Paper 1 scope");
    T.require(bands.flat().every((x,i)=>T.close(x,[L,U,R,V][i])),"drawn mirror endpoints agree with inverse intersections");
    const within=(x,band)=>x>=band[0]-1e-8&&x<=band[1]+1e-8;
    const classify=d=>{
      const lo=d-e,hi=d+e;
      const cuts=[lo,...bands.flat().filter(x=>x>lo&&x<hi),hi].sort((a,b)=>a-b);
      const samples=[...cuts,...cuts.slice(1).map((x,i)=>(x+cuts[i])/2)];
      const fixed=bands.some(b=>samples.every(x=>within(x,b)));
      const flexible=samples.every(x=>bands.some(b=>within(x,b)));
      return fixed?"both":flexible?"after":"none";
    };
    T.require(classify(promised)==="both"&&promised+e===V,"included closed right endpoint");
    T.require(classify(centre/2)===(mode==="disjoint"?"none":mode==="wide"?"both":"after"),"mode matches independent continuous coverage");
    const length=y=>Math.hypot(X-h,2*y-1-2);
    T.require(length(0)<length(4),"lower path is strictly shorter when both available");
    return {a:intercept(X,4),b:intercept(X,0),c:Math.round(bands[0][0]),d:Math.round(bands[1][1]),
      e:T.optionWhere(q,"e",x=>x===(length(0)<length(4)?"lower":"upper")),
      f:T.optionWhere(q,"f",x=>x===classify(centre/2)),g:T.optionWhere(q,"g",x=>x===classify(promised))};
  }
};
