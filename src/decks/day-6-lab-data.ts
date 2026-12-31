/**
 * Day 6 Practice Lab: six hands-on tasks that use only what Day 6 taught (XMLHttpRequest, JSON,
 * status codes, cookies, try / catch, onerror). The student writes ES5; every requirement is graded by
 * really running the code against the classroom server (virtual clock, works offline) or a cookie jar,
 * then inspecting the page, the console and the network timeline. Reference solutions live in
 * src/test, never in the bundle.
 */
import type { NetEvent } from "./day-6-net";
import type { CookieJar } from "./day-6-net";

export type D6Level = 1 | 2 | 3;

export const D6_LEVELS: Record<D6Level, { name: string; short: string; blurb: string }> = {
  1: { name: "Beginner", short: "Level 1", blurb: "One request, one cookie." },
  2: { name: "Intermediate", short: "Level 2", blurb: "Loop over data, read the status." },
  3: { name: "Final & Bonus", short: "Level 3", blurb: "Bad JSON, no network, every outcome." },
};

/** What a check can look at after the student's program has finished running. */
export interface Probe6 {
  root: Element;
  src: string;
  /** console.log lines, in order. */
  logs: string[];
  events: NetEvent[];
  /** Set for cookie tasks. */
  jar?: CookieJar;
  text: (sel: string) => string;
  qa: (sel: string) => Element[];
  /** "GET /posts/1" for every request the code sent. */
  requests: () => string[];
  uncaught: () => boolean;
}

export interface D6Req {
  text: string;
  /** Omit for an "explain it" step the student ticks by hand. */
  check?: (p: Probe6) => boolean;
}

export interface D6Task {
  n: number;
  id: string;
  level: D6Level;
  kind: "ajax" | "cookie";
  title: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  scenario: string;
  input: string;
  output: string;
  rule: string;
  concepts: string[];
  html: string;
  reqs: D6Req[];
  starter: string;
  hints: [string, string, string];
}

const sent = (p: Probe6, line: string) => p.requests().includes(line);

