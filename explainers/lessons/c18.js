window.QB_EXPLAINERS.lessons.C18={
 "title": "Related rates in applied models",
 "duration": 208.5,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/c18/",
  "clips": {
   "C18-01": "C18-01.mp3",
   "C18-02": "C18-02.mp3",
   "C18-03": "C18-03.mp3",
   "C18-04": "C18-04.mp3",
   "C18-06": "C18-06.mp3",
   "C18-07": "C18-07.mp3",
   "C18-08": "C18-08.mp3"
  }
 },
 "calculator": {
  "kind": "number",
  "initialEntry": "18/(4*pi*3^2)",
  "replay": [
   [
    11.7,
    "enter"
   ]
  ],
  "steps": [
   [
    "Enter",
    "Evaluate the prepared fraction with the full denominator in brackets."
   ]
  ],
  "path": "../calculator-skills/scratchpad/index.html?course=ai-hl"
 },
 "beats": [
  {
   "id": "C18-01",
   "at": 0,
   "voiceEnd": 17.3,
   "name": "Same width, different gain",
   "heading": "Which ring adds more area?",
   "mark": "HOOK",
   "spoken": "Imagine a ripple spreading across a pond. In the same amount of time, its edge can move the same distance at both of these sizes. But the new strip wraps around a longer edge when the ripple is bigger. So a constant radius rate does not mean a constant area rate.",
   "lines": [],
   "write": [],
   "visual": "related-ripples",
   "diagramEnd": 23
  },
  {
   "id": "C18-02",
   "at": 26.5,
   "voiceEnd": 46.5,
   "name": "Link the rates",
   "heading": "Differentiate with respect to time",
   "mark": "CONCEPT",
   "spoken": "The area is pi times radius squared. Both area and radius change with time. When you differentiate the squared radius, the chain rule gives two pi r times the radius rate. Area is measured in square metres; an area rate is measured in square metres per second. Those are different quantities.",
   "lines": [
    [
     "m",
     "\\!A=\\pi r^2"
    ],
    [
     "m",
     "\\dfrac{\\mathrm dA}{\\mathrm dt}=2\\pi r\\dfrac{\\mathrm dr}{\\mathrm dt}"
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
    ]
   ]
  },
  {
   "id": "C18-03",
   "at": 50,
   "voiceEnd": 73,
   "name": "Worked example: the growing ripple",
   "heading": "Use the radius at that instant",
   "mark": "WORKED EXAMPLE",
   "spoken": "The radius grows at point three metres per second. What is the area rate when the radius is two metres? Multiply two pi by the current radius and the radius rate. That is one point two pi, or about three point seven seven square metres per second. At one metre, the same radius rate would add area only half as fast.",
   "lines": [
    [
     "m",
     "r=2\\,\\mathrm m,\\qquad \\dfrac{\\mathrm dr}{\\mathrm dt}=0.3\\,\\mathrm{m/s}"
    ],
    [
     "m",
     "\\dfrac{\\mathrm dA}{\\mathrm dt}=2\\pi(2)(0.3)=1.2\\pi\\,\\mathrm{m^2/s}"
    ]
   ],
   "write": [
    [
     2.5,
     5.3
    ],
    [
     7.8,
     7
    ]
   ],
   "visual": "related-ripples",
   "diagramEnd": 23
  },
  {
   "id": "C18-04",
   "at": 76.5,
   "voiceEnd": 93.7,
   "name": "Your turn: a balloon fills",
   "heading": "Find the radius rate",
   "mark": "YOUR TURN",
   "spoken": "A pump adds eighteen cubic centimetres of air to a spherical balloon every second. Find the rate at which the radius is growing when it is three centimetres. Now the known rate belongs to volume. Differentiate the volume formula, then rearrange for the radius rate.",
   "lines": [
    [
     "m",
     "V=\\dfrac43\\pi r^3"
    ],
    [
     "m",
     "r=3\\,\\mathrm{cm},\\qquad \\dfrac{\\mathrm dV}{\\mathrm dt}=18\\,\\mathrm{cm^3/s}"
    ]
   ],
   "write": [
    [
     2.5,
     7
    ],
    [
     10,
     7
    ]
   ],
   "visual": "implicit-sphere",
   "diagramEnd": 20
  },
  {
   "id": "C18-05",
   "at": 100,
   "voiceEnd": 100,
   "name": "Try it yourself",
   "heading": "Differentiate before substituting",
   "mark": "PAUSE & SOLVE",
   "spoken": "",
   "lines": [
    [
     "m",
     "V=\\dfrac43\\pi r^3"
    ],
    [
     "m",
     "r=3\\,\\mathrm{cm},\\qquad \\dfrac{\\mathrm dV}{\\mathrm dt}=18\\,\\mathrm{cm^3/s}"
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
   "hint": "The derivative of the volume with respect to the radius is 4πr². Multiply that by the radius rate to get the volume rate."
  },
  {
   "id": "C18-06",
   "at": 140,
   "voiceEnd": 164.1,
   "name": "Reveal: from volume to radius",
   "heading": "Same inflow, slower radius growth",
   "mark": "SOLUTION",
   "spoken": "Eighteen equals four pi times three squared times the radius rate. Divide by thirty-six pi. The answer is one over two pi centimetres per second. At six centimetres the radius would grow one quarter as fast. Doubling a radius multiplies the r squared factor by four, and the same inflow is spread over a larger surface.",
   "lines": [
    [
     "m",
     "\\dfrac{\\mathrm dV}{\\mathrm dt}=4\\pi r^2\\dfrac{\\mathrm dr}{\\mathrm dt}"
    ],
    [
     "m",
     "\\dfrac{\\mathrm dr}{\\mathrm dt}=\\dfrac{18}{4\\pi(3)^2}=\\dfrac{1}{2\\pi}\\,\\mathrm{cm/s}"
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
    ]
   ],
   "visual": "related-rate-curve",
   "diagramEnd": 25
  },
  {
   "id": "C18-07",
   "at": 168.5,
   "voiceEnd": 190.3,
   "name": "TI-Nspire: calculate the rate",
   "heading": "Put the whole denominator in brackets",
   "mark": "TI-NSPIRE CALCULATOR",
   "spoken": "Use the calculator for the final arithmetic. Enter eighteen divided by the product of four, pi and three squared. Keep everything after the division in brackets. You should get about point one five nine centimetres per second. Notice that the input, eighteen, had cubic centimetres per second, but the result does not.",
   "lines": [
    [
     "m",
     "\\dfrac{18}{4\\pi(3)^2}\\approx0.159\\,\\mathrm{cm/s}"
    ]
   ],
   "write": [
    [
     3.6,
     7
    ]
   ],
   "calculator": true
  },
  {
   "id": "C18-08",
   "at": 193.8,
   "voiceEnd": 205,
   "name": "Recap",
   "heading": "Model. Differentiate. Substitute.",
   "mark": "KEEP THIS",
   "spoken": "Write an equation for the quantities. Differentiate with respect to time. Substitute the values for that instant, solve for the rate you need, and check its units.",
   "lines": [],
   "write": []
  }
 ]
};
