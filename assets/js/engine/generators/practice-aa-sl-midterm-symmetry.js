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
      const start="In a game, the side view of a raised stage is part of a parabola. The graph shows part of this curve, where "+M("y")+" is the height at horizontal position "+M("x")+". The points A and B on the curve are at the same height.";
      const peak=" The maximum height is "+F(H)+", and the height at A and B is "+F(Y)+".";
      const axis=P("The axis of symmetry of the curve is the line "+M("x=p")+". Find the value of "+M("p")+".",level===1?1:level===2?1:2,ans.int(h),
        "The axis is halfway between A and B because they have equal heights.",
        M("p=\\dfrac{"+left+"+"+right+"}{2}="+h)+".");
      const curv=P("The equation of the curve is "+M("y="+H+"-a(x-p)^2")+", where "+M("p")+" has the value found in part (a). Find the value of "+M("a")+".",2,ans.int(a),
        "Use A or B. Its distance from the axis is "+F(t)+" and its height is "+F(Y)+".",
        M(H+"-"+Y+"=a\\times "+t+"^2")+" gives "+M("a="+a)+".");
      let stem=start,parts;
      if(level===1){
        parts=[P("Find the horizontal distance between A and B.",1,ans.int(2*t),"Subtract the smaller "+M("x")+"-coordinate from the larger."),axis];
      }
      if(level===2){
        const x=h+arrow*(t+offset),other=2*h-x;
        stem+=" The point C on the parabola has "+M("x")+"-coordinate "+F(x)+" and is not shown. The point D is the other point on the parabola at the same height as C.";
        parts=[axis,P("Find the "+M("x")+"-coordinate of D.",2,ans.int(other),
          "C and D are at the same distance from the axis of symmetry, on opposite sides.",
          M("x="+(2*h)+"-"+fmt.paren(x)+"="+other)+".")];
      }
      if(level===3){
        const x=h+arrow*(t+offset),other=2*h-x;
        stem+=peak;
        parts=[axis,curv,P("Find the other value of "+M("x")+" at which the parabola has the same height as at "+M("x="+x)+".",1,ans.int(other),
          "Reflect the point in the axis of symmetry.")];
      }
      if(level===4){
        stem+=peak;
        parts=[axis,curv,P("Find the horizontal distance between the two points on the parabola at height "+F(low)+".",2,ans.int(2*radius),
          "Set "+M("y="+low)+" in the equation. The horizontal distance from each point to the axis is "+F(radius)+".",
          "Double this to find the distance between the two points.")];
      }
      if(level===5){
        stem+=peak+" A platform can be placed on the curve only at integer values of "+M("x")+" from "+F(L)+" to "+F(U)+", inclusive. The height of the platform must be at least "+F(low)+" and at most "+F(high)+".";
        parts=[axis,curv,
          P("The parabola has height "+F(low)+" at two points. Find the horizontal distance from each of these points to the axis of symmetry.",1,ans.int(radius),
            M("a"+fmt.factor(h,"x")+"^2="+(H-low))+". Solve for the positive distance."),
          P("Find the number of values of "+M("x")+" at which the platform can be placed.",3,ans.int(2*(radius-inner+1)-clip),
            "The maximum allowed height requires a horizontal distance of at least "+F(inner)+" from the axis. The minimum allowed height gives a distance of at most "+F(radius)+".",
            "The height conditions give the integers in "+M(h-radius+"\\le x\\le "+(h-inner))+" and "+M(h+inner+"\\le x\\le "+(h+radius))+".",
            "Only values from "+F(L)+" to "+F(U)+" count. This removes "+F(clip)+(clip===1?" value":" values")+" from the "+(reverse?"second":"first")+" interval.")];
      }
      return {stem,graph,parts,params:{h,t,H,a,Y,radius,inner,low,high,L,U,clip,arrow,offset}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
