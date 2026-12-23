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
    title:"Check two estimates made with regression lines",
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
      const first=O("outside","The correct regression line is used, but the current is outside the range of the data.","Compare the current with the currents in the table, and check which regression line is used.");
      const second=O("wrong-fit","The current is within the range of the data, but the wrong regression line is used.","The line of "+M("x")+" on "+M("y")+" is used to estimate "+M("x")+". Check which line this report uses, and whether the current is within the range of the data.");
      const output=O("output-range","The estimate is reliable because the speed is within the range of the measured speeds.","A sensible speed does not show that the current and the regression line are suitable.");
      const swap=O("swap","The estimate is reliable because both regression lines pass through the mean point.","Both lines pass through the mean point, but they are different lines.");
      const a="Report "+L+" uses the regression line of "+M("x")+" on "+M("y")+" to estimate that the speed is "+M(dec(farEstimate))+" rpm when "+M("y="+Number(farY.toFixed(2)))+".";
      const b="Report "+R+" rearranges the equation of the regression line of "+M("y")+" on "+M("x")+" to make "+M("x")+" the subject. It estimates that the speed is "+M(dec(inverseNear))+" rpm when "+M("y="+Number(nearY.toFixed(2)))+".";
      const reviewA=P("Which statement about the estimate in Report "+L+" is correct?",2,ans.choice(rng,first,[second,output,swap],4),[
        "The given current is "+M(String(Number(farY.toFixed(2))))+" A, above the largest measured current of "+M(String(ys[4]))+" A.",
        "The correct regression line is used, but this is extrapolation. The estimate is not reliable, even if the speed is within the range of the measured speeds."
      ]);
      const reviewB=P("Which statement about the estimate in Report "+R+" is correct?",2,ans.choice(rng,second,[first,output,swap],4),[
        "The given current lies between "+M(String(ys[0]))+" A and "+M(String(ys[4]))+" A.",
        "To estimate speed from current, use the regression line of speed on current. Rearranging the equation of the other line does not give this line."
      ]);
      return {
        params:{xs,ys,nearY,farY,farEstimate,inverseNear,corrected,ordered},
        table:{head:[M("x")+" (rpm)",...xs.map(M)],rows:[[M("y")+" (A)",...ys.map(M)]]},
        stem:"A technician records the speed of a motor, "+M("x")+" revolutions per minute (rpm), and the current, "+M("y")+" amperes (A). The table shows the results. Two reports, A and B, use these data. "+(ordered?a+" "+b:b+" "+a),
        parts:[...(ordered?[reviewA,reviewB]:[reviewB,reviewA]),
          P("One of the two currents used in the reports is within the range of the data. Use the appropriate regression line to estimate the speed for this current, in rpm. Give your answer to one decimal place.",3,ans.dec(Number(dec(corrected))),[
            "On the calculator, use current as the independent variable and speed as the dependent variable.",
            "Use the equation of the regression line with "+M("y="+Number(nearY.toFixed(2)))+" A, keeping full precision until the end.",
            "The estimated speed is "+M(dec(corrected))+" rpm."
          ])]
      };
    }
  });
})(typeof window !== "undefined" ? window : globalThis);
