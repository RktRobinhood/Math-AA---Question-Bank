/* AI SL Wave 5: use elevation and ground intervals to find joint photo positions. */
(function(root){
  "use strict";
  const {register,ans}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const F=n=>ans.int(n).display;
  const pick=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const skills=["SL3.2.right-angle","SL3.2.right-side","SL3.3.elevation-depression","SL3.3.multi-triangle"];
  register({type:"t3-cw5-two-photo-windows",home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],
    syllabus:["3.2","3.3"],skills,unknown:"combine-and-redesign-viewing-windows",representation:"words",format:"value",
    levels:[5],calculator:true,title:"Where can both signs be photographed?",
    build({rng}){
      const mode=rng.pick(["overlap","touch","apart","reverse"]), s=rng.int(1,3), a=rng.int(6,9)*s, angle=rng.pick([45,60]);
      const h=5*s, da=3*s, db=4*s, wa=4*s, wb=3*s, theta=angle===45?F(h):"$"+h+"\\sqrt{3}$";
      const b=a+(mode==="touch"?7:mode==="apart"?8:mode==="reverse"?5:6)*s, end=a+12*s;
      const A=[a,da], B=[b,-db], Ma=[a,0],Mb=[b,0], left=a-wa, right=a+wa, bleft=b-wb, bright=b+wb;
      const mark=mode==="touch"?"point":mode==="apart"?"none":"stretch";
      const graph={alt:"Top-down plan. The walkway runs left to right from Start to End. The dashed offsets place the base of sign A above the walkway and the base of sign B below; both offsets meet the walkway at right angles.",
        shapes:[
          {type:"line",from:[0,0],to:[end,0],arrow:"mid"},
          {type:"line",from:Ma,to:A,dashed:true,label:da+" m",side:1},
          {type:"line",from:Mb,to:B,dashed:true,label:db+" m",side:1},
          {type:"angle",at:Ma,from:[a-1,0],to:A,right:true},
          {type:"angle",at:Mb,from:[b+1,0],to:B,right:true},
          {type:"point",at:A,label:"A",dir:[0,1]},{type:"point",at:B,label:"B",dir:[0,-1]},
          {type:"point",at:[0,0],label:"Start",dir:[-1,-1]},{type:"point",at:[end,0],label:"End",dir:[1,1]}
        ]};
      let final;
      if(mode==="reverse"){
        const target=2*s, bound=right+wb-target;
        final=P("Move sign B parallel to the walkway, keeping its height and perpendicular offset the same. What is the greatest new along-walkway coordinate of its base for which both signs qualify over a stretch at least "+F(target)+" metres long?",3,ans.int(bound),
          "At the greatest feasible coordinate the shared stretch ends at "+F(right)+" and begins at "+F(right-target)+". The start of B's qualifying interval is "+F(wb)+" metres to the left of the coordinate of its base. Add that distance to obtain "+F(bound)+". Any move further right makes the overlap too short.");
      }else if(mode==="touch"){
        final=P("Find the along-walkway coordinate of the one point where both signs qualify.",3,ans.int(right),
          "Sign A's interval ends at the exact point where sign B's begins. The minimum angle is inclusive, so that point counts for both signs.");
      }else if(mode==="apart"){
        final=P("There is a gap between the qualifying parts of the walkway. Find its length in metres.",3,ans.int(bleft-right),
          "The gap runs from A's right endpoint "+F(right)+" to B's left endpoint "+F(bleft)+". Subtract to obtain "+F(bleft-right)+".");
      }else{
        final=P("Find the length in metres of the walkway stretch where both signs qualify.",3,ans.int(right-bleft),
          "The overlap begins at B's left endpoint and finishes at A's right endpoint. Its length is "+F(right-bleft)+".");
      }
      return {params:{a,b,end,da,db,h,angle,mode},graph,stem:"A camera can be placed anywhere on a straight walkway. The coordinate $x$ measures metres from the start to the end at "+F(end)+". The bases of two signs lie on opposite sides of the walkway. The base of sign A is "+F(da)+" metres perpendicular to the walkway at $x="+a+"$. The base of sign B is "+F(db)+" metres perpendicular to the walkway at $x="+b+"$. Both sign tops are "+theta+" metres vertically above the camera's level. A sign qualifies for the photo if the angle of elevation from the camera to its top, measured above the horizontal, is at least $"+angle+"^\\circ$. A separate shot of each sign may be taken from the same camera position.",
        parts:[
          P("Find the greatest horizontal distance in metres from the camera to a sign base for the sign to qualify.",2,ans.int(h),
            "At the minimum allowed angle, tangent is height divided by horizontal distance. Use the given height and angle to obtain "+F(h)+"."),
          P("Find the smallest value of $x$ for which sign A qualifies.",3,ans.int(left),
            "Use the right triangle in the top-down plan with perpendicular leg "+F(da)+" and horizontal distance to the base at most "+F(h)+". The along-walkway displacement from "+F(a)+" is at most "+F(wa)+". The left endpoint is "+F(left)+"."),
          P("Find the largest value of $x$ for which sign B qualifies.",2,ans.int(bright),
            "Apply the same ground-distance limit with perpendicular leg "+F(db)+". The along-walkway displacement from "+F(b)+" is at most "+F(wb)+", giving right endpoint "+F(bright)+"."),
          P("What can you say about the camera positions where both signs qualify?",3,pick(rng,mark,[
            O("point","There is exactly one camera position."),
            O("none","There are no camera positions."),
            O("stretch","There is a stretch of walkway with positive length.")
          ]),"Sign A qualifies from "+F(left)+" to "+F(right)+" inclusive. Sign B qualifies from "+F(bleft)+" to "+F(bright)+" inclusive. Compare these two intervals within the walkway."),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
