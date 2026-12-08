/* V05: one Argand-space dial, from reading a radius to inverse turn constraints. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const M=x=>"$"+x+"$", N=x=>M(fmt.num(x)), pi=(n,d=1)=>fmt.piFrac(n,d);
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t1-v05-argand-dial", core={type,home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],syllabus:["1.13"],
    skills:["AHL1.13.cartesian-to-polar","AHL1.13.geometric-interpretation"],representation:"graph",format:"value",situationKey:"argand-dial"};
  const TAU=2*Math.PI, norm=x=>(x+TAU)%TAU;
  const ztex=(x,y)=>fmt.num(x)+(y<0?"-":"+")+fmt.num(Math.abs(y))+"\\mathrm{i}";
  const rot=(x,y,q)=>[[x,y],[-y,x],[-x,-y],[y,-x]][(q+4)%4];
  const line=(x,y,a,b)=>({type:"line",from:[x,y],to:[a,b]});
  const txt=(x,y,text)=>({type:"text",at:[x,y],text});
  function dial({x,y,R},mark=null){
    const L=R*1.25, shapes=[line(-L,0,L,0),line(0,-L,0,L),
      {type:"circle",centre:[0,0],radius:R},line(0,0,x,y),
      {type:"circle",centre:[x,y],radius:R*.025,fill:true},
      txt(x+R*.12,y+R*.1,"Start"),txt(L,0-R*.12,"Re"),txt(R*.12,L,"Im")];
    if(mark!==null){shapes.push(line(mark,-L*.9,mark,L*.9));shapes.push(txt(mark,-L,"Gate"));}
    return {shapes,alt:"Argand diagram centred at zero. Start is at real "+x+", imaginary "+y+". "+(mark===null?"":"The gate has real coordinate "+mark+".")};
  }
  function setup(rng){
    const triples=[[3,4,5],[4,3,5],[5,12,13],[12,5,13],[8,15,17],[15,8,17]];
    const [a,b,r]=rng.pick(triples),s=rng.int(1,4),[c,d,v]=rng.pick(triples.filter(t=>t[2]!==r));
    const x=a*s,y=b*s,R=r*s, q=rng.pick([1,2]),u=rng.pick([1,2]),g=rng.int(2,4),f=rng.int(2,3);
    const tx=c*s,ty=-d*s,S=v*s;
    const k=x+s/2;
    const intro="A game dial marks points on an Argand diagram. Its pointer starts at "+M(ztex(x,y))+". Positive turns are anticlockwise and all angles are measured in radians.";
    return {x,y,R,q,u,g,f,tx,ty,S,k,intro,params:{x,y,R,q,u,g,f,tx,ty,S,k}};
  }
  register({...core,unknown:"read-the-radius",title:"Complex-number dial: read its radius",levels:[1],calculator:false,
    build({rng}){const s=setup(rng);return {graph:dial(s),params:s.params,stem:s.intro,parts:[
      P("Find the modulus of the starting point.",2,ans.int(s.R),"Use the distance from the origin to the starting point: "+M("\\sqrt{"+s.x+"^{2}+"+s.y+"^{2}}="+s.R)+".")
    ]};}});
  register({...core,unknown:"make-a-clockwise-quarter-turn",title:"Complex-number dial: make a clockwise quarter-turn",levels:[2],calculator:false,
    skills:[...core.skills,"AHL1.13.polar-to-cartesian"],
    build({rng}){const s=setup(rng),[x,y]=rot(s.x,s.y,-1);
      return {graph:dial(s),params:s.params,stem:s.intro+" Turn the pointer clockwise through "+M(pi(1,2))+" without changing its modulus.",parts:[
        P("Find the real part of the new point.",2,ans.int(x),"A clockwise quarter-turn maps "+M("(x,y)")+" to "+M("(y,-x)")+"."),
        P("Find the imaginary part of the new point.",2,ans.int(y),"The new imaginary part is the negative of the old real part.")
      ]};}});
  register({...core,unknown:"compose-two-scaling-turns",title:"Complex-number dial: compose two scaling turns",levels:[3],calculator:false,
    skills:[...core.skills,"AHL1.13.multiply-divide-polar"],
    build({rng}){const s=setup(rng),[x,y]=rot(s.x*s.g*s.f,s.y*s.g*s.f,s.q+s.u);
      const turn=(m,v)=>M(m+"\\mathrm{e}^{\\mathrm{i}"+(v===1?"\\left("+pi(1,2)+"\\right)":"\\pi")+"}");
      return {graph:dial(s),params:s.params,stem:s.intro+" First multiply the point by "+turn(s.g,s.q)+", then by "+turn(s.f,s.u)+".",parts:[
        P("Find the modulus after both moves.",2,ans.int(s.R*s.g*s.f),"Each multiplication scales the modulus by its own factor."),
        P("Find the final real part.",2,ans.int(x),"The two rotations add to "+M(pi(s.q+s.u,2))+". Rotate first, then scale both coordinates."),
        P("Find the final imaginary part.",2,ans.int(y),"Apply the same net turn and scaling to the imaginary coordinate.")
      ]};}});
  register({...core,unknown:"recover-the-control-move",title:"Complex-number dial: recover a turn and scale",levels:[4],calculator:true,
    skills:[...core.skills,"AHL1.13.multiply-divide-polar"],
    build({rng}){const s=setup(rng),a=Math.atan2(s.y,s.x),b=Math.atan2(s.ty,s.tx),delta=norm(b-a);
      return {graph:dial(s),params:s.params,stem:s.intro+" One move turns and scales the pointer to "+M(ztex(s.tx,s.ty))+". The turn is at least zero but less than one full revolution.",parts:[
        P("Find the scale factor. Give an exact fraction or integer.",2,ans.frac(s.S,s.R),"Divide the final modulus by the original modulus."),
        P("Find the anticlockwise turn to three significant figures.",4,ans.sf(delta,3),
          "Find the arguments of the two points in their correct quadrants.",
          "Subtract the original argument from the final argument. Add "+M("2\\pi")+" if the difference is negative.")
      ]};}});
  register({...core,unknown:"filter-the-two-gate-angles",title:"Complex-number dial: compare both ways to meet a gate",levels:[5],calculator:true,
    syllabus:["1.13","3.8"],skills:[...core.skills,"SL3.8.solve-basic"],
    build({rng}){const s=setup(rng),a=Math.atan2(s.y,s.x),t=Math.acos(s.k/s.R),turns=[norm(t-a),norm(-t-a)].sort((x,y)=>x-y),imag=-Math.sqrt(s.R*s.R-s.k*s.k);
      const reasoning=[
        "If the final argument is "+M("\\theta")+", the real part is "+M(s.R+"\\cos\\theta")+". Set this equal to the gate coordinate.",
        "The two arguments have opposite signs: "+M("\\pm\\arccos\\left("+fmt.frac(2*s.k,2*s.R)+"\\right)")+".",
        "Subtract the starting argument from each, then put each turn in the interval from zero up to but not including "+M("2\\pi")+"."
      ];
      return {graph:dial(s,s.k),params:s.params,stem:s.intro+" Keep the modulus unchanged. A gate accepts any endpoint with real part "+N(s.k)+". Consider turns from zero up to but not including one full revolution.",parts:[
        P("Find the smaller allowed turn, to three significant figures.",3,ans.sf(turns[0],3),...reasoning),
        P("Find the larger allowed turn, to three significant figures.",3,ans.sf(turns[1],3),...reasoning),
        P("A second rule requires the endpoint below the real axis. Find its imaginary part to three significant figures.",2,ans.sf(imag,3),
          "The endpoint is on the lower half of the same circle. Use its known real part and the original modulus to find the magnitude of the imaginary coordinate, then choose the negative sign.")
      ]};}});
})(typeof window==="undefined"?globalThis:window);
