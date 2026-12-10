export default {
  "t4-wave3-opposing-batch-payoffs/compare-competing-payoffs/words":(q,T)=>{
    const {mode,a,d,k,gap,va,vb,c,idx}=q.params;
    const rows=[0,1,2,3].map(i=>{
      const size=d*(k+i*gap), success=a*(k+i*gap);
      let trials=0,two=0,one=0;
      for(let x=0;x<size;x++)for(let y=0;y<size;y++)if(x!==y){
        trials++;
        switch(Number(x<success)+Number(y<success)){
          case 1: one++;break;case 2: two++;break;
        }
      }
      return {trials,two,one,na:two*va-c*trials,nb:one*vb-c*trials};
    });
    const strict=rows.reduce((s,r,i)=>s+(r.na>0&&r.nb>0?2**i:0),0);
    const inclusive=rows.reduce((s,r,i)=>s+(r.na>=0&&r.nb>=0?2**i:0),0);
    const n=rows.filter(r=>r.na>0&&r.nb>0).length;
    T.require(/^ai-/.test(q.course)&&q.marks===13&&q.calculator&&rows.every(r=>r.two>0&&r.one>0),"nondegenerate two distinct draw outcomes in AI");
    const shape=mode==="boundary"?strict!==inclusive:mode==="none"?n===0:mode==="all"?n===4:mode==="several"?n===2||n===3:n===1;
    T.require(shape&&rows.every((r,i)=>i===0||rows[i-1].two/rows[i-1].trials<r.two/r.trials&&rows[i-1].one/rows[i-1].trials>r.one/r.trials),"deliberate decision class and opposing directions");
    const r=rows[idx];
    let last;
    if(mode==="reverse"){
      last=0;
      while((last+1)*r.trials<=Math.min(r.two*va,r.one*vb))last++;
      T.require(last*r.trials<=r.two*va&&last*r.trials<=r.one*vb,"greatest whole-credit fee is feasible");
    }else last=T.optionWhere(q,"e",x=>x===String(mode==="boundary"?inclusive:strict));
    return {a:r.two/r.trials,b:r.one/r.trials,c:r.na/r.trials,d:r.nb/r.trials,e:last};
  },
  "t3-wave3-segment-panel-envelope/compare-circular-panel-fit/words":(q,T)=>{
    const {mode,half,radii,H,W,A,h,index}=q.params;
    const geometry=(r,long)=>{
      const offset=Math.sqrt((r-half)*(r+half)), theta=2*Math.atan2(half,offset);
      const alpha=long?Math.PI-theta/2:theta/2;
      // Independent polygon calculation. Include the two extremal points of a major arc explicitly when checking width.
      const m=16384, dt=2*alpha/m;
      let area=0,arc=0, x=r*Math.sin(-alpha),y=r*Math.cos(-alpha),start=[x,y];
      for(let j=1;j<=m;j++){
        const next=-alpha+j*dt, u=r*Math.sin(next),v=r*Math.cos(next);
        area+=x*v-u*y;arc+=Math.hypot(u-x,v-y);x=u;y=v;
      }
      area=Math.abs(area+x*start[1]-start[0]*y)/2;
      return {theta,area,arc,width:long?2*r:2*half,height:r-start[1],major:long,r};
    };
    const rows=radii.flatMap(r=>[geometry(r,false),geometry(r,true)]),z=rows[index];
    const isFit=t=>t.width<=W+1e-8&&t.height<=H&&t.area>=A;
    const legal=rows.filter(isFit);
    const cls=mode==="none"?legal.length===0:mode==="several"?legal.length>1:mode==="minor"?legal.length===1&&!legal[0].major:mode==="major"?legal.length===1&&legal[0].major:true;
    T.require(/^aa-/.test(q.course)&&q.marks===13&&q.calculator&&cls,"AA calculator, correctly classified frame geometry");
    let last;
    if(mode==="reverse"){
      // Find radius by solving the equation for the symmetric chord's half-width.
      let lo=Math.max(half,h/2),hi=1000;
      for(let i=0;i<80;i++){const mid=(lo+hi)/2;if(h*(2*mid-h)<half**2)lo=mid;else hi=mid;}
      last=(lo+hi)/2;
    }else if(mode==="audit"){
      T.require(rows.some(t=>t.major&&t.width>W&&t.height<H&&t.area>A),"one full-diameter-only failure");
      last=T.optionWhere(q,"e",x=>x==="width");
    }else{
      const best=legal.slice().sort((a,b)=>a.arc-b.arc)[0];
      last=T.optionWhere(q,"e",x=>x===(best?String(rows.indexOf(best)):"none"));
    }
    return {a:z.theta,b:z.height,c:z.area,d:z.arc,e:last};
  },
};
