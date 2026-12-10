window.QB_EXPLAINERS.lessons.F15={
 "title": "Odd, even and periodic functions",
 "duration": 181.9,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/f15/",
  "clips": {
   "F15-01": "F15-01.mp3",
   "F15-08": "F15-08.mp3",
   "F15-03": "F15-03.mp3",
   "F15-09": "F15-09.mp3",
   "F15-11": "F15-11.mp3",
   "F15-12": "F15-12.mp3"
  }
 },
 "beats": [
  {
   "id": "F15-01",
   "at": 0,
   "voiceEnd": 14.2,
   "name": "Mirror or half-turn?",
   "heading": "Two kinds of symmetry.",
   "mark": "HOOK",
   "visual": "symmetry-half-turn",
   "diagramEnd": 16,
   "write": [],
   "lines": [],
   "spoken": "Hide half a graph. Could you sketch the missing half by holding up a mirror, or would you have to turn the page upside down? Try replacing x with negative x. The algebra tells you whether either move works."
  },
  {
   "id": "F15-08",
   "at": 19.5,
   "voiceEnd": 39.2,
   "name": "Test a mirror and a half-turn",
   "heading": "Replace x with −x.",
   "mark": "METHOD",
   "lines": [
    [
     "m",
     "x\\in D\\;\\Longrightarrow\\;-x\\in D"
    ],
    [
     "m",
     "f(-x)=f(x)\\qquad\\text{even}"
    ],
    [
     "m",
     "f(-x)=-f(x)\\qquad\\text{odd}"
    ]
   ],
   "write": [
    [
     2.5,
     3.6
    ],
    [
     6.1,
     4.5
    ],
    [
     10.6,
     9
    ]
   ],
   "spoken": "First check the domain. For each input you need its opposite as well. If the outputs match for every pair, the graph mirrors in the y axis: even. If every output changes sign, the half turn about the origin puts the graph back on itself: odd. A function can pass neither test."
  },
  {
   "id": "F15-03",
   "at": 42.7,
   "voiceEnd": 73.6,
   "name": "Prove that a function is odd",
   "heading": "Replace every x with −x.",
   "mark": "WORKED EXAMPLE",
   "visual": "symmetry-rational",
   "diagramEnd": 26,
   "write": [
    [
     2.5,
     6
    ],
    [
     8.5,
     9
    ],
    [
     17.5,
     11
    ]
   ],
   "lines": [
    [
     "m",
     "h(x)=\\dfrac{x^3}{x^2+1}"
    ],
    [
     "m",
     "h(-x)=\\dfrac{(-x)^3}{(-x)^2+1}"
    ],
    [
     "m",
     "h(-x)=-\\dfrac{x^3}{x^2+1}=-h(x)"
    ]
   ],
   "spoken": "Is h odd? The denominator is positive for every real x, so the domain is all real numbers. Now replace every x with negative x, including the one in the denominator. The cube changes sign, and the square does not. That leaves exactly the negative of h of x, so every point x comma y has a partner at negative x comma negative y. Checking one pair of points could rule out a symmetry but could never prove it."
  },
  {
   "id": "F15-09",
   "at": 77.1,
   "voiceEnd": 94.7,
   "name": "Your turn: a reflection and a horizontal shift",
   "heading": "Is it even? When does it repeat?",
   "mark": "YOUR TURN",
   "lines": [
    [
     "m",
     "k(x)=\\cos(2x),\\quad x\\in\\mathbb R"
    ],
    [
     "t",
     "Even, odd or neither? Find the smallest positive period."
    ]
   ],
   "write": [
    [
     2.5,
     3.6
    ],
    [
     6.1,
     8
    ]
   ],
   "spoken": "Now try cosine of two x, with x measured in radians. Replacing x with negative x tests reflection. That tells you nothing by itself about repeats. For the second part, look for the smallest positive shift that gives the same output for every x."
  },
  {
   "id": "F15-10",
   "at": 98.2,
   "voiceEnd": 98.2,
   "name": "Think",
   "heading": "Start with the input inside cosine.",
   "mark": "PAUSE & SOLVE",
   "lines": [
    [
     "m",
     "k(x)=\\cos(2x),\\quad x\\in\\mathbb R"
    ],
    [
     "t",
     "Even, odd or neither? Find the smallest positive period."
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
   "hint": "Cosine is even. For the period, a shift of T in x adds 2T to the angle.",
   "challenge": true
  },
  {
   "id": "F15-11",
   "visual": "symmetry-period",
   "diagramEnd": 21,
   "at": 135.2,
   "voiceEnd": 157.2,
   "name": "Reveal the parity and the period",
   "heading": "Two different symmetries.",
   "mark": "SOLUTION",
   "lines": [
    [
     "m",
     "k(-x)=\\cos(-2x)=\\cos(2x)=k(x)"
    ],
    [
     "m",
     "k(x+T)=\\cos(2x+2T)"
    ],
    [
     "m",
     "2T=2\\pi\\quad\\Longrightarrow\\quad T=\\pi"
    ]
   ],
   "write": [
    [
     2.5,
     7
    ],
    [
     9.5,
     6
    ],
    [
     17.9,
     8
    ]
   ],
   "spoken": "Cosine of negative two x equals cosine of two x for every x, so this function is even. To repeat the entire graph, shift x by T. The angle then shifts by two T. The smallest positive full repeat of cosine is two pi, so two T equals two pi and the period is pi."
  },
  {
   "id": "F15-12",
   "at": 164.6,
   "voiceEnd": 178.4,
   "name": "Recap",
   "heading": "Reflect, rotate or repeat?",
   "mark": "KEEP THIS",
   "lines": [
    [
     "m",
     "f(-x)=f(x)\\qquad f(-x)=-f(x)"
    ],
    [
     "m",
     "f(x+T)=f(x)\\quad(T>0)"
    ]
   ],
   "write": [
    [
     2.5,
     3.6
    ],
    [
     6.1,
     6
    ]
   ],
   "spoken": "Changing the sign of the input tests even or odd symmetry. Adding a fixed positive amount tests periodicity. Each identity must work for every input, not just for a point you picked."
  }
 ]
};
