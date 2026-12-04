window.QB_EXPLAINERS.lessons.C23={
 "title": "Slope fields and Euler’s numerical method",
 "duration": 218.9,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/c23/",
  "clips": {
   "C23-01": "C23-01.mp3",
   "C23-02": "C23-02.mp3",
   "C23-03": "C23-03.mp3",
   "C23-04": "C23-04.mp3",
   "C23-06": "C23-06.mp3",
   "C23-07": "C23-07.mp3",
   "C23-08": "C23-08.mp3"
  }
 },
 "calculator": {
  "kind": "number",
  "initialEntry": "2.42+0.1*2.42",
  "replay": [
   [
    8.1,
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
   "voiceEnd": 18.1,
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
   "at": 27.5,
   "voiceEnd": 46.6,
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
     2.5,
     7
    ],
    [
     11.3,
     7
    ]
   ]
  },
  {
   "id": "C23-03",
   "at": 50.1,
   "voiceEnd": 75,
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
     2.5,
     4.2
    ],
    [
     6.7,
     6.4
    ],
    [
     13.1,
     7
    ]
   ],
   "visual": "euler-worked",
   "diagramEnd": 28
  },
  {
   "id": "C23-04",
   "at": 81.6,
   "voiceEnd": 95.7,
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
     2.5,
     4.7
    ],
    [
     7.2,
     7
    ]
   ]
  },
  {
   "id": "C23-05",
   "at": 99.4,
   "voiceEnd": 99.4,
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
   "at": 139.4,
   "voiceEnd": 164.2,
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
     2.5,
     5.4
    ],
    [
     7.9,
     7
    ]
   ],
   "visual": "euler-compare",
   "diagramEnd": 30
  },
  {
   "id": "C23-07",
   "at": 172.9,
   "voiceEnd": 194.1,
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
     3.9,
     7
    ]
   ],
   "calculator": true
  },
  {
   "id": "C23-08",
   "at": 197.6,
   "voiceEnd": 215.4,
   "name": "Recap",
   "heading": "Record the current point, then step",
   "mark": "KEEP THIS",
   "spoken": "Write the current pair and its slope before updating. Multiply the slope by h and add that rise to y. Then advance x by h. A smaller step often improves the result, but check how the estimate changes rather than assuming it is exact.",
   "lines": [],
   "write": []
  }
 ]
};
