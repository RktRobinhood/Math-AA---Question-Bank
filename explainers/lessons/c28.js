window.QB_EXPLAINERS.lessons.C28={
 "title": "Second-order differential equations as coupled systems",
 "duration": 263.9,
 "board": "pen",
 "calculatorTry": { "label": "Try Euler on the TI-Nspire", "path": "../calculator-skills/coupled-euler/index.html?mode=try&course=ai-hl&a=0&b=1&c=-4&d=0&x0=1&y0=0&h=0.1" },
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/c28/",
  "clips": {
   "C28-01": "C28-01.mp3",
   "C28-02": "C28-02.mp3",
   "C28-03": "C28-03.mp3",
   "C28-04": "C28-04.mp3",
   "C28-05": "C28-05.mp3",
   "C28-07": "C28-07.mp3",
   "C28-08": "C28-08.mp3",
   "C28-09": "C28-09.mp3"
  }
 },
 "beats": [
  {
   "id": "C28-01",
   "at": 0,
   "voiceEnd": 16.5,
   "name": "A spring needs two measurements",
   "heading": "Same position, different future",
   "mark": "HOOK",
   "spoken": "A spring can pass the same point going left or going right. Knowing the position alone will not tell us what happens next. We need position and velocity. That is why a second-order equation needs two initial values.",
   "lines": [],
   "write": [],
   "visual": "osc-c28-spring",
   "diagramEnd": 26
  },
  {
   "id": "C28-02",
   "at": 29.5,
   "voiceEnd": 50.1,
   "name": "Turn one equation into two",
   "heading": "Introduce velocity as a new variable",
   "mark": "METHOD",
   "spoken": "Call the velocity v. The first equation says position changes at rate v. The second says velocity changes at the given acceleration. For a linear equation, read the coefficients into the matrix: no x term in the first equation, and negative b and negative a in the second.",
   "lines": [
    [
     "m",
     "v=x',\\quad x''=f(x,x',t)"
    ],
    [
     "m",
     "x'=v,\\qquad v'=f(x,v,t)"
    ],
    [
     "m",
     "x''+ax'+bx=0:\\quad A=\\begin{pmatrix}0&1\\\\-b&-a\\end{pmatrix}"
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
   "id": "C28-03",
   "at": 56.1,
   "voiceEnd": 80.4,
   "name": "Worked example: classify the origin",
   "heading": "Both exponential terms decay",
   "mark": "WORKED EXAMPLE",
   "spoken": "Consider x double prime plus four x prime plus three x equals zero. The first equation is x prime equals v, and the second is v prime equals negative three x minus four v. The characteristic polynomial factors into lambda plus one and lambda plus three. Both eigenvalues are negative, so the origin is a sink.",
   "lines": [
    [
     "m",
     "x'=v,\\qquad v'=-3x-4v"
    ],
    [
     "m",
     "\\lambda^2+4\\lambda+3=(\\lambda+1)(\\lambda+3)"
    ],
    [
     "m",
     "\\lambda=-1,-3\\quad\\Longrightarrow\\quad\\text{sink}"
    ]
   ],
   "write": [
    [
     6.6,
     8.3
    ],
    [
     14.9,
     6.6
    ],
    [
     21.5,
     11
    ]
   ]
  },
  {
   "id": "C28-04",
   "at": 92.1,
   "voiceEnd": 112.9,
   "name": "Worked example: fit both initial values",
   "heading": "Use position and velocity at zero",
   "mark": "WORKED EXAMPLE",
   "spoken": "Start two units from equilibrium with zero velocity. Position is a sum of the two decaying exponentials. Differentiate it to find v. At zero the coefficients add to two, and negative the first minus three times the second equals zero. Solving gives three and negative one.",
   "lines": [
    [
     "m",
     "x(t)=C_1e^{-t}+C_2e^{-3t}"
    ],
    [
     "m",
     "C_1+C_2=2,\\quad -C_1-3C_2=0"
    ],
    [
     "m",
     "x(t)=3e^{-t}-e^{-3t}"
    ]
   ],
   "write": [
    [
     4.4,
     6.2
    ],
    [
     10.6,
     7.2
    ],
    [
     17.8,
     10
    ]
   ],
   "visual": "osc-c28-sink",
   "diagramEnd": 31
  },
  {
   "id": "C28-05",
   "at": 126.6,
   "voiceEnd": 140.6,
   "name": "Your turn: an undamped spring",
   "heading": "Make one Euler step",
   "mark": "YOUR TURN",
   "spoken": "Now there is no damping. Acceleration is negative four times position. Start from rest at position one. Write the two first-order equations and use an Euler step of point one to find the next pair.",
   "lines": [
    [
     "m",
     "x''=-4x,\\quad(x_0,v_0)=(1,0),\\quad h=0.1"
    ]
   ],
   "write": [
    [
     2.5,
     10
    ]
   ]
  },
  {
   "id": "C28-06",
   "at": 144.1,
   "voiceEnd": 144.1,
   "name": "Think",
   "heading": "Read both rates from the old pair",
   "mark": "PAUSE & SOLVE",
   "spoken": "",
   "lines": [
    [
     "m",
     "x''=-4x,\\quad(x_0,v_0)=(1,0),\\quad h=0.1"
    ]
   ],
   "write": [
    [
     0,
     1
    ]
   ],
   "challenge": true,
   "hint": "The slopes at (1, 0) are x′ = 0 and v′ = −4. Use both slopes before changing either coordinate."
  },
  {
   "id": "C28-07",
   "at": 184.1,
   "voiceEnd": 202.1,
   "name": "Reveal: the first new state",
   "heading": "Position stays; velocity changes",
   "mark": "SOLUTION",
   "spoken": "At the old pair, position changes at rate zero and velocity changes at rate negative four. Therefore the next position is still one, and the next velocity is negative point four. Only after finding both can we use the new pair for the next step.",
   "lines": [
    [
     "m",
     "x'=v,\\qquad v'=-4x"
    ],
    [
     "m",
     "x_1=1+0.1(0)=1"
    ],
    [
     "m",
     "v_1=0+0.1(-4)=-0.4"
    ]
   ],
   "write": [
    [
     2.5,
     4.6
    ],
    [
     7.1,
     4.8
    ],
    [
     11.9,
     9
    ]
   ]
  },
  {
   "id": "C28-08",
   "at": 208.5,
   "voiceEnd": 231.8,
   "name": "Check the numerical trajectory",
   "heading": "Outward drift is not the spring gaining energy",
   "mark": "NUMERICAL CHECK",
   "spoken": "In a spreadsheet, the next position is old x plus point one times old v. The next velocity is old v minus point four times old x. In the exact model the path closes. But the Euler points slowly spiral out. Try reducing the step size over the same time interval: the numerical drift shrinks.",
   "lines": [
    [
     "m",
     "x_{n+1}=x_n+0.1v_n"
    ],
    [
     "m",
     "v_{n+1}=v_n-0.4x_n"
    ]
   ],
   "write": [
    [
     2.5,
     4.8
    ],
    [
     7.3,
     9
    ]
   ],
   "visual": "osc-c28-drift",
   "diagramEnd": 31
  },
  {
   "id": "C28-09",
   "at": 243,
   "voiceEnd": 260.4,
   "name": "Recap: keep both parts of the state",
   "heading": "Check the two initial values",
   "mark": "RECAP",
   "spoken": "Introduce velocity to turn a second-order equation into a first-order pair. Check both initial values. For exact behaviour, use the system itself. If a numerical trajectory shows a surprise, compare steps of different size before interpreting it.",
   "lines": [
    [
     "m",
     "\\text{State}=(x,v)"
    ],
    [
     "m",
     "\\text{Find both new coordinates from the old pair.}"
    ]
   ],
   "write": [
    [
     2.5,
     3.6
    ],
    [
     6.1,
     10
    ]
   ]
  }
 ]
};
