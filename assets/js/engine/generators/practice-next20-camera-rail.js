/* Original camera-rail distance model. The diagram is regenerated with the data. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const point=at=>({type:"point",at}), text=(at,value)=>({type:"text",at,text:value});
  const line=(from,to,dashed=false)=>({type:"line",from,to,dashed});
  function diagram(d,length,pos,given){
    const e=length/d,c=pos/d,O=[0,0],E=[e,0],C=[c,0],P=[.5,Math.sqrt(3)/2];
    return {shapes:[line(O,E),line(O,P),line(C,P,true),point(O),point(C),point(E),point(P),
      {type:"arc",centre:O,radius:.15,from:0,to:60},text([.22,.13],"60°"),
      text([-.04,-.05],"O"),text([e+.04,-.04],"E"),text([c,-.08],"C"),text([P[0]+.03,P[1]+.045],"P"),
      text([.105,.48],d+" m"),text([e/2,-.20], "Rail length: "+length+" m"),
      ...(given?[text([c*.50,-.08],pos+" m")]:[])],
      alt:"Straight rail from O to E is "+length+" metres. Camera C sits on this rail. The marker P is "+d+" metres from O; angle POC is sixty degrees. Dashed segment CP is the camera-to-marker distance."
        +(given?" Camera C is "+pos+" metres from O.":"")};
  }
  const modes=[
    ["measure-from-camera-position",3,["3.2"],["SL3.2.cosine-rule-side"]],
    ["find-the-closest-position",4,["3.2","2.6"],["SL3.2.cosine-rule-side","SL2.6.vertex"]],
    ["select-an-inverse-branch",5,["3.2","2.2","2.7"],["SL3.2.cosine-rule-side","SL2.2.inverse-undo","SL2.2.domain","SL2.7.solve-equation"]]
  ];
  for(const [unknown,level,syllabus,skills] of modes)register({
    type:"t3-next20-camera-rail",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus,skills,unknown,
    title:["","","","Find a camera-to-marker distance","Find the closest camera position","Choose an inverse branch from the physical rail"][level],
    representation:"graph",levels:[level],calculator:false,format:"value",situationKey:"camera-rail-marker",
    build({rng:r}){
      const m=r.int(4,15),k=r.int(2,m-1),t=r.int(1,k-1),length=m+t,d=2*m;
      const pos=level===3?r.int(Math.floor(length/2),length-1):Math.floor(length*.65);
      const graph=diagram(d,length,pos,level===3), square=x=>x*x-d*x+d*d;
      const model=M("CP^2=s^2-"+d+"s+"+d*d);
      const rule="Use the cosine rule at O. Since "+M("\\cos60^\\circ=\\frac12")+", "+model+".";
      let stem="A film crew moves a camera C along a straight rail from O to E. A fixed marker P is off the rail. The plan shows the measurements, in metres.";
      let parts;
      if(level===3){
        parts=[P("Read the angle between the rail and OP, in degrees.",1,ans.int(60),"The marked angle is at O, between the rail and the line to P."),
          P("Calculate the square of the distance from the camera to the marker, in square metres.",2,ans.int(square(pos)),
          "Use the two labelled lengths from O and the included angle in the cosine rule."),
          P("Find the exact camera-to-marker distance in metres.",2,ans.exact(Math.sqrt(square(pos)),"\\sqrt{"+square(pos)+"}"),
          "Take the positive square root of the squared distance.")];
      }else{
        stem+=" Let "+M("s")+" be the distance from O to the camera, in metres.";
        if(level===4)parts=[
          P("The squared camera-to-marker distance can be written as "+M("s^2+bs+c")+". Find "+M("b")+".",2,ans.int(-d),rule),
          P("How far from O should the camera be to get as close to P as possible?",2,ans.int(m),
            "Complete the square: "+M("CP^2=(s-"+m+")^2+"+3*m*m)+". The squared distance is smallest when "+M("s="+m)+", which is on the rail."),
          P("Find the minimum squared distance, in square metres.",2,ans.int(3*m*m),
            "At the closest position the squared term is zero.")];
        else{
          const target=3*m*m+k*k;
          stem+=" The crew wants the squared camera-to-marker distance to be "+F(target)+" square metres.";
          parts=[P("Use the cosine rule to write the equation for the requested squared distance. What is the coefficient of "+M("s")+"?",2,ans.int(-d),rule),
            P("Solve the distance equation before applying the rail limits. Give the smaller solution for "+M("s")+".",2,ans.int(m-k),
              "Completing the square gives "+M("(s-"+m+")^2="+k*k)+". The smaller solution uses the negative square root."),
            P("Give the larger solution for "+M("s")+".",1,ans.int(m+k),"Use the positive square root."),
            P("Which statement explains why only one of these positions is possible on the original rail?",2,
              ans.pick({text:"The larger value of "+M("s")+" is past E.",value:"past-end"},[{text:"The smaller value of "+M("s")+" is behind O.",value:"behind-start",why:"Compare both values with "+M("0")+" and with the length of the rail."},{text:"A squared distance can come from only one position.",value:"one-position",why:"Two points on a straight line can be the same distance from a marker."},{text:"The two values of "+M("s")+" give different distances to the marker.",value:"different",why:"Both values satisfy the same distance equation."}]),
              "Check each algebraic solution against the rail length shown in the plan."),
            P("The crew extends the rail straight past E. Find the smallest length of extension, in metres, that makes the other position reachable.",
              2,ans.int(k-t),"Subtract the original length from the farther solution: "+M((m+k)+"-"+length+"="+(k-t))+".")];
        }
      }
      return {stem,graph,parts,params:{m,k,t,pos,length,d}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
