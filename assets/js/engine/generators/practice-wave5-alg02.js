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
    levels:[5],calculator:false,title:"Find a time error and a scale factor from two displays",
    build({rng}){
      const base=rng.pick([2,3]), g=rng.pick(base===2?[3,5,7]:[2,4,5]), u=rng.int(2,7),
        a=rng.int(2,5),b=rng.int(2,5),c=rng.int(2,5), time=rng.int(0,1), checkTime=1-time,
        ra=a*base**time*u, rb=b*base**(2*time)*u*g, exact=c*base**(3*checkTime)*u*g*g;
      const mode=rng.pick(["same-base","inconsistent","new-reading"]), sign=rng.pick([-1,1]), recorded=exact+sign*rng.int(1,3);
      let final, replacement;
      if(mode==="new-reading"){
        final=P("The third display actually shows "+F(recorded)+" when $t="+checkTime+"$. Can all three values shown be explained by the same values of $h$ and $k$?",3,
          pick(rng,"no",[O("no","No. The first two values determine $h$ and $k$, and the third value does not match."),O("time","Yes. Keep the value of $k$ but change the value of $h$."),O("scale","Yes. Keep the value of $h$ but change the value of $k$.")]),
          "The first two values shown determine $h$ and $k$. The third display should then show "+F(exact)+", not "+F(recorded)+".");
      }else{
        replacement=b*base**checkTime*(mode==="same-base"?u:u+1);
        const written="$"+b+"\\cdot "+(base**3)+"^{\\frac{t}{3}}$";
        const simplify="$"+(base**3)+"^{\\frac{t}{3}}="+base+"^t$.";
        final=P("In a separate test, the first display shows the same value as before. The second display is changed so that it should show "+written+". It now shows "+F(replacement)+" when $t="+checkTime+"$. How many pairs of values of $h$ and $k$ are possible, using only these two values shown?",3,
          pick(rng,mode==="same-base"?"many":"zero",[O("zero","None"),O("one","Exactly one"),O("many","Infinitely many")]),
          "Simplify the new power: "+simplify,
          mode==="same-base"?"Both equations give the same condition $k\\cdot "+base+"^h="+u+"$. For every value of $h$ there is a positive value of $k$ that satisfies it.":"For each display, the value shown divided by the value that it should show is equal to $k\\cdot "+base+"^h$. The two ratios are different. The same value of $k\\cdot "+base+"^h$ cannot give two different ratios.");
      }
      const gate=ans.frac(u,g), log=(bb,n)=>"$\\log_{"+bb+"}{"+n+"}$";
      return {params:{base,g,u,a,b,c,time,checkTime,ra,rb,mode,recorded,replacement},stem:"At time $t$, three displays should show the values $"+a+"\\cdot "+base+"^t$, $"+b+"\\cdot "+(base*base)+"^t$ and $"+c+"\\cdot "+(base**3)+"^t$ respectively. Because of an error, each display uses $t+h$ instead of $t$ and then multiplies the result by $k$. The constants $h$ and $k$ are the same for all three displays, and $k>0$. For example, if $h=1$ and $k=2$, then at $t=0$ a display shows twice the value it should show at $t=1$. When $t="+time+"$, the first two displays show "+F(ra)+" and "+F(rb)+" respectively.",
        parts:[
          P("For the first display when $t="+time+"$, find the value shown divided by the value that it should show.",2,ans.int(u),
            "The display should show "+F(a*base**time)+". The ratio is "+F(u)+", which equals $k\\cdot "+base+"^h$."),
          P("Use the values shown by the first two displays to find the value of $"+base+"^h$.",3,ans.int(g),
            "For the second display, the value shown divided by the value that it should show is "+F(u*g)+". This is $k\\cdot "+base+"^{2h}$. Divide by the first ratio to get $"+base+"^h="+g+"$."),
          P("Which is the exact value of $h$?",2,pick(rng,"clock",[
            O("clock",log(base,g)),O("reverse",log(g,base)),O("other",log(base,g+1)),O("square",log(base*base,g))
          ]),"The logarithm base "+F(base)+" is the inverse of raising "+F(base)+" to a power."),
          P("Find the exact value of $k$.",2,gate,"Divide the first ratio by $"+base+"^h$ to get "+gate.display+"."),
          P("Use the values of $h$ and $k$ to find the value that the third display will show when $t="+checkTime+"$.",2,ans.int(exact),
            "The value shown divided by the value that it should show is $k\\cdot "+base+"^{3h}$. Since $k\\cdot "+base+"^h="+u+"$, multiply this by $\\left("+base+"^h\\right)^2$ to get "+F(u*g*g)+". The display will show "+F(exact)+"."),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
