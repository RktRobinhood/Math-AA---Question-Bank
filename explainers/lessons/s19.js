(() => {
 const steps=[
  [['menu','5','5','2'],'Open Normal Cdf.'],
  [['8','4','tab','1','1','6','tab'],'Enter lower 84 and upper 116.'],
  [['8','0','tab'],'Enter mean 80.'],
  [['4','enter','enter'],'Use the standard error 4.']
 ];
 const labels={menu:'Menu',tab:'Tab',enter:'Enter'};
 window.QB_EXPLAINERS.lessons.S19={
  title:'Linear combinations, unbiased estimates and sampling distributions',duration: 276.1,board:'pen',
  audio: {status:'ready', clipDirectory:'audio/s19/', clips:{'S19-01':'S19-01.mp3','S19-02':'S19-02.mp3','S19-03':'S19-03.mp3','S19-04':'S19-04.mp3','S19-05':'S19-05.mp3','S19-07':'S19-07.mp3','S19-08':'S19-08.mp3','S19-09':'S19-09.mp3'}},
  calculator:{kind:'normal-distribution',inverse:false,
   replay:steps.flatMap(([keys])=>keys).map((key,i)=>[[2.5,2.6,2.7,2.8,2.9,3.6,4.5,5.3,6.6,8,9.3,12.5,13,13.6,14.1,15.1,16.2][i],key]),
   steps:steps.map(([keys,tip])=>[...keys.map(k=>labels[k]??k),tip]),
   path:'../calculator-skills/normal/index.html?mode=try&event=range&lower=84&upper=116&mean=80&sd=4'},
  beats:[
   {id:'S19-01',at:0,voiceEnd:15,name:'Does subtracting remove uncertainty?',heading:'Subtract the masses, not the uncertainty.',mark:'HOOK',
    visual:'stats-sampling-dist-hook',diagramEnd:18,lines:[],write:[],
    spoken:'A random orange usually weighs more than a random apple. How much more? A heavy orange can make the gap bigger. A heavy apple can make it smaller. Both weights make the gap harder to predict, even though we subtract one from the other.'},
   {id:'S19-02',at:21.5,voiceEnd:44.4,name:'Use signs for means and squares for variances',heading:'Means keep the signs.',mark:'METHOD',
    lines:[['m','\\mathrm E(aX+bY+c)=a\\mu_X+b\\mu_Y+c'],['m','\\operatorname{Var}(aX+bY+c)=a^2\\sigma_X^2+b^2\\sigma_Y^2']],write:[[2.5,10.2],[12.7,14]],
    spoken:'For the mean, multiply each mean by its coefficient, including the sign. Add the constant too. For independent variables, square the coefficients, multiply by the corresponding variances, and add. Squaring makes a negative coefficient positive. A constant moves every value by the same amount, so the constant adds no variance.'},
   {id:'S19-03',at:51.7,voiceEnd:81.9,name:'Find the distribution of a difference',heading:'Both pieces contribute to the spread.',mark:'WORKED EXAMPLE',
    visual:'stats-sampling-dist-difference',diagramEnd:18,
    lines:[['m','D=O-A,\\quad \\mu_D=180-150=30'],['m','\\sigma_D^2=12^2+10^2=244'],['m','D\\sim\\mathrm N(30,244),\\quad \\sigma_D=\\sqrt{244}']],write:[[12.8,6],[18.8,6.6],[25.4,11]],
    spoken:'Let orange and apple masses be independent and normally distributed. Their means are one hundred eighty and one hundred fifty grams, and their standard deviations are twelve and ten grams. Orange minus apple has mean thirty grams. Its variance is one hundred forty-four plus one hundred, so two hundred forty-four. Take the square root: about fifteen point six two grams. The difference is normal because the independent original variables are normal.'},
   {id:'S19-04',at:91.6,voiceEnd:111.4,name:'Find the spread of repeated averages',heading:'Averages are less spread out.',mark:'METHOD',
    visual:'stats-sampling-dist-average',diagramEnd:17,
    lines:[['m','\\mathrm E(\\bar X)=\\mu,\\quad \\operatorname{Var}(\\bar X)=\\dfrac{\\sigma^2}{n}'],['m','\\sigma_{\\bar X}=\\dfrac{\\sigma}{\\sqrt n}']],write:[[5.1,13],[18.6,9]],
    spoken:'Now average n independent observations from one population. The centre stays the same, but the variance is sigma squared over n. For a normal population the average is exactly normal. For many nonnormal populations, the central limit theorem gives an approximation when the sample is large enough.'},
   {id:'S19-05',at:122.7,voiceEnd:139.7,name:'Your turn: find a sample-mean probability',heading:'What is the chance an average exceeds 84?',mark:'YOUR TURN',
    lines:[['m','X\\sim\\mathrm N(80,12^2),\\quad n=9'],['m','\\mathrm E(\\bar X)=?,\\quad \\sigma_{\\bar X}=?'],['m','P(\\bar X>84)=?']],write:[[2.5,6.5],[9,4.2],[13.2,5]],
    spoken:'Individual values have mean eighty and standard deviation twelve and are normally distributed. Take independent samples of nine. Find the mean and standard deviation of the sample mean. Then find the probability that a sample mean exceeds eighty-four.'},
   {id:'S19-06',at:144.4,voiceEnd:144.4,name:'Think',heading:'One observation or an average?',mark:'PAUSE & SOLVE',
    lines:[['m','X\\sim\\mathrm N(80,12^2),\\quad n=9'],['m','P(\\bar X>84)=?']],write:[[0,1],[0,1]],
    hint:'Divide the individual standard deviation by the square root of nine.',challenge:true,spoken:''},
   {id:'S19-07',at:184.4,voiceEnd:206.9,name:'Identify the upper tail of the average',heading:'84 is one standard error above 80.',mark:'SOLUTION',
    visual:'stats-sampling-dist-tail',diagramEnd:23,
    lines:[['m','\\sigma_{\\bar X}=\\dfrac{12}{\\sqrt 9}=4'],['m','\\bar X\\sim\\mathrm N(80,16)'],['m','P(\\bar X>84)\\approx0.159']],write:[[2.6,5.4],[8,6.3],[14.3,9]],
    spoken:'The mean is still eighty. The standard deviation of the average is twelve divided by root nine, which is four. Its variance is sixteen. Eighty-four is one standard deviation above eighty for this distribution. The area to the right is around zero point one five nine. Using twelve would answer a different question about one observation.'},
   {id:'S19-08',at:211.2,voiceEnd:231,name:'TI-Nspire: enter four, not twelve',heading:'Normal Cdf uses the spread of the mean.',mark:'TI-NSPIRE CALCULATOR',calculator:true,
    lines:[['m','\\mu=80,\\quad \\sigma_{\\bar X}=4']],write:[[16.2,8]],
    spoken:'Open Normal Cdf. Use eighty-four as the lower bound. One hundred sixteen is nine standard deviations above the mean, so it leaves out a negligible sliver of the upper tail. Enter eighty for the mean and four for the standard deviation. Read zero point one five eight six five five.'},
   {id:'S19-09',at:238.9,voiceEnd:268.4,name:'Tell an unbiased estimate from an exact one',heading:'Unbiased does not mean always right.',mark:'KEEP THIS',
    lines:[['m','\\mathrm E(\\bar X)=\\mu'],['m','s^2=\\dfrac{\\sum_{i=1}^{n}(x_i-\\bar x)^2}{n-1},\\quad \\mathrm E(s^2)=\\sigma^2']],write:[[8.1,7.6],[15.7,18]],
    spoken:'Unbiased means that over repeated samples the estimator has the right mean. It does not mean each estimate is right. The sample mean is unbiased for the population mean. If the population mean is unknown and you use the sample mean, divide the sum of squared deviations by n minus one for an unbiased estimate of population variance. For probabilities, always identify whether you are modelling an individual, a difference, or an average.'}
  ]};
})();
