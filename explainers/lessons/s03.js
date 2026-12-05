window.QB_EXPLAINERS.lessons.S03={
 "title": "What centre and spread tell you",
 "duration": 296.1,
 "board": "pen",
 "audio": {
  "status": "ready",
  "clipDirectory": "audio/s03/",
  "clips": {
   "S03-09": "S03-09.mp3",
   "S03-02": "S03-02.mp3",
   "S03-04": "S03-04.mp3",
   "S03-06": "S03-06.mp3",
   "S03-07": "S03-07.mp3",
   "S03-10": "S03-10.mp3",
   "S03-11": "S03-11.mp3",
   "S03-12": "S03-12.mp3"
  }
 },
 "calculator": {
  "kind": "one-variable-stats",
  "values": [
   0,
   1,
   2,
   3,
   4
  ],
  "freq": [
   3,
   7,
   6,
   3,
   1
  ],
  "replay": [
   [
    7,
    "menu"
   ],
   [
    7.7,
    "4"
   ],
   [
    8.3,
    "1"
   ],
   [
    9.2,
    "1"
   ],
   [
    10.3,
    "enter"
   ],
   [
    14.8,
    "tab"
   ],
   [
    16.3,
    "right"
   ],
   [
    16.8,
    "down"
   ],
   [
    17.2,
    "down"
   ],
   [
    17.6,
    "enter"
   ],
   [
    18.1,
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
    "Tab",
    "→",
    "↓",
    "↓",
    "Enter",
    "Choose freq as Frequency List."
   ],
   [
    "Enter",
    "Read the mean and median."
   ]
  ],
  "path": "../calculator-skills/one-variable-stats/index.html?values=0%2C1%2C2%2C3%2C4&freq=3%2C7%2C6%2C3%2C1",
  "pathByCourse": {
   "aa-sl": "../calculator-skills/one-variable-stats/index.html?course=aa-sl&mode=try&values=0%2C1%2C2%2C3%2C4&freq=3%2C7%2C6%2C3%2C1",
   "aa-hl": "../calculator-skills/one-variable-stats/index.html?course=aa-hl&mode=try&values=0%2C1%2C2%2C3%2C4&freq=3%2C7%2C6%2C3%2C1",
   "ai-sl": "../calculator-skills/one-variable-stats/index.html?course=ai-sl&mode=try&values=0%2C1%2C2%2C3%2C4&freq=3%2C7%2C6%2C3%2C1",
   "ai-hl": "../calculator-skills/one-variable-stats/index.html?course=ai-hl&mode=try&values=0%2C1%2C2%2C3%2C4&freq=3%2C7%2C6%2C3%2C1"
  }
 },
 "beats": [
  {
   "id": "S03-09",
   "at": 0,
   "voiceEnd": 18.7,
   "name": "Same average, different season",
   "heading": "Which season was more consistent?",
   "mark": "HOOK",
   "spoken": "Two seasons, twenty matches each. In both, the team averages one point six goals a match. But in the second season, the scores crowd around one and two. Does the same average tell the whole story? Let's use the first season to work out what the summaries actually measure.",
   "lines": [
    [
     "m",
     "\\bar x_A=\\bar x_B=1.6"
    ]
   ],
   "write": [
    [
     4.5,
     9
    ]
   ],
   "visual": "stats-goal-seasons",
   "diagramEnd": 21
  },
  {
   "id": "S03-02",
   "at": 24.5,
   "voiceEnd": 62.6,
   "name": "Name the centre and the spread",
   "heading": "What does each statistic measure?",
   "mark": "METHOD",
   "write": [
    [
     3.3,
     15
    ],
    [
     25.2,
     10
    ],
    [
     35.7,
     6
    ],
    [
     41.7,
     9
    ]
   ],
   "lines": [
    [
     "m",
     "\\bar{x}=\\dfrac{\\sum fx}{\\sum f}"
    ],
    [
     "m",
     "\\sigma^2=\\dfrac{\\sum(x-\\mu)^2}{N},\\quad\\sigma=\\sqrt{\\sigma^2}"
    ],
    [
     "m",
     "\\text{range}=\\max-\\min,\\quad\\mathrm{IQR}=Q_3-Q_1"
    ],
    [
     "t",
     "Grouped data: use class midpoints to estimate the mean."
    ]
   ],
   "spoken": "The mean shares the total equally. In a frequency table, multiply each value by its count, add, then divide by the number of observations. The median is the middle ordered value, or the average of the two middle values. The mode is the most frequent value. Range uses the two extremes; interquartile range uses the middle half. Population variance averages squared distances from the mean. Take its square root to get standard deviation in the original units. For grouped data, use class midpoints to estimate the mean."
  },
  {
   "id": "S03-04",
   "at": 78.7,
   "voiceEnd": 93,
   "name": "Your turn: find the median and mean",
   "heading": "Twenty matches: how many goals?",
   "mark": "YOUR TURN",
   "write": [
    [
     2.5,
     7.8
    ],
    [
     10.3,
     5
    ]
   ],
   "lines": [
    [
     "m",
     "\\begin{array}{c|ccccc}x&0&1&2&3&4\\\\f&3&7&6&3&1\\end{array}"
    ],
    [
     "m",
     "\\text{Median}=\\,?,\\quad\\bar x=\\,?"
    ]
   ],
   "spoken": "These are goals scored across a set of matches. Can you find the median and mean? Start by counting the matches, then mark the two middle positions. The five goal values in the table are not the five observations."
  },
  {
   "id": "S03-05",
   "at": 97.5,
   "voiceEnd": 97.5,
   "name": "Think",
   "heading": "Find the two middle observations.",
   "mark": "PAUSE & SOLVE",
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
   "lines": [
    [
     "m",
     "\\begin{array}{c|ccccc}x&0&1&2&3&4\\\\f&3&7&6&3&1\\end{array}"
    ],
    [
     "m",
     "\\text{Median}=\\,?,\\quad\\bar x=\\,?"
    ]
   ],
   "hint": "There are 20 matches. Find the 10th and 11th observations in the ordered data.",
   "challenge": true,
   "spoken": "",
   "check": {
    "choices": [
     "Median 1.5, mean 1.6",
     "Median 2, mean 2",
     "Median 1, mean 1.6"
    ],
    "correct": "Median 1.5, mean 1.6",
    "pass": "The 10th and 11th observations are 1 and 2. All 20 matches count in the mean.",
    "retry": "Use the frequencies. The median comes from the two middle matches, not the middle column."
   }
  },
  {
   "id": "S03-06",
   "at": 142.5,
   "voiceEnd": 176.6,
   "name": "Use position for median, frequency for mean",
   "heading": "The middle straddles two goal counts.",
   "mark": "SOLUTION",
   "visual": "stats-centre-median",
   "diagramEnd": 30,
   "write": [
    [
     2.5,
     9.3
    ],
    [
     11.8,
     6.6
    ],
    [
     18.4,
     11
    ]
   ],
   "lines": [
    [
     "m",
     "N=20,\\quad \\mathrm{CF}:3,10,16,19,20"
    ],
    [
     "m",
     "\\text{Median}=\\dfrac{1+2}{2}=1.5"
    ],
    [
     "m",
     "\\bar{x}=\\dfrac{0+7+12+9+4}{20}=1.6"
    ]
   ],
   "spoken": "There are twenty matches. The cumulative total reaches ten at one goal, so the tenth observation is one. The eleventh is the first of the two-goal matches. The median is their average: one point five. For the mean, count all the goals. One times seven, two times six, three times three and four times one gives thirty-two in total. Divide by twenty: one point six. An individual match cannot have one point six goals, but an average can."
  },
  {
   "id": "S03-07",
   "at": 180.1,
   "voiceEnd": 211.3,
   "name": "Run TI-Nspire One-Variable Statistics",
   "heading": "Tell the calculator how often each value occurs.",
   "mark": "TI-NSPIRE CALCULATOR",
   "calculator": true,
   "lines": [
    [
     "m",
     "\\bar{x}=1.6,\\quad\\mathrm{Med}=1.5"
    ]
   ],
   "write": [
    [
     19.8,
     8
    ]
   ],
   "spoken": "Put the goal counts in the values list and the matching frequencies in freq. In Lists and Spreadsheet, press Menu, four, one, one. Confirm one list. X one List is values. In Frequency List, choose freq instead of one, then calculate. The mean is one point six and the median is one point five. The results distinguish sigma x, the population standard deviation, from s x, the sample standard deviation."
  },
  {
   "id": "S03-10",
   "at": 214.8,
   "voiceEnd": 238.5,
   "name": "Choose the population output",
   "heading": "These are all 20 matches.",
   "mark": "READ THE RESULTS",
   "spoken": "We are describing the whole season, so use sigma x, which divides the squared deviations by twenty before taking the square root. The sample result uses nineteen instead. Square the unrounded population standard deviation to get variance. Here the variance is one point one four; the standard deviation is about one point zero seven goals.",
   "lines": [
    [
     "m",
     "\\sigma_x^2=\\dfrac{\\sum f_i(x_i-1.6)^2}{20}=1.14"
    ],
    [
     "m",
     "\\sigma_x=\\sqrt{1.14}\\approx1.07\\ \\text{goals}"
    ]
   ],
   "write": [
    [
     4.2,
     12
    ],
    [
     19.8,
     8
    ]
   ]
  },
  {
   "id": "S03-11",
   "at": 246.1,
   "voiceEnd": 265.7,
   "name": "When a score table only gives groups",
   "heading": "Use a midpoint, but call it an estimate.",
   "mark": "GROUPED DATA",
   "spoken": "What if the same season were published in just two bands? Nineteen matches had zero to three goals, and one had four to seven. We no longer know each score, so use the midpoints one point five and five point five. The estimated mean is one point seven, not the exact one point six.",
   "lines": [
    [
     "m",
     "\\begin{array}{c|cc}\\text{Goals}&0\\text{–}3&4\\text{–}7\\\\\\text{Matches}&19&1\\end{array}"
    ],
    [
     "m",
     "\\dfrac{19(1.5)+1(5.5)}{20}=1.7"
    ]
   ],
   "write": [
    [
     4.5,
     7
    ],
    [
     11.5,
     11
    ]
   ]
  },
  {
   "id": "S03-12",
   "at": 272.1,
   "voiceEnd": 292.6,
   "name": "Which season was more consistent?",
   "heading": "The spread answers the opening question.",
   "mark": "KEEP THIS",
   "spoken": "Both seasons averaged one point six goals. But season B had the smaller population standard deviation, about point seven three five goals rather than one point zero seven. Its goals were more consistent. Use a measure of centre for what's typical, and a measure of spread for how much it varies.",
   "lines": [
    [
     "m",
     "\\sigma_A\\approx1.07>\\sigma_B\\approx0.735"
    ]
   ],
   "write": [
    [
     4.2,
     10
    ]
   ],
   "visual": "stats-goal-seasons-final",
   "diagramEnd": 1
  }
 ]
};
