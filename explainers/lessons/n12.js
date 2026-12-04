window.QB_EXPLAINERS.lessons.N12={
 "title": "Solve simultaneous linear equations",
 "duration": 224,
 "board": "pen",
 "audio": {
  "status": "partial",
  "clipDirectory": "audio/n12/",
  "clips": {
   "N12-01": "N12-01.mp3",
   "N12-03": "N12-03.mp3",
   "N12-08": "N12-08.mp3"
  }
 },
 "calculators": {
  "tickets": {
   "kind": "linear-system",
   "replay": [
    [
     10.2,
     "menu"
    ],
    [
     11.3,
     "3"
    ],
    [
     12.4,
     "2"
    ],
    [
     13.5,
     "enter"
    ],
    [
     14.5,
     "x"
    ],
    [
     14.9,
     "plus"
    ],
    [
     15.4,
     "y"
    ],
    [
     15.9,
     "eq"
    ],
    [
     16.3,
     "3"
    ],
    [
     16.5,
     "0"
    ],
    [
     16.7,
     "tab"
    ],
    [
     16.9,
     "8"
    ],
    [
     17.4,
     "x"
    ],
    [
     17.9,
     "plus"
    ],
    [
     18.4,
     "5"
    ],
    [
     18.9,
     "y"
    ],
    [
     19.4,
     "eq"
    ],
    [
     19.8,
     "1"
    ],
    [
     20.4,
     "9"
    ],
    [
     21,
     "8"
    ],
    [
     21.7,
     "enter"
    ]
   ],
   "steps": [
    [
     "Menu",
     "3",
     "2",
     "Enter",
     "Open the wizard. Keep two equations and x, y."
    ],
    [
     "x",
     "+",
     "y",
     "=",
     "3",
     "0",
     "Enter the ticket count."
    ],
    [
     "Tab",
     "8",
     "x",
     "+",
     "5",
     "y",
     "=",
     "1",
     "9",
     "8",
     "Enter the total revenue."
    ],
    [
     "Enter",
     "Read x = 16 and y = 14."
    ]
   ],
   "pathByCourse": {
    "ai-sl": "../calculator-skills/linear-system/index.html?mode=try&eq1=x%2By%3D30&eq2=8x%2B5y%3D198&course=ai-sl",
    "ai-hl": "../calculator-skills/linear-system/index.html?mode=try&eq1=x%2By%3D30&eq2=8x%2B5y%3D198&course=ai-hl"
   }
  }
 },
 "beats": [
  {
   "id": "N12-01",
   "at": 0,
   "voiceEnd": 15.6,
   "name": "Two facts, one answer",
   "heading": "Where do the facts agree?",
   "mark": "HOOK",
   "write": [
    [
     2.5,
     6
    ],
    [
     8.5,
     8
    ]
   ],
   "lines": [
    [
     "t",
     "One equation for tickets."
    ],
    [
     "t",
     "One equation for revenue."
    ]
   ],
   "spoken": "At a school concert you know how many tickets were sold and how much money came in. Either fact alone gives many possibilities. The answer has to satisfy both facts. Technology can find that point, once you write the two equations."
  },
  {
   "id": "N12-09",
   "at": 20,
   "voiceEnd": 39,
   "name": "Write what each letter counts",
   "heading": "Translate each fact on its own.",
   "mark": "METHOD",
   "spoken": "Name the unknowns first. Let x count adult tickets and y count child tickets. The number of tickets is one fact. Revenue is another: multiply each number of tickets by its price. Keep the letters in the same order when you enter both equations.",
   "lines": [
    [
     "m",
     "x:\\text{ adult tickets}"
    ],
    [
     "m",
     "y:\\text{ child tickets}"
    ]
   ],
   "write": [
    [
     1,
     8
    ],
    [
     9,
     9
    ]
   ]
  },
  {
   "id": "N12-03",
   "at": 43.3,
   "voiceEnd": 73,
   "name": "Solve the ticket system",
   "heading": "Tickets and revenue.",
   "mark": "TI-NSPIRE LINEAR SYSTEM",
   "calculator": "tickets",
   "write": [
    [
     14.5,
     4.8
    ],
    [
     19.3,
     8
    ]
   ],
   "lines": [
    [
     "m",
     "x+y=30"
    ],
    [
     "m",
     "8x+5y=198"
    ]
   ],
   "spoken": "There are thirty tickets. An adult ticket costs eight dollars and a child ticket costs five. The total is one hundred ninety-eight dollars. Let x be adult tickets, and y child tickets. Enter x plus y equals thirty, and eight x plus five y equals one hundred ninety-eight. The solver gives sixteen adults and fourteen children. Check that the counts are whole and that both original equations agree."
  },
  {
   "id": "N12-10",
   "at": 78,
   "voiceEnd": 102,
   "name": "Your turn: another ticket type",
   "heading": "Write the three equations before solving.",
   "mark": "YOUR TURN",
   "spoken": "The next concert has three ticket types: eight dollars for adults, five for children, six for students. Thirty tickets bring in two hundred and two dollars. Four adult tickets are sold for every student ticket. Call the counts x, y and z in that order. Write a model that uses all three facts.",
   "lines": [
    [
     "t",
     "Adult $8, child $5, student $6"
    ],
    [
     "t",
     "30 tickets, $202 revenue"
    ],
    [
     "t",
     "4 adults for every 1 student"
    ]
   ],
   "write": [
    [
     2,
     7
    ],
    [
     9,
     7
    ],
    [
     17,
     8
    ]
   ]
  },
  {
   "id": "N12-05",
   "at": 108,
   "voiceEnd": 108,
   "name": "Choose the ratio equation",
   "heading": "Four adults for every one student.",
   "mark": "PAUSE & SOLVE",
   "spoken": "",
   "lines": [
    [
     "m",
     "x+y+z=30"
    ],
    [
     "m",
     "8x+5y+6z=202"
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
   "hint": "Try one student ticket. How many adult tickets go with it?",
   "check": {
    "choices": [
     "x = 4z",
     "4x = z",
     "x = z + 4"
    ],
    "correct": "x = 4z",
    "pass": "Yes. One student ticket goes with four adult tickets.",
    "retry": "A four-to-one ratio means multiply the student count by four, not the adult count."
   }
  },
  {
   "id": "N12-11",
   "at": 145,
   "voiceEnd": 176,
   "name": "Solve the three-equation system",
   "heading": "Eliminate one letter, then use the ratio.",
   "mark": "SOLUTION",
   "spoken": "Multiply the ticket-count equation by five and subtract it from the revenue equation. The child term disappears, and the result is three x plus z equals fifty-two. Replace x by four z. Then thirteen z equals fifty-two, so there are four student tickets, sixteen adult tickets, and ten child tickets.",
   "lines": [
    [
     "m",
     "x-4z=0"
    ],
    [
     "m",
     "3x+z=52"
    ],
    [
     "m",
     "13z=52"
    ],
    [
     "m",
     "(x,y,z)=(16,10,4)"
    ]
   ],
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
     7
    ],
    [
     24.5,
     8
    ]
   ]
  },
  {
   "id": "N12-12",
   "at": 182,
   "voiceEnd": 199,
   "name": "Check the original facts",
   "heading": "The answer needs all three checks.",
   "mark": "CHECK",
   "spoken": "Sixteen plus ten plus four gives thirty tickets. Their prices give one hundred and twenty-eight, fifty, and twenty-four dollars: two hundred and two altogether. And sixteen is four times four, so the ratio agrees too.",
   "lines": [
    [
     "m",
     "16+10+4=30"
    ],
    [
     "m",
     "8(16)+5(10)+6(4)=202"
    ],
    [
     "m",
     "16=4(4)"
    ]
   ],
   "write": [
    [
     1,
     6
    ],
    [
     7,
     7
    ],
    [
     15,
     5
    ]
   ]
  },
  {
   "id": "N12-08",
   "at": 207,
   "voiceEnd": 218,
   "name": "Takeaway",
   "heading": "Model. Solve. Check.",
   "mark": "KEEP THIS",
   "write": [
    [
     5.4,
     8
    ]
   ],
   "lines": [
    [
     "t",
     "Check the answer in the original problem."
    ]
   ],
   "spoken": "Technology solves the equations you enter, not the problem you meant to enter. Write your model, solve it, then check whether the answer fits the original context."
  }
 ]
};
