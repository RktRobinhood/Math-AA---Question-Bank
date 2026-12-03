(() => {
 const transition='0.8,0.3;0.2,0.7';
 const path=n=>'../calculator-skills/markov-chains/index.html?mode=try&transition='+encodeURIComponent(transition)+'&state=1%2C0&steps='+n;
 const power=n=>['t','power',...String(n),'right','mul','s','enter'];
 const replay=(n,setUp)=>{
   const form=(name,n)=>[name,'ctrl','templates','menu','7','1','1','2','tab',String(n),'tab','enter'];
   const fill=['0','dot','8','tab','0','dot','3','tab','0','dot','2','tab','0','dot','7','enter'];
   const setup=setUp?[...form('t',2),...fill,...form('s',1),'1','tab','0','enter'].map((key,i)=>[2+i*.68,key]):[];
   const seq=power(n).map((key,i)=>[(setUp?33:2)+i*1.05,key]);
   const steps=setUp?[
    ['T','Ctrl','Templates','Menu','7','1','1','Store a 2 by 2 matrix as t, with coffee first.'],
    ['Tab','Enter','Fill t row by row: 0.8, 0.3; 0.2, 0.7.'],
    ['S','Ctrl','Templates','Menu','7','1','1','Store the starting column (1, 0) as s.']
   ]:[];
   steps.push(['T','^',...String(n),'→','×','S','Enter','Leave the exponent before multiplying by s.']);
   return {kind:'markov-chain',prefilled:!setUp,replay:[...setup,...seq],steps,path:path(n)};
 };
 window.QB_EXPLAINERS.lessons.S23={
  title:'Markov chains, transition matrices and steady state',duration:362,board:'pen',
  audio:{status:'pending',clipDirectory:'audio/s23/',clips:{}},
  calculators:{week2:replay(2,true),week10:replay(10,false)},
  beats:[
   {id:'S23-01',at:0,voiceEnd:26,name:'People switch, even when proportions settle',heading:'Coffee this week. Tea next?',mark:'HOOK',
    visual:'stats-markov-flow',diagramEnd:24,lines:[],write:[],
    spoken:'Imagine everyone in town starts the week drinking coffee. Some try tea next week. After that, some switch back. A Markov chain tracks those changes. The surprise is that the town can settle into a steady coffee-to-tea split even while individual people keep changing their minds.'},
   {id:'S23-02',at:34,voiceEnd:80,name:'Read columns as starting states',heading:'From the column, to the row.',mark:'METHOD',
    lines:[['m','\\sum_iT_{ij}=1'],['m','\\mathbf v_{n+1}=T\\mathbf v_n,\\quad \\mathbf v_n=T^n\\mathbf v_0'],['m','T\\mathbf v=\\mathbf v,\\quad\\sum_i v_i=1']],write:[[2,9],[13,13],[29,14]],
    spoken:'We write the proportions as a column. Then each column of the transition matrix is one starting state, and each row is a destination. Each column sums to one. Multiply on the left by T for one step. Repeat n times and you get T to the n times the starting column. A steady state is a column that T leaves unchanged. Its entries still sum to one. A steady state can exist without every starting column converging to it.'},
   {id:'S23-03',at:92,voiceEnd:139,name:'Follow coffee and tea for two weeks',heading:'All coffee is just the starting point.',mark:'WORKED EXAMPLE',
    lines:[['m','T=\\begin{pmatrix}0.8&0.3\\\\0.2&0.7\\end{pmatrix}'],['m','\\mathbf v_0=\\binom{1}{0},\\quad\\mathbf v_1=\\binom{0.8}{0.2}'],['m','\\mathbf v_2=\\binom{0.8(0.8)+0.3(0.2)}{0.2(0.8)+0.7(0.2)}=\\binom{0.7}{0.3}']],write:[[2,13],[16,12],[30,18]],
    spoken:'Coffee is first in both lists. Eighty percent of coffee drinkers stay with coffee. The other twenty percent switch to tea. Thirty percent of tea drinkers switch to coffee and seventy percent stay with tea. If everyone starts with coffee, week one is the first column of T: point eight and point two. In week two, coffee gets point eight times the current coffee share, plus point three times the current tea share. That is point seven; tea is point three.'},
   {id:'S23-04',at:151,voiceEnd:171,name:'Your turn: find the steady coffee share',heading:'What share could stay unchanged?',mark:'YOUR TURN',
    lines:[['m','\\mathbf v=\\binom{c}{1-c}'],['m','\\text{Next coffee share}=c']],write:[[1,8],[10,7]],
    spoken:'What percentage drink coffee at steady state? Call the current coffee share c and the tea share one minus c. The next coffee share has two contributions. Write them down and set their sum equal to c.'},
   {id:'S23-05',at:175,voiceEnd:175,name:'Think',heading:'Set next week equal to this week.',mark:'PAUSE & SOLVE',
    lines:[['m','\\mathbf v=\\binom{c}{1-c}'],['m','\\text{Next coffee share}=c']],write:[[0,1],[0,1]],
    hint:'Multiply the coffee destination row by the two current shares. In a steady state, its result is c.',challenge:true,spoken:''},
   {id:'S23-06',at:220,voiceEnd:264,name:'Solve the fixed point and watch both starts converge',heading:'Sixty percent, from either start.',mark:'SOLUTION',
    visual:'stats-markov-limit',diagramEnd:39,
    lines:[['m','c=0.8c+0.3(1-c)'],['m','0.5c=0.3\\quad\\Longrightarrow\\quad c=0.6'],['m','T\\binom{0.6}{0.4}=\\binom{0.6}{0.4}']],write:[[2,11],[15,11],[28,13]],
    spoken:'The next coffee share is point eight c plus point three times one minus c. Set it equal to c and simplify. That leaves point five c equals point three, so c is point six and tea gets point four. Multiply the resulting column by T once to check that it stays put. Look what happens from opposite starts: both approach sixty percent, though one comes down to it and the other rises.'},
   {id:'S23-07',at:277,voiceEnd:314,name:'TI-Nspire: store both matrices, then calculate week two',heading:'Raise the matrix, not its entries.',mark:'TI-NSPIRE CALCULATOR',calculator:'week2',
    lines:[['m','T^2\\mathbf v_0=\\binom{0.7}{0.3}']],write:[[35,8]],
    spoken:'On a Calculator page, use the matrix template to store t as a two-by-two matrix. Put point eight and point three across the top row, then point two and point seven. Store s as a two-by-one column, with one above zero. Type t squared, press right to leave the exponent, multiply by s and press Enter. The display confirms our two-week prediction.'},
   {id:'S23-08',at:324,voiceEnd:340,name:'TI-Nspire: compare a longer finite prediction',heading:'Closer is not the same as equal.',mark:'TI-NSPIRE CALCULATOR',calculator:'week10',
    lines:[['m','T^{10}\\mathbf v_0\\approx\\binom{0.60039}{0.39961}']],write:[[9,8]],
    spoken:'Keep the stored matrix and starting column, but change the exponent to ten. The coffee share is now very close to point six. This is still a finite prediction. The exact steady state came from the equation, not a big exponent.'},
   {id:'S23-09',at:346,voiceEnd:357,name:'Keep the convention and the time horizon straight',heading:'Steady shares. Moving people.',mark:'KEEP THIS',lines:[],write:[],
    spoken:'State your convention. Use a power of T for a finite prediction and solve the fixed-point equation for a steady state. Unchanged proportions do not mean unchanged people.'}
  ]};
})();
