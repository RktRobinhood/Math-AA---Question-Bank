window.QB_EXPLAINERS.lessons.C22={
 "title": "Separable differential equations and modelling growth",
 "duration": 230.5,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/c22/",
  "clips": {
   "C22-01": "C22-01.mp3",
   "C22-02": "C22-02.mp3",
   "C22-03": "C22-03.mp3",
   "C22-04": "C22-04.mp3",
   "C22-05": "C22-05.mp3",
   "C22-07": "C22-07.mp3",
   "C22-08": "C22-08.mp3",
   "C22-09": "C22-09.mp3"
  }
 },
 "calculator": {
  "kind": "number",
  "initialEntry": "480*e^(0.035*12)",
  "replay": [
   [
    9.4,
    "enter"
   ]
  ],
  "steps": [
   [
    "Enter",
    "Evaluate the prepared expression; keep the multiplication inside the exponent."
   ]
  ],
  "pathByCourse": {
   "aa-hl": "../calculator-skills/scratchpad/index.html?course=aa-hl",
   "ai-hl": "../calculator-skills/scratchpad/index.html?course=ai-hl"
  }
 },
 "beats": [
  {
   "id": "C22-01",
   "at": 0,
   "voiceEnd": 17,
   "name": "One rule, many growth curves",
   "heading": "The rate is not the population",
   "mark": "HOOK",
   "spoken": "These curves follow the same growth rule: the bigger the current population, the faster it grows. Yet they start at different heights, so they’re different solutions. A differential equation tells you the rate. The starting value tells you which of the curves you need.",
   "lines": [],
   "write": [],
   "visual": "de-growth-family",
   "diagramEnd": 24
  },
  {
   "id": "C22-02",
   "at": 27.5,
   "voiceEnd": 44.9,
   "name": "Separate the variables",
   "heading": "What did you divide out?",
   "mark": "CONCEPT",
   "spoken": "If the right-hand side is a product of an x expression and a y expression, divide to put the y terms with d y. Then integrate both sides and use a starting value if you have one. Check any y value that makes your divisor zero before you divide it out.",
   "lines": [
    [
     "m",
     "\\dfrac{\\mathrm dy}{\\mathrm dx}=g(x)h(y)"
    ],
    [
     "m",
     "\\dfrac{1}{h(y)}\\,\\mathrm dy=g(x)\\,\\mathrm dx \\quad(h(y)\\ne0)"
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
    ]
   ]
  },
  {
   "id": "C22-03",
   "at": 48.4,
   "voiceEnd": 67.6,
   "name": "Worked example: separate and integrate",
   "heading": "Keep the zero solution in mind",
   "mark": "WORKED EXAMPLE",
   "spoken": "For this example, y equals zero is one whole solution, but it does not meet the given starting value. On the nonzero branch, divide by y squared. Integrate y to the negative two to get negative one over y. The right-hand side integrates to x squared plus a constant.",
   "lines": [
    [
     "m",
     "\\dfrac{\\mathrm dy}{\\mathrm dx}=2xy^2,\\qquad y(0)=1"
    ],
    [
     "m",
     "\\int y^{-2}\\,\\mathrm dy=\\int2x\\,\\mathrm dx"
    ],
    [
     "m",
     "-\\dfrac1y=x^2+C"
    ]
   ],
   "write": [
    [
     2.5,
     6.5
    ],
    [
     9,
     4.2
    ],
    [
     13.2,
     7
    ]
   ]
  },
  {
   "id": "C22-04",
   "at": 72.1,
   "voiceEnd": 91.4,
   "name": "Worked example: choose the branch",
   "heading": "Use the starting value to pick the interval",
   "mark": "WORKED EXAMPLE",
   "spoken": "At x equals zero and y equals one, the constant is negative one. Rearrange to get one over one minus x squared. The graph has breaks at negative one and one. Our starting point is between them, so use the interval from negative one to one, without either endpoint.",
   "lines": [
    [
     "m",
     "C=-1,\\qquad y=\\dfrac1{1-x^2}"
    ],
    [
     "m",
     "-1<x<1"
    ]
   ],
   "write": [
    [
     3.7,
     7
    ],
    [
     15,
     7
    ]
   ],
   "visual": "de-initial-branch",
   "diagramEnd": 25
  },
  {
   "id": "C22-05",
   "at": 100.6,
   "voiceEnd": 116.4,
   "name": "Your turn: a population grows",
   "heading": "Find the model, then predict the count",
   "mark": "YOUR TURN",
   "spoken": "An insect population begins at four hundred and eighty. Its instantaneous growth rate is point zero three five times the current population per week. Write the population as a function of time, and estimate the count after twelve weeks.",
   "lines": [
    [
     "m",
     "\\dfrac{\\mathrm dP}{\\mathrm dt}=0.035P,\\qquad P(0)=480"
    ],
    [
     "m",
     "\\text{Find }P(t)\\text{ and estimate }P(12)."
    ]
   ],
   "write": [
    [
     2.5,
     7
    ],
    [
     10.6,
     7
    ]
   ]
  },
  {
   "id": "C22-06",
   "at": 121.9,
   "voiceEnd": 121.9,
   "name": "Try it yourself",
   "heading": "Start by separating the variables",
   "mark": "PAUSE & SOLVE",
   "spoken": "",
   "lines": [
    [
     "m",
     "\\dfrac{\\mathrm dP}{\\mathrm dt}=0.035P,\\qquad P(0)=480"
    ],
    [
     "m",
     "\\text{Find }P(t)\\text{ and estimate }P(12)."
    ]
   ],
   "write": [
    [
     0,
     1
    ],
    [
     0.2,
     0.8
    ]
   ],
   "challenge": true,
   "hint": "The population starts positive. Divide by P and integrate 1/P to obtain ln P."
  },
  {
   "id": "C22-07",
   "at": 161.9,
   "voiceEnd": 185.2,
   "name": "Reveal: apply the initial condition",
   "heading": "The constant is the starting population",
   "mark": "SOLUTION",
   "spoken": "Integrate one over P to get natural log P, since this branch stays positive. Exponentiating gives an arbitrary positive factor times e to the point zero three five t. At week zero the exponential is one, so the factor must be four hundred and eighty. Differentiate your model to check the original rate.",
   "lines": [
    [
     "m",
     "\\ln P=0.035t+C"
    ],
    [
     "m",
     "P=Ae^{0.035t},\\qquad A=480"
    ],
    [
     "m",
     "P(12)=480e^{0.42}\\approx731"
    ]
   ],
   "write": [
    [
     2.5,
     4.2
    ],
    [
     6.7,
     6.5
    ],
    [
     13.2,
     7
    ]
   ]
  },
  {
   "id": "C22-08",
   "at": 188.7,
   "voiceEnd": 211.7,
   "name": "TI-Nspire: evaluate the solved model",
   "heading": "Evaluate the exponential, not the equation",
   "mark": "TI-NSPIRE CALCULATOR",
   "spoken": "Enter four hundred and eighty times e to the power of point zero three five times twelve. Keep the whole product in the exponent. The display is about seven hundred thirty point five four. So the model predicts about seven hundred and thirty-one insects. We used the calculator to evaluate the solved model, not to solve the differential equation.",
   "lines": [
    [
     "m",
     "480e^{0.035(12)}\\approx730.542"
    ]
   ],
   "write": [
    [
     2.5,
     7
    ]
   ],
   "calculator": true
  },
  {
   "id": "C22-09",
   "at": 215.2,
   "voiceEnd": 227,
   "name": "Recap",
   "heading": "Separate, integrate, check",
   "mark": "KEEP THIS",
   "spoken": "Separate the variables, integrate with a constant, and use the initial value to pick the curve. Check excluded solutions, and differentiate your result to check the rate.",
   "lines": [],
   "write": []
  }
 ]
};
