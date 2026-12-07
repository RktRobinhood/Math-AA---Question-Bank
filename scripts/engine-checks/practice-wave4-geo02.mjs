/* Independent reconstruction from all measured sides and the shoelace area. */
export default {
  "t3-cw4-sss-ambiguous-footprint/use-an-unmeasured-diagonal-to-choose-a-footprint/diagram":(q,T)=>{
    const {L,squares,band,secondBand,finish,mode,rescan}=q.params;
    const project=(a,b)=>{
      const x=(a+L*L-b)/(2*L);
      return [x,Math.sqrt(a-x*x)];
    };
    const [x,y]=project(squares[0],squares[1]),[u,v]=project(squares[2],squares[3]);
    const a=[0,0],b=[x,y],c=[L,0],d=[u,v],dOther=[u,-v];
    const cross=([x,y],[u,v])=>x*v-y*u;
    const area=arr=>Math.abs(arr.reduce((s,p,i)=>s+cross(p,arr[(i+1)%arr.length]),0))/2;
    const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    const same=dist(b,d),other=dist(b,dOther);
    const sides=[area([a,b,c,d]),area([a,b,c,dOther])];
    const within=([low,high],value)=>100*value*value>=low*low-1e-8&&100*value*value<=high*high+1e-8;
    const decision=range=>within(range,same)?within(range,other)?"both":"same":within(range,other)?"opposite":"neither";
    T.require(q.course==="ai-sl"&&q.syllabus.join()==="3.2"&&q.calculator&&q.marks===13,"strict AI SL technology scope");
    const rel=(a,b,p)=>cross([b[0]-a[0],b[1]-a[1]],[p[0]-a[0],p[1]-a[1]]);
    T.require([rel(a,b,d),rel(b,c,d),rel(c,a,d)].every(z=>z<0),"strict same-side containment");
    T.require(sides[0]>0&&sides[1]>sides[0]&&same>0&&other-same>=1-1e-8,"nondegenerate and distinguishable");
    T.require(decision(band)===mode,"closed band actually identifies the intended layouts");
    if(finish==="rescan")T.require(decision(secondBand)===rescan,"independent rescan behaves as stated");
    const num=txt=>[...txt.matchAll(/\$(-?\d+(?:\.\d+)?)\$/g)].map(m=>Number(m[1]));
    const pair=(label,val)=>T.optionWhere(q,label,(_,i,txt)=>{const a=num(txt);return a.length===2&&a.every((x,j)=>T.close(x,val[j]));});
    return {a:pair("a",[x,u]),b:pair("b",[y,v]),c:pair("c",sides),d:same,e:other,
      f:T.optionWhere(q,"f",x=>x===decision(band)),g:T.optionWhere(q,"g",x=>x===(finish==="tolerance"?"strict":decision(secondBand)))};
  }
};
