/* V2-04: unit-circle readouts, double angles and signed versus unsigned height. */
(function(root){
 "use strict";
 const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=(a,b)=>M(fmt.frac(a,b)), D=n=>M(n+"^{\\circ}");
 const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
 const type="t3-v2-twin-dial",sk=["SL3.6.double-angle-values","SL3.6.simplify","SL3.5.unit-circle","SL3.5.exact-special"];
 const core={type,home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus:["3.6","3.5"],skills:sk,representation:"graph",format:"value",situationKey:"twin-dial-height",calculator:false};
 const intro="Two pointers turn on a unit circle. A makes an angle "+M("\\theta")+" with the positive horizontal axis. B makes an angle "+M("2\\theta")+". Both angles are measured anticlockwise. A pointer's signed height is its vertical coordinate.";
 const worked=" For example, a pointer at "+D(270)+" has signed height "+M("-1")+" and is one unit from the horizontal axis.";
 const line=(from,to)=>({type:"line",from,to}), label=(at,text)=>({type:"text",at,text});
 function figure(a,b,note){
   const dot=(x,y)=>({type:"circle",centre:[x,y],radius:.026,fill:true});
   const xy=t=>[Math.cos(t),Math.sin(t)], A=xy(a),B=xy(b);
   const position=([x,y])=>[1.15*x+(Math.abs(x)<.04?.15:0),1.15*y+(Math.abs(y)<.04?.15:0)];
   const shapes=[line([-1.29,0],[1.29,0]),line([0,-1.24],[0,1.24]),{type:"circle",centre:[0,0],radius:1},line([0,0],A),line([0,0],B),dot(...A),dot(...B),
     label(position(A),"A"),label(position(B),"B")];
   return {shapes,alt:note||"Unit circle. A turns through theta and B through twice theta. The shown orientation is an example, not a solution."};
 }
 const trig=n=>n===30||n===150?"\\sqrt{3}":n===45||n===135?"\\sqrt{2}":"1";
 const config=r=>{const angle=r.pick([30,45,60]), allowed=r.pick(["all","above","opposite"]);return {angle,allowed};};
 const example=()=>figure(11*Math.PI/12,11*Math.PI/6);
 const window=" Consider "+M("0^{\\circ}\\leq\\theta\\leq180^{\\circ}")+". The diagram shows an example position.";
 const outputs=s=>" The readings are "+M("a="+(s.angle>90?"-":"")+(s.angle===60||s.angle===120?"":trig(s.angle))+"\\sin\\theta")+" and "+M("b="+(s.reverse?"-":"")+"\\sin(2\\theta)")+".";
 const factor=s=>M("\\sin\\theta\\left(2\\cos\\theta"+(!!s.reverse===(s.angle>90)?"-":"+")+trig(s.angle)+"\\right)=0");
 const solution=s=>["Use "+M("\\sin(2\\theta)=2\\sin\\theta\\cos\\theta")+". Equal signed readings give "+factor(s)+".",
 "Both endpoints give zero. Away from the endpoints, divide by "+M("\\sin\\theta")+" to find the unique nonzero match at "+D(s.reverse?180-s.angle:s.angle)+"."];
 register({...core,syllabus:["3.5"],skills:["SL3.5.unit-circle"],unknown:"read-a-pointer-sign",title:"Twin dial: read a signed height",levels:[1],build({rng:r}){
  const [a,b]=r.pick([[60,120],[90,180],[120,240],[150,300],[135,270],[180,360],[30,60],[45,90],[100,200],[110,220],[140,280],[165,330],[170,340]]),target=r.pick(["A","B"]), angle=target==="A"?a:b;
  const sign=angle%180===0?0:angle<180?1:-1;
  const choices=["Negative","Zero","Positive"].map((text,i)=>({text,value:i-1}));
  return {params:{a,b,target},graph:figure(a*Math.PI/180,b*Math.PI/180,"Pointer A is at "+a+" degrees and pointer B at "+b+" degrees."),stem:intro+worked,parts:[P("Is the signed height of pointer "+target+" positive, negative or zero?",1,ans.choice(r,choices[sign+1],choices.filter(x=>x.value!==sign)),"A point above the horizontal axis has positive signed height; a point below has negative signed height; a point on the axis has zero height.")]};
 }});
 register({...core,unknown:"find-the-faster-reading-exactly",title:"Twin dial: calculate the doubled height",levels:[2],build({rng:r}){
  const [x,y,z]=r.pick([[3,4,5],[5,12,13],[8,15,17],[7,24,25],[4,3,5],[12,5,13],[15,8,17],[24,7,25],[20,21,29],[21,20,29]]), sign=r.pick([-1,1]), t=Math.atan2(y,sign*x);
  return {params:{x,y,z,sign},graph:figure(t,2*t,"A has positive height. Its horizontal coordinate has the sign given in the question."),stem:intro+" A has coordinates "+M("\\left("+fmt.frac(sign*x,z)+","+fmt.frac(y,z)+"\\right)")+".",parts:[
   P("Find pointer B's signed height as an exact fraction.",3,ans.frac(2*sign*x*y,z*z),"The horizontal and vertical coordinates of A are "+M("\\cos\\theta")+" and "+M("\\sin\\theta")+".","Use the double-angle identity. The height is "+F(2*sign*x*y,z*z)+".")
  ]};
 }});
 register({...core,unknown:"compare-mirrored-dial-positions",title:"Twin dial: compare mirrored positions",levels:[3],build({rng:r}){
  const k=r.pick([30,45,60]), angle=r.pick([k,180-k,180+k,360-k]), t=angle*Math.PI/180, axis=r.pick(["vertical","horizontal"]);
  const vals=[(k===30?"\\tfrac{\\sqrt3}{2}":k===45?"1":"\\tfrac{\\sqrt3}{2}"),k===45?"\\tfrac{\\sqrt2}{2}":"\\tfrac12"];
  const choose=(v)=>ans.choice(r,{value:v,text:M((v<0?"-":"")+vals[0])},[{value:-v,text:M((v>0?"-":"")+vals[0])},{value:0,text:M("0")},{value:2,text:M(vals[1])}]);
  const sign=angle%180<90?1:-1;
  return {params:{angle,k,axis},graph:figure(t,2*t,"The shown orientation has A at "+angle+" degrees."),stem:intro+" Pointer A first points at "+D(angle)+". Then A is moved to the position reflected in the "+axis+" axis, and B is set to double A's new angle.",parts:[
   P("What is B's exact signed height before the move?",2,choose(sign),"Evaluate "+M("\\sin(2\\theta)")+" at the stated angle."),
   P("What is B's exact signed height after the move?",3,choose(-sign),"The reflection preserves "+M(axis==="vertical"?"\\sin\\theta":"\\cos\\theta")+" and reverses the sign of "+M(axis==="vertical"?"\\cos\\theta":"\\sin\\theta")+". Their product changes sign.")
  ]};
 }});
 register({...core,unknown:"recover-the-nonzero-signed-match",title:"Twin dial: recover a nonzero signed match",levels:[4],build({rng:r}){
  const s={...config(r),reverse:r.pick([false,true])};if(r.bool())s.angle=180-s.angle;return {params:s,graph:example(),stem:intro+window+outputs(s)+(s.reverse?" Detector B reverses the sign of its pointer height.":""),parts:[
   P("Find the angle of A, in degrees, when the two readings are equal and nonzero.",4,ans.int(s.reverse?180-s.angle:s.angle),...solution(s)),
   P("How many settings give equal signed readings if zero is allowed as well?",2,ans.int(3),"The nonzero match and the two endpoints are distinct.")
  ]};
 }});
 register({...core,unknown:"classify-distance-matches-with-side-rule",title:"Twin dial: which distance matches count?",levels:[5],build({rng:r}){
  const s=config(r),opposite=180-s.angle;
  const mode=r.pick(["all","above","opposite","gate-open","gate-closed"]);
  const [lo,hi]=r.pick([[20,100],[45,135],[60,120],[75,105],[80,160],[25,155],[30,150]]);
  const gate=mode.startsWith("gate"), closed=mode==="gate-closed";
  const rule=gate?" Pointer A must lie "+(closed?"in the shaded dial range, including the marked ends.":"strictly inside the shaded dial range; the marked ends do not count.")+" The ends correspond to "+D(lo)+" and "+D(hi)+".":{all:"Either side of the axis is allowed.",above:"Both pointers must be above the axis.",opposite:"The pointers must be on opposite sides of the axis."}[mode];
  const inRange=x=>closed?lo<=x&&x<=hi:lo<x&&x<hi;
  const eligible=gate?[inRange(s.angle),inRange(opposite)]:[mode!=="opposite",mode!=="above"];
  const graph=example();
  if(gate){

   graph.shapes.unshift({type:"sector",centre:[0,0],radius:.77,from:lo,to:hi,fill:true});
   graph.alt+=" The allowed sector starts at "+lo+" degrees and ends at "+hi+" degrees.";
  }
  const options=["Both the acute and obtuse settings","Only the acute setting","Only the obtuse setting","Neither setting"].map((text,value)=>({value,text}));
  const k=eligible[0]?(eligible[1]?0:1):(eligible[1]?2:3);
  return {params:{...s,mode,lo,hi},graph,stem:intro+window+outputs(s)+" In this round the detector compares the magnitudes of the readings and rejects zero. "+rule,parts:[
   P("Find the angle, in degrees, at which the readings have equal nonzero magnitude and the same sign.",4,ans.int(s.angle),...solution(s)),
   P("Find the angle, in degrees, at which the readings have equal nonzero magnitude and opposite signs.",4,ans.int(opposite),"For nonzero readings, opposite signs and equal magnitudes require "+M("a=-b")+".","Cancel the nonzero sine factor to obtain "+M("2\\cos\\theta=-"+trig(s.angle))+". The angle is the reflection of the same-sign answer in "+D(90)+"."),
   P("Which settings pass the detector under this round's rule?",2,ans.choice(r,options[k],options.filter((_,i)=>i!==k)),"On the interior of the interval A stays above the axis. At "+D(s.angle)+" both readings are positive; at "+D(opposite)+" B's is negative. "+(gate?"Compare both angles with the marked ends, using the stated equality rule.":"Use the specified side rule."))
  ]};
 }});
})(typeof window==="undefined"?globalThis:window);
