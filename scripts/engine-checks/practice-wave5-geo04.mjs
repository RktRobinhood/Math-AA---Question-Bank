/* Independent angle calculations on the path and brute-force reverse position. */
export default {
  "t3-cw5-two-photo-windows/combine-and-redesign-viewing-windows/words":(q,T)=>{
    const {a,b,end,da,db,h,angle,mode}=q.params;
    const elevation=(x,center,offset)=>Math.atan2(h*(angle===60?Math.sqrt(3):1),Math.hypot(x-center,offset))*180/Math.PI;
    const path=T.range(0,end,.25);
    const fit=(center,offset)=>path.filter(x=>elevation(x,center,offset)>=angle-1e-10);
    const A=fit(a,da),B=fit(b,db),both=A.filter(x=>B.includes(x)), classify=both.length>1?"stretch":both.length?"point":"none";
    T.require(q.course==="ai-sl"&&q.syllabus.join()==="3.2,3.3"&&q.calculator&&q.marks===13,"strict AI SL scope");
    T.require(A.length>1&&B.length>1&&(mode==="touch"?classify==="point":mode==="apart"?classify==="none":classify==="stretch"),"valid intersection class");
    T.require(q.graph.shapes.filter(x=>x.type==="angle"&&x.right).length===2,"plan shows both perpendiculars");
    let endAnswer;
    if(mode==="reverse"){
      const min=2*h/5;
      const candidates=T.range(0,end,.25).filter(j=>{
        const common=A.filter(x=>elevation(x,j,db)>=angle-1e-10);
        return common.length&&common.at(-1)-common[0]>=min;
      });
      endAnswer=candidates.at(-1);
      const above=A.filter(x=>elevation(x,endAnswer+.25,db)>=angle-1e-10);
      T.require(above.at(-1)-above[0]<min,"next possible sample fails length constraint");
    }else if(mode==="touch")endAnswer=both[0];
    else if(mode==="apart")endAnswer=B[0]-A.at(-1);
    else endAnswer=both.at(-1)-both[0];
    const maxHorizontal=h*(angle===60?Math.sqrt(3):1)/Math.tan(angle*Math.PI/180);
    return {a:maxHorizontal,b:A[0],c:B.at(-1),d:T.option(classify),e:endAnswer};
  }
};
