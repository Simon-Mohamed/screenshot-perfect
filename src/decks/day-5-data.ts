/**
 * Every code panel of Day 5. `src/test/day-5.test.ts` runs each demo for real (a jsdom page, a virtual
 * clock for timers, a fresh window for globals) and requires the printed lines to equal `out`.
 */
export interface Demo5 {
  kind?: "page" | "global" | "timers";
  /** HTML loaded into the page before the code runs. */
  html?: string;
  code: string;
  /** Scripted user actions performed after the code ran: "click #btn", "type #name Hi", "change #name". */
  actions?: string[];
  out: string[];
}

/** Pages the demos work on (also shown on the slides, so the code and the page can be read together). */
export const PAGES = {
  doc: `<h1 id="title">Day 5 Menu</h1>
<img id="logo" src="imgs/coffee.png" alt="Coffee">
<form id="order"><input type="text" name="user"></form>
<p id="p1">Hello <b>from</b> HTML</p>
<p class="note">Second paragraph</p>
<a href="https://youtube.com">YouTube</a>
<a href="https://facebook.com">Facebook</a>`,
  todo: `<ul id="todo">
  <li>Write notes</li>
</ul>`,
  box: `<div id="box"></div>`,
  adjacent: `<div id="box"><p>Middle</p></div>`,
  events: `<button id="btn">Click me</button>
<a id="link" href="https://iti.example/next">Next page</a>
<input id="name" type="text">`,
  prop: `<div id="div"><p id="p"><a id="link" href="https://iti.example/next">Link</a></p></div>`,
  nav: `<ul id="main-nav">
  <li class="nav-link">Home</li>
  <li class="nav-link active">About</li>
  <li class="nav-link">Contact</li>
</ul>`,
  style: `<div id="card" class="card big">Card</div>`,
  table: `<input id="st" type="text" placeholder="Student name">
<button id="add">Add</button>
<table>
  <tbody id="rows"></tbody>
</table>`,
} as const;

