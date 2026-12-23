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
    title:["","","","Find a camera-to-marker distance","Find the closest camera position","Choose the possible camera position on a rail"][level],
    representation:"graph",levels:[level],calculator:false,format:"value",situationKey:"camera-rail-marker",
    build({rng:r}){
      const m=r.int(4,15),k=r.int(2,m-1),t=r.int(1,k-1),length=m+t,d=2*m;
      const pos=level===3?r.int(Math.floor(length/2),length-1):Math.floor(length*.65);
      const graph=diagram(d,length,pos,level===3), square=x=>x*x-d*x+d*d;
      const model=M("CP^2=s^2-"+d+"s+"+d*d);
      const rule="Use the cosine rule at O. Since "+M("\\cos60^\\circ=\\frac12")+", "+model+".";
      let stem="A film crew moves a camera C along a straight rail from O to E. A fixed marker P is off the rail. The diagram shows the measurements, in metres.";
      let parts;
      if(level===3){
        parts=[P("Write down the angle between the rail and OP, in degrees.",1,ans.int(60),"The marked angle is at O, between the rail and the line to P."),
          P("Find the value of "+M("CP^2")+", in square metres.",2,ans.int(square(pos)),
          "Use the two labelled lengths from O and the included angle in the cosine rule."),
          P("Find the exact distance from the camera to the marker, in metres.",2,ans.exact(Math.sqrt(square(pos)),"\\sqrt{"+square(pos)+"}"),
          "Take the positive square root of "+M("CP^2")+".")];
      }else{
        stem+=" Let "+M("s")+" be the distance from O to the camera, in metres.";
        if(level===4)parts=[
          P(M("CP^2")+" can be written as "+M("s^2+bs+c")+". Find the value of "+M("b")+".",2,ans.int(-d),rule),
          P("Find the distance of the camera from O when it is as close as possible to P, in metres.",2,ans.int(m),
            "Complete the square: "+M("CP^2=(s-"+m+")^2+"+3*m*m)+". This is smallest when "+M("s="+m)+", which is on the rail."),
          P("Find the minimum value of "+M("CP^2")+", in square metres.",2,ans.int(3*m*m),
            "At the closest position the squared bracket is zero.")];
        else{
          const target=3*m*m+k*k;
          stem+=" The crew wants to place the camera so that "+M("CP^2="+target)+" square metres.";
          parts=[P(M("CP^2")+" can be written as "+M("s^2+bs+c")+". Find the value of "+M("b")+".",2,ans.int(-d),rule),
            P("Two values of "+M("s")+" satisfy "+M("CP^2="+target)+". Ignoring the length of the rail, find the smaller value.",2,ans.int(m-k),
              "Completing the square gives "+M("(s-"+m+")^2="+k*k)+". The smaller solution uses the negative square root."),
            P("Find the larger value of "+M("s")+".",1,ans.int(m+k),"Use the positive square root."),
            P("Why can the camera be placed at only one of these positions?",2,
              ans.pick({text:"The larger value of "+M("s")+" gives a position past E.",value:"past-end"},[{text:"The smaller value of "+M("s")+" gives a position behind O.",value:"behind-start",why:"Compare both values with "+M("0")+" and with the length of the rail."},{text:"Only one position can be at a given distance from the marker.",value:"one-position",why:"Two points on a straight line can be the same distance from a marker."},{text:"The two values of "+M("s")+" give different distances to the marker.",value:"different",why:"Both values satisfy the same distance equation."}]),
              "Compare each value of "+M("s")+" with the length of the rail in the diagram."),
            P("The rail is made longer by extending it in a straight line past E. Find the shortest extension, in metres, that allows the camera to reach the other position.",
              2,ans.int(k-t),"Subtract the length of the rail from the larger value of "+M("s")+": "+M((m+k)+"-"+length+"="+(k-t))+".")];
        }
      }
      return {stem,graph,parts,params:{m,k,t,pos,length,d}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
