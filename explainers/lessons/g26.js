window.QB_EXPLAINERS.lessons.G26={
  "title": "When three planes meet",
  "duration": 192,
  "board": "pen",
  "audio": {
    "status": "pending",
    "clipDirectory": "audio/g26/",
    "clips": {}
  },
  "beats": [
    {
      "id": "G26-01",
      "at": 0,
      "voiceEnd": 15,
      "name": "Follow the seam",
      "heading": "What does the third plane do?",
      "mark": "HOOK",
      "visual": "three-planes-hook",
      "diagramEnd": 13,
      "write": [],
      "lines": [],
      "spoken": "Two sheets of card meet along a seam. A third sheet can cut that seam at one point, lie along the whole seam, or miss it. Start with the seam, not three equations at once."
    },
    {
      "id": "G26-02",
      "at": 20,
      "voiceEnd": 39,
      "name": "Start with two planes",
      "heading": "Keep their shared line.",
      "mark": "METHOD",
      "write": [
        [
          1,
          6
        ],
        [
          9,
          9
        ]
      ],
      "lines": [
        [
          "m",
          "x+2y+z=8,\\qquad 2x-y+z=1"
        ],
        [
          "m",
          "\\mathbf r=(-1,2,5)+t(3,1,-5)"
        ]
      ],
      "spoken": "Here are the same two planes we met last time. Their intersection is this line. Every value of t gives a point in both planes already. So now only the third equation has anything left to check."
    },
    {
      "id": "G26-03",
      "at": 45,
      "voiceEnd": 64,
      "name": "One point",
      "heading": "One value of t.",
      "mark": "WORKED EXAMPLE",
      "visual": "three-planes-point",
      "diagramEnd": 12,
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
          6
        ]
      ],
      "lines": [
        [
          "m",
          "y=3"
        ],
        [
          "m",
          "2+t=3\\quad\\Rightarrow\\quad t=1"
        ],
        [
          "m",
          "P=(2,3,0)"
        ]
      ],
      "spoken": "Let the third plane be y equals three. On the seam, y is two plus t. Only t equals one works. That gives two, three, zero. The third plane cuts the seam at that one point."
    },
    {
      "id": "G26-04",
      "at": 70,
      "voiceEnd": 88,
      "name": "A whole line",
      "heading": "Every value of t.",
      "mark": "WORKED EXAMPLE",
      "visual": "three-planes-line",
      "diagramEnd": 13,
      "write": [
        [
          1,
          6
        ],
        [
          8,
          9
        ]
      ],
      "lines": [
        [
          "m",
          "3x+y+2z=9"
        ],
        [
          "m",
          "3(-1+3t)+(2+t)+2(5-5t)=9"
        ]
      ],
      "spoken": "Now use three x plus y plus two z equals nine. The t terms cancel and both sides are nine. Not just one point works. Every point on the seam is in the third plane, so the common intersection is a line."
    },
    {
      "id": "G26-05",
      "at": 94,
      "voiceEnd": 112,
      "name": "No shared point",
      "heading": "No value of t.",
      "mark": "WORKED EXAMPLE",
      "visual": "three-planes-miss",
      "diagramEnd": 13,
      "write": [
        [
          1,
          6
        ],
        [
          8,
          6
        ]
      ],
      "lines": [
        [
          "m",
          "3x+y+2z=16"
        ],
        [
          "m",
          "9=16"
        ]
      ],
      "spoken": "Change only the right side to sixteen. The seam still gives nine, so no value of t works. The sheets can still meet in pairs. What they don’t have is a point belonging to all three at once."
    },
    {
      "id": "G26-06",
      "at": 119,
      "voiceEnd": 119,
      "name": "Try a new third plane",
      "heading": "Where do all three meet?",
      "mark": "PAUSE & SOLVE",
      "write": [
        [
          0,
          2
        ],
        [
          3,
          2
        ]
      ],
      "lines": [
        [
          "m",
          "x+y+z=5,\\qquad x-y+z=1"
        ],
        [
          "m",
          "2x+z=4"
        ]
      ],
      "challenge": true,
      "hint": "Subtract the first two equations to get y. Use one of them to find x + z. Compare that with 2x + z = 4.",
      "spoken": ""
    },
    {
      "id": "G26-07",
      "at": 143,
      "voiceEnd": 162,
      "name": "Check the point",
      "heading": "Solve only what’s left.",
      "mark": "SOLUTION",
      "write": [
        [
          1,
          5
        ],
        [
          7,
          7
        ],
        [
          15,
          5
        ]
      ],
      "lines": [
        [
          "m",
          "y=2,\\qquad x+z=3"
        ],
        [
          "m",
          "2x+z=4\\quad\\Rightarrow\\quad x=1,\\ z=2"
        ],
        [
          "m",
          "P=(1,2,2)"
        ]
      ],
      "spoken": "Subtract the first two equations to get y equals two, then x plus z equals three. Compared with two x plus z equals four, the extra x must be one. So z is two. Check one, two, two in all three equations."
    },
    {
      "id": "G26-08",
      "at": 169,
      "voiceEnd": 188,
      "name": "Choose the first pair",
      "heading": "One, every, or none.",
      "mark": "KEEP THIS",
      "write": [
        [
          1,
          5
        ],
        [
          7,
          6
        ]
      ],
      "lines": [
        [
          "m",
          "\\text{One }t\\to\\text{point}\\qquad\\text{Every }t\\to\\text{line}"
        ],
        [
          "m",
          "\\text{No }t\\to\\text{no common point}"
        ]
      ],
      "spoken": "Start with any pair that has a shared line. The third equation gives one, every, or no value of t. If all the planes are parallel in direction, compare their equations instead. Either they are all the same plane, or there is no common point."
    }
  ]
};
