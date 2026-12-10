(() => {
 const replay=(inverse)=>{
   const spans=[
    [['menu','5','5',inverse?'3':'2'],'Open '+(inverse?'Inverse Normal.':'Normal Cdf.')],
    [inverse?['0','dot','9','5','tab']:['8','5','tab','1','2','0','tab'],inverse?'Use left area 0.95.':'Enter 85 and 120.'],
    [['1','0','0','tab'],'Enter mean 100.'],
    [['1','5','enter','enter'],'Use standard deviation 15.']
   ];
   const labels={menu:'Menu',tab:'Tab',dot:'.',enter:'Enter'};
   return {kind:'normal-distribution',inverse,replay:spans.flatMap(([keys])=>keys).map((key,i)=>[(inverse // FAL-1886: keys follow the George narration in S10-08 / S10-07
    ?[2.5,2.6,2.7,2.8,3.7,3.9,4.1,4.5,5,5.8,6.1,6.4,6.7,7.4,8.5,11.5,12.1]
    :[2.5,2.6,2.7,4,6.5,6.8,7.1,8.3,8.6,8.9,9.2,10,10.2,10.5,10.7,11.5,11.9,12.4,13.8])[i],key]),
    steps:spans.map(([keys,tip])=>[...keys.map(k=>labels[k]??k),tip]),
    path:inverse?'../calculator-skills/inverse-normal/index.html?mode=try&p=.95&mean=100&sd=15&tail=left':'../calculator-skills/normal/index.html?mode=try&event=range&lower=85&upper=120&mean=100&sd=15'};
 };
 window.QB_EXPLAINERS.lessons.S10={
 title:'Normal distribution and inverse normal',duration: 247.8,board:'pen',
 audio: {status:'ready', clipDirectory:'audio/s10/', clips:{'S10-01':'S10-01.mp3','S10-02':'S10-02.mp3','S10-03':'S10-03.mp3','S10-04':'S10-04.mp3','S10-06':'S10-06.mp3','S10-07':'S10-07.mp3','S10-08':'S10-08.mp3','S10-09':'S10-09.mp3'}},
 calculators:{forward:replay(false),inverse:replay(true)},
 beats:[
  {id:'S10-01',at:0,voiceEnd:14.7,name:'Read area rather than height',heading:'Probability is the shaded area.',mark:'HOOK',
   visual:'stats-normal-area',diagramEnd:18,lines:[],write:[],
   spoken:'Think of a set of scores piled up around the middle. Fewer scores are far from that centre. A normal curve models that pattern. The chance of landing in a range is the area over the range, not the height of the curve at one score.'},
  {id:'S10-02',at:21.5,voiceEnd:49,name:'Translate mean and variance into calculator inputs',heading:'Use standard deviation in the calculator.',mark:'METHOD',
   visual:'stats-normal-scale',diagramEnd:30,
   lines:[['m','X\\sim\\mathrm N(\\mu,\\sigma^2)'],['m','\\sigma=\\sqrt{\\text{variance}}'],['m','P(X=\\mu)=0']],write:[[2.5,7.8],[10.3,6.9],[17.2,11]],
   spoken:'In the notation, mu is the mean and sigma squared is the variance. The calculator needs sigma, the standard deviation. Take the square root if you are given the variance. The whole area is one. Half lies on each side of the mean. One exact score has no width, and therefore no area. Normal Cdf takes bounds and gives an area. Inverse Normal takes an area and gives a boundary.'},
  {id:'S10-03',at:55,voiceEnd:75.2,name:'Shade the interval between two scores',heading:'Bounds first. Area second.',mark:'WORKED EXAMPLE',
   visual:'stats-normal-forward',diagramEnd:34,
   lines:[['m','X\\sim\\mathrm N(100,15^2)'],['m','P(85<X<120)\\approx0.750']],write:[[2.5,13],[15.9,13]],
   spoken:'The scores have mean one hundred and standard deviation fifteen. Mark eighty-five and one hundred twenty. Eighty-five is one standard deviation below the mean. The upper bound is a little more than one standard deviation above it. Shade between the bounds. We need the area of that whole band.'},
  {id:'S10-04',at:92.5,voiceEnd:103.4,name:'Your turn: find the top-five-percent cutoff',heading:'Where does the upper 5% begin?',mark:'YOUR TURN',
   visual:'stats-normal-try',diagramEnd:14,
   lines:[['m','P(X>k)=0.05'],['m','k=\\,?']],write:[[2.5,5.4],[7.9,6]],
   spoken:'Now find the cutoff for the top five percent. Shade the right tail first. Before opening Inverse Normal, work out what proportion lies to the left of the cutoff.'},
  {id:'S10-05',at:110,voiceEnd:110,name:'Think',heading:'Which area goes into Inverse Normal?',mark:'PAUSE & SOLVE',
   visual:'stats-normal-pause',
   lines:[['m','P(X>k)=0.05'],['m','k=\\,?']],write:[[0,1],[0,1]],
   hint:'The calculator’s left area is one minus the right-tail area.',challenge:true,spoken:''},
  {id:'S10-06',at:150,voiceEnd:173.3,name:'Convert the right tail to the left area',heading:'The left area is 0.95.',mark:'SOLUTION',
   visual:'stats-normal-reveal',diagramEnd:29,
   lines:[['m','P(X\\leq k)=1-0.05=0.95'],['m','k\\approx124.6728']],write:[[2.5,7.8],[10.3,12]],
   spoken:'Five percent lies to the right, so ninety-five percent lies to the left. Ask for the score at left area zero point nine five. The boundary is about one hundred twenty-four point seven. That is the continuous model’s cutoff. If the question asks about whole-number scores, use its rounding convention rather than rounding the boundary automatically.'},
  {id:'S10-07',at:182.5,voiceEnd:199.1,name:'TI-Nspire: Normal CDF from two bounds',heading:'Normal Cdf: bounds → area.',mark:'TI-NSPIRE CALCULATOR',calculator:'forward',
   lines:[['m','P(85<X<120)\\approx0.750']],write:[[14.2,9]],
   spoken:'Open Probability, Distributions, Normal Cdf. Enter lower bound eighty-five, upper bound one hundred twenty, mean one hundred and standard deviation fifteen. The calculator gives about zero point seven five zero.'},
  {id:'S10-08',at:209.2,voiceEnd:228.5,name:'TI-Nspire: Inverse Normal from left area',heading:'Inverse Normal: area → boundary.',mark:'TI-NSPIRE CALCULATOR',calculator:'inverse',
   lines:[['m','k\\approx124.6728']],write:[[13.1,10]],
   spoken:'Choose Inverse Normal. Enter the left area zero point nine five, mean one hundred and standard deviation fifteen. If your calculator offers a tail setting, select Left here. Don’t enter zero point zero five as a left area. That would fetch the other end of the distribution.'},
  {id:'S10-09',at:235.8,voiceEnd:244.3,name:'Make a sketch before entering values',heading:'Do you need an area or a boundary?',mark:'KEEP THIS',
   visual:'stats-normal-summary',diagramEnd:1,lines:[],write:[],
   spoken:'Draw the bell curve and shade the region you need. Check the tail, and use standard deviation rather than variance in the calculator.'}
 ]};
})();
