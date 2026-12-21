/**
 * Every runnable example shown in Day 3. src/test/day-3.test.ts executes `code` (with `html` loaded
 * into a real DOM when given) and requires the printed lines to equal `out`.
 * Examples are intentionally different from the instructor's live demos.
 * Console style: objects {a: 1}, arrays [1, 2], strings quoted only when nested.
 */
export interface Demo {
  code: string;
  out: string[];
  /** HTML body loaded into `document` before the code runs (DOM demos). */
  html?: string;
  /** The code is expected to throw: the test appends `Name: message` as the final output line. */
  throws?: true;
  /** Output is random: the single printed line must be one of these values. */
  random?: string[];
}

/** The page every DOM demo works on. Whitespace matters: it creates text nodes. */
export const PAGE = `<h1 id="title">Menu</h1>
<ul id="menu">
  <li class="item">Tea</li>
  <li class="item special">Coffee</li>
  <li class="item">Juice</li>
</ul>
<a href="/home">Home</a>
<input type="radio" name="size"> Small
<input type="radio" name="size"> Large`;

export const DEMOS = {
  // ───── Part 01 · Objects
  "obj-literal": {
    code: `var cart = {
    owner: "Mona",
    items: ["tea", "sugar"],
    total: 40,
    address: { city: "Cairo", zip: "11511" },
    express: true,
    summary() {
        console.log("Total: " + cart.total);
    }
};
cart.summary();`,
    out: ["Total: 40"],
  },
  "obj-repeat": {
    code: `var car1 = { brand: "Kia", year: 2020 };
var car2 = { brand: "Tesla", year: 2024 };
var car3 = { brand: "Fiat", year: 2018 };

console.log(car3.brand);`,
    out: ["Fiat"],
  },
  "access-dot": {
    code: `var cart = {
    owner: "Mona", total: 40,
    address: { city: "Cairo", zip: "11511" },
    summary() { console.log(cart.total); }
};
console.log(cart.owner);
console.log(cart.address.city);
console.log(cart.summary());`,
    out: ["Mona", "Cairo", "40", "undefined"],
  },
  "access-bracket": {
    code: `var cart = {
    "gift note": "Happy day",
    "2ndAddress": "Giza",
    total: 40
};

console.log(cart["gift note"]);
console.log(cart["2ndAddress"]);
console.log(cart["total"]);`,
    out: ["Happy day", "Giza", "40"],
  },
  "dynamic-key": {
    code: `var cart = { owner: "Mona", total: 40 };
var field = "total";

console.log(cart.field);
console.log(cart[field]);`,
    out: ["undefined", "40"],
  },
  "missing-prop": {
    code: `var cart = { owner: "Mona" };

console.log(cart.coupon);
console.log(cart.address.city);`,
    out: ["undefined", "TypeError: Cannot read properties of undefined (reading 'city')"],
    throws: true,
  },
  "add-edit": {
    code: `var cart = {
    owner: "Mona", total: 40, items: ["tea"]
};

cart.coupon = "SAVE10";
cart["note"] = "no sugar";
cart.total = 35;
cart.items.push("milk");

console.log(cart);`,
    out: ["{owner: 'Mona', total: 35, items: ['tea', 'milk'], coupon: 'SAVE10', note: 'no sugar'}"],
  },
  "add-method": {
    code: `var cart = { owner: "Mona", total: 40 };

cart.print = function () {
    console.log(cart.owner + ": " + cart.total);
};

cart.print();`,
    out: ["Mona: 40"],
  },
  "delete-prop": {
    code: `var cart = {
    owner: "Mona", "gift note": "Happy day", total: 40
};

delete cart["gift note"];

console.log(cart);
console.log(cart["gift note"]);`,
    out: ["{owner: 'Mona', total: 40}", "undefined"],
  },
  "obj-ref": {
    code: `var cart = { owner: "Mona", total: 40 };
var backup = cart;

backup.total = 0;
console.log(cart);`,
    out: ["{owner: 'Mona', total: 0}"],
  },
  "obj-clone": {
    code: `var shop = { address: { city: "Cairo" } };
var clone = structuredClone(shop);

clone.address.city = "Giza";
console.log(shop.address.city);
console.log(clone.address.city);`,
    out: ["Cairo", "Giza"],
  },
  "new-object": {
    code: `var player = new Object();
player.name = "Ziad";
player.score = 10;

console.log(player);`,
    out: ["{name: 'Ziad', score: 10}"],
  },
  "new-object-same": {
    code: `var source = { name: "Ziad" };
var same = new Object(source);

same.score = 10;
console.log(source);
console.log(same === source);`,
    out: ["{name: 'Ziad', score: 10}", "true"],
  },
  factory: {
    code: `function createPlayer(name, score, active) {
    return { name, score, active };
}

var p1 = createPlayer("Ziad", 10, true);
var p2 = createPlayer("Mai", 25, false);

console.log(p1);
console.log(p2);`,
    out: ["{name: 'Ziad', score: 10, active: true}", "{name: 'Mai', score: 25, active: false}"],
  },
  "factory-shared": {
    code: `function createPlayer(name, team) {
    return { name, team };
}

var team = { city: "Cairo" };
var p1 = createPlayer("Ziad", team);
var p2 = createPlayer("Mai", team);

p1.team.city = "Giza";
console.log(p2.team.city);`,
    out: ["Giza"],
  },
  "factory-fixed": {
    code: `function createPlayer(name, team) {
    return { name, team };
}

var team = { city: "Cairo" };
var p1 = createPlayer("Ziad", structuredClone(team));
var p2 = createPlayer("Mai", structuredClone(team));

p1.team.city = "Giza";
console.log(p2.team.city);`,
    out: ["Cairo"],
  },
  "solution-student": {
    code: `function createStudent(name, grade) {
    return { name, grade };
}

var s = createStudent("Lina", 88);
console.log(s);

s.passed = s.grade >= 50;
console.log(s);`,
    out: ["{name: 'Lina', grade: 88}", "{name: 'Lina', grade: 88, passed: true}"],
  },

  // ───── Part 02 · freeze and seal
  freeze: {
    code: `var profile = {
    user: "mona",
    plan: "free",
    posts: 12
};
Object.freeze(profile);
profile.email = "mona@mail.com";
profile.plan = "pro";
delete profile.posts;
console.log(profile);`,
    out: ["{user: 'mona', plan: 'free', posts: 12}"],
  },
  seal: {
    code: `var profile = {
    user: "mona",
    plan: "free",
    posts: 12
};
Object.seal(profile);
profile.email = "mona@mail.com";
profile.plan = "pro";
delete profile.posts;
console.log(profile);`,
    out: ["{user: 'mona', plan: 'pro', posts: 12}"],
  },
  "freeze-shallow": {
    code: `var profile = { user: "mona", prefs: { theme: "light" } };
Object.freeze(profile);

profile.user = "other";
profile.prefs.theme = "dark";

console.log(profile);
console.log(Object.isFrozen(profile));`,
    out: ["{user: 'mona', prefs: {theme: 'dark'}}", "true"],
  },
  "freeze-alias": {
    code: `var profile = { user: "mona" };
Object.freeze(profile);

var other = profile;
other.email = "mona@mail.com";

console.log(other);`,
    out: ["{user: 'mona'}"],
  },
  "freeze-strict": {
    code: `"use strict";
var profile = { user: "mona" };
Object.freeze(profile);

profile.email = "mona@mail.com";`,
    out: ["TypeError: Cannot add property email, object is not extensible"],
    throws: true,
  },
  "predict-seal": {
    code: `var profile = {
    user: "mona",
    plan: "free",
    posts: 12
};
Object.seal(profile);
profile.email = "mona@mail.com";
profile.plan = "pro";
delete profile.posts;
console.log(profile);`,
    out: ["{user: 'mona', plan: 'pro', posts: 12}"],
  },

  // ───── Part 03 · this and constructors
  "this-method": {
    code: `var car = {
    brand: "Kia",
    year: 2020,
    describe() {
        console.log(this.brand + " " + this.year);
        console.log(this === car);
    }
};

car.describe();`,
    out: ["Kia 2020", "true"],
  },
  "this-shared": {
    code: `function introduce() {
    console.log("I am " + this.name);
}

var sara = { name: "Sara", introduce: introduce };
var omar = { name: "Omar", introduce: introduce };

sara.introduce();
omar.introduce();`,
    out: ["I am Sara", "I am Omar"],
  },
  "this-lost": {
    code: `var car = {
    brand: "Kia",
    describe() {
        console.log(this.brand);
    }
};

var detached = car.describe;
detached();`,
    out: ["undefined"],
  },
  constructor: {
    code: `function Car(brand, year) {
    this.brand = brand;
    this.year = year;
}

var car1 = new Car("Kia", 2020);
var car2 = new Car("Fiat", 2018);

console.log(car1);
console.log(car2.brand);`,
    out: ["Car {brand: 'Kia', year: 2020}", "Fiat"],
  },
  "constructor-no-new": {
    code: `function Car(model) {
    this.model = model;
}
var car = Car("Kia");
console.log(car);`,
    out: ["undefined"],
  },
  "constructor-no-new-strict": {
    code: `"use strict";
function Car(model) {
    this.model = model;
}
var car = Car("Kia");`,
    out: ["TypeError: Cannot set properties of undefined (setting 'model')"],
    throws: true,
  },
  class: {
    code: `class Car {
    constructor(brand) {
        this.brand = brand;
    }
    describe() {
        console.log("Car: " + this.brand);
    }
}

var car1 = new Car("Kia");
car1.describe();`,
    out: ["Car: Kia"],
  },
  "solution-player": {
    code: `function Player(name, score) {
    this.name = name;
    this.score = score;
}

var p1 = new Player("Ziad", 10);
var p2 = new Player("Mai", 25);

console.log(p1.name + ": " + p1.score);
console.log(p2.name + ": " + p2.score);`,
    out: ["Ziad: 10", "Mai: 25"],
  },

  // ───── Part 04 · call, apply, bind
  "call-missing": {
    code: `var printer = {
    print(copies, mode) {
        console.log(this.owner, copies, mode);
    }
};
var anna = { owner: "Anna" };

anna.print(2, "color");`,
    out: ["TypeError: anna.print is not a function"],
    throws: true,
  },
  call: {
    code: `var printer = {
    print(copies, mode) {
        console.log(this.owner, copies, mode);
    }
};
var anna = { owner: "Anna" };
var tarek = { owner: "Tarek" };

printer.print.call(anna, 2, "color");
printer.print.call(tarek, 5, "black");`,
    out: ["Anna 2 color", "Tarek 5 black"],
  },
  apply: {
    code: `var printer = {
    print(copies, mode) {
        console.log(this.owner, copies, mode);
    }
};
var anna = { owner: "Anna" };
var tarek = { owner: "Tarek" };

printer.print.apply(anna, [2, "color"]);
printer.print.apply(tarek, [5, "black"]);`,
    out: ["Anna 2 color", "Tarek 5 black"],
  },
  bind: {
    code: `var printer = {
    print(copies, mode) {
        console.log(this.owner, copies, mode);
    }
};
var anna = { owner: "Anna" };
var annaPrint = printer.print.bind(anna, 2, "color");

console.log(typeof annaPrint);
annaPrint();`,
    out: ["function", "Anna 2 color"],
  },
  "apply-max": {
    code: `var scores = [40, 95, 72];

console.log(Math.max.apply(null, scores));`,
    out: ["95"],
  },
  "predict-bind": {
    code: `function greet(greeting) {
    console.log(greeting + ", " + this.name);
}
var sara = { name: "Sara" };

greet.call(sara, "Hi");
greet.bind(sara, "Hey");`,
    out: ["Hi, Sara"],
  },
  "solution-bonus": {
    code: `function showTotal(bonus) {
    console.log(this.name, this.score + bonus);
}
var ziad = { name: "Ziad", score: 10 };
var mai = { name: "Mai", score: 25 };
showTotal.call(ziad, 5);
showTotal.apply(mai, [10]);
var maiPlus3 = showTotal.bind(mai, 3);
maiPlus3();`,
    out: ["Ziad 15", "Mai 35", "Mai 28"],
  },

  // ───── Part 05 · Math
  "math-basic": {
    code: `console.log(Math.max(4, 9, 2));
console.log(Math.min(4, 9, 2));
console.log(Math.max(4, 9, "oops"));
console.log(Math.PI);`,
    out: ["9", "2", "NaN", "3.141592653589793"],
  },
  "math-abs": {
    code: `console.log(Math.abs(-12));
console.log(Math.sqrt(16));
console.log(Math.pow(2, 5));
console.log(2 ** 5);`,
    out: ["12", "4", "32", "32"],
  },
  "math-trig": {
    code: `console.log(Math.sin(0));
console.log(Math.cos(0));
console.log(Math.cos(Math.PI));`,
    out: ["0", "1", "-1"],
  },
  "random-range": {
    code: `var roll = Math.floor(Math.random() * 6) + 1;

console.log(roll >= 1 && roll <= 6);`,
    out: ["true"],
  },
  "solution-random": {
    code: `var colors = ["red", "green", "blue"];
var index = Math.floor(Math.random() * colors.length);

console.log(colors[index]);`,
    out: [],
    random: ["red", "green", "blue"],
  },

  // ───── Part 06 · Date
  "date-create": {
    code: `var a = new Date("2027-05-09T14:45:30");
var b = new Date(2027, 4, 9, 14, 45, 30);

console.log(a.getTime() === b.getTime());
console.log(typeof Date.now());
console.log(String(new Date("not a date")));`,
    out: ["true", "number", "Invalid Date"],
  },
  "date-getters": {
    code: `var d = new Date(2027, 4, 9, 14, 45, 30);

console.log(d.getFullYear());
console.log(d.getMonth());
console.log(d.getDate());
console.log(d.getDay());
console.log(d.getHours());
console.log(d.getMinutes());
console.log(d.getSeconds());`,
    out: ["2027", "4", "9", "0", "14", "45", "30"],
  },
  "date-diff": {
    code: `var start = new Date(2027, 4, 9, 9, 30);
var end = new Date(2027, 4, 9, 10, 0);

console.log(end - start);
console.log((end - start) / 60000);`,
    out: ["1800000", "30"],
  },
  "date-setdate": {
    code: `var d = new Date(2027, 4, 9);

d.setDate(d.getDate() + 25);

console.log(d.getMonth());
console.log(d.getDate());`,
    out: ["5", "3"],
  },
  "predict-date": {
    code: `var d = new Date(2027, 1, 14);

console.log(d.getMonth());`,
    out: ["1"],
  },
  "solution-date": {
    code: `var d = new Date(2027, 11, 25);
d.setDate(d.getDate() + 10);

var month = d.getMonth() + 1;
console.log(d.getFullYear() + "-" + month + "-" + d.getDate());`,
    out: ["2028-1-4"],
  },

  // ───── Part 07 · DOM
  "dom-null": {
    html: "",
    code: `console.log(document.getElementById("title"));`,
    out: ["null"],
  },
  "dom-id": {
    html: PAGE,
    code: `var title = document.getElementById("title");

console.log(title.outerHTML);
console.log(document.getElementById("nope"));`,
    out: ['<h1 id="title">Menu</h1>', "null"],
  },
  "dom-class-tag": {
    html: PAGE,
    code: `var items = document.getElementsByClassName("item");
var links = document.getElementsByTagName("a");

console.log(items.length);
console.log(items[1].textContent);
console.log(links[0].textContent);`,
    out: ["3", "Coffee", "Home"],
  },
  "dom-name": {
    html: PAGE,
    code: `var sizes = document.getElementsByName("size");

console.log(sizes.length);`,
    out: ["2"],
  },
  "dom-query": {
    html: PAGE,
    code: `var first = document.querySelector(".item");
var special = document.querySelector(".special");
var all = document.querySelectorAll(".item");

console.log(first.textContent);
console.log(special.textContent);
console.log(all.length);`,
    out: ["Tea", "Coffee", "3"],
  },
  "dom-parent-sibling": {
    html: PAGE,
    code: `var coffee = document.querySelector(".special");
var before = coffee.previousElementSibling;
var after = coffee.nextElementSibling;

console.log(coffee.parentNode.id);
console.log(before.textContent);
console.log(after.textContent);`,
    out: ["menu", "Tea", "Juice"],
  },
  "dom-first-last": {
    html: PAGE,
    code: `var menu = document.getElementById("menu");

console.log(menu.firstChild.nodeName);
console.log(menu.firstElementChild.textContent);
console.log(menu.lastChild.nodeName);
console.log(menu.lastElementChild.textContent);`,
    out: ["#text", "Tea", "#text", "Juice"],
  },
  "dom-children": {
    html: PAGE,
    code: `var menu = document.getElementById("menu");

console.log(menu.childNodes.length);
console.log(menu.children.length);
console.log(menu.childElementCount);`,
    out: ["7", "3", "3"],
  },
  "predict-firstchild": {
    html: PAGE,
    code: `var menu = document.getElementById("menu");

console.log(menu.firstChild.nodeName);`,
    out: ["#text"],
  },
  "solution-dom": {
    html: PAGE,
    code: `var tea = document.querySelector(".item");

console.log(tea.nextElementSibling.textContent);
console.log(tea.parentNode.id);
console.log(tea.parentNode.childElementCount);`,
    out: ["Coffee", "menu", "3"],
  },
} satisfies Record<string, Demo>;

export type DemoId = keyof typeof DEMOS;

export interface ExprRow {
  expr: string;
  result: string;
  type: string;
  note?: string;
}

/** Rounding family (evaluated by tests). */
export const ROUND_ROWS: readonly ExprRow[] = [
  { expr: "Math.round(7.5)", result: "8", type: "number", note: ".5 rounds up" },
  { expr: "Math.ceil(7.2)", result: "8", type: "number", note: "always up" },
  { expr: "Math.floor(-7.2)", result: "-8", type: "number", note: "down means more negative" },
  { expr: "Math.trunc(-7.2)", result: "-7", type: "number", note: "just cuts the decimals" },
];

/** What each mode allows: verified by evaluating real code in tests. */
export const FREEZE_ROWS = [
  { mode: "normal object", add: true, edit: true, remove: true },
  { mode: "Object.seal", add: false, edit: true, remove: false },
  { mode: "Object.freeze", add: false, edit: false, remove: false },
] as const;