export const DEMOS5 = {
  // ───── Part 02 · document shortcuts, content, collections
  "doc-props": {
    html: PAGES.doc,
    code: `console.log(document.title);
console.log(document.body.children.length);
console.log(document.forms.length);
console.log(document.images.length);
console.log(document.links.length);
console.log(document.links[1].href);`,
    out: ["ITI Menu", "7", "1", "1", "2", "https://facebook.com/"],
  },
  "content-read": {
    html: PAGES.doc,
    code: `var p = document.getElementById("p1");

console.log(p.innerHTML);
console.log(p.innerText);
console.log(p.textContent);`,
    out: ["Hello <b>from</b> HTML", "Hello from HTML", "Hello from HTML"],
  },
  "content-write": {
    html: PAGES.doc,
    code: `var a = document.getElementById("p1");
var b = document.querySelector(".note");

a.innerText = "<mark>From JS</mark>";
b.innerHTML = "<mark>From JS</mark>";

console.log(a.innerHTML);
console.log(b.innerHTML);
console.log(a.children.length);
console.log(b.children.length);`,
    out: ["&lt;mark&gt;From JS&lt;/mark&gt;", "<mark>From JS</mark>", "0", "1"],
  },
  collections: {
    html: PAGES.doc,
    code: `var byTag = document.getElementsByTagName("p");
var byQuery = document.querySelectorAll("p");

console.log(typeof byTag.forEach);
console.log(typeof byQuery.forEach);

byQuery.forEach(function (p) {
    console.log(p.textContent);
});`,
    out: ["undefined", "function", "Hello from HTML", "Second paragraph"],
  },
  "live-collection": {
    html: `<ul id="menu">
  <li class="item">Tea</li>
  <li class="item">Coffee</li>
</ul>`,
    code: `var live = document.getElementsByClassName("item");
var snapshot = document.querySelectorAll(".item");

var li = document.createElement("li");
li.className = "item";
li.textContent = "Juice";
document.getElementById("menu").appendChild(li);

console.log(live.length);
console.log(snapshot.length);`,
    out: ["3", "2"],
  },

  // ───── Part 03 · attributes
  "attr-dot": {
    html: PAGES.doc,
    code: `var img = document.images[0];

console.log(img.alt);
console.log(img["alt"]);

img.alt = "Coffee cup";
console.log(img.alt);

console.log(img.src);
console.log(img.getAttribute("src"));`,
    out: [
      "Coffee",
      "Coffee",
      "Coffee cup",
      "https://iti.example/app/imgs/coffee.png",
      "imgs/coffee.png",
    ],
  },
  "attr-methods": {
    html: PAGES.doc,
    code: `var img = document.images[0];

img.setAttribute("alt", "coffee image");
console.log(img.getAttribute("alt"));
console.log(img.hasAttribute("src"));
console.log(img.hasAttributes());
console.log(img.attributes.length);`,
    out: ["coffee image", "true", "true", "3"],
  },
  "attr-remove": {
    html: PAGES.doc,
    code: `var img = document.images[0];

console.log(img.hasAttribute("alt"));
img.removeAttribute("alt");
console.log(img.hasAttribute("alt"));
console.log(img.getAttribute("alt"));
console.log(img.attributes.length);`,
    out: ["true", "false", "null", "2"],
  },

  // ───── Part 04 · creating elements
  "create-basic": {
    html: PAGES.todo,
    code: `var list = document.getElementById("todo");
var li = document.createElement("li");

li.innerText = "Buy tea";
console.log(list.children.length);

list.appendChild(li);
console.log(list.children.length);`,
    out: ["1", "2"],
  },
  "create-text": {
    html: PAGES.box,
    code: `var box = document.getElementById("box");

var note = document.createElement("p");
var text = document.createTextNode("Created in memory");
note.appendChild(text);

var mark = document.createElement("mark");
mark.textContent = "new";

box.append(note, mark);
console.log(box.innerHTML);`,
    out: ["<p>Created in memory</p><mark>new</mark>"],
  },
  "append-vs": {
    html: PAGES.box,
    code: `var box = document.getElementById("box");
var b = document.createElement("b");
var i = document.createElement("i");

console.log(box.appendChild(b) === b);
console.log(box.append(i, " and text"));
console.log(box.innerHTML);`,
    out: ["true", "undefined", "<b></b><i></i> and text"],
  },
  adjacent: {
    html: PAGES.adjacent,
    code: `var box = document.getElementById("box");

var tag = document.createElement("h3");
tag.textContent = "element";

box.insertAdjacentElement("afterbegin", tag);
box.insertAdjacentHTML("beforeend", "<mark>html</mark>");
box.insertAdjacentText("beforeend", "<mark>text</mark>");

console.log(box.innerHTML);`,
    out: ["<h3>element</h3><p>Middle</p><mark>html</mark>&lt;mark&gt;text&lt;/mark&gt;"],
  },

  // ───── Part 05 · events
  "ev-onclick": {
    html: PAGES.events,
    code: `var btn = document.getElementById("btn");

btn.onclick = function () {
    console.log("Hello");
};

btn.onclick = function () {
    console.log("Hello 2");
};`,
    actions: ["click #btn", "click #btn"],
    out: ["Hello 2", "Hello 2"],
  },
  "ev-listener": {
    html: PAGES.events,
    code: `var btn = document.getElementById("btn");

btn.addEventListener("click", function () {
    console.log("Hello");
});

btn.addEventListener("click", function () {
    console.log("World");
});`,
    actions: ["click #btn"],
    out: ["Hello", "World"],
  },
  "ev-object": {
    html: PAGES.events,
    code: `var btn = document.getElementById("btn");

btn.addEventListener("click", function (e) {
    console.log(e.type);
    console.log(e.target.id);
    console.log(e.target === btn);
});`,
    actions: ["click #btn"],
    out: ["click", "btn", "true"],
  },
  "ev-this": {
    html: PAGES.events,
    code: `var btn = document.getElementById("btn");
var user = { firstName: "Omar" };

btn.addEventListener("click", function () {
    console.log(this.id);
});

btn.addEventListener("click", function () {
    console.log(this.firstName);
}.bind(user));`,
    actions: ["click #btn"],
    out: ["btn", "Omar"],
  },
  "ev-prevent": {
    html: PAGES.events,
    code: `var link = document.getElementById("link");

link.addEventListener("click", function (e) {
    e.preventDefault();
    console.log(e.defaultPrevented);
});`,
    actions: ["click #link"],
    out: ["true"],
  },
  "ev-keyup": {
    html: PAGES.events,
    code: `var input = document.getElementById("name");

input.addEventListener("keyup", function (e) {
    console.log(e.key + " -> " + this.value);
});`,
    actions: ["type #name Hi"],
    out: ["H -> H", "i -> Hi"],
  },
  "ev-remove": {
    html: PAGES.events,
    code: `var btn = document.getElementById("btn");

var once = function () {
    console.log("Hello");
    btn.removeEventListener("click", once);
};

btn.addEventListener("click", once);
btn.addEventListener("click", function () {
    console.log("World");
});`,
    actions: ["click #btn", "click #btn"],
    out: ["Hello", "World", "World"],
  },
  "ev-input-change": {
    html: PAGES.events,
    code: `var input = document.getElementById("name");

input.addEventListener("input", function () {
    console.log("input: " + this.value);
});

input.addEventListener("change", function () {
    console.log("change: " + this.value);
});`,
    actions: ["type #name Hi", "change #name"],
    out: ["input: H", "input: Hi", "change: Hi"],
  },

  "ev-link-plain": {
    html: PAGES.events,
    code: `var link = document.getElementById("link");

link.addEventListener("click", function () {
    console.log("clicked");
});`,
    actions: ["click #link"],
    out: ["clicked"],
  },

  // ───── Part 06 · propagation and delegation
  "prop-bubble": {
    html: PAGES.prop,
    code: `var div = document.getElementById("div");
var p = document.getElementById("p");
var link = document.getElementById("link");

link.addEventListener("click", function () {
    console.log("Link");
});
p.addEventListener("click", function () {
    console.log("Paragraph");
});
div.addEventListener("click", function () {
    console.log("Div");
});`,
    actions: ["click #link"],
    out: ["Link", "Paragraph", "Div"],
  },
  "prop-capture": {
    html: PAGES.prop,
    code: `var div = document.getElementById("div");
var p = document.getElementById("p");
var link = document.getElementById("link");

div.addEventListener("click", function () {
    console.log("Div (capturing)");
}, true);
p.addEventListener("click", function () {
    console.log("Paragraph (bubbling)");
});
link.addEventListener("click", function () {
    console.log("Link (target)");
});`,
    actions: ["click #link"],
    out: ["Div (capturing)", "Link (target)", "Paragraph (bubbling)"],
  },
  "prop-stop": {
    html: PAGES.prop,
    code: `var div = document.getElementById("div");
var p = document.getElementById("p");
var link = document.getElementById("link");

link.addEventListener("click", function () {
    console.log("Link");
});
p.addEventListener("click", function (e) {
    e.stopPropagation();
    console.log("Paragraph");
});
div.addEventListener("click", function () {
    console.log("Div");
});`,
    actions: ["click #link"],
    out: ["Link", "Paragraph"],
  },
  "prop-target": {
    html: PAGES.prop,
    code: `var div = document.getElementById("div");

div.addEventListener("click", function (e) {
    console.log(e.target.id);
    console.log(e.currentTarget.id);
});`,
    actions: ["click #link"],
    out: ["link", "div"],
  },
  "deleg-each": {
    html: PAGES.nav,
    code: `var links = document.querySelectorAll(".nav-link");

links.forEach(function (link) {
    link.addEventListener("click", function (e) {
        var old = document.querySelector(".active");
        if (old) {
            old.classList.remove("active");
        }
        e.target.classList.add("active");
        console.log("active: " + e.target.textContent);
    });
});

console.log(links.length + " listeners");`,
    actions: ["click li:nth-child(3)"],
    out: ["3 listeners", "active: Contact"],
  },
  "deleg-parent": {
    html: PAGES.nav,
    code: `var nav = document.getElementById("main-nav");

nav.addEventListener("click", function (e) {
    if (e.target.classList.contains("nav-link")) {
        var old = document.querySelector(".active");
        if (old) {
            old.classList.remove("active");
        }
        e.target.classList.add("active");
        console.log("active: " + e.target.textContent);
    }
});

console.log("1 listener");`,
    actions: ["click li:nth-child(1)"],
    out: ["1 listener", "active: Home"],
  },

  "table-demo": {
    html: PAGES.table,
    code: `var input = document.getElementById("st");
var rows = document.getElementById("rows");

document.getElementById("add").addEventListener("click", function () {
    var row = "<tr><td>" + input.value + "</td>";
    row += "<td><button>x</button></td></tr>";
    rows.insertAdjacentHTML("beforeend", row);
    input.value = "";
    console.log("rows: " + rows.children.length);
});

rows.addEventListener("click", function (e) {
    if (e.target.tagName === "BUTTON") {
        var tr = e.target.parentNode.parentNode;
        rows.removeChild(tr);
        console.log("rows: " + rows.children.length);
    }
});`,
    actions: [
      "type #st Mona",
      "click #add",
      "type #st Omar",
      "click #add",
      "click td:last-child>button",
    ],
    out: ["rows: 1", "rows: 2", "rows: 1"],
  },

  // ───── Part 07 · style and classes
  "style-prop": {
    html: PAGES.style,
    code: `var div = document.querySelector("div");

div.style.color = "blue";
div.style.backgroundColor = "khaki";

console.log(div.getAttribute("style"));
console.log(div.style.backgroundColor);`,
    out: ["color: blue; background-color: khaki;", "khaki"],
  },
  "style-css-text": {
    html: PAGES.style,
    code: `var div = document.querySelector("div");

div.style.color = "blue";
div.style.cssText = "background-color: khaki; padding: 10px";

console.log(div.getAttribute("style"));`,
    out: ["background-color: khaki; padding: 10px;"],
  },
  "style-set-property": {
    html: PAGES.style,
    code: `var div = document.querySelector("div");

div.style.setProperty("color", "blue");
div.style.setProperty("background-color", "khaki");
console.log(div.style.getPropertyValue("color"));

div.style.removeProperty("color");
console.log(div.getAttribute("style"));`,
    out: ["blue", "background-color: khaki;"],
  },
  "class-name": {
    html: PAGES.style,
    code: `var div = document.querySelector("div");

console.log(div.className);
div.className = "test";
console.log(div.className);`,
    out: ["card big", "test"],
  },
  "class-list": {
    html: PAGES.style,
    code: `var div = document.querySelector("div");

div.classList.add("test");
div.classList.remove("big");
div.classList.toggle("dark");
div.classList.toggle("dark");

console.log(div.className);
console.log(div.classList.contains("test"));
console.log(div.classList.length);`,
    out: ["card test", "true", "2"],
  },

  // ───── Part 08 · BOM
  "bom-global": {
    kind: "global",
    code: `var a = 10;
let b = 20;
function sayHello() {
    console.log("Hello");
}

console.log(a, window.a);
console.log(b, window.b);
console.log(window.sayHello === sayHello);`,
    out: ["10 10", "20 undefined", "true"],
  },
  "bom-window": {
    kind: "global",
    code: `console.log(window.console === console);
console.log(window.window === window);
console.log(window.document === document);
console.log(typeof window.alert);`,
    out: ["true", "true", "true", "function"],
  },
  "timer-timeout": {
    kind: "timers",
    code: `console.log("start");

setTimeout(function () {
    console.log("Hello after 2 seconds");
}, 2000);

console.log("end");`,
    out: ["0s  start", "0s  end", "2s  Hello after 2 seconds"],
  },
  "timer-interval": {
    kind: "timers",
    code: `var i = 0;

var timer = setInterval(function () {
    i++;
    console.log("tick " + i);
    if (i === 3) {
        clearInterval(timer);
    }
}, 1000);`,
    out: ["1s  tick 1", "2s  tick 2", "3s  tick 3"],
  },
} satisfies Record<string, Demo5>;

export type Demo5Id = keyof typeof DEMOS5;
