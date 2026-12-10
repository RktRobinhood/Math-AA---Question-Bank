window.QB_EXPLAINERS.lessons.G22={
 "title": "Route inspection with four odd vertices",
 "duration": 208.4,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/g22/",
  "clips": {
   "G22-01": "G22-01.mp3",
   "G22-02": "G22-02.mp3",
   "G22-03": "G22-03.mp3",
   "G22-04": "G22-04.mp3",
   "G22-06": "G22-06.mp3",
   "G22-07": "G22-07.mp3",
   "G22-08": "G22-08.mp3"
  }
 },
 "beats": [
  {
   "id": "G22-01",
   "at": 0,
   "voiceEnd": 17.8,
   "name": "Cover every road",
   "heading": "The crew must return to A.",
   "mark": "HOOK",
   "lines": [],
   "write": [],
   "spoken": "The inspection crew starts at A. It needs to travel every road and finish back at A. Visiting every junction is not enough. Start by tracing the seven roads: a trip that travels them all at least once costs at least twenty-three kilometres.",
   "visual": "weighted-network-cover-hook",
   "diagramEnd": 18
  },
  {
   "id": "G22-02",
   "at": 21.5,
   "voiceEnd": 44.3,
   "name": "Pair arrivals and departures",
   "heading": "A closed route uses an even number of edges at each vertex.",
   "mark": "METHOD",
   "lines": [
    [
     "t",
     "Odd degree: A, B, C and D"
    ],
    [
     "t",
     "Even degree: E"
    ]
   ],
   "write": [
    [
     7.6,
     5.4
    ],
    [
     13,
     7
    ]
   ],
   "spoken": "In a closed route, every arrival is paired with a departure. That includes the depot. On our map, A, B, C and D each have three roads; E has two. A repeated path adds one to the degree at each endpoint and two at any junction it passes through. So we pair the odd vertices and repeat a path for each pair.",
   "visual": "weighted-network-cover-parity",
   "diagramEnd": 17
  },
  {
   "id": "G22-03",
   "at": 47.8,
   "voiceEnd": 71.1,
   "name": "Find shortest paths between the odd vertices",
   "heading": "Use path lengths, not just direct roads.",
   "mark": "WORKED EXAMPLE",
   "lines": [
    [
     "m",
     "AB=1,\\quad AC=3,\\quad AD=3"
    ],
    [
     "m",
     "BC=4,\\quad BD=2,\\quad CD=6"
    ]
   ],
   "write": [
    [
     3.5,
     6
    ],
    [
     9.5,
     10
    ]
   ],
   "spoken": "For each pair, find its shortest path. A to C is three through E. A to D is three through B. B to C is four through A and E, which beats the direct road of five. C to D is six through E, A and B. The direct road from C to D costs eight, so don't just copy the edge weight.",
   "visual": "weighted-network-cover-distances",
   "diagramEnd": 25
  },
  {
   "id": "G22-04",
   "at": 76.3,
   "voiceEnd": 94,
   "name": "Your turn: choose two pairs",
   "heading": "Which pairing adds the least distance?",
   "mark": "YOUR TURN",
   "lines": [
    [
     "m",
     "AB=1,\\ AC=3,\\ AD=3"
    ],
    [
     "m",
     "BC=4,\\ BD=2,\\ CD=6"
    ]
   ],
   "write": [
    [
     2.5,
     8
    ],
    [
     11,
     7
    ]
   ],
   "spoken": "Use our six shortest distances. Try all three ways to pair A, B, C and D, using every odd vertex exactly once. Which adds the fewest kilometres? Then include the twenty-three kilometres needed to cover the original roads."
  },
  {
   "id": "G22-05",
   "at": 97.8,
   "voiceEnd": 97.8,
   "name": "Think",
   "heading": "Pair all four odd vertices.",
   "mark": "PAUSE & SOLVE",
   "lines": [
    [
     "m",
     "AB=1,\\ AC=3,\\ AD=3"
    ],
    [
     "m",
     "BC=4,\\ BD=2,\\ CD=6"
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
   "hint": "Once you choose the partner of A, the other pair is fixed. Compare both distances.",
   "check": {
    "choices": [
     "AB and CD",
     "AC and BD",
     "AD and BC"
    ],
    "correct": "AC and BD",
    "pass": "Yes. Add the shortest distances for those two paths, then include every original road once.",
    "retry": "Do not stop at the cheapest single pair. Add the two distances for each complete pairing."
   }
  },
  {
   "id": "G22-06",
   "at": 137.8,
   "voiceEnd": 162.3,
   "name": "Compare all three totals",
   "heading": "The two cheapest paths need not use the closest pair.",
   "mark": "SOLUTION",
   "lines": [
    [
     "m",
     "AB+CD=1+6=7"
    ],
    [
     "m",
     "AC+BD=3+2=5"
    ],
    [
     "m",
     "AD+BC=3+4=7"
    ]
   ],
   "write": [
    [
     2.5,
     4.5
    ],
    [
     7,
     5.1
    ],
    [
     12.1,
     6
    ]
   ],
   "spoken": "A to B is the cheapest single pair, but it leaves C to D, for a total of seven. A to C plus B to D is three plus two, which is five. A to D plus B to C is seven again. Repeat A to E to C, and repeat B to D. The distance is twenty-three plus five, or twenty-eight kilometres."
  },
  {
   "id": "G22-07",
   "at": 165.8,
   "voiceEnd": 189.7,
   "name": "Trace a closed route",
   "heading": "A 28 km tour reaches the lower bound.",
   "mark": "SOLUTION",
   "lines": [
    [
     "m",
     "A\\to B\\to D\\to A\\to E\\to C"
    ],
    [
     "m",
     "C\\to B\\to D\\to C\\to E\\to A"
    ],
    [
     "m",
     "23+5=28\\text{ km}"
    ]
   ],
   "write": [
    [
     2.5,
     4.2
    ],
    [
     6.7,
     7
    ],
    [
     15.2,
     7
    ]
   ],
   "spoken": "Follow the route from A, and continue from C on the second line. We cover every road, including the direct road between C and D, even though that's not one of the repeated roads. Every vertex now has even degree. We have achieved the required minimum: the route pays for every road once, plus the cheapest possible repeats for all four odd vertices.",
   "visual": "weighted-network-cover-reveal",
   "diagramEnd": 24
  },
  {
   "id": "G22-08",
   "at": 193.3,
   "voiceEnd": 204.9,
   "name": "What to repeat",
   "heading": "Cover the roads. Pair the odd vertices.",
   "mark": "KEEP THIS",
   "lines": [
    [
     "t",
     "Compare complete pairings using shortest paths."
    ]
   ],
   "write": [
    [
     2.5,
     9
    ]
   ],
   "spoken": "Find the odd vertices, compare the full pairings using shortest paths, and repeat the cheapest routes. Then check your tour closes and covers every original road."
  }
 ]
};
