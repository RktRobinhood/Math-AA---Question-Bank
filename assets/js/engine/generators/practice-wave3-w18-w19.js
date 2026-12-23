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
      const exact=T`The difference $A(x)-B(x)$ is linear and decreasing. To the left of the point where the scores are equal, the lower score is B, with derivative $2(${b}-x)>0$. To the right of this point the lower score is A, with derivative $2(${a}-x)<0$.`;
      const integers=T`It is enough to compare the integers on each side, ${N(lo)} and ${N(hi)}. The ratings there are ${N(y(lo))} and ${N(y(hi))}.`;
      let e=P("Which integer value or values of $x$ give the greatest rating in the factory?",4,choose(rng,[
        O("lo",N(lo)+" only","Compare the ratings at both of these integers."),
        O("hi",N(hi)+" only","Compare the ratings at both of these integers."),
        O("tie",N(lo)+" and "+N(hi),"Both are correct only if the two ratings are equal.")],key),exact,integers);
      if(mode==="gap"){
        const opts=[O("continuous","This is possible in the laboratory but not in the factory.","Compare the greatest rating in the laboratory with the greatest rating for an integer value."),O("neither","This is not possible in the laboratory or in the factory.","Compare the greatest rating in the laboratory with the score that the client needs."),O("both","This is possible both in the laboratory and in the factory.","Check the integers on each side.")];
        e=P(T`A client needs a machine with a score of at least ${N(target)} in both tests. Which statement is correct?`,4,choose(rng,opts,"continuous"),exact,integers,T`The greatest rating in the laboratory is ${S(y(x))}, but the greatest rating in the factory is only ${N(best)}.`);
      }else if(mode==="threshold"){
        e=P("Find the greatest integer $k$ for which the factory can choose a setting that gives a score of at least $k$ in both tests.",4,ans.int(best),exact,integers,T`Choose the larger of these two ratings, ${N(best)}.`);
      }else if(mode==="rounding"){
        const near=Math.round(x);
        e=P(T`In the factory, a worker chooses $x=${near}$ by rounding the answer to part (b) to the nearest integer. Find how much greater the rating would be with the best integer value of $x$.`,4,ans.int(best-y(near)),exact,integers,T`The rounded value gives a rating of ${N(y(near))}; compare it with ${N(best)}.`);
      }
      return {params:{mode,a,b,p,q,v,target},stem:T`A machine has a setting $x$. In a laboratory, $x$ can be any real number from $0$ to ${N(v)}. In a factory, $x$ must be an integer from $0$ to ${N(v)}. Two tests, A and B, give the machine the scores $A(x)=${p}-(x-${a})^2$ and $B(x)=${q}-(x-${b})^2$. The rating of the machine is the lower of these two scores.`,
        parts:[
          P("Find the value of $x$ at which the score in test A is a maximum.",2,ans.int(a),T`The squared term has its minimum of zero at $x=${a}$; subtracting it makes A largest there.`),
          P("Find the value of $x$ at which the two scores are equal. Give your answer to three significant figures.",3,ans.sf(x,3),T`Equate A and B. The $x^2$ terms cancel, so solve the remaining linear equation, or find the intersection on a calculator.`),
          P("Use derivatives to find the greatest possible rating of the machine in the laboratory. Give your answer to three significant figures.",4,ans.sf(y(x),3),exact,T`The rating is therefore greatest where the two scores are equal. Substituting the unrounded value of $x$ gives ${S(y(x))}.`),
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
      const trace=T`If every solution is rotated by $ru$, the points for power $k$ are rotated by $k(ru)$. The difference between the two rotations is $${m-d} r u$. Divide this by the angle between neighbouring points, $${8*d}u$. The result is $\dfrac{${j===1?"r":j+"r"}}{2}$, a whole number exactly when $r$ is even. This is because $${j}$ is odd.`;
      const offset="If the difference is a whole number of these angles, the two sets are the same. If not, they have no points in common.";
      const two=(x,y)=>[O("x",U(x),"Compare the difference between the two rotations with the angle between neighbouring points."),O("y",U(y),"Compare the difference between the two rotations with the angle between neighbouring points."),O("neither","Neither of these rotations","Check both rotations.")];
      const byCount=()=>choose(rng,[0,1,count,n].map(x=>O(String(x),N(x),"Consider the whole set of points for each power.")),String(r%2?0:count));
      let last;
      if(mode==="rotation"){
        last=P(T`Before the power is applied, every solution is rotated about the origin through an angle of ${U(even)} or ${U(odd)}. After which rotation do the two powers give different sets of points?`,4,choose(rng,two(even,odd),"y"),trace,offset);
      }else if(mode==="intersection"){
        last=P(T`Before the power is applied, every solution is rotated about the origin through an angle of ${U(r)}. Find the number of points that are in both the set for power $${d}$ and the set for power $${m}$.`,4,byCount(),trace,offset);
      }else if(mode==="smallest"){
        last=P(T`Before the power is applied, every solution is rotated about the origin through an angle of $ku$, where $k$ is a positive ${odd===1?"integer":"integer multiple of "+N(odd)}. Find the smallest value of $k$ for which the two powers give the same set of points.`,4,ans.int(2*odd),trace,T`Here $r=k$. The smallest multiple of $${odd}$ is odd and the next one, $${2*odd}$, is even, so $k=${2*odd}$.`);
      }else if(mode==="missing"){
        last=P(T`Before the power is applied, every solution is rotated about the origin through an angle of either ${U(even)} or ${U(odd)}. The set for power $${d}$ and the set for power $${m}$ then have at least one point in common. Which rotation was used?`,4,choose(rng,two(even,odd),"x"),trace,offset);
      }else if(mode==="radius"){
        const opts=[
         O("m",T`The points for power $${d}$ are closer to the origin than the points for power $${m}$.`,"For a number greater than one, a higher power gives a larger value."),
         O("n",T`The points for power $${m}$ are closer to the origin than the points for power $${d}$.`,"Both powers are applied to numbers with the same modulus, which is greater than one."),
         O("tie","The points for the two powers are at the same distance from the origin, because the angles between them are the same.","The arguments of the points do not tell you their moduli.")];
        last=P(T`Before the power is applied, every solution is multiplied by $${rho}$. Which statement about the two sets of points is correct?`,4,choose(rng,opts,"m"),T`Every number now has modulus $${rho}$ before the power is applied. De Moivre's theorem gives the moduli $${rho}^{${d}}$ and $${rho}^{${m}}$. Their ratio is $${rho}^{${m-d}}>1$.`);
      }else{
        last=P(T`Before the power is applied, every solution is rotated about the origin through an angle of ${U(even)}. It is then rotated through a further angle of ${U(odd)} or ${U(2*odd)}. For which further angle do the two powers give different sets of points?`,4,choose(rng,two(odd,2*odd),"x"),trace,"The total rotation is $ru$. Adding an odd number to an even number gives an odd value of $r$.");
      }
      const root=T`The modulus of each root is one. The argument of the right-hand side is $${s<0?"-":""}\frac{\pi}{2}$, so the root arguments are $${2*s}u+8q u$ for integers $q$ from $0$ to $${n-1}$.`;
      const spacing=T`The power $${d}$ gives arguments $${2*s*d}u+${8*d}qu$. Every $${count}$ steps make a complete turn, so only $${count}$ points are different.`;
      const congruence=T`For power $${m}$, each step is $${8*m}u$. Subtract a complete turn, $${8*n}u$, to get $-${8*d}u$, so the points have the same spacing but are reached in the opposite order. The two starting angles differ by $${2*s*(m-d)}u$, which is $${s*j}$ times the angle between neighbouring points.`;
      return {params:{mode,d,j,n,m,s,odd,even,r,rho},stem:T`Consider all the complex solutions of $z^{${n}}=${s<0?"-":""}\mathrm{i}$. Each solution is raised to the power $${d}$ and the results are plotted as a set of points on an Argand diagram. The same is done with the power $${m}$ to give a second set of points. Let $u=${u}$.`,
        parts:[
          P("The solution with the smallest absolute value of the principal argument has argument $au$, where $a$ is an integer. Find the value of $a$.",2,ans.int(2*s),root),
          P(T`Find the number of different points in the set for power $${d}$.`,2,ans.int(count),root,spacing),
          P("The two powers give the same set of points. Which statement proves this?",4,choose(rng,[
            O("shift","All the points have modulus one, the angle between neighbouring points is the same in both sets, and the first points of the two sets differ by a whole number of these angles.","Both the angle between neighbouring points and the position of the first point matter."),
            O("step","The angle between neighbouring points is the same in both sets, so the positions of the first points do not matter.","Two regular polygons with the same angles between their points can be rotated so that they have no points in common."),
            O("radius","All the points in both sets have modulus one, so the two sets must be the same.","Modulus one places points on the same circle, not in the same positions."),
            O("count","The two powers give the same number of points, so the two sets must be the same.","Sets with the same number of points can be in different positions.")],"shift"),spacing,congruence),
          last]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
