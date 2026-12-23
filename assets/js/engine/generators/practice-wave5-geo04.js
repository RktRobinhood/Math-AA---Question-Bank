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
      // The same request in every case, so its wording does not answer part (d).
      const target=(mode==="reverse"?3:rng.pick([2,3]))*s, bound=right+wb-target;
      const final=P("Sign B is moved parallel to the walkway to the point opposite $x=c$. Its height and its distance from the walkway do not change. Find the greatest value of $c$ for which both signs can be photographed from every point on a section of the walkway at least "+F(target)+" metres long.",3,ans.int(bound),
        "For the greatest value of $c$, this section goes from $x="+(right-target)+"$ to $x="+right+"$. Sign B can be photographed from $x=c-"+wb+"$ onwards, so $c="+(right-target)+"+"+wb+"="+bound+"$. For any greater value of $c$, the section is too short.");
      return {params:{a,b,end,da,db,h,angle,mode,target},graph,stem:"A camera can be placed at any point on a straight walkway of length "+F(end)+" metres. The distance from the start of the walkway to the camera is $x$ metres. The base of sign A is "+F(da)+" metres from the walkway, measured at right angles from the point where $x="+a+"$. The base of sign B is on the other side of the walkway, "+F(db)+" metres from it, measured at right angles from the point where $x="+b+"$. The top of each sign is "+theta+" metres above the level of the camera. A sign can be photographed if the angle of elevation of its top from the camera is at least $"+angle+"^\\circ$. The two signs do not have to be in the same photograph.",
        parts:[
          P("Find the greatest horizontal distance, in metres, from the camera to the base of a sign for which the sign can be photographed.",2,ans.int(h),
            "At the minimum allowed angle, tangent is height divided by horizontal distance. Use the given height and angle to obtain "+F(h)+"."),
          P("Find the smallest value of $x$ for which sign A can be photographed.",3,ans.int(left),
            "On the plan, use the right-angled triangle with one side "+F(da)+" and hypotenuse "+F(h)+". The distance along the walkway from $x="+a+"$ is at most "+F(wa)+". The smallest value of $x$ is "+F(left)+"."),
          P("Find the largest value of $x$ for which sign B can be photographed.",2,ans.int(bright),
            "Use the right-angled triangle with one side "+F(db)+" and hypotenuse "+F(h)+". The distance along the walkway from $x="+b+"$ is at most "+F(wb)+". The largest value of $x$ is "+F(bright)+"."),
          P("Which statement describes the camera positions from which both signs can be photographed?",3,pick(rng,mark,[
            O("point","There is exactly one such position."),
            O("none","There are no such positions."),
            O("stretch","There are infinitely many such positions.")
          ]),"Sign A can be photographed from $x="+left+"$ to "+F(right)+" inclusive. Sign B can be photographed from $x="+bleft+"$ to "+F(bright)+" inclusive. Compare these two intervals."),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
