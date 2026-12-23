/* AA SL/HL 5.4: perpendicular does not always mean a finite reciprocal gradient. */
(function(root){
  "use strict";
  const E=root.QBEngine, {ans,fmt}=E;
  const P=(prompt,marks,answer,working)=>({prompt,marks,answer,working});
  E.registerAll({home:"aa-sl",calculator:false},[{
    type:"t5-tangent-normal-equation",notFor:["ai-sl","ai-hl"],unknown:"vertical-normal-intersection",representation:"equation",format:"value",levels:[3],
    syllabus:["5.4"],skills:["SL5.4.tangent-equation","SL5.4.normal-equation"],
    title:"Intersect a vertical normal with a second normal",
    build({rng}){
      const h=rng.nonzero(-6,6), k=rng.nonzero(-12,12), a=rng.pick([-2,-1,1,2]), d=rng.nonzero(-4,4);
      const qx=h+d,qy=k+a*d*d, slope=2*a*d, numerator=2*a*qy+1;
      const x=fmt.lin(1,-h,"x"), normal=fmt.frac(-1,slope), y=fmt.frac(numerator,2*a);
      const eq=(f,v)=>`$${f}=${v}$`;
      const opts=ans.choice(rng,{value:"vertical",text:eq("x",h)},[
        {value:"horizontal",text:eq("y",k),why:"That is the horizontal tangent. The normal is perpendicular to it."},
        {value:"y-axis",text:eq("x",0),why:"A vertical line need not be the y-axis. The normal passes through P."},
        {value:"x-axis",text:eq("y",0),why:"The normal to a horizontal tangent is vertical, not horizontal."}
      ]);
      return {params:{h,k,a,d}, stem:`A curve has equation $y=${fmt.coef(a,`(${x})^{2}`)} ${fmt.signed(k)}$. Let $P$ be its stationary point, and let $Q$ be the point on the curve with $x=${qx}$.`,parts:[
        P("Find the gradient of the tangent at $P$.",1,ans.int(0),["The derivative is zero at a stationary point."]),
        P("What is the equation of the normal at $P$?",2,opts,[`The tangent at $P$ is horizontal. The perpendicular line through $P$ is vertical, and its equation is $x=${h}$.`]),
        P("Find the exact gradient of the normal at $Q$.",2,ans.frac(-1,slope,{misconceptions:[{value:slope,text:"That is the gradient of the tangent at Q. Take its negative reciprocal."}]}),[
          `At $Q$, the tangent gradient is $${2*a}(${x})$ evaluated at $x=${qx}$, which gives $${slope}$. The normal gradient is $${normal}$.`]),
        P("Find the exact $y$-coordinate of the point where the normals at $P$ and $Q$ meet.",2,ans.frac(numerator,2*a,{misconceptions:[{value:qy,text:"That is Q's y-coordinate. Move along the normal at Q until x equals the stationary point's x-coordinate."}]}),[
          `The normal at $Q$ passes through $(${qx},${qy})$ and has gradient $${normal}$. It meets the vertical normal at $x=${h}$.`,
          `Substituting gives $y=${fmt.expr([[qy,""],[[-1,slope],`(${h}-${fmt.paren(qx)})`]])}=${y}$.`])
      ]};
    }
  }]);
})(typeof globalThis !== "undefined" ? globalThis : this);
