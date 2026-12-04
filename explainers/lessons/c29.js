window.QB_EXPLAINERS.lessons.C29={
 "title": "Area and volumes with horizontal slices",
 "duration": 246.2,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/c29/",
  "clips": {
   "C29-01": "C29-01.mp3",
   "C29-02": "C29-02.mp3",
   "C29-03": "C29-03.mp3",
   "C29-04": "C29-04.mp3",
   "C29-05": "C29-05.mp3",
   "C29-07": "C29-07.mp3",
   "C29-08": "C29-08.mp3",
   "C29-09": "C29-09.mp3"
  }
 },
 "calculator": {
  "kind": "density-integral",
  "expr": "2*x",
  "bounds": [
   0,
   3
  ],
  "replay": [
   [
    7.2,
    "menu"
   ],
   [
    7.6,
    "6"
   ],
   [
    7.8,
    "6"
   ],
   [
    8.1,
    "0"
   ],
   [
    8.4,
    "enter"
   ],
   [
    8.8,
    "3"
   ],
   [
    10.1,
    "enter"
   ]
  ],
  "steps": [
   [
    "Menu",
    "6",
    "6",
    "With 2x plotted, choose Analyze Graph → Integral."
   ],
   [
    "0",
    "Enter",
    "Set the lower bound."
   ],
   [
    "3",
    "Enter",
    "Set the upper bound; multiply the result by π."
   ]
  ],
  "pathByCourse": {
   "aa-hl": "../calculator-skills/volume-revolution/index.html?course=aa-hl&mode=try"
  }
 },
 "beats": [
  {
   "id": "C29-01",
   "at": 0,
   "voiceEnd": 16,
   "name": "Turn the slice sideways",
   "heading": "Slice across the vertical axis",
   "mark": "HOOK",
   "spoken": "If the curves tell you x in terms of y, a horizontal strip is often the natural choice. Watch the strip slide up the region. When it turns around the vertical axis, it sweeps out a washer. A stack of thin washers makes a volume.",
   "lines": [],
   "write": [],
   "visual": "hvolume-c29-washer",
   "diagramEnd": 26
  },
  {
   "id": "C29-02",
   "at": 29.5,
   "voiceEnd": 46.3,
   "name": "Measure widths and radii",
   "heading": "Right minus left for area",
   "mark": "METHOD",
   "spoken": "For area, subtract the left x-coordinate from the right one. For rotation about the y-axis, measure both radii from that axis. Subtract the inner disk area from the outer disk area. In both integrals the bounds are heights, so use d y.",
   "lines": [
    [
     "m",
     "A=\\int_c^d(x_R-x_L)\\,\\mathrm{d}y"
    ],
    [
     "m",
     "V=\\pi\\int_c^d(R^2-r^2)\\,\\mathrm{d}y"
    ]
   ],
   "write": [
    [
     2.5,
     6
    ],
    [
     8.5,
     12
    ]
   ]
  },
  {
   "id": "C29-03",
   "at": 53.5,
   "voiceEnd": 68,
   "name": "Worked example: area",
   "heading": "Find the width at height y",
   "mark": "WORKED EXAMPLE",
   "spoken": "On the left, x is one plus y squared. On the right, x is five. The heights go from zero to two. The width is four minus y squared. Integrating gives sixteen thirds square units.",
   "lines": [
    [
     "m",
     "x_L=1+y^2,\\quad x_R=5,\\quad 0\\leq y\\leq2"
    ],
    [
     "m",
     "A=\\int_0^2(4-y^2)\\,\\mathrm{d}y=\\dfrac{16}{3}"
    ]
   ],
   "write": [
    [
     2.5,
     6.1
    ],
    [
     8.6,
     11
    ]
   ]
  },
  {
   "id": "C29-04",
   "at": 76.6,
   "voiceEnd": 98.2,
   "name": "Worked example: volume",
   "heading": "Square each radius before subtracting",
   "mark": "WORKED EXAMPLE",
   "spoken": "Spin the same region around the y-axis. The outer radius is five. The hole has radius one plus y squared, and you must square the entire expression. Subtract, expand, and integrate. The antiderivative at two gives five hundred forty-four fifteenths, so multiply that by pi.",
   "lines": [
    [
     "m",
     "R=5,\\quad r=1+y^2"
    ],
    [
     "m",
     "V=\\pi\\int_0^2\\big[25-(1+y^2)^2\\big]\\,\\mathrm{d}y"
    ],
    [
     "m",
     "V=\\pi\\int_0^2(24-2y^2-y^4)\\,\\mathrm{d}y"
    ],
    [
     "m",
     "V=\\dfrac{544\\pi}{15}"
    ]
   ],
   "write": [
    [
     4.2,
     4.7
    ],
    [
     8.9,
     5.4
    ],
    [
     14.3,
     6
    ],
    [
     20.3,
     7
    ]
   ]
  },
  {
   "id": "C29-05",
   "at": 107.4,
   "voiceEnd": 121.4,
   "name": "Your turn: does the slice have a hole?",
   "heading": "Rotate about the y-axis",
   "mark": "YOUR TURN",
   "spoken": "At each height from zero to three, the region begins at the y-axis and ends at x equals the square root of two y. Rotate it around the y-axis. Is there a hole? Find the exact volume.",
   "lines": [
    [
     "m",
     "0\\leq x\\leq\\sqrt{2y},\\quad 0\\leq y\\leq3"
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
   "id": "C29-06",
   "at": 124.9,
   "voiceEnd": 124.9,
   "name": "Think",
   "heading": "Square the outer radius",
   "mark": "PAUSE & SOLVE",
   "spoken": "",
   "lines": [
    [
     "m",
     "0\\leq x\\leq\\sqrt{2y},\\quad 0\\leq y\\leq3"
    ]
   ],
   "write": [
    [
     0,
     1
    ]
   ],
   "challenge": true,
   "hint": "The region touches the axis, so the inner radius is zero. Squaring the outer radius gives 2y."
  },
  {
   "id": "C29-07",
   "at": 169.9,
   "voiceEnd": 187.8,
   "name": "Reveal: fill the whole disk",
   "heading": "No hole means inner radius zero",
   "mark": "SOLUTION",
   "spoken": "The horizontal slice reaches all the way to the axis. Rotating it makes a full disk. Squaring the square root of two y gives two y. The antiderivative is y squared. From zero to three that gives nine, so the volume is nine pi cubic units.",
   "lines": [
    [
     "m",
     "r=0,\\qquad R=\\sqrt{2y}"
    ],
    [
     "m",
     "V=\\pi\\int_0^3 2y\\,\\mathrm{d}y"
    ],
    [
     "m",
     "V=\\pi\\big[y^2\\big]_0^3=9\\pi"
    ]
   ],
   "write": [
    [
     2.5,
     3.8
    ],
    [
     6.3,
     4.8
    ],
    [
     11.1,
     9
    ]
   ],
   "visual": "hvolume-c29-disk",
   "diagramEnd": 28
  },
  {
   "id": "C29-08",
   "at": 201.4,
   "voiceEnd": 221.9,
   "name": "TI-Nspire: check the integral",
   "heading": "The variable name can change",
   "mark": "TI-NSPIRE GRAPHS",
   "spoken": "On the calculator the graph variable is x. That name is just a label here: plot two x and take the integral from zero to three. The screen gives nine before the pi factor. Multiply by pi to get about twenty-eight point three cubic units. On your diagram, keep the height variable y.",
   "lines": [],
   "write": [],
   "calculator": true
  },
  {
   "id": "C29-09",
   "at": 225.4,
   "voiceEnd": 241.2,
   "name": "Recap: start from your sketch",
   "heading": "The bounds are heights",
   "mark": "RECAP",
   "spoken": "For horizontal slices the width is right minus left. If you rotate around the y-axis, the two x-coordinates give distances to the axis. Write the cross-sectional area first so you do not accidentally square a difference.",
   "lines": [
    [
     "m",
     "\\text{Washer area}=\\pi(R^2-r^2)"
    ],
    [
     "m",
     "\\text{Thickness}=\\mathrm{d}y"
    ]
   ],
   "write": [
    [
     4.6,
     5.7
    ],
    [
     10.3,
     7
    ]
   ]
  }
 ]
};
