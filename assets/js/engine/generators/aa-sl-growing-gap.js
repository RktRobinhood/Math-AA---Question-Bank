/* Two rising quantities can have a shrinking gap. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine,{expr}=fmt;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const p=(a,b,c)=>expr([[a,"t^2"],[b,"t"],[c,""]]);
  register({
    type:"t5-increasing-decreasing",unknown:"two-rising-levels-gap",representation:"equation",format:"value",
    levels:[3],syllabus:["5.2"],calculator:false,
    skills:["SL5.2.increasing-decreasing-intervals","SL5.3.power-rule"],title:"Find where the gap is greatest even though both amounts rise",
    build({rng}){
      const h=rng.int(3,8),k=rng.int(1,3),v=rng.int(51,76),b=rng.int(20,65),d=rng.int(3,18);
      const n=rng.int(1,h-1),tMax=2*h,tLater=h+1;
      const gap=p(-k,2*k*h,d),rate=expr([[-2*k,"t"],[2*k*h,""]]),slope=2*k*(h-n),max=d+k*h*h;
      return {params:{h,k,v,b,d,n},stem:
        "Two tanks are filling. After $t$ minutes the amounts of water, in litres, are $A(t)="+p(-k,v+2*k*h,b+d)+"$ and $B(t)="+p(0,v,b)+"$, for $0\\le t\\le "+tMax+"$. Let $G(t)=A(t)-B(t)$ be the difference.",
        parts:[
          P("Find $G'("+n+")$, in litres per minute.",2,ans.int(slope),
            "Subtract to find $G(t)="+gap+"$, then differentiate: $G'(t)="+rate+"$.",
            "At $t="+n+"$ the difference is increasing at $"+slope+"$ litres per minute."),
          P("Find the value of $t$ for which $G(t)$ is greatest.",2,ans.int(h),
            "Solve $G'(t)=0$ to get $t="+h+"$.",
            "The derivative of the difference is positive before that time and negative after it, so this is the maximum."),
          P("Find the greatest value of $G(t)$, in litres.",1,ans.int(max),
            "Substitute $t="+h+"$ into $G(t)="+gap+"$, giving $"+max+"$ litres."),
          P("Which statement is true when $t="+tLater+"$?",2,ans.choice(rng,
            O("smaller-gap","Both amounts are rising, but the difference between them is shrinking."),
            [O("a-falling","Tank A is losing water because the difference is shrinking.","A falling difference does not mean A is falling. Compare the two positive rates of filling."),
             O("larger-gap","Both amounts are rising, so the difference between them is growing.","Whether the difference grows depends on which amount increases faster."),
             O("same-rate","The two amounts are rising at the same rate.","At this time B is being filled faster. The rates are equal only when the difference reaches its maximum.")]),
            "At this time $A'(t)="+(v-2*k)+"$ and $B'(t)="+v+"$. Both are positive, but the amount in B is increasing faster, so the difference is getting smaller.")
        ]};
    }
  });
})(typeof globalThis!=="undefined"?globalThis:this);
