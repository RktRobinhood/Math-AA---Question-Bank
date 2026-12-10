/* Original AI SL Challenge W3-19, Practice ledger #319. */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans,fmt}=E,T=String.raw;
  const N=n=>"$"+fmt.num(n)+"$", S=n=>"$"+fmt.sf(n,3)+"$";
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const choose=(rng,opts,key)=>ans.choice(rng,opts.find(o=>o.value===key),opts.filter(o=>o.value!==key),opts.length);
  const scores=(a,b,p,q)=>[x=>p-(x-a)**2,x=>q-(x-b)**2];
  let pool;
  function collect(){
    const bins={left:[],right:[],rounding:[],tie:[],gap:[],threshold:[]};
    for(let a=1;a<=5;a++)for(let d=3;d<=8;d++)for(let p=63;p<=83;p+=2)
    for(let w=-Math.floor(d*d*.7);w<=Math.floor(d*d*.7);w++){
      const b=a+d,q=p+w,v=b+1,[A,B]=scores(a,b,p,q),x=(p-q+b*b-a*a)/(2*d);
      if(x<=a+.25||x>=b-.25||x===Math.round(x))continue;
      const lo=Math.floor(x),hi=Math.ceil(x),y=t=>Math.min(A(t),B(t)),best=Math.max(y(lo),y(hi));
      if(best<=2)continue;
      const continuous=y(x),target=Math.floor(continuous);
      if(y(lo)===y(hi))bins.tie.push([a,b,p,q,v,target]);
      else{
        const side=y(lo)>y(hi)?"left":"right", win=side==="left"?lo:hi;
        bins[side].push([a,b,p,q,v,target]);
        if(win!==Math.round(x)&&Math.abs(x-lo-.5)>1e-8)bins.rounding.push([a,b,p,q,v,target]);
      }
      if(target>best)bins.gap.push([a,b,p,q,v,target]);
      if(best<continuous-1e-8)bins.threshold.push([a,b,p,q,v,best]);
    }
    return bins;
  }
  E.register({
    type:"t5-wave3-weaker-score-optimisation",home:"ai-sl",notFor:["aa-sl","aa-hl"],syllabus:["5.7","2.5"],
    skills:["AI-SL5.7.optimal-input","AI-SL5.7.optimum-value","AI-SL2.5.quadratic-model"],unknown:"optimise-two-tests",representation:"words",
    format:"value",levels:[5],calculator:true,title:"Choose a setting that protects the weaker score",
    build({rng}){
      pool??=collect();const mode=rng.pick(Object.keys(pool)),[a,b,p,q,v,target]=rng.pick(pool[mode]),[A,B]=scores(a,b,p,q);
      const x=(p-q+b*b-a*a)/(2*(b-a)), y=t=>Math.min(A(t),B(t)),lo=Math.floor(x),hi=Math.ceil(x),best=Math.max(y(lo),y(hi));
      const key=y(lo)===y(hi)?"tie":y(lo)>y(hi)?"lo":"hi";
      const exact=T`The difference $A(x)-B(x)$ is linear and decreasing. To the left of the crossing the lower score is B, which has positive derivative $2(b-x)$ there; to the right it is A, which has negative derivative $2(a-x)$ there. Here a and b are the respective peak settings.`;
      const integers=T`It is enough to compare the adjacent integers ${N(lo)} and ${N(hi)}. Their lower scores are ${N(y(lo))} and ${N(y(hi))}.`;
      let e=P("Which whole-number setting or settings give the greatest lower score?",4,choose(rng,[
        O("lo",N(lo)+" only","Compare the lower score at both neighbouring settings."),
        O("hi",N(hi)+" only","Compare the lower score at both neighbouring settings."),
        O("tie",N(lo)+" and "+N(hi),"If the lower scores agree, both are optimal.")],key),exact,integers);
      if(mode==="gap"){
        const opts=[O("continuous","A real-valued setting exists, but no whole-number setting works.","Compare the continuous optimum and the best integer score."),O("neither","No setting meets the target even before the whole-number restriction.","Compare the continuous optimum with the target."),O("both","At least one whole-number setting meets the target.","Check both adjacent integers.")];
        e=P(T`A client requires a score of at least ${N(target)} in each test. Which conclusion is correct?`,4,choose(rng,opts,"continuous"),exact,integers,T`The continuous best is ${S(y(x))}, but the best whole-number setting scores only ${N(best)}.`);
      }else if(mode==="threshold"){
        e=P("What is the greatest whole-number target score that can be guaranteed in both tests using a whole-number setting?",4,ans.int(best),exact,integers,T`Choose the larger of those two lower scores, ${N(best)}.`);
      }else if(mode==="rounding"){
        const near=Math.round(x);
        e=P(T`A technician chooses ${N(near)} by rounding the best real-valued setting. By how many points could the lower score be improved by instead choosing the best whole-number setting?`,4,ans.int(best-y(near)),exact,integers,T`The rounded choice gives ${N(y(near))}; compare it with ${N(best)}.`);
      }
      return {params:{mode,a,b,p,q,v,target},stem:T`A single adjustable setting $x$ controls a device. You can set any value from $0$ to ${N(v)} in a laboratory, but the production dial accepts only whole numbers. At setting $x$, two tests give scores $A(x)=${p}-(x-${a})^2$ and $B(x)=${q}-(x-${b})^2$. The overall rating is the lower of the two test scores. Higher ratings are preferred.`,
        parts:[
          P("Find the setting at which test A on its own reaches a maximum.",2,ans.int(a),T`The squared term has its minimum of zero at $x=${a}$; subtracting it makes A largest there.`),
          P("Find the setting at which the two tests have the same score. Give three significant figures.",3,ans.sf(x,3),T`Equate A and B. The $x^2$ terms cancel, so solve the remaining linear equation, or find the intersection on a calculator.`),
          P("Use derivatives to justify where the overall rating is greatest if all real settings are allowed. Give that rating to three significant figures.",4,ans.sf(y(x),3),exact,T`The lower score is therefore largest at the crossing. Substituting its unrounded setting gives ${S(y(x))}.`),
          e,
        ]};
    }
  });

  E.register({
    type:"t1-wave3-indistinguishable-root-powers",home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],syllabus:["1.14","1.13"],
    skills:["AHL1.14.de-moivre-power","AHL1.14.nth-roots","AHL1.14.roots-geometry","AHL1.13.cartesian-to-polar"],
    unknown:"distinguish-power-sets",representation:"words",format:"value",levels:[5],calculator:false,
    title:"Distinguish two powers from their Argand diagrams",
    build({rng}){
      const mode=rng.pick(["rotation","intersection","smallest","missing","radius","repair"]);
      const d=rng.pick([2,3,4,5,6,7,8,9]),j=rng.pick([1,3,5]),n=(4*j+2)*d,m=n-d,s=rng.pick([-1,1]);
      const odd=rng.pick([1,3,5,7,9,11,13,15]),even=2*rng.pick([1,2,3,4,5,6,7,8]);
      const r=rng.pick([odd,even]),rho=rng.pick([2,3,4,5]),count=n/d;
      const U=x=>x===1?"$u$":"$"+x+"u$", u=T`\frac{\pi}{${4*n}}`;
      const trace=T`A rotation by $ru$ shifts output for power $k$ by $k(r u)$. The difference of the two shifts is $${m-d} r u$. Divide by the common gap $${8*d}u$: the result is $\dfrac{${j===1?"r":j+"r"}}{2}$, a whole number exactly when $r$ is even. This is because $${j}$ is odd.`;
      const offset="If the starting angles differ by a whole number of gaps, the sets are identical; if not, they have no points in common.";
      const two=(x,y)=>[O("x",U(x),"Compare the difference of the two output shifts with a full gap."),O("y",U(y),"Compare the difference of the two output shifts with a full gap."),O("neither","Neither of the listed rotations.","Check both candidates before rejecting the two choices.")];
      const byCount=()=>choose(rng,[0,1,count,n].map(x=>O(String(x),N(x),"Work with the entire set of plotted points.")),String(r%2?0:count));
      let last;
      if(mode==="rotation"){
        last=P(T`The operator can rotate the inputs by ${U(even)} or ${U(odd)}. Which test distinguishes the two exponents?`,4,choose(rng,two(even,odd),"y"),trace,offset);
      }else if(mode==="intersection"){
        last=P(T`A test rotates every input by ${U(r)}. How many plotted points will the two possible outputs have in common?`,4,byCount(),trace,offset);
      }else if(mode==="smallest"){
        last=P(T`The controller only allows rotations by positive integer multiples of ${U(odd)}. The technician needs a rotation for which the sets are again identical. Find the smallest allowed positive rotation, as an integer multiple of $u$.`,4,ans.int(2*odd),trace,T`The first permitted multiplier makes $r$ odd; the second makes it even, so the first return is $${2*odd}u$.`);
      }else if(mode==="missing"){
        last=P(T`The controller applied one of ${U(even)} and ${U(odd)}. At least one output point is now shared by the two possible sets. Which rotation was applied?`,4,choose(rng,two(even,odd),"x"),trace,offset);
      }else if(mode==="radius"){
        const opts=[
         O("m",T`The lower exponent $${d}$ gives the smaller output radius.`,"For a positive base larger than one, powers increase with the exponent."),
         O("n",T`The higher exponent $${m}$ gives the smaller output radius.`,"Both powers use the same starting radius greater than one."),
         O("tie","The radii agree because the angular gaps still agree.","The angular positions and the radii do not determine one another.")];
        last=P(T`Instead of rotating the original inputs, multiply each one by $${rho}$. Which statement lets the technician identify the exponent from the new diagram?`,4,choose(rng,opts,"m"),T`Scaling gives input modulus $${rho}$. De Moivre's theorem gives the output moduli $${rho}^{${d}}$ and $${rho}^{${m}}$. Their ratio is $${rho}^{${m-d}}>1$.`);
      }else{
        last=P(T`The controller is set to ${U(even)}. It can add either ${U(odd)} or ${U(2*odd)} to that rotation. Which adjustment will make the two possible outputs distinguishable?`,4,choose(rng,two(odd,2*odd),"x"),trace,"Adding an odd number of units to an even number gives an odd total.");
      }
      const root=T`The modulus of each root is one. The argument of the right-hand side is $${s<0?"-":""}\frac{\pi}{2}$, so the root arguments are $${2*s}u+8q u$ for integers $q$ from $0$ to $${n-1}$.`;
      const spacing=T`The exponent $${d}$ gives arguments $${2*s*d}u+${8*d}qu$. Every $${count}$ steps make a complete turn, so only $${count}$ points are different.`;
      const congruence=T`The higher power gives step $${8*m}u$. Subtract the complete turn $${8*n}u$ to get $-${8*d}u$, so the points are traversed in reverse. The two starting angles differ by $${2*s*(m-d)}u$, which is $${s*j}$ whole gaps.`;
      return {params:{mode,d,j,n,m,s,odd,even,r,rho},stem:T`A recorder plots the complex solutions of $z^{${n}}=${s<0?"-":""}i$ after raising each solution to the same exponent. It uses either exponent $${d}$ or exponent $${m}$. It stores the set of output points without labels or duplicates. Let $u=${u}$. All rotations act on the input points before the power is applied.`,
        parts:[
          P("Take the solution whose principal argument has the smallest absolute value. Write that argument as $au$ and give the integer $a$.",2,ans.int(2*s),root),
          P(T`How many different points does the recorder plot when using exponent $${d}$?`,2,ans.int(count),root,spacing),
          P("Which argument proves that the original set of plotted points is the same for the two exponents?",4,choose(rng,[
            O("shift","Both sets have the same angular gaps and their starting positions are separated by a whole number of gaps.","Both gap and initial direction matter."),
            O("step","Both sets have the same angular gaps; the starting positions do not matter.","Equal gaps can produce rotated polygons with no common points."),
            O("radius","All plotted points have modulus one, so both sets must agree.","Modulus one places points on the same circle, not in the same positions."),
            O("count","The two exponents produce the same number of points; this proves the sets are equal.","The same number of points does not fix a polygon's initial direction.")],"shift"),spacing,congruence),
          last]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
