window.QB_EXPLAINERS.lessons.C14={
 "title": "The trapezoidal rule and numerical integration",
 "duration": 266,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/c14/",
  "clips": {
   "C14-01": "C14-01.mp3",
   "C14-02": "C14-02.mp3",
   "C14-03": "C14-03.mp3",
   "C14-04": "C14-04.mp3",
   "C14-05": "C14-05.mp3",
   "C14-06": "C14-06.mp3",
   "C14-08": "C14-08.mp3",
   "C14-09": "C14-09.mp3",
   "C14-10": "C14-10.mp3"
  }
 },
 "calculator": {
  "kind": "number",
  "pathByCourse": {
   "ai-sl": "../calculator-skills/trapezoidal/index.html?course=ai-sl&mode=try",
   "ai-hl": "../calculator-skills/trapezoidal/index.html?course=ai-hl&mode=try"
  },
  "replay": [
   [
    2.5,
    "2"
   ],
   [
    2.7,
    "div"
   ],
   [
    2.9,
    "2"
   ],
   [
    3.1,
    "mul"
   ],
   [
    3.3,
    "lparen"
   ],
   [
    3.9,
    "2"
   ],
   [
    4.5,
    "plus"
   ],
   [
    5.1,
    "8"
   ],
   [
    5.7,
    "plus"
   ],
   [
    6.3,
    "2"
   ],
   [
    6.9,
    "mul"
   ],
   [
    7.5,
    "lparen"
   ],
   [
    7.7,
    "5"
   ],
   [
    7.9,
    "plus"
   ],
   [
    8.2,
    "9"
   ],
   [
    9.1,
    "rparen"
   ],
   [
    9.9,
    "rparen"
   ],
   [
    10.8,
    "enter"
   ]
  ],
  "steps": [
   [
    "2",
    "÷",
    "2",
    "×",
    "Enter the half-width factor."
   ],
   [
    "(",
    "2",
    "+",
    "8",
    "+",
    "Add the end heights once."
   ],
   [
    "2",
    "×",
    "(",
    "5",
    "+",
    "9",
    ")",
    ")",
    "Enter",
    "Double only the sum of the interior heights."
   ]
  ]
 },
 "beats": [
  {
   "id": "C14-01",
   "at": 0,
   "voiceEnd": 17.8,
   "name": "Measure an irregular edge",
   "heading": "Join the measured heights.",
   "mark": "HOOK",
   "spoken": "Imagine estimating the area between a straight survey line and the edge of a lake. You measure from the line to the shore at regular intervals. Join the measured points with straight segments. Each strip becomes a trapezoid, so you can estimate the area without a formula for the shoreline.",
   "lines": [],
   "write": [],
   "visual": "trap-lake",
   "diagramEnd": 25
  },
  {
   "id": "C14-02",
   "at": 28.5,
   "voiceEnd": 49.3,
   "name": "Count intervals and heights",
   "heading": "Each inside height belongs to two strips.",
   "mark": "CONCEPT",
   "spoken": "For n equal intervals, the width is the total span divided by n. There are n plus one heights. Each trapezoid uses half the width times the sum of its two heights. Adjacent strips share their interior height, so those heights count twice. The first and last heights count once.",
   "lines": [
    [
     "m",
     "h=\\dfrac{b-a}{n}"
    ],
    [
     "m",
     "T=\\dfrac h2\\big[y_0+y_n+2(y_1+\\cdots+y_{n-1})\\big]"
    ]
   ],
   "write": [
    [
     2.5,
     5.4
    ],
    [
     7.9,
     8
    ]
   ]
  },
  {
   "id": "C14-03",
   "at": 52.8,
   "voiceEnd": 72.8,
   "name": "Predict the error from curvature",
   "heading": "Compare each chord with the curve.",
   "mark": "CONCEPT",
   "spoken": "For a concave-up curve, each chord lies above the curve, so the estimate is too high. For a concave-down curve, the chords lie below, so the estimate is too low. This conclusion needs the same concavity throughout the interval. If the curve changes concavity, decide more carefully.",
   "lines": [],
   "write": [],
   "visual": "trap-curvature",
   "diagramEnd": 24
  },
  {
   "id": "C14-04",
   "at": 80.3,
   "voiceEnd": 101.2,
   "name": "Worked example: build the five heights",
   "heading": "Four intervals give five heights.",
   "mark": "WORKED EXAMPLE",
   "spoken": "Estimate the integral of the square root of one plus x squared from one to three using four equal intervals. Divide two by four to get a width of one half. Start at one and add a half each time. Substitute those five x values into the square-root expression. Keep the unrounded heights for the sum.",
   "lines": [
    [
     "m",
     "f(x)=\\sqrt{1+x^2}"
    ],
    [
     "m",
     "h=\\dfrac{3-1}{4}=\\dfrac12"
    ],
    [
     "m",
     "x=1,\\ \\tfrac32,\\ 2,\\ \\tfrac52,\\ 3"
    ]
   ],
   "write": [
    [
     2.5,
     5.3
    ],
    [
     7.8,
     4.8
    ],
    [
     12.6,
     8
    ]
   ],
   "visual": "trap-worked",
   "diagramEnd": 29
  },
  {
   "id": "C14-05",
   "at": 112.8,
   "voiceEnd": 132.3,
   "name": "Worked example: apply the weights",
   "heading": "Use the exact heights in the sum.",
   "mark": "WORKED EXAMPLE",
   "spoken": "The end heights are square root of two and square root of ten. Double the sum of the three middle heights and multiply the whole bracket by one quarter. This gives about four point five one zero, to three decimal places. The curve is concave up here, so the estimate is higher than the integral.",
   "lines": [
    [
     "m",
     "T=\\tfrac14\\,[\\sqrt2+\\sqrt{10}+2(\\sqrt{3.25}+\\sqrt5+\\sqrt{7.25})]"
    ],
    [
     "m",
     "T\\approx4.510\\quad\\text{(3 d.p.)}"
    ]
   ],
   "write": [
    [
     2.5,
     7.7
    ],
    [
     10.2,
     8
    ]
   ]
  },
  {
   "id": "C14-06",
   "at": 135.8,
   "voiceEnd": 149.8,
   "name": "Your turn: use measured heights",
   "heading": "Estimate the integral from 0 to 6.",
   "mark": "YOUR TURN",
   "spoken": "Here are four measured heights, not a formula. Estimate the integral from zero to six with three equal intervals. Find the width first. Then decide which heights appear once and which appear twice.",
   "lines": [
    [
     "m",
     "\\begin{array}{c|rrrr} x&0&2&4&6\\\\ \\hline y&2&5&9&8\\end{array}"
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
   "id": "C14-07",
   "at": 153.3,
   "voiceEnd": 153.3,
   "name": "Try it yourself",
   "heading": "Use the four heights.",
   "mark": "PAUSE & SOLVE",
   "spoken": "",
   "lines": [
    [
     "m",
     "\\begin{array}{c|rrrr} x&0&2&4&6\\\\ \\hline y&2&5&9&8\\end{array}"
    ]
   ],
   "write": [
    [
     0,
     1
    ]
   ],
   "challenge": true,
   "hint": "Each interval is 2 units wide. Count the two end heights once; count 5 and 9 twice."
  },
  {
   "id": "C14-08",
   "at": 193.3,
   "voiceEnd": 216.7,
   "name": "Reveal: compare the two sums",
   "heading": "Check the same area two ways.",
   "mark": "SOLUTION",
   "spoken": "Each interval is two units wide. Half of that is one. The two endpoints add to ten; doubling the sum of the interior heights gives twenty-eight more. The estimate is thirty-eight. Adding the three individual areas, seven, fourteen and seventeen, gives the same result. The measurements alone do not tell us the exact area.",
   "lines": [
    [
     "m",
     "T=\\dfrac22[2+8+2(5+9)]=38"
    ],
    [
     "m",
     "7+14+17=38"
    ]
   ],
   "write": [
    [
     2.5,
     8
    ],
    [
     13.5,
     8
    ]
   ],
   "visual": "trap-reveal",
   "diagramEnd": 23
  },
  {
   "id": "C14-09",
   "at": 220.2,
   "voiceEnd": 242.4,
   "name": "TI-Nspire: enter the weighted sum",
   "heading": "Group the middle heights.",
   "mark": "TI-NSPIRE CALCULATOR",
   "spoken": "Enter the half-width factor first. Open the bracket for all four contributions. Inside it, group five and nine before multiplying by two. The display gives thirty-eight. When a function is given, a table can generate the equally spaced heights. Use the specified rule even if the calculator can integrate directly.",
   "lines": [],
   "write": [],
   "calculator": true
  },
  {
   "id": "C14-10",
   "at": 245.9,
   "voiceEnd": 262.5,
   "name": "Recap",
   "heading": "Intervals first. End heights once.",
   "mark": "KEEP THIS",
   "spoken": "Count the intervals first. Give the end heights weight one and the inside heights weight two, then multiply by half the width. Say that the answer is an estimate. Use the curvature to judge whether it is high or low only when the shape supports that conclusion.",
   "lines": [],
   "write": []
  }
 ]
};
