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
    const moving="Kiosk A is at "+XY(0,0)+". Kiosk B must be on the street "+M("x="+(2*m))+", above the "+M("x")+"-axis. A point is fair if its straight-line distances to the two kiosks are equal.";
    return {m,h,d,g,k,y,limit,road,cross,start,end,sites,fixed,moving,params:{m,h,d,g,k,y,limit,road,cross,start,end}};
  }
  register({...core,unknown:"read-midpoint-of-fixed-kiosks",title:"Exchange street: locate the midpoint",levels:[1],calculator:false,
    build({rng}){const s=setup(rng);return {graph:map({sites:s.sites}),params:s.params,stem:s.fixed,parts:[
      P("Find the "+M("x")+"-coordinate of the midpoint of AB.",1,ans.int(s.m),"Find the mean of the two "+M("x")+"-coordinates."),
      P("Find the "+M("y")+"-coordinate of the midpoint of AB.",1,ans.int(s.h),"Find the mean of the two "+M("y")+"-coordinates.")
    ]};}});
  register({...core,unknown:"find-slope-and-edge-crossing",title:"Exchange street: gradient and intercept",levels:[2],calculator:false,
    build({rng}){const s=setup(rng),c=s.m*s.m+s.h*s.h;return {graph:map({sites:s.sites}),params:s.params,stem:s.fixed,parts:[
      P("The fair points form a straight line. Find the gradient of this line.",2,ans.frac(-s.m,s.h),
        "The gradient joining A and B is "+M(fmt.frac(s.h,s.m))+". Take its negative reciprocal."),
      P("Find the "+M("y")+"-intercept of this line.",2,ans.frac(c,s.h),
        "The line goes through the midpoint "+XY(s.m,s.h)+". Substitute this point to find the "+M("y")+"-intercept.")
    ]};}});
  register({...core,unknown:"reach-the-fair-point-on-a-street",title:"Exchange street: find a fair point on a street",levels:[3],calculator:false,
    build({rng}){const s=setup(rng),c=s.m*s.m+s.h*s.h;return {
      graph:map({sites:[...s.sites,["S",s.start,s.road]],segments:[[[s.start,s.road],[s.end,s.road]]]}),
      params:s.params,stem:s.fixed+" A straight street runs from S, "+XY(s.start,s.road)+", to "+XY(s.end,s.road)+".",parts:[
        P("Find the "+M("x")+"-coordinate of the fair point on the street.",3,ans.int(s.cross),
          "Using the midpoint and perpendicular gradient, the equation of the line of fair points is "+M(s.m+"x+"+s.h+"y="+c)+".",
          "Substitute "+M("y="+s.road)+" and check that the point is on the street."),
        P("Find the distance along the street from S to the fair point.",2,ans.int(s.g),
          "The street is horizontal. Subtract the "+M("x")+"-coordinate of S from the "+M("x")+"-coordinate of the fair point.")
      ]};}});
  register({...core,unknown:"recover-the-single-possible-kiosk",title:"Exchange street: find the kiosk position",levels:[4],calculator:true,
    syllabus:["3.5","1.8"],skills:[...core.skills,"AI-SL1.8.polynomial-equation","AI-SL1.8.select-roots"],
    build({rng}){const s=setup(rng),rad=s.k*s.k+4*s.m,b=s.k+Math.sqrt(rad);
      return {graph:map({sites:[["A",0,0],["P",s.m+1,s.k]],segments:[[[2*s.m,0],[2*s.m,Math.ceil(b)+1]]]}),
        params:s.params,stem:s.moving+" The point P at "+XY(s.m+1,s.k)+" must be fair.",parts:[
          P("Find the "+M("y")+"-coordinate of B, to three significant figures.",3,ans.sf(b,3),
            "Set the squared distances from P equal. If the "+M("y")+"-coordinate of B is "+M("b")+", this simplifies to "+M("(b-"+s.k+")^{2}="+rad)+".",
            "The negative root is below the "+M("x")+"-axis. Use the positive root."),
          P("The fair points form a straight line. Find the gradient of this line, to three significant figures.",3,ans.sf(-2*s.m/b,3),
            "The line joining A and B has gradient "+M("\\dfrac{b}{"+(2*s.m)+"}")+". The line of fair points is perpendicular to AB. Use the unrounded value of "+M("b")+".")
        ]};}});
  register({...core,unknown:"compare-two-fair-kiosk-positions",title:"Exchange street: choose between two fair kiosk sites",levels:[5],calculator:true,
    syllabus:["3.5","1.8"],skills:[...core.skills,"AI-SL1.8.polynomial-equation","AI-SL1.8.select-roots"],
    build({rng}){const s=setup(rng),rad=s.y*s.y-4*s.m,r=Math.sqrt(rad),up=s.y+r,down=s.y-r,used=Math.abs(r-2),spare=s.limit-used;
      const explanation="Setting the squared distances from P equal gives "+M("(b-"+s.y+")^{2}="+rad)+", where "+M("b")+" is the "+M("y")+"-coordinate of B. Both roots are positive.";
      return {graph:map({sites:[["A",0,0],["P",s.m-1,s.y],["S",2*s.m,s.y+2]],segments:[[[2*s.m,0],[2*s.m,Math.ceil(up)+1]]]}),
        params:s.params,stem:s.moving+" The point P at "+XY(s.m-1,s.y)+" must be fair. The person who places kiosk B starts at S, "+XY(2*s.m,s.y+2)+", and can walk at most "+N(s.limit)+" units along the street.",parts:[
          P("There are two possible positions of B for which P is fair. Ignoring the walking limit, find the smaller "+M("y")+"-coordinate, to three significant figures.",3,ans.sf(down,3),explanation,"Take the smaller root."),
          P("Ignoring the walking limit, find the larger "+M("y")+"-coordinate, to three significant figures.",3,ans.sf(up,3),explanation,"Take the larger root."),
          P("Only one of these positions can be reached. Find how many more units the person could walk after reaching it, to three significant figures.",2,ans.sf(spare,3),
            "Find the distance from S to each position. The lower position is too far, and the higher one is within the limit.",
            "Subtract the distance to the higher position from the limit, without rounding first.")
        ]};}});
})(typeof window==="undefined"?globalThis:window);
