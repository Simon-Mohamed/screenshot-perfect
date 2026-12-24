import { runCode } from "./day-2-run";
import { CookieJar, HOST, runAjaxOnPage, runCookies, timeLines } from "./day-6-net";

/**
 * Every Day 6 code panel is an entry here. Its output is never typed by hand: `run6` really runs it
 * (plain JS, an XMLHttpRequest against the practice server, or document.cookie on a cookie jar).
 */
export type Kind = "js" | "ajax" | "cookie";
export interface Demo6 {
  kind: Kind;
  code: string;
  /** The page an `ajax` demo works on. */
  html?: string;
}

const POSTS = `${HOST}/posts`;
const TABLE = `<table id="tbl"><tr><th>id</th><th>title</th></tr></table>`;

export const DEMOS6 = {
  /* ───── 01 sync vs async ───── */
  "async-timer": {
    kind: "ajax",
    html: `<p id="myP">Waiting for JavaScript…</p>`,
    code: `var p = document.getElementById("myP");

setTimeout(function () {
  p.innerText = "This text is from js";
}, 10000);

p.style.color = "yellow";`,
  },
  "order-timer": {
    kind: "ajax",
    code: `console.log("A");
setTimeout(function () {
  console.log("B");
}, 0);
console.log("C");`,
  },

  /* ───── 02 XML and JSON ───── */
  "xml-read": {
    kind: "js",
    code: `var xml = "<employee><id>1</id><name>ali</name><salary>20000</salary></employee>";
var doc = new DOMParser().parseFromString(xml, "text/xml");
console.log(doc.getElementsByTagName("name")[0].textContent);
console.log(typeof doc.getElementsByTagName("salary")[0].textContent);`,
  },
  "json-roundtrip": {
    kind: "js",
    code: `var employee = { id: 1, name: "ali", salary: 20000 };

var data = JSON.stringify(employee);
console.log(data);
console.log(typeof data);

console.log(JSON.parse(data).name);`,
  },
  "json-lost": {
    kind: "js",
    code: `var item = {
  id: 1,
  tags: ["a", "b"],
  active: true,
  note: null,
  secret: undefined,
  hello: function () {},
  when: new Date(0)
};
console.log(JSON.stringify(item));`,
  },
  "json-copy": {
    kind: "js",
    code: `var a = { n: 1, list: [1, 2] };
var b = JSON.parse(JSON.stringify(a));
b.list.push(3);
console.log(a.list.length, b.list.length);
console.log(a === b);`,
  },

  /* ───── 04 Ajax ───── */
  "xhr-basic": {
    kind: "ajax",
    code: `var xhr = new XMLHttpRequest();
xhr.open("GET", "${POSTS}");
xhr.send();

xhr.onreadystatechange = function () {
  if (xhr.readyState == 4) {
    if (xhr.status == 200) {
      console.log(JSON.parse(xhr.response));
    }
  }
};`,
  },
  "xhr-states": {
    kind: "ajax",
    code: `var xhr = new XMLHttpRequest();
xhr.onreadystatechange = function () {
  console.log("readyState", xhr.readyState, "status", xhr.status);
};
xhr.open("GET", "${POSTS}/1");
xhr.send();`,
  },
  "xhr-onload": {
    kind: "ajax",
    html: TABLE,
    code: `var tbl = document.getElementById("tbl");

var xhr = new XMLHttpRequest();
xhr.open("GET", "${POSTS}");
xhr.send();

xhr.onload = function () {
  if (xhr.status == 200) {
    var data = JSON.parse(xhr.response);
    var row;
    data.forEach(function (post) {
      row = \`
        <tr>
          <td>\${post.id}</td>
          <td>\${post.title}</td>
        </tr>\`;
      tbl.insertAdjacentHTML("beforeend", row);
    });
  }
};`,
  },
  "get-post": {
    kind: "ajax",
    code: `function getPost(postId) {
  var request = new XMLHttpRequest();
  request.open("GET", \`${POSTS}/\${postId}\`);
  request.send();

  request.onload = function () {
    var post = JSON.parse(request.response);
    console.log(post.title);
  };
}

getPost(1);
getPost(2);`,
  },
  "xhr-parse": {
    kind: "ajax",
    code: `var xhr = new XMLHttpRequest();
xhr.open("GET", "${POSTS}/1");
xhr.send();

xhr.onload = function () {
  console.log(typeof xhr.response);
  var post = JSON.parse(xhr.response);
  console.log(typeof post);
  console.log(post.title);
};`,
  },
  "row-template": {
    kind: "js",
    code: `var post = { id: 1, title: "sunt aut facere repellat" };

var row = \`<tr><td>\${post.id}</td><td>\${post.title}</td></tr>\`;
console.log(row);`,
  },
  "order-xhr": {
    kind: "ajax",
    code: `console.log("1: before");

var xhr = new XMLHttpRequest();
xhr.open("GET", "${POSTS}/1");
xhr.onload = function () {
  console.log("3: response for post", JSON.parse(xhr.response).id);
};
xhr.send();

console.log("2: after send");`,
  },
  "status-404": {
    kind: "ajax",
    code: `var xhr = new XMLHttpRequest();
xhr.open("GET", "${POSTS}/99");
xhr.send();

xhr.onload = function () {
  if (xhr.status == 200) {
    console.log("post:", JSON.parse(xhr.response).title);
  } else {
    console.log("Server said", xhr.status, xhr.statusText);
  }
};`,
  },
  "xhr-offline": {
    kind: "ajax",
    code: `var xhr = new XMLHttpRequest();
xhr.open("GET", "${HOST}/offline");
xhr.send();

xhr.onload = function () {
  console.log("loaded", xhr.status);
};
xhr.onerror = function () {
  console.log("network error, status", xhr.status);
};`,
  },
  "xhr-badjson": {
    kind: "ajax",
    code: `var xhr = new XMLHttpRequest();
xhr.open("GET", "${HOST}/page");
xhr.send();

xhr.onload = function () {
  try {
    var data = JSON.parse(xhr.response);
    console.log(data);
  } catch (e) {
    console.log(e.name, "- the server did not send JSON");
  }
};`,
  },
  "xhr-safe": {
    kind: "ajax",
    html: TABLE,
    code: `var tbl = document.getElementById("tbl");
var xhr = new XMLHttpRequest();
xhr.open("GET", "${POSTS}");
xhr.send();

xhr.onload = function () {
  if (xhr.status != 200) {
    console.log("Server said", xhr.status);
    return;
  }
  try {
    var data = JSON.parse(xhr.response);
    data.forEach(function (post) {
      tbl.insertAdjacentHTML("beforeend",
        "<tr><td>" + post.id + "</td><td>" + post.title + "</td></tr>");
    });
    console.log(data.length, "posts shown");
  } catch (e) {
    console.log("Bad data:", e.name);
  }
};
xhr.onerror = function () {
  console.log("Network problem");
};`,
  },

  /* ───── 05 cookies ───── */
  "ck-session": {
    kind: "cookie",
    code: `document.cookie = "theme=dark";
console.log(document.cookie);`,
  },
  "ck-two": {
    kind: "cookie",
    code: `document.cookie = "theme=dark";
document.cookie = "favLang=en";
console.log(document.cookie);`,
  },
  "ck-persistent": {
    kind: "cookie",
    code: `var date = new Date();
date.setDate(date.getDate() + 30);
console.log(date.toUTCString());

document.cookie = "theme=dark; expires=" + date;
document.cookie = "favLang=en";
console.log(document.cookie);`,
  },
  "ck-read": {
    kind: "cookie",
    code: `document.cookie = "theme=dark";
document.cookie = "favLang=en";

console.log(document.cookie.split(";"));
console.log(document.cookie.split(";")[1].split("=")[1]);`,
  },
  "ck-getcookie": {
    kind: "cookie",
    code: `document.cookie = "theme=dark";
document.cookie = "favLang=en";

function getCookie(name) {
  var pairs = document.cookie.split("; ");
  for (var i = 0; i < pairs.length; i++) {
    var kv = pairs[i].split("=");
    if (kv[0] === name) {
      return kv[1];
    }
  }
  return null;
}

console.log(getCookie("favLang"));
console.log(getCookie("missing"));`,
  },
  "ck-delete": {
    kind: "cookie",
    code: `document.cookie = "favLang=en";
document.cookie = "theme=dark";
console.log(document.cookie);

var date2 = new Date();
date2.setDate(date2.getDate() - 1);

document.cookie = "favLang=;expires=" + date2;
document.cookie = "theme=;expires=" + date2;
console.log("[" + document.cookie + "]");`,
  },

  /* ───── 06 errors ───── */
  "err-stop": {
    kind: "js",
    code: `var user = null;
console.log("Line 1");
console.log(user.name);
console.log("Line 3");`,
  },
  "try-const": {
    kind: "js",
    code: `try {
  const x = 5;
  x = 10;

  var y = 15;
  console.log(y);
} catch (error) {
  console.log(error.name + ": " + error.message);
} finally {
  console.log("Finally");
}
console.log("line");`,
  },
  "try-ok": {
    kind: "js",
    code: `try {
  const x = 5;

  var y = 15;
  console.log(y);
} catch (error) {
  console.log(error.name + ": " + error.message);
} finally {
  console.log("Finally");
}
console.log("line");`,
  },
  "err-types": {
    kind: "js",
    code: `function attempt(fn) {
  try {
    fn();
  } catch (e) {
    console.log(e.name + ": " + e.message);
  }
}

attempt(function () { console.log(missing); });
attempt(function () { var u = null; u.name; });
attempt(function () { new Array(-1); });
attempt(function () { JSON.parse("{bad"); });`,
  },
  "throw-div": {
    kind: "js",
    code: `var a = 10;
var b = 0;
console.log(a / b);

try {
  if (b === 0) {
    throw Error("Cannot divide by zero");
  } else {
    console.log(a / b);
  }
} catch (e) {
  console.log(e.message);
}
console.log("hello");`,
  },
  "finally-return": {
    kind: "js",
    code: `function test() {
  try {
    return "from try";
  } finally {
    console.log("finally still runs");
  }
}
console.log(test());`,
  },
  "err-async": {
    kind: "ajax",
    code: `try {
  setTimeout(function () {
    throw Error("too late");
  }, 100);
} catch (e) {
  console.log("caught");
}
console.log("try block finished");`,
  },
} satisfies Record<string, Demo6>;

