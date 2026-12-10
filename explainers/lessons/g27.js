window.QB_EXPLAINERS.lessons.G27={
  "title": "When plane equations repeat",
  "duration": 192,
  "board": "pen",
  "audio": {
    "status": "pending",
    "clipDirectory": "audio/g27/",
    "clips": {}
  },
  "beats": [
    {
      "id": "G27-01",
      "at": 0,
      "voiceEnd": 15,
      "name": "Three cards, two sheets",
      "heading": "Same plane?",
      "mark": "HOOK",
      "write": [],
      "lines": [],
      "spoken": "Imagine you label a sheet of card twice. You now have two labels, but still only one sheet. Plane equations can do exactly that. Before you try to find a seam, count the actual restrictions.",
      "visual": "repeat-planes-hook",
      "diagramEnd": 12
    },
    {
      "id": "G27-02",
      "at": 20,
      "voiceEnd": 39,
      "name": "Normalize both sides",
      "heading": "Scale the whole equation.",
      "mark": "METHOD",
      "write": [
        [
          0,
          5
        ],
        [
          6,
          6
        ],
        [
          13,
          5
        ]
      ],
      "lines": [
        [
          "m",
          "P:\\quad 2x-y+z=4"
        ],
        [
          "m",
          "Q:\\quad -6x+3y-3z=-12"
        ],
        [
          "m",
          "Q\\div(-3):\\quad 2x-y+z=4"
        ]
      ],
      "spoken": "Divide the entire second equation by negative three. The left side matches the first, and so does the right. Every point that satisfies P already satisfies Q. There’s only one restriction to carry forward."
    },
    {
      "id": "G27-03",
      "at": 46,
      "voiceEnd": 74,
      "name": "Find one real seam",
      "heading": "Keep P. Add R.",
      "mark": "WORKED EXAMPLE",
      "write": [
        [
          0,
          5
        ],
        [
          6,
          7
        ],
        [
          14,
          9
        ]
      ],
      "lines": [
        [
          "m",
          "R:\\quad x+z=3"
        ],
        [
          "m",
          "P-R:\\quad x-y=1"
        ],
        [
          "m",
          "\\mathbf r=(t,t-1,3-t),\\quad t\\in\\mathbb R"
        ]
      ],
      "spoken": "The third plane says x plus z is three. Subtract that from P and you get x minus y equals one. If x is t, y is t minus one and z is three minus t. The whole seam satisfies P and R. It also satisfies Q, because Q never added a new restriction.",
      "visual": "repeat-planes-seam",
      "diagramEnd": 18
    },
    {
      "id": "G27-04",
      "at": 81,
      "voiceEnd": 104,
      "name": "Compare the offsets",
      "heading": "Same direction, different plane.",
      "mark": "WORKED EXAMPLE",
      "write": [
        [
          1,
          7
        ],
        [
          9,
          7
        ],
        [
          17,
          4
        ]
      ],
      "lines": [
        [
          "m",
          "R:\\quad 4x-2y+2z=10"
        ],
        [
          "m",
          "R\\div2:\\quad 2x-y+z=5"
        ],
        [
          "m",
          "4\\ne5"
        ]
      ],
      "spoken": "Replace R with four x minus two y plus two z equals ten. Halve the whole equation. Now the same expression would have to equal four and five at once. These planes are parallel but distinct. Duplicating P does not give them an intersection.",
      "visual": "repeat-planes-offset",
      "diagramEnd": 16
    },
    {
      "id": "G27-05",
      "at": 111,
      "voiceEnd": 111,
      "name": "Try the three cases",
      "heading": "Line, no point, or whole plane?",
      "mark": "PAUSE & SOLVE",
      "write": [
        [
          0,
          3
        ],
        [
          4,
          3
        ],
        [
          8,
          3
        ],
        [
          12,
          3
        ]
      ],
      "lines": [
        [
          "m",
          "P:x-2y+z=3,\\quad Q:-2x+4y-2z=-6"
        ],
        [
          "m",
          "R_1:x+y+z=6"
        ],
        [
          "m",
          "R_2:3x-6y+3z=6"
        ],
        [
          "m",
          "R_3:3x-6y+3z=9"
        ]
      ],
      "spoken": "",
      "challenge": true,
      "hint": "Scale Q so its left side matches P. Compare R₂ and R₃ the same way, then subtract P from R₁."
    },
    {
      "id": "G27-06",
      "at": 140,
      "voiceEnd": 165,
      "name": "Check the restrictions",
      "heading": "What is really shared?",
      "mark": "SOLUTION",
      "write": [
        [
          0,
          6
        ],
        [
          7,
          7
        ],
        [
          15,
          5
        ],
        [
          21,
          4
        ]
      ],
      "lines": [
        [
          "m",
          "Q\\div(-2)\\;\\Longrightarrow\\;P"
        ],
        [
          "m",
          "R_1-P:\\quad 3y=3\\;\\Longrightarrow\\;\\mathbf r=(t,1,5-t)"
        ],
        [
          "m",
          "R_2\\div3:\\quad x-2y+z=2"
        ],
        [
          "m",
          "R_3\\div3:\\quad x-2y+z=3"
        ]
      ],
      "spoken": "Q repeats P. Subtract P from the first R and you get y equals one, so x plus z equals five. That is a line. The second R would make the expression equal two, which is impossible with P. The last one repeats P, so all three describe the same plane."
    },
    {
      "id": "G27-07",
      "at": 172,
      "voiceEnd": 188,
      "name": "Choose the pair",
      "heading": "Count restrictions first.",
      "mark": "RECAP",
      "write": [
        [
          1,
          4
        ],
        [
          6,
          5
        ]
      ],
      "lines": [
        [
          "t",
          "Same left side and constant: one plane."
        ],
        [
          "t",
          "Same left side, different constant: no intersection."
        ]
      ],
      "spoken": "Matching normal directions only tells you the orientation. Scale the equations and compare the constants. If a sheet repeats, set its equation aside. Find a seam only when two distinct, non-parallel planes really meet."
    }
  ]
};
