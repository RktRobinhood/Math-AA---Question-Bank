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
  const explanation="One vector satisfying both given readings is "+middle+". The difference between any two solutions is perpendicular to both "+M(vec(u))+" and "+M(vec(v))+". Solving those two homogeneous linear equations gives a multiple of "+normal+". So every possible vector is "+M("\\mathbf m+t\\mathbf n")+".";
  const normProof="As "+M("\\mathbf m\\cdot\\mathbf n=0")+" and "+M("|\\mathbf n|^2=3")+", the squared magnitude is "+M(dot(m,m)+"+3t^2")+"; therefore "+M("t=\\pm"+k)+". This proves completeness.";
  const range=M("0\\le e<"+gap), edgeChoice=[O("strict",range,"At equality the midpoint reading is possible for both."),O("inclusive",M("0\\le e\\le "+gap),"Closed error intervals share their common endpoint at equality."),O("full-gap",M("0\\le e<"+(2*gap)),"Both intervals grow out from their respective readings, so use half the gap."),O("reverse",M("e>"+gap),"A larger error tolerance can only make separation harder.")];
  return {params:{m,n,u,v,d0,d1,dirs,A0,B0,norm2,k,w0,w1,ctr,gap,steady,reverse},
   stem:"A displacement vector "+M("\\mathbf w=(x,y,z)")+" has exact scalar-product readings "+M("\\mathbf w\\cdot"+vec(u)+"="+A0)+" and "+M("\\mathbf w\\cdot"+vec(v)+"="+B0)+". Its exact magnitude is "+M("\\sqrt{"+norm2+"}")+". A third reading would be "+M("\\mathbf w\\cdot\\mathbf d")+".",
   parts:[
    P("Find every possible vector "+M("\\mathbf w")+". Justify why there are no others.",5,pick(r,[O("exact",pair(w0,w1),"Compare your reasoning to the exact solution."),O("half",pair(m,w1),"The midpoint meets the linear readings but does not have the required magnitude."),O("shift",pair(plus(m,scale(n,-k-1)),plus(m,scale(n,k+1))),"These satisfy the readings but their squared lengths are too large."),O("component",pair(plus(m,[-k,0,0]),plus(m,[k,0,0])),"These changes do not preserve both scalar products.")],"exact"),explanation,normProof,"The two distinct solutions are "+pair(w0,w1)+"."),
    P("Take the first trial direction as "+M(vec(dirs[0]))+" and the second as "+M(vec(dirs[1]))+". Calculate each direction's set of possible readings, in that order. Which direction distinguishes the vectors?",3,pick(r,[O("yes",both(blindSet,usefulSet)+"; the "+useful+" distinguishes.","Only the separating direction produces two distinct readings."),O("swap",both(usefulSet,blindSet)+"; the "+blind+" distinguishes.","Check which direction is perpendicular to the difference."),O("centre",both(blindSet,set(ctr,ctr))+"; neither distinguishes.","The midpoint is not one of the two displacement vectors."),O("error",both(blindSet,set(ctr-2*gap,ctr+2*gap))+"; the "+useful+" distinguishes.","The whole gap is twice the distance from the midpoint to a reading.")],"yes"),"Compute the dot product against both possible vectors. The "+blind+" probe gives "+blindSet+"; the "+useful+" gives "+usefulSet+". Only the latter separates the possibilities."),
    P("Using the distinguishing direction, a measured reading may differ from its true reading by at most "+M("e")+". For which "+M("e\\ge0")+" does it always identify the correct vector?",2,pick(r,edgeChoice,"strict"),"The closed measurement intervals must be disjoint, so "+M("2e<"+(2*gap))+" and hence "+range+"."),
    P("Give the ambiguous reading when "+M("e")+" reaches the boundary.",1,A.int(ctr),"At equality the intervals touch at the mean of the two exact readings, "+M(ctr)+"."),
    P("For arbitrary "+M("\\mathbf d=(p,q,r)")+", when can an exact third reading not distinguish the vectors?",3,pick(r,[O("exact",eq(general),"A blind probe is perpendicular to the difference of the possible vectors."),O("middle",eq(wrong1),"Check the sign of the coefficient of q."),O("last",eq(wrong2),"Check the sign of the coefficient of r."),O("never","Every nonzero direction distinguishes the vectors.","Nonzero perpendicular vectors give identical readings.")],"exact"),"The difference of the two possible vectors is "+M(2*k+"\\mathbf n")+" with "+M("\\mathbf n="+vec(n))+". Equal readings mean their difference has scalar product zero with the probe, which reduces to "+eq(general)+".")
  ]};
 }
});
})(typeof window!=="undefined"?window:globalThis);
