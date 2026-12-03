(() => {
 const replay=(p,lo,hi,event,k,times)=>{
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
   replay:groups.flatMap(([keys])=>keys).map((key,i)=>[times[i],key]),
   steps:groups.map(([keys,tip])=>[...keys.map(k=>labels[k]??k),tip]),
   path:'../calculator-skills/binomial/index.html?mode=try&n=10&p='+p+'&event='+event+'&k='+k};
 };
 window.QB_EXPLAINERS.lessons.S22={
  title:'Critical regions, Type I and Type II errors, and power',duration: 261,board:'pen',
  audio: {status:'ready', clipDirectory:'audio/s22/', clips:{'S22-01':'S22-01.mp3','S22-02':'S22-02.mp3','S22-03':'S22-03.mp3','S22-04':'S22-04.mp3','S22-06':'S22-06.mp3','S22-07':'S22-07.mp3','S22-08':'S22-08.mp3','S22-09':'S22-09.mp3'}},
  calculators:{alpha:replay(0.2,5,10,'ge',5,[2.5,2.6,2.7,2.8,3.5,3.9,4.3,4.7,4.8,5,5.9,7.3,7.5,7.8,8.1,9.2,12.5]),beta:replay(0.5,0,4,'le',4,[2.5,2.6,2.7,2.8,3,3.6,4.3,4.9,5.1,5.3,5.9,7,7.5,7.9,8.4,8.9])},
  beats:[
   {id:'S22-01',at:0,voiceEnd:19.8,name:'One cutoff, two ways to get it wrong',heading:'How sensitive should the alarm be?',mark:'HOOK',
    visual:'stats-critical-overlay',diagramEnd:24,lines:[],write:[],
    spoken:'A production line checks ten items at a time. Set the alarm too low and a sound process gets stopped. Set it too high and a real fault can get through. The number of defects can look similar in both situations. The cutoff is the same; what changes is the distribution on the other side of it.'},
   {id:'S22-02',at:27.5,voiceEnd:58,name:'Critical region, two errors and power',heading:'Which distribution are you in?',mark:'METHOD',
    lines:[['m','\\alpha=P_{H_0}(\\text{reject }H_0)'],['m','\\beta=P_{p=p_1}(\\text{do not reject }H_0)'],['m','\\text{Power}=1-\\beta']],write:[[5,7.8],[12.8,8.4],[21.2,11]],
    spoken:'The critical region contains the outcomes that make us reject the null. Type I error means rejecting a true null. The significance level caps that probability. Type II error means not rejecting a false null, and its probability is beta for a specified alternative. Power is the probability of detecting that alternative: one minus beta. For an upper-tail test, use the smallest whole-number cutoff that stays within the significance level.'},
   {id:'S22-03',at:63.2,voiceEnd:93.4,name:'Choose the five-percent critical region',heading:'Four is too low. Five works.',mark:'WORKED EXAMPLE',
    visual:'stats-critical-null',diagramEnd:25,
    lines:[['m','H_0:p=0.2, \\quad H_1:p>0.2'],['m','P_{0.2}(X\\geq4)\\approx0.1209'],['m','P_{0.2}(X\\geq5)\\approx0.0328'],['m','\\text{Reject }H_0\\text{ if }X\\geq5.']],write:[[2.5,6.5],[9,7.8],[16.8,6.6],[23.4,11]],
    spoken:'Suppose each of ten independent trials has probability point two under the null. We are testing for an increase, so look to the right. Four or more occurs about twelve point one percent of the time under the null. That is too large for a five-percent test. Five or more occurs about three point three percent of the time. Reject at five or more. The actual Type I error is that smaller tail. The bars are discrete, so we cannot always land on exactly five percent.'},
   {id:'S22-04',at:101.1,voiceEnd:115.1,name:'Your turn: choose the counts for a missed change',heading:'The cutoff stays at five.',mark:'YOUR TURN',
    lines:[['m','p=0.5,\\qquad \\text{reject if }X\\geq5'],['m','\\beta=?\\qquad \\text{Power}=?']],write:[[2.5,4.8],[7.3,7]],
    spoken:'Suppose the real success probability has risen to point five. Keep the same cutoff. Find the probability that the test misses the change, then find its power. Which counts would make you leave the null in place?'},
   {id:'S22-05',at:118.9,voiceEnd:118.9,name:'Think',heading:'Keep the rule. Change the model.',mark:'PAUSE & SOLVE',
    lines:[['m','p=0.5,\\qquad \\text{reject if }X\\geq5'],['m','\\beta=?\\qquad \\text{Power}=?']],write:[[0,1],[0,1]],
    hint:'Five is in the rejection region. Use the other whole-number counts with p = 0.5.',challenge:true,spoken:''},
   {id:'S22-06',at:158.9,voiceEnd:182.1,name:'Calculate beta and power under the alternative',heading:'A miss means zero through four.',mark:'SOLUTION',
    visual:'stats-critical-alt',diagramEnd:25,
    lines:[['m','X\\sim\\mathrm B(10,0.5)'],['m','\\beta=P_{0.5}(X\\leq4)\\approx0.377'],['m','1-\\beta\\approx0.623']],write:[[4,6],[10,7.8],[17.8,11]],
    spoken:'Zero through four means we do not reject. Under the new binomial model with probability point five, those bars total about zero point three seven seven. That is beta. The rest, about zero point six two three, is the power against this particular alternative. The two errors use different models and different sides of the same cutoff.'},
   {id:'S22-07',at:191.2,voiceEnd:207.3,name:'TI-Nspire: null rejection probability',heading:'Type I: use p = 0.2.',mark:'TI-NSPIRE CALCULATOR',calculator:'alpha',
    lines:[['m','P_{0.2}(5\\leq X\\leq10)']],write:[[12.5,6]],
    spoken:'Open Binomial C D F. Use ten trials, probability point two, and inclusive bounds five and ten. This is the chance of rejecting when the null is true. Read about zero point zero three two eight.'},
   {id:'S22-08',at:213.2,voiceEnd:226.9,name:'TI-Nspire: alternative non-rejection probability',heading:'Type II: use p = 0.5.',mark:'TI-NSPIRE CALCULATOR',calculator:'beta',
    lines:[['m','P_{0.5}(0\\leq X\\leq4)']],write:[[8.9,6]],
    spoken:'Open the same Binomial C D F. Change the probability to point five and use bounds zero and four. This is beta, not power. Subtract the result from one to get power.'},
   {id:'S22-09',at:231.6,voiceEnd:257.5,name:'Choose the model that matches the data',heading:'Same logic. Choose the right model.',mark:'KEEP THIS',lines:[],write:[],
    spoken:'For a count over time, consider Poisson. For a mean, use z if population variance is known, or t if it must be estimated. For matched pairs, run a one-sample t-test on the differences. For correlation, use the significance test for paired measurements. In every case, decide what would count as rejection before computing the two error probabilities.'}
  ]};
})();
