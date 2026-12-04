window.QB_EXPLAINERS.lessons.C19={
 "title": "Advanced trigonometric, inverse and logarithmic calculus",
 "duration": 221.7,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/c19/",
  "clips": {
   "C19-01": "C19-01.mp3",
   "C19-02": "C19-02.mp3",
   "C19-03": "C19-03.mp3",
   "C19-04": "C19-04.mp3",
   "C19-05": "C19-05.mp3",
   "C19-06": "C19-06.mp3",
   "C19-08": "C19-08.mp3",
   "C19-09": "C19-09.mp3"
  }
 },
 "beats": [
  {
   "id": "C19-01",
   "at": 0,
   "voiceEnd": 17.7,
   "name": "One pair, two directions",
   "heading": "Read the pair both ways",
   "mark": "HOOK",
   "spoken": "The same pair tells two stories. Differentiate tangent and you get secant squared. Start with secant squared and integration takes you back to tangent, up to a constant. But put a five inside the argument, and you’ll have to account for that five.",
   "lines": [
    [
     "m",
     "\\tan x\\ \\xrightarrow{\\ \\text{differentiate}\\ }\\ \\sec^2 x"
    ],
    [
     "m",
     "\\sec^2x\\ \\xrightarrow{\\ \\text{integrate}\\ }\\ \\tan x+C"
    ]
   ],
   "write": [
    [
     3.3,
     4.2
    ],
    [
     7.5,
     7
    ]
   ]
  },
  {
   "id": "C19-02",
   "at": 21.2,
   "voiceEnd": 38.5,
   "name": "Reciprocal trig derivatives",
   "heading": "Watch the matching pair and sign",
   "mark": "CONCEPT",
   "spoken": "Here are the other reciprocal-trig patterns alongside tangent. The cofunctions carry a minus in these derivatives. Use radian measure. These formulas apply where the trig function is defined, so do not join an antiderivative across a vertical asymptote.",
   "lines": [
    [
     "m",
     "(\\tan x)'=\\sec^2x,\\qquad(\\sec x)'=\\sec x\\tan x"
    ],
    [
     "m",
     "(\\cot x)'=-\\csc^2x,\\qquad(\\csc x)'=-\\csc x\\cot x"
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
   "id": "C19-03",
   "at": 42,
   "voiceEnd": 65.1,
   "name": "Inverse trig derivatives",
   "heading": "Spot the square root or the square",
   "mark": "CONCEPT",
   "spoken": "Arcsine and arccosine share the square-root denominator. Arccosine decreases, so its derivative is negative. Their derivative formulas here are for x strictly between negative one and one. Arctangent has one plus x squared without a square root and its derivative is defined for all real x.",
   "lines": [
    [
     "m",
     "(\\arcsin x)'=\\dfrac1{\\sqrt{1-x^2}}\\quad(|x|<1)"
    ],
    [
     "m",
     "(\\arccos x)'=-\\dfrac1{\\sqrt{1-x^2}}\\quad(|x|<1)"
    ],
    [
     "m",
     "(\\arctan x)'=\\dfrac1{1+x^2}\\quad(x\\in\\mathbb R)"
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
     15.4,
     7
    ]
   ]
  },
  {
   "id": "C19-04",
   "at": 68.6,
   "voiceEnd": 86.6,
   "name": "Exponential and logarithmic derivatives",
   "heading": "The base supplies the factor",
   "mark": "CONCEPT",
   "spoken": "For a fixed positive base other than one, a to the x differentiates to itself times natural log a. The log of x to base a differentiates to one over x natural log a, for positive x. In an integral, expect to reverse those factors as well.",
   "lines": [
    [
     "m",
     "(a^x)'=a^x\\ln a"
    ],
    [
     "m",
     "(\\log_a x)'=\\dfrac1{x\\ln a}\\quad(x>0)"
    ],
    [
     "m",
     "a>0,\\quad a\\ne1"
    ]
   ],
   "write": [
    [
     3.3,
     4.4
    ],
    [
     7.7,
     7
    ],
    [
     15.2,
     7
    ]
   ]
  },
  {
   "id": "C19-05",
   "at": 94.3,
   "voiceEnd": 120.9,
   "name": "Worked example: reveal arctangent",
   "heading": "Complete the square first",
   "mark": "WORKED EXAMPLE",
   "spoken": "Integrate one over x squared plus two x plus five. Completing the square gives x plus one squared, plus four. Let u be x plus one over two. The denominator becomes four times one plus u squared, but dx becomes two du. The net factor is one half. Differentiate the result and the original integrand comes back.",
   "lines": [
    [
     "m",
     "x^2+2x+5=(x+1)^2+4"
    ],
    [
     "m",
     "u=\\dfrac{x+1}{2},\\qquad \\mathrm dx=2\\,\\mathrm du"
    ],
    [
     "m",
     "\\int\\dfrac{\\mathrm dx}{x^2+2x+5}=\\dfrac12\\arctan\\!\\left(\\dfrac{x+1}{2}\\right)+C"
    ]
   ],
   "write": [
    [
     5.5,
     5.1
    ],
    [
     10.6,
     7
    ],
    [
     20.6,
     7
    ]
   ]
  },
  {
   "id": "C19-06",
   "at": 125.4,
   "voiceEnd": 139.7,
   "name": "Your turn: chain rule both ways",
   "heading": "Multiply once. Divide once.",
   "mark": "YOUR TURN",
   "spoken": "Differentiate three arctangent of two x. Then integrate secant squared of five x minus one. For each one, write the inner derivative explicitly before you decide whether to multiply or divide.",
   "lines": [
    [
     "m",
     "\\dfrac{\\mathrm d}{\\mathrm dx}\\big(3\\arctan(2x)\\big)"
    ],
    [
     "m",
     "\\int\\sec^2(5x-1)\\,\\mathrm dx"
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
   "id": "C19-07",
   "at": 143.2,
   "voiceEnd": 143.2,
   "name": "Try it yourself",
   "heading": "Find each inner derivative",
   "mark": "PAUSE & SOLVE",
   "spoken": "",
   "lines": [
    [
     "m",
     "\\dfrac{\\mathrm d}{\\mathrm dx}\\big(3\\arctan(2x)\\big)"
    ],
    [
     "m",
     "\\int\\sec^2(5x-1)\\,\\mathrm dx"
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
   "hint": "The inner derivatives are 2 and 5. Differentiating the antiderivative must undo your division by 5."
  },
  {
   "id": "C19-08",
   "at": 183.2,
   "voiceEnd": 203.7,
   "name": "Reveal the scale factors",
   "heading": "Check by differentiating back",
   "mark": "SOLUTION",
   "spoken": "For arctangent, multiply three by the inner derivative two; the denominator is one plus the square of two x. For the integral, one fifth times tangent is enough. Differentiating multiplies it by five again. Write the constant of integration, and work on any interval where secant is defined.",
   "lines": [
    [
     "m",
     "\\dfrac{\\mathrm d}{\\mathrm dx}\\big(3\\arctan(2x)\\big)=\\dfrac6{1+4x^2}"
    ],
    [
     "m",
     "\\int\\sec^2(5x-1)\\,\\mathrm dx=\\dfrac15\\tan(5x-1)+C"
    ]
   ],
   "write": [
    [
     2.5,
     6
    ],
    [
     8.5,
     7
    ]
   ]
  },
  {
   "id": "C19-09",
   "at": 207.2,
   "voiceEnd": 218.2,
   "name": "Recap",
   "heading": "Recognize, scale, check",
   "mark": "KEEP THIS",
   "spoken": "Find the familiar pattern. Check the inner derivative and the domain. For an antiderivative, one quick differentiation catches a missing scale factor.",
   "lines": [],
   "write": []
  }
 ]
};
