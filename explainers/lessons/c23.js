window.QB_EXPLAINERS.lessons.C23={
 "title": "Slope fields and Euler’s numerical method",
 "duration": 314,
 "board": "pen",
 "audio": {
  "status": "pending",
  "clipDirectory": "audio/c23/",
  "clips": {}
 },
 "calculator": {
  "kind": "number",
  "initialEntry": "2.42+0.1*2.42",
  "replay": [
   [
    8,
    "enter"
   ]
  ],
  "steps": [
   [
    "Enter",
    "Evaluate this row from the old value and its slope."
   ]
  ],
  "pathByCourse": {
   "aa-hl": "../calculator-skills/euler-method/index.html?course=aa-hl&mode=try",
   "ai-hl": "../calculator-skills/euler-method/index.html?course=ai-hl&mode=try"
  }
 },
 "beats": [
  {
   "id": "C23-01",
   "at": 0,
   "voiceEnd": 25,
   "name": "Read the slopes first",
   "heading": "Follow the little line segments",
   "mark": "HOOK",
   "spoken": "These little line segments show a slope at each point. They are not separate solution curves. A solution through a chosen point bends to follow those directions. Euler’s method takes a shortcut: follow one local tangent for a short step, then find a fresh tangent.",
   "lines": [],
   "write": [],
   "visual": "euler-field",
   "diagramEnd": 24
  },
  {
   "id": "C23-02",
   "at": 33,
   "voiceEnd": 64,
   "name": "The Euler update",
   "heading": "Use the old point for the slope",
   "mark": "CONCEPT",
   "spoken": "Start at the current pair x n, y n. Find the slope there. Move h across, and move h times that slope up or down. That gives the next pair. Don’t replace the old x in the slope formula with the new x before you’ve found the old slope.",
   "lines": [
    [
     "m",
     "m_n=f(x_n,y_n),\\qquad x_{n+1}=x_n+h"
    ],
    [
     "m",
     "y_{n+1}=y_n+h\\,m_n"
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
   "id": "C23-03",
   "at": 75,
   "voiceEnd": 111,
   "name": "Worked example: take two steps",
   "heading": "Find a fresh slope at each point",
   "mark": "WORKED EXAMPLE",
   "spoken": "Start at zero, one with slope x plus y and a step of point two. The first slope is one, so y increases by point two. At point two, one point two, the new slope is one point four. Multiply by point two for the second rise: point two eight. At x equals point four, the estimate is one point four eight.",
   "lines": [
    [
     "m",
     "y'=x+y,\\qquad(x_0,y_0)=(0,1),\\qquad h=0.2"
    ],
    [
     "m",
     "(0,1)\\ \\longrightarrow\\ (0.2,1.2)"
    ],
    [
     "m",
     "(0.2,1.2)\\ \\longrightarrow\\ (0.4,1.48)"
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
   ],
   "visual": "euler-worked",
   "diagramEnd": 28
  },
  {
   "id": "C23-04",
   "at": 124,
   "voiceEnd": 147,
   "name": "Your turn: three updates",
   "heading": "Estimate y at x = 0.3",
   "mark": "YOUR TURN",
   "spoken": "Now the slope equals the current y. Start at zero, two and take three steps of size point one to estimate y at point three. Write the new y on each row before you use it for the next slope.",
   "lines": [
    [
     "m",
     "y'=y,\\qquad y(0)=2,\\qquad h=0.1"
    ],
    [
     "m",
     "\\text{Estimate }y(0.3)."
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
   "id": "C23-05",
   "at": 154,
   "voiceEnd": 154,
   "name": "Try it yourself",
   "heading": "Write the three new rows",
   "mark": "PAUSE & SOLVE",
   "spoken": "",
   "lines": [
    [
     "m",
     "y'=y,\\qquad y(0)=2,\\qquad h=0.1"
    ],
    [
     "m",
     "\\text{Estimate }y(0.3)."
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
   "hint": "The first slope is 2. Multiply by 0.1 to get the rise, then add it to 2. Use that new value for the next slope."
  },
  {
   "id": "C23-06",
   "at": 194,
   "voiceEnd": 234,
   "name": "Reveal: compare against the curve",
   "heading": "Why is this estimate low?",
   "mark": "SOLUTION",
   "spoken": "The y values after the steps are two point two, two point four two, and two point six six two. The exact solution is two e to the x, and at point three it is about two point six nine nine seven. This particular solution is convex. On each step the true curve bends above the tangent, so the approximation is low here.",
   "lines": [
    [
     "m",
     "2\\ \\longrightarrow\\ 2.2\\ \\longrightarrow\\ 2.42\\ \\longrightarrow\\ 2.662"
    ],
    [
     "m",
     "2e^{0.3}\\approx2.69972"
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
   ],
   "visual": "euler-compare",
   "diagramEnd": 30
  },
  {
   "id": "C23-07",
   "at": 246,
   "voiceEnd": 277,
   "name": "TI-Nspire: use ordinary arithmetic",
   "heading": "Your calculator does the arithmetic",
   "mark": "TI-NSPIRE CALCULATOR",
   "spoken": "Here is the third row on the TI-Nspire. Enter two point four two plus point one times two point four two. It returns two point six six two. You’re deciding the step and the slope; no differential-equation command is needed. The linked calculator skill gives you another problem to practise doing those updates yourself.",
   "lines": [
    [
     "m",
     "y_3=2.42+0.1(2.42)=2.662"
    ]
   ],
   "write": [
    [
     1,
     7
    ]
   ],
   "calculator": true
  },
  {
   "id": "C23-08",
   "at": 289,
   "voiceEnd": 307,
   "name": "Recap",
   "heading": "Record the current point, then step",
   "mark": "KEEP THIS",
   "spoken": "Write the current pair and its slope before updating. Multiply the slope by h and add that rise to y. Then advance x by h. A smaller step often improves the result, but check how the estimate changes rather than assuming it is exact.",
   "lines": [],
   "write": []
  }
 ]
};
