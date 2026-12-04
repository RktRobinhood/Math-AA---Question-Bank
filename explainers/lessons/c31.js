window.QB_EXPLAINERS.lessons.C31={
 "title": "Maclaurin series from a differential equation",
 "duration": 197,
 "board": "pen",
 "audio": {
  "status": "pending",
  "clipDirectory": "audio/c31/",
  "clips": {}
 },
 "beats": [
  {
   "id": "C31-01",
   "at": 0,
   "voiceEnd": 17,
   "name": "Start with a slope rule",
   "heading": "We have a slope, not a formula.",
   "mark": "HOOK",
   "lines": [
    [
     "m",
     "\\frac{\\mathrm{d}y}{\\mathrm{d}x}=y^2-2x"
    ],
    [
     "m",
     "y(0)=1"
    ]
   ],
   "write": [
    [
     2,
     7
    ],
    [
     9,
     4
    ]
   ],
   "spoken": "We know where this curve starts and how its slope works, but we do not have a formula for the curve. A Maclaurin polynomial gives us a usable approximation near zero. It starts with the information the equation already gives us.",
   "visual": "maclaurin-de-initial",
   "diagramEnd": 14
  },
  {
   "id": "C31-02",
   "at": 21,
   "voiceEnd": 36,
   "name": "Get the first derivative",
   "heading": "The equation gives the first slope.",
   "mark": "WORKED EXAMPLE",
   "lines": [
    [
     "m",
     "y'(0)=1^2-2(0)=1"
    ],
    [
     "m",
     "y(0)+y'(0)x=1+x"
    ]
   ],
   "write": [
    [
     2,
     6
    ],
    [
     8,
     6
    ]
   ],
   "spoken": "At zero, y is one. Substitute both values into the differential equation and the slope is one. So the constant and linear terms are already fixed: one plus x."
  },
  {
   "id": "C31-03",
   "at": 40,
   "voiceEnd": 63,
   "name": "Differentiate before substituting",
   "heading": "The missing quadratic term.",
   "mark": "WORKED EXAMPLE",
   "lines": [
    [
     "m",
     "y''=2yy'-2"
    ],
    [
     "m",
     "y''(0)=2(1)(1)-2=0"
    ],
    [
     "m",
     "\\frac{y''(0)}{2!}=0"
    ]
   ],
   "write": [
    [
     2,
     6
    ],
    [
     8,
     7
    ],
    [
     15,
     5
    ]
   ],
   "spoken": "Here is the order that matters: differentiate the equation first, then substitute zero. The derivative of y squared is two y times y prime. At zero that makes two minus two. The quadratic term disappears, but the curve does not have to be a straight line."
  },
  {
   "id": "C31-04",
   "at": 67,
   "voiceEnd": 92,
   "name": "Find the cubic term",
   "heading": "Use the product rule again.",
   "mark": "WORKED EXAMPLE",
   "lines": [
    [
     "m",
     "y'''=2(y')^2+2yy''"
    ],
    [
     "m",
     "y'''(0)=2(1)^2+2(1)(0)=2"
    ],
    [
     "m",
     "\\frac{y'''(0)}{3!}=\\frac13"
    ]
   ],
   "write": [
    [
     2,
     8
    ],
    [
     10,
     8
    ],
    [
     18,
     6
    ]
   ],
   "spoken": "Use the product rule on two y times y prime. One term squares the first derivative; the other uses the second derivative. At zero the second term drops out. Divide two by three factorial, and the cubic coefficient is one third."
  },
  {
   "id": "C31-05",
   "at": 96,
   "voiceEnd": 113,
   "name": "Estimate the solution",
   "heading": "A polynomial that works near zero.",
   "mark": "CHECK",
   "lines": [
    [
     "m",
     "P_3(x)=1+x+\\frac{x^3}{3}"
    ],
    [
     "m",
     "y(0.1)\\approx P_3(0.1)\\approx 1.10033"
    ]
   ],
   "write": [
    [
     2,
     7
    ],
    [
     9,
     7
    ]
   ],
   "spoken": "At one tenth we can now estimate the solution without solving the entire equation. It is about one point one zero zero three three. The first line is the polynomial; its value is an approximation to the solution."
  },
  {
   "id": "C31-06",
   "at": 117,
   "voiceEnd": 117,
   "name": "Your turn: a different slope rule",
   "heading": "Find the cubic coefficient.",
   "mark": "PAUSE & SOLVE",
   "lines": [
    [
     "m",
     "y'=y^2+x,\\qquad y(0)=1"
    ],
    [
     "m",
     "[x^3]\\, y(x)=\\,?"
    ]
   ],
   "write": [
    [
     0.4,
     6
    ],
    [
     6.4,
     4
    ]
   ],
   "spoken": "",
   "challenge": true,
   "hint": "Differentiate the equation twice. What does the derivative of the added x contribute?",
   "check": {
    "choices": [
     "1/3",
     "1",
     "4/3",
     "8"
    ],
    "correct": "4/3",
    "noun": "answer",
    "pass": "Correct. The third derivative is 8, so divide by 3! to get 4/3.",
    "retry": "Check the third derivative at 0, then divide by 3! for the coefficient."
   }
  },
  {
   "id": "C31-07",
   "at": 150,
   "voiceEnd": 173,
   "name": "Check your cubic coefficient",
   "heading": "One term changes the answer.",
   "mark": "SOLUTION",
   "lines": [
    [
     "m",
     "y'(0)=1,\\qquad y''(0)=3"
    ],
    [
     "m",
     "y'''(0)=2(1)^2+2(1)(3)=8"
    ],
    [
     "m",
     "\\frac{y'''(0)}{3!}=\\frac43"
    ]
   ],
   "write": [
    [
     2,
     6
    ],
    [
     8,
     8
    ],
    [
     16,
     5
    ]
   ],
   "spoken": "The second derivative changes because plus x differentiates to plus one. That gives three at zero. The third derivative is two times one squared plus two times one times three, which is eight. Divide eight by six to get four thirds."
  },
  {
   "id": "C31-08",
   "at": 177,
   "voiceEnd": 192,
   "name": "Three moves to remember",
   "heading": "Differentiate, substitute, divide.",
   "mark": "KEEP THIS",
   "lines": [
    [
     "m",
     "y(0)\\Longrightarrow y'(0)"
    ],
    [
     "m",
     "y''(0),\\ y'''(0),\\ldots"
    ],
    [
     "m",
     "[x^k]\\,y(x)=\\frac{y^{(k)}(0)}{k!}"
    ]
   ],
   "write": [
    [
     1,
     4
    ],
    [
     5,
     4
    ],
    [
     9,
     5
    ]
   ],
   "spoken": "Carry the initial value forward. Each time, differentiate the equation before you plug in zero. The derivative values are not the coefficients until you divide by their factorials."
  }
 ]
};
