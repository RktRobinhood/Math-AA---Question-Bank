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
    title:"Voronoi diagrams before and after a map correction",
    build({rng}){
      const d=rng.int(3,8), e=rng.int(d+1,2*d-1), b=rng.int(2*d,3*d);
      const s=rng.pick([2,3]), f=2*d-e, t=s*s, w=rng.int(1,3);
      const oldN=b*b-f*f, newN=t*b*b-f*f;
      const pN=(4-w)*oldN*t+w*newN, pD=8*b*t;
      const oldTrip=b*b+e*e-2*d*e, newTrip=t*b*b+e*e-2*d*e;
      const g=(t-1)*(2*d*e-e*e);
      const X=M("X"),old=F(oldN,2*b),rebuild=F(newN,2*b*t);
      const choices=[
        O("b-c","Station B on the map; station C after the correction.","The corrected horizontal distances have more weight. Compare distances again."),
        O("c-b","Station C on the map; station B after the correction.","On this part of the trail, the point originally belongs to B."),
        O("same","The same station on the map and after the correction.","Unequal scaling can change the order of the distances."),
      ];
      return {
        params:{d,e,b,s,w,pN,pD},
        stem:"The horizontal scale of a map is wrong. The point with map coordinates "+M("(x,y)")+" has corrected coordinates "+M("(X,Y)")+", in metres, where "+M("\\begin{pmatrix}X\\\\Y\\end{pmatrix}=\\begin{pmatrix}"+s+"&0\\\\0&1\\end{pmatrix}\\begin{pmatrix}x\\\\y\\end{pmatrix}")+". The table gives the map coordinates of three stations. A trail follows the line "+M("y="+e)+" on the map. Each point on the trail is assigned to its nearest station, measured in a straight line.",
        table:{head:["Station","Map coordinates"],rows:[["A",M("(0,0)")],["B",M("("+b+","+e+")")],["C",M("(0,"+2*d+")")]]},
        parts:[
          P("Find the corrected coordinate "+X+" of station B.",1,ans.int(s*b),[
            "The matrix multiplies the horizontal coordinate by "+M(String(s))+", so the corrected horizontal coordinate is "+M(String(s*b))+"."]),
          P("Consider the point on the trail with map coordinate "+M("x="+R(pN,pD))+". Which station is nearest to this point on the map, and which is nearest after the correction?",2,
            ans.choice(rng,choices[0],choices.slice(1),3),[
              "A is farther away than C at every point on the trail, because C is closer vertically and A and C have the same horizontal coordinate.",
              "On the map, B and C are equally close at "+M("x="+R(oldN,2*b))+". The point is to the right of this, so B is nearer. After the correction, B and C are equally close at map coordinate "+M("x="+R(newN,2*b*t))+". The point is to the left of this, so C is nearer."]),
          P("Use distances on the map to find the value of "+M("x")+" at the point on the trail that is equidistant from B and C.",2,ans.frac(oldN,2*b),[
            "Equate "+M("(x-"+b+")^{2}")+" and "+M("x^{2}+"+f+"^{2}")+". The "+M("x^2")+" terms cancel.",
            "This gives "+M("x="+R(oldN,2*b))+"."]),
          P("Now use corrected distances. Find the map coordinate "+M("x")+" of the point on the trail that is equidistant from B and C.",2,ans.frac(newN,2*b*t),[
            "Use the corrected coordinates for distances: equate "+M("("+s+"x-"+s*b+")^{2}")+" and "+M("("+s+"x)^{2}+"+f+"^{2}")+".",
            "Solving for the map coordinate gives "+M("x="+R(newN,2*b*t))+"."]),
          P("A Voronoi diagram for the three stations is drawn using the corrected coordinates. The edge between the regions of A and C lies on the line "+M("Y="+d)+". Find the "+X+"-coordinate of the vertex of the diagram.",2,ans.frac(newTrip,2*s*b),[
            "The vertex is equidistant from all three stations. On "+M("Y="+d)+", equate "+M("X^{2}+"+d+"^{2}")+" and "+M("(X-"+s*b+")^{2}+("+e+"-"+d+")^{2}")+".",
            "The vertex is at "+M("X="+frac(newTrip,2*s*b))+"."]),
          P("A student instead draws the Voronoi diagram on the original map and then transforms the whole diagram using the matrix. Find how far the vertex in the previous part is to the right of the vertex of the student's diagram, in metres.",2,ans.frac(g,2*s*b),[
            "On the original map, the vertex has horizontal coordinate "+F(oldTrip,2*b)+". The matrix multiplies this coordinate by "+M(String(s))+".",
            "Subtract this value from the answer to the previous part. The difference is "+F(g,2*s*b)+" metres."]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
