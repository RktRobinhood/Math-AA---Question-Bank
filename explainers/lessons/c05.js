window.QB_EXPLAINERS.lessons.C05={
 "title": "Antidifferentiation and definite integrals",
 "duration": 252,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/c05/",
  "clips": {
   "C05-09": "C05-09.mp3",
   "C05-02": "C05-02.mp3",
   "C05-10": "C05-10.mp3",
   "C05-11": "C05-11.mp3",
   "C05-12": "C05-12.mp3",
   "C05-07": "C05-07.mp3",
   "C05-08": "C05-08.mp3"
  }
 },
 "calculator": {
  "kind": "density-integral",
  "expr": "4x-x^2",
  "bounds": [
   0,
   4
  ],
  "replay": [
   [
    5.2,
    "menu"
   ],
   [
    6.3,
    "6"
   ],
   [
    7.4,
    "6"
   ],
   [
    8.9,
    "0"
   ],
   [
    9.8,
    "enter"
   ],
   [
    10.7,
    "4"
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
    "With the function plotted, open Analyze Graph → Integral."
   ],
   [
    "0",
    "Enter",
    "Set and confirm the lower bound x = 0."
   ],
   [
    "4",
    "Enter",
    "Set the upper bound x = 4 and read the shaded result."
   ]
  ],
  "path": "../calculator-skills/integral/index.html?mode=try&expr=4x-x%5E2&lower=0&upper=4",
  "pathByCourse": {
   "aa-sl": "../calculator-skills/integral/index.html?mode=try&course=aa-sl&expr=4x-x%5E2&lower=0&upper=4",
   "aa-hl": "../calculator-skills/integral/index.html?mode=try&course=aa-hl&expr=4x-x%5E2&lower=0&upper=4",
   "ai-sl": "../calculator-skills/integral/index.html?mode=try&course=ai-sl&expr=4x-x%5E2&lower=0&upper=4",
   "ai-hl": "../calculator-skills/integral/index.html?mode=try&course=ai-hl&expr=4x-x%5E2&lower=0&upper=4"
  }
 },
 "beats": [
  {
   "id": "C05-09",
   "at": 0,
   "voiceEnd": 14.4,
   "name": "One pump, one tank",
   "heading": "How much water was already there?",
   "mark": "HOOK",
   "visual": "calc-integral-tank",
   "diagramEnd": 24,
   "lines": [
    [
     "m",
     "r(t)=4t-t^2,\\quad 0\\le t\\le4"
    ],
    [
     "m",
     "V(3)=17\\text{ L}"
    ]
   ],
   "write": [
    [
     3.5,
     4.8
    ],
    [
     8.3,
     7
    ]
   ],
   "spoken": "A pump fills a tank for four minutes. The flow starts slowly, speeds up and slows down again. After three minutes the tank contains seventeen litres. How much water was already there when the pump started?"
  },
  {
   "id": "C05-02",
   "at": 27.5,
   "voiceEnd": 55,
   "name": "Reverse the power rule and distinguish the two integrals",
   "heading": "An unknown start is a constant.",
   "mark": "METHOD",
   "lines": [
    [
     "m",
     "\\int x^n\\,\\mathrm dx=\\dfrac{x^{n+1}}{n+1}+C\\quad(n\\ne-1)"
    ],
    [
     "m",
     "\\int_a^b f(x)\\,\\mathrm dx=F(b)-F(a)"
    ],
    [
     "t",
     "Use an antiderivative F of f on the interval."
    ]
   ],
   "write": [
    [
     4.7,
     13
    ],
    [
     20.2,
     7.8
    ],
    [
     28,
     12
    ]
   ],
   "spoken": "Antidifferentiation reverses differentiation. For the power rule, add one to the exponent and divide by the new power. This rule cannot be used when the new power would be zero. Add a constant, because differentiating would erase it. A known point can tell you the constant. A definite integral gives signed change: subtract the antiderivative at the lower limit from its value at the upper limit."
  },
  {
   "id": "C05-10",
   "at": 71,
   "voiceEnd": 85.9,
   "name": "Use the reading to find the start",
   "heading": "One reading picks the volume curve.",
   "mark": "WORKED EXAMPLE",
   "visual": "calc-integral-family",
   "diagramEnd": 34,
   "lines": [
    [
     "m",
     "V'(t)=4t-t^2"
    ],
    [
     "m",
     "V(t)=2t^2-\\dfrac{t^3}{3}+C"
    ],
    [
     "m",
     "17=2(3)^2-\\dfrac{3^3}{3}+C=9+C"
    ],
    [
     "m",
     "V(0)=C=8\\text{ L}"
    ]
   ],
   "write": [
    [
     2.5,
     3
    ],
    [
     5.5,
     4.2
    ],
    [
     9.7,
     5.4
    ],
    [
     15.1,
     7
    ]
   ],
   "spoken": "Integrate the flow rate to find the volume. At three minutes the part without the constant is nine litres. The actual reading is seventeen, so the tank started with eight. That is the vertical shift we needed."
  },
  {
   "id": "C05-11",
   "at": 108.5,
   "voiceEnd": 118.5,
   "name": "Your turn: find the final volume",
   "heading": "Water added is not water in the tank.",
   "mark": "YOUR TURN",
   "visual": "calc-integral-question",
   "diagramEnd": 13,
   "lines": [
    [
     "m",
     "r(t)=4t-t^2,\\quad V(0)=8\\text{ L}"
    ],
    [
     "t",
     "How much is added? How much does the tank hold at t = 4?"
    ]
   ],
   "write": [
    [
     2.5,
     3.6
    ],
    [
     6.1,
     9
    ]
   ],
   "spoken": "Find how many litres the pump adds from start to finish, then find how much water is in the tank when the pump stops. Those are two different answers."
  },
  {
   "id": "C05-05",
   "at": 127.1,
   "voiceEnd": 127.1,
   "name": "Think",
   "heading": "Find the change and the total.",
   "mark": "PAUSE & SOLVE",
   "visual": "calc-integral-question",
   "lines": [
    [
     "m",
     "r(t)=4t-t^2,\\quad V(0)=8\\text{ L}"
    ],
    [
     "t",
     "How much is added? How much does the tank hold at t = 4?"
    ]
   ],
   "write": [
    [
     0,
     1
    ],
    [
     0,
     1
    ]
   ],
   "hint": "Evaluate the integral from 0 to 4 for the change. Then use the starting eight litres.",
   "challenge": true,
   "spoken": "",
   "check": {
    "choices": [
     "Added 32/3 L; tank 56/3 L",
     "Added 32/3 L; tank 32/3 L",
     "Added 32/3 L; tank 83/3 L"
    ],
    "correct": "Added 32/3 L; tank 56/3 L",
    "pass": "The change is 32/3 L. The tank already held 8 L before that change.",
    "retry": "Add the full-run integral to the starting 8 L, not to the amount at three minutes."
   }
  },
  {
   "id": "C05-12",
   "at": 172.1,
   "voiceEnd": 190,
   "name": "Find the change, then add the start",
   "heading": "Find the added litres before the total.",
   "mark": "SOLUTION",
   "visual": "calc-integral-area",
   "diagramEnd": 29,
   "lines": [
    [
     "m",
     "\\int_0^4 r(t)\\,\\mathrm dt=\\left[2t^2-\\dfrac{t^3}{3}\\right]_0^4"
    ],
    [
     "m",
     "32-\\dfrac{64}{3}=\\dfrac{32}{3}\\text{ L added}"
    ],
    [
     "m",
     "V(4)=8+\\dfrac{32}{3}=\\dfrac{56}{3}\\text{ L}"
    ]
   ],
   "write": [
    [
     2.5,
     6
    ],
    [
     8.5,
     4.8
    ],
    [
     13.3,
     9
    ]
   ],
   "spoken": "Subtract the antiderivative at zero from its value at four. That gives thirty-two thirds of a litre added. The tank already held eight litres, so it ends with fifty-six thirds of a litre. The constant cancels when we calculate the change, not when we report the total."
  },
  {
   "id": "C05-07",
   "at": 204.6,
   "voiceEnd": 229.7,
   "name": "TI-Nspire: shade and evaluate the integral",
   "heading": "Show the bounds, not only the decimal.",
   "mark": "TI-NSPIRE CALCULATOR",
   "calculator": true,
   "lines": [
    [
     "m",
     "\\int_0^4 r(t)\\,\\mathrm dt\\approx10.667\\text{ L added}"
    ]
   ],
   "write": [
    [
     14.5,
     10
    ]
   ],
   "spoken": "The Graphs page already shows four x minus x squared. Select Analyze Graph, then Integral. Enter zero for the lower bound and four for the upper. Watch the region shade in. The display is about ten point six six seven to five significant figures. Write the integral you evaluated; the decimal alone doesn’t show which area you found."
  },
  {
   "id": "C05-08",
   "at": 233.2,
   "voiceEnd": 248.5,
   "name": "Decide which kind of integral you need",
   "heading": "Family of curves, or one accumulated change?",
   "mark": "KEEP THIS",
   "lines": [
    [
     "m",
     "V(4)=V(0)+\\displaystyle\\int_0^4r(t)\\,\\mathrm dt"
    ]
   ],
   "write": [
    [
     3,
     10
    ]
   ],
   "spoken": "An indefinite integral gives a family of curves, so include C. A definite integral gives signed accumulation between two bounds. When the question asks for geometric area, check which side of the axis the region is on."
  }
 ]
};
