window.QB_EXPLAINERS.lessons.G16=(()=>{
 const groups=[
  [['m','ctrl','templates','menu','7','1','1','3','tab','3','enter'],['m','Ctrl','Templates','Menu','7','1','1','3','Tab','3','Enter'],'Store a 3 × 3 adjacency matrix. Use A, B, C for both rows and columns.'],
  [['0','tab','1','tab','1','tab','1','tab','0','tab','1','tab','1','tab','1','tab','0','enter'],['0','Tab','1','Tab','1','Tab','1','Tab','0','Tab','1','Tab','1','Tab','1','Tab','0','Enter'],'Enter a zero on the diagonal and ones everywhere else.'],
  [['m','square','enter'],['m','x²','Enter'],'Row A, column A counts the two walks back to A.']
 ];
 return {
 title:'Graphs, adjacency matrices and Euler or Hamilton routes',duration: 256.7,board:'pen',
 audio: {status:'ready', clipDirectory:'audio/g16/', clips:{'G16-01':'G16-01.mp3','G16-02':'G16-02.mp3','G16-03':'G16-03.mp3','G16-04':'G16-04.mp3','G16-06':'G16-06.mp3','G16-07':'G16-07.mp3','G16-08':'G16-08.mp3'}},
 calculator:{kind:'matrix-adjacency',replay:groups.flatMap(g=>g[0]).map((key,i)=>[[2.5,2.7,2.9,3.1,3.4,3.6,3.8,4,4.2,4.4,4.6,4.9,5.1,5.3,5.5,5.7,5.9,6.1,6.3,6.6,6.8,7,7.2,7.4,7.6,7.8,8.1,8.3,8.5,8.7,9.5,10.3][i],key]),
  steps:groups.map(([,keys,t])=>[...keys,t])},
 beats:[
  {id:'G16-01',at:0,voiceEnd:17.3,name:'Keep only the connections',heading:'What does the map need to show?',mark:'HOOK',
   visual:'railway-network',diagramEnd:24,write:[],lines:[],
   spoken:'A map of a railway network does not need to show realistic distances or curves to tell us which stations connect. Graph theory keeps the essential information: vertices and edges. Once the network is abstracted, we can ask different kinds of route questions.'},
  {id:'G16-02',at:27.5,voiceEnd:59.7,name:'Edges and vertices answer different questions',heading:'One route, two tests.',mark:'METHOD',
   visual:'network-route-contrast',diagramEnd:40,write:[[3.5,5.4],[8.9,6.7],[15.6,8.7],[24.3,9]],
   lines:[['t','Trail: don’t repeat edges.'],['t','Path: don’t repeat vertices.'],['t','Euler: every edge. Hamilton: every vertex.'],['t','Euler circuit: all degrees even.']],
   spoken:'A walk may repeat vertices and edges. A trail does not repeat edges; a path does not repeat vertices. A circuit is a closed trail; a cycle is a closed path apart from the repeated starting vertex. Eulerian routes use every edge once; Hamiltonian routes visit every vertex once. A connected undirected graph has an Euler circuit if every vertex degree is even, and an open Euler trail if exactly two vertices have odd degree.'},
  {id:'G16-03',at:71,voiceEnd:105.6,name:'Count two-step walks',heading:'Square the adjacency matrix.',mark:'WORKED EXAMPLE',
   visual:'network-two-walks',diagramEnd:43,write:[[5.8,8.4],[14.2,7.2],[21.4,9]],
   lines:[['m','M=\\begin{pmatrix}0&1&0\\\\1&0&1\\\\0&1&0\\end{pmatrix}'],
    ['m','M^2=\\begin{pmatrix}1&0&1\\\\0&2&0\\\\1&0&1\\end{pmatrix}'],
    ['m','(M^2)_{AC}=1,\\quad (M^2)_{BB}=2']],
   spoken:'Consider vertices A, B, C with edges AB and BC only. Its adjacency matrix, in order A, B, C, has rows zero one zero, one zero one, zero one zero. The square of the matrix counts two-step walks. Entry A, C is one, corresponding to A to B to C. Entry B, B is two, corresponding to B to A to B and B to C to B. The degrees are one, two, one, so there is an Euler trail from A to C but no Euler circuit.'},
  {id:'G16-04',at:117.5,voiceEnd:131.5,name:'Your turn: add edge AC',heading:'What changes if AC opens?',mark:'YOUR TURN',
   visual:'network-triangle-try',diagramEnd:13,write:[],lines:[],
   spoken:'Add edge AC to the network. Does the new graph have an Euler circuit? Does it have a Hamiltonian cycle? Write its new adjacency matrix, and find the number of two-step walks from A back to A.'},
  {id:'G16-05',at:135,voiceEnd:135,name:'Think',heading:'Trace a route back to A.',mark:'PAUSE & SOLVE',
   visual:'network-triangle-try',write:[],lines:[],
   hint:'All three vertices now have degree two. For a two-step walk, go to one neighbour and return.',
   challenge:true,spoken:''},
  {id:'G16-06',at:175,voiceEnd:205.8,name:'A circuit, a cycle and two short walks',heading:'A–B–C–A does both.',mark:'SOLUTION',
   visual:'network-triangle-reveal',diagramEnd:36,write:[[13.6,7.8],[21.4,10]],
   lines:[['m','M\'=\\begin{pmatrix}0&1&1\\\\1&0&1\\\\1&1&0\\end{pmatrix}'],['m','({M\'}^2)_{AA}=2']],
   spoken:'Every vertex has degree two, so the triangle has an Euler circuit A-B-C-A. That is also a Hamiltonian cycle, because it visits each vertex once before returning. The matrix has zero on its diagonal and one in every off-diagonal entry. Two-step walks A to A are A-B-A and A-C-A, so the first diagonal entry of its square is two. A larger graph can have one route property but not the other.'},
  {id:'G16-07',at:214.5,voiceEnd:234.3,name:'Read the entry on the TI-Nspire',heading:'Start is the row. End is the column.',mark:'TI-NSPIRE CALCULATOR',calculator:true,
   write:[[2.5,7.1],[9.6,10]],lines:[['m','{M\'}^2=\\begin{pmatrix}2&1&1\\\\1&2&1\\\\1&1&2\\end{pmatrix}'],['m','({M\'}^2)_{AA}=2']],
   spoken:'Enter the adjacency matrix and square it on the calculator. Select the entry corresponding to your start and end vertices. Matrix powers count walks of that exact length; they do not automatically count simple paths. For directed networks use entries in the chosen from-to orientation consistently.'},
  {id:'G16-08',at:237.8,voiceEnd:251,name:'Choose what to count',heading:'Walks, edges or vertices?',mark:'KEEP THIS',
   visual:'network-route-quick',diagramEnd:14,write:[[4.2,4.2],[8.4,7]],
   lines:[['t','Euler: edges. Hamilton: vertices.'],['t','Matrix powers: walks.']],
   spoken:'Edges versus vertices is the big distinction: Euler uses edges, Hamilton uses vertices. Matrix powers count walks, so know what sort of route the problem is actually asking for.'}
 ]};
})();
