# Question Bank glossary

Use these names when discussing the real exam archive, generated Practice, Calculator Skills, and the Question Dissector. Rules and workflows live in the [README](README.md) and [decision records](docs/adr/README.md).

## Exam archive

**Course**: One of Mathematics: Analysis and Approaches SL (AA SL), Analysis and Approaches HL (AA HL), Applications and Interpretation SL (AI SL), or Applications and Interpretation HL (AI HL), in the first-assessment 2021 syllabus. A **Paper** and a **Syllabus code** are interpreted within a course.
_Avoid_: “AA” or “AI” alone when the level matters.

**Paper**: An official numbered component of an IB examination. Paper number is not a synonym for calculator policy.

**Exam question**: A real past-paper question with its official wording, marks and markscheme. It remains an exam question when assigned in **Practice**.
_Avoid_: “Practice question” on its own when the item's origin matters.

**Exam appearance**: One sitting, **Course**, **Paper**, and printed question number at which an **Exam question** appeared. A shared SL/HL question can have two appearances without being two stored questions.

**Question part**: A separately labelled, marked part of an **Exam question**. The same question can assess different skills in different parts.

**Syllabus statement**: A curriculum statement identified consistently across the **Courses** that share it; for example, infinite geometric series is statement `SL1.8`. Its **Syllabus code** can vary by course.

**Syllabus code**: The statement's number in a particular **Course**. For example, AA `1.8` and AI HL `1.11` refer to the same **Syllabus statement**.
_Avoid_: “statement ID” for a course's printed number.

**Whole-topic filter**: One Boolean selection on the Questions page. A question matches a topic if any of its tagged parts carries a code in that topic. AND requires the topic, OR puts it in the same “Any of” group as other OR selections, and NOT also excludes questions where it appears as a secondary tag. Subtopics remain independent.

## Practice and Calculator Skills

**Practice**: The learner's study area for **Generated exercises** and, where allowed, **Exam question** fallback and review. The two origins stay distinct.

**Generated exercise**: An original exercise produced for a **Course**, **Practice level**, and numerical case. It is not an **Exam question**, even when designed to assess the same skill.

**Question type**: A specific skill a student can be asked to demonstrate within a **Syllabus statement**, such as solving a quadratic equation. It can have several **Question forms**.

**Question form**: A distinct way to ask a **Question type**, for example by changing the unknown or what is given as a graph, equation or context. New numbers alone are another instance of the same form.
_Avoid_: “Variant” without saying whether the form changed or only the numbers did.

**Practice level**: A difficulty rung in **Practice**, not the SL/HL of a **Course** or a **Paper** number. A fixed band offers a set of rungs without advancing mastery.

**Practice scope**: The **Course** and **Syllabus codes** selected for study, with optional restrictions on the **Question types** to include.

**Calculator Skills**: The standalone library of lessons on specific TI-Nspire CX II-T workflows. Lessons have **Watch**, and **Try** where the relevant calculator workflow can be practised.
_Avoid_: “Scratchpad” or “full emulator” for the lessons.

**Core skill**: One handheld workflow that several **Calculator Skills** lessons use, such as "Analyse a graph" (zeros, intersections, minimum, maximum). The library groups lessons under their core skill so a student has a short list to remember; each lesson is one place to use it. A course has at most 16.
_Avoid_: counting lessons when saying how much a student must remember.

**Calculator level**: How much a student of a **Course** needs a **Calculator Skills** lesson: **Need to know** (the simplest, most general workflow, enough for everything the course can ask), **Nice to know** (a neater or quicker route to something a need-to-know workflow already does) or **Advanced** (saves time or deepens understanding; a student can get by without it). The same lesson can sit at different levels in different courses.
_Avoid_: “level” alone, which also means SL/HL and a **Practice level**; “difficulty”, since a level says how much the lesson is needed, not how hard it is.

**Watch**: The worked problem in a **Calculator Skills** lesson. It states what to find, shows the handheld method and interprets the result.

**Matched practice case**: A distinct original **Try** problem that exercises the same mathematical decision, calculator workflow and interpretation as **Watch**, at the relevant **Course** level.

**Watch player**: The shared **Watch** surface and its controls. A lesson supplies a worked example, chapters, and key presses, not a new player. The same player can also open from eligible **Practice**.

**Calculator framing**: **Full calculator** shows the handset and its keys. **Screen only** crops to its LCD. Both are distinct from **Fullscreen**, which expands the entire player.

**Captions (CC)**: On-screen text of the spoken guidance. Captions can be shown or hidden without resizing the calculator; they are not the key-press trail or notes.

**Playback pacing**: The control for the time between spoken steps. It changes the **Teaching hold**, not the speed or pitch of a recording.

**Teaching hold**: The part after a spoken step where the learner can see the calculator actions, read the result or follow along.

**Try**: The independent exercise in a **Calculator Skills** lesson.

**Scratchpad**: The blank calculator a student operates themselves. It is neither worked help nor the **Try** exercise from a **Calculator Skills** lesson.

## Explainers Alpha

