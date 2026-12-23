/* Original Practice Exam form W2-04 from the reviewed ledger #319. */
(function (root) {
  "use strict";
  const E=root.QBEngine, {fmt,ans}=E;
  const {frac}=fmt;
  const M=x=>"$"+x+"$", F=(a,b)=>M(frac(a,b));
  const P=(prompt,marks,answer,working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  E.register({
    home:"aa-sl", notFor:["ai-sl","ai-hl"], calculator:false,
    type:"t3-ambiguous-case", unknown:"choose-a-measurement-to-distinguish-two-triangles",
    representation:"equation", format:"value", levels:[3], syllabus:["3.5","3.2"],
    skills:["SL3.5.ambiguous-case","SL3.2.sine-rule"],
    title:"Decide between two possible triangles",
    build({rng}) {
      const [h,k,r]=rng.pick([[3,4,5],[4,3,5],[5,12,13],[12,5,13],[8,15,17],[15,8,17]]);
      const d=k+rng.int(2,9), near=d-k, far=d+k;
      const isNear=rng.pick([true,false]), x=isNear?near:far, cut=F(d*h,2);
      const opts=[
        O("area","The area of triangle ABC.","The perpendicular height is fixed, but the two bases have different lengths."),
        O("sine","The sine of angle ABC.","The angles are supplementary and have the same sine."),
        O("height","The perpendicular distance from C to the $x$-axis.","This is fixed by the position of C and does not depend on B."),
      ];
      return {
        params:{d,h,k,r,isNear},
        stem:"Triangle ABC lies in a coordinate plane, where "+M("A=(0,0)")+" and "+M("C=("+d+","+h+")")+". Point B lies on the positive "+M("x")+"-axis and "+M("BC="+r)+". There are two possible triangles.",
        parts:[
          P("Find the smaller possible "+M("x")+"-coordinate of B.",2,ans.int(near),[
            "If "+M("B=(x,0)")+", Pythagoras gives "+M("(x-"+d+")^2+"+h+"^2="+r+"^2")+".",
            "The horizontal distance from B to the foot of the perpendicular from C is "+M(String(k))+". The smaller coordinate is "+M(d+"-"+k+"="+near)+"."]),
          P("Find the larger possible "+M("x")+"-coordinate of B.",1,ans.int(far),[
            "The other position is the same distance on the opposite side of the foot, at "+M(d+"+"+k+"="+far)+"."]),
          P("Find the exact value of "+M("\\sin\\angle \\mathrm{ABC}")+" when B has the smaller "+M("x")+"-coordinate.",2,ans.frac(h,r),[
            "The acute angle between BC and the horizontal has sine "+F(h,r)+".",
            "When B has the smaller coordinate, angle ABC is the supplement of this acute angle. Its sine is unchanged."]),
          P("Which of these measurements is different for the two possible triangles?",1,ans.choice(rng,opts[0],opts.slice(1),3),[
            "The other angle ABC is the acute one, so its sine is also "+F(h,r)+". The height is "+M(String(h))+" for both.",
            "The areas are "+F(near*h,2)+" and "+F(far*h,2)+", because the bases are different. Only the area is different."]),
          P("It is now given that the area of triangle ABC is "+(isNear?"less":"greater")+" than "+cut+" square units. Find the "+M("x")+"-coordinate of B.",1,ans.int(x),[
            "An area of "+cut+" would require a base of "+M(String(d))+". The two possible bases are on opposite sides of this length.",
            "The area given means that "+M("B=("+x+",0)")+"."]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
