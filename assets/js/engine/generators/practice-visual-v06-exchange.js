/* V06: a sloping equal-distance line and movable kiosks on a street map. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const M=x=>"$"+x+"$", N=x=>M(fmt.num(x)), XY=(x,y)=>M("("+fmt.num(x)+","+fmt.num(y)+")");
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t3-v06-fair-exchange-street",core={type,home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],syllabus:["3.5"],
    skills:["AI-SL3.5.bisector-equation","AI-SL3.5.bisector-gradient"],representation:"graph",format:"value",situationKey:"fair-exchange-street"};
  const ln=(x,y,a,b)=>({type:"line",from:[x,y],to:[a,b]});
  const txt=(x,y,text)=>({type:"text",at:[x,y],text});
  function map({sites,segments=[],name="Street map"}){
    const pts=sites.map(([,x,y])=>[x,y]).concat(segments.flat());
    const minX=Math.min(...pts.map(x=>x[0]))-2,maxX=Math.max(...pts.map(x=>x[0]))+2;
    const minY=Math.min(...pts.map(x=>x[1]))-2,maxY=Math.max(...pts.map(x=>x[1]))+2;
    const shapes=[ln(minX,0,maxX,0),ln(0,minY,0,maxY),txt(maxX,0,"x"),txt(0,maxY,"y")];
    for(const [[x,y],[a,b]] of segments)shapes.push(ln(x,y,a,b));
    for(const [key,x,y] of sites){shapes.push({type:"circle",centre:[x,y],radius:.12,fill:true},txt(x-.36,y+.55,key));}
    return {shapes,alt:name+" with marked positions "+sites.map(([key,x,y])=>key+" ("+x+", "+y+")").join(", ")+". The equal-distance line is not drawn."};
  }
  function setup(rng){
    const m=rng.int(2,7),h=rng.pick([2,3,4,5,6].filter(v=>v!==m)),d=rng.pick([-1,1]),g=rng.int(2,5);
    const k=rng.pick([2,3,4].filter(z=>!Number.isInteger(Math.sqrt(z*z+4*m)))),y=m+3,limit=Math.floor(Math.sqrt(y*y-4*m));
    const road=h+m*d, cross=m-h*d, start=cross-g,end=cross+g+1;
    const sites=[["A",0,0],["B",2*m,2*h]];
    const fixed="Two exchange kiosks on a map are A at "+XY(0,0)+" and B at "+XY(2*m,2*h)+". A point is fair if its straight-line distances to the two kiosks are equal.";
    const moving="Kiosk A is at "+XY(0,0)+". Kiosk B must be on the street "+M("x="+(2*m))+", above the horizontal axis. A fair point has equal straight-line distances to the two kiosks.";
    return {m,h,d,g,k,y,limit,road,cross,start,end,sites,fixed,moving,params:{m,h,d,g,k,y,limit,road,cross,start,end}};
  }
  register({...core,unknown:"read-midpoint-of-fixed-kiosks",title:"Exchange street: locate the midpoint",levels:[1],calculator:false,
    build({rng}){const s=setup(rng);return {graph:map({sites:s.sites}),params:s.params,stem:s.fixed,parts:[
      P("Find the midpoint's horizontal coordinate.",1,ans.int(s.m),"Average the two horizontal coordinates."),
      P("Find the midpoint's vertical coordinate.",1,ans.int(s.h),"Average the two vertical coordinates.")
    ]};}});
  register({...core,unknown:"find-slope-and-edge-crossing",title:"Exchange street: slope and axis crossing",levels:[2],calculator:false,
    build({rng}){const s=setup(rng),c=s.m*s.m+s.h*s.h;return {graph:map({sites:s.sites}),params:s.params,stem:s.fixed,parts:[
      P("Find the gradient of the line of all fair points.",2,ans.frac(-s.m,s.h),
        "The gradient joining A and B is "+M(fmt.frac(s.h,s.m))+". Take its negative reciprocal."),
      P("Find the vertical intercept of the line of all fair points.",2,ans.frac(c,s.h),
        "The line goes through the midpoint "+XY(s.m,s.h)+". Substitute this point to find its vertical intercept.")
    ]};}});
  register({...core,unknown:"reach-the-fair-point-on-a-street",title:"Exchange street: find a fair stop on a finite street",levels:[3],calculator:false,
    build({rng}){const s=setup(rng),c=s.m*s.m+s.h*s.h;return {
      graph:map({sites:[...s.sites,["S",s.start,s.road]],segments:[[[s.start,s.road],[s.end,s.road]]]}),
      params:s.params,stem:s.fixed+" The walk starts at S, "+XY(s.start,s.road)+". It stays on the straight street ending at "+XY(s.end,s.road)+".",parts:[
        P("Find the horizontal coordinate of the fair point on the street.",3,ans.int(s.cross),
          "Using the midpoint and perpendicular gradient, the fair line satisfies "+M(s.m+"x+"+s.h+"y="+c)+".",
          "Substitute the street height and check that the resulting point lies between the two endpoints."),
        P("Find the distance along the street from S to the fair point.",2,ans.int(s.g),
          "The street is horizontal. Subtract the starting horizontal coordinate from the fair point's coordinate.")
      ]};}});
  register({...core,unknown:"recover-the-single-possible-kiosk",title:"Exchange street: recover the kiosk position",levels:[4],calculator:true,
    syllabus:["3.5","1.8"],skills:[...core.skills,"AI-SL1.8.polynomial-equation","AI-SL1.8.select-roots"],
    build({rng}){const s=setup(rng),rad=s.k*s.k+4*s.m,b=s.k+Math.sqrt(rad);
      return {graph:map({sites:[["A",0,0],["P",s.m+1,s.k]],segments:[[[2*s.m,0],[2*s.m,Math.ceil(b)+1]]]}),
        params:s.params,stem:s.moving+" The kiosk must make checkpoint P at "+XY(s.m+1,s.k)+" fair.",parts:[
          P("Find the vertical coordinate of B to three significant figures.",3,ans.sf(b,3),
            "Set the squared distances from P equal. If B's height is "+M("b")+", cancellation gives "+M("(b-"+s.k+")^{2}="+rad)+".",
            "The minus root is below the horizontal axis. Use the positive root."),
          P("Find the gradient of the line of fair points to three significant figures.",3,ans.sf(-2*s.m/b,3),
            "The line joining A and B has gradient "+M("\\dfrac{b}{"+(2*s.m)+"}")+". The fair line is perpendicular. Use the unrounded value of "+M("b")+".")
        ]};}});
  register({...core,unknown:"compare-two-fair-kiosk-positions",title:"Exchange street: choose between two fair kiosk sites",levels:[5],calculator:true,
    syllabus:["3.5","1.8"],skills:[...core.skills,"AI-SL1.8.polynomial-equation","AI-SL1.8.select-roots"],
    build({rng}){const s=setup(rng),rad=s.y*s.y-4*s.m,r=Math.sqrt(rad),up=s.y+r,down=s.y-r,used=Math.abs(r-2),spare=s.limit-used;
      const explanation="Equality of squared distances gives "+M("(b-"+s.y+")^{2}="+rad)+", where "+M("b")+" is the height of B. Both roots are positive.";
      return {graph:map({sites:[["A",0,0],["P",s.m-1,s.y],["S",2*s.m,s.y+2]],segments:[[[2*s.m,0],[2*s.m,Math.ceil(up)+1]]]}),
        params:s.params,stem:s.moving+" Checkpoint P is at "+XY(s.m-1,s.y)+". The installer starts at S, "+XY(2*s.m,s.y+2)+", and will walk at most "+N(s.limit)+" units along B's street.",parts:[
          P("Ignoring the walking limit, find the lower possible height of B to three significant figures.",3,ans.sf(down,3),explanation,"Take the smaller root."),
          P("Ignoring the walking limit, find the higher possible height of B to three significant figures.",3,ans.sf(up,3),explanation,"Take the larger root."),
          P("For the kiosk location the installer can reach, how much of the walking limit remains? Give the answer to three significant figures.",2,ans.sf(spare,3),
            "Check both distances along the vertical street: the lower candidate is too far, and the higher one is within the limit.",
            "Subtract the actual distance to the higher site from the limit, without rounding first.")
        ]};}});
})(typeof window==="undefined"?globalThis:window);
