window.QB_EXPLAINERS.lessons.C13={
 "title": "Signed area and area between curves",
 "duration": 260.6,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/c13/",
  "clips": {
   "C13-01": "C13-01.mp3",
   "C13-02": "C13-02.mp3",
   "C13-03": "C13-03.mp3",
   "C13-04": "C13-04.mp3",
   "C13-05": "C13-05.mp3",
   "C13-07": "C13-07.mp3",
   "C13-08": "C13-08.mp3",
   "C13-09": "C13-09.mp3",
   "C13-10": "C13-10.mp3"
  }
 },
 "calculator": {
  "kind": "density-integral",
  "pathByCourse": {
   "aa-sl": "../calculator-skills/area-between/index.html?course=aa-sl&mode=try&f=x%5E2-1&g=0&lower=-2&upper=2",
   "aa-hl": "../calculator-skills/area-between/index.html?course=aa-hl&mode=try&f=x%5E2-1&g=0&lower=-2&upper=2",
   "ai-hl": "../calculator-skills/integral/index.html?course=ai-hl&mode=try&expr=x%5E2-1&lower=-2&upper=2"
  },
  "expr": "x-x^2",
  "bounds": [
   0,
   1
  ],
  "replay": [
   [
    5.5,
    "menu"
   ],
   [
    6,
    "6"
   ],
   [
    6.5,
    "6"
   ],
   [
    8.4,
    "0"
   ],
   [
    8.6,
    "enter"
   ],
   [
    8.8,
    "1"
   ],
   [
    10.1,
    "enter"
   ]
  ],
  "steps": [
   [
    "Menu",
    "6",
    "6",
    "With the difference plotted, choose Analyze Graph, then Integral."
   ],
   [
    "0",
    "Enter",
    "Set the left intersection as the lower bound."
   ],
   [
    "1",
    "Enter",
    "Set the right intersection as the upper bound."
   ]
  ]
 },
 "beats": [
  {
   "id": "C13-01",
   "at": 0,
   "voiceEnd": 16.8,
   "name": "When area cancels",
   "heading": "The integral keeps the signs.",
   "mark": "HOOK",
   "spoken": "These two regions have the same size, but one is above the axis and one is below. Add their signed contributions and you get zero. That does not mean there is no area. It means the positive and negative contributions cancel.",
   "lines": [],
   "write": [],
   "visual": "calc-area-opposite",
   "diagramEnd": 25
  },
  {
   "id": "C13-02",
   "at": 28.5,
   "voiceEnd": 43.2,
   "name": "Choose the boundaries",
   "heading": "Split where the sign or order changes.",
   "mark": "CONCEPT",
   "spoken": "For the area between a curve and the x-axis, split where the curve changes sign and add the magnitudes. For two curves, integrate the upper function minus the lower one. If they swap order, start a new integral.",
   "lines": [
    [
     "m",
     "A=\\int_a^b |f(x)|\\,\\mathrm dx"
    ],
    [
     "m",
     "A=\\int_a^b |f(x)-g(x)|\\,\\mathrm dx"
    ]
   ],
   "write": [
    [
     2.5,
     5
    ],
    [
     7.5,
     8
    ]
   ]
  },
  {
   "id": "C13-03",
   "at": 47.5,
   "voiceEnd": 63.6,
   "name": "Find where the curves meet",
   "heading": "Find the limits before integrating.",
   "mark": "WORKED EXAMPLE",
   "spoken": "Where do y equals x and y equals x squared meet? Set the expressions equal and factor. The intersections are at x equals zero and one. Between them, half is bigger than one quarter, so the line is above the parabola.",
   "lines": [
    [
     "m",
     "x=x^2\\ \\Longrightarrow\\ x(x-1)=0"
    ],
    [
     "m",
     "x=0,\\ 1"
    ],
    [
     "m",
     "\\tfrac12>\\left(\\tfrac12\\right)^2"
    ]
   ],
   "write": [
    [
     4.5,
     4.8
    ],
    [
     9.3,
     4.8
    ],
    [
     14.1,
     8
    ]
   ],
   "visual": "calc-area-between",
   "diagramEnd": 24
  },
  {
   "id": "C13-04",
   "at": 75,
   "voiceEnd": 95.1,
   "name": "Integrate top minus bottom",
   "heading": "Use the vertical gap.",
   "mark": "WORKED EXAMPLE",
   "spoken": "Subtract the lower curve from the upper curve. Integrate x minus x squared from zero to one. The antiderivative is x squared over two minus x cubed over three. At one that is one half minus one third; at zero it is zero. The area is one sixth square units.",
   "lines": [
    [
     "m",
     "A=\\int_0^1(x-x^2)\\,\\mathrm dx"
    ],
    [
     "m",
     "A=\\left[\\dfrac{x^2}{2}-\\dfrac{x^3}{3}\\right]_0^1"
    ],
    [
     "m",
     "A=\\dfrac16\\ \\text{square units}"
    ]
   ],
   "write": [
    [
     2.9,
     4.8
    ],
    [
     7.7,
     8
    ],
    [
     17.6,
     8
    ]
   ]
  },
  {
   "id": "C13-05",
   "at": 104.1,
   "voiceEnd": 118.6,
   "name": "Your turn: find all three regions",
   "heading": "Where does the sign change?",
   "mark": "YOUR TURN",
   "spoken": "Find the total area between the parabola y equals x squared minus one and the x-axis, from negative two to two. Find the roots and sketch the three regions. Decide which piece needs a sign change.",
   "lines": [
    [
     "m",
     "f(x)=x^2-1"
    ],
    [
     "m",
     "-2\\le x\\le 2"
    ]
   ],
   "write": [
    [
     2.5,
     4.8
    ],
    [
     7.3,
     8
    ]
   ],
   "visual": "calc-area-try",
   "diagramEnd": 20
  },
  {
   "id": "C13-06",
   "at": 127.6,
   "voiceEnd": 127.6,
   "name": "Try it yourself",
   "heading": "Split at the zeros.",
   "mark": "PAUSE & SOLVE",
   "spoken": "",
   "lines": [
    [
     "m",
     "f(x)=x^2-1"
    ],
    [
     "m",
     "-2\\le x\\le 2"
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
   "visual": "calc-area-pause",
   "diagramEnd": 0,
   "challenge": true,
   "hint": "Split at −1 and 1. An antiderivative is x³/3 − x."
  },
  {
   "id": "C13-07",
   "at": 172.6,
   "voiceEnd": 187.1,
   "name": "Reveal the signed contributions",
   "heading": "Only the middle integral is negative.",
   "mark": "SOLUTION",
   "spoken": "The roots are negative one and one. Use the antiderivative x cubed over three minus x on each piece. Both outside integrals are positive four thirds; the middle integral is negative four thirds.",
   "lines": [
    [
     "m",
     "F(x)=\\dfrac{x^3}{3}-x"
    ],
    [
     "m",
     "\\int_{-2}^{-1}f(x)\\,\\mathrm dx=\\dfrac43,\\qquad\\int_{-1}^{1}f(x)\\,\\mathrm dx=-\\dfrac43"
    ],
    [
     "m",
     "\\int_1^2f(x)\\,\\mathrm dx=\\dfrac43"
    ]
   ],
   "write": [
    [
     2.8,
     5.3
    ],
    [
     8.1,
     4.8
    ],
    [
     12.9,
     8
    ]
   ]
  },
  {
   "id": "C13-08",
   "at": 197,
   "voiceEnd": 211,
   "name": "Add the magnitudes",
   "heading": "Area and signed integral differ.",
   "mark": "SOLUTION",
   "spoken": "The middle region still has area four thirds. Add all three magnitudes to get four square units. If you did just one signed integral from negative two to two, you would get only four thirds.",
   "lines": [
    [
     "m",
     "A=\\dfrac43+\\dfrac43+\\dfrac43=4\\ \\text{square units}"
    ],
    [
     "m",
     "\\int_{-2}^{2}f(x)\\,\\mathrm dx=\\dfrac43"
    ]
   ],
   "write": [
    [
     4.1,
     4.8
    ],
    [
     8.9,
     8
    ]
   ],
   "visual": "calc-area-reveal",
   "diagramEnd": 21
  },
  {
   "id": "C13-09",
   "at": 221.5,
   "voiceEnd": 241.3,
   "name": "TI-Nspire: integrate the gap",
   "heading": "Plot the difference, not just one curve.",
   "mark": "TI-NSPIRE CALCULATOR",
   "spoken": "To check the first example, plot the difference x minus x squared. From Analyze Graph choose Integral, then enter zero and one. The decimal agrees with one sixth. On a gap curve that changes sign, split at each zero and add the magnitudes instead of integrating straight through.",
   "lines": [
    [
     "m",
     "\\int_0^1(x-x^2)\\,\\mathrm dx=\\dfrac16"
    ]
   ],
   "write": [
    [
     10.1,
     9
    ]
   ],
   "calculator": true
  },
  {
   "id": "C13-10",
   "at": 244.8,
   "voiceEnd": 257.1,
   "name": "Recap",
   "heading": "Sketch. Find the breaks. Add the areas.",
   "mark": "KEEP THIS",
   "spoken": "First sketch the region. Next find the zeros or intersections that bound it. On each piece take top minus bottom. Add the areas, and check that your answer is nonnegative.",
   "lines": [],
   "write": []
  }
 ]
};
