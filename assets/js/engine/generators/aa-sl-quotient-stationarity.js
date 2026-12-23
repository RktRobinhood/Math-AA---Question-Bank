/* AA SL/HL 5.8 and 5.6: reverse a stationary-point condition using the quotient rule. */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans}=E;
  const P=(prompt,marks,answer,working)=>({prompt,marks,answer,working});
  const signed=x=>x<0?`(${x})`:String(x);
  E.registerAll({home:"aa-sl",calculator:false},[{
    type:"t5-ext-stationary-conditions",notFor:["ai-sl","ai-hl"],unknown:"two-from-stationary-point",
    representation:"equation",format:"value",levels:[3],syllabus:["5.8","5.6"],
    skills:["SL5.8.stationary-point-conditions","SL5.6.quotient-rule","SL5.8.find-stationary-points","SL5.8.classify-stationary-points"],
    title:"Find the constants in a quotient from a stationary point",
    build({rng}){
      const p=rng.int(2,5),t=p+rng.int(2,8),c=p*t,k=rng.sign()*rng.int(1,5),a=2*p*k,b=k*(c-p*p);
      const isMin=k>0,signs=isMin?["-","+"]:["+","-"];
      const min={text:"A local minimum; $f'(x)$ changes from negative to positive",value:"min"},max={text:"A local maximum; $f'(x)$ changes from positive to negative",value:"max"};
      return {params:{p,c,k},stem:`Let $f(x)=\\dfrac{ax+b}{x^2+${c}}$, where $a$ and $b$ are constants. The graph of $f$ has a stationary point at $(${p},${k})$.`,parts:[
        P("Find the value of $a$.",2,ans.int(a),[
          `The point gives $${p}a+b=${signed(k)}(${p*p}+${c})$. The stationary point gives $f'(${p})=0$.`,
          `By the quotient rule, $f'(x)=\\dfrac{a(x^2+${c})-2x(ax+b)}{(x^2+${c})^2}$.`,
          `Substitute $x=${p}$ and use the point condition: $a(${p*p}+${c})-2(${p})${signed(k)}(${p*p}+${c})=0$, so $a=${a}$.`]),
        P("Find the value of $b$.",1,ans.int(b),[
          `Use the point condition: $b=${signed(k)}(${p*p}+${c})-${p}\\cdot${signed(a)}=${b}$.`]),
        P("Find the $x$-coordinate of the other stationary point.",2,ans.int(-t,{misconceptions:[{value:p,text:"That is the stationary point given. Factorize the numerator of the derivative to find the other root."}]}),[
          `With these constants, $f'(x)=\\dfrac{${-a}(x-${p})(x+${t})}{(x^2+${c})^2}$.`,
          `The denominator is positive for all real $x$. The numerator is zero when $x=${p}$ and when $x=${-t}$. The second value is the other stationary point.`]),
        P("Which describes the other stationary point and the change in the sign of $f'(x)$ there?",2,
          ans.choice(rng,isMin?min:max,[{...(isMin?max:min),why:"Use the order of the signs. Negative to positive is a minimum; positive to negative is a maximum."},{text:"A stationary point of inflexion",value:"inflection",why:"The sign of the derivative changes here, so this is a turning point."},{text:"There is no other stationary point",value:"none",why:"The numerator of the derivative has two different roots, and both are in the domain."}]),[
          `Just to the left of $${-t}$, $f'(x)$ is $${signs[0]}$; just to the right it is $${signs[1]}$.`,
          `Therefore the other stationary point is a local ${isMin?"minimum":"maximum"}.`])
      ]};
    }
  }]);
})(typeof globalThis !== "undefined" ? globalThis : this);
