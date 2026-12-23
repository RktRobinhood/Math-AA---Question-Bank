/* V08: a game-board overlay distinguishes the curved edge, all edges, and painted area. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const M=x=>"$"+x+"$", N=x=>M(fmt.num(x)), pi=(n,d=1)=>fmt.piFrac(n,d);
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t3-v08-spinner-repair",core={type,home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus:["3.4"],
    skills:["SL3.4.convert","SL3.4.arc-length","SL3.4.sector-area","SL3.4.sector-two-conditions"],representation:"graph",format:"value",situationKey:"spinner-overlay"};
  const ln=(a,b)=>({type:"line",from:a,to:b}),txt=(x,y,text)=>({type:"text",at:[x,y],text});
  function figure(angles=[1.15]){
    const radius=4,shapes=[];
    angles.forEach((v,i)=>{
      const x=12*i, angle=Math.min(2*Math.PI-.06,v), a=Math.cos(angle)*radius,b=Math.sin(angle)*radius;
      shapes.push(ln([x,0],[x+radius,0]),ln([x,0],[x+a,b]),{type:"arc",centre:[x,0],radius,from:0,to:angle*180/Math.PI});
      shapes.push(txt(x+(angle>1.5*Math.PI?-1:.7),angle>1.5*Math.PI?.55:-.6,"Centre"),txt(x+4.5,-.4,"Radius"),txt(x+5.25*Math.cos(angle/2),5.25*Math.sin(angle/2)+.45,"Arc"));
      if(angles.length>1)shapes.push(txt(x+2,-1.55,i===0?"Overlay A":"Overlay B"));
    });
    return {shapes,alt:angles.length===1?"One sector overlay. Its curved edge connects the ends of two radii.":"Two overlays, each a sector with one curved edge and two straight radii."};
  }
  function setup(rng){
    const [p,q]=rng.pick([[1,3],[1,2],[2,3],[3,4],[5,6]]),u=rng.int(2,7),r=rng.int(4,13),angle=p*Math.PI/q;
    const L=rng.pick([12.7,14.3,15.8,16.9,18.3]),A=rng.int(315,609)/10;
    const lo=rng.int(5,11),hi=lo+rng.int(1,4),area=Number((((lo-.4)**2)*angle/2).toFixed(1)),tape=Number(((hi+.3)*(angle+2)).toFixed(1));
    const stem="A circular spinner on a game board is covered by overlays. Each overlay is a sector of a circle, bounded by two straight radii and one curved edge. The whole sector is painted.";
    return {p,q,u,r,angle,L,A,lo,hi,area,tape,stem,params:{p,q,u,r,L,A,lo,hi,area,tape}};
  }
  const exactPi=(n,d=1)=>ans.exact(Math.PI*n/d,pi(n,d));
  register({...core,unknown:"read-a-fraction-of-one-turn",title:"Spinner overlay: connect angle and fraction of a turn",levels:[1],calculator:false,
    build({rng}){const s=setup(rng);[s.p,s.q]=rng.pick([[1,3],[1,2],[2,3],[3,4],[5,6],[1,4],[1,5],[1,6],[2,5],[3,5],[4,5],[5,9],[7,9],[5,12],[7,12],[3,10],[7,10],[5,4],[4,3],[3,2],[5,3],[7,4]]);s.angle=s.p*Math.PI/s.q;Object.assign(s.params,{p:s.p,q:s.q});
      return {graph:figure([s.angle]),params:s.params,stem:s.stem+" The central angle of one overlay is "+M(pi(s.p,s.q))+" radians.",parts:[
      P("Convert the angle to degrees.",1,ans.frac(180*s.p,s.q),"A full revolution is "+M("2\\pi")+" radians or "+M("360^{\\circ}")+"."),
      P("Write this angle as a fraction of one full revolution.",1,ans.frac(s.p,2*s.q),
        "Divide the angle by one full revolution, "+M("2\\pi")+".")
    ]};}});
  register({...core,unknown:"curved-edge-and-painted-area",title:"Spinner overlay: curved-edge length and area",levels:[2],calculator:false,
    build({rng}){const s=setup(rng);return {graph:figure([s.angle]),params:s.params,stem:s.stem+" One overlay has radius "+N(s.r)+" units and central angle "+M(pi(s.p,s.q))+" radians.",parts:[
      P("Find the length of the curved edge in terms of "+M("\\pi")+".",2,exactPi(s.r*s.p,s.q),"Multiply the radius by the angle in radians."),
      P("Find the painted area in terms of "+M("\\pi")+".",2,exactPi(s.r*s.r*s.p,2*s.q),"The area is half the square of the radius times the angle in radians.")
    ]};}});
  register({...core,unknown:"compare-overlays-with-the-same-arc",title:"Spinner overlay: the same curved edge can cover different areas",levels:[3],calculator:false,
    build({rng}){const s=setup(rng),a=2*s.u,b=3*s.u;return {graph:figure([s.angle,2*s.angle/3]),params:s.params,stem:s.stem+" Overlay A has radius "+N(a)+" units and central angle "+M(pi(s.p,s.q))+" radians. Overlay B has radius "+N(b)+" units. Their curved edges have the same length.",parts:[
      P("Find the central angle of overlay B, in radians, in terms of "+M("\\pi")+".",3,exactPi(2*s.p,3*s.q),"Find A's curved-edge length, then divide that same length by B's radius."),
      P("Find the painted area of overlay B minus the painted area of overlay A. Give an exact answer in terms of "+M("\\pi")+".",3,exactPi(s.u*s.u*s.p,s.q),
        "At a fixed arc length "+M("L")+", the area is "+M("\\dfrac{rL}{2}")+". Multiply the radius difference by half the common curved-edge length.")
    ]};}});
  register({...core,unknown:"recover-the-overlay-from-two-measurements",title:"Spinner overlay: find the radius and angle",levels:[4],calculator:true,
    build({rng}){const s=setup(rng),r=2*s.A/s.L,t=s.L/r;return {graph:figure([t]),params:s.params,
      stem:s.stem+" One overlay has curved-edge length "+N(s.L)+" units and painted area "+N(s.A)+" square units.",parts:[
        P("Find the radius of the overlay. Give your answer to three significant figures.",3,ans.sf(r,3),
          "Divide twice the known sector area by the known curved-edge length. This eliminates the central angle."),
        P("Find the central angle in radians. Give your answer to three significant figures.",3,ans.sf(t,3),"Divide the curved-edge length by the unrounded radius.")
      ]};}});
  register({...core,unknown:"make-an-overlay-with-paint-and-tape-limits",title:"Spinner overlay: meet paint and tape limits at once",levels:[5],calculator:true,
    build({rng}){const s=setup(rng);
      return {graph:figure([s.angle]),params:s.params,stem:s.stem+" One overlay has central angle "+M(pi(s.p,s.q))+" radians. Its radius, in units, must be a positive whole number. The painted area must be at least "+N(s.area)+" square units. Tape covers both radii and the curved edge, and at most "+N(s.tape)+" units of tape can be used.",parts:[
        P("Find the smallest possible radius.",3,ans.int(s.lo),
          "Solve the painted-area inequality using "+M("A=\\dfrac{r^{2}\\theta}{2}")+". Round the lower bound up to the next whole number when necessary, then check the tape."),
        P("Find the largest possible radius.",3,ans.int(s.hi),
          "The total tape length is the curved length plus two radii, giving "+M("r(\\theta+2)")+". Divide the greatest length of tape by the factor in brackets and take the largest allowed whole number."),
        P("For the largest possible radius, find the length of tape that is not used. Give your answer to three significant figures.",2,ans.sf(s.tape-s.hi*(s.angle+2),3),
          "Subtract the total length of the edges from the greatest length of tape. Do not subtract only the curved edge.")
      ]};}});
})(typeof window==="undefined"?globalThis:window);
