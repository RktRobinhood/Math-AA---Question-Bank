window.QB_EXPLAINERS.lessons.N24={
 "title": "Find all real roots of a cubic",
 "duration": 224,
 "board": "pen",
 "audio": {
  "status": "partial",
  "clipDirectory": "audio/n24/",
  "clips": {
   "N24-03": "N24-03.mp3",
   "N24-04": "N24-04.mp3"
  }
 },
 "beats": [
  {
   "id": "N24-01",
   "at": 0,
   "voiceEnd": 16,
   "name": "One crossing on screen",
   "heading": "Is that the only real root?",
   "mark": "HOOK",
   "lines": [
    [
     "m",
     "y=x^3-6x^2+11x-6"
    ],
    [
     "m",
     "0.5\\le x\\le1.5"
    ]
   ],
   "write": [
    [
     1,
     7
    ],
    [
     8,
     7
    ]
   ],
   "spoken": "This graph shows one crossing. But the screen only runs from zero point five to one point five. Can we say the cubic has just one real root, or can we only say we see one in this window?",
   "visual": "cubic-limited-window",
   "diagramEnd": 19
  },
  {
   "id": "N24-02",
   "at": 24,
   "voiceEnd": 43,
   "name": "Prepare the equation",
   "heading": "A missing power gets a zero coefficient.",
   "mark": "METHOD",
   "lines": [
    [
     "m",
     "ax^3+bx^2+cx+d=0"
    ],
    [
     "t",
     "Enter a, b, c, d in that order."
    ]
   ],
   "write": [
    [
     3,
     10
    ],
    [
     13,
     9
    ]
   ],
   "spoken": "A cubic has at most three distinct real roots. To find all of them, start with zero on one side and read the coefficients from the cubic term down to the constant. Keep a slot for every power, even if its coefficient is zero."
  },
  {
   "id": "N24-03",
   "at": 49,
   "voiceEnd": 76.2,
   "name": "Find roots on the TI-Nspire",
   "heading": "Enter descending coefficients.",
   "mark": "TI-NSPIRE CALCULATOR",
   "lines": [
    [
     "m",
     "1,\\;-6,\\;11,\\;-6"
    ]
   ],
   "write": [
    [
     11,
     7
    ]
   ],
   "spoken": "On the non-CAS calculator, use Menu, three for Algebra, three for Polynomial Tools, and one for Find Roots. Choose degree three and real roots. Enter one, negative six, eleven and negative six in descending order. Confirm and solve. If you graph instead, find each zero in its own bracket. Write the equation and all the solutions, not just a screenshot.",
   "calculator": true
  },
  {
   "id": "N24-04",
   "at": 82,
   "voiceEnd": 99.9,
   "name": "Widen the window",
   "heading": "Now the graph shows all three crossings.",
   "mark": "WORKED EXAMPLE",
   "lines": [
    [
     "m",
     "(x-1)(x-2)(x-3)=0"
    ],
    [
     "m",
     "x=1,2,3"
    ]
   ],
   "write": [
    [
     3.4,
     9
    ],
    [
     12.9,
     6
    ]
   ],
   "spoken": "The roots are one, two, and three. Check by substitution or factorization: x minus one, x minus two, times x minus three. If your graph only showed one root, check the window. A root outside the part of the graph you can see is still a root.",
   "visual": "cubic-expanded-window",
   "diagramEnd": 25
  },
  {
   "id": "N24-05",
   "at": 112,
   "voiceEnd": 126,
   "name": "Your turn: missing powers",
   "heading": "Find all real solutions.",
   "mark": "YOUR TURN",
   "lines": [
    [
     "m",
     "2x^3=18x"
    ]
   ],
   "write": [
    [
     2.5,
     8
    ]
   ],
   "spoken": "Now solve two x cubed equals eighteen x. First move everything to one side. Which four coefficients go into the calculator, and which root would you miss if you simply divided both sides by x?"
  },
  {
   "id": "N24-06",
   "at": 132,
   "voiceEnd": 132,
   "name": "Pick a complete solution",
   "heading": "Keep the zero slots and test x = 0.",
   "mark": "PAUSE & SOLVE",
   "lines": [
    [
     "m",
     "2x^3=18x"
    ]
   ],
   "write": [
    [
     0,
     1
    ]
   ],
   "spoken": "",
   "challenge": true,
   "hint": "The square term and constant are missing, but their slots still count.",
   "check": {
    "choices": [
     "−3, 0, 3",
     "−3, 3",
     "0, 3"
    ],
    "correct": "−3, 0, 3",
    "pass": "Yes. Zero satisfies the original equation too.",
    "retry": "Test zero in the original equation and check both signs of x squared equals nine."
   }
  },
  {
   "id": "N24-07",
   "at": 170,
   "voiceEnd": 193,
   "name": "Recover the lost root",
   "heading": "Factor out x. Don't divide it away.",
   "mark": "SOLUTION",
   "lines": [
    [
     "m",
     "(2,0,-18,0)"
    ],
    [
     "m",
     "2x(x-3)(x+3)=0"
    ],
    [
     "m",
     "x=-3,0,3"
    ]
   ],
   "write": [
    [
     3,
     8
    ],
    [
     11,
     8
    ],
    [
     19,
     6
    ]
   ],
   "spoken": "The standard form is two x cubed minus eighteen x equals zero. The four entries are two, zero, negative eighteen, zero. By hand, factor out two x. The other factor is x squared minus nine. Zero makes the first factor zero; negative three and three make the other factor zero."
  },
  {
   "id": "N24-08",
   "at": 202,
   "voiceEnd": 217,
   "name": "Find the full solution set",
   "heading": "Standard form. Every slot. Every root.",
   "mark": "KEEP THIS",
   "lines": [
    [
     "t",
     "Check any cases your method might miss."
    ]
   ],
   "write": [
    [
     3,
     10
    ]
   ],
   "spoken": "A graph window can hide a root. A missing power still needs a zero entry. Check every answer in the original equation, and never divide by an expression that could be zero without checking that case separately."
  }
 ],
 "calculator": {
  "kind": "polynomial",
  "replay": [
   [
    2.5,
    "menu"
   ],
   [
    3,
    "3"
   ],
   [
    4.2,
    "3"
   ],
   [
    6.1,
    "1"
   ],
   [
    8.3,
    "3"
   ],
   [
    9.1,
    "enter"
   ],
   [
    11,
    "1"
   ],
   [
    11.4,
    "tab"
   ],
   [
    11.9,
    "neg"
   ],
   [
    12.3,
    "6"
   ],
   [
    12.7,
    "tab"
   ],
   [
    13.1,
    "1"
   ],
   [
    13.4,
    "1"
   ],
   [
    13.7,
    "tab"
   ],
   [
    14,
    "neg"
   ],
   [
    15.1,
    "6"
   ],
   [
    16.7,
    "enter"
   ],
   [
    17.4,
    "enter"
   ]
  ],
  "steps": [
   [
    "Menu",
    "3",
    "3",
    "1",
    "Algebra → Polynomial Tools → Find Roots."
   ],
   [
    "3",
    "Enter",
    "Set degree 3; keep Real."
   ],
   [
    "1",
    "Tab",
    "(−)",
    "6",
    "Tab",
    "1",
    "1",
    "Tab",
    "(−)",
    "6",
    "Enter coefficients in descending order."
   ],
   [
    "Enter",
    "Enter",
    "Confirm and read all three roots."
   ]
  ]
 }
};
