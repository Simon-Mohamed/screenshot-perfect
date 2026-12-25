/**
 * Day 5 DOM Practice Lab: five hands-on tasks that use only what Day 5 taught (select, read and
 * write content, classes, create elements, events, delegation). The student writes ES5 against a
 * real page; every requirement is graded by a check that loads a FRESH page, runs the student's
 * code, performs scripted user actions (type, click) and then inspects the DOM.
 * Reference solutions live in src/test, never in the bundle.
 */
export type D5Level = 1 | 2 | 3;

export const D5_LEVELS: Record<D5Level, { name: string; short: string; blurb: string }> = {
  1: { name: "Beginner", short: "Level 1", blurb: "Read an input, change the page." },
  2: { name: "Intermediate", short: "Level 2", blurb: "Loop, build elements, validate." },
  3: { name: "Final & Bonus", short: "Level 3", blurb: "Tables, delegation, decision trees." },
};

/** What a check can do: act like a user, then look at the page. */
export interface Probe {
  root: Element;
  src: string;
  q: (sel: string) => Element | null;
  qa: (sel: string) => Element[];
  text: (sel: string) => string;
  type: (sel: string, value: string) => void;
  click: (sel: string) => void;
}

export interface D5Req {
  text: string;
  /** Omit for an "explain it" step the student ticks by hand. */
  check?: (p: Probe) => boolean;
}

export interface D5Task {
  n: number;
  id: string;
  level: D5Level;
  title: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  scenario: string;
  input: string;
  output: string;
  rule: string;
  concepts: string[];
  html: string;
  reqs: D5Req[];
  starter: string;
  hints: [string, string, string];
}

const low = (s: string) => s.trim().toLowerCase();

