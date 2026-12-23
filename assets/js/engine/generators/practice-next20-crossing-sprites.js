/* Original fictional replay geometry: minimize squared separation on the visible time window. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const candidates=[
    ["read-the-replay-distance",4,["3.12"],["AI-AHL3.12.relative-position","AI-AHL3.12.position-at-time"]],
    ["find-closest-replay-frame",5,["3.12","5.10"],["AI-AHL3.12.closest-approach","AI-AHL5.10.find-second-derivative","AI-AHL5.10.concavity"]]
  ];
  for(const [unknown,level,syllabus,skills] of candidates)register({
    type:"t3-next20-crossing-sprites",home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],syllabus,skills,unknown,
    title:level===4?"Read the separation between game characters":"Find the closest frame on a cropped replay",
    representation:"table",levels:[level],calculator:level===4,format:"value",situationKey:"crossing-sprites-replay",
    build({rng:r}){
      const k=r.int(2,5),v=r.int(1,2),z=r.int(1,2),p=r.int(1,k-1),q=r.int(1,3),h=r.int(7,15),a=2*v*z,b=v*k*k+2*v*z*z;
      const start=h-p,end=h+k+q,offset=r.int(1,k+1),at=h+offset;
      const X=t=>a*(t-h),Y=t=>b-v*(t-h)**2,D2=t=>X(t)**2+Y(t)**2;
      const stem="Two characters in a video game move in a vertical plane. The table gives the horizontal and vertical displacements of the second character from the first, in pixels, at time "+M("t")+" seconds, where "+M("u=t-"+h)+".";
      const table={head:["Direction","Displacement (px)"],rows:[["Horizontal",M(a+"u")],["Vertical",M(b+"-"+(v===1?"":v)+"u^{2}")]]};
      const dis="Square the two perpendicular components, add them, and take the positive square root.";
      let parts;
      if(level===4)parts=[
        P("Find the horizontal displacement when "+M("t="+at)+", in pixels.",1,ans.int(X(at)),"Find the value of "+M("u")+" and substitute it in the horizontal expression."),
        P("Find the vertical displacement when "+M("t="+at)+", in pixels.",1,ans.int(Y(at)),"Use the same value of "+M("u")+" in the vertical expression."),
        P("Find the distance between the characters when "+M("t="+at)+", in pixels. Give your answer to three significant figures.",2,ans.sf(Math.sqrt(D2(at)),3),dis),
        P("Find the distance between the characters when "+M("t="+(h-p))+", in pixels. Give your answer to three significant figures.",2,ans.sf(Math.sqrt(D2(h-p)),3),
          "At this time "+M("u")+" is negative. The distance is never negative; use both squared components.")];
      else parts=[
        P("Let "+M("S")+" be the squared distance between the characters. Find "+M("\\dfrac{\\mathrm{d}^{2}S}{\\mathrm{d}t^{2}}")+" at "+M("t="+h)+".",
          3,ans.int(-4*v*v*k*k),"By the distance rule, "+M("S=("+a+"u)^{2}+("+b+"-"+(v===1?"":v)+"u^{2})^{2}")+". Differentiate twice. The derivative of "+M("u")+" with respect to "+M("t")+" is one."),
        P("What type of stationary point does "+M("S")+" have at "+M("t="+h)+"?",1,
          ans.pick({text:"Local maximum, because the second derivative is negative",value:"max"},[{text:"Local minimum, because the second derivative is negative",value:"min",why:"A negative second derivative means that the graph is concave down."},{text:"Local minimum, because the characters are closest in the middle",value:"closest",why:"Use the sign of the second derivative, not the picture."},{text:"Point of inflexion, because the first derivative is zero",value:"inflexion",why:"A zero first derivative only shows that the point is stationary."}]),
          "Use the sign of the second derivative at the stationary point."),
        P(""+M("S")+" has two other stationary points. Find the smaller of the two values of "+M("t")+" at these points.",2,ans.int(h-k),
          "The derivative is proportional to "+M("u(u^{2}-"+k*k+")")+". Apart from zero, its roots are "+M("u=\\pm"+k)+". Use the negative value to find "+M("t")+"."),
        P("Write down the larger of these two values of "+M("t")+".",1,ans.int(h+k),"Use the positive value of "+M("u")+" to find "+M("t")+"."),
        P("Now consider only "+M(start+"\\le t\\le "+end)+". Find the value of "+M("t")+" at which the characters are closest together.",
          2,ans.int(h+k),"Only the later minimum lies in this interval. The central stationary point is a maximum, and neither endpoint gives a smaller squared distance."),
        P("Find the value of "+M("S")+" when the characters are closest together in this interval, in square pixels.",1,ans.int(D2(h+k)),"Substitute the later minimum into the two displacement components, then add their squares.")];
      return {stem,table,parts,params:{k,v,z,p,q,h,a,b,at,start,end}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
