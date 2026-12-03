(() => {
 const replay=(cdf)=>{
   const spans=[
    [['menu','5','5',cdf?'e':'d'],'Open Binomial '+(cdf?'Cdf.':'Pdf.')],
    [['1','0','tab'],'Set 10 trials.'],
    [['0','dot','2','5','tab'],'Set probability 0.25.'],
    [cdf?['1','tab','1','0']:['0'],cdf?'Use inclusive bounds 1 to 10.':'Use the exact outcome 0.'],
    [['enter','enter'],'Insert, then calculate.']
   ];
   const labels={menu:'Menu',tab:'Tab',d:'D',e:'E',dot:'.',enter:'Enter'};
   return {kind:'binomial-distribution',cdf,replay:spans.flatMap(([keys])=>keys).map((key,i)=>[2+i*1.14,key]),
    steps:spans.map(([keys,tip])=>[...keys.map(k=>labels[k]??k),tip]),
    path:cdf?'../calculator-skills/binomial/index.html?mode=try&n=10&p=0.25&event=ge&k=1':'../calculator-skills/binomial-pdf/index.html?mode=try&n=10&p=0.25&k=0'};
 };
 window.QB_EXPLAINERS.lessons.S09={
 title:'Binomial probabilities and cumulative bounds',duration:356,board:'pen',
 audio:{status:'pending',clipDirectory:'audio/s09/',clips:{}},
 calculators:{pdf:replay(false),cdf:replay(true)},
 beats:[
  {id:'S09-01',at:0,voiceEnd:26,name:'Count successes across repeated trials',heading:'How many guesses could land?',mark:'HOOK',
   visual:'stats-binomial-quiz',diagramEnd:21,lines:[],write:[],
   spoken:'Guess on a single question and you can work out the chance right away. Guess across ten questions and you might want exactly two correct, or at least one. The binomial model organizes the different counts without listing every possible answer sheet.'},
  {id:'S09-02',at:32,voiceEnd:72,name:'Check the binomial conditions and the wording',heading:'Fixed trials. Same chance each time.',mark:'METHOD',
   visual:'stats-binomial-positions',diagramEnd:28,
   lines:[['m','P(X=r)=\\binom nr p^r(1-p)^{n-r}'],['m','\\mathrm E(X)=np,\\quad\\operatorname{Var}(X)=np(1-p)'],
    ['m','P(X<4)=P(X\\leq3)']],write:[[2,13],[17,12],[30,10]],
   spoken:'Check four things: a fixed number of trials, two outcomes per trial, independent trials, and the same success probability every time. For exactly r successes, choose their positions. Each success contributes p and each failure one minus p. The mean is n p and the variance is n p times one minus p. Counts are integers, so less than four is at most three.'},
  {id:'S09-03',at:84,voiceEnd:136,name:'Compare exactly two and at least three',heading:'Exactly one bar, or a range?',mark:'WORKED EXAMPLE',
   visual:'stats-binomial-train',diagramEnd:42,
   lines:[['m','X\\sim\\mathrm B(12,0.15),\\quad\\mathrm E(X)=1.8'],
    ['m','P(X=2)=\\binom{12}{2}(0.15)^2(0.85)^{10}\\approx0.292'],
    ['m','P(X\\geq3)=1-P(X\\leq2)\\approx0.264']],write:[[3,12],[16,15],[33,13]],
   spoken:'On each of twelve independent journeys, the train is late with probability zero point one five. The expected number of late journeys is one point eight. For exactly two, use twelve choose two, zero point one five squared, and zero point eight five to the power ten. This is about zero point two nine two. At least three includes three through twelve. It’s one minus the probability of at most two: about zero point two six four.'},
  {id:'S09-04',at:148,voiceEnd:171,name:'Your turn: at least one correct guess',heading:'Which outcome is left out?',mark:'YOUR TURN',
   visual:'stats-binomial-try',diagramEnd:14,
   lines:[['m','X\\sim\\mathrm B(10,\\tfrac14)'],['m','P(X\\geq1)=\\,?']],write:[[2,9],[12,8]],
   spoken:'Ten questions each have four options, with one correct option. The guesses are independent. Find the probability of at least one correct answer. You could add ten bars, but notice the one bar that isn’t part of the event.'},
  {id:'S09-05',at:174,voiceEnd:174,name:'Think',heading:'What is the opposite of at least one?',mark:'PAUSE & SOLVE',
   visual:'stats-binomial-pause',
   lines:[['m','X\\sim\\mathrm B(10,\\tfrac14)'],['m','P(X\\geq1)=\\,?']],write:[[0,1],[0,1]],
   hint:'Start with the chance of no correct answers. Every one of the ten guesses must be wrong.',challenge:true,spoken:''},
  {id:'S09-06',at:214,voiceEnd:247,name:'Take the complement',heading:'Remove the all-wrong outcome.',mark:'SOLUTION',
   visual:'stats-binomial-tail',diagramEnd:23,
   lines:[['m','P(X=0)=(\\tfrac34)^{10}'],['m','P(X\\geq1)=1-(\\tfrac34)^{10}\\approx0.944']],write:[[3,13],[17,13]],
   spoken:'All ten answers are wrong with probability three quarters to the tenth power, about zero point zero five six three. Subtract that from one: at least one is about zero point nine four four. That doesn’t tell us getting a high mark by guessing is likely.'},
  {id:'S09-07',at:257,voiceEnd:279,name:'TI-Nspire: Binomial PDF for one count',heading:'PDF: exactly zero correct.',mark:'TI-NSPIRE CALCULATOR',calculator:'pdf',
   lines:[['m','P(X=0)\\approx0.0563']],write:[[18,8]],
   spoken:'For one exact count, choose Binomial Pdf under Probability and Distributions. Enter ten trials, success probability zero point two five, and X Value zero. Press Enter to insert, then Enter to calculate.'},
  {id:'S09-08',at:288,voiceEnd:320,name:'TI-Nspire: Binomial CDF for a range',heading:'CDF: from one through ten.',mark:'TI-NSPIRE CALCULATOR',calculator:'cdf',
   lines:[['m','P(1\\leq X\\leq10)\\approx0.944']],write:[[20,10]],
   spoken:'For the full range, choose Binomial Cdf. Keep the same ten trials and probability. Enter lower bound one and upper bound ten. Both bounds are included. This agrees with the complement. In the train example, use the same menu with twelve trials, zero point one five, lower three and upper twelve.'},
  {id:'S09-09',at:331,voiceEnd:350,name:'Match the calculator tool to the event',heading:'Write the event before pressing buttons.',mark:'KEEP THIS',
   visual:'stats-binomial-summary',diagramEnd:1,lines:[],write:[],
   spoken:'Make sure it’s binomial. Identify n and p, write the integer bounds, then choose the calculator tool. Exactly one count uses PDF. An inclusive range uses CDF. Sometimes the complement is the quickest path.'}
 ]};
})();
