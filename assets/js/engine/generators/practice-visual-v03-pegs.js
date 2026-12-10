/* V03: a three-peg puzzle motivates, but does not replace, an induction argument. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const M=x=>"$"+x+"$", N=x=>M(fmt.num(x)), P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const line=(x,y,a,b)=>({type:"line",from:[x,y],to:[a,b]});
  const txt=(x,y,text)=>({type:"text",at:[x,y],text});
  const box=(x,y,w)=>({type:"polygon",points:[[x-w/2,y],[x+w/2,y],[x+w/2,y+.45],[x-w/2,y+.45]],fill:true});
  const graph={alt:"Three pegs: a stack of disks on the start peg, an empty spare peg and an empty goal peg.",shapes:[
    line(0,0,12,0),line(2,0,2,2.4),line(6,0,6,2.4),line(10,0,10,2.4),
    box(2,.1,2.6),box(2,.63,2),box(2,1.16,1.35),txt(2,-.75,"Start"),txt(6,-.75,"Spare"),txt(10,-.75,"Goal")
  ]};
  const type="t1-v03-peg-score-proof", core={type,home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],syllabus:["1.15"],
    skills:["AHL1.15.induction-structure"],representation:"graph",format:"value",situationKey:"three-peg-recursive-score"};
  const intro="A game moves numbered stacks of disks between three pegs. To move a stack one disk taller, the game moves the smaller stack to the spare peg, moves the largest disk, then moves the smaller stack to the goal peg.";
  const rec="T_{n+1}=2T_{n}+c";
  const score=(s,c,n)=>(s+c)*2**(n-1)-c;
  const formula=(s,c,v)=>"T_{"+v+"}="+(s+c)+"\\times2^{"+v+"-1}-"+c;
  const answer=ans.self("Show the base case, assume the formula for a general stack size, use the rule to derive the next case, and conclude for all positive integers.");
  function proof(s,c){return [
    "Base case: at "+M("n=1")+", the formula gives "+N(s)+", the stated starting score.",
    "Assume "+M(formula(s,c,"k"))+" for some positive integer "+M("k")+".",
    "The rule gives "+M("T_{k+1}=2\\left("+(s+c)+"\\times2^{k-1}-"+c+"\\right)+"+c)+".",
    "Simplifying gives "+M("T_{k+1}="+(s+c)+"\\times2^{k}-"+c)+", exactly the required formula for "+M("k+1")+".",
    "By induction, the formula holds for all positive integers "+M("n")+"."
  ];}
  function setup(rng){
    const s=rng.int(1,5),c=rng.int(2,9),n=rng.int(9,15);
    const introScore="A stack of one disk scores "+N(s)+". Let "+M("T_{n}")+" be the points scored by a stack of "+M("n")+" disks.";
    return {s,c,n,introScore};
  }
  register({...core,unknown:"identify-the-start-and-next-case",title:"Three pegs: the base case and the next case",levels:[1],calculator:false,
    build({rng}){const {s,c,introScore}=setup(rng);return {graph,params:{s,c},stem:intro+" "+introScore+" Each largest-disk move adds "+N(c)+" points, so "+M(rec)+", where "+M("c="+c)+".",parts:[
      P("Write down the base-case score "+M("T_{1}")+".",1,ans.int(s),"The base case is the score for one disk."),
      P("Find the next score "+M("T_{2}")+".",1,ans.int(score(s,c,2)),"Double the base-case score and add the largest-disk bonus.")
    ]};}});
  register({...core,unknown:"reverse-the-recursive-step",title:"Three pegs: reverse the rule between cases",levels:[2],calculator:false,
    build({rng}){const {s,c}=setup(rng);return {graph,params:{s,c},stem:intro+" Moving the largest disk scores "+N(c)+" points. The stack of four disks scores "+N(score(s,c,4))+". Each move of the smaller stack uses the same scoring rule.",parts:[
      P("Find the score for a stack of three disks.",2,ans.int(score(s,c,3)),"The score for four disks counts two stacks of three plus the largest disk. Subtract the bonus before dividing by two."),
      P("Find the base-case score for a stack of one disk.",2,ans.int(s),"Reverse the same step twice more. This leaves the base case of "+N(s)+".")
    ]};}});
  register({...core,unknown:"prove-the-total-score",title:"Three pegs: prove the score by induction",levels:[3],calculator:false,
    build({rng}){const {s,c,introScore}=setup(rng);return {graph,params:{s,c},stem:intro+" "+introScore+" Each largest-disk move adds "+N(c)+" points, so "+M(rec)+", where "+M("c="+c)+".",parts:[
      P("A student copies the rule as "+M("W_{n}="+(s+c)+"\\times2^{n}-"+c)+". What score does this rule predict for a stack of one disk?",1,ans.int(2*s+c),
        "At "+M("n=1")+", "+M("W_{1}="+(s+c)+"\\times2-"+c+"="+(2*s+c))+". The actual score for one disk is "+N(s)+", so the copied rule fails the base case.",
        "The copied rule follows the same recurrence. Checking the step without the base case would not catch the mistake."),
      P("Use induction to prove that the correct score is "+M(formula(s,c,"n"))+" for all positive integer stack sizes.",4,answer,...proof(s,c))
    ]};}});
  // Scores and stack sizes are discrete, even when a calculator is allowed.
  register({...core,niceOk:true,unknown:"calibrate-prove-and-budget",title:"Three pegs: calibrate, prove and check the budget",levels:[4],calculator:true,
    build({rng}){const {s,c,n,introScore}=setup(rng),low=score(s,c,n),high=score(s,c,n+1);
      const budget=rng.pick([low,low+rng.int(1,Math.min(50,high-low-1)),high-1]);
      return {graph,params:{s,c,n,budget},stem:intro+" "+introScore+" Each largest-disk move adds a fixed but unknown score "+M("c")+". Rule: "+M(rec)+". The score for two disks is "+N(score(s,c,2))+".",parts:[
        P("Find the bonus "+M("c")+".",1,ans.int(c),"Subtract twice the score for one disk from the score for two disks."),
        P("Use induction to prove that "+M("T_{n}=\\left("+s+"+c\\right)2^{n-1}-c")+" for every positive integer "+M("n")+".",4,answer,...proof(s,c)),
        P("Find the largest stack whose score is no more than "+N(budget)+".",2,ans.int(n),
          "The formula is increasing. You can compare the next stack sizes using the formula, or solve its inequality for "+M("n")+".",
          "A stack of "+N(n)+" scores "+N(low)+", while the next larger stack scores "+N(high)+".")
      ]};}});
})(typeof window==="undefined"?globalThis:window);