export type Demo6Id = keyof typeof DEMOS6;

export interface Out6 {
  lines: string[];
  error?: string | undefined;
}

/** Really runs a demo and returns what it prints (the output panel of the slide). */
export function runDemo(d: Demo6, code = d.code): Out6 {
  if (d.kind === "js") {
    const r = runCode(code);
    return { lines: r.out, error: r.error };
  }
  if (d.kind === "cookie") {
    const r = runCookies(code, new CookieJar());
    return { lines: r.out, error: r.error };
  }
  const { run } = runAjaxOnPage(code, d.html ?? "");
  const lines = timeLines(run.events, ["log"]);
  const bad = run.events.find((e) => e.kind === "uncaught");
  return { lines, error: bad?.text };
}

export function run6(id: Demo6Id): Out6 {
  return runDemo(DEMOS6[id]);
}

/** The predict slides. A test checks that exactly one option equals what the demo really prints. */
export interface Predict6Spec {
  options: string[];
  why: string;
}
export const PREDICTS6: Partial<Record<Demo6Id, Predict6Spec>> = {
  "order-timer": {
    options: ["A · C · B", "A · B · C", "C · A · B", "B · A · C"],
    why: "Even with 0 ms, the callback waits until the current code has finished. The browser runs it after A and C, never in the middle.",
  },
  "order-xhr": {
    options: [
      "1: before · 3: response for post 1 · 2: after send",
      "1: before · 2: after send · 3: response for post 1",
      "2: after send · 1: before · 3: response for post 1",
      "3: response for post 1 · 1: before · 2: after send",
    ],
    why: "send() does not wait. The script finishes first (lines 1 and 2). The response callback only runs half a second later.",
  },
  "try-const": {
    options: [
      "15 · Finally · line",
      "TypeError: Assignment to constant variable. · Finally · line",
      "TypeError: Assignment to constant variable. · line",
      "TypeError: Assignment to constant variable. · 15 · Finally · line",
    ],
    why: "x = 10 throws, so lines 5 and 6 never run and control jumps to catch. finally always runs, and because the error was caught the last line runs too.",
  },
  "ck-delete": {
    options: [
      "favLang=en; theme=dark · []",
      "favLang=en; theme=dark · favLang=en; theme=dark",
      "favLang=en · []",
      "[] · []",
    ],
    why: "Setting a cookie with an expiry date in the past tells the browser to remove it, so the second print is an empty string between the brackets.",
  },
  "finally-return": {
    options: [
      "from try · finally still runs",
      "finally still runs · from try",
      "finally still runs",
      "from try",
    ],
    why: "return in try does not skip finally. The finally block runs just before the function really returns, so its log comes first.",
  },
};
