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
  const intro="In a game, a stack of disks is moved between three pegs. To move a stack of "+M("n+1")+" disks, the top "+M("n")+" disks are moved to the spare peg, then the largest disk is moved to the goal peg, and then the "+M("n")+" disks are moved to the goal peg.";
  const rec="T_{n+1}=2T_{n}+c";
  const score=(s,c,n)=>(s+c)*2**(n-1)-c;
  const formula=(s,c,v)=>"T_{"+v+"}="+(s+c)+"\\times2^{"+v+"-1}-"+c;
  const answer=ans.self("Show the base case, assume that the formula is true for "+M("n=k")+", use the rule to show that it is true for "+M("n=k+1")+", and write a conclusion for all positive integers.");
  function proof(s,c){return [
    "Base case: at "+M("n=1")+", the formula gives "+N(s)+", the stated starting score.",
    "Assume "+M(formula(s,c,"k"))+" for some positive integer "+M("k")+".",
    "The rule gives "+M("T_{k+1}=2\\left("+(s+c)+"\\times2^{k-1}-"+c+"\\right)+"+c)+".",
    "Simplifying gives "+M("T_{k+1}="+(s+c)+"\\times2^{k}-"+c)+", exactly the required formula for "+M("k+1")+".",
    "By induction, the formula holds for all positive integers "+M("n")+"."
  ];}
  function setup(rng){
    const s=rng.int(1,5),c=rng.int(2,9),n=rng.int(9,15);
    const introScore="Let "+M("T_{n}")+" be the number of points scored for moving a stack of "+M("n")+" disks. Moving a stack of one disk scores "+N(s)+(s===1?" point.":" points.");
    return {s,c,n,introScore};
  }
  register({...core,unknown:"identify-the-start-and-next-case",title:"Three pegs: the base case and the next case",levels:[1],calculator:false,
    build({rng}){const {s,c,introScore}=setup(rng);return {graph,params:{s,c},stem:intro+" "+introScore+" In a larger stack, moving the largest disk adds "+N(c)+" points, so "+M(rec)+", where "+M("c="+c)+".",parts:[
      P("Write down the value of "+M("T_{1}")+".",1,ans.int(s),"This is the score for one disk. It is the base case of the rule."),
      P("Find the value of "+M("T_{2}")+".",1,ans.int(score(s,c,2)),"Double the score for one disk and add the points for moving the largest disk.")
    ]};}});
  register({...core,unknown:"reverse-the-recursive-step",title:"Three pegs: reverse the rule between cases",levels:[2],calculator:false,
    build({rng}){const {s,c}=setup(rng);return {graph,params:{s,c},stem:intro+" Moving the largest disk scores "+N(c)+" points, and each move of the smaller stack is scored in the same way. Moving a stack of four disks scores "+N(score(s,c,4))+" points in total.",parts:[
      P("Find the score for a stack of three disks.",2,ans.int(score(s,c,3)),"The score for four disks counts two stacks of three plus the largest disk. Subtract the points for the largest disk before dividing by two."),
      P("Find the score for a stack of one disk.",2,ans.int(s),"Reverse the same step twice more. This gives a score of "+N(s)+" for one disk.")
    ]};}});
  register({...core,unknown:"prove-the-total-score",title:"Three pegs: prove the score by induction",levels:[3],calculator:false,
    build({rng}){const {s,c,introScore}=setup(rng);return {graph,params:{s,c},stem:intro+" "+introScore+" In a larger stack, moving the largest disk adds "+N(c)+" points, so "+M(rec)+", where "+M("c="+c)+".",parts:[
      P("A student writes the formula "+M("W_{n}="+(s+c)+"\\times2^{n}-"+c)+" for the score. Find the score that this formula gives for a stack of one disk.",1,ans.int(2*s+c),
        "At "+M("n=1")+", "+M("W_{1}="+(s+c)+"\\times2-"+c+"="+(2*s+c))+". The actual score for one disk is "+N(s)+", so the student's formula fails the base case.",
        "The student's formula still satisfies the rule for "+M("T_{n+1}")+". Checking only the inductive step would not show the mistake."),
      P("Use mathematical induction to prove that "+M(formula(s,c,"n"))+" for all positive integers "+M("n")+".",4,answer,...proof(s,c))
    ]};}});
  // Scores and stack sizes are discrete, even when a calculator is allowed.
  register({...core,niceOk:true,unknown:"calibrate-prove-and-budget",title:"Three pegs: calibrate, prove and check the budget",levels:[4],calculator:true,
    build({rng}){const {s,c,n,introScore}=setup(rng),low=score(s,c,n),high=score(s,c,n+1);
      const budget=rng.pick([low,low+rng.int(1,Math.min(50,high-low-1)),high-1]);
      return {graph,params:{s,c,n,budget},stem:intro+" "+introScore+" In a larger stack, moving the largest disk adds "+M("c")+" points, so "+M(rec)+", where "+M("c")+" is a constant. The score for two disks is "+N(score(s,c,2))+".",parts:[
        P("Find the value of "+M("c")+".",1,ans.int(c),"Subtract twice the score for one disk from the score for two disks."),
        P("Use mathematical induction to prove that "+M("T_{n}=\\left("+s+"+c\\right)2^{n-1}-c")+" for all positive integers "+M("n")+".",4,answer,...proof(s,c)),
        P("Find the largest number of disks for which the score is at most "+N(budget)+".",2,ans.int(n),
          "The formula is increasing. You can use the formula to compare the scores for different values of "+M("n")+", or solve an inequality for "+M("n")+".",
          "A stack of "+N(n)+" scores "+N(low)+", while the next larger stack scores "+N(high)+".")
      ]};}});
})(typeof window==="undefined"?globalThis:window);
