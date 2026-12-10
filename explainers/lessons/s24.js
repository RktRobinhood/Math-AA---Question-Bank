window.QB_EXPLAINERS.lessons.S24={
 "title": "Testing regression on new data",
 "duration": 204.5,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/s24/",
  "clips": {
   "S24-01": "S24-01.mp3",
   "S24-02": "S24-02.mp3",
   "S24-03": "S24-03.mp3",
   "S24-04": "S24-04.mp3",
   "S24-06": "S24-06.mp3",
   "S24-07": "S24-07.mp3",
   "S24-08": "S24-08.mp3"
  }
 },
 "calculator": {
  "kind": "linear-regression",
  "showRSquared": true,
  "x": [
   1,
   2,
   3
  ],
  "y": [
   2,
   4,
   9
  ],
  "at": 2,
  "replay": [
   [
    9.4,
    "menu"
   ],
   [
    10,
    "4"
   ],
   [
    10.4,
    "1"
   ],
   [
    11.2,
    "3"
   ],
   [
    13.1,
    "right"
   ],
   [
    15.2,
    "tab"
   ],
   [
    15.4,
    "right"
   ],
   [
    15.8,
    "down"
   ],
   [
    16.2,
    "enter"
   ],
   [
    18,
    "enter"
   ]
  ],
  "steps": [
   [
    "Menu",
    "4",
    "1",
    "3",
    "Open Linear Regression (mx+b)."
   ],
   [
    "→",
    "Tab",
    "Select xval for X List."
   ],
   [
    "→",
    "↓",
    "Enter",
    "Select yval for Y List."
   ],
   [
    "Enter",
    "Read the fitted line and R² on the training data."
   ]
  ],
  "path": "../calculator-skills/linear-regression/index.html?mode=try&x=1%2C2%2C3&y=2%2C4%2C9&at=2"
 },
 "beats": [
  {
   "id": "S24-01",
   "at": 0,
   "voiceEnd": 14,
   "name": "Save one observation",
   "heading": "Which model would you trust?",
   "mark": "HOOK",
   "lines": [],
   "write": [],
   "spoken": "One model hits every point on this graph. The other misses all three. Which would you trust to predict the next value? We put one observation aside before fitting either model. We will use it as a fair check.",
   "visual": "stats-validity-holdout-hook",
   "diagramEnd": 18
  },
  {
   "id": "S24-02",
   "at": 21.5,
   "voiceEnd": 38.3,
   "name": "Separate fitting from checking",
   "heading": "Fit with three points. Check with the fourth.",
   "mark": "METHOD",
   "lines": [
    [
     "m",
     "L(x)=3.5x-2"
    ],
    [
     "m",
     "Q(x)=1.5x^2-2.5x+3"
    ]
   ],
   "write": [
    [
     2.5,
     4.2
    ],
    [
     6.7,
     9
    ]
   ],
   "spoken": "We fitted a straight line and a quadratic to the same three points. The held-back point was not used to find either equation. Its input, two point five, is inside the range of the original inputs, so we're not asking either model to extrapolate."
  },
  {
   "id": "S24-03",
   "at": 41.8,
   "voiceEnd": 67.1,
   "name": "Compare errors on the training points",
   "heading": "A perfect fit to the original points.",
   "mark": "WORKED EXAMPLE",
   "lines": [
    [
     "m",
     "e_L=(0.5,-1,0.5),\\quad e_Q=(0,0,0)"
    ],
    [
     "m",
     "\\mathrm{SSR}_L=1.5,\\quad \\mathrm{SSR}_Q=0"
    ]
   ],
   "write": [
    [
     2.5,
     10
    ],
    [
     13.1,
     10
    ]
   ],
   "spoken": "At x equals two, we observed four. The line predicts five, so observed minus predicted is negative one. The quadratic predicts four, so its residual is zero. Across the three training points, the line's sum of squared residuals is one point five. The quadratic's is zero. It wins on those points. What happens when we check the point that neither model saw?"
  },
  {
   "id": "S24-04",
   "at": 70.6,
   "voiceEnd": 85,
   "name": "Your turn: check the prediction",
   "heading": "The held-back point is (2.5, 7).",
   "mark": "YOUR TURN",
   "lines": [
    [
     "m",
     "L(x)=3.5x-2"
    ],
    [
     "m",
     "Q(x)=1.5x^2-2.5x+3"
    ]
   ],
   "write": [
    [
     4.3,
     3.6
    ],
    [
     7.9,
     8
    ]
   ],
   "spoken": "We observed seven at x equals two point five. Use both existing equations to predict the value at two point five. Which prediction is closer to seven? Do not refit either model with the new point."
  },
  {
   "id": "S24-05",
   "at": 90,
   "voiceEnd": 90,
   "name": "Think",
   "heading": "Which prediction is closer to 7?",
   "mark": "PAUSE & SOLVE",
   "lines": [
    [
     "m",
     "L(x)=3.5x-2"
    ],
    [
     "m",
     "Q(x)=1.5x^2-2.5x+3"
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
   "spoken": "",
   "challenge": true,
   "hint": "Substitute 2.5 into each model and compare distances from 7.",
   "check": {
    "choices": [
     "The line",
     "The quadratic",
     "They are equally close"
    ],
    "correct": "The line",
    "pass": "Yes. The straight line gets closer on the observation that neither model used for fitting.",
    "retry": "Compare both predictions with 7. A perfect fit to the three training points does not settle this question."
   }
  },
  {
   "id": "S24-06",
   "at": 130,
   "voiceEnd": 151.1,
   "name": "Reveal: compare the held-out errors",
   "heading": "The line is closer this time.",
   "mark": "SOLUTION",
   "lines": [
    [
     "m",
     "L(2.5)=6.75,\\quad Q(2.5)=6.125"
    ],
    [
     "m",
     "|7-6.75|=0.25,\\quad |7-6.125|=0.875"
    ]
   ],
   "write": [
    [
     2.5,
     5.4
    ],
    [
     7.9,
     10
    ]
   ],
   "spoken": "The line predicts six point seven five. The quadratic predicts six point one two five. Both miss low, but the line misses by only a quarter, while the quadratic misses by zero point eight seven five. The line predicted this observation better. One held-out point does not tell us it will always win.",
   "visual": "stats-validity-holdout-reveal",
   "diagramEnd": 24
  },
  {
   "id": "S24-07",
   "at": 157.5,
   "voiceEnd": 186,
   "name": "Check what the calculator measured",
   "heading": "R² describes the training fit.",
   "mark": "TI-NSPIRE CALCULATOR",
   "lines": [],
   "write": [],
   "spoken": "The calculator can check the fit we started with. The two lists contain only the original three observations. In Lists and Spreadsheet, open Linear Regression, m x plus b. Select x val as X List, and y val as Y List. We get three point five x minus two, and R squared is about zero point nine four two. That is for the original points, not our separate check.",
   "calculator": true
  },
  {
   "id": "S24-08",
   "at": 189.5,
   "voiceEnd": 201,
   "name": "Keep fitting and checking separate",
   "heading": "A better fit is not always a better prediction.",
   "mark": "KEEP THIS",
   "lines": [
    [
     "t",
     "Fit on one set. Check predictions on new data."
    ]
   ],
   "write": [
    [
     2.5,
     9
    ]
   ],
   "spoken": "Fit the model with one set of data, then test it on observations it has not already seen. A better fit to yesterday's data does not guarantee a better prediction today."
  }
 ]
};
