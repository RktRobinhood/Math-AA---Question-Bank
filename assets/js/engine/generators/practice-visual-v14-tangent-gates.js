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
  const formula=(h,c,m)=>"The diagram shows the graphs of "+M("f(x)="+coeff(m)+sq(h)+"+"+c)+" and "+M("g(x)=-"+coeff(m)+sq(h)+"+"+c)+".";
  function plot(h,c,m,variant,dir){
    const a=m/2,k=h+dir, y=c+a, xf=[h-2.25,h+2.25];
    const domain=variant==="pair"?[h-1.6,h+1.6]:[h-1.65,h+1.65];
    const curves=[{fn:poly(c+a*h*h,-m*h,a),domain,label:variant==="pair"?"f":undefined}];
    const points=[];
    let alt="Two quadratic curves. The solid curve f opens upward and the dashed curve g opens downward. Both have their vertex at ("+h+", "+c+").";
    if(variant==="read"||variant==="single"){
      if(variant==="read")curves.push({fn:poly(y-m*dir*k,m*dir),domain:[k-.7,k+.7],dashed:true});
      points.push({x:k,y,label:"P"});
      alt="A curve that opens upward. P is at ("+k+", "+y+")."+(variant==="read"?" Its dashed tangent "+(dir===1?"rises":"falls")+" from left to right.":"");
    }else curves.push({fn:poly(c-a*h*h,m*h,-a),domain,dashed:true,label:"g"});
    const range=Math.ceil(a*2.8+1);
    return {x:xf,y:[c-range,c+range],xStep:1,yStep:range<=5?1:2,xLabel:"x",yLabel:"y",functions:curves,points,alt};
  }
  const dirAnswer=(rng,d)=>ans.choice(rng,{text:d===1?"Positive":"Negative",value:d},
    [{text:d===1?"Negative":"Positive",value:-d},{text:"Zero",value:0}]);
  register({...core,niceOk:true,unknown:"read-marked-tangent-direction",title:"Tangent gates: read the marked direction",levels:[1],
    build({rng}){const s=setup(rng);return {stem:"The diagram shows a curve and its tangent at the point P. The tangent is the dashed line.",graph:plot(s.h,s.c,s.simple,"read",s.dir),params:s.params,parts:[
      P("Is the gradient of the curve at P positive, negative or zero?",1,dirAnswer(rng,s.dir),"Follow the dashed line from left to right and check whether it rises or falls."),
      P("Write down the "+M("x")+"-coordinate of P.",1,ans.int(s.h+s.dir),"Go vertically from P to the horizontal axis and read the value.")
    ]};}});
  register({...core,niceOk:true,unknown:"differentiate-two-mirrored-tracks",title:"Tangent gates: find the two gradients at a station",levels:[2],
    build({rng}){const s=setup(rng),k=s.h+s.dir;return {stem:formula(s.h,s.c,s.m),graph:plot(s.h,s.c,s.m,"pair",s.dir),params:s.params,parts:[
      P("Find the gradient of the tangent to the graph of "+M("f")+" at "+M("x="+k)+".",2,ans.int(s.dir*s.m),"Differentiate "+M("f(x)")+" and substitute the value of "+M("x")+"."),
      P("Find the gradient of the tangent to the graph of "+M("g")+" at "+M("x="+k)+".",2,ans.int(-s.dir*s.m),"Differentiate "+M("g(x)")+" and substitute the value of "+M("x")+". The graph of "+M("g")+" is a reflection of the graph of "+M("f")+" in a horizontal line, so the gradient has the opposite sign.")
    ]};}});
  register({...core,unknown:"follow-a-tangent-to-a-height",title:"Tangent gates: track a tangent to a marked height",levels:[3],calculator:false,
    build({rng}){const s=setup(rng),a=s.simple/2,k=s.h+s.dir,y=s.c+a,gradient=s.simple*s.dir;
      return {stem:"The diagram shows the graph of "+M("f(x)="+coeff(s.simple)+sq(s.h)+"+"+s.c)+". The point P"+M("("+k+","+y+")")+" is on the graph.",
        graph:plot(s.h,s.c,s.simple,"single",s.dir),params:s.params,parts:[
          P("Find the gradient of the tangent at P.",2,ans.int(gradient),"Differentiate "+M("f(x)")+" and substitute the "+M("x")+"-coordinate of P."),
          P("The equation of the tangent at P is "+M("y=ax+b")+". Find the value of "+M("b")+".",2,ans.int(y-gradient*k),"Use P and the known gradient to find the constant in the tangent equation."),
          P("Find the exact "+M("x")+"-coordinate of the point where this tangent meets the line "+M("y="+s.c)+".",2,ans.frac(2*s.h+s.dir,2),"Substitute "+M("y="+s.c)+" into the equation of the tangent and solve for "+M("x")+".")
        ]};}});
  register({...core,unknown:"find-both-perpendicular-stations",title:"Tangent gates: locate both right-angle stations",levels:[4],
    build({rng}){const s=setup(rng);return {stem:formula(s.h,s.c,s.m)+" There are two values of "+M("x")+" at which the tangent to the graph of "+M("f")+" is perpendicular to the tangent to the graph of "+M("g")+".",
      graph:plot(s.h,s.c,s.m,"pair",s.dir),params:s.params,parts:[
        P("Find the smaller of these two values of "+M("x")+".",3,ans.sf(s.h-1/s.m),"The gradients are opposite; for a right angle their product is "+N(-1)+". Thus each gradient has magnitude "+N(1)+". Solve for the value of "+M("x")+" to the left of the vertex."),
        P("Find the larger of these two values of "+M("x")+".",3,ans.sf(s.h+1/s.m),"Use the other sign when solving the equation for the gradient. This gives the value of "+M("x")+" to the right of the vertex.")
      ]};}});
  register({...core,unknown:"test-where-the-tangents-actually-meet",title:"Tangent gates: a right-angle station is not the crossing",levels:[5],
    build({rng}){const s=setup(rng),station=(s.h*s.m+s.dir)/s.m, xCross=s.h+s.dir/(2*s.m), gateD=8*s.m;
      const edges=[s.h*gateD+s.dir*(s.permitted?3:5),s.h*gateD+s.dir*(s.permitted?5:7)].sort((a,b)=>a-b);
      const side=s.dir===1?"right":"left";
      return {stem:formula(s.h,s.c,s.m)+" At "+M("x=p")+", where "+M("p"+(s.dir===1?">":"<")+s.h)+", the tangent to the graph of "+M("f")+" is perpendicular to the tangent to the graph of "+M("g")+".",
        graph:plot(s.h,s.c,s.m,"pair",s.dir),params:{...s.params,edges,gateD},parts:[
          P("Find the value of "+M("p")+".",3,ans.sf(station),"Set the product of the opposite tangent gradients equal to "+N(-1)+". Choose the root to the "+side+" of the vertex."),
          P("Find the "+M("x")+"-coordinate of the point where these two tangents intersect.",3,ans.sf(xCross),"The two tangent lines are reflections of one another in "+M("y="+s.c)+". Find where one tangent meets this line. The tangents do not meet at "+M("x=p")+"."),
          P("Is the "+M("x")+"-coordinate of this point of intersection between "+F(edges[0],gateD)+" and "+F(edges[1],gateD)+", inclusive?",2,ans.choice(rng,{text:s.permitted?"Yes: the tangents meet inside this interval.":"No: the tangents meet outside this interval.",value:s.permitted},[{text:s.permitted?"No: the tangents meet outside this interval.":"Yes: the tangents meet inside this interval.",value:!s.permitted},{text:"No: the two tangents never meet.",value:"never"}]),
            "Compare the exact "+M("x")+"-coordinate of the point of intersection, "+F(2*s.h*s.m+s.dir,2*s.m)+", with the ends of the interval. Do not use the value of "+M("p")+".")
        ]};}});
})(typeof window==="undefined"?globalThis:window);
