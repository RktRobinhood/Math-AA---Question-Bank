/* Check from the real-part pairs on the circle using Vieta and enumerate the admissible integers. */
export default {
  "t1-cw5-quartic-circle/certify-four-roots-on-one-circle/words":(q,T)=>{
    const {R,m,H,L,mode,given}=q.params;
    const valid=[], strict=[];
    // If conjugate pairs have real parts x and y, Vieta gives x+y=m and
    // coefficient B = 2 R^2 + 4xy. Solve for x,y from sum and product.
    for(let b=-100;b<=450;b++){
      const xy=(b-2*R*R)/4, discr=m*m-4*xy;
      if(discr<0)continue;
      const x=(m+Math.sqrt(discr))/2,y=m-x;
      if(Math.max(Math.abs(x),Math.abs(y))<=R){
        valid.push(b);
        if(discr>0&&Math.max(Math.abs(x),Math.abs(y))<R)strict.push(b);
      }
    }
    const coeffCheck=z=>z**4-2*m*z**3+valid[0]*z*z-2*m*R*R*z+R**4;
    T.require(q.course==="aa-hl"&&q.syllabus.join()==="1.14,2.12"&&!q.calculator&&q.marks===13,"strict AA HL Paper 1 scope");
    T.require(valid[0]===L&&valid.at(-1)===H&&strict.length===H-L-1,"closed and strict cutoffs from real-part pair test");
    T.require(coeffCheck(R)===0&&4*R**3-6*m*R*R+2*valid[0]*R-2*m*R*R===0,"lower endpoint has repeated positive real root");
    const halfGap=Math.sqrt(m*m-(given-2*R*R))/2;
    const realParts=[m/2-halfGap,m/2+halfGap];
    const on=2*realParts.filter(x=>Math.abs(x)<=R).length;
    T.require(on===2&&m/2<R,"counterexample and upper complex pair are valid");
    return {a:T.option("right"),b:2*R,c:valid[0],d:valid.at(-1),e:strict.length,
      f:mode==="lower-endpoint"?R:mode==="upper-endpoint"?T.option("pair"):on};
  }
};
