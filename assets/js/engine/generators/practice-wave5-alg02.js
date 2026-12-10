/* AA SL Wave 5: invert shared time and scale changes using exponent laws. */
(function(root){
  "use strict";
  const {register,ans}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const F=n=>ans.int(n).display;
  const pick=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const skills=["SL1.7.common-base","SL1.7.solve-with-logs","SL2.9.find-parameters"];
  register({type:"t1-cw5-clock-scale",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],
    syllabus:["1.7","2.9"],skills,unknown:"separate-clock-and-scale-errors",representation:"words",format:"value",
    levels:[5],calculator:false,title:"Separate a clock error from a scale error",
    build({rng}){
      const base=rng.pick([2,3]), g=rng.pick(base===2?[3,5,7]:[2,4,5]), u=rng.int(2,7),
        a=rng.int(2,5),b=rng.int(2,5),c=rng.int(2,5), time=rng.int(0,1), checkTime=1-time,
        ra=a*base**time*u, rb=b*base**(2*time)*u*g, exact=c*base**(3*checkTime)*u*g*g;
      const mode=rng.pick(["same-base","inconsistent","new-reading"]), sign=rng.pick([-1,1]), recorded=exact+sign*rng.int(1,3);
      let final, replacement;
      if(mode==="new-reading"){
        final=P("The third display instead shows "+F(recorded)+" at that time. Can all three observed values come from one pair of errors?",3,
          pick(rng,"no",[O("no","No. The first two readings fix both errors, and the third does not match."),O("time","Yes. Keep the multiplier but change the time shift."),O("scale","Yes. Keep the time shift but change the multiplier.")]),
          "The first two readings uniquely fix the time shift and the multiplier. They predict "+F(exact)+", not "+F(recorded)+".");
      }else{
        replacement=b*base**checkTime*(mode==="same-base"?u:u+1);
        const written="$"+b+"\\cdot "+(base**3)+"^{\\frac{t}{3}}$";
        const simplify="$"+(base**3)+"^{\\frac{t}{3}}="+base+"^t$.";
        final=P("Consider a separate test. Keep the first display and its original reading. Give the second display the expected formula "+written+". It now shows "+F(replacement)+" at displayed time "+F(checkTime)+". How many pairs of errors fit just these two readings?",3,
          pick(rng,mode==="same-base"?"many":"zero",[O("zero","None"),O("one","Exactly one"),O("many","Infinitely many")]),
          "Simplify the new power: "+simplify,
          mode==="same-base"?"Both equations give the same condition $k\\cdot "+base+"^h="+u+"$. Moving to a different test time changes the expected value but not this ratio. For any time shift there is a positive multiplier that meets it.":"The normalized readings are different even though both formulas use the same growth factor. The same value of $k\\cdot "+base+"^h$ cannot give two different ratios.");
      }
      const gate=ans.frac(u,g), log=(bb,n)=>"$\\log_{"+bb+"}{"+n+"}$";
      return {params:{base,g,u,a,b,c,time,checkTime,ra,rb,mode,recorded,replacement},stem:"Three displays are tested. Their expected values at time $t$ are $"+a+"\\cdot "+base+"^t$, $"+b+"\\cdot "+(base*base)+"^t$ and $"+c+"\\cdot "+(base**3)+"^t$. An error makes each display use time $t+h$ and then multiply the result by the same positive number $k$. For example, with $h=1$ and $k=2$, a display at time $t=0$ gives twice its expected value at time $t=1$. At displayed time "+F(time)+", the first two displays actually show "+F(ra)+" and "+F(rb)+", respectively.",
        parts:[
          P("Divide the first displayed value by its expected value at the stated time. What is the resulting ratio?",2,ans.int(u),
            "The expected value is "+F(a*base**time)+". The ratio is "+F(u)+", which equals $k\\cdot "+base+"^h$."),
          P("Use both readings to find the value of $"+base+"^h$.",3,ans.int(g),
            "The second displayed value divided by its expected value is "+F(u*g)+". This is $k\\cdot "+base+"^{2h}$. Divide by the first ratio to get $"+base+"^h="+g+"$."),
          P("Which is the exact value of $h$?",2,pick(rng,"clock",[
            O("clock",log(base,g)),O("reverse",log(g,base)),O("other",log(base,g+1)),O("square",log(base*base,g))
          ]),"The logarithm base "+F(base)+" is the inverse of raising "+F(base)+" to a power."),
          P("Find the exact multiplier $k$.",2,gate,"Divide the first ratio by $"+base+"^h$ to get "+gate.display+"."),
          P("Predict what the third display gives at displayed time "+F(checkTime)+".",2,ans.int(exact),
            "Its ratio to the expected value is $k\\cdot "+base+"^{3h}$. Since $k\\cdot "+base+"^h="+u+"$, multiply this by $\\left("+base+"^h\\right)^2$ to get "+F(u*g*g)+". The predicted reading is "+F(exact)+"."),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
