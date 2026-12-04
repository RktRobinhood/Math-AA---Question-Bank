window.QB_EXPLAINERS.lessons.C21={
 "title": "Volumes of revolution around the x-axis",
 "duration": 211.4,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/c21/",
  "clips": {
   "C21-01": "C21-01.mp3",
   "C21-02": "C21-02.mp3",
   "C21-03": "C21-03.mp3",
   "C21-04": "C21-04.mp3",
   "C21-06": "C21-06.mp3",
   "C21-07": "C21-07.mp3",
   "C21-08": "C21-08.mp3"
  }
 },
 "calculator": {
  "kind": "density-integral",
  "expr": "x^4",
  "bounds": [
   0,
   2
  ],
  "replay": [
   [
    5.7,
    "menu"
   ],
   [
    6.6,
    "6"
   ],
   [
    7.5,
    "6"
   ],
   [
    9,
    "0"
   ],
   [
    9.8,
    "enter"
   ],
   [
    10.7,
    "2"
   ],
   [
    12.4,
    "enter"
   ]
  ],
  "steps": [
   [
    "Menu",
    "6",
    "6",
    "With x⁴ plotted, choose Analyze Graph → Integral."
   ],
   [
    "0",
    "Enter",
    "Set the lower bound."
   ],
   [
    "2",
    "Enter",
    "Set the upper bound; multiply the result by π."
   ]
  ],
  "pathByCourse": {
   "aa-hl": "../calculator-skills/volume-revolution/index.html?course=aa-hl&mode=try",
   "ai-hl": "../calculator-skills/volume-revolution/index.html?course=ai-hl&mode=try"
  }
 },
 "beats": [
  {
   "id": "C21-01",
   "at": 0,
   "voiceEnd": 16,
   "name": "Spin a slice into a disk",
   "heading": "What does one slice become?",
   "mark": "HOOK",
   "spoken": "Picture the shaded region turning around the x-axis. A short vertical line goes all the way around and fills a disk. Its radius is the line’s height. Imagine stacking thin versions of those disks along the axis. Their total volume is an integral.",
   "lines": [],
   "write": [],
   "visual": "volume-disk",
   "diagramEnd": 25
  },
  {
   "id": "C21-02",
   "at": 28.5,
   "voiceEnd": 46,
   "name": "Disk and washer areas",
   "heading": "Square the radii, then subtract",
   "mark": "CONCEPT",
   "spoken": "Each disk has area pi times its radius squared, and thickness d x. If the region doesn’t touch the axis, its slice leaves a hole. Subtract the inner disk from the outer one. The order matters: a difference of squares is not the square of the gap.",
   "lines": [
    [
     "m",
     "V=\\pi\\int_a^b[R(x)]^2\\,\\mathrm dx"
    ],
    [
     "m",
     "V=\\pi\\int_a^b\\big([R(x)]^2-[r(x)]^2\\big)\\,\\mathrm dx"
    ]
   ],
   "write": [
    [
     2.5,
     7
    ],
    [
     10.2,
     7
    ]
   ],
   "visual": "volume-washer",
   "diagramEnd": 22
  },
  {
   "id": "C21-03",
   "at": 54,
   "voiceEnd": 73.3,
   "name": "Worked example: a sideways bowl",
   "heading": "The square root disappears",
   "mark": "WORKED EXAMPLE",
   "spoken": "Rotate the region under square root of x, from zero to three, around the x-axis. The radius is square root x, so its square is x. The lower bound gives zero and the upper bound gives nine halves. Multiply by pi to get nine pi over two cubic units.",
   "lines": [
    [
     "m",
     "R(x)=\\sqrt{x},\\qquad 0\\le x\\le3"
    ],
    [
     "m",
     "V=\\pi\\int_0^3x\\,\\mathrm dx=\\pi\\left[\\dfrac{x^2}{2}\\right]_0^3"
    ],
    [
     "m",
     "V=\\dfrac{9\\pi}{2}\\quad\\text{cubic units}"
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
     15.3,
     7
    ]
   ],
   "visual": "volume-disk",
   "diagramEnd": 25
  },
  {
   "id": "C21-04",
   "at": 82.5,
   "voiceEnd": 98.5,
   "name": "Your turn: a different radius",
   "heading": "What gets squared?",
   "mark": "YOUR TURN",
   "spoken": "Now rotate the region under x squared from zero to two about the x-axis. Find its volume. Write the radius, square it to find the cross-sectional area, then integrate. Don’t confuse the volume with the area under the original curve.",
   "lines": [
    [
     "m",
     "y=x^2,\\qquad 0\\le x\\le2"
    ],
    [
     "m",
     "V=\\pi\\int_0^2\\big(\\ \\cdot\\ \\big)\\,\\mathrm dx"
    ]
   ],
   "write": [
    [
     2.5,
     5
    ],
    [
     7.5,
     7
    ]
   ]
  },
  {
   "id": "C21-05",
   "at": 102,
   "voiceEnd": 102,
   "name": "Try it yourself",
   "heading": "Write the cross-sectional area",
   "mark": "PAUSE & SOLVE",
   "spoken": "",
   "lines": [
    [
     "m",
     "y=x^2,\\qquad 0\\le x\\le2"
    ],
    [
     "m",
     "\\text{Rotation about the }x\\text{-axis}"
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
   "hint": "The disk radius is x², so its area is πx⁴."
  },
  {
   "id": "C21-06",
   "at": 147,
   "voiceEnd": 167.3,
   "name": "Reveal the volume",
   "heading": "The integrand is x to the fourth",
   "mark": "SOLUTION",
   "spoken": "The radius is x squared, so its square is x to the fourth. An antiderivative is x to the fifth over five. Substituting two and zero gives thirty-two fifths, and pi makes the volume thirty-two pi over five. The units are cubic because each disk has an area and a thickness.",
   "lines": [
    [
     "m",
     "V=\\pi\\int_0^2x^4\\,\\mathrm dx=\\pi\\left[\\dfrac{x^5}{5}\\right]_0^2"
    ],
    [
     "m",
     "V=\\dfrac{32\\pi}{5}\\quad\\text{cubic units}"
    ]
   ],
   "write": [
    [
     2.5,
     6.5
    ],
    [
     9,
     7
    ]
   ]
  },
  {
   "id": "C21-07",
   "at": 170.8,
   "voiceEnd": 192.1,
   "name": "TI-Nspire: evaluate the integral",
   "heading": "Integrate the squared radius",
   "mark": "TI-NSPIRE CALCULATOR",
   "spoken": "Here’s a Graphs check. Plot x to the fourth, not the original radius. Choose Analyze Graph, then Integral. Set the lower bound zero and upper bound two. The screen gives six point four. Multiply that result by pi on Calculator to get the volume, about twenty point one cubic units.",
   "lines": [
    [
     "m",
     "V=\\pi(6.4)\\approx20.1\\quad\\text{cubic units}"
    ]
   ],
   "write": [
    [
     14.9,
     7
    ]
   ],
   "calculator": true
  },
  {
   "id": "C21-08",
   "at": 196.2,
   "voiceEnd": 207.9,
   "name": "Recap",
   "heading": "Draw the slice. Square the radius.",
   "mark": "KEEP THIS",
   "spoken": "Sketch a cross-section perpendicular to the rotation axis. Use its disk area, or subtract the hole if it’s a washer. Then integrate along the axis and report cubic units.",
   "lines": [],
   "write": []
  }
 ]
};
