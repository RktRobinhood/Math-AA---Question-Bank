/* Original Practice Challenge W2-05 from the reviewed ledger #319. */
(function(root){
  "use strict";
  const E=root.QBEngine,{fmt,ans}=E,{num,frac}=fmt;
  const M=x=>"$"+x+"$", F=(a,b)=>M(frac(a,b));
  const R=(a,b)=>frac(a,b).replace(/\d{5,}/g,v=>num(Number(v)));
  const P=(prompt,marks,answer,working)=>({prompt,marks,answer,working});
  const O=(v,text,why)=>({value:v,text,why});
  E.register({
    home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],calculator:true,
    type:"t3-ai-matrix-transformations",unknown:"rebuild-nearest-station-regions-after-map-calibration",
    representation:"table",format:"value",levels:[5],syllabus:["3.9","3.6"],
    skills:["AI-AHL3.9.image-under-transformation","AI-SL3.6.nearest-site","AI-SL3.6.vertex"],
    title:"Rebuild the nearest-station regions after a map correction",
    build({rng}){
      const d=rng.int(3,8), e=rng.int(d+1,2*d-1), b=rng.int(2*d,3*d);
      const s=rng.pick([2,3]), f=2*d-e, t=s*s, w=rng.int(1,3);
      const oldN=b*b-f*f, newN=t*b*b-f*f;
      const pN=(4-w)*oldN*t+w*newN, pD=8*b*t;
      const oldTrip=b*b+e*e-2*d*e, newTrip=t*b*b+e*e-2*d*e;
      const g=(t-1)*(2*d*e-e*e);
      const X=M("X"),old=F(oldN,2*b),rebuild=F(newN,2*b*t);
      const choices=[
        O("b-c","Station B on the displayed map; station C after correction.","The corrected horizontal distances have more weight. Compare distances again."),
        O("c-b","Station C on the displayed map; station B after correction.","On this part of the trail, the point originally belongs to B."),
        O("same","The same station in both coordinate systems.","Unequal scaling can change the order of the distances."),
      ];
      return {
        params:{d,e,b,s,w,pN,pD},
        stem:"The coordinates shown on a map are distorted. The horizontal scale needs correcting: apply "+M("\\begin{pmatrix}"+s+"&0\\\\0&1\\end{pmatrix}")+" to every coordinate column vector. After correction, coordinates are in metres. The three stations are listed below. A point on a trail at displayed height "+M("y="+e)+" is assigned to its nearest station using ordinary Euclidean distance.",
        table:{head:["Station","Displayed coordinates"],rows:[["A",M("(0,0)")],["B",M("("+b+","+e+")")],["C",M("(0,"+2*d+")")]]},
        parts:[
          P("Find the corrected horizontal coordinate of station B.",1,ans.int(s*b),[
            "The matrix multiplies the horizontal coordinate by "+M(String(s))+", so the corrected horizontal coordinate is "+M(String(s*b))+"."]),
          P("For the trail point at displayed horizontal coordinate "+M(R(pN,pD))+", how does its nearest station change?",2,
            ans.choice(rng,choices[0],choices.slice(1),3),[
              "A is farther than C all along the trail: from the trail height, C has the smaller vertical separation and the same horizontal separation as A.",
              "The displayed point is to the right of the displayed switch "+old+", so B is nearer before correction. It is to the left of the rebuilt switch "+rebuild+" when measured in the original displayed coordinate, so C is nearer after correction."]),
          P("Without the correction, find the displayed horizontal coordinate on the trail where B and C tie.",2,ans.frac(oldN,2*b),[
            "Equate "+M("(x-"+b+")^{2}")+" and "+M("x^{2}+"+f+"^{2}")+". The squared horizontal terms cancel.",
            "The switch is at "+old+"."]),
          P("After the correction, find the displayed horizontal coordinate where the rebuilt nearest-station boundary crosses the trail. Give your answer in the original displayed coordinate, not corrected metres.",2,ans.frac(newN,2*b*t),[
            "Use the corrected coordinates for distances: equate "+M("("+s+"x-"+s*b+")^{2}")+" and "+M("("+s+"x)^{2}+"+f+"^{2}")+".",
            "Solving directly for the displayed "+M("x")+" gives "+rebuild+". The unique nearest station flips from B to C strictly between the two switch values; at either endpoint, one construction gives a tie."]),
          P("In corrected coordinates the line "+M("Y="+d)+" contains the tie edge for stations A and C. Find the horizontal coordinate "+X+" of its end point when the nearest-station regions are rebuilt using the corrected coordinates.",2,ans.frac(newTrip,2*s*b),[
            "At the end point B is also the same distance away. On "+M("Y="+d)+", equate "+M("X^{2}+"+d+"^{2}")+" and "+M("(X-"+s*b+")^{2}+("+e+"-"+d+")^{2}")+".",
            "The end point of the tie edge is at "+M("X="+frac(newTrip,2*s*b))+"."]),
          P("Instead, stretch the complete old diagram by the same matrix. How many metres to the right of the stretched old end point is the rebuilt one?",2,ans.frac(g,2*s*b),[
            "Before the correction, the three-way tie has displayed horizontal coordinate "+F(oldTrip,2*b)+". Stretching multiplies this coordinate by "+M(String(s))+".",
            "Subtract the stretched old value from the rebuilt value; the difference is "+F(g,2*s*b)+" metres. The supporting line is unchanged, but its actual tie edge ends in a different place."]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
