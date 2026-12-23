/* Original AA SL: use quadratic symmetry to calculate from a measured profile. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const modes=[
    ["find-the-symmetry-axis",1,"Use equal-height points to locate the axis"],
    ["find-the-other-side",2,"Use the axis to recover an unseen point"],
    ["recover-curvature-from-symmetry",3,"Recover vertex form from equal-height measurements"],
    ["measure-clearance-width",4,"Calculate where a height threshold is crossed"],
    ["count-platform-positions",5,"Use symmetric height bands with an asymmetric boundary"]
  ];
  for(const [unknown,level,title] of modes)register({
    type:"fn-midterm-symmetry-profile",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],
    syllabus:level>=4?["2.6","2.7"]:["2.6"],
    skills:level<=2?["SL2.6.axis-symmetry"]:
      level===3?["SL2.6.axis-symmetry","SL2.6.find-equation"]:["SL2.6.axis-symmetry","SL2.6.find-equation",level===4?"SL2.7.solve-equation":"SL2.7.inequality"],
    unknown,title,representation:"graph",levels:[level],calculator:false,format:"value",situationKey:"stage-platform-profile",
    build({rng:r}){
      const h=r.int(6,13),t=r.int(2,3),H=4*r.int(15,21),a=r.int(1,2),arrow=r.pick([-1,1]),offset=r.int(1,3);
      const left=h-t,right=h+t,Y=H-a*t*t,radius=r.int(4,5),inner=r.int(1,2),clip=r.int(1,2),extra=r.int(1,3),reverse=r.pick([true,false]);
      const low=H-a*radius*radius,high=H-a*inner*inner;
      const L=reverse?h-radius-extra:h-radius+clip,U=reverse?h+radius-clip:h+radius+extra;
      const graph={x:[left-1.6,right+1.6],y:[Y-3*a,H+2],xLabel:"x",yLabel:"y",xStep:1,yStep:a,compact:true,
        functions:[{fn:{type:"poly",coeffs:[H-a*h*h,2*a*h,-a]},domain:[left-1.4,right+1.4]}],
        points:[{x:left,y:Y,label:"A"},{x:right,y:Y,label:"B"}],
        alt:"A downward-opening parabola. The equal-height points marked A and B have coordinates ("+left+", "+Y+") and ("+right+", "+Y+")."};
      const start="The side profile of a raised stage in a game follows a downward-opening parabola. The graph shows part of the profile. The marked points A and B are at the same height.";
      const peak=" The highest point has height "+F(H)+".";
      const axis=P("Find the value of "+M("x")+" in the equation of the axis of symmetry.",level===1?1:level===2?1:2,ans.int(h),
        "The axis is halfway between the two marked points because they have equal heights.",
        M("x=\\dfrac{"+left+"+"+right+"}{2}="+h)+".");
      const curv=P("The profile is "+M("y="+H+"-a(x-p)^2")+", where "+M("p")+" is the horizontal coordinate of the vertex. Find "+M("a")+".",2,ans.int(a),
        "Use either marked point. Its distance from the axis is "+F(t)+" and its height is "+F(Y)+".",
        M(H+"-"+Y+"=a\\times "+t+"^2")+" gives "+M("a="+a)+".");
      let stem=start,parts;
      if(level===1){
        parts=[P("How far apart are A and B horizontally?",1,ans.int(2*t),"Subtract the smaller plotted coordinate from the larger."),axis];
      }
      if(level===2){
        const x=h+arrow*(t+offset),other=2*h-x;
        stem+=" A third point on the profile has horizontal coordinate "+F(x)+". There is another point at the same height.";
        parts=[axis,P("Find the horizontal coordinate of that other point.",2,ans.int(other),
          "Measure the offset from the axis, then take the same offset on the opposite side.",
          M("x="+(2*h)+"-"+fmt.paren(x)+"="+other)+".")];
      }
      if(level===3){
        const x=h+arrow*(t+offset),other=2*h-x;
        stem+=peak+" Each marked point has height "+F(Y)+".";
        parts=[axis,curv,P("Find the horizontal coordinate of the point opposite "+M("x="+x)+" at the same height.",1,ans.int(other),
          "Reflect the horizontal coordinate in the axis of symmetry.")];
      }
      if(level===4){
        stem+=peak+" Each marked point has height "+F(Y)+".";
        parts=[axis,curv,P("Find the horizontal distance between the points at height "+F(low)+".",2,ans.int(2*radius),
          "Equate the model to the target height. The horizontal distance from either crossing to the axis is "+F(radius)+".",
          "Double it to obtain the distance between crossings.")];
      }
      if(level===5){
        stem+=peak+" Each marked point has height "+F(Y)+". The designer may place a platform only at a whole-number horizontal coordinate between "+F(L)+" and "+F(U)+", inclusive. Its height must be at least "+F(low)+" and no higher than "+F(high)+".";
        parts=[axis,curv,
          P("Find how far horizontally the points at the minimum permitted height are from the axis.",1,ans.int(radius),
            M("a"+fmt.factor(h,"x")+"^2="+(H-low))+". Solve for the positive distance."),
          P("How many horizontal positions meet both height limits and the designer's coordinate restriction?",3,ans.int(2*(radius-inner+1)-clip),
            "The maximum permitted height requires a horizontal distance of at least "+F(inner)+" from the axis. The minimum permitted height allows a distance of at most "+F(radius)+".",
            "The two whole-number bands before restricting the coordinates are "+M(h-radius+"\\le x\\le "+(h-inner))+" and "+M(h+inner+"\\le x\\le "+(h+radius))+".",
            "Only the designer's permitted coordinates count. The coordinate restriction removes "+F(clip)+(clip===1?" position":" positions")+" from the "+(reverse?"right":"left")+" band.")];
      }
      return {stem,graph,parts,params:{h,t,H,a,Y,radius,inner,low,high,L,U,clip,arrow,offset}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
