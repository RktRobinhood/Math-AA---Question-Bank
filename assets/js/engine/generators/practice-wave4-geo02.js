/* Original Practice Wave 4: rigid triangles, two possible floor footprints. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const F=n=>"$"+fmt.num(n)+"$";
  const S=(n)=>"$"+fmt.surd(n)+"$";
  const SF=n=>"$"+fmt.sf(n,3)+"$";
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const choice=(rng,options,key)=>ans.choice(rng,options.find(o=>o.value===key),options.filter(o=>o.value!==key),options.length);
  const two=(x,y)=>"B: "+F(x)+"; D: "+F(y)+".";
  const areas=(x,y)=>"Same side: "+F(x)+"; opposite sides: "+F(y)+".";
  function buildShape(rng){
    for(let i=0;i<80;i++){
      const L=rng.int(8,17),u=rng.int(2,L-2),v=rng.int(2,L-2),H=rng.int(3,8);
      if(u===v)continue;
      // The integer inequalities preserve strict containment below both sides of ABC.
      const limit=Math.min(Math.floor((H*v-1)/u),Math.floor((H*(L-v)-1)/(L-u)));
      if(limit<1)continue;
      const h=rng.int(1,limit);
      const shortSq=(u-v)**2+(H-h)**2,longSq=(u-v)**2+(H+h)**2;
      if(Math.sqrt(longSq)-Math.sqrt(shortSq)>=1)return {L,u,v,H,h,shortSq,longSq};
    }
    return {L:10,u:4,v:6,H:3,h:1,shortSq:8,longSq:20};
  }
  function reportBand(rng,mode,short,long){
    const lower=Math.max(0,Math.floor(short*10)-rng.int(2,4)),upper=Math.ceil(long*10)+rng.int(2,4);
    const split=Math.round(5*(short+long))+rng.int(-1,1);
    return mode==="same"?[lower,split]:mode==="opposite"?[split,upper]:[lower,upper];
  }
  const limits=([lo,hi])=>F(lo/10)+" to "+F(hi/10);
  const decisions=(same,opposite)=>[
    O("same","Same side; the area is "+F(same)+" square metres.","The interval must include the same-side length and not the opposite-side length."),
    O("opposite","Opposite sides; the area is "+F(opposite)+" square metres.","The interval must include the opposite-side length and not the same-side length."),
    O("both","Both cases are possible, so the area cannot be determined.","This is true only when the interval includes both possible lengths.")
  ];
  const diagram=(L,u,v,H,h,mirror)=>({
    alt:"Separate sketches of triangle ABC and triangle ADC, each drawn with AC as base. Their positions do not show how the triangles fit together.",
    shapes:[
      {type:"polygon",points:[[0,h+3],[u,h+3+H],[L,h+3]],labels:["A","B","C"]},
      mirror?{type:"polygon",points:[[0,h],[v,0],[L,h]],labels:["A","D","C"]}:
      {type:"polygon",points:[[0,0],[v,h],[L,0]],labels:["A","D","C"]}
    ]
  });
  const interpretation=(b,ms,s,o,small,big)=>
    "The interval is from "+limits(b)+" metres. The same-side distance is about "+SF(small)+
    " metres and the opposite-side distance is about "+SF(big)+" metres. "+
    (ms==="both"?"Both lengths fit, so both areas remain possible.":ms==="same"?
      "Only the shorter length fits, giving "+F(s)+" square metres.":"Only the longer length fits, giving "+F(o)+" square metres.");
  register({
    type:"t3-cw4-sss-ambiguous-footprint",home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],
    syllabus:["3.2"],skills:["SL3.2.cosine-rule-angle","SL3.2.right-side","SL3.2.area-sine"],
    unknown:"use-an-unmeasured-diagonal-to-choose-a-footprint",representation:"diagram",format:"value",
    levels:[5],calculator:true,title:"One diagonal, two possible quadrilaterals",
    build({rng}){
      const shape=buildShape(rng),{L,u,v,H,h,shortSq,longSq}=shape;
      const squares=[u*u+H*H,(L-u)**2+H*H,v*v+h*h,(L-v)**2+h*h];
      const same=L*(H-h)/2,opposite=L*(H+h)/2,short=Math.sqrt(shortSq),long=Math.sqrt(longSq);
      const mode=rng.pick(["same","opposite","both"]),finish=rng.pick(["rescan","tolerance"]),band=reportBand(rng,mode,short,long);
      const rescan=finish==="rescan"?(mode==="both"?rng.pick(["same","opposite"]):"both"):null;
      const secondBand=rescan?reportBand(rng,rescan,short,long):null,mirror=rng.pick([true,false]);
      const origin=(L-u===v&&L-v===u)?two(u-1,v):two(L-u,L-v);
      return {params:{...shape,squares,same,opposite,mode,finish,band,rescan,secondBand,mirror},
        stem:"A floor display has the shape of a quadrilateral ABCD. The table gives the lengths of the four sides and the distance $AC$. The points B and D could be on the same side of the line $AC$ or on opposite sides. The diagram shows the triangles ABC and ADC separately. It does not show how they fit together.",
        graph:diagram(L,u,v,H,h,mirror),
        table:{head:["Segment","Length (m)"],rows:[["$AC$",F(L)],...["AB","BC","AD","DC"].map((name,i)=>["$"+name+"$",S(squares[i])])]},
        parts:[
          P("Perpendiculars are drawn from B and from D to the line $AC$. Find the distance from A to the point where each perpendicular meets $AC$, in metres.",2,
            choice(rng,[O("exact",two(u,v),"These are the distances measured from A."),
              O("swapped",two(v,u),"The two distances have been swapped."),O("origin",origin,"Measure each distance from A, using the side lengths of its own triangle.")],"exact"),
            "By the cosine rule, $AB\\cos\\angle \\mathrm{BAC}=\\dfrac{AB^2+AC^2-BC^2}{2AC}="+u+"$. This is the distance for B.",
            "Similarly $AD\\cos\\angle \\mathrm{DAC}=\\dfrac{AD^2+AC^2-DC^2}{2AC}="+v+"$ for D."),
          P("Find the perpendicular distances from B and D to line $AC$, in metres.",2,
            choice(rng,[O("exact",two(H,h),"In each right-angled triangle, the side of the quadrilateral is the hypotenuse."),
              O("swapped",two(h,H),"The two perpendicular distances have been swapped."),O("tall",two(H+1,h+1),"Use the distances from part (a) and the side lengths in the right-angled triangles.")],"exact"),
            "By Pythagoras, the perpendicular distances are "+S(squares[0]-u*u)+" for B and "+S(squares[2]-v*v)+" for D."),
          P("Sketch the quadrilateral ABCD with B and D on the same side of $AC$, and then with B and D on opposite sides. Find the area of ABCD in each case, in square metres.",3,
            choice(rng,[O("exact",areas(same,opposite),"Subtract the smaller triangle if both vertices are on the same side, and add if they are on opposite sides."),
              O("swapped",areas(opposite,same),"Check in which case the two triangles do not overlap."),
              O("triangles",areas(L*H/2,L*h/2),"These are the areas of the two triangles, not of the quadrilateral.")],"exact"),
            "Each triangle's area is half its base times its perpendicular height, or $\\dfrac{1}{2}ab\\sin C$. Their areas are "+F(L*H/2)+" and "+F(L*h/2)+".",
            "When B and D are on the same side, D is inside triangle ABC. At the foot of the perpendicular from D, the height of triangle ABC is "+
              "$\\min\\left("+fmt.frac(H*v,u)+","+fmt.frac(H*(L-v),L-u)+"\\right)$, which exceeds "+F(h)+". So the area of the smaller triangle is subtracted. When B and D are on opposite sides, the two triangles do not overlap, so the areas are added."),
          P("Find $BD$ in metres when B and D are on the same side of line $AC$. Give your answer to three significant figures.",1,ans.sf(short),
            "Use the difference between the perpendicular distances and the difference between the distances along $AC$. Pythagoras gives $BD="+fmt.surd(shortSq)+"$ metres."),
          P("Find $BD$ in metres when B and D are on opposite sides of line $AC$. Give your answer to three significant figures.",1,ans.sf(long),
            "Now use the sum of the perpendicular distances. Pythagoras gives $BD="+fmt.surd(longSq)+"$ metres."),
          P("A measurement shows that the length of $BD$ is from "+limits(band)+" metres, including the endpoints. Which case or cases are possible, and can the area be determined?",2,
            choice(rng,decisions(same,opposite),mode),interpretation(band,mode,same,opposite,short,long)),
          finish==="tolerance"?
            P("The exact length of $BD$ is $d_S$ metres when B and D are on the same side of $AC$, and $d_O$ metres when they are on opposite sides. A measurement of $BD$ differs from the exact length by at most $e$ metres, where $e\\ge0$. Which condition guarantees that every possible measurement shows which case is correct?",2,
              choice(rng,[
                O("strict","$2e<d_O-d_S$","The two intervals of possible measurements must not meet."),
                O("weak","$2e\\le d_O-d_S$","If the two sides are equal, a measurement halfway between the lengths fits both cases."),
                O("single","$e<d_O-d_S$","There can be an error of $e$ for each of the two lengths, so $2e$ is needed.")
              ],"strict"),
              "The possible measurements are from $d_S-e$ to $d_S+e$ and from $d_O-e$ to $d_O+e$. These intervals do not meet when $d_S+e<d_O-e$, so $2e<d_O-d_S$. If $2e=d_O-d_S$, the measurement halfway between the lengths fits both cases."):
            P((rescan==="both"?"A second, less precise measurement":"A second, more precise measurement")+" shows that the length of $BD$ is from "+limits(secondBand)+" metres, including the endpoints. Using only this measurement, which case or cases are possible, and can the area be determined?",2,
              choice(rng,decisions(same,opposite),rescan),interpretation(secondBand,rescan,same,opposite,short,long))
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
