window.QB_EXPLAINERS.lessons.C26={
 "title": "Two-dimensional kinematics and vector calculus",
 "duration": 243.4,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/c26/",
  "clips": {
   "C26-01": "C26-01.mp3",
   "C26-02": "C26-02.mp3",
   "C26-03": "C26-03.mp3",
   "C26-04": "C26-04.mp3",
   "C26-05": "C26-05.mp3",
   "C26-07": "C26-07.mp3",
   "C26-08": "C26-08.mp3",
   "C26-09": "C26-09.mp3"
  }
 },
 "calculator": {
  "kind": "number",
  "initialEntry": "sqrt(6^2+(-4)^2)",
  "replay": [
   [
    9.1,
    "enter"
   ]
  ],
  "steps": [
   [
    "Enter",
    "Evaluate the square root of the squared components."
   ]
  ],
  "path": "../calculator-skills/scratchpad/index.html?course=ai-hl"
 },
 "beats": [
  {
   "id": "C26-01",
   "at": 0,
   "voiceEnd": 14.4,
   "name": "Speed and direction",
   "heading": "Follow the tangent arrow",
   "mark": "HOOK",
   "spoken": "Imagine a small robot circling an oval. Its position points from the origin to the robot. Its velocity points along the path, not from the origin. Watch its direction turn. The speed is the length of that second arrow.",
   "lines": [],
   "write": [],
   "visual": "kinematics-ellipse-c26",
   "diagramEnd": 26
  },
  {
   "id": "C26-02",
   "at": 29.5,
   "voiceEnd": 43,
   "name": "Differentiate the components",
   "heading": "Position, velocity, acceleration",
   "mark": "METHOD",
   "spoken": "Differentiate each position coordinate to get velocity. Differentiate again to get acceleration. You can have a negative velocity component, but speed is a length, so it cannot be negative.",
   "lines": [
    [
     "m",
     "\\mathbf r(t)=\\begin{pmatrix}x(t)\\\\y(t)\\end{pmatrix}"
    ],
    [
     "m",
     "\\mathbf v=\\mathbf r',\\qquad \\mathbf a=\\mathbf v'"
    ],
    [
     "m",
     "\\|\\mathbf v\\|=\\sqrt{(x')^2+(y')^2}"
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
     8
    ]
   ]
  },
  {
   "id": "C26-03",
   "at": 53.1,
   "voiceEnd": 78.2,
   "name": "Travelled distance and displacement",
   "heading": "Direction matters for displacement",
   "mark": "METHOD",
   "spoken": "Displacement is where you finish minus where you start. Integrating velocity gives the same displacement, component by component. To find the distance actually travelled instead, integrate the speed. In one dimension, where signed displacement s can be used as the variable, the chain rule also gives acceleration as v times d v by d s.",
   "lines": [
    [
     "m",
     "\\Delta\\mathbf r=\\mathbf r(t_2)-\\mathbf r(t_1)"
    ],
    [
     "m",
     "\\Delta\\mathbf r=\\int_{t_1}^{t_2}\\mathbf v(t)\\,\\mathrm{d}t"
    ],
    [
     "m",
     "\\text{Distance}=\\int_{t_1}^{t_2}\\|\\mathbf v(t)\\|\\,\\mathrm{d}t"
    ],
    [
     "m",
     "a=v\\dfrac{\\mathrm{d}v}{\\mathrm{d}s}\\quad\\text{(one dimension)}"
    ]
   ],
   "write": [
    [
     2.5,
     3.6
    ],
    [
     6.1,
     4.8
    ],
    [
     10.9,
     4.8
    ],
    [
     15.7,
     7
    ]
   ]
  },
  {
   "id": "C26-04",
   "at": 81.7,
   "voiceEnd": 103.2,
   "name": "Worked example: elliptical motion",
   "heading": "The tangent points up and left",
   "mark": "WORKED EXAMPLE",
   "spoken": "On our ellipse, the position is four cos t and two sin t. With t in radians, the velocity is negative four sin t and two cos t. At pi over four, the two components are negative two root two and positive root two. Their squared lengths add to ten. So the speed here is root ten.",
   "lines": [
    [
     "m",
     "\\mathbf r(t)=\\begin{pmatrix}4\\cos t\\\\2\\sin t\\end{pmatrix},\\quad \\mathbf v(t)=\\begin{pmatrix}-4\\sin t\\\\2\\cos t\\end{pmatrix}"
    ],
    [
     "m",
     "\\mathbf v\\!\\left(\\dfrac{\\pi}{4}\\right)=\\begin{pmatrix}-2\\sqrt2\\\\\\sqrt2\\end{pmatrix},\\quad \\|\\mathbf v\\|=\\sqrt{8+2}"
    ]
   ],
   "write": [
    [
     2.5,
     8
    ],
    [
     10.5,
     13
    ]
   ],
   "visual": "kinematics-tangent-c26",
   "diagramEnd": 31
  },
  {
   "id": "C26-05",
   "at": 116.2,
   "voiceEnd": 129.6,
   "name": "Your turn: a different path",
   "heading": "Find velocity, acceleration and speed",
   "mark": "YOUR TURN",
   "spoken": "At time three, find the velocity, acceleration and speed for this position vector. Differentiate before putting in three. Before you calculate speed, predict which way the particle is moving.",
   "lines": [
    [
     "m",
     "\\mathbf r(t)=\\begin{pmatrix}t^2\\\\2t-t^2\\end{pmatrix},\\qquad t=3"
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
   "id": "C26-06",
   "at": 133.1,
   "voiceEnd": 133.1,
   "name": "Think",
   "heading": "Differentiate before substituting",
   "mark": "PAUSE & SOLVE",
   "spoken": "",
   "lines": [
    [
     "m",
     "\\mathbf r(t)=\\begin{pmatrix}t^2\\\\2t-t^2\\end{pmatrix},\\qquad t=3"
    ]
   ],
   "write": [
    [
     0,
     1
    ]
   ],
   "challenge": true,
   "hint": "The velocity components are 2t and 2 − 2t. Insert t = 3 only after differentiating."
  },
  {
   "id": "C26-07",
   "at": 173.1,
   "voiceEnd": 193.3,
   "name": "Reveal: right and down",
   "heading": "A negative component is not a negative speed",
   "mark": "SOLUTION",
   "spoken": "At time three the velocity is six, negative four: right and down. The acceleration is two, negative two. For speed, square both components and add. The result is the square root of fifty-two, or two root thirteen. The downward component does not make the speed negative.",
   "lines": [
    [
     "m",
     "\\mathbf v(3)=\\begin{pmatrix}6\\\\-4\\end{pmatrix},\\quad \\mathbf a(3)=\\begin{pmatrix}2\\\\-2\\end{pmatrix}"
    ],
    [
     "m",
     "\\|\\mathbf v(3)\\|=\\sqrt{6^2+(-4)^2}=2\\sqrt{13}"
    ]
   ],
   "write": [
    [
     2.5,
     6.6
    ],
    [
     9.1,
     12
    ]
   ],
   "visual": "kinematics-down-c26",
   "diagramEnd": 28
  },
  {
   "id": "C26-08",
   "at": 204.6,
   "voiceEnd": 219.1,
   "name": "TI-Nspire: evaluate speed",
   "heading": "Keep the negative term in brackets",
   "mark": "TI-NSPIRE CALCULATOR",
   "spoken": "For a decimal check, type the square root of six squared plus negative four in brackets squared. Keep the whole sum inside the square root. Press Enter. To three significant figures the speed is seven point two one.",
   "lines": [],
   "write": [],
   "calculator": true
  },
  {
   "id": "C26-09",
   "at": 222.6,
   "voiceEnd": 239.2,
   "name": "Recap: keep direction and units",
   "heading": "Velocity is a vector. Speed is a length.",
   "mark": "RECAP",
   "spoken": "Position tells you where you are. Velocity tells you how you are moving. Acceleration describes how velocity changes. Keep the units and your time domain. To find the distance travelled along the path, use speed, not the magnitude of the final displacement.",
   "lines": [
    [
     "m",
     "\\mathbf r\\ \\longrightarrow\\ \\mathbf v\\ \\longrightarrow\\ \\mathbf a"
    ],
    [
     "m",
     "\\text{Speed}=\\|\\mathbf v\\|"
    ]
   ],
   "write": [
    [
     2.5,
     7.8
    ],
    [
     10.3,
     7
    ]
   ]
  }
 ]
};
