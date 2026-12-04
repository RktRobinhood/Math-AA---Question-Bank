window.QB_EXPLAINERS.lessons.C17={
 "title": "Implicit differentiation and related rates",
 "duration": 222.5,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/c17/",
  "clips": {
   "C17-01": "C17-01.mp3",
   "C17-02": "C17-02.mp3",
   "C17-03": "C17-03.mp3",
   "C17-04": "C17-04.mp3",
   "C17-06": "C17-06.mp3",
   "C17-07": "C17-07.mp3",
   "C17-08": "C17-08.mp3"
  }
 },
 "calculator": {
  "kind": "number",
  "initialEntry": "3/(25*pi)",
  "replay": [
   [
    10.1,
    "enter"
   ]
  ],
  "steps": [
   [
    "Enter",
    "Evaluate the prepared fraction with the full denominator in brackets."
   ]
  ],
  "path": "../calculator-skills/scratchpad/index.html?course=aa-hl"
 },
 "beats": [
  {
   "id": "C17-01",
   "at": 0,
   "voiceEnd": 16.2,
   "name": "A circle has two branches",
   "heading": "One circle, two branches",
   "mark": "HOOK",
   "spoken": "For the same x on this circle, you can have one point above the axis and another below. Those points can have different slopes. Instead of rearranging the whole circle into separate functions, we can differentiate the equation that connects x and y.",
   "lines": [],
   "write": [],
   "visual": "implicit-circle",
   "diagramEnd": 25
  },
  {
   "id": "C17-02",
   "at": 28.5,
   "voiceEnd": 49.9,
   "name": "The chain rule stays with y",
   "heading": "Carry the derivative along",
   "mark": "CONCEPT",
   "spoken": "Think of y as changing with x. The derivative of y squared is two y times the derivative of y with respect to x. That last factor is the chain rule. If two quantities change in time, keep their time rates in the same way. Differentiate first and plug in the values for that instant second.",
   "lines": [
    [
     "m",
     "\\dfrac{\\mathrm d}{\\mathrm dx}(y^2)=2y\\dfrac{\\mathrm dy}{\\mathrm dx}"
    ],
    [
     "m",
     "\\dfrac{\\mathrm dV}{\\mathrm dt}=\\dfrac{\\mathrm dV}{\\mathrm dr}\\dfrac{\\mathrm dr}{\\mathrm dt}"
    ]
   ],
   "write": [
    [
     3.2,
     7
    ],
    [
     12,
     7
    ]
   ]
  },
  {
   "id": "C17-03",
   "at": 53.4,
   "voiceEnd": 77.1,
   "name": "Tangent slope on a circle",
   "heading": "Use the equation, not a branch",
   "mark": "WORKED EXAMPLE",
   "spoken": "The circle has radius five. Differentiate x squared plus y squared equals twenty-five. The two y term must carry y prime. Isolate that derivative and then substitute the point three, four. The tangent slope is negative three quarters. The radius slope is four thirds, so the two slopes are negative reciprocals.",
   "lines": [
    [
     "m",
     "x^2+y^2=25"
    ],
    [
     "m",
     "2x+2y\\dfrac{\\mathrm dy}{\\mathrm dx}=0"
    ],
    [
     "m",
     "\\left.\\dfrac{\\mathrm dy}{\\mathrm dx}\\right|_{(3,4)}=-\\dfrac{x}{y}\\bigg|_{(3,4)}=-\\dfrac34"
    ]
   ],
   "write": [
    [
     2.5,
     4.2
    ],
    [
     6.7,
     5.9
    ],
    [
     12.6,
     7
    ]
   ],
   "visual": "implicit-tangent",
   "diagramEnd": 29
  },
  {
   "id": "C17-04",
   "at": 85.9,
   "voiceEnd": 101.7,
   "name": "Your turn: an expanding sphere",
   "heading": "How fast is the radius growing?",
   "mark": "YOUR TURN",
   "spoken": "A sphere gains twelve cubic centimetres of volume each second. At the instant its radius is five centimetres, how fast is that radius increasing? Differentiate the volume formula with respect to time before substituting the five.",
   "lines": [
    [
     "m",
     "V=\\dfrac43\\pi r^3"
    ],
    [
     "m",
     "r=5\\,\\mathrm{cm},\\quad\\dfrac{\\mathrm dV}{\\mathrm dt}=12\\,\\mathrm{cm^3/s}"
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
   "visual": "implicit-sphere",
   "diagramEnd": 20
  },
  {
   "id": "C17-05",
   "at": 109.4,
   "voiceEnd": 109.4,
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
     "r=5\\,\\mathrm{cm},\\quad\\dfrac{\\mathrm dV}{\\mathrm dt}=12\\,\\mathrm{cm^3/s}"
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
   "hint": "Differentiate r³ with respect to time: it gives 3r² times the radius rate."
  },
  {
   "id": "C17-06",
   "at": 154.4,
   "voiceEnd": 175.2,
   "name": "Reveal the radius rate",
   "heading": "Volume rate is not radius rate",
   "mark": "SOLUTION",
   "spoken": "After differentiating, the volume rate is four pi r squared times the radius rate. At radius five, divide twelve by a hundred pi. That is three over twenty-five pi centimetres per second. The radius barely moves: at this size, a thin new layer already adds quite a bit of volume.",
   "lines": [
    [
     "m",
     "\\dfrac{\\mathrm dV}{\\mathrm dt}=4\\pi r^2\\dfrac{\\mathrm dr}{\\mathrm dt}"
    ],
    [
     "m",
     "12=100\\pi\\dfrac{\\mathrm dr}{\\mathrm dt}"
    ],
    [
     "m",
     "\\dfrac{\\mathrm dr}{\\mathrm dt}=\\dfrac{3}{25\\pi}\\,\\mathrm{cm/s}"
    ]
   ],
   "write": [
    [
     2.5,
     4.8
    ],
    [
     7.3,
     4.2
    ],
    [
     11.5,
     7
    ]
   ]
  },
  {
   "id": "C17-07",
   "at": 178.7,
   "voiceEnd": 197.2,
   "name": "TI-Nspire: check the magnitude",
   "heading": "Keep the brackets",
   "mark": "TI-NSPIRE CALCULATOR",
   "spoken": "Use the calculator for the decimal check. Enter three divided by the product of twenty-five and pi, with the whole denominator in brackets. You should get about zero point zero three eight two centimetres per second. Keep the exact answer if the question asks for it.",
   "lines": [
    [
     "m",
     "\\dfrac{3}{25\\pi}\\approx0.0382\\,\\mathrm{cm/s}"
    ]
   ],
   "write": [
    [
     10.1,
     7
    ]
   ],
   "calculator": true
  },
  {
   "id": "C17-08",
   "at": 200.7,
   "voiceEnd": 219,
   "name": "Recap",
   "heading": "Differentiate first. Substitute second.",
   "mark": "KEEP THIS",
   "spoken": "When a variable depends on something else, its derivative needs the chain rule. For circle slopes, differentiate with respect to x. For changing volumes or distances, differentiate with respect to time. Substitute last, then check whether the sign and units make sense.",
   "lines": [],
   "write": []
  }
 ]
};
