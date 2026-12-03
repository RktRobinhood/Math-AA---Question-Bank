(() => {
 const keyFor={'(':'lparen',')':'rparen',',':'comma','.':'dot','−':'minus'};
 const make=(groups,path)=>{
   const replay=[];let t=2;
   for(const [keys] of groups){
     for(const ch of keys){replay.push([t,ch==='Enter'?'enter':keyFor[ch]??ch]);t+=.63;}
     t+=2.2;
   }
   return {kind:'poisson-command',replay,steps:groups.map(([keys,tip])=>[...keys,tip]),path};
 };
 window.QB_EXPLAINERS.lessons.S21={
  title:'Poisson distribution and count models',duration:337,board:'pen',
  audio:{status:'pending',clipDirectory:'audio/s21/',clips:{}},
  calculators:{
   cdf:make([['1−'.split(''),'Start with one minus.'],['poisscdf('.split(''),'Type Poisson Cdf.'],['4,0,2)'.split(''),'Use mean 4 and counts 0 to 2.'],[['Enter'],'Evaluate the whole expression.']],
    '../calculator-skills/poisson/index.html?mode=try&lambda=4&event=ge&a=3'),
   pdf:make([['poisspdf('.split(''),'Type Poisson Pdf.'],['3.2,4)'.split(''),'Use mean 3.2 and exactly 4.'],[['Enter'],'Read the probability for one count.']],
    '../calculator-skills/poisson/index.html?mode=try&lambda=3.2&event=pmf&a=4')
  },
  beats:[
   {id:'S21-01',at:0,voiceEnd:26,name:'Count arrivals in equal windows',heading:'Same time window. Different counts.',mark:'HOOK',
    visual:'stats-poisson-arrivals',diagramEnd:21,lines:[],write:[],
    spoken:'A help desk is open for three equal ten-minute windows. One is quiet, the next is busy, and the next might have nobody. There is no fixed number of trials. We are counting events in time, not counting correct answers on a quiz.'},
   {id:'S21-02',at:35,voiceEnd:76,name:'Match the mean to the counting interval',heading:'Lambda belongs to the interval.',mark:'METHOD',
    lines:[['m','X\\sim\\operatorname{Po}(\\lambda)'],['m','P(X=k)=\\dfrac{e^{-\\lambda}\\lambda^k}{k!}'],['m','\\mathrm E(X)=\\operatorname{Var}(X)=\\lambda']],write:[[3,8],[14,14],[32,11]],
    spoken:'Lambda is the expected count in the chosen interval, not a probability. It is also the variance. Poisson can be a sensible model when events occur independently and at a constant average rate. Double the interval length and the mean doubles. If two Poisson counts are independent, their sum is Poisson with the two means added. A fixed number of independent yes-or-no trials instead suggests binomial.'},
   {id:'S21-03',at:87,voiceEnd:121,name:'Scale the rate and use the complement of zero',heading:'Three windows give three times the mean.',mark:'WORKED EXAMPLE',
    visual:'stats-poisson-scaling',diagramEnd:18,
    lines:[['m','\\lambda_{30}=3(3.2)=9.6'],['m','P(X_{10}=0)=e^{-3.2}\\approx0.0408'],['m','P(X_{10}\\geq1)=1-e^{-3.2}\\approx0.959']],write:[[3,9],[13,11],[26,12]],
    spoken:'Suppose the desk averages three point two arrivals in ten minutes. In thirty minutes, the mean is nine point six. But if we ask for no arrivals in ten minutes, use three point two. In the Poisson formula the power of lambda is zero and zero factorial is one. That leaves e to the negative three point two. At least one means everything except zero, so subtract that from one.'},
   {id:'S21-04',at:132,voiceEnd:152,name:'Your turn: translate at least three',heading:'Use the time the question asks about.',mark:'YOUR TURN',
    lines:[['t','2 arrivals on average per 5 minutes'],['m','P(X_{10}\\geq3)=?']],write:[[1,8],[10,7]],
    spoken:'A bus stop averages two arrivals every five minutes. Find the probability of at least three in ten minutes. First find the mean for ten minutes. Then decide which whole-number counts belong to the complement.'},
   {id:'S21-05',at:156,voiceEnd:156,name:'Think',heading:'At least three includes three.',mark:'PAUSE & SOLVE',
    lines:[['t','2 arrivals on average per 5 minutes'],['m','P(X_{10}\\geq3)=?']],write:[[0,1],[0,1]],
    hint:'Add the means for the two five-minute windows. The complement includes counts 0, 1 and 2.',challenge:true,spoken:''},
   {id:'S21-06',at:196,voiceEnd:234,name:'Subtract the bars for zero, one and two',heading:'Stop at two, not three.',mark:'SOLUTION',
    visual:'stats-poisson-tail',diagramEnd:20,
    lines:[['m','X_{10}\\sim\\operatorname{Po}(4)'],['m','P(X_{10}\\geq3)=1-e^{-4}\\left(1+4+\\dfrac{4^2}{2!}\\right)'],['m','P(X_{10}\\geq3)\\approx0.762']],write:[[2,9],[12,13],[27,8]],
    spoken:'Ten minutes is two five-minute windows, so the mean is four. Zero, one and two contribute e to the negative four times one, four and eight. Those are the only counts to subtract. The total on that side is about zero point two three eight. The answer is about zero point seven six two. Notice the bar at three belongs to our answer, not the complement.'},
   {id:'S21-07',at:245,voiceEnd:275,name:'TI-Nspire: evaluate the complement in one entry',heading:'Enter the whole complement.',mark:'TI-NSPIRE CALCULATOR',calculator:'cdf',
    lines:[['m','1-P(X_{10}\\leq2)\\approx0.762']],write:[[23,8]],
    spoken:'On a Calculator page, type one minus, then poiss C D F. In the brackets enter four, zero, two, then close the brackets. Four is the mean. Zero to two are the inclusive counts you do not want. Press Enter once to evaluate the whole command.'},
   {id:'S21-08',at:280,voiceEnd:305,name:'TI-Nspire: evaluate one exact count',heading:'One count means Pdf.',mark:'TI-NSPIRE CALCULATOR',calculator:'pdf',
    lines:[['m','P(X_{10}=4)\\approx0.178']],write:[[18,8]],
    spoken:'Back at the help desk, suppose we want exactly four arrivals in ten minutes. Type poiss P D F. In brackets enter three point two, then four. The first number is the mean; the second is the one count. The answer is about zero point one seven eight.'},
   {id:'S21-09',at:315,voiceEnd:331,name:'Decide the time window before choosing a command',heading:'Interval first. Wording second.',mark:'KEEP THIS',lines:[],write:[],
    spoken:'Check whether a constant rate and independence make sense. Use the mean for the interval actually asked for. Then translate exactly, at least, or more than into whole-number counts before you type anything.'}
  ]};
})();
