(() => {
 const transition='0.8,0.3;0.2,0.7';
 const path=n=>'../calculator-skills/markov-chains/index.html?mode=try&transition='+encodeURIComponent(transition)+'&state=1%2C0&steps='+n;
 const power=n=>['t','power',...String(n),'right','mul','s','enter'];
 const replay=(n,setUp,times)=>{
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
   return {kind:'markov-chain',prefilled:!setUp,replay:[...setup,...seq].map(([,key],i)=>[times[i],key]),steps,path:path(n)};
 };
 window.QB_EXPLAINERS.lessons.S23={
  title:'Markov chains, transition matrices and steady state',duration: 288.3,board:'pen',
  audio: {status:'ready', clipDirectory:'audio/s23/', clips:{'S23-01':'S23-01.mp3','S23-02':'S23-02.mp3','S23-03':'S23-03.mp3','S23-04':'S23-04.mp3','S23-06':'S23-06.mp3','S23-07':'S23-07.mp3','S23-08':'S23-08.mp3','S23-09':'S23-09.mp3'}},
  calculators:{week2:replay(2,true,[2.5,2.7,2.9,3.1,3.4,3.8,4.1,4.4,4.7,5.1,5.4,5.8,6.1,6.2,6.3,6.7,6.9,7.1,7.3,7.8,9.6,9.7,9.8,10.2,10.4,10.6,10.8,11.3,11.7,11.8,11.9,12,12.2,12.3,12.4,12.5,12.8,13.1,13.5,13.8,14.1,14.3,14.5,15.1,15.6,16.2,16.8,17.3,19.6,20,21.3]),week10:replay(10,false,[3.6,4.1,4.9,5.1,5.3,5.5,5.7,5.9])},
  beats:[
   {id:'S23-01',at:0,voiceEnd:19.6,name:'People switch, even when proportions settle',heading:'Coffee this week. Tea next?',mark:'HOOK',
    visual:'stats-markov-flow',diagramEnd:24,lines:[],write:[],
    spoken:'Imagine everyone in town starts the week drinking coffee. Some try tea next week. After that, some switch back. A Markov chain tracks those changes. The surprise is that the town can settle into a steady coffee-to-tea split even while individual people keep changing their minds.'},
   {id:'S23-02',at:27.5,voiceEnd:57.4,name:'Read columns as starting states',heading:'From the column, to the row.',mark:'METHOD',
    lines:[['m','\\sum_iT_{ij}=1'],['m','\\mathbf v_{n+1}=T\\mathbf v_n,\\quad \\mathbf v_n=T^n\\mathbf v_0'],['m','T\\mathbf v=\\mathbf v,\\quad\\sum_i v_i=1']],write:[[9.6,5.4],[15,7.8],[22.8,14]],
    spoken:'We write the proportions as a column. Then each column of the transition matrix is one starting state, and each row is a destination. Each column sums to one. Multiply on the left by T for one step. Repeat n times and you get T to the n times the starting column. A steady state is a column that T leaves unchanged. Its entries still sum to one. A steady state can exist without every starting column converging to it.'},
   {id:'S23-03',at:67.8,voiceEnd:100.5,name:'Follow coffee and tea for two weeks',heading:'All coffee is just the starting point.',mark:'WORKED EXAMPLE',
    lines:[['m','T=\\begin{pmatrix}0.8&0.3\\\\0.2&0.7\\end{pmatrix}'],['m','\\mathbf v_0=\\binom{1}{0},\\quad\\mathbf v_1=\\binom{0.8}{0.2}'],['m','\\mathbf v_2=\\binom{0.8(0.8)+0.3(0.2)}{0.2(0.8)+0.7(0.2)}=\\binom{0.7}{0.3}']],write:[[3.2,12.1],[15.3,7.2],[22.5,18]],
    spoken:'Coffee is first in both lists. Eighty percent of coffee drinkers stay with coffee. The other twenty percent switch to tea. Thirty percent of tea drinkers switch to coffee and seventy percent stay with tea. If everyone starts with coffee, week one is the first column of T: point eight and point two. In week two, coffee gets point eight times the current coffee share, plus point three times the current tea share. That is point seven; tea is point three.'},
   {id:'S23-04',at:111.8,voiceEnd:126.1,name:'Your turn: find the steady coffee share',heading:'What share could stay unchanged?',mark:'YOUR TURN',
    lines:[['m','\\mathbf v=\\binom{c}{1-c}'],['m','\\text{Next coffee share}=c']],write:[[3.7,4.8],[8.5,7]],
    spoken:'What percentage drink coffee at steady state? Call the current coffee share c and the tea share one minus c. The next coffee share has two contributions. Write them down and set their sum equal to c.'},
   {id:'S23-05',at:130.8,voiceEnd:130.8,name:'Think',heading:'Set next week equal to this week.',mark:'PAUSE & SOLVE',
    lines:[['m','\\mathbf v=\\binom{c}{1-c}'],['m','\\text{Next coffee share}=c']],write:[[0,1],[0,1]],
    hint:'Multiply the coffee destination row by the two current shares. In a steady state, its result is c.',challenge:true,spoken:''},
   {id:'S23-06',at:175.8,voiceEnd:205.4,name:'Solve the fixed point and watch both starts converge',heading:'Sixty percent, from either start.',mark:'SOLUTION',
    visual:'stats-markov-limit',diagramEnd:39,
    lines:[['m','c=0.8c+0.3(1-c)'],['m','0.5c=0.3\\quad\\Longrightarrow\\quad c=0.6'],['m','T\\binom{0.6}{0.4}=\\binom{0.6}{0.4}']],write:[[2.5,7.4],[9.9,7.2],[17.1,13]],
    spoken:'The next coffee share is point eight c plus point three times one minus c. Set it equal to c and simplify. That leaves point five c equals point three, so c is point six and tea gets point four. Multiply the resulting column by T once to check that it stays put. Look what happens from opposite starts: both approach sixty percent, though one comes down to it and the other rises.'},
   {id:'S23-07',at:218.3,voiceEnd:244.4,name:'TI-Nspire: store both matrices, then calculate week two',heading:'Raise the matrix, not its entries.',mark:'TI-NSPIRE CALCULATOR',calculator:'week2',
    lines:[['m','T^2\\mathbf v_0=\\binom{0.7}{0.3}']],write:[[23,8]],
    spoken:'On a Calculator page, use the matrix template to store t as a two-by-two matrix. Put point eight and point three across the top row, then point two and point seven. Store s as a two-by-one column, with one above zero. Type t squared, press right to leave the exponent, multiply by s and press Enter. The display confirms our two-week prediction.'},
   {id:'S23-08',at:252.8,voiceEnd:268.6,name:'TI-Nspire: compare a longer finite prediction',heading:'Closer is not the same as equal.',mark:'TI-NSPIRE CALCULATOR',calculator:'week10',
    lines:[['m','T^{10}\\mathbf v_0\\approx\\binom{0.60039}{0.39961}']],write:[[5.9,8]],
    spoken:'Keep the stored matrix and starting column, but change the exponent to ten. The coffee share is now very close to point six. This is still a finite prediction. The exact steady state came from the equation, not a big exponent.'},
   {id:'S23-09',at:272.1,voiceEnd:284.8,name:'Keep the convention and the time horizon straight',heading:'Steady shares. Moving people.',mark:'KEEP THIS',lines:[],write:[],
    spoken:'State your convention. Use a power of T for a finite prediction and solve the fixed-point equation for a steady state. Unchanged proportions do not mean unchanged people.'}
  ]};
})();
