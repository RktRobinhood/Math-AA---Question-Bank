window.QB_EXPLAINERS.lessons.C16={
 "title": "L’Hôpital’s rule and indeterminate limits",
 "duration": 240.8,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/c16/",
  "clips": {
   "C16-01": "C16-01.mp3",
   "C16-02": "C16-02.mp3",
   "C16-03": "C16-03.mp3",
   "C16-04": "C16-04.mp3",
   "C16-05": "C16-05.mp3",
   "C16-07": "C16-07.mp3",
   "C16-08": "C16-08.mp3",
   "C16-09": "C16-09.mp3"
  }
 },
 "calculator": {
  "kind": "number",
  "initialEntry": "(e^(2*(0.01))-1-2*(0.01))/(0.01)^2",
  "replay": [
   [
    7.1,
    "enter"
   ]
  ],
  "steps": [
   [
    "Enter",
    "Evaluate the prepared quotient at x = 0.01."
   ]
  ],
  "path": "../calculator-skills/scratchpad/index.html?course=aa-hl"
 },
 "beats": [
  {
   "id": "C16-01",
   "at": 0,
   "voiceEnd": 22.5,
   "name": "Zero over zero is not the answer",
   "heading": "Same form. Different limits.",
   "mark": "HOOK",
   "spoken": "Complete these three fractions in your head for nonzero x: x over x, x squared over x, and two x over x. Substituting zero gives the same indeterminate form in all three, even though their limits are one, zero and two. The form tells you to investigate the rates, not what the answer is.",
   "lines": [],
   "write": [],
   "visual": "limit-three-quotients",
   "diagramEnd": 25
  },
  {
   "id": "C16-02",
   "at": 28.5,
   "voiceEnd": 54.8,
   "name": "Know when to use the rule",
   "heading": "Check the form before differentiating.",
   "mark": "CONCEPT",
   "spoken": "Use this rule for a quotient tending to zero over zero or infinity over infinity. The functions must be differentiable near the limit point, and the denominator derivative must not vanish there, away from the limit point. If the ratio of derivatives has a limit, that gives the original limit under these conditions. A nonzero number divided by something tending to zero is not this situation.",
   "lines": [
    [
     "m",
     "\\text{Indeterminate forms:}\\quad \\tfrac00,\\ \\tfrac{\\infty}{\\infty}"
    ],
    [
     "m",
     "\\lim\\dfrac{f(x)}{g(x)}=\\lim\\dfrac{f'(x)}{g'(x)}\\ \\text{when the rule applies}"
    ]
   ],
   "write": [
    [
     2.5,
     8
    ],
    [
     15.5,
     8
    ]
   ]
  },
  {
   "id": "C16-03",
   "at": 58.3,
   "voiceEnd": 80.5,
   "name": "Worked example: differentiate once",
   "heading": "Differentiate the two parts separately.",
   "mark": "WORKED EXAMPLE",
   "spoken": "Consider e to the two x minus one minus two x, divided by x squared, as x tends to zero. Both parts tend to zero. Differentiate the numerator and denominator separately, without using the quotient rule. The new numerator is two e to the two x minus two, and the denominator is two x.",
   "lines": [
    [
     "m",
     "\\lim_{x\\to0}\\dfrac{e^{2x}-1-2x}{x^2}"
    ],
    [
     "m",
     "\\lim_{x\\to0}\\dfrac{2e^{2x}-2}{2x}"
    ]
   ],
   "write": [
    [
     2.5,
     8
    ],
    [
     16.2,
     8
    ]
   ]
  },
  {
   "id": "C16-04",
   "at": 86,
   "voiceEnd": 105.1,
   "name": "Worked example: check and repeat",
   "heading": "Still zero over zero? Check again.",
   "mark": "WORKED EXAMPLE",
   "spoken": "The new ratio still tends to the form zero over zero, so the rule can apply again. Differentiate each part once more. We now have four e to the two x over two. This time substitution works and gives two. Stop as soon as the new limit can be evaluated.",
   "lines": [
    [
     "m",
     "\\lim_{x\\to0}\\dfrac{2e^{2x}-2}{2x}\\qquad \\tfrac00"
    ],
    [
     "m",
     "\\lim_{x\\to0}\\dfrac{4e^{2x}}{2}=2"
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
   "id": "C16-05",
   "at": 108.6,
   "voiceEnd": 121.3,
   "name": "Your turn: compare two growth rates",
   "heading": "Which grows faster?",
   "mark": "YOUR TURN",
   "spoken": "Find the limit of natural log x over x as x tends to infinity. Before differentiating, check what happens to each part. Which of the two functions do you expect to grow faster?",
   "lines": [
    [
     "m",
     "\\lim_{x\\to\\infty}\\dfrac{\\ln x}{x}"
    ]
   ],
   "write": [
    [
     2.5,
     8
    ]
   ],
   "visual": "limit-growth",
   "diagramEnd": 19
  },
  {
   "id": "C16-06",
   "at": 131.1,
   "voiceEnd": 131.1,
   "name": "Try it yourself",
   "heading": "Check the form first.",
   "mark": "PAUSE & SOLVE",
   "spoken": "",
   "lines": [
    [
     "m",
     "\\lim_{x\\to\\infty}\\dfrac{\\ln x}{x}"
    ]
   ],
   "write": [
    [
     0,
     1
    ]
   ],
   "challenge": true,
   "hint": "Both expressions tend to infinity. The derivatives are 1/x and 1."
  },
  {
   "id": "C16-07",
   "at": 171.1,
   "voiceEnd": 191.7,
   "name": "Reveal the derivative ratio",
   "heading": "The logarithm grows more slowly.",
   "mark": "SOLUTION",
   "spoken": "Both natural log x and x increase without bound, so the quotient has the form infinity over infinity. Their derivatives are one over x and one. The new quotient tends to zero. The graph suggests that the denominator wins; the limit of the ratio of derivatives gives the justification.",
   "lines": [
    [
     "m",
     "\\lim_{x\\to\\infty}\\dfrac{\\ln x}{x}"
    ],
    [
     "m",
     "\\lim_{x\\to\\infty}\\dfrac{1/x}{1}=\\lim_{x\\to\\infty}\\dfrac1x=0"
    ]
   ],
   "write": [
    [
     2.5,
     5.8
    ],
    [
     8.3,
     8
    ]
   ]
  },
  {
   "id": "C16-08",
   "at": 195.2,
   "voiceEnd": 220.5,
   "name": "TI-Nspire: check one nearby value",
   "heading": "Check the trend, not the proof.",
   "mark": "TI-NSPIRE CALCULATOR",
   "spoken": "For a numerical check, enter the original exponential quotient at x equals point zero one. The display gives about two point zero one three. On the other side, at negative point zero one, it gives about one point nine eight seven. If x is extremely small, subtracting nearly equal numbers can lose precision. Use the analytic limit for your final answer.",
   "lines": [
    [
     "m",
     "x=-0.01:\\quad 1.98673"
    ],
    [
     "m",
     "x=+0.01:\\quad 2.01340"
    ]
   ],
   "write": [
    [
     7.1,
     8
    ],
    [
     15.6,
     8
    ]
   ],
   "calculator": true
  },
  {
   "id": "C16-09",
   "at": 224,
   "voiceEnd": 237.3,
   "name": "Recap",
   "heading": "Check. Differentiate separately. Stop.",
   "mark": "KEEP THIS",
   "spoken": "First check the indeterminate form and the rule’s conditions. Differentiate numerator and denominator separately. Check the form of the new ratio. Stop as soon as you can evaluate its limit directly.",
   "lines": [],
   "write": []
  }
 ]
};
