/* Original Practice, inspired by 2023 games. */

(function(root){
 "use strict";
 const {register,fmt,ans}=root.QBEngine, M=fmt.m,N=x=>M(fmt.num(x)),F=(n,d)=>M(fmt.frac(n,d));
 const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
 const MC=(rng,values,correct)=>{const a=values.map(([value,text])=>({value,text}));return ans.choice(rng,a.find(i=>i.value===correct),a.filter(i=>i.value!==correct));};

 const modes=[["one-boundary",2,"Locate a rest-point boundary from two sites"],["new-site-at-vertex",4,"Recheck a shared Voronoi vertex after adding a rest point"]];
 function reg(unknown,level,title,build){register({type:"t3-games-2023-camp-voronoi",home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],syllabus:["3.6"],skills:["AI-SL3.6.draw-or-update","AI-SL3.6.vertex","AI-SL3.6.nearest-site"],unknown,title,representation:"table",levels:[level],calculator:level>=4,niceOk:level===4,format:"value",situationKey:"game-year-2023",build});}

 for(const [unknown,level,title] of modes)reg(unknown,level,title,({rng:r})=>{
   const a=r.int(2,8)*r.pick([-1,1]),b=r.int(2,8)*r.pick([-1,1]),side=r.pick([-1,1]),delta=side*r.int(1,Math.abs(a)-1);
   const v=[a,b],A=[0,0],B=[2*a,0],C=[0,2*b],probe=[a+delta,b];
   const state=r.int(0,2), D=state===0?[a,2*b]:state===1?[2*a,2*b]:[a+Math.sign(a)*(Math.abs(a)+2),2*b];
   const ds=([x,y],[u,v])=>(x-u)**2+(y-v)**2, old=ds(v,A), newer=ds(v,D);
   const sites=level===2?[["A",A],["B",B]]:[["A",A],["B",B],["C",C],["D",D]];
   const table={head:["Rest point","x","y"],rows:sites.map(([label,xy])=>[label,...xy.map(N)])};
   const stem="The map of a role-playing game is divided into regions. Each region contains the locations that are closer to one rest point than to any other. Distances are measured in a straight line. The table gives the coordinates of the rest points."+ (level===4?" At first there are only three rest points, A, B and C. Rest point D is added later.":"");
   const parts=level===2?[
     P("The boundary between the regions of A and B is the vertical line "+M("x=c")+". Find the value of "+M("c")+".",1,ans.int(a),"The boundary passes through the midpoint of the line segment from A to B, so "+M("c")+" is the mean of the two "+M("x")+"-coordinates: "+N(a)+"."),
     P("A player stands at "+M("("+probe.join(",")+")")+". Find the square of the distance from the player to B.",2,ans.int(ds(probe,B)),"Square the horizontal and vertical differences and add them: "+N(ds(probe,B))+".")
   ]:[
     P("Before D is added, the three regions meet at the vertex V. Find the "+M("x")+"-coordinate of V.",1,ans.int(a),"A and B are equally far away on their perpendicular bisector, the vertical line "+M("x="+a)+"."),
     P("Find the "+M("y")+"-coordinate of V.",1,ans.int(b),"A and C are equally far away on their horizontal perpendicular bisector, "+M("y="+b)+"."),
     P("Find the square of the distance from V to D.",2,ans.int(newer),"Square the differences between the coordinates of V and D, then add: "+N(newer)+"."),
     P("After D is added, which rest points are nearest to V?",2,MC(r,[[0,"D only"],[1,"All four points"],[2,"A, B and C only"]],state),
       "The squared distance from V to each of A, B and C is "+N(old)+". The squared distance from V to D is "+N(newer)+". Compare these two values.")
   ];
   const graph=level===4?{x:[Math.min(0,...sites.map(([,at])=>at[0]))-2,Math.max(0,...sites.map(([,at])=>at[0]))+2],
     y:[Math.min(0,...sites.map(([,at])=>at[1]))-2,Math.max(0,...sites.map(([,at])=>at[1]))+2],
     xStep:2,yStep:2,points:sites.map(([label,[x,y]])=>({x,y,label})),compact:true,
     alt:"Rest points on a coordinate map. Coordinates are also given in the table: "+sites.map(([id,[x,y]])=>id+" at ("+x+", "+y+")").join("; ")+"."
   }:undefined;
   return {stem,table,graph,parts,params:{a,b,delta,state,D}};
 });
})(typeof window==="undefined"?globalThis:window);
