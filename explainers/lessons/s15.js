/* IB Mathematics AI guide (first assessment 2021), SL 4.11, printed p. 58: exam two-sample tests assume equal population variances; use pooled. */
(() => {
 const groups=[
  [3,['menu','6','7','4'],'Open 2-Sample t Test.'],
  [8,['right','down','enter','tab','enter'],'Select Stats to enter both sample summaries.'],
  [15,['7','2','tab','5','tab','5','tab'],'Station A: mean 72, sample SD 5, n = 5.'],
  [23,['6','5','tab','3','tab','5','tab'],'Station B: mean 65, sample SD 3, n = 5.'],
  [33,['tab','right','down','enter','enter'],'Keep ≠, select Pooled Yes, and run the test.']
 ];
 const labels={menu:'Menu',right:'→',down:'↓',tab:'Tab',enter:'Enter'};
 window.QB_EXPLAINERS.lessons.S15={
 title:'Two-sample t-tests and choosing the test direction',duration: 242.3,board:'pen',
 audio: {status:'ready', clipDirectory:'audio/s15/', clips:{'S15-01':'S15-01.mp3','S15-02':'S15-02.mp3','S15-03':'S15-03.mp3','S15-04':'S15-04.mp3','S15-06':'S15-06.mp3','S15-07':'S15-07.mp3','S15-08':'S15-08.mp3'}},
 calculator:{kind:'two-sample-t-test',
  replay:groups.flatMap(([,keys])=>keys).map((key,i)=>[[2.5,2.6,2.7,3.5,5.6,6.6,7.6,8.6,10.2,12,12.4,12.9,13.3,13.8,14.2,14.7,16.4,16.8,17.2,17.6,18.1,18.5,19,20.7,23.2,24.4,25.3,26.8][i],key]),
  steps:groups.map(([,keys,tip])=>[...keys.map(k=>labels[k]??k),tip]),
  path:'../calculator-skills/t-tests/index.html?mode=try&test=two&mean1=29&sd1=4&n1=10&mean2=32&sd2=5&n2=12&alt=lt&pooled=yes&alpha=.05'},
 beats:[
  {id:'S15-01',at:0,voiceEnd:19.5,name:'Compare differences with sample variation',heading:'Two means differ. Is that enough?',mark:'HOOK',
   visual:'stats-t-dots',diagramEnd:19,lines:[],write:[],
   spoken:'At two wrapping stations, one small sample took longer on average. But look at the dots: some individual times overlap. A two-sample t-test asks how large the difference in sample means is relative to the uncertainty. It does not demand that every observation in one group beat the other.'},
  {id:'S15-02',at:23,voiceEnd:49.9,name:'State the direction before reading the result',heading:'Choose the direction first.',mark:'METHOD',
   visual:'stats-t-tails',diagramEnd:29,
   lines:[['m','H_0:\\mu_A=\\mu_B'],['m','H_1:\\mu_A\\ne\\mu_B\\quad\\text{(two-sided)}'],['m','H_1:\\mu_A<\\mu_B\\;\\text{or}\\;\\mu_A>\\mu_B']],write:[[2.5,5.4],[7.9,7.8],[15.7,13]],
   spoken:'The null says the population means are equal. Ask whether they differ if either direction would matter. Choose a greater-than or less-than alternative only if the question specifically calls for it, before seeing the results. Here the samples are independent, with unknown population standard deviations. For samples this small, we also need good reason to model both populations as approximately normal.'},
  {id:'S15-03',at:55.5,voiceEnd:88.7,name:'Turn independent samples into a two-sided test',heading:'Is the mean time different?',mark:'WORKED EXAMPLE',
   visual:'stats-t-dots',diagramEnd:19,
   lines:[['m','\\bar x_A=72,\\quad s_A=5,\\quad n_A=5'],['m','\\bar x_B=65,\\quad s_B=3,\\quad n_B=5'],['m','t\\approx2.68,\\quad p\\approx0.0277<0.05']],write:[[4.2,8.3],[12.5,12],[24.7,13]],
   spoken:'Use independent samples from the two stations. The sample means are seventy-two and sixty-five seconds, and the sample standard deviations are five and three seconds. Each sample has five observations. We asked whether mean times differ, so use a two-sided test, with equal population variances assumed, as in IB exams. The pooled p-value is about zero point zero two seven seven. At five percent, reject equal population means.'},
  {id:'S15-04',at:96.7,voiceEnd:115.5,name:'Your turn: conclude from a one-sided p-value',heading:'Is the training group faster?',mark:'YOUR TURN',
   lines:[['m','H_1:\\mu_{\\text{training}}<\\mu_{\\text{control}}'],['m','p=0.068,\\quad \\alpha=0.05']],write:[[2.5,6],[8.5,9]],
   spoken:'In a separate experiment, a researcher predicted lower mean reaction time in the training group before collecting data. The one-sided test yields p equal to zero point zero six eight. At five percent, what can the researcher conclude? Can they say the means are equal?'},
  {id:'S15-05',at:119,voiceEnd:119,name:'Think',heading:'What does this p-value tell you?',mark:'PAUSE & SOLVE',
   lines:[['m','p=0.068,\\quad \\alpha=0.05']],write:[[0,1]],
   hint:'Compare p with α before writing your conclusion.',challenge:true,spoken:''},
  {id:'S15-06',at:154,voiceEnd:176.9,name:'Do not confuse insufficient evidence with equality',heading:'Not enough evidence of a lower mean.',mark:'SOLUTION',
   visual:'stats-t-one-tail',diagramEnd:21,
   lines:[['m','0.068>0.05'],['t','Do not reject the null hypothesis.']],write:[[2.5,6],[8.5,11]],
   spoken:'Zero point zero six eight is greater than zero point zero five, so do not reject the null. There is insufficient evidence that the training group has a lower population mean reaction time. That is not evidence that the means are equal. Keep the conclusion tied to the research question and the population mean, not to the result of one individual trial.'},
  {id:'S15-07',at:180.4,voiceEnd:214.3,name:'TI-Nspire: use Stats with Pooled Yes',heading:'Two samples. Two-sided. Pooled.',mark:'TI-NSPIRE CALCULATOR',
   calculator:true,lines:[['m','t\\approx2.68,\\quad p\\approx0.0277']],write:[[28.6,9]],
   spoken:'Open Statistics, Stat Tests and Two-Sample t Test. Choose Stats because we have sample means, sample standard deviations and sizes. Enter seventy-two, five, five for station A; sixty-five, three, five for station B. Keep the not-equal alternative. Open the Pooled field and choose Yes. Press Enter. Read the p-value. Do not change the direction just to make the p-value smaller.'},
  {id:'S15-08',at:221.5,voiceEnd:238.8,name:'Separate significance from practical importance',heading:'Significant does not mean important.',mark:'KEEP THIS',
   lines:[['t','Choose the direction before testing.'],['t','Describe the result for the population means.']],write:[[2.5,3.6],[6.1,9]],
   spoken:'Set the direction before the test, compare the p-value with the significance level and write a conclusion about population means. Then ask how large the observed difference is in useful units. Statistical significance does not answer that practical question.'}
 ]};
})();
