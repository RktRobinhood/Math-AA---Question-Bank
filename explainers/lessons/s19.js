(() => {
 const steps=[
  [['menu','5','5','2'],'Open Normal Cdf.'],
  [['8','4','tab','1','1','6','tab'],'Enter lower 84 and upper 116.'],
  [['8','0','tab'],'Enter mean 80.'],
  [['4','enter','enter'],'Use the standard error 4.']
 ];
 const labels={menu:'Menu',tab:'Tab',enter:'Enter'};
 window.QB_EXPLAINERS.lessons.S19={
  title:'Linear combinations, unbiased estimates and sampling distributions',duration:340,board:'pen',
  audio:{status:'pending',clipDirectory:'audio/s19/',clips:{}},
  calculator:{kind:'normal-distribution',inverse:false,
   replay:steps.flatMap(([keys])=>keys).map((key,i)=>[2+i*1.35,key]),
   steps:steps.map(([keys,tip])=>[...keys.map(k=>labels[k]??k),tip]),
   path:'../calculator-skills/normal/index.html?mode=try&event=range&lower=84&upper=116&mean=80&sd=4'},
  beats:[
   {id:'S19-01',at:0,voiceEnd:24,name:'Does subtracting remove uncertainty?',heading:'Subtract the masses, not the uncertainty.',mark:'HOOK',
    visual:'stats-sampling-dist-hook',diagramEnd:18,lines:[],write:[],
    spoken:'A random orange usually weighs more than a random apple. How much more? A heavy orange can make the gap bigger. A heavy apple can make it smaller. Both weights make the gap harder to predict, even though we subtract one from the other.'},
   {id:'S19-02',at:30,voiceEnd:65,name:'Use signs for means and squares for variances',heading:'Means keep the signs.',mark:'METHOD',
    lines:[['m','\\mathrm E(aX+bY+c)=a\\mu_X+b\\mu_Y+c'],['m','\\operatorname{Var}(aX+bY+c)=a^2\\sigma_X^2+b^2\\sigma_Y^2']],write:[[3,17],[22,14]],
    spoken:'For the mean, multiply each mean by its coefficient, including the sign. Add the constant too. For independent variables, square the coefficients, multiply by the corresponding variances, and add. Squaring makes a negative coefficient positive. A constant moves every value by the same amount, so the constant adds no variance.'},
   {id:'S19-03',at:73,voiceEnd:109,name:'Find the distribution of a difference',heading:'Both pieces contribute to the spread.',mark:'WORKED EXAMPLE',
    visual:'stats-sampling-dist-difference',diagramEnd:18,
    lines:[['m','D=O-A,\\quad \\mu_D=180-150=30'],['m','\\sigma_D^2=12^2+10^2=244'],['m','D\\sim\\mathrm N(30,244),\\quad \\sigma_D=\\sqrt{244}']],write:[[4,10],[15,11],[27,11]],
    spoken:'Let orange and apple masses be independent and normally distributed. Their means are one hundred eighty and one hundred fifty grams, and their standard deviations are twelve and ten grams. Orange minus apple has mean thirty grams. Its variance is one hundred forty-four plus one hundred, so two hundred forty-four. Take the square root: about fifteen point six two grams. The difference is normal because the independent original variables are normal.'},
   {id:'S19-04',at:119,voiceEnd:144,name:'Find the spread of repeated averages',heading:'Averages are less spread out.',mark:'METHOD',
    visual:'stats-sampling-dist-average',diagramEnd:17,
    lines:[['m','\\mathrm E(\\bar X)=\\mu,\\quad \\operatorname{Var}(\\bar X)=\\dfrac{\\sigma^2}{n}'],['m','\\sigma_{\\bar X}=\\dfrac{\\sigma}{\\sqrt n}']],write:[[3,13],[17,9]],
    spoken:'Now average n independent observations from one population. The centre stays the same, but the variance is sigma squared over n. For a normal population the average is exactly normal. For many nonnormal populations, the central limit theorem gives an approximation when the sample is large enough.'},
   {id:'S19-05',at:151,voiceEnd:173,name:'Your turn: find a sample-mean probability',heading:'What is the chance an average exceeds 84?',mark:'YOUR TURN',
    lines:[['m','X\\sim\\mathrm N(80,12^2),\\quad n=9'],['m','\\mathrm E(\\bar X)=?,\\quad \\sigma_{\\bar X}=?'],['m','P(\\bar X>84)=?']],write:[[2,7],[10,7],[18,5]],
    spoken:'Individual values have mean eighty and standard deviation twelve and are normally distributed. Take independent samples of nine. Find the mean and standard deviation of the sample mean. Then find the probability that a sample mean exceeds eighty-four.'},
   {id:'S19-06',at:178,voiceEnd:178,name:'Think',heading:'One observation or an average?',mark:'PAUSE & SOLVE',
    lines:[['m','X\\sim\\mathrm N(80,12^2),\\quad n=9'],['m','P(\\bar X>84)=?']],write:[[0,1],[0,1]],
    hint:'Divide the individual standard deviation by the square root of nine.',challenge:true,spoken:''},
   {id:'S19-07',at:218,voiceEnd:251,name:'Identify the upper tail of the average',heading:'84 is one standard error above 80.',mark:'SOLUTION',
    visual:'stats-sampling-dist-tail',diagramEnd:23,
    lines:[['m','\\sigma_{\\bar X}=\\dfrac{12}{\\sqrt 9}=4'],['m','\\bar X\\sim\\mathrm N(80,16)'],['m','P(\\bar X>84)\\approx0.159']],write:[[3,9],[13,9],[24,9]],
    spoken:'The mean is still eighty. The standard deviation of the average is twelve divided by root nine, which is four. Its variance is sixteen. Eighty-four is one standard deviation above eighty for this distribution. The area to the right is around zero point one five nine. Using twelve would answer a different question about one observation.'},
   {id:'S19-08',at:257,voiceEnd:286,name:'TI-Nspire: enter four, not twelve',heading:'Normal Cdf uses the spread of the mean.',mark:'TI-NSPIRE CALCULATOR',calculator:true,
    lines:[['m','\\mu=80,\\quad \\sigma_{\\bar X}=4']],write:[[23,8]],
    spoken:'Open Normal Cdf. Use eighty-four as the lower bound. One hundred sixteen is nine standard deviations above the mean, so it leaves out a negligible sliver of the upper tail. Enter eighty for the mean and four for the standard deviation. Read zero point one five eight six five five.'},
   {id:'S19-09',at:292,voiceEnd:334,name:'Tell an unbiased estimate from an exact one',heading:'Unbiased does not mean always right.',mark:'KEEP THIS',
    lines:[['m','\\mathrm E(\\bar X)=\\mu'],['m','s^2=\\dfrac{\\sum_{i=1}^{n}(x_i-\\bar x)^2}{n-1},\\quad \\mathrm E(s^2)=\\sigma^2']],write:[[3,10],[16,18]],
    spoken:'Unbiased means that over repeated samples the estimator has the right mean. It does not mean each estimate is right. The sample mean is unbiased for the population mean. If the population mean is unknown and you use the sample mean, divide the sum of squared deviations by n minus one for an unbiased estimate of population variance. For probabilities, always identify whether you are modelling an individual, a difference, or an average.'}
  ]};
})();
