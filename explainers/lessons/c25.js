window.QB_EXPLAINERS.lessons.C25={
 "title": "Maclaurin series: approximating functions with polynomials",
 "duration": 366,
 "board": "pen",
 "audio": {
  "status": "pending",
  "clipDirectory": "audio/c25/",
  "clips": {}
 },
 "beats": [
  {
   "id": "C25-01",
   "at": 0,
   "voiceEnd": 27,
   "name": "Match the curve near zero",
   "heading": "Build a polynomial that fits here",
   "mark": "HOOK",
   "spoken": "Can a short polynomial pass for an exponential? Near zero, yes. First match its height. Then match its slope. Then match how its slope changes. Watch the curves: each extra term matches a little more of the shape near zero, not the whole graph.",
   "lines": [
    [
     "m",
     "1\\quad\\longrightarrow\\quad1+x\\quad\\longrightarrow\\quad1+x+\\dfrac{x^2}{2}"
    ]
   ],
   "write": [
    [
     3,
     14
    ]
   ],
   "visual": "maclaurin-exp",
   "diagramEnd": 26
  },
  {
   "id": "C25-02",
   "at": 36,
   "voiceEnd": 64,
   "name": "Match derivatives at zero",
   "heading": "Each coefficient has a job",
   "mark": "METHOD",
   "spoken": "Start with the value at zero. The coefficient of x gives the slope there. Differentiating x squared twice gives two, so divide the second derivative by two factorial. In general the derivative of order n sets the coefficient of x to the n, after dividing by n factorial.",
   "lines": [
    [
     "m",
     "P_2(x)=f(0)+f'(0)x+\\dfrac{f''(0)}{2!}x^2"
    ],
    [
     "m",
     "[x^n]P_n=\\dfrac{f^{(n)}(0)}{n!}"
    ]
   ],
   "write": [
    [
     1,
     11
    ],
    [
     15,
     11
    ]
   ]
  },
  {
   "id": "C25-03",
   "at": 73,
   "voiceEnd": 107,
   "name": "Recognize exponential and trig series",
   "heading": "Every power, odd powers, even powers",
   "mark": "METHOD",
   "spoken": "The exponential keeps every power. Sine uses odd powers, cosine even powers. The trig signs alternate, and these three series converge for every real x. For sine and cosine the input is in radians.",
   "lines": [
    [
     "m",
     "e^x=1+x+\\dfrac{x^2}{2!}+\\dfrac{x^3}{3!}+\\cdots"
    ],
    [
     "m",
     "\\sin x=x-\\dfrac{x^3}{3!}+\\dfrac{x^5}{5!}-\\cdots"
    ],
    [
     "m",
     "\\cos x=1-\\dfrac{x^2}{2!}+\\dfrac{x^4}{4!}-\\cdots"
    ]
   ],
   "write": [
    [
     1,
     8
    ],
    [
     12,
     8
    ],
    [
     23,
     9
    ]
   ]
  },
  {
   "id": "C25-04",
   "at": 116,
   "voiceEnd": 153,
   "name": "Recognize three local series",
   "heading": "Check where a series is valid",
   "mark": "METHOD",
   "spoken": "The logarithm alternates with ordinary denominators. Arctangent alternates with odd powers and ordinary odd denominators. A binomial power gives a falling product in the numerator. For these three, work safely inside absolute x less than one and check endpoints separately. Integer binomial powers may terminate.",
   "lines": [
    [
     "m",
     "\\ln(1+x)=x-\\dfrac{x^2}{2}+\\dfrac{x^3}{3}-\\cdots"
    ],
    [
     "m",
     "\\arctan x=x-\\dfrac{x^3}{3}+\\dfrac{x^5}{5}-\\cdots"
    ],
    [
     "m",
     "(1+x)^p=1+px+\\dfrac{p(p-1)}{2!}x^2+\\cdots"
    ]
   ],
   "write": [
    [
     1,
     8
    ],
    [
     12,
     8
    ],
    [
     25,
     10
    ]
   ]
  },
  {
   "id": "C25-05",
   "at": 162,
   "voiceEnd": 199,
   "name": "Worked example: multiply two series",
   "heading": "Keep powers only through degree three",
   "mark": "WORKED EXAMPLE",
   "spoken": "Find the Maclaurin polynomial of degree three for e to the x times cosine x. Write each expansion. For x squared, the positive and negative halves cancel. For x cubed, one sixth from the exponential and negative one half from the product give negative one third. Higher powers cannot change those coefficients.",
   "lines": [
    [
     "m",
     "e^x=1+x+\\dfrac{x^2}{2}+\\dfrac{x^3}{6}+\\cdots"
    ],
    [
     "m",
     "\\cos x=1-\\dfrac{x^2}{2}+\\cdots"
    ],
    [
     "m",
     "e^x\\cos x\\approx1+x-\\dfrac{x^3}{3}"
    ]
   ],
   "write": [
    [
     1,
     9
    ],
    [
     13,
     7
    ],
    [
     28,
     10
    ]
   ]
  },
  {
   "id": "C25-06",
   "at": 209,
   "voiceEnd": 226,
   "name": "Your turn: substitute into a known series",
   "heading": "Replace every x with 2x",
   "mark": "YOUR TURN",
   "spoken": "Find the first three nonzero terms of sine of two x. Use the standard sine series with two x as the input. Remember that the two is also raised to each power.",
   "lines": [
    [
     "m",
     "\\text{Find the first three nonzero terms of }\\sin(2x)."
    ]
   ],
   "write": [
    [
     1,
     9
    ]
   ]
  },
  {
   "id": "C25-07",
   "at": 236,
   "voiceEnd": 236,
   "name": "Think",
   "heading": "Raise the whole input to each power",
   "mark": "PAUSE & SOLVE",
   "spoken": "",
   "lines": [
    [
     "m",
     "\\text{Find the first three nonzero terms of }\\sin(2x)."
    ]
   ],
   "write": [
    [
     0,
     1
    ]
   ],
   "challenge": true,
   "hint": "Start with sin u = u − u³/6 + u⁵/120 + ⋯. Substitute u = 2x."
  },
  {
   "id": "C25-08",
   "at": 281,
   "voiceEnd": 320,
   "name": "Reveal: simplify the odd powers",
   "heading": "The two is cubed and raised to five",
   "mark": "SOLUTION",
   "spoken": "The first term is two x. The cube brings a factor of eight, so the second coefficient is negative four thirds. The fifth power brings thirty-two, so the third is four fifteenths. The omitted terms start with degree seven. Only the finite polynomial is approximate; the full series equals sine.",
   "lines": [
    [
     "m",
     "\\sin(2x)=2x-\\dfrac{(2x)^3}{3!}+\\dfrac{(2x)^5}{5!}-\\cdots"
    ],
    [
     "m",
     "P_5(x)=2x-\\dfrac{4x^3}{3}+\\dfrac{4x^5}{15}"
    ]
   ],
   "write": [
    [
     1,
     12
    ],
    [
     21,
     12
    ]
   ],
   "visual": "maclaurin-sin",
   "diagramEnd": 28
  },
  {
   "id": "C25-09",
   "at": 331,
   "voiceEnd": 355,
   "name": "Recap: keep the requested powers",
   "heading": "Close near zero does not mean close everywhere",
   "mark": "RECAP",
   "spoken": "The curves almost agree near zero and drift apart farther away. Match derivatives or start with a known series. You can substitute, multiply, differentiate or integrate where the series is valid. Keep the requested terms and remember that a finite fit is only local.",
   "lines": [
    [
     "m",
     "\\sin(2x)\\approx P_5(x)\\quad\\text{near }0"
    ]
   ],
   "write": [
    [
     8,
     10
    ]
   ],
   "visual": "maclaurin-sin",
   "diagramEnd": 22
  }
 ]
};
