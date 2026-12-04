window.QB_EXPLAINERS.lessons.C15={
 "title": "First principles, continuity and differentiability",
 "duration": 238.6,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/c15/",
  "clips": {
   "C15-01": "C15-01.mp3",
   "C15-02": "C15-02.mp3",
   "C15-03": "C15-03.mp3",
   "C15-04": "C15-04.mp3",
   "C15-05": "C15-05.mp3",
   "C15-06": "C15-06.mp3",
   "C15-08": "C15-08.mp3",
   "C15-09": "C15-09.mp3"
  }
 },
 "beats": [
  {
   "id": "C15-01",
   "at": 0,
   "voiceEnd": 18.4,
   "name": "From secant to tangent",
   "heading": "What happens as the points get closer?",
   "mark": "HOOK",
   "spoken": "Between two points on a curve, slope is rise over run. Keep one point fixed and move the other towards it. If the secant slopes approach the same finite value from both sides, that limit is the tangent slope. The gap h approaches zero; it is not zero in the fraction.",
   "lines": [],
   "write": [],
   "visual": "derivative-secant-limit",
   "diagramEnd": 25
  },
  {
   "id": "C15-02",
   "at": 28.5,
   "voiceEnd": 49.4,
   "name": "Define the derivative",
   "heading": "Simplify while the gap is nonzero.",
   "mark": "CONCEPT",
   "spoken": "The rise is f of x plus h minus f of x; the run is h. Write their quotient with h nonzero. Then take the limit as h tends to zero. A second derivative differentiates the first derivative, and superscript n in parentheses means the nth derivative, not a power.",
   "lines": [
    [
     "m",
     "f'(x)=\\lim_{h\\to0}\\dfrac{f(x+h)-f(x)}{h}"
    ],
    [
     "m",
     "f^{(2)}(x)=f''(x),\\quad f^{(n)}(x)=\\dfrac{\\mathrm d^n f}{\\mathrm d x^n}"
    ]
   ],
   "write": [
    [
     2.5,
     8
    ],
    [
     12.1,
     8
    ]
   ]
  },
  {
   "id": "C15-03",
   "at": 52.9,
   "voiceEnd": 73.8,
   "name": "A continuous corner is not differentiable",
   "heading": "At a corner, the slopes disagree.",
   "mark": "CONCEPT",
   "spoken": "Continuity at a point means the function value agrees with the limit from both sides. Differentiability implies continuity, but not the other way round. Absolute value is continuous at zero. From the left its slope is negative one, and from the right it is positive one. There is no single derivative at zero.",
   "lines": [
    [
     "m",
     "f(x)=|x|"
    ],
    [
     "m",
     "\\lim_{h\\to0^-}\\dfrac{|h|}{h}=-1,\\quad\\lim_{h\\to0^+}\\dfrac{|h|}{h}=1"
    ]
   ],
   "write": [
    [
     10.3,
     4.8
    ],
    [
     15.1,
     8
    ]
   ],
   "visual": "derivative-corner",
   "diagramEnd": 27
  },
  {
   "id": "C15-04",
   "at": 83.4,
   "voiceEnd": 103.2,
   "name": "Worked example: expand the numerator",
   "heading": "Subtract the whole original expression.",
   "mark": "WORKED EXAMPLE",
   "spoken": "Find the derivative of x squared plus three x. Replace x by x plus h in both terms. Subtract the entire original expression. When you expand, x squared cancels with x squared, and three x cancels with three x. Every remaining term contains h.",
   "lines": [
    [
     "m",
     "f(x)=x^2+3x"
    ],
    [
     "m",
     "\\dfrac{(x+h)^2+3(x+h)-(x^2+3x)}{h}"
    ],
    [
     "m",
     "=\\dfrac{2xh+h^2+3h}{h}"
    ]
   ],
   "write": [
    [
     2.5,
     4.8
    ],
    [
     7.3,
     4.8
    ],
    [
     12.1,
     8
    ]
   ]
  },
  {
   "id": "C15-05",
   "at": 107,
   "voiceEnd": 124.1,
   "name": "Worked example: cancel, then take the limit",
   "heading": "Cancel before taking the limit.",
   "mark": "WORKED EXAMPLE",
   "spoken": "Factor the h in the numerator and cancel it while h is nonzero. Now the quotient is two x plus h plus three. Its limit as h tends to zero is two x plus three. We evaluated a limit, not a fraction at zero.",
   "lines": [
    [
     "m",
     "\\dfrac{h(2x+h+3)}{h}=2x+h+3\\quad(h\\ne0)"
    ],
    [
     "m",
     "f'(x)=\\lim_{h\\to0}(2x+h+3)=2x+3"
    ]
   ],
   "write": [
    [
     2.5,
     7.1
    ],
    [
     9.6,
     8
    ]
   ]
  },
  {
   "id": "C15-06",
   "at": 128.1,
   "voiceEnd": 141.8,
   "name": "Your turn: differentiate a cube",
   "heading": "Find the derivative from first principles.",
   "mark": "YOUR TURN",
   "spoken": "Try the same calculation with x cubed. Expand the cube and subtract x cubed. Factor the common h before cancelling it. You can compare the final result with the power rule, but show the limit argument here.",
   "lines": [
    [
     "m",
     "f(x)=x^3,\\quad\\lim_{h\\to0}\\dfrac{(x+h)^3-x^3}{h}"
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
   "id": "C15-07",
   "at": 145.3,
   "voiceEnd": 145.3,
   "name": "Try it yourself",
   "heading": "Expand the cube.",
   "mark": "PAUSE & SOLVE",
   "spoken": "",
   "lines": [
    [
     "m",
     "f(x)=x^3,\\quad\\lim_{h\\to0}\\dfrac{(x+h)^3-x^3}{h}"
    ]
   ],
   "write": [
    [
     0,
     1
    ]
   ],
   "challenge": true,
   "hint": "Expand (x + h)³ as x³ + 3x²h + 3xh² + h³. Look for a common factor after subtracting x³."
  },
  {
   "id": "C15-08",
   "at": 190.3,
   "voiceEnd": 213.6,
   "name": "Reveal: simplify the cubic quotient",
   "heading": "The terms with h vanish in the limit.",
   "mark": "SOLUTION",
   "spoken": "The x cubed terms cancel, leaving three x squared h plus three x h squared plus h cubed. This is h times three x squared plus three x h plus h squared. For nonzero h we can divide by h. Then let h tend to zero. Only three x squared remains.",
   "lines": [
    [
     "m",
     "(x+h)^3-x^3=h(3x^2+3xh+h^2)"
    ],
    [
     "m",
     "\\dfrac{(x+h)^3-x^3}{h}=3x^2+3xh+h^2\\quad(h\\ne0)"
    ],
    [
     "m",
     "f'(x)=\\lim_{h\\to0}(3x^2+3xh+h^2)=3x^2"
    ]
   ],
   "write": [
    [
     2.5,
     6.6
    ],
    [
     9.1,
     8
    ],
    [
     18.8,
     8
    ]
   ]
  },
  {
   "id": "C15-09",
   "at": 220.6,
   "voiceEnd": 235.1,
   "name": "Recap",
   "heading": "Expand. Cancel. Take the limit.",
   "mark": "KEEP THIS",
   "spoken": "Form the difference quotient and simplify at nonzero h. Take the limit only after simplifying. If the slopes approach different values from the left and right, there is no derivative even when the graph is continuous.",
   "lines": [],
   "write": []
  }
 ]
};
