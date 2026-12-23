/* V04: Voronoi allocation on a clipped board, including a reverse quota. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const M=x=>"$"+x+"$", N=x=>M(fmt.num(x)), eq=x=>M("x="+fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t3-v04-voronoi-territory-rail",core={type,home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],syllabus:["3.6"],
    skills:["AI-SL3.6.nearest-site","AI-SL3.6.draw-or-update","AI-SL3.6.cell-measure","AI-SL3.6.locate-site"],representation:"graph",format:"value",situationKey:"map-territory-rail"};
  const txt=(x,y,text)=>({type:"text",at:[x,y],text});
  function map({w,h,p,d},labels){
    const y=h/2,shapes=[
      {type:"polygon",points:[[0,0],[w,0],[w,h],[0,h]]},
      {type:"line",from:[0,y],to:[w,y],dash:true},
      txt(0,-.8,"0"),txt(w,-.8,String(w)),txt(w/2,-1.7,"x along the board")
    ];
    const sites=[["A",0],["C",w]];
    if(labels.b) sites.push(["B",p]);
    if(labels.d) sites.push(["D",d]);
    if(labels.test!=null)sites.push(["P",labels.test]);
    for(const [name,x] of sites){
      shapes.push({type:"circle",centre:[x,y],radius:.12,fill:true},txt(x,y+.75,name));
    }
    return {shapes,alt:"Rectangular board of width "+w+" and height "+h+". The central horizontal line runs from x = 0 to x = "+w+". Marked positions: "+sites.map(([name,x])=>name+" at x = "+x).join(", ")+". No boundaries are shown."};
  }
  function setup(rng){
    const w=rng.pick([10,12,14,16,18]),h=2*rng.int(2,5),p=2*rng.int(1,w/2-1),d=w-2;
    const min=rng.int(2,d-3),max=rng.int(min+1,d-1);
    const stem="A rectangular game board is "+N(w)+" units wide and "+N(h)+" units high. Every point on the board belongs to the nearest piece. The points that are equally close to two pieces form the boundary between their regions. All the pieces lie on the dashed horizontal line. At first there are two pieces: A at "+eq(0)+" and C at "+eq(w)+".";
    return {w,h,p,d,min,max,stem,params:{w,h,p,d,min,max}};
  }
  const insert=p=>" A third piece B is then placed on the line at "+eq(p)+".";
  register({...core,unknown:"read-the-nearest-piece",title:"Map territory: find the nearest piece",levels:[1],calculator:false,
    build({rng}){const s=setup(rng),x=rng.pick([1,2,s.w-2,s.w-1]);return {graph:map(s,{test:x}),params:{...s.params,x},stem:s.stem+" The point P is on the line at "+eq(x)+".",parts:[
      P("Find the distance from P to its nearest piece, in units.",2,ans.int(Math.min(x,s.w-x)),
        "Compare the distance from P to A with the distance from P to C. Use the smaller of the two.")
    ]};}});
  register({...core,unknown:"find-the-two-new-boundaries",title:"Map territory: find the two new boundaries",levels:[2],calculator:false,
    build({rng}){const s=setup(rng);return {graph:map(s,{b:true}),params:s.params,stem:s.stem+insert(s.p),parts:[
      P("Find the value of "+M("x")+" on the boundary between A and B.",2,ans.int(s.p/2),"Use the midpoint of the positions of A and B. The boundary is perpendicular to the horizontal line."),
      P("Find the value of "+M("x")+" on the boundary between B and C.",2,ans.int((s.p+s.w)/2),"Use the midpoint of the positions of B and C.")
    ]};}});
  register({...core,unknown:"measure-which-player-lost-area",title:"Map territory: find the area gained by a new piece",levels:[3],calculator:false,
    build({rng}){const s=setup(rng);return {graph:map(s,{b:true}),params:s.params,stem:s.stem+insert(s.p),parts:[
      P("Find the area that belonged to A before B was placed and now belongs to B.",3,ans.int((s.w-s.p)*s.h/2),
        "The original boundary is "+eq(s.w/2)+". The new boundary nearest A is "+eq(s.p/2)+". Multiply the width between these lines by the board height."),
      P("Find the area that belonged to C before B was placed and now belongs to B.",3,ans.int(s.p*s.h/2),
        "Use the strip between the old boundary and the new boundary nearest C, which is "+eq((s.p+s.w)/2)+".")
    ]};}});
  // Whole map units and cell areas are intentionally exact.
  register({...core,niceOk:true,unknown:"place-a-piece-from-a-territory-quota",title:"Map territory: find a position from an area",levels:[4],calculator:true,
    build({rng}){const s=setup(rng),lost=(s.w-s.p)*s.h/2;return {graph:map(s,{}),params:s.params,
      stem:s.stem+" A third piece B is then placed on the line between A and C. An area of "+N(lost)+" square units that belonged to A now belongs to B.",parts:[
        P("Find the "+M("x")+"-coordinate of B.",3,ans.int(s.p),
          "Divide the given area by the board height to get the width lost from A.",
          "Subtract that width from the $x$-coordinate of the original boundary. The result is the midpoint of A and B. Double it to find the position of B."),
        P("Find the total area that belongs to B.",3,ans.int(s.w*s.h/2),
          "The two boundaries of B are "+eq(s.p/2)+" and "+eq((s.p+s.w)/2)+". The width of B's strip is half the width of the whole board.",
          "Multiply the strip width by the height.")
      ]};}});
  register({...core,unknown:"choose-a-rail-position-with-two-quotas",title:"Map territory: meet two area conditions",levels:[5],calculator:true,
    build({rng}){const s=setup(rng);
      return {graph:map(s,{d:true}),params:s.params,
        stem:s.stem+" A third piece D is placed at "+eq(s.d)+". A fourth piece B is then placed on the line between A and D, and its "+M("x")+"-coordinate must be an integer. The region of A must have an area of at least "+N(s.min*s.h/2)+" square units, and the region of D must have an area of at least "+N((s.w-s.max)*s.h/2)+" square units.",parts:[
          P("Find the smallest possible "+M("x")+"-coordinate of B.",3,ans.int(s.min),
            "The boundary between A and B is halfway from A to B. Multiply the width of A's region by the height and compare with the smallest area allowed.",
            "D also has a minimum area, so check that D still has enough at the smallest position allowed by A."),
          P("Find the largest possible "+M("x")+"-coordinate of B.",3,ans.int(s.max),
            "D's region goes from the midpoint of B and D to the midpoint of D and C.",
            "Moving B to the right makes D's region smaller. Use both area conditions and check the integer values."),
          P("The area of the region of B is the same for every possible position of B. Find this area.",2,ans.int(s.d*s.h/2),
            "Moving B changes both of its boundaries by half the distance moved, so its strip width stays constant.",
            "The strip width is half the distance from A to D. Multiply by the board height.")
        ]};}});
})(typeof window==="undefined"?globalThis:window);
