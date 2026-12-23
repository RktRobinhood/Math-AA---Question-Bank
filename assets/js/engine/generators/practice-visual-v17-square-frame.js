/* V17: a square frame grows while the square hole changes size. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine;
  const M=x=>"$"+x+"$",N=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t5-v17-changing-square-frame",base={type,home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],syllabus:["5.9"],
    skills:["AI-AHL5.9.related-rates","AI-AHL5.9.chain-rule"],representation:"graph",format:"value",situationKey:"changing-square-frame",calculator:true};
  const line=(from,to,dashed=false)=>({type:"line",from,to,dashed});
  function diagram(s,h){
    const from=(s-h)/2,to=(s+h)/2;
    const square=(a,b,d)=>[line([a,a],[b,a],d),line([b,a],[b,b],d),line([b,b],[a,b],d),line([a,b],[a,a],d)];
    return {shapes:[...square(0,s,false),...square(from,to,true),{type:"text",at:[s/2,-.08*s],text:"outer side s"},{type:"text",at:[s/2,s/2],text:"hole h"}],alt:"A square frame. The solid outer square has side s. The dashed inner square marks the hole of side h."};
  }
  function setup(rng){
    const h=rng.int(3,8),s=h+rng.int(3,7),sn=rng.int(3,11),hn=rng.int(2,7)*(rng.int(0,1)?1:-1);
    return {h,s,sn,hn,d:rng.int(7,15)};
  }
  const glyph={area:M("A"),s:M("s"),h:M("h"),p:M("P")};
  const story=s=>"In a computer game, a board has the shape of a square with a square hole in its centre. The outer square has side length "+M("s")+" cm and the hole has side length "+M("h")+" cm. These lengths may change with time. At the instant shown, "+M("s="+s.s)+" and "+M("h="+s.h)+". The area of the board does not include the hole.";
  const changes=(u,v)=>" At this instant "+M("s")+" is "+(u<0?"decreasing":"increasing")+" at "+N(Math.abs(u))+" cm/s and "+M("h")+" is "+(v<0?"decreasing":"increasing")+" at "+N(Math.abs(v))+" cm/s. A negative rate of change means a decrease.";
  const q=(s,parts,extra="")=>({stem:story(s)+extra,graph:diagram(s.s,s.h),params:s,parts});
  register({...base,unknown:"find-frame-area",title:"Square frame: subtract the hole",levels:[1],build({rng}){
    const s=setup(rng);
    return q(s,[P("Find the area of the board, in "+M("\\mathrm{cm}^{2}")+".",2,ans.int(s.s*s.s-s.h*s.h),"Subtract the area of the hole from the area of the outer square.")]);
  }});
  register({...base,unknown:"rate-with-fixed-hole",title:"Square frame: find an area rate with a fixed hole",levels:[2],build({rng}){
    const s=setup(rng);s.u=s.sn;s.v=0;
    return q(s,[P("Find the rate at which the area of the outer square is increasing, in "+M("\\mathrm{cm}^{2}/\\mathrm{s}")+".",2,ans.int(2*s.s*s.u),"The area of the outer square is "+M("s^2")+". Its rate of change is "+N(2*s.s)+" times the rate of change of its side."),
      P("Find the rate of change of the area of the board, in "+M("\\mathrm{cm}^{2}/\\mathrm{s}")+".",1,ans.int(2*s.s*s.u),"The area of the hole is constant, so its rate of change is zero.")],
      " The value of "+M("h")+" is constant, and "+M("s")+" is increasing at "+N(s.u)+" cm/s.");
  }});
  register({...base,calculator:false,unknown:"combine-signed-area-rates",title:"Square frame: combine two area rates",levels:[3],build({rng}){
    const s=setup(rng);s.u=s.sn;s.v=s.hn;
    return q(s,[P("Find the rate of change of the area of the hole, in "+M("\\mathrm{cm}^{2}/\\mathrm{s}")+".",2,ans.int(2*s.h*s.v),"The area of the hole is "+M("h^2")+". Multiply the rate of change of "+M("h")+" by "+N(2*s.h)+"."+(s.v<0?" The rate is negative because "+M("h")+" is decreasing.":"")),
      P("Find the rate of change of the area of the board, in "+M("\\mathrm{cm}^{2}/\\mathrm{s}")+".",3,ans.int(2*s.s*s.u-2*s.h*s.v),"Subtract the rate of change of the area of the hole from the rate of change of the area of the outer square.")],changes(s.u,s.v));
  }});
  register({...base,unknown:"infer-a-side-rate-from-area",title:"Square frame: find an unknown rate",levels:[4],build({rng}){
    const s=setup(rng);s.u=Number((s.sn/s.d).toFixed(3));s.obs=rng.int(-11,24)+0.137;s.v=(2*s.s*s.u-s.obs)/(2*s.h);
    return q(s,[P("Find the rate of change of the area of the outer square, in "+M("\\mathrm{cm}^{2}/\\mathrm{s}")+". Give your answer to $3$ significant figures.",2,ans.sf(2*s.s*s.u),"Multiply the rate of change of "+M("s")+" by "+N(2*s.s)+". Keep this result unrounded for the next part."),
      P("Find the rate of change of "+M("h")+", in cm/s. Give your answer to $3$ significant figures.",3,ans.sf(s.v),"The rate of change of the area of the hole is the rate for the outer square minus the rate for the board. Divide this by "+N(2*s.h)+".")],
      " At this instant "+M("s")+" is increasing at "+N(s.u)+" cm/s, and the rate of change of the area of the board is "+N(s.obs)+" "+M("\\mathrm{cm}^{2}/\\mathrm{s}")+". A negative rate of change means a decrease.");
  }});
  register({...base,unknown:"separate-two-unknown-side-rates",title:"Square frame: find two unknown rates",levels:[5],build({rng}){
    const s=setup(rng);s.u=s.sn/10;s.v=s.hn/10;
    const round1=x=>Math.round(x*10)/10;
    s.area=round1(2*s.s*s.u-2*s.h*s.v);s.edge=round1(4*(s.u+s.v));
    const rate=(letter,value)=>P("Find the rate of change of "+letter+", in cm/s.",3,ans.sf(value),"Solve the equations for the area and the total length of the edges simultaneously. The exact rates of change of "+M("s")+" and "+M("h")+" are "+N(s.u)+" and "+N(s.v)+" cm/s, respectively.");
    return q(s,[P("Find the sum of the rates of change of "+M("s")+" and "+M("h")+", in cm/s.",2,ans.sf(s.edge/4),"The total length of the edges is "+M("4s+4h")+", so divide its rate of change by $4$."),
      rate(M("s"),s.u),rate(M("h"),s.v)],
      " At this instant the rate of change of the area of the board is "+N(s.area)+" "+M("\\mathrm{cm}^{2}/\\mathrm{s}")+". The rate of change of the total length of all its edges, including the edges of the hole, is "+N(s.edge)+" cm/s. A negative rate of change means a decrease.");
  }});
})(typeof window==="undefined"?globalThis:window);
