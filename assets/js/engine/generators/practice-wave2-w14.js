/* Original Practice Exam form W2-14 from the reviewed ledger #319. */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans}=E;
  const M=x=>"$"+x+"$";
  const dec=x=>(Math.round(x*10)/10).toFixed(1);
  const P=(prompt,marks,answer,working)=>({prompt,marks,answer,working});
  const O=(v,text,why)=>({value:v,text,why});
  E.register({
    home:"aa-sl",notFor:["ai-sl","ai-hl"],calculator:true,
    type:"t4-regression-x-on-y",unknown:"audit-two-reports-with-plausible-outputs",
    representation:"table",format:"mcq",levels:[4],syllabus:["4.10","4.4"],
    skills:["SL4.10.x-on-y-line","SL4.10.choose-line","SL4.10.predict-x","SL4.4.predict"],
    title:"Audit two regression reports that both give plausible speeds",
    build({rng}){
      const offsetX=rng.int(300,660),scaleX=rng.pick([-5,-4,-3,3,4,5]);
      const offsetY=rng.int(0,7),scaleY=rng.int(1,3);
      const near=rng.pick([3.4,3.5,3.6]),far=rng.pick([5.05,5.1,5.15]);
      const X=x=>offsetX+scaleX*(x-130), Y=y=>offsetY+scaleY*y;
      const xs=[100,150,110,140,150].map(X),ys=[1,2,3,4,5].map(Y);
      const nearY=Y(near),farY=Y(far);
      const farEstimate=X(130+9*(far-3)), inverseNear=X(130+(220/9)*(near-3)), corrected=X(130+9*(near-3));
      const ordered=rng.pick([true,false]);
      const L=ordered?"A":"B", R=ordered?"B":"A";
      const first=O("outside","The regression direction is appropriate, but the input is outside the measured current range.","Check the observed currents rather than the observed speeds.");
      const second=O("wrong-fit","The current is in range, but rearranging y on x does not produce the x-on-y fit.","Each regression minimizes residuals for a different predicted variable.");
      const output=O("output-range","The reported estimate is justified because the speed is in the range of measured speeds.","A plausible output does not establish that the input and regression method are suitable.");
      const swap=O("swap","The calculation would be justified if both regression lines were fitted through the mean point.","The two lines pass through the same mean point, but are generally different lines.");
      const a="Report "+L+" used the regression line of "+M("x")+" on "+M("y")+" at "+M("y="+Number(farY.toFixed(2)))+" and estimated "+M(dec(farEstimate))+" rpm.";
      const b="Report "+R+" fitted "+M("y")+" on "+M("x")+", rearranged that equation to make "+M("x")+" the subject, and at "+M("y="+Number(nearY.toFixed(2)))+" estimated "+M(dec(inverseNear))+" rpm.";
      const reviewA=P("Which evaluation of Report "+L+" is correct?",2,ans.choice(rng,first,[second,output,swap],4),[
        "The given current is "+M(String(Number(farY.toFixed(2))))+" A, above the largest measured current of "+M(String(ys[4]))+" A.",
        "The regression direction is correct, but this is extrapolation. An estimated speed within the observed speed range does not make the prediction reliable."
      ]);
      const reviewB=P("Which evaluation of Report "+R+" is correct?",2,ans.choice(rng,second,[first,output,swap],4),[
        "The given current lies between "+M(String(ys[0]))+" A and "+M(String(ys[4]))+" A.",
        "To predict speed from current, regress speed on current. Rearranging the opposite regression changes its algebraic form, not which variable was fitted."
      ]);
      return {
        params:{xs,ys,nearY,farY,farEstimate,inverseNear,corrected,ordered},
        table:{head:[M("x")+" (rpm)",...xs.map(M)],rows:[[M("y")+" (A)",...ys.map(M)]]},
        stem:"A technician records a motor’s rotational speed "+M("x")+" in revolutions per minute and current "+M("y")+" in amperes. Two reports use these same paired measurements. "+(ordered?a+" "+b:b+" "+a),
        parts:[...(ordered?[reviewA,reviewB]:[reviewB,reviewA]),
          P("Use the appropriate regression line to estimate the speed for the reported current that is within the observed range. Give your answer to one decimal place.",3,ans.dec(Number(dec(corrected))),[
            "Enter current as the explanatory list and speed as the response list.",
            "Evaluate the fitted speed at "+M("y="+Number(nearY.toFixed(2)))+" A, keeping full precision until the end.",
            "The estimated speed is "+M(dec(corrected))+" rpm. It is an estimate, not a guarantee of the actual speed."
          ])]
      };
    }
  });
})(typeof window !== "undefined" ? window : globalThis);
