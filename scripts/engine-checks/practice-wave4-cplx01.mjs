/* Independent Cartesian matrix and integer witness checks. */
export default {
  "t1-cw4-conjugate-modulus-recovery/test-when-a-modulus-restores-unique-recovery/words": (q,T)=>{
    const {A,B,D,s,r,displayed,min}=q.params;
    const eq=t=>[A+t*B,t*D,t*D,A-t*B];
    const det=(a,b,c,d)=>a*d-b*c;
    const dot=(u,v)=>u[0]*v[0]+u[1]*v[1];
    const rankTest=t=>{
      const [a,b,c,d]=eq(t);
      T.require(det(a,b,c,d)===0&&[a,b,c,d].some(Boolean),"singular rank one, not zero");
      return a*r[1]===c*r[0]&&b*r[1]===d*r[0];
    };
    T.require(q.course==="aa-hl"&&q.syllabus.join()==="1.12,1.16"&&!q.calculator&&q.marks===14,"strict AA HL Paper 1 scope");
    const consistent=[-1,1].filter(rankTest);
    T.require(consistent.length===1&&consistent[0]===s,"exactly one consistent setting");
    const [a,b,c,d]=eq(consistent[0]),L=a||b?[a,b]:[c,d],R=a||b?r[0]:r[1];
    const norm=dot(L,L), nearest=[L[0]*R/norm,L[1]*R/norm], radius2=dot(nearest,nearest);
    T.require(Number.isInteger(radius2)&&radius2===min,"orthogonal projection gives integer minimum modulus squared");
    const bound=Math.ceil(Math.sqrt(displayed));let exact=0;
    for(let x=-bound;x<=bound;x++) for(let y=-bound;y<=bound;y++)if(x*x+y*y===displayed&&a*x+b*y===r[0]&&c*x+d*y===r[1])exact++;
    const count=displayed<radius2?0:displayed===radius2?1:2;
    T.require(exact===count,"exact lattice witnesses equal the full real circle-line count");
    const cand=[];
    for(let t=-12;t<=12;t++){
      const [a,b,c,d]=eq(t),delta=det(a,b,c,d);
      if(!delta)continue;
      const other=[(d*r[0]-b*r[1])/delta,(a*r[1]-c*r[0])/delta];
      if(dot(other,other)===radius2)cand.push([t,other]);
    }
    T.require(cand.length===1,"exactly one generic integer setting gives the observed modulus");
    T.require(det(...eq(cand[0][0]))!==0,"negative-input witness is nonsingular");
    return {a:D,b:r[0]/A,c:T.optionWhere(q,"c",x=>x===(consistent[0]===1?"plus":"minus")),
      d:count,e:radius2,f:cand[0][0],g:cand[0][1][1]};
  }
};
