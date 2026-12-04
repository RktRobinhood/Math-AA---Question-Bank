window.QB_EXPLAINERS.lessons.C20={
 "title": "Partial fractions and integration by parts",
 "duration": 345,
 "board": "pen",
 "audio": {
  "status": "pending",
  "clipDirectory": "audio/c20/",
  "clips": {}
 },
 "beats": [
  {
   "id": "C20-01",
   "at": 0,
   "voiceEnd": 25,
   "name": "Two integrals, two starting moves",
   "heading": "Split a fraction or split a product?",
   "mark": "HOOK",
   "spoken": "These two integrals get unstuck in different ways. A rational expression can split into fractions we know how to integrate. For the product of x and an exponential, splitting it into two integrals would be wrong. Instead, we can reverse the product rule.",
   "lines": [
    [
     "m",
     "\\dfrac{2x+7}{(x+1)(x+3)}\\quad\\longrightarrow\\quad\\dfrac{A}{x+1}+\\dfrac{B}{x+3}"
    ],
    [
     "m",
     "xe^{2x}\\quad\\longrightarrow\\quad u\\,\\dfrac{\\mathrm dv}{\\mathrm dx}"
    ]
   ],
   "write": [
    [
     1,
     7
    ],
    [
     10,
     7
    ]
   ]
  },
  {
   "id": "C20-02",
   "at": 32,
   "voiceEnd": 64,
   "name": "Recognize the two methods",
   "heading": "Pick the method from the structure",
   "mark": "CONCEPT",
   "spoken": "Use partial fractions for a proper rational expression with a factorable denominator. If the numerator’s degree is too high, divide first. For parts, choose u so its derivative is simpler, and choose d v so you can integrate it. The product rule explains the subtraction in the formula.",
   "lines": [
    [
     "m",
     "\\int\\dfrac{\\mathrm dx}{ax+b}=\\dfrac1a\\ln|ax+b|+C\\quad(a\\ne0)"
    ],
    [
     "m",
     "\\int u\\,\\mathrm dv=uv-\\int v\\,\\mathrm du"
    ]
   ],
   "write": [
    [
     1,
     7
    ],
    [
     10,
     7
    ]
   ]
  },
  {
   "id": "C20-03",
   "at": 75,
   "voiceEnd": 110,
   "name": "Worked example: decompose",
   "heading": "Find the two coefficients",
   "mark": "WORKED EXAMPLE",
   "spoken": "Start by writing one fraction for each factor. Multiply through by the denominator. The resulting polynomial identity lets us use negative one and negative three to isolate the coefficients. At negative one, five is two A. At negative three, one is negative two B. These substitutions are into the identity, not the original fraction.",
   "lines": [
    [
     "m",
     "\\dfrac{2x+7}{(x+1)(x+3)}=\\dfrac A{x+1}+\\dfrac B{x+3}"
    ],
    [
     "m",
     "2x+7=A(x+3)+B(x+1)"
    ],
    [
     "m",
     "x=-1:\\ A=\\dfrac52,\\qquad x=-3:\\ B=-\\dfrac12"
    ]
   ],
   "write": [
    [
     1,
     7
    ],
    [
     10,
     7
    ],
    [
     19,
     7
    ]
   ]
  },
  {
   "id": "C20-04",
   "at": 120,
   "voiceEnd": 145,
   "name": "Worked example: integrate the pieces",
   "heading": "Keep the absolute values",
   "mark": "WORKED EXAMPLE",
   "spoken": "Both denominators are linear. Integrate their reciprocals to logarithms, keeping the coefficients. The absolute values let each logarithm work on intervals where its argument might be negative. The original integrand still excludes negative one and negative three, so the antiderivative is understood interval by interval.",
   "lines": [
    [
     "m",
     "\\int\\left(\\dfrac{5}{2(x+1)}-\\dfrac{1}{2(x+3)}\\right)\\mathrm dx"
    ],
    [
     "m",
     "\\dfrac52\\ln|x+1|-\\dfrac12\\ln|x+3|+C"
    ]
   ],
   "write": [
    [
     1,
     7
    ],
    [
     10,
     7
    ]
   ]
  },
  {
   "id": "C20-05",
   "at": 155,
   "voiceEnd": 192,
   "name": "Worked example: integration by parts",
   "heading": "Choose the part that gets simpler",
   "mark": "WORKED EXAMPLE",
   "spoken": "For x times e to the two x, differentiate x to get one and integrate e to the two x to get half of it. Put those in the parts formula. The remaining exponential is easy to integrate, but it produces another factor of one half. Differentiating the answer cancels the extra exponential terms.",
   "lines": [
    [
     "m",
     "\\begin{array}{c|c}u=x & \\mathrm dv=e^{2x}\\,\\mathrm dx\\\\\\mathrm du=\\mathrm dx & v=\\tfrac12e^{2x}\\end{array}"
    ],
    [
     "m",
     "\\int xe^{2x}\\,\\mathrm dx=\\dfrac12xe^{2x}-\\dfrac12\\int e^{2x}\\,\\mathrm dx"
    ],
    [
     "m",
     "=\\dfrac12xe^{2x}-\\dfrac14e^{2x}+C"
    ]
   ],
   "write": [
    [
     1,
     7
    ],
    [
     10,
     7
    ],
    [
     19,
     7
    ]
   ]
  },
  {
   "id": "C20-06",
   "at": 201,
   "voiceEnd": 223,
   "name": "Your turn: x sine x",
   "heading": "Where do the minus signs go?",
   "mark": "YOUR TURN",
   "spoken": "Now integrate x sine x. Choose u equals x and d v equals sine x d x. What is v? Write the parts formula with brackets before simplifying its minus signs.",
   "lines": [
    [
     "m",
     "\\int x\\sin x\\,\\mathrm dx"
    ],
    [
     "m",
     "u=x,\\qquad\\mathrm dv=\\sin x\\,\\mathrm dx"
    ]
   ],
   "write": [
    [
     1,
     7
    ],
    [
     10,
     7
    ]
   ]
  },
  {
   "id": "C20-07",
   "at": 229,
   "voiceEnd": 229,
   "name": "Try it yourself",
   "heading": "Write v and apply the formula",
   "mark": "PAUSE & SOLVE",
   "spoken": "",
   "lines": [
    [
     "m",
     "\\int x\\sin x\\,\\mathrm dx"
    ],
    [
     "m",
     "u=x,\\qquad\\mathrm dv=\\sin x\\,\\mathrm dx"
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
   "hint": "The derivative of −cos x is sin x, so v = −cos x. Keep that minus sign inside the remaining integral."
  },
  {
   "id": "C20-08",
   "at": 274,
   "voiceEnd": 312,
   "name": "Reveal: the minus signs cancel",
   "heading": "Differentiate to check",
   "mark": "SOLUTION",
   "spoken": "The product term is negative x cosine x. We then subtract the integral of negative cosine, so that term becomes plus the integral of cosine. The result is negative x cosine x plus sine x plus a constant. Differentiate it: the two cosine terms cancel and leave x sine x.",
   "lines": [
    [
     "m",
     "\\int x\\sin x\\,\\mathrm dx=-x\\cos x-\\int(-\\cos x)\\,\\mathrm dx"
    ],
    [
     "m",
     "=-x\\cos x+\\sin x+C"
    ],
    [
     "m",
     "\\dfrac{\\mathrm d}{\\mathrm dx}(-x\\cos x+\\sin x)=x\\sin x"
    ]
   ],
   "write": [
    [
     1,
     7
    ],
    [
     10,
     7
    ],
    [
     19,
     7
    ]
   ]
  },
  {
   "id": "C20-09",
   "at": 324,
   "voiceEnd": 338,
   "name": "Recap",
   "heading": "Choose, simplify, check",
   "mark": "KEEP THIS",
   "spoken": "Split a suitable rational expression into simpler fractions. For parts, choose u to get simpler when differentiated. Check the result by differentiating, and remember the constant.",
   "lines": [],
   "write": []
  }
 ]
};
