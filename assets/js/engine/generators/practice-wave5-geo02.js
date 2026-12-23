/* Wave 5 AI HL: use area and point measurements to reconstruct a printer transformation. */
(function(root){
  "use strict";
  const {register,ans}=root.QBEngine,T=String.raw;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const pick=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const F=n=>ans.int(n).display;
  const pp=(x,y)=>T`$(${x},${y})$`;
  const times=(n,v)=>n===1?v:n===-1?"-"+v:n+v;
  const skills=["AI-AHL3.9.work-back-from-images","AI-AHL3.9.area-scale-factor","AI-AHL1.14.unknown-entries"];
  register({type:"t3-cw5-affine-print-audit",home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],
    syllabus:["3.9","1.14"],skills,unknown:"reconstruct-print-map-with-incomplete-measurements",representation:"table",
    format:"value",levels:[5],calculator:true,title:"Recover a print transformation from area and partial coordinates",
    build({rng}){
      const mode=rng.pick(["signed-x","signed-y","missing-orientation","axis-consistent","axis-conflict","zero-area"]);
      const axis=mode==="signed-x"?"x":mode==="signed-y"?"y":rng.pick(["x","y"]),
        p=rng.pick([-2,-1,1,2]),q=rng.pick([-2,-1,1,2]),s=rng.int(-3,3),t=rng.int(-3,3),
        w=rng.pick([-2,-1,1,2]),n=mode==="zero-area"?0:rng.pick([-3,-2,-1,1,2,3]);
      const u=p*w+(axis==="y"?n:0),v=q*w+(axis==="x"?n:0),det=p*v-q*u,
        reading=axis==="x"?s+p+2*u:t+q+2*v;
      const miss=axis==="x"?"Y":"X", missing=axis==="x"?t+q+2*v:s+p+2*u,
        alt=missing-4*n, first=axis==="x"?u:v, other=axis==="x"?v:u;
      const required=det===0?"0":String(det), order=det>0?"the same order":"the opposite order";
      const expression=T`$${times(p,"v")}-(${times(q,"u")})$`;
      const coordEq=axis==="x"?T`$${s+p}+2u=${reading}$`:T`$${t+q}+2v=${reading}$`;
      const otherCalc=T`Set ${expression} equal to ${F(det)}. The reported coordinate fixes one entry, so the determinant equation fixes the other at ${F(other)}.`;
      const optionsAxis=[
        O("redundant","The reading agrees but leaves the second column unknown."),
        O("conflict","The reading contradicts the two marks already given."),
        O("unique","The reading supplies enough information to determine both missing entries.")
      ];
      let final;
      if(mode==="zero-area"){
        const a=s+3*p,b=t+3*q;
        final=P(T`The printed triangle has zero area. Which additional printed point is on the same line as the printed marks?`,2,
          pick(rng,"line",[O("line",pp(a,b)),O("up",pp(a,b+1)),O("right",pp(a+1,b))]),
          T`All printed marks lie on the line through ${pp(s,t)} in direction ${pp(p,q)}. Taking three times that direction gives ${pp(a,b)}.`);
      }else if(mode.startsWith("axis-")){
        const r=s+3*p, conflict=mode==="axis-conflict";
        final=P(T`Remove the reading for $D$. Instead, for the source point $(3,0)$ the printer reports $X=${r+(conflict?1:0)}$. What does this tell you about the two missing entries?`,2,
          pick(rng,conflict?"conflict":"redundant",optionsAxis),
          T`The printed x-coordinate must be ${F(r)}, whatever the second column. ${conflict?"The reported value cannot be correct.":"The reading is consistent but adds no new information about the unknown entries."}`);
      }else if(mode==="missing-orientation"){
        final=P(T`Remove the observation about the order of the corners, keeping the area and coordinate readings. Find the other possible value of $${miss}$ for the printed $D$.`,2,ans.int(alt),
          T`The determinant can now be ${F(-det)} as well. Keep the entry fixed by the coordinate reading and solve for the other entry using this opposite sign. The other possible value of $${miss}$ is ${F(alt)}.`);
      }else{
        final=P(T`Suppose the order of the corners was not recorded. Which extra observation, by itself, would tell you which of the two matrices is correct?`,2,pick(rng,"missing",[
          O("missing",T`The $${miss}$ coordinate of the printed point $D$.`),
          O("area","The area of a different printed triangle whose original area is known."),
          O("axis","Both coordinates of another printed point on the source x-axis.")
        ]),T`The other sign for the determinant gives $${miss}=${alt}$ for the same point. An area only gives the size of the determinant, and a point on the source x-axis does not use either unknown entry.`);
      }
      return {params:{mode,axis,p,q,s,t,w,n,u,v,det,reading,missing,alt},stem:T`A printer sends each point $(x,y)$ to a printed point $(X,Y)$. It multiplies the coordinate column by the same matrix $M$ and then adds the same displacement. Use $O=(0,0)$, $B=(2,0)$ and $D=(1,2)$. The table shows the available readings. The original triangle has area $2$. ${det===0?"The printed triangle has area zero.":T`Its printed area is ${F(2*Math.abs(det))}. When you follow the three printed corners, they go round in ${order==="the same order"?"the same direction as":"the opposite direction to"} the original corners (clockwise or anticlockwise). The determinant of $M$ is positive if the direction is kept and negative if it is reversed.`}`,
        table:{head:["Mark","Printed X","Printed Y"],rows:[["O",F(s),F(t)],["B",F(s+2*p),F(t+2*q)],["D",axis==="x"?F(reading):"?",axis==="y"?F(reading):"?"]]},
        parts:[
          P("Find the top entry of the first column of the matrix.",2,ans.int(p),T`The displacement is ${pp(s,t)}. Subtract the printed coordinates of $O$ from those of $B$ and halve: the first column is ${pp(p,q)}.`),
          P("The second column has top entry $u$ and bottom entry $v$. Which expression is the determinant?",2,pick(rng,"det",[
            O("det",expression),O("plus",T`$${times(p,"v")}+(${times(q,"u")})$`),O("wrong",T`$${times(p,"u")}+(${times(q,"v")})$`)
          ]),T`The product on the main diagonal is $${times(p,"v")}$. Subtract the other diagonal product $${times(q,"u")}$.`),
          P("Find the signed determinant.",2,ans.int(det),det===0?"The area scale is zero. The determinant must be zero.":T`Divide printed area by original area to find the magnitude. As the corners go round in ${order}, the signed determinant is $${required}$.`),
          P(T`Use the reported coordinate of $D$ to find $${axis==="x"?"u":"v"}$.`,2,ans.int(first),T`The reported coordinate gives ${coordEq}. Solve it to obtain ${F(first)}.`),
          P(T`Find $${miss}$ for the printed point $D$.`,3,ans.int(missing),otherCalc,T`Apply the completed matrix and displacement to $D$. The missing printed coordinate is ${F(missing)}.`),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
