(() => {
 const spans=[
  [['menu','5','5','3'],'Open Inverse Normal.'],
  [['0','dot','8','tab'],'Enter the left area 0.80.'],
  [['0','tab'],'The standard normal mean is 0.'],
  [['1','enter','enter'],'Its standard deviation is 1.']
 ];
 const labels={menu:'Menu',tab:'Tab',dot:'.',enter:'Enter'};
 window.QB_EXPLAINERS.lessons.S11={
 title:'Standardizing normal values and finding unknown parameters',duration: 281.5,board:'pen',
 audio: {status:'ready', clipDirectory:'audio/s11/', clips:{'S11-01':'S11-01.mp3','S11-02':'S11-02.mp3','S11-03':'S11-03.mp3','S11-04':'S11-04.mp3','S11-05':'S11-05.mp3','S11-07':'S11-07.mp3','S11-08':'S11-08.mp3','S11-09':'S11-09.mp3'}},
 calculators:{standard:{kind:'normal-distribution',inverse:true,
  replay:spans.flatMap(([keys])=>keys).map((key,i)=>[[2.5,2.6,2.7,4,6.5,6.8,7,8,8.3,9.2,10,11.3,11.9][i],key]) // FAL-1886: keys follow the George narration in S11-08
 ,
  steps:spans.map(([keys,tip])=>[...keys.map(k=>labels[k]??k),tip]),
  path:'../calculator-skills/inverse-normal/index.html?mode=try&p=.8&mean=0&sd=1&tail=left'}},
 beats:[
  {id:'S11-01',at:0,voiceEnd:19.6,name:'Same score, different position',heading:'Is 70 a good score?',mark:'HOOK',
   visual:'stats-standard-hook',diagramEnd:18,lines:[],write:[],
   spoken:'You score seventy on two tests. On the first test, the average is seventy. On the second, it is sixty, and the standard deviation is ten. Your score looks the same on paper. On a common scale, you are right at the centre on one test and one standard deviation above it on the other.'},
  {id:'S11-02',at:23.1,voiceEnd:47.2,name:'Translate a score into standard deviations',heading:'Measure from the mean.',mark:'METHOD',
   visual:'stats-normal-scale',diagramEnd:20,
   lines:[['m','z=\\dfrac{x-\\mu}{\\sigma}'],['m','Z\\sim\\mathrm N(0,1)'],['m','x-\\mu=z\\sigma']],write:[[2.5,8.1],[10.6,7.9],[18.5,12]],
   spoken:'Subtract the mean, then divide by the standard deviation. That tells you how many standard deviations the value lies from the mean, with a minus sign if it lies below. The standard normal has mean zero and standard deviation one. Given an area, Inverse Normal on that scale gives z. Multiplying back by sigma gives the signed distance in the original units.'},
  {id:'S11-03',at:57.1,voiceEnd:85.2,name:'Turn two tail probabilities into two equations',heading:'Two cutoffs. Two equations.',mark:'WORKED EXAMPLE',
   visual:'stats-standard-pair',diagramEnd:43,
   lines:[['m','P(X<120)=0.20'],['m','P(X>162)=0.10'],['m','120-\\mu\\approx-0.841621\\sigma'],['m','162-\\mu\\approx1.281552\\sigma']],write:[[4.4,8.8],[13.2,8.3],[21.5,13],[35,13]],
   spoken:'The masses of bars from a bakery are normally distributed. Twenty percent weigh less than one hundred twenty grams. Inverse Normal at left area zero point two gives a negative z. Ten percent weigh more than one hundred sixty-two grams. Now use left area zero point nine; the z is positive. Write each mass minus the unknown mean as its own z times the same unknown standard deviation.'},
  {id:'S11-04',at:108.6,voiceEnd:130.2,name:'Subtract to eliminate the mean',heading:'Subtract to find the spread.',mark:'WORKED EXAMPLE',
   lines:[['m','42\\approx(1.281552+0.841621)\\sigma'],['m','\\sigma\\approx\\dfrac{42}{2.123173}\\approx19.8\\ \\mathrm{g}'],['m','\\mu\\approx162-1.281552\\sigma\\approx137\\ \\mathrm g']],write:[[2.5,9.1],[11.6,7.2],[18.8,11]],
   spoken:'Subtract the equation for the lighter bar from the one for the heavier bar. The means cancel. The two cutoffs are forty-two grams apart, and a little over two standard deviations apart. Divide to get sigma. Use the unrounded result in either equation to recover the mean. It lies between the cutoffs, as the two z signs predict.'},
  {id:'S11-05',at:141.9,voiceEnd:157.9,name:'Your turn: find a missing spread',heading:'How wide is this bell curve?',mark:'YOUR TURN',
   visual:'stats-standard-try',diagramEnd:16,
   lines:[['m','\\mu=50,\\quad P(X>60)=0.20'],['m','\\sigma=\\,?']],write:[[2.5,4.8],[7.3,7]],
   spoken:'This time the mean is fifty, and twenty percent of the observations lie above sixty. Find the standard deviation. Which area goes into Inverse Normal on the standard scale? What signed distance is sixty from the mean?'},
  {id:'S11-06',at:161.4,voiceEnd:161.4,name:'Think',heading:'Find the standard deviation.',mark:'PAUSE & SOLVE',
   visual:'stats-standard-pause',challenge:true,spoken:'',
   lines:[['m','\\mu=50,\\quad P(X>60)=0.20'],['m','\\sigma=\\,?']],write:[[0,1],[0,1]],
   hint:'The left area is 0.80. Then use the 10-unit distance from the mean.'},
  {id:'S11-07',at:201.4,voiceEnd:223.6,name:'Recover the original spread from z',heading:'Ten units is 0.8416 standard deviations.',mark:'SOLUTION',
   visual:'stats-standard-reveal',diagramEnd:26,
   lines:[['m','P(Z<z)=0.80'],['m','z\\approx0.841621'],['m','\\sigma=\\dfrac{60-50}{z}\\approx11.9']],write:[[2.5,6],[8.5,6.6],[15.1,14]],
   spoken:'The left area is eighty percent. On the standard normal, this gives z about zero point eight four one six. The original observation sits ten units to the right of the mean. Divide that distance by the unrounded z to find the size of one standard deviation. It is about eleven point nine in the original units.'},
  {id:'S11-08',at:234,voiceEnd:262,name:'TI-Nspire: find z with Inverse Normal',heading:'Use mean 0 and standard deviation 1.',mark:'TI-NSPIRE CALCULATOR',
   calculator:'standard',lines:[['m','\\sigma=\\dfrac{10}{\\mathrm{Ans}}']],write:[[14.3,11]],
   spoken:'Open Probability, Distributions, Inverse Normal. Use the left area zero point eight, mean zero, standard deviation one. The calculator gives the standardized cutoff. Divide ten by Ans to avoid rounding z. For the bakery problem, repeat with left areas zero point two and zero point nine. Keep those z values unrounded when you solve the two equations.'},
  {id:'S11-09',at:265.5,voiceEnd:277.9,name:'Check the sign and units',heading:'Left area → z → original units.',mark:'KEEP THIS',
   lines:[['m','x-\\mu=z\\sigma']],write:[[2.5,10]],
   spoken:'Get z from the left area. Write the signed distance in the original units, then solve. Check that the sign of z agrees with the side of the mean, and that your standard deviation is positive.'}
 ]};
})();
