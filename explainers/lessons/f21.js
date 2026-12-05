window.QB_EXPLAINERS.lessons.F21={
 "title": "Restricted inverses and self-inverse functions",
 "duration": 173.3,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/f15/",
  "clips": {
   "F21-01": "F21-01.mp3",
   "F21-02": "F15-04.mp3",
   "F21-04": "F15-06.mp3",
   "F21-05": "F15-07.mp3",
   "F21-06": "F21-06.mp3"
  }
 },
 "beats": [
  {
   "id": "F21-01",
   "visual": "symmetry-restrict",
   "diagramEnd": 21,
   "at": 0,
   "voiceEnd": 18.5,
   "name": "Why restrict the original domain?",
   "heading": "Which input gave zero?",
   "mark": "HOOK",
   "lines": [
    [
     "m",
     "f(x)=(x-2)^2-1"
    ],
    [
     "m",
     "f(1)=f(3)=0"
    ],
    [
     "m",
     "\\text{Keep }x\\ge2"
    ]
   ],
   "write": [
    [
     2.5,
     3.6
    ],
    [
     6.1,
     4.2
    ],
    [
     10.3,
     7
    ]
   ],
   "spoken": "The parabola sends both one and three to zero. An inverse would have to send zero back to both numbers, so it would not be a function. Keep the right side, starting at x equals two. Now each output has exactly one input, so it is possible to undo the function."
  },
  {
   "id": "F21-02",
   "at": 24.5,
   "voiceEnd": 45.1,
   "name": "Your turn: choose the inverse branch",
   "heading": "Find the inverse and give its domain.",
   "mark": "YOUR TURN",
   "visual": "symmetry-inverse-try",
   "diagramEnd": 16,
   "write": [
    [
     2.5,
     5.6
    ],
    [
     8.1,
     10
    ]
   ],
   "lines": [
    [
     "m",
     "f(x)=x^2-4x+3,\\quad x\\ge2"
    ],
    [
     "m",
     "f(x)=(x-2)^2-1"
    ]
   ],
   "spoken": "Your turn. Find the inverse of x squared minus four x plus three, restricted to x at least two. Completing the square gives x minus two squared, then minus one. Swap x and y. Which square root will take you back to the branch we kept? Give the domain of your inverse too."
  },
  {
   "id": "F21-03",
   "at": 48.6,
   "voiceEnd": 48.6,
   "name": "Think",
   "heading": "Which branch are we reversing?",
   "mark": "PAUSE & SOLVE",
   "write": [
    [
     0,
     1
    ]
   ],
   "lines": [
    [
     "m",
     "f(x)=(x-2)^2-1,\\quad x\\ge2"
    ]
   ],
   "hint": "The original range is y ≥ −1. That becomes the inverse domain.",
   "challenge": true,
   "spoken": ""
  },
  {
   "id": "F21-04",
   "at": 88.6,
   "voiceEnd": 117.2,
   "name": "Reveal: keep the positive root",
   "heading": "Keep the positive root.",
   "mark": "SOLUTION",
   "visual": "symmetry-inverse-reveal",
   "diagramEnd": 30,
   "write": [
    [
     2.5,
     6
    ],
    [
     8.5,
     9
    ],
    [
     17.5,
     13
    ]
   ],
   "lines": [
    [
     "m",
     "x=(y-2)^2-1"
    ],
    [
     "m",
     "y-2=\\sqrt{x+1}"
    ],
    [
     "m",
     "f^{-1}(x)=2+\\sqrt{x+1},\\quad x\\ge-1"
    ]
   ],
   "spoken": "After swapping, x equals y minus two squared, then minus one. So y minus two is either the positive or negative square root, but the original branch only accepted inputs at least two. The inverse has to return values at least two, so keep the positive root. The endpoint two, negative one reflects to negative one, two. That is where the inverse starts: at x equals negative one."
  },
  {
   "id": "F21-05",
   "at": 122.6,
   "voiceEnd": 137.6,
   "name": "Check that the inverse undoes the original",
   "heading": "Check the composition on its domain.",
   "mark": "KEEP THIS",
   "write": [
    [
     2.5,
     7.7
    ],
    [
     10.2,
     8
    ]
   ],
   "lines": [
    [
     "m",
     "f^{-1}(f(x))=2+\\sqrt{(x-2)^2}"
    ],
    [
     "m",
     "=2+(x-2)=x,\\quad x\\ge2"
    ]
   ],
   "spoken": "Compose to check. The square root of x minus two squared is the size of x minus two. On our chosen branch x is at least two, so that is just x minus two. Adding two takes us right back to x."
  },
  {
   "id": "F21-06",
   "at": 144.3,
   "voiceEnd": 166.6,
   "name": "When is the inverse the same rule?",
   "heading": "Doing it twice must return x.",
   "mark": "CONTRAST",
   "lines": [
    [
     "m",
     "g(x)=3-x,\\quad x\\in\\mathbb R"
    ],
    [
     "m",
     "g(g(x))=3-(3-x)=x"
    ],
    [
     "m",
     "g^{-1}=g"
    ]
   ],
   "write": [
    [
     6.4,
     5
    ],
    [
     11.7,
     8.8
    ],
    [
     20.5,
     5
    ]
   ],
   "spoken": "Our restricted parabola has different domain and range, so it cannot be its own inverse. Compare g of x equals three minus x, on all real numbers. Apply it twice: three minus the quantity three minus x is x. This time the same rule undoes itself. We call that self-inverse."
  }
 ]
};
