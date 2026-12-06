/* Original Practice Challenge W2-07 from the reviewed ledger #319. */
(function(root){
  "use strict";
  const E=root.QBEngine,{fmt,ans}=E,{num,frac}=fmt;
  const M=x=>"$"+x+"$", F=(a,b)=>M(frac(a,b)), N=x=>M(num(x));
  const A=(x)=>M(num(x)+"\\pi");
  const P=(prompt,marks,answer,working)=>({prompt,marks,answer,working});
  const O=(v,text,why)=>({value:v,text,why});
  const alt=[[25,15,20,24,7],[65,16,63,33,56],[65,33,56,63,16],[65,25,60,52,39],[65,56,33,63,16]];
  E.register({
    home:"ai-sl",notFor:["aa-sl","aa-hl"],calculator:true,
    type:"t3-scale-sector-cone-liner",unknown:"compare-card-and-capacity-across-two-sector-patterns",
    representation:"table",format:"value",levels:[5],syllabus:["3.4","3.1"],
    skills:["AI-SL3.4.sector-cone","SL3.1.volume-solids"],
    title:"Compare card cost and capacity for two folded cones",
    build({rng}){
      const [sl,ar,ah,br,bh]=rng.pick(alt), s=rng.int(1,3);
      const l=sl*s, r=[ar*s,br*s], h=[ah*s,bh*s];
      const area=r.map(j=>j*l), vol=r.map((j,i)=>j*j*h[i]/3);
      const min=Math.min(...vol), max=Math.max(...vol);
      const [budget,need]=rng.pick([
        [Math.floor((area[0]+area[1])/2),min],
        [area[1],Math.ceil((min+max)/2)],
        [area[1],min],
        [area[1],max+1],
        [area[0],Math.ceil((min+max)/2)],
      ]);
      const can=area.map((a,i)=>a<=budget && vol[i]>=need);
      const which=can[0]?(can[1]?"both":"a"):(can[1]?"b":"neither");
      const choices=[
        O("a","Only pattern A works.","Both the card and the capacity limits must be tested for each pattern."),
        O("b","Only pattern B works.","A larger opening does not guarantee a greater capacity."),
        O("both","Both patterns work.","Check that each cone passes both limits, not just one."),
        O("neither","Neither pattern works.","A pattern meeting a limit exactly is allowed."),
      ];
      const winner=vol[0]>vol[1]?"A":"B";
      const comparisons=[
        O("a","Pattern A has the greater capacity.","Recheck the perpendicular heights as well as both radii."),
        O("b","Pattern B has the greater capacity.","The sector radius becomes the slant height, not the height."),
        O("same","The cones have the same capacity because the slant heights match.","A shared slant height does not fix a cone’s base area or perpendicular height."),
      ];
      const choose=(ops,key)=>ans.choice(rng,ops.find(x=>x.value===key),ops.filter(x=>x.value!==key),ops.length);
      return {
        params:{l,r,h,budget,need},
        stem:"Two patterns are cut as sectors of circles of radius "+N(l)+" cm. Each is curved into a right circular cone by joining its straight edges without overlap. Each cone gets a separate base. When comparing card use, count only the curved sides.",
        table:{head:["Pattern","Sector angle"],rows:[["A",M(frac(360*r[0],l)+"^{\\circ}")],["B",M(frac(360*r[1],l)+"^{\\circ}")]]},
        parts:[
          P("Find the base radius of cone A in centimetres.",2,ans.int(r[0]),[
            "After joining the edges, the sector arc becomes the base circumference.",
            "Equate "+M("\\dfrac{\\theta}{360}\\cdot 2\\pi l")+" and "+M("2\\pi r")+", giving "+N(r[0])+" cm."]),
          P("Find the base radius of cone B in centimetres.",1,ans.int(r[1]),[
            "The same arc-to-circumference rule gives "+N(r[1])+" cm."]),
          P("The volume of cone A is "+M("v_{A}\\pi")+" cubic centimetres. Find "+M("v_{A}")+".",2,ans.int(vol[0]),[
            "The sector radius is the slant height. The perpendicular height is "+M("\\sqrt{"+l+"^2-"+r[0]+"^2}="+h[0])+" cm.",
            "Use "+M("V=\\dfrac{1}{3}\\pi r^{2}h")+" to obtain "+A(vol[0])+" cubic centimetres."]),
          P("The volume of cone B is "+M("v_{B}\\pi")+" cubic centimetres. Find "+M("v_{B}")+".",2,ans.int(vol[1]),[
            "Its perpendicular height is "+M("\\sqrt{"+l+"^2-"+r[1]+"^2}="+h[1])+" cm. Its capacity is "+A(vol[1])+" cubic centimetres."]),
          P("Pattern B has the larger sector and uses more card. Which cone holds more?",1,choose(comparisons,winner.toLowerCase()),[
            "Cone "+winner+" holds more. At fixed slant height, a wider base comes with a lower vertical height. The volume depends on both."]),
          P("There are at most "+A(budget)+" square centimetres of card available for one cone. Its capacity must be at least "+A(need)+" cubic centimetres. Which patterns could be used?",2,choose(choices,which),[
            "The curved areas are "+A(area[0])+" for A and "+A(area[1])+" for B, from "+M("\\pi r l")+".",
            "Their capacities are "+A(vol[0])+" and "+A(vol[1])+". Compare both values for each pattern, allowing equality with either limit.",
            choices.find(x=>x.value===which).text]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
