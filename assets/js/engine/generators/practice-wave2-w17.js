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
    title:"Follow a rational function’s range as the coefficient changes",
    build({rng}){
      const h=rng.pick([-5,-4,-3,-2,-1,1,2,3,4,5]),c=rng.int(-8,8),r=rng.int(1,5),k=r*r;
      const lo=c-2*r,hi=c+2*r;
      const x=diff("x",h),y=diff("y",c);
      const outers=M("y\\le "+lo+"\\quad\\text{or}\\quad y\\ge "+hi);
      return {
        params:{h,c,r,k,lo,hi},
        stem:"For each real value of "+M("k")+", define "+M("f_k(x)="+translated(c,x)+"+"+F("k",x))+" with the same domain "+M("x\\in\\mathbb R,\\ x\\ne "+h)+". For one positive value of "+M("k")+", the set of outputs that do not occur is exactly "+M("("+lo+","+hi+")")+".",
        parts:[
          P("Find this positive value of "+M("k")+".",3,ans.int(k),[
            "Put "+M("t="+x)+" so "+M("t\\ne 0")+" and "+M(y+"=t+"+F("k","t"))+".",
            "A possible output gives the quadratic "+M("t^2-("+y+")t+k=0")+". This has a real root if "+M("("+y+")^2-4k\\ge 0")+". For nonzero "+M("k")+", neither root can be zero.",
            "The distance from "+M(String(c))+" to each endpoint of the missing interval is "+M(String(2*r))+". This equals "+M("2\\sqrt{k}")+", so "+M("k="+k)+"."]),
          P("Which is the range at that positive value of "+M("k")+"?",2,ans.choice(rng,O("closed",outers,""),[
            O("open",M("y<"+lo+"\\quad\\text{or}\\quad y>"+hi),"At a zero discriminant the quadratic has one repeated nonzero root, so the endpoint occurs."),
            O("middle",M(lo+"\\le y\\le "+hi),"The open interval between the endpoints is the missing region, not the range."),
            O("all",M("y\\in\\mathbb R"),"Outputs strictly between the endpoints give a negative discriminant.")
          ],4),[
            "The boundary condition is "+M("("+y+")^2=4k")+". At equality, the corresponding values "+M("t=\\pm"+r)+" are allowed.",
            "The range is "+outers+"."]),
          P("For the lower endpoint, give an input that actually attains it.",2,ans.int(h-r),[
            "At the lower endpoint, the repeated root is "+M("t=-"+r)+".",
            "Since "+M("x=t"+(h<0?String(h):"+"+h))+", the input is "+M("x="+(h-r))+"."]),
          P("What is the range if "+M("k=0")+" and the original domain is retained?",2,ans.choice(rng,O("hole",M("y\\in\\mathbb R,\\ y\\ne "+c),""),[
            O("all",M("y\\in\\mathbb R"),"The omitted input cannot be restored by simplifying the formula."),
            O("closed",outers,"The split range depended on a positive reciprocal coefficient."),
            O("one",M("y="+c),"That is precisely the output that would require the excluded input.")
          ],4),[
            "When "+M("k=0")+", the rule reduces to "+M("y="+translated(c,x))+" on the punctured domain.",
            "Only "+M("y="+c)+" would need "+M("x="+h)+", which remains excluded."]),
          P("Which justification gives the range for every "+M("k<0")+"?",2,ans.choice(rng,O("all-negative","Every real output occurs: the discriminant is positive for every y and the product of the roots is nonzero.",""),[
            O("hole-negative","One output is missing because the omitted input can never be used.","An excluded input does not imply an excluded output; each candidate output may have other preimages."),
            O("split-negative","The range is split because the formula still has two graph branches.","Two branches in the domain do not require a gap in the range."),
            O("zero-root","Only positive outputs can occur because one root of the quadratic is always zero.","The product of the two roots is k, which is not zero.")
          ],4),[
            "For "+M("k<0")+", the discriminant "+M("("+y+")^2-4k")+" is strictly positive for every real "+M("y")+".",
            "The product of the roots is "+M("k\\ne 0")+", so the roots obey "+M("t\\ne 0")+". Every real output occurs."]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
