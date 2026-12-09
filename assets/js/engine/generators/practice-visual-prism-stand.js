/* AI SL 3.1: original composite stand, with unequal shared and exposed faces. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
function figure({a,h,l,g,H,L}){
  const W=2*(a+g), sketchHeight=H+h, rise=sketchHeight, ext=Math.min(11,Math.max(7,L/2));
  const sh=[], line=(from,to,extra={})=>sh.push({type:'line',from,to,...extra});
  const label=(at,text)=>sh.push({type:'text',at,text});
  const outline=(vs,fill=false)=>sh.push({type:'polygon',points:vs,fill});
  const v=(x,z,d=0)=>[x+ext*d,z+ext*.55*d];
  const front=[v(0,0),v(W,0),v(W,H),v(0,H)], roof=[v(g,H),v(W-g,H),v(W/2,rise)];
  const side=[v(W,0),v(W,0,1),v(W,H,1),v(W,H)];
  const topRight=[v(W-g,H),v(W,H),v(W,H,1),v(W-g,H,1)];
  const roofSide=[v(W-g,H),v(W-g,H,1),v(W/2,rise,1),v(W/2,rise)];
  outline(side); outline(topRight); outline(roofSide); outline(front); outline(roof);
  line(v(W,0),v(W,0,1),{ label:L+' cm',side:-1 });
  label(v(W/2+ext*.5,rise+ext*.55+3),'Oblique view');
  const O=W+ext+15, e=(x,z)=>[x+O,z];
  outline([e(0,0),e(W,0),e(W,H),e(0,H)]);
  outline([e(g,H),e(W-g,H),e(W/2,rise)]);
  line(e(g,H),e(W/2,rise),{label:l+' cm',side:1});
  line(e(0,0),e(0,H),{label:H+' cm',side:1});
  line(e(g,-3),e(W-g,-3),{label:2*a+' cm',side:-1});
  line(e(0,-13),e(W,-13),{label:W+' cm',side:-1});
  for(const x of [0,W])line(e(x,-11.8),e(x,-14.2));
  for(const x of [g,W-g])line(e(x,-1.8),e(x,-4.2));
  label(e(W/2,rise+ext*.55+3),'End view');
  return {shapes:sh,compact:true,alt:'Oblique and end views of a centered triangular prism on a rectangular plinth. The common depth is '+L+' cm. The plinth is '+W+' cm wide and '+H+' cm high. The triangular end is '+(2*a)+' cm wide, with equal sloping sides of '+l+' cm. The underside is not coated.'};
}
  register({type:"t3-ai-prism-display-stand",home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],syllabus:["3.1"],
    skills:["SL3.1.volume-solids","SL3.1.surface-area"],unknown:"coat-exposed-composite-faces",representation:"diagram",
    format:"value",title:"Display stand: work out what gets coated",levels:[4],calculator:true,niceOk:true,
    situationKey:"two-view-display-stand",
    build({rng:r}){
      const [a,h,l]=r.pick([[3,4,5],[5,12,13],[6,8,10],[8,15,17],[9,12,15],[12,16,20]]);
      const g=r.int(1,4),H=r.int(3,8),L=r.int(12,24),W=2*(a+g),z={a,h,l,g,H,L};
      const volume=L*(W*H+a*h), fronts=2*(W*H+a*h), leftRight=2*H*L, sloping=2*l*L, ledges=(W-2*a)*L;
      return {graph:figure(z),params:z,
        stem:"A display stand consists of a triangular prism fixed to the middle of a rectangular block. Both solids have the same depth. The two sloping sides of the triangular end are equal in length. The diagram shows two views of the same stand. Only the outside faces are coated; the underside of the block is not coated.",
        parts:[
          P("Find the vertical height of the triangular end, in cm.",2,ans.int(h),
            "The vertical line from the highest corner of the triangle to its base divides the base into two equal lengths of "+F(a)+" cm.",
            M("h=\\sqrt{"+l+"^2-"+a+"^2}="+h)+" cm."),
          P("Find the volume of the whole stand, in cubic centimetres.",2,ans.int(volume),
            "The cross-section is a rectangle plus a triangle. Their areas are "+F(W*H)+" and "+F(a*h)+" square centimetres.",
            "Multiply their combined area by the depth "+F(L)+": "+F(volume)+" cubic centimetres."),
          P("Find the area to be coated, in square centimetres.",3,ans.int(fronts+leftRight+sloping+ledges),
            "The front and back ends contribute "+F(fronts)+" square centimetres in total.",
            "The vertical sides of the block contribute "+F(leftRight)+", and the two sloped rectangles contribute "+F(sloping)+".",
            "The exposed strips on top of the block have combined width "+F(W-2*a)+" cm. They contribute "+F(ledges)+" square centimetres.",
            "Add these four areas. Do not count the underside or the face between the two solids.") ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
