/**
 * Every runnable example shown in Day 2. The tests in src/test/day-2.test.ts execute `code`
 * with a captured console and require the printed lines to equal `out`, so slides cannot show
 * a wrong result. Examples are intentionally different from the instructor's live demos.
 * Array results use browser-console style: ['a', 'b'].
 */
export interface Demo {
  code: string;
  out: string[];
  /** The code is expected to throw: the test appends `Name: message` as the final output line. */
  throws?: true;
}

export const DEMOS = {
  // ───── Part 01 · Functions
  "repeat-code": {
    code: `var total1 = 120 + 15;
console.log(total1);

// ... 100 lines later ...

var total2 = 80 + 25;
console.log(total2);`,
    out: ["135", "105"],
  },
  "reuse-function": {
    code: `function addFee(subtotal, fee) {
    console.log(subtotal + fee);
}

addFee(120, 15);
addFee(80, 25);`,
    out: ["135", "105"],
  },
  declaration: {
    code: `function showWelcome() {
    console.log("Welcome to the JavaScript course");
}

showWelcome();
showWelcome();`,
    out: ["Welcome to the JavaScript course", "Welcome to the JavaScript course"],
  },
  parameters: {
    code: `function area(width, height) {
    console.log(width * height);
}

area(4, 5);
area(7, 3);`,
    out: ["20", "21"],
  },
  "missing-args": {
    code: `function area(width, height) {
    console.log(width * height);
}

area(4, 5);
area(6);
area(2, 3, 9);
area();`,
    out: ["20", "NaN", "6", "NaN"],
  },
  "arguments-object": {
    code: `function countArgs() {
    console.log(arguments.length);
}

countArgs(4, 8, 15);
countArgs();`,
    out: ["3", "0"],
  },
  "expression-vs-declaration-a": {
    code: `function sayHi(name) {
    console.log("Hi, " + name);
}

sayHi("Sara");`,
    out: ["Hi, Sara"],
  },
  "expression-vs-declaration-b": {
    code: `var sayHello = function (name) {
    console.log("Hello, " + name);
};

sayHello("Sara");`,
    out: ["Hello, Sara"],
  },
  "no-return": {
    code: `function square(n) {
    var result = n * n;
}

console.log(square(4));`,
    out: ["undefined"],
  },
  "with-return": {
    code: `function square(n) {
    var result = n * n;
    return result;
}

console.log(square(4));`,
    out: ["16"],
  },
  "expression-return": {
    code: `var cube = function (n) {
    return n * n * n;
};

console.log(cube(3));`,
    out: ["27"],
  },
  "higher-order": {
    code: `function runTask(taskName, callback) {
    console.log("Starting " + taskName);
    callback(taskName);
}

function onFinish(name) {
    console.log(name + " finished");
}

runTask("backup", onFinish);`,
    out: ["Starting backup", "backup finished"],
  },
  "callback-inline": {
    code: `runTask("upload", function (name) {
    console.log(name + " failed");
});`,
    out: ["Starting upload", "upload failed"],
  },
  "returns-function": {
    code: `function level1() {
    console.log("level 1");
    return function () {
        console.log("level 2");
        return function () {
            console.log("level 3");
        };
    };
}

level1()()();`,
    out: ["level 1", "level 2", "level 3"],
  },
  "returns-function-steps": {
    code: `var second = level1();
var third = second();
third();`,
    out: ["level 1", "level 2", "level 3"],
  },
  iife: {
    code: `(function () {
    var score = 90;
    console.log("Score: " + score);
})();`,
    out: ["Score: 90"],
  },
  "iife-args": {
    code: `(function (a, b) {
    console.log(a + b);
})(3, 4);`,
    out: ["7"],
  },
  "iife-return": {
    code: `function outer() {
    console.log("outer");
    return (function () {
        console.log("inner");
    })();
}

console.log(outer());`,
    out: ["outer", "inner", "undefined"],
  },
  arrow: {
    code: `var timesTwo = function (n) {
    return n * 2;
};

var timesTwoArrow = (n) => n * 2;

console.log(timesTwo(4));
console.log(timesTwoArrow(4));`,
    out: ["8", "8"],
  },
  "default-undefined": {
    code: `function setVolume(level) {
    if (level === undefined)
        level = 5;
    console.log(level);
}

setVolume();`,
    out: ["5"],
  },
  "default-not": {
    code: `function setVolume(level) {
    if (!level)
        level = 5;
    console.log(level);
}

setVolume();`,
    out: ["5"],
  },
  "default-or": {
    code: `function setVolume(level) {
    level = level || 5;
    console.log(level);
}

setVolume();`,
    out: ["5"],
  },
  "default-es6": {
    code: `function setVolume(level = 5) {
    console.log(level);
}

setVolume();
setVolume(8);`,
    out: ["5", "8"],
  },
  "zero-undefined": {
    code: `function setVolume(level) {
    if (level === undefined)
        level = 5;
    console.log(level);
}

setVolume(0);`,
    out: ["0"],
  },
  "zero-not": {
    code: `function setVolume(level) {
    if (!level)
        level = 5;
    console.log(level);
}

setVolume(0);`,
    out: ["5"],
  },
  "zero-or": {
    code: `function setVolume(level) {
    level = level || 5;
    console.log(level);
}

setVolume(0);`,
    out: ["5"],
  },
  "zero-es6": {
    code: `function setVolume(level = 5) {
    console.log(level);
}

setVolume(0);`,
    out: ["0"],
  },
  "pass-value": {
    code: `function addBonus(points) {
    points = points + 10;
}

var score = 50;
addBonus(score);
console.log(score);`,
    out: ["50"],
  },
  "pass-reference": {
    code: `function addItem(list) {
    list[0] = "Pen";
}

var cart = ["Book", "Mug"];
addItem(cart);
console.log(cart);`,
    out: ["['Pen', 'Mug']"],
  },

  // ───── Part 02 · Strings
  immutable: {
    code: `var word = "Cairo";
word[0] = "K";
console.log(word);

word = "Kairo";
console.log(word);`,
    out: ["Cairo", "Kairo"],
  },
  "str-access": {
    code: `var lang = "JavaScript";

console.log(lang.length);
console.log(lang.charAt(4));
console.log(lang[4]);
console.log(lang.charCodeAt(0));`,
    out: ["10", "S", "S", "74"],
  },
  "str-negative": {
    code: `var lang = "JavaScript";

console.log("[" + lang.charAt(-1) + "]");
console.log(lang.at(-1));
console.log(lang.at(-6));`,
    out: ["[]", "t", "S"],
  },
  "str-search": {
    code: `var lang = "JavaScript";
console.log(lang.indexOf("a"));
console.log(lang.indexOf("Script"));
console.log(lang.lastIndexOf("a"));
console.log(lang.lastIndexOf("a", 2));`,
    out: ["1", "4", "3", "1"],
  },
  "str-slice": {
    code: `var lang = "JavaScript";
console.log(lang.slice(0, 4));
console.log(lang.slice(4));
console.log(lang.slice(-3));
console.log(lang.substring(1, 4));`,
    out: ["Java", "Script", "ipt", "ava"],
  },
  "str-case": {
    code: `var title = "Learn JavaScript";

console.log(title.toUpperCase());
console.log(title.toLowerCase());
console.log(title.includes("Java"));
console.log(title.startsWith("Learn"));
console.log(title.endsWith("script"));`,
    out: ["LEARN JAVASCRIPT", "learn javascript", "true", "true", "false"],
  },
  "str-tostring": {
    code: `var year = 2026;
var text = year.toString();

console.log(typeof text);
console.log(typeof String(true));
console.log(String(null));`,
    out: ["string", "string", "null"],
  },
  "str-concat": {
    code: `var first = "Nour";
var last = "Hassan";

console.log(first.concat(" ", last));
console.log(first);`,
    out: ["Nour Hassan", "Nour"],
  },
  "str-trim": {
    code: `var raw = "   Sara  ";

console.log("[" + raw.trim() + "]");
console.log("[" + raw.trimStart() + "]");
console.log("[" + raw.trimEnd() + "]");`,
    out: ["[Sara]", "[Sara  ]", "[   Sara]"],
  },
  "str-pad": {
    code: `var card = "9876";
var id = "42";

console.log(card.padStart(8, "*"));
console.log(id.padEnd(5, "."));
console.log("123456".padStart(4, "0"));`,
    out: ["****9876", "42...", "123456"],
  },
  "str-repeat": {
    code: `console.log("ab".repeat(3));
console.log("-".repeat(10));`,
    out: ["ababab", "----------"],
  },
  "str-replace": {
    code: `var fruit = "banana";

console.log(fruit.replace("a", "o"));
console.log(fruit.replaceAll("a", "o"));
console.log(fruit);`,
    out: ["bonana", "bonono", "banana"],
  },
  "str-split": {
    code: `var colors = "red,green,blue";

console.log(colors.split(","));
console.log("hey".split(""));`,
    out: ["['red', 'green', 'blue']", "['h', 'e', 'y']"],
  },

  // ───── Part 03 · Arrays
  "arr-intro": {
    code: `var profile = ["Layla", 25, true];
console.log(profile[0]);
profile[1] = 26;
console.log(profile);
console.log(profile.length);`,
    out: ["Layla", "['Layla', 26, true]", "3"],
  },
  "arr-function": {
    code: `var items = ["pen", 3, false, function () {
    console.log("I live inside an array");
}];

items[3]();`,
    out: ["I live inside an array"],
  },
  "arr-ends": {
    code: `var tasks = ["email", "report"];
console.log(tasks.push("call"));
console.log(tasks.unshift("plan"));
console.log(tasks.pop());
console.log(tasks.shift());
console.log(tasks);`,
    out: ["3", "4", "call", "plan", "['email', 'report']"],
  },
  "arr-slice-splice": {
    code: `var nums = [10, 20, 30, 40, 50];

console.log(nums.slice(1, 3));
console.log(nums);

console.log(nums.splice(1, 3));
console.log(nums);`,
    out: ["[20, 30]", "[10, 20, 30, 40, 50]", "[20, 30, 40]", "[10, 50]"],
  },
  "arr-copy": {
    code: `function bumpFirst(list) {
    var copy = list.slice();
    copy[0] = 100;
    return copy;
}

var scores = [10, 20, 30];
var bumped = bumpFirst(scores);
console.log(scores);
console.log(bumped);`,
    out: ["[10, 20, 30]", "[100, 20, 30]"],
  },
  "arr-plus-join": {
    code: `var a = [7, 8];
var b = [9];

console.log(a + b);
console.log(typeof (a + b));
console.log(a.concat(b));
console.log(["2026", "12", "17"].join("-"));`,
    out: ["7,89", "string", "[7, 8, 9]", "2026-12-17"],
  },
  "arr-tools": {
    code: `var colors = ["red", "green", "blue"];
console.log(colors.length);
console.log(colors.indexOf("green"));
console.log(colors.indexOf("pink"));
console.log(colors.at(-1));
colors.reverse();
console.log(colors);`,
    out: ["3", "1", "-1", "blue", "['blue', 'green', 'red']"],
  },
  foreach: {
    code: `var prices = [10, 20, 30];
var result = prices.forEach(function (value, i, array) {
    console.log(i + ": " + value);
});

console.log(result);`,
    out: ["0: 10", "1: 20", "2: 30", "undefined"],
  },
  "foreach-nochange": {
    code: `var prices = [10, 20, 30];

prices.forEach(function (v) {
    v * 2;
});

console.log(prices);`,
    out: ["[10, 20, 30]"],
  },
  map: {
    code: `var prices = [10, 20, 30];

var doubled = prices.map(function (value, i, array) {
    return value * 2;
});

console.log(prices);
console.log(doubled);`,
    out: ["[10, 20, 30]", "[20, 40, 60]"],
  },
  filter: {
    code: `var ages = [12, 25, 17, 30, 8, 18];

var adults = ages.filter(function (value, i, array) {
    return value >= 18;
});

console.log(adults);
console.log(ages);`,
    out: ["[25, 30, 18]", "[12, 25, 17, 30, 8, 18]"],
  },
  sort: {
    code: `var nums = [10, 9, 1, 100, 25];

console.log(nums.sort());
console.log(nums);`,
    out: ["[1, 10, 100, 25, 9]", "[1, 10, 100, 25, 9]"],
  },

  // ───── Added teaching material (accuracy fixes, gaps, exercises)
  "hoist-declaration": {
    code: `console.log(add(2, 3));

function add(a, b) {
    return a + b;
}`,
    out: ["5"],
  },
  "hoist-expression": {
    code: `console.log(add(2, 3));

var add = function (a, b) {
    return a + b;
};`,
    out: ["TypeError: add is not a function"],
    throws: true,
  },
  "return-stops": {
    code: `function demo() {
    console.log("before");
    return 1;
    console.log("after");
}

demo();`,
    out: ["before"],
  },
  "predict-return": {
    code: `function totalPrice(price, tax) {
    price + tax;
}

console.log(totalPrice(100, 15));`,
    out: ["undefined"],
  },
  "extra-call": {
    code: `level1()()()();`,
    out: ["level 1", "level 2", "level 3", "TypeError: level1(...)(...)(...) is not a function"],
    throws: true,
  },
  "iife-private": {
    code: `(function () {
    var secret = 42;
})();

console.log(typeof secret);`,
    out: ["undefined"],
  },
  "default-null": {
    code: `function greet(name = "guest") {
    console.log("Hello, " + name);
}

greet(undefined);
greet(null);`,
    out: ["Hello, guest", "Hello, null"],
  },
  "pass-reassign": {
    code: `function replaceList(list) {
    list = ["new"];
}

var cart = ["Book", "Mug"];
replaceList(cart);
console.log(cart);`,
    out: ["['Book', 'Mug']"],
  },
  "arrow-forms": {
    code: `var square = n => n * n;
var hello = () => "Hello";
var describe = (n) => {
    return n + " squared is " + n * n;
};

console.log(square(4));
console.log(hello());
console.log(describe(3));`,
    out: ["16", "Hello", "3 squared is 9"],
  },
  "str-arraylike": {
    code: `var word = "hey";

console.log(word[0]);
console.log(typeof word.push);`,
    out: ["h", "undefined"],
  },
  "str-range": {
    code: `var lang = "JavaScript";

console.log("[" + lang.charAt(20) + "]");
console.log(lang[20]);`,
    out: ["[]", "undefined"],
  },
  "predict-string": {
    code: `var city = "cairo";
city.toUpperCase();
console.log(city);`,
    out: ["cairo"],
  },
  "fix-string": {
    code: `var city = "cairo";
city = city.toUpperCase();
console.log(city);`,
    out: ["CAIRO"],
  },
  "arr-type": {
    code: `var list = [1, 2];

console.log(typeof list);
console.log(Array.isArray(list));`,
    out: ["object", "true"],
  },
  "arr-splice-insert": {
    code: `var nums = [1, 2, 5];

nums.splice(2, 0, 3, 4);
console.log(nums);`,
    out: ["[1, 2, 3, 4, 5]"],
  },
  "predict-reference": {
    code: `var original = ["a", "b"];
var alias = original;

alias.push("c");
console.log(original);`,
    out: ["['a', 'b', 'c']"],
  },
  "fix-reference": {
    code: `var original = ["a", "b"];
var copy = original.slice();

copy.push("c");
console.log(original);
console.log(copy);`,
    out: ["['a', 'b']", "['a', 'b', 'c']"],
  },
  "sort-numbers": {
    code: `var nums = [10, 9, 1, 100, 25];

nums.sort(function (a, b) {
    return a - b;
});
console.log(nums);`,
    out: ["[1, 9, 10, 25, 100]"],
  },
  "split-reverse-join": {
    code: `var word = "hello";
var reversed = word.split("").reverse().join("");

console.log(reversed);
console.log(word);`,
    out: ["olleh", "hello"],
  },
  "solution-discount": {
    code: `function applyDiscount(price, discount = 0) {
    return price - discount;
}

console.log(applyDiscount(100, 20));
console.log(applyDiscount(50));`,
    out: ["80", "50"],
  },
  "solution-name": {
    code: `function formatName(raw) {
    var name = raw.trim();
    var first = name.charAt(0).toUpperCase();
    var rest = name.slice(1).toLowerCase();
    return first + rest;
}

console.log(formatName("   sARA  "));
console.log(formatName("omar"));`,
    out: ["Sara", "Omar"],
  },
  "solution-scores": {
    code: `var scores = [45, 80, 62, 95, 30];

var passed = scores.filter(function (s) {
    return s >= 50;
});
var curved = passed.map(function (s) {
    return s + 5;
});

console.log(curved);`,
    out: ["[85, 67, 100]"],
  },
} satisfies Record<string, Demo>;

export type DemoId = keyof typeof DEMOS;

/** Expressions (evaluated after `context`) whose results are shown in ledgers. */
export interface StringRow {
  expr: string;
  result: string;
  type: string;
  note?: string;
}

export const STRING_CONTEXT = 'var lang = "JavaScript";';

export const SLICE_ROWS: readonly StringRow[] = [
  { expr: "lang.slice(-3)", result: "ipt", type: "string", note: "negative: counts from the end" },
  { expr: "lang.substring(-3)", result: "JavaScript", type: "string", note: "negative becomes 0" },
  { expr: "lang.slice(-3, -1)", result: "ip", type: "string", note: "end is excluded" },
  { expr: "lang.substring(-3, 3)", result: "Jav", type: "string", note: "-3 becomes 0, so 0 to 3" },
];

export const SUBSTR_ROWS: readonly StringRow[] = [
  {
    expr: "lang.substr(4, 3)",
    result: "Scr",
    type: "string",
    note: "start 4, length 3 (deprecated)",
  },
  { expr: "lang.slice(4, 7)", result: "Scr", type: "string", note: "start 4, end 7" },
  { expr: "lang.substring(4, 7)", result: "Scr", type: "string", note: "start 4, end 7" },
];
