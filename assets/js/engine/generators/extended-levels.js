/* Original prerequisite and synoptic families. No selection changes. */
(function (root) {
  'use strict';
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { frac, num, point, sf, deg, poly, lin, unit } = fmt;
  const M = s => '$' + s + '$';
  const P = (prompt, marks, answer, working) => ({prompt,marks,answer,working});
  const reg = (def) => E.register({calculator:false,format:'value',...def});
  const d = x => (180 / Math.PI) * x;

  reg({type:'t1-ext-rung-signed-change',unknown:'find-change',representation:'words',levels:[0],syllabus:['1.2'],skills:['SL1.2.find-u1-d'],
    title:'Find the change in a value',build({rng}) {
      const before=rng.int(-45,45), after=before+rng.nonzero(-24,24), change=after-before;
      return {params:{before,after},stem:'A value changes from ' + M(before) + ' to ' + M(after) + '.',
        parts:[P('Find the change in the value. Give a negative answer for a decrease.',1,ans.int(change),[
          'Subtract the starting value from the final value: ' + M(after+' - '+fmt.paren(before)+' = '+change) + '.'
        ])]};
  }});
  reg({type:'t1-ext-rung-two-running-totals',unknown:'compare-term-and-total-crossings',representation:'words',levels:[5],
    syllabus:['1.2','1.3'],skills:['SL1.2.nth-term','SL1.2.sum','SL1.3.nth-term','SL1.3.sum'],
    title:'Compare daily output and total output',build({rng}) {
      let a,h,b,ratio,first,totalFirst;
      const A=n=>a+(n-1)*h, B=n=>b*ratio**(n-1), SA=n=>n*(a+A(n))/2, SB=n=>b*(ratio**n-1)/(ratio-1);
      do {
        a=rng.int(16,34); h=rng.int(2,7); b=rng.int(2,7); ratio=rng.pick([2,3]);
        first=1; while(B(first)<=A(first)) first++;
      } while (SA(first)<=SB(first));
      totalFirst=first+1; while(SB(totalFirst)<=SA(totalFirst)) totalFirst++;
      return {params:{a,h,b,ratio},stem:'Two workshops, A and B, make the same item. On day '+M(1)+', workshop A makes '+M(a)+' items. Each day after that, it makes '+M(h)+' more items than on the previous day. On day '+M(1)+', workshop B makes '+M(b)+' items. Each day after that, it makes '+M(ratio)+' times as many items as on the previous day.',
        parts:[
          P('Find the number of the first day on which workshop B makes more items than workshop A.',2,ans.int(first),[
            'For day '+M('n')+', compare '+M('A_{n} = '+lin(h,a-h,'n'))+' with '+M('B_{n} = '+b+'\\times '+ratio+'^{n - 1}')+'.',
            M('B_{'+(first-1)+'} = '+B(first-1)+' \\le '+A(first-1)+' = A_{'+(first-1)+'}')+' but '+M('B_{'+first+'} = '+B(first)+' > '+A(first)+' = A_{'+first+'}')+'.',
            'The daily output of workshop B increases by a greater amount each day, but the output of workshop A always increases by the same amount. So B stays ahead after this day.'
          ]),
          P('At the end of the day found in part (a), workshop A has still made more items in total. Find how many more.',3,ans.int(SA(first)-SB(first)),[
            'Use the arithmetic and geometric sums up to '+M('n = '+first)+'.',
            M('S_{A} = \\dfrac{'+first+'}{2}\\left('+a+' + '+A(first)+'\\right) = '+SA(first)),
            M('S_{B} = \\dfrac{'+b+'\\left('+ratio+'^{'+first+'} - 1\\right)}{'+(ratio-1)+'} = '+SB(first)),
            'The difference between the totals is '+M(SA(first)+' - '+SB(first)+' = '+(SA(first)-SB(first)))+'.'
          ]),
          P('Find the number of the first day at the end of which workshop B has made more items in total than workshop A.',3,ans.int(totalFirst),[
            'From the day found in part (a), workshop B makes more items than workshop A each day, so the difference between the totals decreases.',
            'At the end of day '+M(totalFirst-1)+', the totals for A and B are '+M(SA(totalFirst-1))+' and '+M(SB(totalFirst-1))+' respectively.',
            'At the end of day '+M(totalFirst)+', they are '+M(SA(totalFirst))+' and '+M(SB(totalFirst))+' respectively. This is the first day when the total for B is greater.'
          ])
        ]};
  }});
  reg({type:'fn-ext-rung-horizontal-change',unknown:'find-input-change',representation:'equation',levels:[0],syllabus:['2.1'],skills:['SL2.1.gradient'],
    title:'Find the change in the x-coordinate between two points',build({rng}) {
      const x1=rng.int(-20,20), x2=x1+rng.nonzero(-13,13), y1=rng.int(-10,10), y2=y1+rng.nonzero(-8,8);
      return {params:{x1,x2},stem:'Two points are '+M('\\mathrm{A}'+point(x1,y1))+' and '+M('\\mathrm{B}'+point(x2,y2))+'.',
        parts:[P('Find the change in the '+M('x')+'-coordinate from A to B. Give a negative answer for a decrease.',1,ans.int(x2-x1),[
          'Subtract the '+M('x')+'-coordinate of A from the '+M('x')+'-coordinate of B: '+M('\\Delta x = '+x2+' - '+fmt.paren(x1)+' = '+(x2-x1))+'.'
        ])]};
  }});
  reg({type:'fn-ext-rung-tariff-lower-envelope',unknown:'maximise-affordable-use',representation:'words',levels:[5],
    syllabus:['2.1','2.2','2.4'],skills:['SL2.1.line-model','SL2.2.domain','SL2.4.intersection'],
    title:'Compare the costs of two offers',build({rng}) {
      const s=rng.int(2,6), t=s+rng.int(2,6), meet=rng.int(7,15), q=rng.int(3,22), p=q+(t-s)*meet;
      const cross=p+s*meet, extra=rng.pick([-1,1])*rng.int(4,12), budget=cross+extra;
      const a=Math.floor((budget-p)/s), b=Math.floor((budget-q)/t), max=Math.max(a,b);
      return {params:{s,t,p,q,budget},stem:'A hall can be booked only for a whole number of hours. Offer A has a booking fee of '+M(p)+' euros and costs '+M(s)+' euros per hour. Offer B has a booking fee of '+M(q)+' euros and costs '+M(t)+' euros per hour.',
        parts:[
          P('Find the number of hours for which the two offers cost the same.',3,ans.int(meet),[
            'For '+M('x')+' hours the costs are '+M(lin(s,p))+' and '+M(lin(t,q))+' euros.',
            'Equate the costs: '+M((t-s)+'x = '+(p-q))+'; hence '+M('x = '+meet)+'.'
          ]),
          P('Find the least number of hours for which offer A is cheaper than offer B.',2,ans.int(meet+1),[
            'Offer A costs less per hour, so it is cheaper for any longer booking.',
            'For '+M(meet)+' hours the costs are equal, so the least number of hours is '+M(meet+1)+'.'
          ]),
          P('A group can spend at most '+M(budget)+' euros. It can choose either offer. Find the greatest number of hours it can book.',3,ans.int(max),[
            'Solve the inequalities '+M(lin(s,p)+' \\le '+budget)+' and '+M(lin(t,q)+' \\le '+budget)+'.',
            'For offer A this gives at most '+M(frac(budget-p,s))+' hours; for offer B it gives at most '+M(frac(budget-q,t))+' hours.',
            'Round both values down to a whole number of hours. Compare '+M(a)+' and '+M(b)+'; the answer is '+M(max)+' hours.'
          ])
        ]};
  }});
  reg({type:'t3-ext-rung-right-triangle-length',unknown:'find-hypotenuse',representation:'words',levels:[0],syllabus:['3.2'],skills:['SL3.2.right-side'],
    title:'Find the hypotenuse',build({rng}) {
      const m=rng.int(2,4), n=rng.int(1,m-1), k=rng.int(1,3);
      const a=k*(m*m-n*n), b=k*2*m*n, c=k*(m*m+n*n);
      return {params:{a,b},stem:'In a right-angled triangle, the two sides that meet at the right angle have lengths '+M(unit(a,'cm'))+' and '+M(unit(b,'cm'))+'.',
        parts:[P('Find the length of the hypotenuse, in centimetres.',2,ans.int(c),[
          'The hypotenuse is opposite the right angle.',
          M('c = \\sqrt{'+a+'^{2} + '+b+'^{2}} = '+c)
        ])]};
  }});
  reg({type:'t3-ext-rung-drone-lines-of-sight',unknown:'connect-bearing-elevation-and-space-angle',representation:'words',levels:[5],calculator:true,
    syllabus:['3.3','3.2','3.1'],skills:['SL3.3.bearings','SL3.3.elevation-depression','SL3.1.distance-3d','SL3.2.cosine-rule-angle'],
    title:'A drone: bearing, angle of elevation and angle between two lines',build({rng}) {
      const a=rng.int(21,63), b=rng.int(19,62), h=rng.int(24,79), run=Math.hypot(a,b);
      const od=Math.hypot(a,b,h), ad=Math.hypot(b,h), bearing=d(Math.atan(a/b)), elevation=d(Math.atan(h/run));
      const gamma=d(Math.acos((od*od+ad*ad-a*a)/(2*od*ad)));
      return {params:{a,b,h},stem:'From '+M('\\mathrm{O}')+', a surveyor walks '+M(unit(a,'m'))+' due east to '+M('\\mathrm{A}')+' and then '+M(unit(b,'m'))+' due north to '+M('\\mathrm{B}')+'. A drone is at the point '+M('\\mathrm{D}')+', which is '+M(unit(h,'m'))+' vertically above '+M('\\mathrm{B}')+'. The ground is horizontal. Give your answers in degrees, to three significant figures.',
        parts:[
          P('Find the bearing of '+M('\\mathrm{B}')+' from '+M('\\mathrm{O}')+'.',2,ans.sf(bearing),[
            'The displacement east is '+M(a)+' and north is '+M(b)+'.',
            M('\\beta = \\tan^{-1}\\left('+frac(a,b)+'\\right) \\approx '+deg(sf(bearing)))
          ]),
          P('Find the angle of elevation of the drone from '+M('\\mathrm{O}')+'.',2,ans.sf(elevation),[
            'The horizontal distance is '+M('\\mathrm{OB} = \\sqrt{'+num(a*a+b*b)+'}')+'.',
            M('\\alpha = \\tan^{-1}\\left(\\dfrac{'+h+'}{\\sqrt{'+num(a*a+b*b)+'}}\\right) \\approx '+deg(sf(elevation)))
          ]),
          P('Find the size of angle '+M('\\mathrm{ODA}')+'.',4,ans.sf(gamma),[
            'Find the lengths '+M('\\mathrm{OD} = \\sqrt{'+num(a*a+b*b+h*h)+'}')+' and '+M('\\mathrm{AD} = \\sqrt{'+num(b*b+h*h)+'}')+'.',
            'Apply the cosine rule in triangle '+M('\\mathrm{ODA}')+', where '+M('\\mathrm{OA} = '+a)+'.',
            M('\\cos \\angle \\mathrm{ODA} = \\dfrac{\\mathrm{OD}^{2} + \\mathrm{AD}^{2} - \\mathrm{OA}^{2}}{2\\,\\mathrm{OD}\\,\\mathrm{AD}}'),
            M('\\angle \\mathrm{ODA} \\approx '+deg(sf(gamma)))
          ])
        ]};
  }});
  reg({type:'t4-ext-rung-whole-from-groups',unknown:'find-fraction-of-whole',representation:'words',levels:[0],syllabus:['4.5'],skills:['SL4.5.equally-likely'],
    title:'Express a group as a fraction of the whole',build({rng}) {
      const a=rng.int(3,24), b=rng.int(4,28), c=rng.int(3,22), n=a+b+c;
      return {params:{counts:[a,b,c]},stem:'A drawer has '+M(a)+' blue clips, '+M(b)+' green clips and '+M(c)+' silver clips. There are no other clips in the drawer.',
        parts:[P('Find the fraction of the clips that are blue.',2,ans.frac(a,n),[
          'Count all the clips: '+M(a+' + '+b+' + '+c+' = '+n)+'.',
          'The numerator counts the blue clips; the denominator counts all clips, giving '+M(frac(a,n))+'.'
        ])]};
  }});
  reg({type:'t4-ext-rung-hidden-machine',unknown:'update-and-predict-a-batch',representation:'words',levels:[5],calculator:true,
    syllabus:['4.6','4.8'],skills:['SL4.6.conditional-diagram','SL4.6.tree','SL4.8.cumulative-probability','SL4.8.binomial-in-context'],
    title:'Find a probability after a failed inspection',build({rng}) {
      const w=rng.int(3,7)/10, pa=rng.int(13,18)/20, pb=rng.int(3,11)/20, n=rng.int(3,7);
      const failA=w*(1-pa), failB=(1-w)*(1-pb), fail=failA+failB, post=failA/fail;
      const tail= p=>1-(1-p)**n-n*p*(1-p)**(n-1);
      const future=post*tail(pa)+(1-post)*tail(pb);
      return {params:{w,pa,pb,n},stem:'One of two machines, A or B, is selected and is then inspected several times. The probability that machine A is selected is '+M(num(w))+'. Machine A passes each inspection with probability '+M(num(pa))+' and machine B passes each inspection with probability '+M(num(pb))+'. For each machine, the results of the inspections are independent. Give your answers to three significant figures.',
        parts:[
          P('Find the probability that the first inspection fails.',2,ans.sf(fail),[
            'The failure can come from either machine.',
            M('\\mathrm{P}(F) = '+num(w)+'\\left(1 - '+num(pa)+'\\right) + '+num(1-w)+'\\left(1 - '+num(pb)+'\\right) \\approx '+sf(fail))
          ]),
          P('Given that the first inspection failed, find the probability that machine A was selected.',3,ans.sf(post),[
            'The numerator is the probability that A is selected and the first inspection fails.',
            M('\\mathrm{P}(A \\mid F) = \\dfrac{\\mathrm{P}(A \\cap F)}{\\mathrm{P}(F)}'),
            M('\\mathrm{P}(A \\mid F) \\approx '+sf(post))
          ]),
          P('The same machine is inspected '+M(n)+' more times. Given that the first inspection failed, find the probability that the machine passes at least two of these '+M(n)+' inspections.',4,ans.sf(future),[
            'If the machine passes each inspection with probability '+M('p')+', the number of passes, '+M('X')+', has a binomial distribution.',
            M('\\mathrm{P}(X \\ge 2) = 1 - (1 - p)^{'+n+'} - '+n+'p(1 - p)^{'+(n-1)+'}'),
            'Find this probability for A and for B separately, because the same machine is used for all the inspections.',
            'Multiply each result by the probability of that machine given the first failure, and add. Do not round before the end: '+M('\\mathrm{P}(X \\ge 2 \\mid F) \\approx '+sf(future))+'.'
          ])
        ]};
  }});
  reg({type:'t5-ext-rung-line-rise-over-run',unknown:'find-gradient',representation:'equation',levels:[0],
    syllabus:['5.1'],skills:['SL5.1.gradient-from-graph'],
    title:'Find the gradient of a line through two points',build({rng}) {
      const x=rng.int(-10,10), y=rng.int(-8,8), run=rng.int(2,12), rise=rng.nonzero(-14,14);
      return {params:{x,y,x2:x+run,y2:y+rise},stem:'A straight line passes through '+M(point(x,y))+' and '+M(point(x+run,y+rise))+'.',
        parts:[P('Find the gradient of the line.',2,ans.frac(rise,run),[
          M('\\Delta y = '+(y+rise)+' - '+fmt.paren(y)+' = '+rise)+' and '+M('\\Delta x = '+(x+run)+' - '+fmt.paren(x)+' = '+run)+'.',
          'Divide the change in '+M('y')+' by the change in '+M('x')+': '+M(frac(rise,run))+'.'
        ])]};
  }});
  reg({type:'t5-ext-rung-signed-transfer',unknown:'connect-rate-volume-and-throughput',representation:'words',levels:[5],calculator:true,
    syllabus:['5.5','5.2'],skills:['SL5.5.boundary-condition','SL5.5.area-positive','SL5.5.total-change-from-rate','SL5.2.sign-at-point'],
    title:'A tank: use the rate of flow to find volumes',build({rng}) {
      const h=rng.int(2,9), k=rng.int(1,8), start=k*h**3+rng.int(20,350), end=2*h;
      const V=t=>start+k*(h*h*t-t**3/3), top=V(h), early=V(h/2), reset=Math.sqrt(3)*h, total=(top-start)+(top-V(end));
      const rate=poly([-k,0,k*h*h],'t');
      return {params:{h,k,start,end},stem:'At time '+M('t = 0')+' a tank contains '+M(num(start))+' cubic metres of water. For '+M('0 \\le t \\le '+end)+', where '+M('t')+' is measured in hours, the volume of water in the tank changes at a rate of '+M('r(t) = '+rate)+' cubic metres per hour. Water flows in when '+M('r(t) > 0')+' and flows out when '+M('r(t) < 0')+'. Give answers that are not exact to three significant figures.',
        parts:[
          P('Find the volume of water after '+M(num(h/2))+(h===2?' hour':' hours')+', in cubic metres.',2,ans.sf(early),[
            M('V(t) = '+num(start)+' + '+num(k*h*h)+'t - '+(k===3?'':frac(k,3))+'t^{3}'),
            'The constant of integration is the volume at '+M('t = 0')+'. Substitute '+M('t = '+num(h/2))+' to obtain '+M(sf(early))+' cubic metres.'
          ]),
          P('Find the time at which the volume is greatest, in hours.',2,ans.int(h),[
            M('r(t) = 0')+' at '+M('t = '+h)+'.',
            'The rate is positive before this time and negative after it, so the volume increases and then decreases.'
          ]),
          P('Find the maximum volume, in cubic metres.',1,ans.sf(top),[
            'Find the volume at this time: '+M('V('+h+') \\approx '+sf(top))+'.'
          ]),
          P('Find the time, in hours, when the volume is again equal to its value at '+M('t = 0')+'.',2,ans.sf(reset),[
            'The total change in volume is zero, which gives '+M((k===1?'':k)+'t\\left('+h+'^{2} - \\dfrac{t^{2}}{3}\\right) = 0')+'.',
            'Take the positive solution '+M('t = '+h+'\\sqrt{3} \\approx '+sf(reset))+'.'
          ]),
          P('For '+M('0 \\le t \\le '+end)+', find the sum of the volume of water that flows in and the volume that flows out, in cubic metres.',2,ans.sf(total),[
            'Add the volume that flows in before the maximum to the volume that flows out after it.',
            M('\\left(V('+h+') - V(0)\\right) + \\left(V('+h+') - V('+end+')\\right) \\approx '+sf(total))+' cubic metres.'
          ])
        ]};
  }});
})(typeof window !== 'undefined' ? window : globalThis);
