/* AI SL/HL 3.4: three distinct degree-sector practice structures. */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans,fmt}=E,R=String.raw;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const settings={type:"t3-ai-sector-degrees",representation:"words",format:"value",syllabus:["3.4"],notFor:["aa-sl","aa-hl"]};
  E.registerAll({home:"ai-sl",calculator:true},[
    {...settings,unknown:"fraction-from-angle-and-circumference",levels:[1],skills:["AI-SL3.4.arc-length"],
      title:"Find an arc length as a fraction of the circumference",
      build({rng}){
        const n=rng.pick([3,4,5,6,8,9,10,12]), angle=360/n, C=n*rng.int(8,19);
        return {params:{angle,C},stem:R`A circular track has circumference $${C}\,\mathrm{m}$. A runner follows the shorter arc of the track between two markers that are $${angle}^{\circ}$ apart, measured at the centre.`,parts:[
          P("Write the angle between the markers as a fraction of a full turn.",1,ans.frac(1,n),
            R`A full turn is $360^{\circ}$. The angle is therefore $\dfrac{${angle}}{360}=\dfrac{1}{${n}}$ of a full turn.`),
          P("Find the length of this arc, in metres.",1,ans.int(C/n),
            R`The arc is the same fraction of the full circumference: $\dfrac{1}{${n}}\times ${C}=${C/n}$.`)
        ]};
      }},
    {...settings,unknown:"turn-from-area-then-curved-edge",levels:[2],skills:["AI-SL3.4.angle-of-turn","AI-SL3.4.sector-area","AI-SL3.4.arc-length"],
      title:"Find the angle of a sector from its area",
      build({rng}){
        const r=6*rng.int(1,5), angle=10*rng.int(4,17), K=r*r*angle/360, s=2*Math.PI*K/r;
        return {params:{r,K},stem:R`A panel is in the shape of a sector of a circle with radius $${r}\,\mathrm{cm}$. Its area is $${K}\pi\,\mathrm{cm}^{2}$.`,parts:[
          P("Find the central angle of the sector, in degrees.",2,ans.int(angle),
            R`The whole circle has area $${r*r}\pi\,\mathrm{cm}^{2}$. The panel occupies $\dfrac{${K}}{${r*r}}$ of the circle.`,
            R`Use the same fraction of a full turn: $\dfrac{${K}}{${r*r}}\times360^{\circ}=${angle}^{\circ}$.`),
          P("Find the length of the curved edge, in centimetres. Give your answer to three significant figures.",2,ans.sf(s,3),
            R`Multiply the full circumference by the same fraction: $\dfrac{${angle}}{360}(2\pi\cdot${r})=${fmt.piFrac(angle*r,180)}\approx${fmt.sf(s,3)}$.`)
        ]};
      }},
    {...settings,unknown:"equal-area-sector-boundary-choice",levels:[4],skills:["AI-SL3.4.angle-of-turn","AI-SL3.4.sector-area","AI-SL3.4.arc-length"],
      title:"Compare the perimeters of two sectors with equal areas",
      build({rng}){
        const k=rng.int(4,18), r=2*k, Rb=3*k, angle=rng.pick([90,108,126,207,225,243]), b=angle*4/9;
        const arc=(radius,deg)=>2*Math.PI*radius*deg/360;
        const pa=2*r+arc(r,angle), pb=2*Rb+arc(Rb,b), winner=pa<pb?"A":"B", gap=Math.abs(pa-pb);
        const opt=L=>({text:"Panel "+L,value:L,why:"Compare the whole perimeters, not only the curved edges."});
        return {params:{r,Rb,angle},stem:R`Two panels, A and B, are in the shape of sectors of circles and have equal areas. Panel A has radius $${r}\,\mathrm{cm}$ and angle $${angle}^{\circ}$. Panel B has radius $${Rb}\,\mathrm{cm}$. An edging strip is fixed along the whole perimeter of each panel, including the two straight sides.`,parts:[
          P("Find the central angle of panel B, in degrees.",2,ans.int(b),
            R`Equate the two sector areas: $\dfrac{${angle}}{360}\pi(${r})^2=\dfrac{\theta}{360}\pi(${Rb})^2$.`,
            R`So $\theta=${angle}\left(\dfrac{${r}}{${Rb}}\right)^2=${b}^{\circ}$.`),
          P("Find the difference between the lengths of edging strip needed for the two panels, in centimetres. Give your answer to three significant figures.",3,ans.sf(gap,3),
            R`For each panel use $P=2r+\dfrac{\theta}{360}(2\pi r)$. Panel A needs $${2*r}+\dfrac{${angle}}{360}(2\pi\cdot${r})$ centimetres. Panel B needs $${2*Rb}+\dfrac{${b}}{360}(2\pi\cdot${Rb})$ centimetres.`,
            R`Subtract the two unrounded values and give the positive difference: $${fmt.sf(gap,3)}\,\mathrm{cm}$.`),
          P("Which statement about the lengths of edging strip is correct?",1,ans.choice(rng,{...opt(winner),text:"Panel "+winner+" needs less."},[{...opt(winner==="A"?"B":"A"),text:"Panel "+(winner==="A"?"B":"A")+" needs less."},{text:"Both panels need the same length.",value:"tie",why:"Two sectors with equal areas can have different perimeters."}]),
            R`Panel A needs approximately $${fmt.sf(pa,5)}\,\mathrm{cm}$ and panel B $${fmt.sf(pb,5)}\,\mathrm{cm}$, so panel ${winner} needs less.`)
        ]};
      }}
  ]);
})(typeof globalThis !== "undefined" ? globalThis : this);
