/* V14: mirrored arcade tracks; distinguish a station from its tangents' intersection. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const M=x=>"$"+x+"$", N=x=>M(fmt.num(x)), F=(n,d)=>M(fmt.frac(n,d));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t5-v14-mirrored-tangent-gates",core={type,home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],syllabus:["5.4"],
    skills:["SL5.4.read-from-tangent","SL5.4.tangent-gradient","SL5.4.tangent-equation","SL5.4.parallel-or-perpendicular","SL5.4.tangent-meets-axes-or-curve"],
    representation:"graph",format:"value",situationKey:"mirrored-tangent-gates",calculator:true};
  const poly=(...coeffs)=>({type:"poly",coeffs});
  function setup(rng){
    const h=rng.int(-2,3), c=rng.int(2,7), m=[3,6,7,9][rng.int(0,3)], simple=2*rng.int(1,4), dir=rng.int(0,1)?1:-1, permitted=rng.int(0,1)===1;
    return {h,c,m,simple,dir,permitted,params:{h,c,m,simple,dir,permitted}};
  }
  const sq=h=>h===0?"x^2":"(x"+(h<0?"+":"-")+Math.abs(h)+")^2";
  const coeff=m=>m===2?"":fmt.frac(m,2);
  const formula=(h,c,m)=>"An arcade board has two tracks: "+M("f(x)="+coeff(m)+sq(h)+"+"+c)+" and "+M("g(x)=-"+coeff(m)+sq(h)+"+"+c)+". The upward-opening curve is "+M("f")+"; the downward-opening curve is "+M("g")+". A station sets the same "+M("x")+"-coordinate on both tracks.";
  function plot(h,c,m,variant,dir){
    const a=m/2,k=h+dir, y=c+a, xf=[h-2.25,h+2.25];
    const domain=variant==="pair"?[h-1.6,h+1.6]:[h-1.65,h+1.65];
    const curves=[{fn:poly(c+a*h*h,-m*h,a),domain,label:variant==="pair"?"f":undefined}];
    const points=[];
    let alt="Two quadratic tracks. The solid one opens upward and the dashed one opens downward. Both have vertex at ("+h+", "+c+").";
    if(variant==="read"||variant==="single"){
      if(variant==="read")curves.push({fn:poly(y-m*dir*k,m*dir),domain:[k-.7,k+.7],dashed:true});
      points.push({x:k,y,label:"P"});
      alt="An upward-opening track. P is at ("+k+", "+y+")."+(variant==="read"?" Its dashed tangent "+(dir===1?"rises":"falls")+" from left to right.":"");
    }else curves.push({fn:poly(c-a*h*h,m*h,-a),domain,dashed:true,label:"g"});
    const range=Math.ceil(a*2.8+1);
    return {x:xf,y:[c-range,c+range],xStep:1,yStep:range<=5?1:2,xLabel:"x",yLabel:"y",functions:curves,points,alt};
  }
  const dirAnswer=(rng,d)=>ans.choice(rng,{text:d===1?"Positive":"Negative",value:d},
    [{text:d===1?"Negative":"Positive",value:-d},{text:"Zero",value:0}]);
  register({...core,niceOk:true,unknown:"read-marked-tangent-direction",title:"Tangent gates: read the marked direction",levels:[1],
    build({rng}){const s=setup(rng);return {stem:"The graph shows a track and its dashed tangent at P.",graph:plot(s.h,s.c,s.simple,"read",s.dir),params:s.params,parts:[
      P("Is the gradient at P positive, negative or zero?",1,dirAnswer(rng,s.dir),"Follow the dashed line from left to right and check whether it rises or falls."),
      P("Read the "+M("x")+"-coordinate of P.",1,ans.int(s.h+s.dir),"Project the point onto the horizontal axis.")
    ]};}});
  register({...core,niceOk:true,unknown:"differentiate-two-mirrored-tracks",title:"Tangent gates: find the two gradients at a station",levels:[2],
    build({rng}){const s=setup(rng),k=s.h+s.dir;return {stem:formula(s.h,s.c,s.m)+" Consider the station "+M("x="+k)+".",graph:plot(s.h,s.c,s.m,"pair",s.dir),params:s.params,parts:[
      P("Find the tangent gradient on "+M("f")+" at that station.",2,ans.int(s.dir*s.m),"Differentiate the upward-opening track and substitute the station's coordinate."),
      P("Find the tangent gradient on "+M("g")+" at the same station.",2,ans.int(-s.dir*s.m),"Reflection across the common vertex's horizontal line reverses the gradient.")
    ]};}});
  register({...core,unknown:"follow-a-tangent-to-a-height",title:"Tangent gates: track a tangent to a marked height",levels:[3],calculator:false,
    build({rng}){const s=setup(rng),a=s.simple/2,k=s.h+s.dir,y=s.c+a,gradient=s.simple*s.dir;
      return {stem:"The solid track is "+M("f(x)="+coeff(s.simple)+sq(s.h)+"+"+s.c)+". Point P is at "+M("("+k+","+y+")")+".",
        graph:plot(s.h,s.c,s.simple,"single",s.dir),params:s.params,parts:[
          P("Find the gradient of the tangent at P.",2,ans.int(gradient),"Differentiate the track and substitute P's horizontal coordinate."),
          P("Write the tangent in the form "+M("y=ax+b")+". Find "+M("b")+".",2,ans.int(y-gradient*k),"Use P and the known gradient to find the constant in the tangent equation."),
          P("Find the exact "+M("x")+"-coordinate where this tangent reaches "+M("y="+s.c)+".",2,ans.frac(2*s.h+s.dir,2),"Substitute the stated height into the tangent equation and solve for "+M("x")+".")
        ]};}});
  register({...core,unknown:"find-both-perpendicular-stations",title:"Tangent gates: locate both right-angle stations",levels:[4],
    build({rng}){const s=setup(rng);return {stem:formula(s.h,s.c,s.m)+" At some stations, the tangent to one track is perpendicular to the tangent to the other track.",
      graph:plot(s.h,s.c,s.m,"pair",s.dir),params:s.params,parts:[
        P("Find the smaller station coordinate.",3,ans.sf(s.h-1/s.m),"The gradients are opposite; for a right angle their product is "+N(-1)+". Thus each gradient has magnitude "+N(1)+". Solve for the station to the left of the shared vertex."),
        P("Find the larger station coordinate.",3,ans.sf(s.h+1/s.m),"Use the other sign when solving the tangent-gradient equation. Do not discard the branch on the other side of the vertex.")
      ]};}});
  register({...core,unknown:"test-where-the-tangents-actually-meet",title:"Tangent gates: a right-angle station is not the crossing",levels:[5],
    build({rng}){const s=setup(rng),station=(s.h*s.m+s.dir)/s.m, xCross=s.h+s.dir/(2*s.m), gateD=8*s.m;
      const edges=[s.h*gateD+s.dir*(s.permitted?3:5),s.h*gateD+s.dir*(s.permitted?5:7)].sort((a,b)=>a-b);
      const side=s.dir===1?"right":"left";
      return {stem:formula(s.h,s.c,s.m)+" The pilot chooses a station strictly to the "+side+" of the shared vertex so the tangents are perpendicular. For a bonus, the two tangent lines must also intersect between "+F(edges[0],gateD)+" and "+F(edges[1],gateD)+" in "+M("x")+", inclusive.",
        graph:plot(s.h,s.c,s.m,"pair",s.dir),params:{...s.params,edges,gateD},parts:[
          P("Find the chosen station's "+M("x")+"-coordinate.",3,ans.sf(station),"Set the product of the opposite tangent gradients equal to "+N(-1)+". Choose the root to the "+side+" of the vertex."),
          P("Find the "+M("x")+"-coordinate where the two tangent lines intersect.",3,ans.sf(xCross),"The two tangent lines are reflections of one another in "+M("y="+s.c)+". Find where one tangent reaches this height. The station itself is not the point where they meet."),
          P("Which decision and reason are correct?",2,ans.choice(rng,{text:s.permitted?"Bonus: the tangents meet inside the allowed interval.":"No bonus: the tangents meet outside the allowed interval.",value:s.permitted},[{text:s.permitted?"No bonus: the tangents meet outside the allowed interval.":"Bonus: the tangents meet inside the allowed interval.",value:!s.permitted},{text:"No bonus: the perpendicular tangents never meet.",value:"never"}]),
            "Use the unrounded intersection coordinate, "+F(2*s.h*s.m+s.dir,2*s.m)+", rather than the station coordinate when checking the bonus bounds.")
        ]};}});
})(typeof window==="undefined"?globalThis:window);
