(() => {
 const replay=(p,lo,hi,event,k)=>{
  const digits=String(p).split('').map(x=>x==='.'?'dot':x);
  const groups=[
   [['menu','5','5','e'],'Open Binomial Cdf.'],
   [['1','0','tab'],'Enter 10 trials.'],
   [[...digits,'tab'],'Use p = '+p+'.'],
   [[...String(lo),'tab',...String(hi)],'Use inclusive bounds '+lo+' to '+hi+'.'],
   [['enter','enter'],'Insert the expression, then evaluate.']
  ];
  const labels={menu:'Menu',tab:'Tab',e:'E',dot:'.',enter:'Enter'};
  return {kind:'binomial-distribution',cdf:true,
   replay:groups.flatMap(([keys])=>keys).map((key,i)=>[2+i*1.12,key]),
   steps:groups.map(([keys,tip])=>[...keys.map(k=>labels[k]??k),tip]),
   path:'../calculator-skills/binomial/index.html?mode=try&n=10&p='+p+'&event='+event+'&k='+k};
 };
 window.QB_EXPLAINERS.lessons.S22={
  title:'Critical regions, Type I and Type II errors, and power',duration:355,board:'pen',
  audio:{status:'pending',clipDirectory:'audio/s22/',clips:{}},
  calculators:{alpha:replay(0.2,5,10,'ge',5),beta:replay(0.5,0,4,'le',4)},
  beats:[
   {id:'S22-01',at:0,voiceEnd:25,name:'One cutoff, two ways to get it wrong',heading:'How sensitive should the alarm be?',mark:'HOOK',
    visual:'stats-critical-overlay',diagramEnd:24,lines:[],write:[],
    spoken:'A production line checks ten items at a time. Set the alarm too low and a sound process gets stopped. Set it too high and a real fault can get through. The number of defects can look similar in both situations. The cutoff is the same; what changes is the distribution on the other side of it.'},
   {id:'S22-02',at:33,voiceEnd:77,name:'Critical region, two errors and power',heading:'Which distribution are you in?',mark:'METHOD',
    lines:[['m','\\alpha=P_{H_0}(\\text{reject }H_0)'],['m','\\beta=P_{p=p_1}(\\text{do not reject }H_0)'],['m','\\text{Power}=1-\\beta']],write:[[2,13],[17,14],[34,11]],
    spoken:'The critical region contains the outcomes that make us reject the null. Type I error means rejecting a true null. The significance level caps that probability. Type II error means not rejecting a false null, and its probability is beta for a specified alternative. Power is the probability of detecting that alternative: one minus beta. For an upper-tail test, use the smallest whole-number cutoff that stays within the significance level.'},
   {id:'S22-03',at:89,voiceEnd:142,name:'Choose the five-percent critical region',heading:'Four is too low. Five works.',mark:'WORKED EXAMPLE',
    visual:'stats-critical-null',diagramEnd:25,
    lines:[['m','H_0:p=0.2, \\quad H_1:p>0.2'],['m','P_{0.2}(X\\geq4)\\approx0.1209'],['m','P_{0.2}(X\\geq5)\\approx0.0328'],['m','\\text{Reject }H_0\\text{ if }X\\geq5.']],write:[[2,10],[14,11],[27,11],[41,11]],
    spoken:'Suppose each of ten independent trials has probability point two under the null. We are testing for an increase, so look to the right. Four or more occurs about twelve point one percent of the time under the null. That is too large for a five-percent test. Five or more occurs about three point three percent of the time. Reject at five or more. The actual Type I error is that smaller tail. The bars are discrete, so we cannot always land on exactly five percent.'},
   {id:'S22-04',at:151,voiceEnd:170,name:'Your turn: choose the counts for a missed change',heading:'The cutoff stays at five.',mark:'YOUR TURN',
    lines:[['m','p=0.5,\\qquad \\text{reject if }X\\geq5'],['m','\\beta=?\\qquad \\text{Power}=?']],write:[[1,8],[10,7]],
    spoken:'Suppose the real success probability has risen to point five. Keep the same cutoff. Find the probability that the test misses the change, then find its power. Which counts would make you leave the null in place?'},
   {id:'S22-05',at:175,voiceEnd:175,name:'Think',heading:'Keep the rule. Change the model.',mark:'PAUSE & SOLVE',
    lines:[['m','p=0.5,\\qquad \\text{reject if }X\\geq5'],['m','\\beta=?\\qquad \\text{Power}=?']],write:[[0,1],[0,1]],
    hint:'Five is in the rejection region. Use the other whole-number counts with p = 0.5.',challenge:true,spoken:''},
   {id:'S22-06',at:215,voiceEnd:253,name:'Calculate beta and power under the alternative',heading:'A miss means zero through four.',mark:'SOLUTION',
    visual:'stats-critical-alt',diagramEnd:25,
    lines:[['m','X\\sim\\mathrm B(10,0.5)'],['m','\\beta=P_{0.5}(X\\leq4)\\approx0.377'],['m','1-\\beta\\approx0.623']],write:[[2,10],[13,13],[29,11]],
    spoken:'Zero through four means we do not reject. Under the new binomial model with probability point five, those bars total about zero point three seven seven. That is beta. The rest, about zero point six two three, is the power against this particular alternative. The two errors use different models and different sides of the same cutoff.'},
   {id:'S22-07',at:267,voiceEnd:289,name:'TI-Nspire: null rejection probability',heading:'Type I: use p = 0.2.',mark:'TI-NSPIRE CALCULATOR',calculator:'alpha',
    lines:[['m','P_{0.2}(5\\leq X\\leq10)']],write:[[20,6]],
    spoken:'Open Binomial C D F. Use ten trials, probability point two, and inclusive bounds five and ten. This is the chance of rejecting when the null is true. Read about zero point zero three two eight.'},
   {id:'S22-08',at:300,voiceEnd:321,name:'TI-Nspire: alternative non-rejection probability',heading:'Type II: use p = 0.5.',mark:'TI-NSPIRE CALCULATOR',calculator:'beta',
    lines:[['m','P_{0.5}(0\\leq X\\leq4)']],write:[[20,6]],
    spoken:'Open the same Binomial C D F. Change the probability to point five and use bounds zero and four. This is beta, not power. Subtract the result from one to get power.'},
   {id:'S22-09',at:331,voiceEnd:349,name:'Choose the model that matches the data',heading:'Same logic. Choose the right model.',mark:'KEEP THIS',lines:[],write:[],
    spoken:'For a count over time, consider Poisson. For a mean, use z if population variance is known, or t if it must be estimated. For matched pairs, run a one-sample t-test on the differences. For correlation, use the significance test for paired measurements. In every case, decide what would count as rejection before computing the two error probabilities.'}
  ]};
})();
