/* Separate changing one coordinate from moving the shortest distance between parallel planes. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  register({
    type:"t3-ahl-line-plane",unknown:"between-parallel-planes",representation:"equation",format:"value",
    home:"aa-hl",levels:[3],calculator:false,syllabus:["3.18"],
    skills:["AHL3.18.distance-point-plane","AHL3.18.line-meets-plane"],
    title:"Find the middle plane and distinguish two kinds of distance",
    build({rng}){
      const b=rng.pick([-2,2]),c=rng.pick([-2,2]),x=rng.int(-5,5),y=rng.int(-5,5),z=rng.int(-5,5),
        k=rng.int(3,8), dx=rng.nonzero(-k+1,k-1), left=x+b*y+c*z-k,right=left+2*k, middle=(left+right)/2;
      const lhs=fmt.expr([[1,"x"],[b,"y"],[c,"z"]]), initial=x+dx, delta=Math.abs(dx);
      return {params:{b,c,left,right,y,z,initial},stem:`Two parallel planes have equations $${lhs}=${left}$ and $${lhs}=${right}$. The point $P=(${initial},\\,${y},\\,${z})$ is between them. The point $Q$ is equally distant from the two planes and has the same $y$- and $z$-coordinates as $P$.`,parts:[
        P("Find the perpendicular distance between the two parallel planes.",2,ans.frac(2*k,3),
          `The planes have the same normal with length $\\sqrt{1+${b*b}+${c*c}}=3$. Divide the difference of the right-hand sides by that length: $${fmt.frac(2*k,3)}$.`),
        P("Find the $x$-coordinate of $Q$.",2,ans.int(x),
          `The plane halfway between them is $${lhs}=${middle}$, using the mean of the two right-hand sides.`,
          `Substituting the given $y$ and $z$ gives $x=${x}$.`),
        P("Find the perpendicular distance from $P$ to the plane halfway between the original planes.",2,ans.frac(delta,3,{misconceptions:[{value:delta,text:"This is the distance from P to Q along a line parallel to the x-axis, not the perpendicular distance."}]}),
          `At $P$, the left-hand side is $${middle+dx}$. Take its absolute difference from $${middle}$ and divide by the normal length to obtain $${fmt.frac(delta,3)}$.`),
        P("Why is the distance from $P$ to $Q$ greater than the distance found in part (c)?",1,ans.choice(rng,
          O("normal","The line segment from P to Q is not parallel to the normal of the middle plane."),
          [O("same","The distances are equal because P and Q have the same y- and z-coordinates.","Keeping two coordinates fixed gives motion along the x-axis, not the plane's normal."),
           O("zero","Every point between the planes is already on the middle plane.","Only points where the left-hand side equals the middle constant lie on the middle plane."),
           O("different","The middle plane has a different normal from the two original planes.","The three plane equations have the same coefficients on their left-hand sides.")]),
          "The shortest distance from a point to a plane is along the normal. From P to Q, only the x-coordinate changes.")
      ]};
    }
  });
})(typeof globalThis!=="undefined"?globalThis:this);