export const D5_TASKS: D5Task[] = [
  {
    n: 1,
    id: "day-5-lab-01-ready-go",
    level: 1,
    title: "Ready · Steady · Go",
    difficulty: 1,
    scenario:
      "A start-line light. The user types 1, 2 or 3, presses the button, and the matching circle lights up with its word.",
    input: "A number in the box",
    output: "One lit circle and its word",
    rule: "1 = Ready, 2 = Steady, 3 = Go. Anything else: no light and “Pick 1, 2 or 3”.",
    concepts: ["getElementById", "value", "className", "textContent"],
    html:
      '<input type="text" id="num" placeholder="1, 2 or 3"> <button id="go">Light it</button>' +
      '<div class="lights"><span class="light"></span><span class="light"></span><span class="light"></span></div>' +
      '<p id="word"></p>',
    reqs: [
      {
        text: "Typing 2 and clicking the button lights only the middle circle (it gets the class on)",
        check: (p) => {
          p.type("#num", "2");
          p.click("#go");
          const on = p.qa(".light").map((l) => l.classList.contains("on"));
          return on.join() === "false,true,false";
        },
      },
      {
        text: "The word under the lights is Ready, Steady or Go to match",
        check: (p) => {
          const words = ["Ready", "Steady", "Go"];
          return words.every((w, i) => {
            p.type("#num", String(i + 1));
            p.click("#go");
            return p.text("#word").trim() === w;
          });
        },
      },
      {
        text: "A new number replaces the old light (never two lights on at once)",
        check: (p) => {
          p.type("#num", "1");
          p.click("#go");
          p.type("#num", "3");
          p.click("#go");
          return (
            p.qa(".light.on").length === 1 && p.qa(".light")[2]?.classList.contains("on") === true
          );
        },
      },
      {
        text: "Any other input turns every light off and shows “Pick 1, 2 or 3”",
        check: (p) => {
          p.type("#num", "2");
          p.click("#go");
          p.type("#num", "7");
          p.click("#go");
          return p.qa(".light.on").length === 0 && low(p.text("#word")) === "pick 1, 2 or 3";
        },
      },
      { text: "Explain it: why change a class instead of setting a colour from JavaScript?" },
    ],
    starter: `// Ready · Steady · Go
var num = document.getElementById("num");
var go = document.getElementById("go");
var lights = document.getElementsByClassName("light");
var word = document.getElementById("word");

go.addEventListener("click", function () {
  // 1. read the number from num.value
  // 2. switch every circle off (remove the class "on")
  // 3. light the right circle and write its word in #word
});
`,
    hints: [
      "num.value is always a string. Number(num.value) gives you a number you can compare.",
      'lights is a live list: loop over it with a for loop and use lights[i].className = "light" to switch each one off.',
      "The circle for the number n is lights[n - 1]. Keep the three words in an array and use the same index.",
    ],
  },
  {
    n: 2,
    id: "day-5-lab-02-fizzbuzz",
    level: 1,
    title: "Fizz Buzz",
    difficulty: 2,
    scenario:
      "A classic game on a page. The user types a number and presses Check. Your function decides the sentence and the page prints it.",
    input: "A number in the box",
    output: "A sentence in #out",
    rule: "By 3 only = fizz, by 5 only = buzz, by both = fizz buzz, by neither = none.",
    concepts: ["function", "%", "if / else", "textContent"],
    html:
      '<input type="text" id="num" placeholder="a number"> <button id="check">Check</button>' +
      '<p id="out" class="big"></p>',
    reqs: [
      {
        text: "15 prints “fizz buzz”",
        check: (p) => (
          p.type("#num", "15"),
          p.click("#check"),
          low(p.text("#out")) === "fizz buzz"
        ),
      },
      {
        text: "9 prints “fizz” and 10 prints “buzz”",
        check: (p) => {
          p.type("#num", "9");
          p.click("#check");
          const a = low(p.text("#out")) === "fizz";
          p.type("#num", "10");
          p.click("#check");
          return a && low(p.text("#out")) === "buzz";
        },
      },
      {
        text: "7 prints “none”",
        check: (p) => (p.type("#num", "7"), p.click("#check"), low(p.text("#out")) === "none"),
      },
      {
        text: "An empty box prints “Enter a number” (not none)",
        check: (p) => (
          p.type("#num", ""),
          p.click("#check"),
          low(p.text("#out")) === "enter a number"
        ),
      },
      {
        text: "The decision lives in its own function that takes a number and returns the sentence",
        check: (p) => {
          const src = p.src.replace(/\/\/.*$/gm, "");
          return /function\s+\w+\s*\(\s*\w+\s*\)/.test(src) && /return/.test(src);
        },
      },
      { text: "Explain it: why is the % check for “both” done first?" },
    ],
    starter: `// Fizz Buzz
var num = document.getElementById("num");
var check = document.getElementById("check");
var out = document.getElementById("out");

function fizzBuzz(n) {
  // return "fizz buzz", "fizz", "buzz" or "none"
}

check.addEventListener("click", function () {
  // read num.value, call fizzBuzz, show the result in out
});
`,
    hints: [
      "n % 3 === 0 is true when n divides by 3. Build the other test the same way.",
      "Test the 'both' case first, otherwise a number like 15 is caught by the 'by 3' test.",
      'An empty string: if (num.value === "") { … } before you call the function.',
    ],
  },
  {
    n: 3,
    id: "day-5-lab-03-character",
    level: 2,
    title: "Character Game",
    difficulty: 3,
    scenario:
      "Find every place a letter appears in a sentence. Show the positions and mark each matching character right inside the sentence.",
    input: "A sentence and a letter",
    output: "[2, 5, 15] and the matches highlighted",
    rule: "Positions start at 0. “This is javaScript” with “i” gives [2, 5, 15]. Case matters.",
    concepts: ["loop over a string", "createElement", "appendChild", "classList"],
    html:
      '<input type="text" id="text" value="This is javaScript"> <input type="text" id="letter" value="i"> ' +
      '<button id="find">Find</button><p id="preview" class="big"></p><p id="positions"></p>',
    reqs: [
      {
        text: "The positions are printed like [2, 5, 15]",
        check: (p) => (p.click("#find"), p.text("#positions").replace(/\s/g, "") === "[2,5,15]"),
      },
      {
        text: "The sentence is rebuilt in #preview with one span per character",
        check: (p) => (p.click("#find"), p.qa("#preview span").length === 18),
      },
      {
        text: "Only the matching characters get the class hit",
        check: (p) => {
          p.click("#find");
          const spans = p.qa("#preview span");
          return (
            spans
              .map((s, i) => (s.classList.contains("hit") ? i : -1))
              .filter((i) => i >= 0)
              .join() === "2,5,15"
          );
        },
      },
      {
        text: "Searching again starts clean (no spans left over from the last search)",
        check: (p) => {
          p.click("#find");
          p.type("#letter", "s");
          p.click("#find");
          return (
            p.qa("#preview span").length === 18 &&
            p.text("#positions").replace(/\s/g, "") === "[3,6]"
          );
        },
      },
      {
        text: "A letter that is not there prints [] and highlights nothing",
        check: (p) => {
          p.type("#letter", "z");
          p.click("#find");
          return (
            p.text("#positions").replace(/\s/g, "") === "[]" && p.qa("#preview .hit").length === 0
          );
        },
      },
      { text: "Explain it: how is a string like an array when you loop over it?" },
    ],
    starter: `// Character Game
var text = document.getElementById("text");
var letter = document.getElementById("letter");
var find = document.getElementById("find");
var preview = document.getElementById("preview");
var positions = document.getElementById("positions");

find.addEventListener("click", function () {
  var found = [];
  preview.innerHTML = "";          // start clean
  // loop over text.value:
  //   - create a span for the character and append it to preview
  //   - if it equals letter.value: add the class "hit" and remember i in found
  // show found in positions
});
`,
    hints: [
      "for (var i = 0; i < s.length; i++) { s.charAt(i) } visits every character.",
      'document.createElement("span"), then span.textContent = ch, then preview.appendChild(span).',
      'An array prints as 2,5,15. Build the text yourself: "[" + found.join(", ") + "]".',
    ],
  },
  {
    n: 4,
    id: "day-5-lab-04-students",
    level: 3,
    title: "Student Table",
    difficulty: 4,
    scenario:
      "The registrar adds students from a small form. The form checks the data, the table grows, and any row can be removed.",
    input: "Name and age",
    output: "A row with ID, Name, Age and Remove",
    rule: "Both fields are required. Name must be longer than 3 letters. Age must be above 18.",
    concepts: ["validation", "createElement", "event delegation", "e.target"],
    html:
      '<input type="text" id="name" placeholder="Student name"> <span class="err" id="nameErr"></span>' +
      '<input type="text" id="age" placeholder="Age"> <span class="err" id="ageErr"></span>' +
      '<button id="add">Add Student</button>' +
      '<table><thead><tr><th>ID</th><th>Name</th><th>Age</th><th>Actions</th></tr></thead><tbody id="rows"></tbody></table>',
    reqs: [
      {
        text: "A valid student (Mona, 20) adds one row: ID 1, Mona, 20 and a Remove button",
        check: (p) => {
          p.type("#name", "Mona");
          p.type("#age", "20");
          p.click("#add");
          const cells = p.qa("#rows tr td");
          return (
            p.qa("#rows tr").length === 1 &&
            cells[0]?.textContent?.trim() === "1" &&
            cells[1]?.textContent?.trim() === "Mona" &&
            cells[2]?.textContent?.trim() === "20" &&
            /remove/i.test(cells[3]?.textContent ?? "")
          );
        },
      },
      {
        text: "The next student gets ID 2",
        check: (p) => {
          p.type("#name", "Mona");
          p.type("#age", "20");
          p.click("#add");
          p.type("#name", "Karim");
          p.type("#age", "25");
          p.click("#add");
          return (
            p.qa("#rows tr").length === 2 && p.qa("#rows tr td")[4]?.textContent?.trim() === "2"
          );
        },
      },
      {
        text: "Empty fields add nothing and show a message next to each box",
        check: (p) => {
          p.click("#add");
          return (
            p.qa("#rows tr").length === 0 &&
            p.text("#nameErr").trim() !== "" &&
            p.text("#ageErr").trim() !== ""
          );
        },
      },
      {
        text: "A name of 3 letters or fewer, or an age of 18 or less, is rejected with its own message",
        check: (p) => {
          p.type("#name", "Ali");
          p.type("#age", "30");
          p.click("#add");
          const a =
            p.qa("#rows tr").length === 0 &&
            p.text("#nameErr").trim() !== "" &&
            p.text("#ageErr").trim() === "";
          p.type("#name", "Karim");
          p.type("#age", "18");
          p.click("#add");
          return (
            a &&
            p.qa("#rows tr").length === 0 &&
            p.text("#ageErr").trim() !== "" &&
            p.text("#nameErr").trim() === ""
          );
        },
      },
      {
        text: "After a rejected try, a valid one clears the messages",
        check: (p) => {
          p.click("#add");
          p.type("#name", "Mona");
          p.type("#age", "20");
          p.click("#add");
          return (
            p.qa("#rows tr").length === 1 &&
            p.text("#nameErr").trim() === "" &&
            p.text("#ageErr").trim() === ""
          );
        },
      },
      {
        text: "Remove deletes exactly its own row (also for rows added later)",
        check: (p) => {
          p.type("#name", "Mona");
          p.type("#age", "20");
          p.click("#add");
          p.type("#name", "Karim");
          p.type("#age", "25");
          p.click("#add");
          p.click("#rows button");
          const left = p.qa("#rows tr");
          return left.length === 1 && /Karim/.test(left[0]?.textContent ?? "");
        },
      },
      { text: "Explain it: why one click listener on the table body, not one per Remove button?" },
    ],
    starter: `// Student Table
var name = document.getElementById("name");
var age = document.getElementById("age");
var add = document.getElementById("add");
var rows = document.getElementById("rows");
var nameErr = document.getElementById("nameErr");
var ageErr = document.getElementById("ageErr");
var nextId = 1;

add.addEventListener("click", function () {
  // 1. clear both messages
  // 2. validate: required, name longer than 3, age above 18
  // 3. if everything is valid: build a row (tr, four td) and append it to rows
});

rows.addEventListener("click", function (e) {
  // e.target is what was clicked: is it a Remove button? then remove its row
});
`,
    hints: [
      "Keep a flag: var ok = true; set it to false inside each failed check. Only build the row if ok is still true.",
      "tr.appendChild(td) four times, then rows.appendChild(tr). A td's content: td.textContent = value.",
      'Inside the rows listener: if (e.target.tagName === "BUTTON") { e.target.parentNode.parentNode.remove… } think: button → td → tr.',
    ],
  },
  {
    n: 5,
    id: "day-5-lab-05-who-am-i",
    level: 3,
    title: "Who Am I? (bonus)",
    difficulty: 5,
    scenario:
      "A yes / no guessing game. Answer up to three questions and the page names the animal. The whole game is data: a tree you walk with two buttons.",
    input: "Yes / No clicks",
    output: "A question, then an animal",
    rule: "Fly? yes → Wild? (Eagle / Parrot). Fly? no → Under sea? yes → Wild? (Shark / Dolphin), no → Wild? (Lion / Cat).",
    concepts: ["nested objects", "events", "textContent", "disabled"],
    html:
      '<p id="question" class="big"></p><button id="yes">Yes</button> <button id="no">No</button> ' +
      '<button id="restart">Restart</button><p id="answer"></p>',
    reqs: [
      {
        text: "The game starts with “Do you fly?”",
        check: (p) => low(p.text("#question")) === "do you fly?",
      },
      {
        text: "Fly → wild asks “Are you wild?”, and yes / yes ends on Eagle, yes / no on Parrot",
        check: (p) => {
          p.click("#yes");
          const q = low(p.text("#question")) === "are you wild?";
          p.click("#yes");
          const eagle = low(p.text("#answer")).includes("eagle");
          return q && eagle;
        },
      },
      {
        text: "No fly asks “Do you live under sea?”",
        check: (p) => (p.click("#no"), low(p.text("#question")) === "do you live under sea?"),
      },
      {
        text: "All six animals are reachable (Eagle, Parrot, Shark, Dolphin, Lion, Cat)",
        check: (p) => {
          const paths: [string[], string][] = [
            [["yes", "yes"], "eagle"],
            [["yes", "no"], "parrot"],
            [["no", "yes", "yes"], "shark"],
            [["no", "yes", "no"], "dolphin"],
            [["no", "no", "yes"], "lion"],
            [["no", "no", "no"], "cat"],
          ];
          return paths.every(([clicks, animal]) => {
            p.click("#restart");
            clicks.forEach((c) => p.click("#" + c));
            return low(p.text("#answer")).includes(animal);
          });
        },
      },
      {
        text: "When an animal is shown the Yes and No buttons are disabled",
        check: (p) => {
          p.click("#yes");
          p.click("#no");
          return (
            (p.q("#yes") as HTMLButtonElement).disabled &&
            (p.q("#no") as HTMLButtonElement).disabled
          );
        },
      },
      {
        text: "Restart brings back the first question, clears the answer and enables the buttons",
        check: (p) => {
          p.click("#yes");
          p.click("#no");
          p.click("#restart");
          return (
            low(p.text("#question")) === "do you fly?" &&
            p.text("#answer").trim() === "" &&
            !(p.q("#yes") as HTMLButtonElement).disabled
          );
        },
      },
      { text: "Explain it: why is a tree object easier to extend than a pile of if statements?" },
    ],
    starter: `// Who Am I?
var question = document.getElementById("question");
var answer = document.getElementById("answer");
var yes = document.getElementById("yes");
var no = document.getElementById("no");
var restart = document.getElementById("restart");

// The game as data. A question has q, yes and no.
// A leaf is just a string: the animal.
var tree = {
  q: "Do you fly?",
  yes: { q: "Are you wild?", yes: "Eagle", no: "Parrot" }
  // finish the "no" branch
};
var node = tree;

function show() {
  // if node is a string: show it in answer and disable both buttons
  // otherwise: show node.q in question
}

yes.addEventListener("click", function () {
  // node = node.yes; show();
});
// no, restart…
show();
`,
    hints: [
      'typeof node === "string" tells you whether you reached an animal.',
      "Disable a button with yes.disabled = true; enable it again with false.",
      'Restart is node = tree, answer.textContent = "", enable both buttons, then show().',
    ],
  },
];