export const D6_TASKS: D6Task[] = [
  {
    n: 1,
    id: "day-6-lab-01-one-post",
    level: 1,
    kind: "ajax",
    title: "Fetch one post",
    difficulty: 1,
    scenario: "A blog card is empty. Ask the server for post 1 and fill the card when it arrives.",
    input: "GET /posts/1",
    output: "The title and the body on the card",
    rule: "The response is text: turn it into an object before you read it.",
    concepts: ["XMLHttpRequest", "onload", "JSON.parse", "textContent"],
    html: '<article><h3 id="title">…</h3><p id="body">…</p></article>',
    reqs: [
      { text: "Sends a GET request to /posts/1", check: (p) => sent(p, "GET /posts/1") },
      {
        text: "The title appears in #title",
        check: (p) => p.text("#title") === "sunt aut facere repellat",
      },
      {
        text: "The body appears in #body",
        check: (p) => p.text("#body") === "quia et suscipit suscipit recusandae",
      },
      { text: "Explain: why does the card stay empty until the callback runs?" },
    ],
    starter: `// 1. create the request
var xhr = new XMLHttpRequest();

// 2. open it: GET /posts/1 on https://jsonplaceholder.typicode.com

// 3. when it loads, parse xhr.response and fill #title and #body

// 4. send it
`,
    hints: [
      'xhr.open("GET", "https://jsonplaceholder.typicode.com/posts/1"); then xhr.send();',
      "xhr.onload = function () { … }: the code inside runs later, when the response is here.",
      "var post = JSON.parse(xhr.response); then post.title and post.body are strings.",
    ],
  },
  {
    n: 2,
    id: "day-6-lab-02-remember-me",
    level: 1,
    kind: "cookie",
    title: "Remember me",
    difficulty: 2,
    scenario: "A greeting that remembers the visitor for a week, then forgets.",
    input: "The name Sara",
    output: "A cookie, and a console greeting that reads it back",
    rule: "A persistent cookie needs an expires date. Dates come from new Date().",
    concepts: ["document.cookie", "expires", "toUTCString", "split"],
    html: "",
    reqs: [
      {
        text: "A cookie username=Sara exists",
        check: (p) => (p.jar?.get() ?? "").split("; ").includes("username=Sara"),
      },
      {
        text: "It is persistent: it expires, it is not a session cookie",
        check: (p) =>
          (p.jar?.list() ?? []).some((c) => c.name === "username" && c.expires !== null),
      },
      {
        text: "The console prints Hello, Sara read from document.cookie",
        check: (p) => p.logs.includes("Hello, Sara"),
      },
      {
        text: "After 8 days the cookie is gone",
        check: (p) => {
          p.jar?.advanceDays(8);
          return !(p.jar?.get() ?? "").includes("username");
        },
      },
    ],
    starter: `// save the name for 7 days
var d = new Date();

// read it back and greet
`,
    hints: [
      "d.setDate(d.getDate() + 7); the cookie string needs ; expires=…",
      'document.cookie = "username=Sara; expires=" + d.toUTCString();',
      'var value = document.cookie.split("=")[1]; then console.log("Hello, " + value);',
    ],
  },
  {
    n: 3,
    id: "day-6-lab-03-posts-table",
    level: 2,
    kind: "ajax",
    title: "Posts table",
    difficulty: 3,
    scenario: "The server sends an array of posts. Turn it into table rows.",
    input: "GET /posts (6 posts)",
    output: "One row per post: id and title",
    rule: "Build each row as a string, then add it to #rows.",
    concepts: ["forEach", "template literal", "insertAdjacentHTML", "arrays"],
    html: '<table><thead><tr><th>#</th><th>Title</th></tr></thead><tbody id="rows"></tbody></table>',
    reqs: [
      { text: "Sends a GET request to /posts", check: (p) => sent(p, "GET /posts") },
      { text: "The table gets 6 rows", check: (p) => p.qa("#rows tr").length === 6 },
      {
        text: "Each row has the id in the first cell and the title in the second",
        check: (p) => {
          const r = p.qa("#rows tr");
          return (
            r.length === 6 &&
            r[0]!.children[0]!.textContent === "1" &&
            r[0]!.children[1]!.textContent === "sunt aut facere repellat" &&
            r[5]!.children[0]!.textContent === "6" &&
            r[5]!.children[1]!.textContent === "dolorem eum magni"
          );
        },
      },
      { text: "Explain: why must the loop be inside onload?" },
    ],
    starter: `var rows = document.getElementById("rows");
var xhr = new XMLHttpRequest();
xhr.open("GET", "https://jsonplaceholder.typicode.com/posts");

xhr.onload = function () {
  // parse, then build one <tr> per post
};

xhr.send();
`,
    hints: [
      "var posts = JSON.parse(xhr.response); posts is an array.",
      "posts.forEach(function (post) { … }) runs the function once per post.",
      'rows.insertAdjacentHTML("beforeend", "<tr><td>" + post.id + "</td><td>" + post.title + "</td></tr>");',
    ],
  },
  {
    n: 4,
    id: "day-6-lab-04-status",
    level: 2,
    kind: "ajax",
    title: "Found or not found",
    difficulty: 3,
    scenario: "Two lookups: post 2 exists, post 99 does not. Tell the user which is which.",
    input: "GET /posts/2 and GET /posts/99",
    output: "The title for 2, the words Post not found for 99",
    rule: "Check xhr.status before you trust the body: 200 is success, 404 is not found.",
    concepts: ["xhr.status", "if / else", "404", "function with parameters"],
    html: '<p id="a"></p><p id="b"></p>',
    reqs: [
      {
        text: "Sends GET /posts/2 and GET /posts/99",
        check: (p) => sent(p, "GET /posts/2") && sent(p, "GET /posts/99"),
      },
      { text: "#a shows the title of post 2", check: (p) => p.text("#a") === "qui est esse" },
      { text: "#b shows Post not found", check: (p) => p.text("#b") === "Post not found" },
      {
        text: "The status code decides it: 404 never reaches JSON.parse",
        check: (p) => !p.uncaught() && p.text("#b") === "Post not found",
      },
    ],
    starter: `function load(id, target) {
  var xhr = new XMLHttpRequest();
  xhr.open("GET", "https://jsonplaceholder.typicode.com/posts/" + id);
  xhr.onload = function () {
    // status 200: show the title; anything else: "Post not found"
  };
  xhr.send();
}

load(2, document.getElementById("a"));
load(99, document.getElementById("b"));
`,
    hints: [
      "Inside onload, compare xhr.status with 200.",
      'if (xhr.status === 200) { … } else { target.textContent = "Post not found"; }',
      "In the success branch: target.textContent = JSON.parse(xhr.response).title;",
    ],
  },
  {
    n: 5,
    id: "day-6-lab-05-bad-json",
    level: 3,
    kind: "ajax",
    title: "When the JSON is broken",
    difficulty: 4,
    scenario: "The /page address returns HTML, not JSON. Your code must survive it.",
    input: "GET /page (an HTML page)",
    output: "The message Bad response on the page and the error name in the console",
    rule: "JSON.parse throws on text that is not JSON. Catch it, report it, and carry on.",
    concepts: ["try / catch / finally", "error.name", "SyntaxError", "JSON.parse"],
    html: '<p id="msg">Loading…</p><p id="end"></p>',
    reqs: [
      { text: "Sends a GET request to /page", check: (p) => sent(p, "GET /page") },
      { text: "No uncaught error: the page does not crash", check: (p) => !p.uncaught() },
      { text: "#msg shows Bad response", check: (p) => p.text("#msg") === "Bad response" },
      {
        text: "The console prints the error name: SyntaxError",
        check: (p) => p.logs.includes("SyntaxError"),
      },
      {
        text: "#end shows Finished, whatever happened",
        check: (p) => p.text("#end") === "Finished",
      },
    ],
    starter: `var msg = document.getElementById("msg");
var end = document.getElementById("end");
var xhr = new XMLHttpRequest();
xhr.open("GET", "https://jsonplaceholder.typicode.com/page");

xhr.onload = function () {
  // try to parse xhr.response; catch the error; finally say Finished
};

xhr.send();
`,
    hints: [
      "Put JSON.parse(xhr.response) inside try { }.",
      "catch (err) { … }: err.name is the kind of error, console.log it.",
      'finally { end.textContent = "Finished"; } runs after try and after catch.',
    ],
  },
  {
    n: 6,
    id: "day-6-lab-06-every-outcome",
    level: 3,
    kind: "ajax",
    title: "Handle every outcome",
    difficulty: 5,
    scenario:
      "One function, three requests: a post that exists, a post that does not, and a server you cannot reach.",
    input: "/posts/1, /posts/99 and /offline",
    output: "Three lines in the list, one per request",
    rule: "Success shows the title. A bad status shows failed: and the code. No network shows failed: network.",
    concepts: ["onload", "onerror", "status", "reusable function"],
    html: '<ul><li id="r1"></li><li id="r2"></li><li id="r3"></li></ul>',
    reqs: [
      {
        text: "Sends all three requests",
        check: (p) =>
          sent(p, "GET /posts/1") && sent(p, "GET /posts/99") && sent(p, "GET /offline"),
      },
      {
        text: "#r1 shows the title of post 1",
        check: (p) => p.text("#r1") === "sunt aut facere repellat",
      },
      { text: "#r2 shows failed: 404", check: (p) => p.text("#r2") === "failed: 404" },
      { text: "#r3 shows failed: network", check: (p) => p.text("#r3") === "failed: network" },
      { text: "Nothing is thrown: no uncaught errors", check: (p) => !p.uncaught() },
      { text: "Explain: which event fires when there is no response at all?" },
    ],
    starter: `function load(path, target) {
  var xhr = new XMLHttpRequest();
  xhr.open("GET", "https://jsonplaceholder.typicode.com" + path);
  // onload: success or a bad status; onerror: no network
  xhr.send();
}

load("/posts/1", document.getElementById("r1"));
load("/posts/99", document.getElementById("r2"));
load("/offline", document.getElementById("r3"));
`,
    hints: [
      "xhr.onload runs when any response arrives, even a 404: check the status inside it.",
      'xhr.onerror = function () { target.textContent = "failed: network"; };',
      'else branch: target.textContent = "failed: " + xhr.status;',
    ],
  },
];
