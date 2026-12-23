/* Invert an area constraint, then use an oriented vector product to choose a point. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const tuple=v=>"("+v.join(",\\,")+")";
  const col=v=>"\\begin{pmatrix}"+v.join("\\\\")+"\\end{pmatrix}";
  const nz=(rng,limit)=>rng.nonzero(-limit,limit);
  const component=(coefficient,constant)=>fmt.expr([[coefficient,"h"],[constant,""]]);
  const offsets=[];
  for(const [a,b,d] of [[3,4,5],[4,3,5],[5,12,13],[12,5,13]]){
    for(let r=-14;r<=14;r++)for(let s=-14;s<=14;s++){
      if(!r||!s)continue;
      const c=a*s-b*r;
      for(const [k,l,m] of [[3,4,5],[4,3,5],[5,12,13],[12,5,13]]){
        if(Math.abs(c)===d*l)offsets.push({a,b,d,r,s,c,k,m});
      }
    }
  }
  register({
    type:"t3-ahl-vector-product",unknown:"area-to-oriented-coordinate",representation:"equation",format:"value",
    home:"aa-hl",levels:[4],calculator:false,syllabus:["3.16"],
    skills:["AHL3.16.vector-product","AHL3.16.area-triangle-parallelogram"],title:"Use a triangle's area to find an unknown coordinate",
    build({rng}){
      const o=rng.pick(offsets),sg=rng.sign(),a=o.a,b=sg*o.b,r=o.r,s=sg*o.s,c=sg*o.c;
      const {d,k,m}=o, ax=nz(rng,5),ay=nz(rng,5),az=rng.int(-5,5);
      const A=[ax,ay,az],B=[ax+a,ay+b,az],C=[ax+r,ay+s,"h"];
      const bigger=az+k,smaller=az-k,selected=b>0?bigger:smaller,alternate=b>0?smaller:bigger;
      const x=component(b,-b*az),y=component(-a,a*az),diff=component(1,-az);
      return {
        params:{A,B,C,areaNumerator:d*m},
        stem:"The points $\\mathrm A$, $\\mathrm B$ and $\\mathrm C$ have coordinates $"+tuple(A)+"$, $"+tuple(B)+"$ and $"+tuple(C)+"$ respectively. Triangle $\\mathrm{ABC}$ has area $"+fmt.frac(d*m,2)+"$.",
        parts:[
          P("Find the $z$-component of $\\overrightarrow{AB}\\times\\overrightarrow{AC}$.",2,ans.int(c,{misconceptions:[{value:-c,text:"That is the component for the vectors in reverse order."}]}),
            "The side vectors are $"+col([a,b,0])+"$ and $"+col([r,s,diff])+"$.",
            "The $z$-component is $("+a+")("+s+")-("+b+")("+r+")="+c+"$."),
          P("Find the larger of the two possible values of $h$.",3,ans.int(bigger,{misconceptions:[{value:smaller,text:"This is the smaller root. The area equation gives two heights."}]}),
            "The vector product is $"+col([x,y,c])+"$, so its squared magnitude is $"+(d*d)+"("+diff+")^2+"+fmt.num(c*c)+"$.",
            "The vector product has magnitude $"+(d*m)+"$, twice the triangle's area. Hence $("+diff+")^2=\\dfrac{"+fmt.num((d*m)**2)+"-"+fmt.num(c*c)+"}{"+(d*d)+"}="+(k*k)+"$.",
            "The possibilities are $"+smaller+"$ and $"+bigger+"$, so the larger value is $"+bigger+"$."),
          P("Given that the $x$-component of $\\overrightarrow{AB}\\times\\overrightarrow{AC}$ is positive, find the value of $h$.",2,ans.int(selected,{misconceptions:[{value:alternate,text:"This value gives the same area, but makes the x-component negative."}]}),
            "The $x$-component is $("+b+")("+diff+")$. For it to be positive, $h$ must be "+(b>0?"greater":"less")+" than $"+az+"$.",
            "Only $h="+selected+"$ meets that condition.")
        ]};
    }
  });
})(typeof globalThis!=="undefined"?globalThis:this);
