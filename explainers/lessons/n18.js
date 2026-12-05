window.QB_EXPLAINERS.lessons.N18={
 "title": "Prove divisibility by induction",
 "duration": 198,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/n18/",
  "clips": {
   "N18-08": "N18-08.mp3",
   "N18-09": "N18-09.mp3",
   "N18-03": "N18-03.mp3",
   "N18-10": "N18-10.mp3",
   "N18-12": "N18-12.mp3",
   "N18-13": "N18-13.mp3"
  }
 },
 "beats": [
  {
   "id": "N18-08",
   "at": 0,
   "voiceEnd": 17.2,
   "name": "Why the first domino matters",
   "heading": "Start the chain. Then link it.",
   "mark": "HOOK",
   "lines": [
    [
     "m",
     "P(1),\\qquad P(k)\\Rightarrow P(k+1)"
    ]
   ],
   "write": [
    [
     5.1,
     10
    ]
   ],
   "spoken": "You can knock over a whole line of dominoes without touching each one. The first must fall, and each falling domino must knock the next one over. For a proof by induction, those are separate jobs. If either is missing, the chain does not prove your claim.",
   "visual": "proof-dominoes",
   "diagramEnd": 21
  },
  {
   "id": "N18-09",
   "at": 24.5,
   "voiceEnd": 44,
   "name": "The assumption is only at k",
   "heading": "Assume one case, prove the next.",
   "mark": "METHOD",
   "lines": [
    [
     "m",
     "P(1)\\text{ is true}"
    ],
    [
     "m",
     "P(k)\\Rightarrow P(k+1)\\quad(k\\ge1)"
    ]
   ],
   "write": [
    [
     2.5,
     3
    ],
    [
     5.5,
     9
    ]
   ],
   "spoken": "First prove the base case directly. Next, take an arbitrary positive integer k. Assume the claim holds at k, just at k, and use that to establish the case k plus one. You cannot assume the next case. The step must work for every k from the starting point onward."
  },
  {
   "id": "N18-03",
   "at": 47.5,
   "voiceEnd": 82.1,
   "name": "Prove divisibility by induction",
   "heading": "Reuse the earlier power.",
   "mark": "WORKED EXAMPLE",
   "write": [
    [
     7.1,
     6
    ],
    [
     13.1,
     6.6
    ],
    [
     19.7,
     6
    ],
    [
     25.7,
     11
    ]
   ],
   "lines": [
    [
     "m",
     "n=1:\\quad7^1-1=6"
    ],
    [
     "m",
     "7^k-1=6m,\\qquad m\\in\\mathbb Z"
    ],
    [
     "m",
     "7^{k+1}-1=7(7^k-1)+6"
    ],
    [
     "m",
     "=6(7m+1)"
    ]
   ],
   "spoken": "Prove that seven to the n minus one is a multiple of six for every positive integer n. At n equals one, it is six. Assume seven to the k minus one is six m for an integer m. Rewrite the next expression as seven times the bracket seven to the k minus one, plus six. Substitute six m and factor out six. Seven m plus one is an integer. The next case follows, so by induction the claim is true for every positive integer n."
  },
  {
   "id": "N18-10",
   "at": 87.7,
   "voiceEnd": 105.3,
   "name": "Your turn: reuse the whole assumed expression",
   "heading": "Can you use the plus three?",
   "mark": "YOUR TURN",
   "lines": [
    [
     "m",
     "4\\mid(5^n+3),\\quad n\\in\\mathbb Z^+"
    ],
    [
     "t",
     "Prove the base case and the next step."
    ]
   ],
   "write": [
    [
     2.5,
     4.9
    ],
    [
     7.4,
     8
    ]
   ],
   "spoken": "Now prove that five to the n plus three is divisible by four for every positive integer n. After the base case, try to write the next expression in terms of five to the k plus three. Keep the plus three inside the bracket when you reuse the assumption."
  },
  {
   "id": "N18-11",
   "at": 108.8,
   "voiceEnd": 108.8,
   "name": "Think",
   "heading": "Multiply the whole bracket.",
   "mark": "PAUSE & SOLVE",
   "lines": [
    [
     "m",
     "4\\mid(5^n+3),\\quad n\\in\\mathbb Z^+"
    ],
    [
     "t",
     "Prove the base case and the next step."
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
   "spoken": "",
   "hint": "Five times the assumed expression includes fifteen. Which multiple of four should you subtract to leave three?",
   "challenge": true
  },
  {
   "id": "N18-12",
   "at": 149.8,
   "voiceEnd": 179.1,
   "name": "Reveal the base and the link",
   "heading": "Correct the extra twelve.",
   "mark": "SOLUTION",
   "lines": [
    [
     "m",
     "n=1:\\quad 5+3=8"
    ],
    [
     "m",
     "5^k+3=4m,\\quad m\\in\\mathbb Z"
    ],
    [
     "m",
     "5^{k+1}+3=5(5^k+3)-12"
    ],
    [
     "m",
     "=4(5m-3)"
    ]
   ],
   "write": [
    [
     2.5,
     3.4
    ],
    [
     5.9,
     5
    ],
    [
     10.9,
     9
    ],
    [
     21,
     7
    ]
   ],
   "spoken": "For n equals one, five plus three is eight, a multiple of four. Assume five to the k plus three equals four m for an integer m. Five times that whole expression has fifteen instead of three, so subtract twelve. Substituting four m gives twenty m minus twelve, which is four times five m minus three. The next case follows, so the claim holds for every positive integer n."
  },
  {
   "id": "N18-13",
   "at": 182.6,
   "voiceEnd": 192.5,
   "name": "Recap",
   "heading": "You need both jobs.",
   "mark": "KEEP THIS",
   "lines": [
    [
     "t",
     "Prove the first case."
    ],
    [
     "t",
     "Use the case at k to prove k + 1."
    ]
   ],
   "write": [
    [
     2.5,
     2.4
    ],
    [
     4.9,
     7
    ]
   ],
   "spoken": "The base case gets you started. In the step, look for the whole expression from your assumption. Reusing it correctly is what connects one case to the next."
  }
 ]
};
