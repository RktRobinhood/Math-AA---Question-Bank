(() => {
 const config=(kind,parts,times)=>({
  kind:'confidence-intervals', interval:kind,
  replay:parts.flatMap(([, ,keys])=>keys).map((key,i)=>[times[i],key]),
  steps:parts.map(([, ,keys,tip])=>[...keys.map(k=>({menu:'Menu',right:'→',down:'↓',enter:'Enter',tab:'Tab',dot:'.'})[k]??k),tip]),
  path:'../calculator-skills/confidence-intervals/index.html?mode=try&method='+kind+(kind==='t'?'&mean=20&sd=4&n=16':'&mean=72&sd=12&n=36')+'&level=0.95'
 });
 window.QB_EXPLAINERS.lessons.S20={
  title:'Confidence intervals for a population mean',duration: 322.5,board:'pen',
  audio: {status:'ready', clipDirectory:'audio/s20/', clips:{'S20-01':'S20-01.mp3','S20-02':'S20-02.mp3','S20-03':'S20-03.mp3','S20-04':'S20-04.mp3','S20-05':'S20-05.mp3','S20-07':'S20-07.mp3','S20-08':'S20-08.mp3','S20-09':'S20-09.mp3','S20-10':'S20-10.mp3'}},
  calculators:{
   t:config('t',[
    [2,0.82,['menu','6','6','2'],'Open Statistics → Confidence Intervals → t Interval.'],
    [7,0.60,['right','down','enter','tab','enter'],'Select Stats.'],
    [12,0.68,['2','0','tab','4','tab','1','6','tab'],'Enter x̄ = 20, sx = 4, n = 16.'],
    [21,0.73,['0','dot','9','5','tab','enter'],'Enter C Level = 0.95. Read CLower and CUpper.']
   ],[2.5,2.9,4,5.5,7.2,7.8,8.4,9,9.7,12,12.5,13,14.4,15.5,15.7,15.9,16.2,17.8,18,18.2,18.6,19,22.3]),
   z:config('z',[
    [2,0.69,['menu','6','6','1'],'Choose z Interval when population σ is known.'],
    [6,0.54,['right','down','enter','tab','enter'],'Select Stats.'],
    [11,0.60,['1','2','tab','7','2','tab','3','6','tab'],'Enter σ = 12 first, then x̄ = 72 and n = 36.'],
    [19,0.70,['0','dot','9','5','tab','enter'],'Enter C Level = 0.95. Read the bounds.']
   ],[2.5,3.2,3.9,5.7,7.3,7.7,8.2,8.6,9,11.9,12.3,12.6,15.6,15.9,16.3,17.3,17.9,18.8,19.1,19.3,19.5,19.9,20.2,21.8])
  },
  beats:[
   {id:'S20-01', at:0, voiceEnd:26.8, name:'Watch repeated samples', heading:'The intervals move. The true mean does not.', mark:'HOOK',
    visual:'ci-repeated-sampling',diagramEnd:22, lines:[],write:[],
    spoken:'Take a random sample. Your average will usually be a little off. So build an interval around it. Take another sample and you get another interval. The dashed line marks the same true population mean every time. Most intervals cross it. This one misses. Ninety-five percent describes the method over repeated samples, not the chance that the fixed mean is in one interval we already calculated.'},
   {id:'S20-02', at:30.3, voiceEnd:59.9, name:'Choose z or t',heading:'Which standard deviation do you know?',mark:'METHOD',
    lines:[['m','\\bar x\\pm z^*\\dfrac{\\sigma}{\\sqrt n}\\quad(\\sigma\\text{ known})'],['m','\\bar x\\pm t^*\\dfrac{s}{\\sqrt n}\\quad(\\sigma\\text{ unknown})'],['m','\\mathrm{df}=n-1\\quad\\text{for }t']],write:[[5.2,8.3],[13.5,6.6],[20.1,7]],
    spoken:'Start with the sample mean. Add and subtract a margin of error. When the population standard deviation, sigma, is known, use the normal critical value and divide sigma by root n. When sigma is unknown, use the sample standard deviation s and a t critical value with n minus one degrees of freedom. The choice is about which standard deviation you have, not a rule that changes automatically at thirty observations.'},
   {id:'S20-03', at:63.4, voiceEnd:84, name:'Check how the data were collected', heading:'A precise interval can still miss the point.',mark:'ASSUMPTIONS',
    lines:[['t','Random sample; independent observations.'],['t','Small sample? Check the normal model.']],write:[[2.5,5.4],[7.9,9]],
    spoken:'The procedure needs a random sample and independent observations. With a small sample, it also needs an approximately normal population. Strong skew or outliers should make you pause. A large sample often makes the mean closer to normal, but taking more observations does not fix a biased sample.'},
   {id:'S20-04', at:87.5, voiceEnd:127.4, name:'Worked example: population σ known', heading:'Find the half-width, then both endpoints.',mark:'WORKED EXAMPLE',
    lines:[['m','\\bar x=72\\,\\mathrm g,\\quad \\sigma=12\\,\\mathrm g,\\quad n=36'],['m','\\mathrm{SE}=\\dfrac{12}{\\sqrt{36}}=2\\,\\mathrm g'],['m','72\\pm1.96(2)=[68.08,\\,75.92]\\,\\mathrm g']],write:[[2.5,10],[13.4,11],[27.7,11]],
    spoken:'A random sample of thirty-six packets has an average mass of seventy-two grams. Suppose the population standard deviation is known to be twelve grams, and a normal model is appropriate for the sample mean. The standard error is twelve divided by root thirty-six, or two grams. For ninety-five percent confidence, the normal curve leaves two and a half percent in each tail. That gives the multiplier one point nine six. Subtract and add the margin to seventy-two. Our estimate is from sixty-eight point zero eight to seventy-five point nine two grams for the population mean, not for individual packets.'},
   {id:'S20-05', at:130.9,voiceEnd:155.5,name:'Your turn: population σ unknown', heading:'Estimate the average time for all users.',mark:'YOUR TURN',
    lines:[['m','\\bar x=20\\,\\mathrm{min},\\quad s=4\\,\\mathrm{min},\\quad n=16'],['t','Find the standard error and a 95% interval.']],write:[[2.5,9],[16.7,10]],
    spoken:'Sixteen randomly sampled users independently complete a task. Their mean time is twenty minutes and their sample standard deviation is four minutes. Assume an approximately normal population and an unknown population standard deviation. Find the standard error. Then use technology to find a ninety-five percent confidence interval for the population mean time.'},
   {id:'S20-06',at:161.1,voiceEnd:161.1,name:'Think',heading:'Is the four a population or sample SD?',mark:'PAUSE & SOLVE',
    lines:[['m','\\bar x=20\\,\\mathrm{min},\\quad s=4\\,\\mathrm{min},\\quad n=16'],['t','Find the standard error and a 95% interval.']],write:[[0,1],[0,1]],
    challenge:true,hint:'Use 15 degrees of freedom. Standard error is four divided by the square root of sixteen.',spoken:''},
   {id:'S20-07',at:201.1,voiceEnd:228,name:'Reveal: the t interval',heading:'Wider than z at the same standard error.', mark:'SOLUTION',
    lines:[['m','\\mathrm{SE}=\\dfrac{4}{\\sqrt{16}}=1\\,\\mathrm{min}'],['m','\\mathrm{df}=15,\\quad t^*\\approx2.13145'],['m','20\\pm2.13145(1)\\approx[17.87,\\,22.13]\\,\\mathrm{min}']],write:[[2.5,5.4],[7.9,6],[13.9,11]],
    spoken:'Four over root sixteen gives a standard error of one minute. With fifteen degrees of freedom, the two-sided ninety-five percent t critical value is about two point one three one four five. The interval is seventeen point eight seven to twenty-two point one three minutes for the population mean completion time. At the same confidence and standard error, t gives a wider interval than z because we estimated sigma.'},
   {id:'S20-08',at:231.5,voiceEnd:260,name:'TI-Nspire: t Interval',heading:'Enter the sample SD, sx.',mark:'TI-NSPIRE CALCULATOR',calculator:'t',
    lines:[['m','\\bar x=20,\\quad s=4']],write:[[22.3,8]],
    spoken:'On a Calculator page, open Menu, Statistics, Confidence Intervals, then t Interval. Choose Stats because we have summaries, not a list. Enter the sample mean twenty, then sample standard deviation four, then sixteen for n. Enter zero point nine five for confidence, not ninety-five. Read C Lower and C Upper. M E is the margin of error, not another endpoint.'},
   {id:'S20-09',at:265.3,voiceEnd:293.6,name:'TI-Nspire: z Interval',heading:'With known σ, enter it first.',mark:'TI-NSPIRE CALCULATOR',calculator:'z',
    lines:[['m','\\sigma=12,\\quad\\bar x=72']],write:[[21.8,8]],
    spoken:'Return to the packet example where we know the population standard deviation. Choose z Interval and select Stats. This time the population standard deviation, twelve, comes first. Then enter the sample mean seventy-two and size thirty-six. Keep zero point nine five for confidence. Read sixty-eight point zero eight and seventy-five point nine two, to two decimal places.'},
   {id:'S20-10',at:298.6,voiceEnd:319,name:'Interpret confidence in context',heading:'Describe the method, then the estimate.',mark:'KEEP THIS',
    visual:'ci-repeated-sampling',diagramEnd:18,
    lines:[['t','Higher confidence → wider.'],['t','Larger sample → usually narrower.']],write:[[2.5,3.6],[6.1,7]],
    spoken:'Higher confidence widens the interval. Increasing sample size generally makes it narrower, other things equal. In your conclusion, name the population mean, give both bounds and state the confidence level. The percentage is about how often the procedure captures the true mean across repeated samples.'}
  ]};
})();
