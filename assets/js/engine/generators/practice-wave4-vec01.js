/* Original Practice Wave 4: inverse scalar products and a separating measurement (#319). */
(function(root){
"use strict";
const E=root.QBEngine,{ans:A}=E;
const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const O=(value,text,why)=>({value,text,why});
const pick=(r,os,key)=>A.choice(r,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const scale=(v,c)=>v.map(x=>c*x);
const plus=(a,b)=>a.map((x,i)=>x+b[i]);
const vec=v=>"("+v.join(",")+")";
const M=s=>"$"+s+"$";
const pair=(a,b)=>M(vec(a)+"\\text{ and }"+vec(b));
const set=(a,b)=>a===b?M("\\{"+a+"\\}"):M("\\{"+Math.min(a,b)+","+Math.max(a,b)+"\\}");
const lin=v=>v.map((x,i)=>({x,s:["p","q","r"][i]})).filter(t=>t.x).map(({x,s},i)=>(x<0?"-":i?"+":"")+(Math.abs(x)!==1?Math.abs(x):"")+s).join("");
E.register({
 type:"t3-cw4-scalar-product-separating-probe",home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],syllabus:["3.13"],skills:["AHL3.13.scalar-product"],
 unknown:"recover-vectors-and-design-a-separating-reading",representation:"words",format:"value",levels:[5],calculator:false,
 title:"Recover two vectors from scalar products",
 build({rng:r}){
  const [a,b]=[r.int(-4,4),r.int(-4,4)], k=r.int(1,5), order=r.shuffle([0,1,2]), signs=order.map(()=>r.pick([-1,1]));
  const T=v=>order.map((j,i)=>v[j]*signs[i]);
  const m=T([a,a+b,b]), n=T([1,-1,1]), u=T([1,1,0]), v=T([0,1,1]);
  const d0=T(r.pick([[1,0,-1],[1,1,0],[0,1,1],[1,2,1]]));
  const d1=T(r.pick([[1,0,1],[2,0,1],[1,0,0],[0,-1,1],[1,1,1]]));
  const reverse=r.pick([true,false]), dirs=reverse?[d1,d0]:[d0,d1], useful=reverse?"first":"second", blind=reverse?"second":"first";
  const A0=dot(m,u), B0=dot(m,v), norm2=dot(m,m)+3*k*k;
  const w0=plus(m,scale(n,-k)), w1=plus(m,scale(n,k)), ctr=dot(m,d1), gap=k*Math.abs(dot(n,d1)), steady=dot(m,d0);
  const blindSet=set(steady,steady), usefulSet=set(ctr-gap,ctr+gap), both=(blindValue,usefulValue)=>reverse?usefulValue+"; "+blindValue:blindValue+"; "+usefulValue;
  const general=lin(n), wrong1=lin([n[0],-n[1],n[2]]), wrong2=lin([n[0],n[1],-n[2]]);
  const eq=s=>M(s+"=0");
  const middle=M(vec(m)), normal=M(vec(n));
  const explanation="One vector that gives both scalar products is "+middle+". The difference between any two solutions is perpendicular to both "+M(vec(u))+" and "+M(vec(v))+". Solving those two homogeneous linear equations gives a multiple of "+normal+". So every possible vector is "+M("\\mathbf m+t\\mathbf n")+", where "+M("\\mathbf m="+vec(m))+" and "+M("\\mathbf n="+vec(n))+".";
  const normProof="As "+M("\\mathbf m\\cdot\\mathbf n=0")+" and "+M("|\\mathbf n|^2=3")+", the squared magnitude is "+M(dot(m,m)+"+3t^2")+"; therefore "+M("t=\\pm"+k)+". So there are no other vectors.";
  const range=M("0\\le e<"+gap), edgeChoice=[O("strict",range,"At equality, the mean of the two values is possible for both vectors."),O("inclusive",M("0\\le e\\le "+gap),"Closed error intervals share their common endpoint at equality."),O("full-gap",M("0\\le e<"+(2*gap)),"Both intervals extend from their own true values, so use half the difference."),O("reverse",M("e>"+gap),"A larger error can only make it harder to identify the vector.")];
  return {params:{m,n,u,v,d0,d1,dirs,A0,B0,norm2,k,w0,w1,ctr,gap,steady,reverse},
   stem:"The vector "+M("\\mathbf w=(x,y,z)")+" satisfies "+M("\\mathbf w\\cdot"+vec(u)+"="+A0)+", "+M("\\mathbf w\\cdot"+vec(v)+"="+B0)+" and "+M("|\\mathbf w|=\\sqrt{"+norm2+"}")+".",
   parts:[
    P("Find all the possible vectors "+M("\\mathbf w")+", and justify that there are no others.",5,pick(r,[O("exact",pair(w0,w1),"Compare your reasoning to the exact solution."),O("half",pair(m,w1),"The first vector gives the correct scalar products but does not have the required magnitude."),O("shift",pair(plus(m,scale(n,-k-1)),plus(m,scale(n,k+1))),"These give the correct scalar products but their magnitudes are too large."),O("component",pair(plus(m,[-k,0,0]),plus(m,[k,0,0])),"These changes do not preserve both scalar products.")],"exact"),explanation,normProof,"The two distinct solutions are "+pair(w0,w1)+"."),
    P("The value of "+M("\\mathbf w\\cdot\\mathbf d")+" is also measured, for one more vector "+M("\\mathbf d")+". The first choice is "+M("\\mathbf d="+vec(dirs[0]))+" and the second choice is "+M("\\mathbf d="+vec(dirs[1]))+". Find the set of possible values of "+M("\\mathbf w\\cdot\\mathbf d")+" for each choice, in that order. Which choice distinguishes between the possible vectors "+M("\\mathbf w")+"?",3,pick(r,[O("yes",both(blindSet,usefulSet)+"; the "+useful+" distinguishes.","Only this choice gives two different values."),O("swap",both(usefulSet,blindSet)+"; the "+blind+" distinguishes.","Check which choice is perpendicular to the difference of the two vectors."),O("centre",both(blindSet,set(ctr,ctr))+"; neither distinguishes.","The midpoint is not one of the two possible vectors."),O("error",both(blindSet,set(ctr-2*gap,ctr+2*gap))+"; the "+useful+" distinguishes.","The difference between the two values is twice the distance from their mean to either value.")],"yes"),"Calculate the scalar product with both possible vectors. The "+blind+" choice gives "+blindSet+" and the "+useful+" choice gives "+usefulSet+". Only the "+useful+" choice gives different values for the two vectors."),
    P("The vector "+M("\\mathbf d")+" that distinguishes between the possible vectors is used. The measured value of "+M("\\mathbf w\\cdot\\mathbf d")+" may differ from the true value by at most "+M("e")+", where "+M("e\\ge0")+". For which values of "+M("e")+" does the measurement always identify the correct vector?",2,pick(r,edgeChoice,"strict"),"The intervals of possible measured values must not meet, so "+M("2e<"+(2*gap))+" and hence "+range+"."),
    P("Now let "+M("e")+" be the smallest value for which the measurement may not identify the correct vector. Find the measured value that is then possible for both vectors.",1,A.int(ctr),"For this value of "+M("e")+", the two intervals meet at the mean of the two true values, "+M(ctr)+"."),
    P("Let "+M("\\mathbf d=(p,q,r)")+". Under which condition does the exact value of "+M("\\mathbf w\\cdot\\mathbf d")+" not distinguish between the possible vectors?",3,pick(r,[O("exact",eq(general),"The vector d must be perpendicular to the difference of the possible vectors."),O("middle",eq(wrong1),"Check the sign of the coefficient of q."),O("last",eq(wrong2),"Check the sign of the coefficient of r."),O("never","There is no such condition: every nonzero "+M("\\mathbf d")+" distinguishes between them.","A nonzero vector perpendicular to the difference gives equal values.")],"exact"),"The difference of the two possible vectors is "+M(2*k+"\\mathbf n")+" with "+M("\\mathbf n="+vec(n))+". The values are equal when the scalar product of this difference with "+M("\\mathbf d")+" is zero, which gives "+eq(general)+".")
  ]};
 }
});
})(typeof window!=="undefined"?window:globalThis);
