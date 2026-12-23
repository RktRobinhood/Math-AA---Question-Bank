/* Original Practice Challenge W2-17 from the reviewed ledger #319. */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans}=E;
  const M=x=>"$"+x+"$", F=(a,b)=>"\\dfrac{"+a+"}{"+b+"}";
  const P=(prompt,marks,answer,working)=>({prompt,marks,answer,working});
  const O=(v,text,why)=>({value:v,text,why});
  const diff=(v,n)=>n<0?v+"+"+(-n):n===0?v:v+"-"+n;
  const translated=(c,x)=>c===0?x:c+"+"+x;
  E.register({
    home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],calculator:true,
    type:"fn-ahl-rational-quadratic",unknown:"classify-range-through-a-reciprocal-coefficient",
    representation:"equation",format:"mcq",levels:[5],syllabus:["2.13"],
    skills:["AHL2.13.range-rational"],
    title:"Find how the range of a rational function depends on a coefficient",
    build({rng}){
      const h=rng.pick([-5,-4,-3,-2,-1,1,2,3,4,5]),c=rng.int(-8,8),r=rng.int(1,5),k=r*r;
      const lo=c-2*r,hi=c+2*r;
      const x=diff("x",h),y=diff("y",c);
      const outers=M("y\\le "+lo+"\\quad\\text{or}\\quad y\\ge "+hi);
      return {
        params:{h,c,r,k,lo,hi},
        stem:"For each real value of "+M("k")+", define "+M("f_k(x)="+translated(c,x)+"+"+F("k",x))+" with the same domain "+M("x\\in\\mathbb R,\\ x\\ne "+h)+". For one positive value of "+M("k")+", the real numbers that are not in the range of "+M("f_k")+" are exactly those in the interval "+M("("+lo+","+hi+")")+".",
        parts:[
          P("Find this positive value of "+M("k")+".",3,ans.int(k),[
            "Put "+M("t="+x)+" so "+M("t\\ne 0")+" and "+M(y+"=t+"+F("k","t"))+".",
            "This gives the quadratic "+M("t^2-("+y+")t+k=0")+", which has a real root if "+M("("+y+")^2-4k\\ge 0")+". For nonzero "+M("k")+", neither root can be zero.",
            "The distance from "+M(String(c))+" to each endpoint of the missing interval is "+M(String(2*r))+". This equals "+M("2\\sqrt{k}")+", so "+M("k="+k)+"."]),
          P("Which is the range of "+M("f_k")+" for this value of "+M("k")+"?",2,ans.choice(rng,O("closed",outers,""),[
            O("open",M("y<"+lo+"\\quad\\text{or}\\quad y>"+hi),"When the discriminant is zero the quadratic has a repeated nonzero root, so each endpoint is in the range."),
            O("middle",M(lo+"\\le y\\le "+hi),"The values between the endpoints are the ones that are not in the range."),
            O("all",M("y\\in\\mathbb R"),"Values strictly between the endpoints give a negative discriminant, so they are not in the range.")
          ],4),[
            "At the endpoints, "+M("("+y+")^2=4k")+". This gives "+M("t=\\pm"+r)+", which are not zero, so both endpoints are in the range.",
            "The range is "+outers+"."]),
          P("For this value of "+M("k")+", find the value of "+M("x")+" for which "+M("f_k(x)="+lo)+".",2,ans.int(h-r),[
            "When "+M("y="+lo)+", the repeated root is "+M("t=-"+r)+".",
            "Since "+M("x=t"+(h<0?String(h):"+"+h))+", this gives "+M("x="+(h-r))+"."]),
          P("The domain does not change. Which is the range of "+M("f_k")+" when "+M("k=0")+"?",2,ans.choice(rng,O("hole",M("y\\in\\mathbb R,\\ y\\ne "+c),""),[
            O("all",M("y\\in\\mathbb R"),"The value "+M("x="+h)+" is still not in the domain, so one value of "+M("y")+" is not possible."),
            O("closed",outers,"This is the range for the positive value of "+M("k")+" in part (a)."),
            O("one",M("y="+c),"This is the only value of "+M("y")+" that is not possible, because it would need "+M("x="+h)+".")
          ],4),[
            "When "+M("k=0")+", the equation becomes "+M("y="+translated(c,x))+" for "+M("x\\ne "+h)+".",
            "Only "+M("y="+c)+" would need "+M("x="+h)+", which is not in the domain."]),
          P("Which statement gives the correct range of "+M("f_k")+" for every "+M("k<0")+", with a correct reason?",2,ans.choice(rng,O("all-negative","The range is all real numbers, because the discriminant is positive for every real $y$ and the product of the roots is not zero.",""),[
            O("hole-negative","One real number is not in the range, because one value of $x$ is not in the domain.","A value of $x$ that is not in the domain does not always remove a value of $y$ from the range."),
            O("split-negative","The range has a gap, because the graph has two branches.","A graph with two branches does not always have a gap in its range."),
            O("zero-root","The range contains only positive numbers, because one root of the quadratic is always zero.","The product of the two roots is $k$, which is not zero.")
          ],4),[
            "For "+M("k<0")+", the discriminant "+M("("+y+")^2-4k")+" is strictly positive for every real "+M("y")+".",
            "The product of the roots is "+M("k\\ne 0")+", so "+M("t\\ne 0")+". The range is all real numbers."]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
