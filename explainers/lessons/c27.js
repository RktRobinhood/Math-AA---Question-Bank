window.QB_EXPLAINERS.lessons.C27={
 "title": "Coupled differential equations and phase portraits",
 "duration": 274.2,
 "board": "pen",
 "calculatorTry": { "label": "Try these Euler steps on the TI-Nspire", "path": "../calculator-skills/coupled-euler/index.html?mode=try&course=ai-hl&a=1&b=-2&c=2&d=1&x0=1&y0=0&h=0.1" },
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/c27/",
  "clips": {
   "C27-01": "C27-01.mp3",
   "C27-02": "C27-02.mp3",
   "C27-03": "C27-03.mp3",
   "C27-04": "C27-04.mp3",
   "C27-05": "C27-05.mp3",
   "C27-07": "C27-07.mp3",
   "C27-10": "C27-10.mp3",
   "C27-09": "C27-09.mp3"
  }
 },
 "beats": [
  {
   "id": "C27-01",
   "at": 0,
   "voiceEnd": 17.5,
   "name": "Two quantities, one plane",
   "heading": "A path through states",
   "mark": "HOOK",
   "spoken": "A graph of x against time follows one quantity. Here we put x on one axis and y on the other. The moving point shows both quantities at once. The arrow shows the rate of change at that state. Start somewhere else and the path may look different.",
   "lines": [],
   "write": [],
   "visual": "coupled-c27-opener",
   "diagramEnd": 26
  },
  {
   "id": "C27-02",
   "at": 29.5,
   "voiceEnd": 49.1,
   "name": "State, matrix and equilibrium",
   "heading": "An equilibrium has zero change",
   "mark": "METHOD",
   "spoken": "Put x and y into a column vector. The matrix turns that state into its rate of change. At an equilibrium both rates are zero. With distinct real eigenvalues each eigenvector is a special direction, and its coefficient grows or decays exponentially at its own rate.",
   "lines": [
    [
     "m",
     "\\mathbf u=\\begin{pmatrix}x\\\\y\\end{pmatrix},\\quad \\mathbf u'=A\\mathbf u"
    ],
    [
     "m",
     "A\\mathbf u=\\mathbf0\\quad\\text{at equilibrium}"
    ],
    [
     "m",
     "\\mathbf u(t)=c_1e^{\\lambda_1t}\\mathbf v_1+c_2e^{\\lambda_2t}\\mathbf v_2"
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
     11
    ]
   ]
  },
  {
   "id": "C27-03",
   "at": 56.1,
   "voiceEnd": 80.1,
   "name": "Read stability from eigenvalues",
   "heading": "The sign tells you in or out",
   "mark": "METHOD",
   "spoken": "For a two-dimensional linear system, two distinct positive real eigenvalues give a source. Two negative ones give a sink. Mixed signs give a saddle. For complex pairs, the real part sets growth or decay while the imaginary part gives rotation. With zero real part and nonzero imaginary part the linear system has closed elliptical paths.",
   "lines": [
    [
     "m",
     "(+,+):\\ \\text{source}\\qquad(-,-):\\ \\text{sink}"
    ],
    [
     "m",
     "(+,-):\\ \\text{saddle}"
    ],
    [
     "m",
     "\\lambda=a\\pm bi:\\quad a\\ne0\\ \\text{spiral};\\quad a=0\\ \\text{centre}"
    ]
   ],
   "write": [
    [
     2.6,
     6.1
    ],
    [
     8.7,
     4.2
    ],
    [
     12.9,
     14
    ]
   ]
  },
  {
   "id": "C27-04",
   "at": 86.5,
   "voiceEnd": 111,
   "name": "Worked example: a spiral",
   "heading": "Use a test arrow for rotation",
   "mark": "WORKED EXAMPLE",
   "spoken": "Consider x prime equals x minus two y, and y prime equals two x plus y. The determinant is five, so the origin is the only equilibrium. The characteristic equation gives one plus or minus two i. The real part is positive, so the spiral moves out. At one, zero the rate is one, two, so it turns anticlockwise.",
   "lines": [
    [
     "m",
     "A=\\begin{pmatrix}1&-2\\\\2&1\\end{pmatrix},\\quad \\det A=5"
    ],
    [
     "m",
     "(1-\\lambda)^2+4=0\\quad\\Longrightarrow\\quad\\lambda=1\\pm2i"
    ],
    [
     "m",
     "A\\begin{pmatrix}1\\\\0\\end{pmatrix}=\\begin{pmatrix}1\\\\2\\end{pmatrix}"
    ]
   ],
   "write": [
    [
     2.5,
     8
    ],
    [
     11.3,
     8.2
    ],
    [
     19.5,
     10
    ]
   ],
   "visual": "coupled-c27-spiral",
   "diagramEnd": 32
  },
  {
   "id": "C27-05",
   "at": 122,
   "voiceEnd": 137.2,
   "name": "Your turn: a different equilibrium",
   "heading": "Classify it and find the path",
   "mark": "YOUR TURN",
   "spoken": "Now x prime is negative two x and y prime equals y. Start at two, one. Classify the origin and find x and y as functions of time. Think about what happens along each axis separately.",
   "lines": [
    [
     "m",
     "x'=-2x,\\quad y'=y,\\quad (x(0),y(0))=(2,1)"
    ]
   ],
   "write": [
    [
     2.5,
     9
    ]
   ]
  },
  {
   "id": "C27-06",
   "at": 140.7,
   "voiceEnd": 140.7,
   "name": "Think",
   "heading": "One direction grows, the other decays",
   "mark": "PAUSE & SOLVE",
   "spoken": "",
   "lines": [
    [
     "m",
     "x'=-2x,\\quad y'=y,\\quad (x(0),y(0))=(2,1)"
    ]
   ],
   "write": [
    [
     0,
     1
    ]
   ],
   "challenge": true,
   "hint": "The eigenvalues are −2 and 1. Along the x-axis only x changes; along the y-axis only y changes."
  },
  {
   "id": "C27-07",
   "at": 185.7,
   "voiceEnd": 205.1,
   "name": "Reveal: a saddle",
   "heading": "The horizontal axis attracts",
   "mark": "SOLUTION",
   "spoken": "The eigenvalues have opposite signs so the origin is a saddle. Along the horizontal axis x decays toward zero, while along the vertical axis y grows away. From two, one the exact path is x equals two e to the negative two t, and y equals e to the t.",
   "lines": [
    [
     "m",
     "\\lambda_1=-2,\\quad\\lambda_2=1"
    ],
    [
     "m",
     "x=2e^{-2t},\\qquad y=e^t"
    ]
   ],
   "write": [
    [
     2.5,
     8
    ],
    [
     13,
     11
    ]
   ],
   "visual": "coupled-c27-saddle",
   "diagramEnd": 27
  },
  {
   "id": "C27-10",
   "at": 216.2,
   "voiceEnd": 241.1,
   "name": "Euler steps on the opening spiral",
   "heading": "Both slopes use the old pair",
   "mark": "NUMERICAL CHECK",
   "spoken": "Back to the spiral. From one, zero, both slopes come from the same point: one and two. With a step of point one, we land at one point one, point two. If we use the new x too early, we get point two two instead. Now use the whole new pair for slopes point seven and two point four. The next point is one point one seven, point four four.",
   "lines": [
    [
     "m",
     "h=0.1:\\quad (1,0)\\longrightarrow(1.1,0.2)"
    ],
    [
     "m",
     "0+0.1(2\\cdot1.1+0)=0.22\\ne0.20"
    ],
    [
     "m",
     "(1.1,0.2)\\longrightarrow(1.17,0.44)"
    ]
   ],
   "write": [
    [
     6.8,
     4.5
    ],
    [
     11.3,
     5
    ],
    [
     16.3,
     6
    ]
   ],
   "visual": "coupled-c27-euler",
   "diagramEnd": 30
  },
  {
   "id": "C27-09",
   "at": 249.7,
   "voiceEnd": 264.9,
   "name": "Recap: find, classify, check",
   "heading": "A phase portrait is not a time graph",
   "mark": "RECAP",
   "spoken": "Set both rates to zero to find equilibria. Use eigenvalues for stability. Use a test arrow to check rotation or follow the eigenvectors for the special directions. When stepping numerically, update both coordinates from the same old state.",
   "lines": [],
   "write": [],
   "visual": "coupled-c27-spiral",
   "diagramEnd": 21
  }
 ]
};
