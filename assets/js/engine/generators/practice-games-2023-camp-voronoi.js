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
   const stem="On a role-playing map, each location belongs to its nearest rest point. If the nearest rest points are equally far away, they share that location. Measure straight-line distances; locations are not restricted to grid squares."+ (level===4?" The three original rest points are A, B and C; D is added later.":"");
   const parts=level===2?[
     P("The boundary between A and B is vertical. Find its x-coordinate.",1,ans.int(a),"The boundary passes through the midpoint of the two x-coordinates: "+N(a)+"."),
     P("A player stands at "+M("("+probe.join(",")+")")+". Find the square of the distance from the player to B.",2,ans.int(ds(probe,B)),"Square the horizontal and vertical differences and add them: "+N(ds(probe,B))+".")
   ]:[
     P("Before D is added, find the x-coordinate of the point shared by all three territories.",1,ans.int(a),"A and B are equally far away on their perpendicular bisector, the vertical line "+M("x="+a)+"."),
     P("Find the y-coordinate of that same point.",1,ans.int(b),"A and C are equally far away on their horizontal perpendicular bisector, "+M("y="+b)+"."),
     P("Find the square of the distance from the old shared point to D.",2,ans.int(newer),"Use the old shared point and D, then square the differences and add: "+N(newer)+"."),
     P("After D is added, which rest points are nearest to the old shared point?",2,MC(r,[[0,"D only"],[1,"All four points"],[2,"A, B and C only"]],state),
       "The squared distance to each original site is "+N(old)+"; the squared distance to D is "+N(newer)+". Compare those values before choosing.")
   ];
   const graph=level===4?{x:[Math.min(0,...sites.map(([,at])=>at[0]))-2,Math.max(0,...sites.map(([,at])=>at[0]))+2],
     y:[Math.min(0,...sites.map(([,at])=>at[1]))-2,Math.max(0,...sites.map(([,at])=>at[1]))+2],
     xStep:2,yStep:2,points:sites.map(([label,[x,y]])=>({x,y,label})),compact:true,
     alt:"Rest points on a coordinate map. Coordinates are also given in the table: "+sites.map(([id,[x,y]])=>id+" at ("+x+", "+y+")").join("; ")+"."
   }:undefined;
   return {stem,table,graph,parts,params:{a,b,delta,state,D}};
 });
})(typeof window==="undefined"?globalThis:window);
