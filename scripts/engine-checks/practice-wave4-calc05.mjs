/* Verify the offered probes by evaluating each affine gradient directly. */
export default {
  "t5-cw4-slope-field-probe/distinguish-slope-fields-with-limited-readings/words": (q,T)=>{
    const {a,b,k,l,s,edge,points,shown}=q.params;
    const A=([x,y])=>k*x-y+(b-k*a),B=([x,y])=>x-l*y+(l*b-a);
    const bothNonzeroOpp=p=>A(p)*B(p)<0;
    const zeroDisagrees=p=>(A(p)===0)!==(B(p)===0);
    const i=shown.filter(t=>bothNonzeroOpp(points[t]));
    const j=shown.filter(t=>zeroDisagrees(points[t]));
    T.require(q.course==="ai-hl"&&q.syllabus.join()==="5.15"&&q.calculator&&q.marks===12,"strict AI HL scope");
    T.require(i.length===1&&j.length===1&&i[0]!==j[0],"unique and different under the two instruments");
    const L=points[j[0]],which=A(L)===0?A:B;
    T.require((A(L)===0?"A":"B")===edge,"actual zero-slope model");
    const drift=which([L[0]+1,L[1]]);
    T.require(which(L)===0&&drift>0,"disproves a constant solution at that height");
    const dir=n=>n>0?"rising":"falling";
    T.require(Math.sign(A(points.X))===s&&Math.sign(B(points.X))===s,"matching first reading");
    const checkLine=(fn,v)=>[-2,1,3].every(u=>Math.abs(fn([a+u,b+v(u)]))<1e-8);
    T.require(checkLine(A,u=>k*u)&&checkLine(B,u=>u/l),"both lines satisfy their model");
    const option=(label,key)=>T.optionWhere(q,label,x=>x===key);
    return {a:A(points.X),b:T.optionWhere(q,"b",(_,idx,txt)=>txt==="The slope is "+dir(A(points.X))+" in model A and "+dir(B(points.X))+" in model B."),
      c:T.optionWhere(q,"c",(_,idx,txt)=>txt==="A: $v="+k+"u$; B: $v=\\dfrac{u}{"+l+"}$."),
      d:option("d",i[0]),e:option("e",j[0]),f:drift,g:option("g","no")};
  }
};
