/* AA SL/HL 5.8 and 5.6: choose a boundary so an extremal value is attained twice. */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans}=E;
  const P=(prompt,marks,answer,working)=>({prompt,marks,answer,working});
  const signed=x=>x<0?`(${x})`:String(x);
  E.registerAll({home:"aa-sl",calculator:false},[{
    type:"t5-ext-closed-interval-extremes",notFor:["ai-sl","ai-hl"],unknown:"endpoint-tied-extreme",
    representation:"equation",format:"value",levels:[3],syllabus:["5.8","5.6"],
    skills:["SL5.8.closed-interval-extremes","SL5.8.find-stationary-points","SL5.6.chain-rule"],
    title:"Choose an endpoint so the extreme is reached twice",
    build({rng}){
      const p=rng.int(2,5),a=rng.sign()*rng.int(1,2),c=rng.int(-12,12);
      const leading=a===1?"":a===-1?"-":a,constant=c===0?"":c>0?`+${c}`:String(c);
      const kind=a>0?"greatest":"least",middleKind=a>0?"least":"greatest",extreme=a*p**4+c;
      const shape=`${leading}(x^2-${p*p})^2${constant}`;
      return {params:{p,a,c},stem:`Let $f(x)=${shape}$ for $0\\le x\\le b$, where $b>${p}$.`,parts:[
        P("Find the $x$-coordinate of the stationary point strictly inside the interval.",2,ans.int(p),[
          `The chain rule gives $f'(x)=${4*a}x(x^2-${p*p})$.`,
          `The only root of $f'(x)=0$ strictly between $0$ and $b$ is $x=${p}$. The root at $0$ is an endpoint.`]),
        P("Find the value of the function at that stationary point.",1,ans.int(c),[
          `At $x=${p}$ the bracket is zero, so $f(${p})=${c}$. It is the ${middleKind} value because the squared term is non-negative.`]),
        P(`Find the exact value of $b$ for which the ${kind} value is attained at two different inputs.`,3,ans.exact(p*Math.sqrt(2),`${p}\\sqrt{2}`),[
          `The only possible candidates for the ${kind} value are the two endpoints because the sole interior stationary point gives the ${middleKind} value.`,
          `For the two endpoints to tie, set $f(b)=f(0)$. After cancelling the constant and dividing by the nonzero factor, $(b^2-${p*p})^2=${p**4}$.`,
          `Since $b>${p}$, take the positive square root: $b^2-${p*p}=${p*p}$, so $b=${p}\\sqrt2$.`]),
        P(`For this value of $b$, write down the ${kind} value of $f$.`,1,ans.int(extreme),[
          `The endpoints tie at $f(0)=f(b)=${signed(a)}\\cdot${p**4}${constant}=${extreme}$.`])
      ]};
    }
  }]);
})(typeof globalThis !== "undefined" ? globalThis : this);
