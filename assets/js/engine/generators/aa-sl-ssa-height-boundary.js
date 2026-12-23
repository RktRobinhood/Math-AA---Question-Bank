/* AA SL/HL 3.5: how the number of SSA triangles changes at the exact height. */
(function(root){
  "use strict";
  const E=root.QBEngine, {ans}=E;
  const P=(prompt,marks,answer,working)=>({prompt,marks,answer,working});
  E.registerAll({home:"aa-sl",calculator:false},[{
    type:"t3-ambiguous-case",unknown:"triangle-count-threshold",representation:"words",format:"value",levels:[3],
    syllabus:["3.5","3.2"],skills:["SL3.5.ambiguous-case","SL3.2.sine-rule"],
    title:"Count possible triangles at the height boundary",
    build({rng}){
      const k=rng.int(4,17), off=rng.int(1,k-2), far=rng.int(0,k+2), b=2*k;
      return {params:{k,off,far},stem:`A straight line starts at the point $A$ and continues without end in one direction. The point $B$ can be anywhere on this line except at $A$. The point $C$ is $${b}$ cm from $A$, and the angle between $\\mathrm{AC}$ and the line is $30^\\circ$. Let $H$ be the foot of the perpendicular from $C$ to the line.`,parts:[
        P("Find $\\mathrm{CH}$, in centimetres.",2,ans.int(k),[`$\\mathrm{CH}=AC\\sin 30^\\circ=${b}\\times\\frac12=${k}$ cm.`]),
        P(`Find the number of possible triangles $\\mathrm{ABC}$ with $\\mathrm{BC}=${k-off}$ cm.`,1,ans.int(0,{misconceptions:[{value:1,text:"Even the nearest point of the line is farther from C than this length."}]}),[
          `The perpendicular is the shortest distance from $C$ to the line. Since $${k-off}<${k}$, no point on the line is this close to $C$.`]),
        P(`Find the number of possible triangles $\\mathrm{ABC}$ with $\\mathrm{BC}=${k}$ cm.`,1,ans.int(1),["Only the foot of the perpendicular is at the minimum distance, so exactly one right-angled triangle is possible."]),
        P(`Find the number of possible triangles $\\mathrm{ABC}$ with $\\mathrm{BC}=${k+off}$ cm.`,2,ans.int(2,{misconceptions:[{value:1,text:"One point lies between A and H; the other lies beyond H."}]}),[
          `The length is greater than $\\mathrm{CH}=${k}$ but less than $\\mathrm{CA}=${b}$. One suitable point lies between $A$ and $H$ and the other lies beyond $H$.`]),
        P(`Find the number of possible triangles $\\mathrm{ABC}$ with $\\mathrm{BC}=${b+far}$ cm.`,1,ans.int(1,{misconceptions:[{value:2,text:far===0?"One of the two points is A itself, which does not make a triangle.":"The second point would lie behind A, which is not on the line."}]}),[
          far===0 ? "One point at this distance is $A$ itself, which is not an allowed position for $B$. Only the point beyond $H$ gives a triangle."
            : "On the segment from $A$ to $H$ the distance from $C$ is never greater than $\\mathrm{CA}$. Only the point beyond $H$ gives a triangle."])
      ]};
    }
  }]);
})(typeof globalThis !== "undefined" ? globalThis : this);
