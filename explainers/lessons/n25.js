window.QB_EXPLAINERS.lessons.N25={
 "title": "Counterexamples and proof by contradiction",
 "duration": 146.9,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/n18/",
  "clips": {
   "N25-01": "N25-01.mp3",
   "N25-02": "N18-04.mp3",
   "N25-04": "N18-06.mp3",
   "N25-05": "N25-05.mp3"
  }
 },
 "beats": [
  {
   "id": "N25-01",
   "at": 0,
   "voiceEnd": 21.6,
   "name": "A claim about every square root",
   "heading": "Does one example settle it?",
   "mark": "HOOK",
   "lines": [
    [
     "t",
     "Claim: every positive integer has an irrational square root."
    ],
    [
     "m",
     "\\sqrt{9}=3"
    ]
   ],
   "write": [
    [
     2.5,
     4.8
    ],
    [
     7.3,
     6
    ]
   ],
   "spoken": "Someone claims every positive integer has an irrational square root. Nine disproves it. Nine is a positive integer, and its square root is three, a rational number. One counterexample is enough to disprove an every claim. But does it tell us whether the square root of two is rational? No, that needs a proof of its own."
  },
  {
   "id": "N25-02",
   "at": 25.1,
   "voiceEnd": 42.4,
   "name": "Your turn",
   "heading": "Suppose root two is rational.",
   "mark": "YOUR TURN",
   "write": [
    [
     3.4,
     10
    ]
   ],
   "lines": [
    [
     "m",
     "\\sqrt2=\\frac ab,\\qquad \\gcd(a,b)=1"
    ]
   ],
   "spoken": "Now prove that root two is irrational. Assume the opposite: root two is a fraction a over b in lowest terms, with positive integers a and b. Square the equation. What does it tell you about whether a is even or odd?"
  },
  {
   "id": "N25-03",
   "at": 45.9,
   "voiceEnd": 45.9,
   "name": "Think",
   "heading": "Follow the parity.",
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
     "a^2=2b^2"
    ]
   ],
   "hint": "An odd integer has an odd square, so the equation forces a to be even. Write a = 2k.",
   "challenge": true,
   "spoken": ""
  },
  {
   "id": "N25-04",
   "at": 85.9,
   "voiceEnd": 115.8,
   "name": "Find the contradiction",
   "heading": "Both cannot be even in lowest terms.",
   "mark": "SOLUTION",
   "visual": "proof-dead-end",
   "diagramEnd": 39,
   "write": [
    [
     2.5,
     8.8
    ],
    [
     11.3,
     6
    ],
    [
     17.3,
     6
    ],
    [
     23.3,
     6
    ]
   ],
   "lines": [
    [
     "m",
     "a^2=2b^2\\;\\Rightarrow\\;a=2k"
    ],
    [
     "m",
     "4k^2=2b^2\\;\\Rightarrow\\;b^2=2k^2"
    ],
    [
     "m",
     "2\\mid a,\\quad 2\\mid b"
    ],
    [
     "m",
     "\\gcd(a,b)\\ne1"
    ]
   ],
   "spoken": "If a were odd, its square would be odd. But two times b squared is even, so a is even. Write a as two k and substitute. Now b squared is two k squared, so b is even as well. That gives a and b a common factor of two. We started with a fraction in lowest terms, so that cannot happen. The assumption that root two is rational has led to a contradiction. Root two is irrational."
  },
  {
   "id": "N25-05",
   "at": 128.4,
   "voiceEnd": 143.4,
   "name": "Recap: a counterexample and a contradiction do different jobs",
   "heading": "Check the exact claim.",
   "mark": "KEEP THIS",
   "lines": [
    [
     "t",
     "Counterexample: one case disproves an every claim."
    ],
    [
     "t",
     "Contradiction: the opposite assumption is impossible."
    ]
   ],
   "write": [
    [
     2.5,
     4.5
    ],
    [
     7,
     8
    ]
   ],
   "spoken": "Nine disproves a statement about every square root. For root two, we did something different: we assumed it was rational and showed why that was impossible. In both cases, say exactly which claim your reasoning settles."
  }
 ]
};
