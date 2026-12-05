window.QB_EXPLAINERS.lessons.P08={
  "title": "Simplifying algebraic fractions: keep the restrictions",
  "duration": 146,
  "board": "pen",
  "audio": {
    "status": "ready",
    "clipDirectory": "audio/p08/",
    "clips": {
      "P08-01": "P08-01.mp3",
      "P08-02": "P08-02.mp3",
      "P08-06": "P08-06.mp3",
      "P08-08": "P08-08.mp3",
      "P08-10": "P08-10.mp3"
    }
  },
  "beats": [
    {
      "id": "P08-01",
      "at": 0,
      "voiceEnd": 15.2,
      "name": "Cancel factors, not terms",
      "heading": "The whole numerator must share the factor.",
      "mark": "START HERE",
      "write": [
        [
          5,
          4.2
        ],
        [
          9.2,
          9
        ]
      ],
      "lines": [
        [
          "m",
          "\\frac{x(x+2)}x=x+2\\quad(x\\ne0)"
        ],
        [
          "m",
          "\\frac{x+2}x=1+\\frac2x\\quad(x\\ne0)"
        ]
      ],
      "spoken": "The same letter appears in both fractions, but they are not the same. In the first fraction, x multiplies the whole numerator. In the second one, only one of the two terms contains x. Only factors can cancel."
    },
    {
      "id": "P08-02",
      "at": 21.7,
      "voiceEnd": 39.1,
      "name": "Record the original restrictions",
      "heading": "Check before you cancel.",
      "mark": "WORKED EXAMPLE",
      "write": [
        [
          2.5,
          5.4
        ],
        [
          7.9,
          4.8
        ],
        [
          12.7,
          8
        ]
      ],
      "lines": [
        [
          "m",
          "\\frac{x^2-25}{x^2-4x-5}=\\frac{(x-5)(x+5)}{(x-5)(x+1)}"
        ],
        [
          "m",
          "x\\ne5,\\quad x\\ne-1"
        ],
        [
          "m",
          "=\\frac{x+5}{x+1}\\quad(x\\ne5,-1)"
        ]
      ],
      "spoken": "Factor the top and the bottom. The original bottom is zero at five and negative one, so list those exclusions first. Cancel the matching x minus five factors. Even though the new fraction can be evaluated at five, the original one cannot."
    },
    {
      "id": "P08-06",
      "at": 45.9,
      "voiceEnd": 57.9,
      "name": "Your turn: find the hidden restriction",
      "heading": "Can x equal four after simplifying?",
      "mark": "YOUR TURN",
      "write": [
        [
          2.5,
          9
        ]
      ],
      "lines": [
        [
          "m",
          "\\frac{x^2-16}{x^2-5x+4}"
        ]
      ],
      "spoken": "Factor and simplify this fraction. Give the restrictions on x, and decide whether the original expression can be used at four. Look at the original denominator, not only the new one."
    },
    {
      "id": "P08-07",
      "at": 61.4,
      "voiceEnd": 61.4,
      "name": "Think",
      "heading": "How many values must we exclude?",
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
          "\\frac{x^2-16}{x^2-5x+4}"
        ]
      ],
      "hint": "Ask when the original bottom is zero. Its factors have constants with sum −5 and product 4.",
      "challenge": true,
      "spoken": "",
      "check": {
        "correct": 2,
        "noun": "excluded value",
        "choices": [
          0,
          1,
          2
        ],
        "pass": "Yes. Neither 1 nor 4 belongs to the original domain.",
        "retry": "Factor the original denominator. Count both zero factors, even if one cancels."
      }
    },
    {
      "id": "P08-08",
      "at": 98.4,
      "voiceEnd": 115.8,
      "name": "Keep both exclusions",
      "heading": "The cancelled value still stays out.",
      "mark": "SOLUTION",
      "write": [
        [
          2.5,
          6.6
        ],
        [
          9.1,
          4.8
        ],
        [
          13.9,
          9
        ]
      ],
      "lines": [
        [
          "m",
          "\\frac{(x-4)(x+4)}{(x-4)(x-1)}"
        ],
        [
          "m",
          "x\\ne4,\\quad x\\ne1"
        ],
        [
          "m",
          "=\\frac{x+4}{x-1}\\quad(x\\ne4,1)"
        ]
      ],
      "spoken": "The numerator is a difference of squares. The denominator factors as x minus four times x minus one. Both four and one make the original denominator zero. We can cancel the matching factor, but cannot add four back into the domain."
    },
    {
      "id": "P08-10",
      "at": 124.8,
      "voiceEnd": 140.1,
      "name": "A cancelled factor does not restore a value",
      "heading": "Keep the original restrictions.",
      "mark": "KEEP THIS",
      "lines": [
        [
          "t",
          "Factor. Record exclusions. Then simplify."
        ],
        [
          "m",
          "x\\ne4,1"
        ]
      ],
      "write": [
        [
          2.5,
          6
        ],
        [
          11.7,
          6
        ]
      ],
      "spoken": "Factor the numerator and denominator first. Before cancelling, list the values that made the original denominator zero. Cancelling changes the form, not the domain. In this example, both four and one still stay out."
    }
  ]
};
