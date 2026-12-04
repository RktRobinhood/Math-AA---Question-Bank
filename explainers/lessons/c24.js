window.QB_EXPLAINERS.lessons.C24={
 "title": "Homogeneous differential equations and integrating factors",
 "duration": 248.6,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/c24/",
  "clips": {
   "C24-01": "C24-01.mp3",
   "C24-02": "C24-02.mp3",
   "C24-03": "C24-03.mp3",
   "C24-04": "C24-04.mp3",
   "C24-05": "C24-05.mp3",
   "C24-07": "C24-07.mp3",
   "C24-08": "C24-08.mp3",
   "C24-09": "C24-09.mp3"
  }
 },
 "calculator": {
  "kind": "trace",
  "general": true,
  "window": {
   "x0": -0.25,
   "x1": 2.2,
   "y0": -1.5,
   "y1": 5
  },
  "replay": [
   [
    2.5,
    "4"
   ],
   [
    2.7,
    "minus"
   ],
   [
    2.9,
    "3"
   ],
   [
    3.1,
    "mul"
   ],
   [
    3.3,
    "exp"
   ],
   [
    3.5,
    "neg"
   ],
   [
    3.9,
    "3"
   ],
   [
    4.3,
    "mul"
   ],
   [
    4.7,
    "x"
   ],
   [
    5.2,
    "rparen"
   ],
   [
    5.6,
    "enter"
   ],
   [
    6.5,
    "menu"
   ],
   [
    6.8,
    "5"
   ],
   [
    7.2,
    "1"
   ],
   [
    7.9,
    "0"
   ],
   [
    9.1,
    "enter"
   ]
  ],
  "steps": [
   [
    "4",
    "−",
    "3",
    "×",
    "eˣ",
    "(−)",
    "3",
    "×",
    "x",
    ")",
    "Enter",
    "Plot the solved function."
   ],
   [
    "Menu",
    "5",
    "1",
    "Open Graph Trace."
   ],
   [
    "0",
    "Enter",
    "Confirm the initial point (0, 1)."
   ]
  ],
  "path": "../calculator-skills/scratchpad/index.html?course=aa-hl"
 },
 "beats": [
  {
   "id": "C24-01",
   "at": 0,
   "voiceEnd": 19,
   "name": "Change the shape of the equation",
   "heading": "Two shapes, two first moves",
   "mark": "HOOK",
   "spoken": "Have you ever stared at a differential equation and found that the variables just will not separate? Before you move anything, look at its shape. If the slope depends on the ratio y over x, name that ratio. If the equation is linear in y, build a product you can differentiate.",
   "lines": [
    [
     "m",
     "y'=f\\!\\left(\\dfrac{y}{x}\\right)\\ \\longrightarrow\\ y=vx"
    ],
    [
     "m",
     "y'+P(x)y=Q(x)\\ \\longrightarrow\\ (\\mu y)'"
    ]
   ],
   "write": [
    [
     2.5,
     9
    ],
    [
     12,
     9
    ]
   ],
   "visual": "de-route",
   "diagramEnd": 26
  },
  {
   "id": "C24-02",
   "at": 29.5,
   "voiceEnd": 49.2,
   "name": "The ratio substitution",
   "heading": "Give the ratio a name",
   "mark": "METHOD",
   "spoken": "Call the ratio v. Then y is v times x. Because v changes with x, differentiating gives v plus x times v prime. After substituting you can move v to the right, and the remaining equation can be separated. Keep to an interval where x is not zero.",
   "lines": [
    [
     "m",
     "v=\\dfrac{y}{x},\\qquad y=vx"
    ],
    [
     "m",
     "y'=v+xv'"
    ],
    [
     "m",
     "xv'=f(v)-v"
    ]
   ],
   "write": [
    [
     2.5,
     4.8
    ],
    [
     7.3,
     4.2
    ],
    [
     11.5,
     8
    ]
   ]
  },
  {
   "id": "C24-03",
   "at": 52.7,
   "voiceEnd": 76.4,
   "name": "Worked example: substitute the ratio",
   "heading": "The v terms cancel",
   "mark": "WORKED EXAMPLE",
   "spoken": "On positive x, solve y prime equals y over x plus two. Substitution gives v plus x v prime on the left and v plus two on the right. The v terms cancel. Now integrate two over x, then multiply by x to return from v to y. Differentiating gives two more than y over x, as required.",
   "lines": [
    [
     "m",
     "y'=\\dfrac{y}{x}+2,\\qquad x>0"
    ],
    [
     "m",
     "v+xv'=v+2"
    ],
    [
     "m",
     "v'=\\dfrac{2}{x}\\ \\Longrightarrow\\ v=2\\ln x+C"
    ],
    [
     "m",
     "y=x(2\\ln x+C)"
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
    ],
    [
     12.1,
     6
    ],
    [
     18.1,
     7
    ]
   ]
  },
  {
   "id": "C24-04",
   "at": 81.3,
   "voiceEnd": 101.4,
   "name": "The integrating factor",
   "heading": "Make a product derivative",
   "mark": "METHOD",
   "spoken": "To solve a linear equation, first make the coefficient of y prime one. Now choose mu equal to e to the integral of P. Its derivative is P times mu, exactly what the product rule needs. Multiply every term by mu, then the whole left side is a single derivative.",
   "lines": [
    [
     "m",
     "y'+P(x)y=Q(x)"
    ],
    [
     "m",
     "\\mu=e^{\\int P(x)\\,\\mathrm{d}x},\\qquad \\mu'=P\\mu"
    ],
    [
     "m",
     "(\\mu y)'=\\mu y'+\\mu' y"
    ],
    [
     "m",
     "(\\mu y)'=\\mu Q"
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
    ],
    [
     12.1,
     4.8
    ],
    [
     16.9,
     7
    ]
   ]
  },
  {
   "id": "C24-05",
   "at": 108.7,
   "voiceEnd": 122.6,
   "name": "Your turn: choose the factor",
   "heading": "Find the solution through (0, 1)",
   "mark": "YOUR TURN",
   "spoken": "Try y prime plus three y equals twelve, with y of zero equal to one. Find the integrating factor, multiply every term, and solve. Then use the initial value to fix the constant.",
   "lines": [
    [
     "m",
     "y'+3y=12,\\qquad y(0)=1"
    ]
   ],
   "write": [
    [
     2.5,
     8
    ]
   ]
  },
  {
   "id": "C24-06",
   "at": 126.1,
   "voiceEnd": 126.1,
   "name": "Think",
   "heading": "Turn the left side into one derivative",
   "mark": "PAUSE & SOLVE",
   "spoken": "",
   "lines": [
    [
     "m",
     "y'+3y=12,\\qquad y(0)=1"
    ]
   ],
   "write": [
    [
     0,
     1
    ]
   ],
   "challenge": true,
   "hint": "The integrating factor is e to the power 3x. What is the derivative of e to the power 3x times y?"
  },
  {
   "id": "C24-07",
   "at": 171.1,
   "voiceEnd": 193.5,
   "name": "Reveal: integrate, divide, check",
   "heading": "Now use the initial value",
   "mark": "SOLUTION",
   "spoken": "The factor is e to the three x. The product derivative equals twelve e to the three x. Integrating gives four e to the three x plus a constant. Divide by the factor. At zero, one equals four plus C, so C equals negative three. The solution is four minus three e to the negative three x.",
   "lines": [
    [
     "m",
     "(e^{3x}y)'=12e^{3x}"
    ],
    [
     "m",
     "e^{3x}y=4e^{3x}+C"
    ],
    [
     "m",
     "y=4+Ce^{-3x},\\qquad C=1-4=-3"
    ],
    [
     "m",
     "y=4-3e^{-3x}"
    ]
   ],
   "write": [
    [
     3.3,
     4.8
    ],
    [
     8.1,
     4.8
    ],
    [
     12.9,
     6.6
    ],
    [
     19.5,
     8
    ]
   ]
  },
  {
   "id": "C24-08",
   "at": 202.1,
   "voiceEnd": 223.5,
   "name": "TI-Nspire: check the curve",
   "heading": "Trace the initial value",
   "mark": "TI-NSPIRE GRAPHS",
   "spoken": "Enter the solved function in Graphs. Keep the negative three x inside the exponent. Open Graph Trace and type zero. The display confirms the initial point zero, one, and the curve approaches four. Graphing checks these features. To check the differential equation itself, substitute y and its derivative.",
   "lines": [],
   "write": [],
   "calculator": true
  },
  {
   "id": "C24-09",
   "at": 227,
   "voiceEnd": 244.9,
   "name": "Recap: recognize the structure",
   "heading": "Check both conditions",
   "mark": "RECAP",
   "spoken": "For a slope given in terms of y over x, substitute y equals v x. For an equation linear in y, use an integrating factor. Verify the initial point if one was given, and check the equation by substituting the solution and its derivative.",
   "lines": [
    [
     "m",
     "y'=9e^{-3x}"
    ],
    [
     "m",
     "y'+3y=9e^{-3x}+12-9e^{-3x}=12"
    ],
    [
     "m",
     "y(0)=4-3=1"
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
    ],
    [
     12.1,
     6
    ]
   ]
  }
 ]
};
