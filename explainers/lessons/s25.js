window.QB_EXPLAINERS.lessons.S25={
 "title": "How scaling and shifting change data",
 "duration": 223.8,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/s25/",
  "clips": {
   "S25-01": "S25-01.mp3",
   "S25-02": "S25-02.mp3",
   "S25-03": "S25-03.mp3",
   "S25-04": "S25-04.mp3",
   "S25-05": "S25-05.mp3",
   "S25-07": "S25-07.mp3",
   "S25-08": "S25-08.mp3"
  }
 },
 "beats": [
  {
   "id": "S25-01",
   "at": 0,
   "voiceEnd": 18.5,
   "name": "Same scores, new scale",
   "heading": "What changes when every mark is adjusted?",
   "mark": "HOOK",
   "spoken": "Five students scored fifty, fifty-eight, sixty-two, sixty-six, and seventy-four. A teacher multiplies each mark by one point two, then adds five. The average will change. But do students also get closer together or farther apart?",
   "lines": [
    [
     "m",
     "50,\\quad58,\\quad62,\\quad66,\\quad74"
    ],
    [
     "m",
     "y=1.2x+5"
    ]
   ],
   "write": [
    [
     2.5,
     5.4
    ],
    [
     7.9,
     7
    ]
   ]
  },
  {
   "id": "S25-02",
   "at": 22,
   "voiceEnd": 59.1,
   "name": "Scale the spread, shift the centre",
   "heading": "Multiply by 1.2, then add 5.",
   "mark": "WORKED EXAMPLE",
   "visual": "stats-marks-transform",
   "diagramEnd": 40,
   "write": [
    [
     5,
     7.5
    ],
    [
     12.5,
     12
    ],
    [
     26,
     11
    ]
   ],
   "lines": [
    [
     "m",
     "\\mu_Y=1.2(62)+5=79.4"
    ],
    [
     "m",
     "\\sigma_Y=1.2(8)=9.6"
    ],
    [
     "m",
     "\\operatorname{Var}(Y)=9.6^2=92.16"
    ]
   ],
   "spoken": "Start with mean sixty-two and standard deviation eight. Multiply every score by one point two, then add five. Look at the distance between the dots as they stretch. That distance grows by twenty percent. Now every dot shifts five units together; the gaps stay the same. The mean becomes seventy-nine point four. Standard deviation is nine point six, and squaring it gives variance ninety-two point one six. A negative multiplier reverses the order, but spread still scales by its absolute value."
  },
  {
   "id": "S25-03",
   "at": 65.5,
   "voiceEnd": 85.1,
   "name": "Explain why the spread changes",
   "heading": "A shift moves the mean and every score together.",
   "mark": "METHOD",
   "spoken": "The new mean is a times the old mean plus b. Subtract that new mean from a transformed score and the plus b cancels. Every distance from the mean is multiplied by the size of a. Squaring the distances for variance loses the sign, so variance is multiplied by a squared.",
   "lines": [
    [
     "m",
     "\\mu_Y=a\\mu_X+b"
    ],
    [
     "m",
     "y-\\mu_Y=a(x-\\mu_X)"
    ],
    [
     "m",
     "\\sigma_Y=|a|\\sigma_X,\\quad\\operatorname{Var}(Y)=a^2\\operatorname{Var}(X)"
    ]
   ],
   "write": [
    [
     2.5,
     4.2
    ],
    [
     6.7,
     5.4
    ],
    [
     12.1,
     10
    ]
   ]
  },
  {
   "id": "S25-04",
   "at": 91.1,
   "voiceEnd": 111.7,
   "name": "Recalculate the transformed list",
   "heading": "Check the mean and population SD.",
   "mark": "TI-NSPIRE CALCULATOR",
   "spoken": "The values list shows the five transformed marks, each entered once. Open One-Variable Statistics and leave the frequency as one. Read the mean, seventy-nine point four, and sigma x, nine point six. Use the population output because these five marks are the entire set being described.",
   "lines": [
    [
     "m",
     "\\bar y=79.4,\\quad \\sigma_Y=9.6"
    ]
   ],
   "write": [
    [
     10,
     9
    ]
   ],
   "calculator": true
  },
  {
   "id": "S25-05",
   "at": 115.2,
   "voiceEnd": 135.4,
   "name": "Can the summaries tell you the sign?",
   "heading": "The order of two matched scores is the clue.",
   "mark": "YOUR TURN",
   "spoken": "Now another display gives the same five students a mean of seventy-six and a standard deviation of sixteen. A student who scored fifty is shown above the student who scored seventy-four. Find a and b. Before you choose, ask what the change in spread can tell you, and what it cannot.",
   "lines": [
    [
     "m",
     "y=ax+b,\\quad\\mu_Y=76,\\quad\\sigma_Y=16"
    ],
    [
     "m",
     "y(50)>y(74)"
    ]
   ],
   "write": [
    [
     2.5,
     6.6
    ],
    [
     9.1,
     8
    ]
   ]
  },
  {
   "id": "S25-06",
   "at": 138.9,
   "voiceEnd": 138.9,
   "name": "Choose the rule",
   "heading": "Which formula fits both summaries and the order?",
   "mark": "PAUSE & SOLVE",
   "spoken": "",
   "lines": [
    [
     "m",
     "\\mu_X=62,\\ \\sigma_X=8;\\quad\\mu_Y=76,\\ \\sigma_Y=16"
    ],
    [
     "m",
     "y(50)>y(74)"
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
   "challenge": true,
   "hint": "The spread doubles. Does that tell you the sign? Use the two students to decide.",
   "check": {
    "choices": [
     "y = 200 − 2x",
     "y = 2x − 48",
     "y = 76 − 2x"
    ],
    "correct": "y = 200 − 2x",
    "pass": "Yes. It doubles the spread and reverses the order.",
    "retry": "A rule can match the mean and spread while keeping the wrong order. Check which student comes first."
   }
  },
  {
   "id": "S25-07",
   "at": 176.9,
   "voiceEnd": 200.2,
   "name": "Use order to choose the sign",
   "heading": "Same summaries. Opposite order.",
   "mark": "SOLUTION",
   "spoken": "The standard deviation doubles, so the multiplier has size two. The order reverses, so the multiplier is negative. Use the mean to find the shift: seventy-six equals negative two times sixty-two plus b, so b is two hundred. Fifty maps to one hundred and seventy-four maps to fifty-two, as required.",
   "lines": [
    [
     "m",
     "|a|=2\\ \\Longrightarrow\\ a=-2\\text{ from the order}"
    ],
    [
     "m",
     "76=-2(62)+b\\quad\\Longrightarrow\\quad b=200"
    ],
    [
     "m",
     "50\\mapsto100,\\quad74\\mapsto52"
    ]
   ],
   "write": [
    [
     2.5,
     6.9
    ],
    [
     9.4,
     8.7
    ],
    [
     18.1,
     7
    ]
   ]
  },
  {
   "id": "S25-08",
   "at": 205.5,
   "voiceEnd": 220.3,
   "name": "Decide what shifts and what stretches",
   "heading": "What changes? What stays put?",
   "mark": "KEEP THIS",
   "visual": "stats-marks-summary",
   "diagramEnd": 1,
   "lines": [
    [
     "m",
     "Y=aX+b:\\quad\\sigma_Y=|a|\\sigma_X"
    ]
   ],
   "write": [
    [
     3.6,
     10
    ]
   ],
   "spoken": "Centre and spread tell different stories. Adding a constant shifts the centre without changing spread. Multiplying scales the spread by the size of the multiplier. Give the standard deviation in the original units."
  }
 ],
 "calculator": {
  "kind": "one-variable-stats",
  "values": [
   65,
   74.6,
   79.4,
   84.2,
   93.8
  ],
  "replay": [
   [
    5.5,
    "menu"
   ],
   [
    5.8,
    "4"
   ],
   [
    6.2,
    "1"
   ],
   [
    6.5,
    "1"
   ],
   [
    7.2,
    "enter"
   ],
   [
    10,
    "enter"
   ]
  ],
  "steps": [
   [
    "Menu",
    "4",
    "1",
    "1",
    "Open One-Variable Statistics."
   ],
   [
    "Enter",
    "Confirm one list."
   ],
   [
    "Enter",
    "Keep frequency 1, then calculate."
   ]
  ],
  "pathByCourse": {
   "aa-sl": "../calculator-skills/one-variable-stats/index.html?course=aa-sl&mode=try&values=65%2C74.6%2C79.4%2C84.2%2C93.8",
   "aa-hl": "../calculator-skills/one-variable-stats/index.html?course=aa-hl&mode=try&values=65%2C74.6%2C79.4%2C84.2%2C93.8",
   "ai-sl": "../calculator-skills/one-variable-stats/index.html?course=ai-sl&mode=try&values=65%2C74.6%2C79.4%2C84.2%2C93.8",
   "ai-hl": "../calculator-skills/one-variable-stats/index.html?course=ai-hl&mode=try&values=65%2C74.6%2C79.4%2C84.2%2C93.8"
  }
 }
};