**Explainer**: A course-filtered syllabus lesson built from a sequence of timed teaching beats: concept, worked example, independent attempt, explicit solution reveal and, when useful, a calculator check. It is separate from Practice and the Calculator Skills device lessons.

**Teaching beat**: An individually identifiable scene whose board work, exact caption/voice line and viewing hold stay separate. Audio is optional until the supplied takes are measured and checked.

## Question Dissector (Alpha)

**Question Dissector**: The section where a student takes a question apart without solving it: what it is about, and where to start. Questions are **Exam questions** or **Generated exercises**, always labelled as one or the other. It never shows working, a substituted formula, an answer or the markscheme. See the [need and scope](docs/question-dissector.md).
_Avoid_: “hints”, “worked answer” or “solver” for anything in this section.

**Recognition**: Naming what a question assesses from its wording and figures alone, before any mathematics is done. The answer is checked against the reviewed tags: per **Question part** for an **Exam question**, per exercise for a **Generated exercise**.

**Recognition depth**: How far the student drills down on one question, always starting from the top: 1 topic, 2 **Syllabus statement**, 3 skill, 4 **Start-point**. Depth 3 asks the topic, then the statement, then the skill. The student chooses it; it is not earned, is not recorded, and is not a **Practice level**.
_Avoid_: “level” on its own for a recognition depth.

**Response demand**: What the student must do in this printed part, such as read a value, evaluate, model, establish, construct or justify. The mark total is a cue, not a rule for how much to write.

**Response evidence**: A source-checked teaching paraphrase of what earns marks in an exact **Question part**. Shown only after a reviewed decision, without the numerical answer or worked solution. See the [teaching and evidence contract](docs/dissector-teaching-contract.md).

**Recognition credit**: What a correctly recognised **Question part** adds to the mastery rank in **Practice** of the **Syllabus statements** the student's answers showed (the one named, or the home of the skill or rule chosen), and only when no step was answered with help. It counts only below rank 3 and is never an attempt; above that only marked answers in Practice move the rank. A statement at rank 3 or above loses its topic and statement steps in the **Question Dissector**.
_Avoid_: “exp” or “points” in student-facing text.

**Walk-through**: The default way through the **Question Dissector**: for each **Question part**, in printed order, what its **Signal words** tell you, then one first move (its **Start-point** rule, or its skill). A **Generated exercise** with a **Reading route** is asked that route's decisions instead. It never asks for a topic or a **Syllabus statement**. Not a worked solution.

**Reading route**: An authored list of two or three decisions for one kind of **Generated exercise**, asked by the **Walk-through** in place of the skill step: Notice (what the wording or figure tells you), Choose (a valid first move), and Check where a limit or an earlier result matters. It holds no value from any exercise. A pilot; see the [need and scope](docs/question-dissector.md#reading-routes-pilot).
_Avoid_: “hint sequence” or “solution steps”; a route stops before any working.

**Quick-fire**: Recognition depths 1–2. The topic, and at depth 2 then the statement, of a question's opening.

**Dissection**: Recognition depths 3–4. The **Question parts** of one **Exam question**, in printed order, including parts that assess more than one skill: every part, or only each **Big part** when the student chooses that; a **Generated exercise** is dissected as one piece. A dissection never starts in the middle of a question. Where a calculator is allowed it can also ask which **Calculator Skills** lesson goes with the part's **Syllabus statement**.

**Student wording**: The short classroom title a **Syllabus statement** or skill is offered under in the Question Dissector, such as "Compound interest and depreciation". It does not replace the syllabus title, which is shown with the answer and used everywhere else.
_Avoid_: “plain title” or “simplified syllabus”; nothing in the syllabus is changed.

**Big part**: A **Question part** worth 4 marks or more. A **Dissection** asks each one for its **Plan**, and can be limited to big parts.

**Signal words**: Wording printed in an **Exam question** that tells the student something before any mathematics is done: tied to a skill ("given that" for conditional probability) or a command term ("hence", "exact"). Found in the **Question text**; the Question Dissector quotes them and asks what they mean.

**Question text**: The words of an **Exam question** read from its images by OCR, split into the opening and each **Question part**. It is used to find wording, and on a question's archive page its readable lines lie invisibly over the image so the words can be selected, copied and read aloud. The image is always what the student sees.
_Avoid_: “transcript”; nobody has proofread it.

**Plan**: What a **Big part** needs done, in order, in words: its method line from the reviewed tags. It names the moves and stops before any of them is carried out.
_Avoid_: “hint”, “first step” or “solution outline”; a plan has no working and no answer.

**Start-point**: The rule or formula a part calls for, together with what the part must give for that rule to fit (two sides and the included angle, so the cosine rule). It stops before any value is substituted. Where the part's markscheme has been read, the rules it accepts as a start decide the answer, and its first credited step is shown in words after the student answers.
_Avoid_: “first step”, which suggests a line of working.

**Learned selection**: The **Syllabus codes** a student has ticked in the Question Dissector as covered so far. A question is used only if everything it is tagged with is inside the selection. It is separate from the **Practice scope**, which is what the student is studying now.
