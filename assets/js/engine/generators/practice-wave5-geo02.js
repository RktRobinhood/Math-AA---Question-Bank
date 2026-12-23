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
    format:"value",levels:[5],calculator:true,title:"Find a transformation from an area and some coordinates",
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
      const otherCalc=T`Set ${expression} equal to ${F(det)}. One entry is known from part (d), so the other entry is ${F(other)}.`;
      const optionsAxis=[
        O("redundant","It agrees with the table but does not help to find either entry."),
        O("conflict","It does not agree with the images of $O$ and $B$ in the table."),
        O("unique","It gives enough information to find both entries.")
      ];
      let final;
      if(mode==="zero-area"){
        const a=s+3*p,b=t+3*q;
        final=P(T`Which of these points is on the same straight line as the images of $O$, $B$ and $D$?`,2,
          pick(rng,"line",[O("line",pp(a,b)),O("up",pp(a,b+1)),O("right",pp(a+1,b))]),
          T`The images are on the line through ${pp(s,t)} with direction vector ${pp(p,q)}. Adding three times this vector gives ${pp(a,b)}.`);
      }else if(mode.startsWith("axis-")){
        const r=s+3*p, conflict=mode==="axis-conflict";
        final=P(T`Suppose that no coordinate of the image of $D$ is known. Instead, a student states that the image of the point $(3,0)$ has $X=${r+(conflict?1:0)}$. What does this show about the entries $u$ and $v$ of $M$?`,2,
          pick(rng,conflict?"conflict":"redundant",optionsAxis),
          T`The $X$-coordinate of this image must be ${F(r)} for any values of $u$ and $v$. ${conflict?"The value stated cannot be correct.":"The value is correct but gives no information about $u$ or $v$."}`);
      }else if(mode==="missing-orientation"){
        final=P(T`Suppose that the direction (clockwise or anticlockwise) is not known, but the area and the coordinates in the table are known. Find the other possible value of the $${miss}$-coordinate of the image of $D$.`,2,ans.int(alt),
          T`The determinant can now also be ${F(-det)}. Keep the entry from part (d) and use this value of the determinant to find the other entry. The other possible value of $${miss}$ is ${F(alt)}.`);
      }else{
        final=P(T`Suppose that the direction (clockwise or anticlockwise) is not known. There are then two possible matrices $M$. Which extra information, by itself, shows which matrix is correct?`,2,pick(rng,"missing",[
          O("missing",T`The $${miss}$-coordinate of the image of $D$.`),
          O("area","The area of the image of another triangle whose area is known."),
          O("axis","Both coordinates of the image of another point on the $x$-axis.")
        ]),T`The other sign of the determinant gives $${miss}=${alt}$ for the image of $D$. An area gives only the absolute value of the determinant, and the image of a point on the $x$-axis does not depend on $u$ or $v$.`);
      }
      return {params:{mode,axis,p,q,s,t,w,n,u,v,det,reading,missing,alt},stem:T`A printer transforms each point $(x,y)$ to its image $(X,Y)$. The position vector of the point is multiplied by a $2\times2$ matrix $M$, and then a translation is applied. Triangle $\mathrm{OBD}$ has vertices $O(0,0)$, $B(2,0)$ and $D(1,2)$, and area $2$. The table shows some of the coordinates of the images of the vertices. ${det===0?"The image of the triangle has area zero, so the three images are on a straight line.":T`The image of the triangle has area ${F(2*Math.abs(det))}. Going from the image of $O$ to the image of $B$ to the image of $D$ is in ${order==="the same order"?"the same direction as":"the opposite direction to"} going from $O$ to $B$ to $D$ (clockwise or anticlockwise). The determinant of $M$ is positive if the direction is the same and negative if it is opposite.`}`,
        table:{head:["Point","$X$","$Y$"],rows:[["O",F(s),F(t)],["B",F(s+2*p),F(t+2*q)],["D",axis==="x"?F(reading):"?",axis==="y"?F(reading):"?"]]},
        parts:[
          P("Find the top entry in the first column of $M$.",2,ans.int(p),T`The image of $O$ shows that the translation is ${pp(s,t)}. Subtract the coordinates of the image of $O$ from those of the image of $B$ and divide by two: the first column is ${pp(p,q)}.`),
          P("The second column of $M$ has top entry $u$ and bottom entry $v$. Which expression is the determinant of $M$?",2,pick(rng,"det",[
            O("det",expression),O("plus",T`$${times(p,"v")}+(${times(q,"u")})$`),O("wrong",T`$${times(p,"u")}+(${times(q,"v")})$`)
          ]),T`The product on the main diagonal is $${times(p,"v")}$. Subtract the other diagonal product $${times(q,"u")}$.`),
          P("Find the determinant of $M$.",2,ans.int(det),det===0?"The area scale is zero. The determinant must be zero.":T`Divide the area of the image by the original area to find the absolute value of the determinant. The direction is ${order==="the same order"?"the same":"opposite"}, so the determinant is $${required}$.`),
          P(T`Use the given coordinate of the image of $D$ to find $${axis==="x"?"u":"v"}$.`,2,ans.int(first),T`The given coordinate gives ${coordEq}. Solve it to obtain ${F(first)}.`),
          P(T`Find the $${miss}$-coordinate of the image of $D$.`,3,ans.int(missing),otherCalc,T`Multiply the position vector of $D$ by $M$ and add the translation. The missing coordinate is ${F(missing)}.`),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
