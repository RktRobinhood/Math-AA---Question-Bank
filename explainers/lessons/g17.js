window.QB_EXPLAINERS.lessons.G17={
 "title": "Minimum spanning trees with Kruskal and Prim",
 "duration": 225.4,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/g17/",
  "clips": {
   "G17-09": "G17-09.mp3",
   "G17-10": "G17-10.mp3",
   "G17-03": "G17-03.mp3",
   "G17-11": "G17-11.mp3",
   "G17-12": "G17-12.mp3",
   "G17-13": "G17-13.mp3",
   "G17-14": "G17-14.mp3"
  }
 },
 "beats": [
  {
   "id": "G17-09",
   "at": 0,
   "voiceEnd": 14.4,
   "name": "The cheapest cable network",
   "heading": "Connect every building. Pay for as little cable as possible.",
   "mark": "HOOK",
   "lines": [],
   "write": [],
   "spoken": "Four buildings need to share a cable network. The numbers show the cost of each possible link. Every building must be able to reach every other one, but not every pair needs a direct cable. Which links should the town buy?",
   "visual": "weighted-network-tree-hook",
   "diagramEnd": 8
  },
  {
   "id": "G17-10",
   "at": 17.9,
   "voiceEnd": 41.2,
   "name": "Two ways to grow a tree",
   "heading": "Keep every vertex connected without making a cycle.",
   "mark": "METHOD",
   "lines": [
    [
     "t",
     "Kruskal: scan all links; skip cycles."
    ],
    [
     "t",
     "Prim: grow out from the current tree."
    ]
   ],
   "write": [
    [
     9.4,
     6.5
    ],
    [
     15.9,
     10
    ]
   ],
   "spoken": "A minimum spanning tree connects all the vertices at the lowest total cost. On this map, four buildings need just three links. With Kruskal, scan all the links from cheapest to most expensive and skip one if it closes a loop. With Prim, start at a single building. Look only at links leaving what you've already connected and take the cheapest one."
  },
  {
   "id": "G17-03",
   "at": 47.3,
   "voiceEnd": 75.9,
   "name": "Two orders, same tree weight",
   "heading": "Three edges connect four vertices.",
   "mark": "WORKED EXAMPLE",
   "lines": [
    [
     "m",
     "\\text{Kruskal: }BC,AB,CD"
    ],
    [
     "m",
     "\\text{Prim from }A:\\ AB,BC,CD"
    ],
    [
     "m",
     "\\text{Total}=1+2+3=6"
    ]
   ],
   "write": [
    [
     2.5,
     9
    ],
    [
     16.5,
     5.2
    ],
    [
     21.7,
     12
    ]
   ],
   "spoken": "For that example, Kruskal chooses BC weight one, AB weight two, and CD weight three. All four vertices are now connected with three edges, total six. Adding AC would make a cycle and is unnecessary. Prim starting at A chooses AB, then BC, then CD, also weight six. Different orders can give the same optimum; ties may give different minimum trees.",
   "visual": "weighted-network-compare",
   "diagramEnd": 32
  },
  {
   "id": "G17-11",
   "at": 84.5,
   "voiceEnd": 99.3,
   "name": "The quote for CD goes up",
   "heading": "Same network, new cost.",
   "mark": "YOUR TURN",
   "lines": [],
   "write": [],
   "spoken": "The link from C to D now costs six instead of three. Run Kruskal again. Which link do you skip after choosing BC and AB? Which link do you buy to reach D, and what is the new cost?",
   "visual": "weighted-network-tree-try",
   "diagramEnd": 7
  },
  {
   "id": "G17-05",
   "at": 102.8,
   "voiceEnd": 102.8,
   "name": "Choose the three links",
   "heading": "Which tree costs the least?",
   "mark": "PAUSE & SOLVE",
   "lines": [
    [
     "m",
     "AB=2,\\ AC=4,\\ BC=1"
    ],
    [
     "m",
     "BD=5,\\ CD=6"
    ]
   ],
   "write": [
    [
     0,
     1
    ],
    [
     0,
     1
    ]
   ],
   "spoken": "",
   "challenge": true,
   "hint": "After AB and BC, A and C are already connected through B.",
   "check": {
    "choices": [
     "AB, BC, BD (8)",
     "AB, BC, CD (9)",
     "AB, BC, AC (7)"
    ],
    "correct": "AB, BC, BD (8)",
    "pass": "Yes. BD reaches D and costs less than CD.",
    "retry": "A, B and C are already connected. Choose a link to D without making a loop."
   }
  },
  {
   "id": "G17-12",
   "at": 140.8,
   "voiceEnd": 162.2,
   "name": "Why a cheap edge is skipped",
   "heading": "Skip AC. Buy BD.",
   "mark": "SOLUTION",
   "lines": [
    [
     "m",
     "BC,AB,BD"
    ],
    [
     "m",
     "1+2+5=8"
    ]
   ],
   "write": [
    [
     2.5,
     8
    ],
    [
     18,
     9
    ]
   ],
   "spoken": "After taking BC and AB, A can already reach C through B. AC costs four, but adding it would close a cycle and still leave D untouched. The cheapest link that brings D in is BD, at five. Stop there. All four buildings are connected, and the total is one plus two plus five, or eight.",
   "visual": "weighted-network-tree-reveal",
   "diagramEnd": 21
  },
  {
   "id": "G17-13",
   "at": 171.3,
   "voiceEnd": 196.2,
   "name": "Use Prim from D",
   "heading": "Scan from the selected rows to unvisited columns.",
   "mark": "MATRIX METHOD",
   "lines": [
    [
     "m",
     "\\begin{array}{c|rrrr}&A&B&C&D\\\\\\hline A&-&2&4&-\\\\ B&2&-&1&5\\\\ C&4&1&-&6\\\\ D&-&5&6&-\\end{array}"
    ],
    [
     "m",
     "D\\to B,\\quad B\\to C,\\quad B\\to A"
    ],
    [
     "m",
     "5+1+2=8"
    ]
   ],
   "write": [
    [
     2.5,
     4.8
    ],
    [
     7.3,
     13.8
    ],
    [
     21.1,
     5
    ]
   ],
   "spoken": "Start from D this time. In row D, only B and C are reachable. Five beats six, so start with DB even though BC is cheaper. With D and B selected, check their links to A and C. BC wins at one. Then only A remains; BA at two beats CA at four. You got the same total, eight, without ever sorting every edge."
  },
  {
   "id": "G17-14",
   "at": 200.9,
   "voiceEnd": 216.2,
   "name": "Check your tree",
   "heading": "All vertices. No cycles. Lowest total cost.",
   "mark": "KEEP THIS",
   "lines": [
    [
     "m",
     "4\\text{ vertices},\\quad 3\\text{ links},\\quad 8\\text{ total}"
    ]
   ],
   "write": [
    [
     2.5,
     11
    ]
   ],
   "spoken": "Kruskal scans all the links and skips cycles. Prim always grows from the part you've connected so far. Whichever method you use, check that every building is connected, no loop was added, and you counted only the three links you bought.",
   "visual": "weighted-network-tree-reveal",
   "diagramEnd": 21
  }
 ]
};
