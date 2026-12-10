export default {
  "t2-wave3-certify-cubic-zeros/certify-positive-zeros-from-unreliable-readings/words":(q,T)=>{
    const {a,b,mode,input,reading,tested}=q.params;
    const compute=m=>{
      const c=((m/b-b*b)-(m/a-a*a))/(b-a),d=m/a-a*a-c*a;
      const disc=c*c-4*d;
      const f=x=>x*(x*x+c*x+d);
      T.require(Math.abs(f(a)-m)<1e-8&&Math.abs(f(b)-m)<1e-8&&d>0,"independent interpolation, simple zero");
      if(disc < -1e-8)return 1;
      const mid=-c/2,s=Math.sqrt(Math.max(0,disc))/2;
      T.require(mid-s>0,"all additional real roots are positive");
      if(s>1e-4)T.require(Math.sign(f(mid))!==Math.sign(f(mid-s-1))||mid-s<=1,"distinct roots have crossing behaviour");
      return s<1e-4?2:3;
    };
    let last;
    if(input){
      const checked=[];
      for(let x=input[0];x<=input[1];x+=0.5)checked.push(compute(x)>1);
      const key=checked.every(Boolean)?"always":checked.some(Boolean)?"sometimes":"never";
      last=T.optionWhere(q,"d",k=>k===key);
    }else if(mode==="exact")last=compute(tested);
    else{
      let first=reading;
      while(compute(first-1)>1)first--;
      T.require(compute(first)===2&&compute(first-0.01)===1,"exact touching permits the maximal tolerance");
      last=reading-first;
    }
    T.require(q.course==="aa-hl"&&!q.calculator&&q.marks===13&&q.syllabus.includes("2.12")&&q.syllabus.includes("2.7"),"AA HL non-calculator scope");
    return {a:T.optionWhere(q,"a",k=>k==="right"),b:T.optionWhere(q,"b",k=>k==="between"),c:T.optionWhere(q,"c",k=>k==="touch"),d:last};
  }
};
