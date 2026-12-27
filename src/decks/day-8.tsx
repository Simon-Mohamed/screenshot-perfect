import { SlideLayout } from "../presentation/SlideLayout";
import { Lesson } from "../presentation/lesson-kit";
import { slide } from "../presentation/lesson-helpers";
import type { Deck } from "../presentation/types";
import { Quiz, type QuizItem } from "./day-1-ui";
import { SimpleTable, lesson, part } from "./day-7";
import { Lab, Morph, Walk, codeOf, short } from "./day-7-viz";
import {
  ChainFlow,
  Convert,
  PromiseLab,
  SetLab,
  SetOps,
  TimerLoop,
  type LFrame,
} from "./day-8-viz";
import "./day-7.css";
import "./day-8.css";

const q = (id: string, options: string[], why: string): QuizItem => ({
  code: codeOf(id),
  options,
  correct: short(id),
  why,
});

export const QUIZZES8: Record<string, QuizItem[]> = {
  set: [
    q(
      "setTypes",
      [
        "Set(7) {1, '1', true, null, undefined, NaN, NaN}, 7",
        "Set(6) {1, '1', true, null, undefined, NaN}, 6",
        "Set(5) {1, true, null, undefined, NaN}, 5",
        "Set(4) {1, '1', true, null}, 4",
      ],
      "1 and '1' differ in type, and a Set treats NaN as equal to NaN, so only the second NaN is dropped.",
    ),
    q(
      "setDiff",
      [
        "Set(2) {1, 2}, Set(2) {4, 5}",
        "Set(2) {1, 2}, Set(2) {1, 2}",
        "Set(1) {3}, Set(1) {3}",
        "Set(3) {1, 2, 3}, Set(3) {3, 4, 5}",
      ],
      "A − B keeps what only A has. B − A keeps what only B has. The order matters.",
    ),
    q(
      "setUnique",
      [
        "['banana', 'orange', 'apple']",
        "['banana', 'orange', 'apple', 'orange']",
        "Set(3) {'banana', 'orange', 'apple'}",
        "['apple', 'banana', 'orange']",
      ],
      "The Set removes the duplicate, and the spread turns it back into an array in insertion order.",
    ),
  ],
  map: [
    q(
      "mapGet",
      [
        "mona, value2, value2",
        "mona, undefined, value2",
        "mona, undefined, undefined",
        "mona, value2, undefined",
      ],
      "A Map keeps the string 'true' and the boolean true apart.",
    ),
    q(
      "objKeys",
      [
        "{name: 'omar', true: 1}, 1",
        "{name: 'omar', true: 40}, 40",
        "{name: 'omar', true: 1, true: 40}, 40",
        "{name: 'omar'}, undefined",
      ],
      "An object turns every key into a string, so true and 'true' are the same key. The second write wins.",
    ),
    q(
      "mapObjKey",
      ["object, object", "undefined, object", "object, undefined", "undefined, undefined"],
      "An object key is matched by identity. {id: 1} written again is a different object.",
    ),
  ],
  obj: [
    q(
      "keysArr",
      ["['mona', 'ali', 'omar']", "[0, 1, 2]", "['0', '1', '2']", "[]"],
      "Even array indexes come back as strings.",
    ),
    q(
      "entriesMap",
      [
        "[{name: 'omar'}, {age: 20}]",
        "{name: 'omar', age: 20}",
        "[['name', 'omar'], ['age', 20]]",
        "[{key: 'name'}, {key: 'age'}]",
      ],
      "Each pair is rebuilt as a one-property object. The key is computed with [key].",
    ),
    q(
      "assignCopy",
      [
        "{a: 1, b: 30, c: 3, d: 5}, {a: 1, b: 2}, {a: 40, b: 30, c: 3, d: 5}",
        "{a: 1, b: 30, c: 3, d: 5}, {a: 1, b: 30, c: 3, d: 5}, {a: 40, b: 30, c: 3, d: 5}",
        "{a: 1, b: 2, c: 3, d: 5}, {a: 1, b: 2}, {a: 1, b: 2, c: 3, d: 5}",
        "{a: 40, b: 2, c: 3, d: 5}, {a: 1, b: 2}, {a: 40, b: 30, c: 3, d: 5}",
      ],
      "With {} as the target, obj1 is left alone. Later sources win, and in the spread version the last a: 40 wins.",
    ),
    q(
      "forInArr",
      ["mona, ola, ahmed", "0, 1, 2", "1, 2, 3", "name, age"],
      "for...in gives the keys, which for an array are the indexes (as strings).",
    ),
    q(
      "forOfObj",
      ["name, age", "mona, 30", "TypeError", "undefined"],
      "A plain object is not iterable, so for...of throws.",
    ),
  ],
  loop: [
    q(
      "loopOne",
      [
        "start, end, outer, After inner timer, inner",
        "start, outer, inner, After inner timer, end",
        "start, outer, After inner timer, inner, end",
        "start, end, outer, inner, After inner timer",
      ],
      "Timers always wait for the stack to empty. inner is scheduled while outer runs, so it waits until outer finishes.",
    ),
    q(
      "timersOrder",
      [
        "first, second, third, Fourth",
        "Fourth, third, second, first",
        "Fourth, first, second, third",
        "third, second, first, Fourth",
      ],
      "The synchronous line runs first, then timers fire by delay: 0, 500, 1000.",
    ),
    q(
      "heavy",
      [
        "Timer, Heavy task Done, After heavy task",
        "Heavy task Done, After heavy task, Timer",
        "Heavy task Done, Timer, After heavy task",
        "After heavy task, Heavy task Done, Timer",
      ],
      "The 0 ms timer cannot interrupt a busy stack. It waits until the heavy task and everything after it finished.",
    ),
    q(
      "promiseOrder",
      [
        "sync, timeout, promise, end",
        "sync, end, timeout, promise",
        "sync, end, promise, timeout",
        "sync, promise, end, timeout",
      ],
      "After the synchronous code, the microtask (promise) queue is emptied before the next timer.",
    ),
  ],
  promise: [
    q(
      "fetchLog",
      [
        "Promise {<fulfilled>: Response}, function",
        "Promise {<pending>}, function",
        "Response, undefined",
        "undefined, function",
      ],
      "fetch returns a promise immediately, long before the network answers.",
    ),
    q(
      "promiseFail",
      ["it worked!", "it fail!", "undefined", "TypeError"],
      "reject(...) skips .then and goes to .catch.",
    ),
    q(
      "fetchCatch",
      [
        "Country Not found ❌, finally",
        "Country Not found ❌",
        "undefined, finally",
        "finally, Country Not found ❌",
      ],
      "The throw skips the second .then, .catch handles it, and .finally always runs last.",
    ),
    q(
      "promiseNew",
      ["SyntaxError", "TypeError", "undefined", "ReferenceError"],
      "Promise must be called with new.",
    ),
  ],
  async: [
    q(
      "awaitBad",
      ["SyntaxError", "TypeError", "undefined", "ReferenceError"],
      "await is only allowed inside an async function (or at the top of a module).",
    ),
    q(
      "awaitOrder",
      [
        "First, before await, after await, Last",
        "First, before await, Last, after await",
        "First, Last, before await, after await",
        "before await, First, Last, after await",
      ],
      "The function runs until the first await, then pauses. The rest of the program continues, and the function resumes later.",
    ),
    q(
      "asyncReturn",
      ["42, 42", "Promise {<fulfilled>: 42}, 42", "Promise {<pending>}, 42", "42, undefined"],
      "An async function always returns a promise, even when it returns a plain value.",
    ),
  ],
  final: [
    q(
      "setDup",
      [
        "Set(9) {1, 2, 3, 4, 4, 5, 6, 2, 3}",
        "Set(6) {1, 2, 3, 4, 5, 6}",
        "[1, 2, 3, 4, 5, 6]",
        "Set(6) {1, 2, 3, 4, 6, 5}",
      ],
      "A Set keeps each value once, in insertion order.",
    ),
    q(
      "mapObjKey",
      ["object, object", "undefined, object", "object, undefined", "undefined, undefined"],
      "Keys of a Map are matched by identity.",
    ),
    q(
      "objToMap",
      [
        "['name', 'omar'], ['age', 20]",
        "[['name', 'omar'], ['age', 20]], Map(2) {'name' => 'omar', 'age' => 20}",
        "Map(2) {'name' => 'omar', 'age' => 20}",
        "{name: 'omar', age: 20}",
      ],
      "entries gives the pairs, and new Map accepts them.",
    ),
    q(
      "timersNested",
      [
        "first, second, third, Fourth",
        "Fourth, first, second, third",
        "Fourth, third, second, first",
        "first, Fourth, second, third",
      ],
      "Each timer is only created when the previous one runs.",
    ),
    q(
      "promiseOrder",
      [
        "sync, timeout, promise, end",
        "sync, end, timeout, promise",
        "sync, end, promise, timeout",
        "sync, promise, end, timeout",
      ],
      "Promise callbacks (microtasks) run before timers.",
    ),
    q(
      "fetchCatch",
      [
        "Country Not found ❌, finally",
        "Country Not found ❌",
        "undefined, finally",
        "finally, Country Not found ❌",
      ],
      ".catch handles the rejection and .finally always runs.",
    ),
    q(
      "asyncFail",
      ["Egypt", "Country Not found ❌", "TypeError", "undefined"],
      "The throw inside try jumps to catch.",
    ),
  ],
};

const check = (id: string, kicker: string, key: string) =>
  slide(id, "Quick check", (p) => (
    <Lesson {...p} kicker={kicker} title="Predict, then check">
      <div className="d4-quizwrap d7">
        <Quiz items={QUIZZES8[key] ?? []} />
      </div>
    </Lesson>
  ));

/* Event loop frames. The last frame's output is checked against the real run by the tests. */
export const LOOP_ONE: LFrame[] = [
  {
    line: 1,
    stack: ["global"],
    web: [],
    queue: [],
    out: [],
    note: "The program starts: the global code is on the call stack.",
  },
  {
    line: 1,
    stack: ["global", 'log("start")'],
    web: [],
    queue: [],
    out: ["start"],
    note: "A synchronous call. It prints and leaves the stack.",
  },
  {
    line: 2,
    stack: ["global", "setTimeout"],
    web: ["outer · 0 ms"],
    queue: [],
    out: ["start"],
    note: "setTimeout hands the callback to the browser's timer and returns at once.",
  },
  {
    line: 2,
    stack: ["global"],
    web: [],
    queue: ["outer()"],
    out: ["start"],
    note: "0 ms are over, so the callback moves to the queue. It cannot run: the stack is not empty.",
  },
  {
    line: 9,
    stack: ["global", 'log("end")'],
    web: [],
    queue: ["outer()"],
    out: ["start", "end"],
    note: "The global code keeps going: end is printed before any timer callback.",
  },
  {
    line: 9,
    stack: [],
    web: [],
    queue: ["outer()"],
    out: ["start", "end"],
    note: "The stack is empty. Now the event loop takes the first callback from the queue.",
  },
  {
    line: 3,
    stack: ["outer()"],
    web: [],
    queue: [],
    out: ["start", "end", "outer"],
    note: "outer runs and prints.",
  },
  {
    line: 4,
    stack: ["outer()", "setTimeout"],
    web: ["inner · 0 ms"],
    queue: [],
    out: ["start", "end", "outer"],
    note: "Inside outer, another timer is registered.",
  },
  {
    line: 6,
    stack: ["outer()"],
    web: [],
    queue: ["inner()"],
    out: ["start", "end", "outer"],
    note: "inner is ready, but outer is still on the stack, so it waits in the queue.",
  },
  {
    line: 7,
    stack: ["outer()", 'log("After…")'],
    web: [],
    queue: ["inner()"],
    out: ["start", "end", "outer", "After inner timer"],
    note: "outer finishes its own work first.",
  },
  {
    line: 8,
    stack: [],
    web: [],
    queue: ["inner()"],
    out: ["start", "end", "outer", "After inner timer"],
    note: "outer is done. The stack is empty again.",
  },
  {
    line: 5,
    stack: ["inner()"],
    web: [],
    queue: [],
    out: ["start", "end", "outer", "After inner timer", "inner"],
    note: "Finally inner runs.",
  },
];

export const LOOP_ORDER: LFrame[] = [
  { line: 1, stack: ["global"], web: [], queue: [], out: [], note: "The program starts." },
  {
    line: 1,
    stack: ["global", "setTimeout"],
    web: ["first · 1000 ms"],
    queue: [],
    out: [],
    note: "Timer 1: 1000 ms.",
  },
  {
    line: 4,
    stack: ["global", "setTimeout"],
    web: ["first · 1000 ms", "second · 500 ms"],
    queue: [],
    out: [],
    note: "Timer 2: 500 ms. Timers count at the same time, not one after another.",
  },
  {
    line: 7,
    stack: ["global", "setTimeout"],
    web: ["first · 1000 ms", "second · 500 ms", "third · 0 ms"],
    queue: [],
    out: [],
    note: "Timer 3: 0 ms.",
  },
  {
    line: 9,
    stack: ["global"],
    web: ["first · 1000 ms", "second · 500 ms"],
    queue: ["third()"],
    out: [],
    note: "third has expired and waits in the queue.",
  },
  {
    line: 10,
    stack: ["global", 'log("Fourth")'],
    web: ["first · 1000 ms", "second · 500 ms"],
    queue: ["third()"],
    out: ["Fourth"],
    note: "The synchronous line runs first.",
  },
  {
    line: 10,
    stack: [],
    web: ["first · 1000 ms", "second · 500 ms"],
    queue: ["third()"],
    out: ["Fourth"],
    note: "The stack is empty: the event loop runs third.",
  },
  {
    line: 8,
    stack: ["third()"],
    web: ["first · 1000 ms", "second · 500 ms"],
    queue: [],
    out: ["Fourth", "third"],
    note: "third prints.",
  },
  {
    line: 6,
    stack: [],
    web: ["first · 1000 ms"],
    queue: ["second()"],
    out: ["Fourth", "third"],
    note: "After 500 ms, second moves to the queue and runs next.",
  },
  {
    line: 5,
    stack: ["second()"],
    web: ["first · 1000 ms"],
    queue: [],
    out: ["Fourth", "third", "second"],
    note: "second prints.",
  },
  {
    line: 3,
    stack: [],
    web: [],
    queue: ["first()"],
    out: ["Fourth", "third", "second"],
    note: "After 1000 ms, first is ready.",
  },
  {
    line: 2,
    stack: ["first()"],
    web: [],
    queue: [],
    out: ["Fourth", "third", "second", "first"],
    note: "first prints last: the shortest delay fires first, not the first one written.",
  },
];

export const day8Deck: Deck = {
  day: 8,
  title: "JavaScript · Day 8",
  slides: [
    slide("day-8-welcome", "JavaScript · Day 8", (p) => (
      <SlideLayout {...p} theme="red" kicker="Information Technology Institute" cover>
        <div className="cover-content">
          <div className="slide-kicker cover-kicker">Instructor-led training · ITI Menoufia</div>
          <h1 className="slide-title-lg">
            JavaScript
            <br />
            <span className="cover-title-soft">Day 08 · ES6</span>
          </h1>
          <p className="slide-body-lg cover-description">
            Modern JavaScript, part two: Set and Map, the Object helper methods, for...of and
            for...in, and asynchronous JavaScript: the event loop, promises, fetch and async/await.
          </p>
          <div className="cover-status">
            <span className="status-dot" />
            <span className="slide-caption">ECMAScript 6 · Day 2 of 3</span>
          </div>
        </div>
      </SlideLayout>
    )),

    /* ── Part 01 · Set ── */
    part("01", "day-8-part-set", "Set", "A collection that keeps every value only once."),
    lesson(
      "day-8-set-create",
      "Creating a Set",
      "Part 01 · Set",
      "Duplicates disappear",
      <Lab
        tabs={[
          {
            id: "setEmpty",
            label: "empty",
            hot: [1],
            note: (
              <>
                new Set() starts empty. <b>size</b> is a property, not a method.
              </>
            ),
          },
          {
            id: "setDup",
            label: "from an array",
            hot: [1],
            note: <>The duplicates 4, 2 and 3 are dropped. The first occurrence keeps its place.</>,
          },
          {
            id: "setStr",
            label: "from a string",
            hot: [1],
            note: (
              <>A string is iterable: each character is a value. The second l is a duplicate.</>
            ),
          },
          {
            id: "setTypes",
            label: "mixed types",
            hot: [1],
            note: (
              <>1 and "1" are different values. NaN is equal to NaN here, so only one is kept.</>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-8-set-lab",
      "Set in action",
      "Part 01 · Set",
      "Add values and watch the size",
      <SetLab />,
    ),
    lesson(
      "day-8-set-methods",
      "Set methods",
      "Part 01 · Set",
      "has, add, delete, clear, size",
      <Lab
        tabs={[
          { id: "setHas", label: "has", note: <>has answers true or false.</> },
          {
            id: "setAdd",
            label: "add",
            hot: [2, 3],
            note: (
              <>
                add returns the set itself, so calls can be chained. Adding 50 again changes
                nothing.
              </>
            ),
          },
          {
            id: "setDelete",
            label: "delete",
            hot: [2, 3],
            note: (
              <>
                delete returns true when it removed something, false when the value was not there.
              </>
            ),
          },
          { id: "setClear", label: "clear", note: <>clear removes everything.</> },
          { id: "setSize", label: "size", note: <>size counts the values.</> },
        ]}
      />,
    ),
    lesson(
      "day-8-set-unique",
      "Removing duplicates",
      "Part 01 · Set",
      "The classic use: a unique array",
      <Lab
        tabs={[
          {
            id: "setUnique",
            label: "unique array",
            hot: [2],
            note: <>new Set(arr) removes duplicates, and [...set] turns it back into an array.</>,
          },
          {
            id: "setLoop",
            label: "loop over a Set",
            hot: [2, 3],
            note: <>A Set is iterable, so for...of visits its values in insertion order.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-8-set-algebra",
      "Set operations",
      "Part 01 · Set",
      "Union, intersection, difference",
      <SetOps />,
    ),
    lesson(
      "day-8-set-algebra-lab",
      "Set operations in code",
      "Part 01 · Set",
      "New methods, and the old way",
      <Lab
        tabs={[
          {
            id: "setUnion",
            label: "union",
            hot: [3, 4],
            note: <>The new union method, and the older spread version that gives an array.</>,
          },
          {
            id: "setInter",
            label: "intersection",
            hot: [3],
            note: <>Only the values both sets contain.</>,
          },
          {
            id: "setDiff",
            label: "difference",
            hot: [3, 4],
            note: <>Not symmetric: A − B is not B − A.</>,
          },
          {
            id: "setSym",
            label: "symmetric",
            hot: [3],
            note: <>Values in exactly one of the two sets.</>,
          },
        ]}
      />,
    ),
    check("day-8-check-set", "Part 01 · Check", "set"),

    /* ── Part 02 · Map ── */
    part("02", "day-8-part-map", "Map", "Key-value pairs where a key can be anything."),
    lesson(
      "day-8-map-create",
      "Creating a Map",
      "Part 02 · Map",
      "An array of [key, value] pairs",
      <Lab
        tabs={[
          {
            id: "mapBasic",
            label: "create",
            hot: [1, 2, 3, 4],
            note: (
              <>
                Each entry is a [key, value] pair. The keys here are a string, a boolean and an
                object.
              </>
            ),
          },
          {
            id: "mapGet",
            label: "get",
            hot: [5, 6, 7],
            note: (
              <>
                get("true") is undefined: the string "true" and the boolean true are different keys.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-8-map-vs-object",
      "Object keys",
      "Part 02 · Map",
      "An object turns every key into a string",
      <Lab
        tabs={[
          {
            id: "objKeys",
            label: "object",
            hot: [2, 3],
            note: <>true and "true" collide: there is only one key, and the second write wins.</>,
          },
          {
            id: "mapSet",
            label: "Map",
            hot: [5],
            note: <>A Map keeps true and "true" as two separate keys.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-8-map-object-keys",
      "Object as a key",
      "Part 02 · Map",
      "Keys are matched by identity",
      <Lab
        tabs={[
          {
            id: "mapObjKey",
            label: "get with an object",
            hot: [3, 4],
            note: (
              <>
                {"{ id: 1 }"} written again is a different object, so get finds nothing. Keep the
                reference and use it.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-8-map-iterate",
      "Looping over a Map",
      "Part 02 · Map",
      "Each item is a [key, value] pair",
      <Lab
        tabs={[
          {
            id: "mapLoop",
            label: "for...of",
            hot: [7, 8],
            note: <>Destructure each pair right in the loop header.</>,
          },
          {
            id: "mapToArr",
            label: "to an array",
            hot: [8, 9],
            note: <>Spread gives an array of pairs. flat() makes it one long array.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-8-map-methods",
      "Map and Set at a glance",
      "Part 02 · Map",
      "Same style of methods",
      <SimpleTable
        head={["", "Set", "Map"]}
        rows={[
          ["Stores", "unique values", "key → value pairs, any key type"],
          ["Create", "new Set([1, 2, 3])", 'new Map([["a", 1], ["b", 2]])'],
          ["Add", "set.add(value)", "map.set(key, value)"],
          ["Read", "set.has(value)", "map.get(key) · map.has(key)"],
          ["Others", "delete · clear · size", "delete · clear · size"],
        ]}
      />,
    ),
    check("day-8-check-map", "Part 02 · Check", "map"),

    /* ── Part 03 · modern object syntax ── */
    part(
      "03",
      "day-8-part-syntax",
      "Modern object syntax",
      "Three shortcuts for writing object literals.",
    ),
    lesson(
      "day-8-shorthand",
      "Property shorthand",
      "Part 03 · Object syntax",
      "When key and variable have the same name",
      <Morph
        steps={[
          {
            code: codeOf("longhand"),
            note: <>name: name and age: age repeat themselves.</>,
            hot: [4, 5],
          },
          {
            code: codeOf("shorthand"),
            note: (
              <>
                Write the name once. <b>name</b> means <b>name: name</b>.
              </>
            ),
            hot: [4, 5],
          },
        ]}
      />,
    ),
    lesson(
      "day-8-computed",
      "Computed property names",
      "Part 03 · Object syntax",
      "Brackets turn an expression into a key",
      <Lab
        tabs={[
          {
            id: "keyBug",
            label: "without brackets",
            hot: [3],
            note: (
              <>
                The key is the literal text <b>key</b>, not the value of the variable.
              </>
            ),
          },
          {
            id: "keyAccess",
            label: "reading",
            hot: [3, 4],
            note: <>The same on reading: user.key looks for "key". user[key] uses the variable.</>,
          },
          {
            id: "keyComputed",
            label: "[key]",
            hot: [3],
            note: <>[key] evaluates the expression and uses the result as the property name.</>,
          },
          {
            id: "keyPrefix",
            label: "[expression]",
            hot: [3, 4],
            note: <>Any expression works: here two strings are joined.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-8-method-short",
      "Method shorthand",
      "Part 03 · Object syntax",
      "Drop the colon and the word function",
      <Lab
        tabs={[
          {
            id: "methodShort",
            label: "methods",
            hot: [2, 5],
            note: (
              <>
                <b>greet() {"{ … }"}</b> is the short form of <b>greet: function () {"{ … }"}</b>.
                An arrow property still has no own this.
              </>
            ),
          },
        ]}
      />,
    ),

    /* ── Part 04 · Object API ── */
    part(
      "04",
      "day-8-part-object",
      "Object methods",
      "keys, values, entries, fromEntries and assign.",
    ),
    lesson(
      "day-8-keys",
      "Object.keys",
      "Part 04 · Object API",
      "An array of the property names",
      <Lab
        tabs={[
          {
            id: "keysObj",
            label: "on an object",
            hot: [2, 6, 7],
            note: (
              <>
                keys gives an array, so it has a length. Checking length === 0 tells you whether an
                object is empty.
              </>
            ),
          },
          {
            id: "keysArr",
            label: "on an array",
            note: <>For an array the keys are the indexes, as strings.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-8-values",
      "Object.values",
      "Part 04 · Object API",
      "An array of the property values",
      <Lab
        tabs={[
          { id: "valuesObj", label: "values", note: <>Only the values, in order.</> },
          {
            id: "valuesMax",
            label: "max",
            hot: [2],
            note: <>Spread the values into Math.max to find the largest.</>,
          },
          {
            id: "valuesStock",
            label: "filter",
            hot: [2],
            note: <>An array method on the values: keep the items that are in stock.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-8-entries",
      "Object.entries",
      "Part 04 · Object API",
      "An array of [key, value] pairs",
      <Lab
        tabs={[
          {
            id: "entriesObj",
            label: "entries",
            hot: [2],
            note: <>Each property becomes a two-item array.</>,
          },
          {
            id: "entriesLoop",
            label: "loop",
            hot: [2, 3],
            note: <>entries plus destructuring is the way to loop over keys and values together.</>,
          },
          {
            id: "entriesMap",
            label: "map",
            hot: [3, 4],
            note: (
              <>
                Rebuild each pair as its own object. Parentheses return the object, and [key] is a
                computed name.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-8-convert",
      "Converting",
      "Part 04 · Object API",
      "Object, entries and Map: one data, three shapes",
      <Convert />,
    ),
    lesson(
      "day-8-from-entries",
      "Object.fromEntries",
      "Part 04 · Object API",
      "Pairs back into an object",
      <Lab
        tabs={[
          {
            id: "fromEntries",
            label: "from pairs",
            hot: [6],
            note: <>The reverse of entries. A key of true becomes the string "true".</>,
          },
          {
            id: "fromMap",
            label: "from a Map",
            hot: [5, 6],
            note: <>A Map goes in directly, or as [...map].</>,
          },
          {
            id: "objToMap",
            label: "object → Map",
            hot: [3],
            note: <>Object.entries feeds the Map constructor.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-8-assign",
      "Object.assign",
      "Part 04 · Object API",
      "Copy and merge, into a target",
      <Walk
        code={`const obj1 = { a: 1, b: 2 };
const obj2 = { c: 3, b: 30 };
Object.assign(obj1, obj2);
Object.assign({}, obj1, obj2);`}
        steps={[
          {
            line: 2,
            note: <>Two separate objects.</>,
            vars: [
              { n: "obj1", ref: "#A" },
              { n: "obj2", ref: "#B" },
            ],
            heap: [
              { id: "#A", v: "{a: 1, b: 2}" },
              { id: "#B", v: "{c: 3, b: 30}" },
            ],
          },
          {
            line: 3,
            note: (
              <>
                The <b>first</b> argument is the target. It is changed in place: obj1 now holds the
                merge (b: 30 won).
              </>
            ),
            vars: [
              { n: "obj1", ref: "#A" },
              { n: "obj2", ref: "#B" },
            ],
            heap: [
              { id: "#A", v: "{a: 1, b: 30, c: 3}" },
              { id: "#B", v: "{c: 3, b: 30}" },
            ],
          },
          {
            line: 4,
            note: (
              <>
                With <b>{"{}"}</b> as the target, a new object is created and the sources stay
                untouched.
              </>
            ),
            vars: [
              { n: "obj1", ref: "#A" },
              { n: "obj2", ref: "#B" },
              { n: "(result)", ref: "#C" },
            ],
            heap: [
              { id: "#A", v: "{a: 1, b: 30, c: 3}" },
              { id: "#B", v: "{c: 3, b: 30}" },
              { id: "#C", v: "{a: 1, b: 30, c: 3}" },
            ],
          },
        ]}
      />,
    ),
    lesson(
      "day-8-assign-lab",
      "assign versus spread",
      "Part 04 · Object API",
      "Same merge, different side effect",
      <Lab
        tabs={[
          {
            id: "assignMut",
            label: "assign into obj1",
            hot: [4, 5],
            note: <>obj1 is the target, so obj1 itself changed.</>,
          },
          {
            id: "assignCopy",
            label: "assign into {}",
            hot: [4, 5, 6],
            note: (
              <>
                Target {"{}"}: obj1 is intact. The spread version gives the same kind of merge, and
                the last a: 40 wins.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-8-settings",
      "Default settings",
      "Part 04 · Object API",
      "Three ways to apply defaults",
      <Lab
        tabs={[
          {
            id: "settingsParams",
            label: "default params",
            note: <>Defaults per parameter. The caller must remember the order.</>,
          },
          {
            id: "settingsAssign",
            label: "assign",
            hot: [8],
            note: (
              <>
                Start from the defaults and let the settings override them. Missing keys keep the
                default.
              </>
            ),
          },
          {
            id: "settingsDestr",
            label: "destructuring",
            hot: [1, 2, 3, 4, 5],
            note: (
              <>
                Destructure the parameter with defaults: self-documenting, and order does not
                matter.
              </>
            ),
          },
        ]}
      />,
    ),
    check("day-8-check-object", "Part 04 · Check", "obj"),

    /* ── Part 05 · for..of vs for..in ── */
    part(
      "05",
      "day-8-part-loops",
      "for...of and for...in",
      "Two loops that look alike and are not.",
    ),
    lesson(
      "day-8-for-of-in",
      "for...of and for...in",
      "Part 05 · Loops",
      "of gives values, in gives keys",
      <Lab
        tabs={[
          {
            id: "forOfArr",
            label: "of · array",
            hot: [2],
            note: (
              <>
                for...of gives each <b>value</b>.
              </>
            ),
          },
          {
            id: "forInArr",
            label: "in · array",
            hot: [2],
            note: (
              <>
                for...in gives each <b>key</b>: the indexes, as strings.
              </>
            ),
          },
          {
            id: "forOfObj",
            label: "of · object",
            hot: [2],
            note: <>A plain object is not iterable, so for...of throws.</>,
          },
          {
            id: "forInObj",
            label: "in · object",
            hot: [2, 3],
            note: <>for...in is the loop for object keys.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-8-loops-table",
      "Which loop?",
      "Part 05 · Loops",
      "Pick by what you iterate",
      <SimpleTable
        head={["", "for...of", "for...in"]}
        rows={[
          ["Gives", "values", "keys (as strings)"],
          [
            "Works on",
            "arrays, strings, Set, Map (anything iterable)",
            "objects (and arrays, but avoid it)",
          ],
          [
            "For an object",
            <>
              Use <code>Object.entries(obj)</code>
            </>,
            "yes, directly",
          ],
        ]}
      />,
    ),

    /* ── Part 06 · event loop ── */
    part(
      "06",
      "day-8-part-loop",
      "Asynchronous JavaScript",
      "JavaScript has one thread. How does it wait without freezing?",
    ),
    lesson(
      "day-8-loop-one",
      "Timers inside timers",
      "Part 06 · Event loop",
      "Why does inner come last?",
      <TimerLoop sample="loopOne" frames={LOOP_ONE} />,
    ),
    lesson(
      "day-8-loop-order",
      "Timers with delays",
      "Part 06 · Event loop",
      "The shortest delay fires first",
      <TimerLoop sample="timersOrder" frames={LOOP_ORDER} />,
    ),
    lesson(
      "day-8-heavy",
      "A busy stack blocks timers",
      "Part 06 · Event loop",
      "A 0 ms timer still has to wait",
      <Lab
        tabs={[
          {
            id: "heavy",
            label: "heavy task",
            hot: [4, 5, 6, 7, 8],
            note: (
              <>
                The loop keeps the stack busy. The timer was due immediately, but it can only run
                after everything else, including the last line. (Here the clock is faked so the 3
                seconds pass instantly.)
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-8-nested-timers",
      "Callbacks inside callbacks",
      "Part 06 · Event loop",
      "Sequences with timers",
      <Lab
        tabs={[
          {
            id: "timersNested",
            label: "nested delays",
            hot: [1, 3, 5, 10],
            note: (
              <>
                Each timer is created only when the previous callback runs: the order is guaranteed,
                but the code drifts to the right.
              </>
            ),
          },
          {
            id: "callbackHell",
            label: "callback hell",
            note: <>Four levels of this and the code becomes unreadable. Promises fix the shape.</>,
          },
        ]}
      />,
    ),
    check("day-8-check-loop", "Part 06 · Check", "loop"),

    /* ── Part 07 · promises ── */
    part(
      "07",
      "day-8-part-promise",
      "Promises",
      "An object that stands for a result that has not arrived yet.",
    ),
    lesson(
      "day-8-fetch-log",
      "fetch returns a promise",
      "Part 07 · Promises",
      "You get the promise before the answer",
      <Lab
        tabs={[
          {
            id: "fetchLog",
            label: "fetch",
            hot: [2],
            note: (
              <>
                Logging right away shows <b>pending</b>: the request is still on its way. A promise
                has a .then method for when it arrives.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-8-promise-life",
      "Promise life cycle",
      "Part 07 · Promises",
      "pending, then fulfilled or rejected",
      <PromiseLab />,
    ),
    lesson(
      "day-8-promise-create",
      "Creating a promise",
      "Part 07 · Promises",
      "resolve for success, reject for failure",
      <Lab
        tabs={[
          {
            id: "promiseOk",
            label: "resolve",
            hot: [4, 9],
            note: (
              <>
                The executor decides. resolve(value) fulfills the promise and the value goes to
                .then.
              </>
            ),
          },
          {
            id: "promiseFail",
            label: "reject",
            hot: [5, 10],
            note: <>reject(reason) rejects it, and the reason goes to .catch.</>,
          },
          {
            id: "promiseWait",
            label: "wait(ms)",
            hot: [2],
            note: <>A common helper: wrap a timer in a promise so it can be chained.</>,
          },
          {
            id: "promiseNew",
            label: "forgot new",
            hot: [2],
            note: <>Promise has to be called with new.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-8-fetch-chain",
      "Chaining requests",
      "Part 07 · Promises",
      "Return a promise to wait for it",
      <Lab
        tabs={[
          {
            id: "fetchChain",
            label: "two requests",
            hot: [3, 4, 8, 9, 10],
            note: (
              <>
                Each .then receives the previous result. Returning the second fetch makes the next
                .then wait for it. This runs against a canned reply, not the real network.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-8-chain-flow",
      "How a chain flows",
      "Part 07 · Promises",
      "A failure skips .then until a .catch",
      <ChainFlow />,
    ),
    lesson(
      "day-8-fetch-errors",
      "Handling errors",
      "Part 07 · Promises",
      "catch for errors, finally for cleanup",
      <Lab
        tabs={[
          {
            id: "fetchCatch",
            label: "404",
            hot: [3, 7, 8],
            note: (
              <>
                fetch does not reject on a 404: you check res.ok and throw yourself. .catch handles
                it, and .finally runs either way.
              </>
            ),
          },
          {
            id: "fetchOk",
            label: "success",
            hot: [6, 8],
            note: <>When everything works, .catch is skipped and .finally still runs.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-8-microtask",
      "Promises versus timers",
      "Part 07 · Promises",
      "Promise callbacks jump the queue",
      <Lab
        tabs={[
          {
            id: "promiseOrder",
            label: "order",
            hot: [2, 3],
            note: (
              <>
                Promise callbacks wait in the <b>microtask</b> queue, which is emptied right after
                the current code and before the next timer. The timer, even at 0 ms, goes last.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-8-styles",
      "Three styles",
      "Part 07 · Promises",
      "The same task, written three ways",
      <Morph
        steps={[
          {
            code: `getUser(id, function (user) {
  getPosts(user, function (posts) {
    show(posts);
  });
});`,
            note: (
              <>
                <b>Callbacks.</b> Every step nests inside the last one.
              </>
            ),
          },
          {
            code: `getUser(id)
  .then((user) => getPosts(user))
  .then((posts) => show(posts))
  .catch((err) => console.log(err));`,
            note: (
              <>
                <b>Promises.</b> A flat chain with one .catch for everything.
              </>
            ),
          },
          {
            code: `try {
  const user = await getUser(id);
  const posts = await getPosts(user);
  show(posts);
} catch (err) {
  console.log(err);
}`,
            note: (
              <>
                <b>async/await.</b> Reads top to bottom like ordinary code.
              </>
            ),
          },
        ]}
      />,
    ),
    check("day-8-check-promise", "Part 07 · Check", "promise"),

    /* ── Part 08 · async / await ── */
    part(
      "08",
      "day-8-part-async",
      "async and await",
      "Write promise code that reads like normal code.",
    ),
    lesson(
      "day-8-await-rules",
      "await rules",
      "Part 08 · async/await",
      "await lives inside async functions",
      <Lab
        tabs={[
          {
            id: "awaitBad",
            label: "no async",
            hot: [2],
            note: (
              <>
                await is only valid inside an <b>async</b> function (or at the top level of a
                module).
              </>
            ),
          },
          {
            id: "asyncReturn",
            label: "async returns a promise",
            hot: [2],
            note: <>An async function always returns a promise, even for a plain value.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-8-await-walk",
      "What await does",
      "Part 08 · async/await",
      "The function pauses, the program does not",
      <Walk
        code={codeOf("awaitOrder")}
        steps={[
          {
            line: 6,
            note: <>Normal code first.</>,
            vars: [{ n: "load()", v: "not called yet" }],
            out: ["First"],
          },
          {
            line: 7,
            note: <>load() is called and runs like any function.</>,
            vars: [{ n: "load()", v: "running" }],
            out: ["First"],
          },
          {
            line: 2,
            note: (
              <>
                It prints, then reaches <b>await</b>.
              </>
            ),
            vars: [{ n: "load()", v: "running" }],
            out: ["First", "before await"],
          },
          {
            line: 3,
            note: (
              <>
                await <b>pauses load()</b> and hands control back to the caller. The stack is free.
              </>
            ),
            vars: [{ n: "load()", v: "⏸ paused at await" }],
            out: ["First", "before await"],
          },
          {
            line: 8,
            note: <>The rest of the program runs while load() waits.</>,
            vars: [{ n: "load()", v: "⏸ paused at await" }],
            out: ["First", "before await", "Last"],
          },
          {
            line: 4,
            note: <>When the awaited promise settles, load() resumes where it stopped.</>,
            vars: [{ n: "load()", v: "▶ resumed" }],
            out: ["First", "before await", "Last", "after await"],
          },
        ]}
      />,
    ),
    lesson(
      "day-8-async-try",
      "try / catch",
      "Part 08 · async/await",
      "Errors are caught like in normal code",
      <Lab
        tabs={[
          {
            id: "asyncOk",
            label: "success",
            hot: [4, 6, 7],
            note: <>Each await unwraps a promise into its value, so the code reads in order.</>,
          },
          {
            id: "asyncFail",
            label: "404",
            hot: [5, 9, 10],
            note: <>The throw jumps to catch, exactly like .catch in a chain.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-8-then-vs-await",
      "then or await?",
      "Part 08 · async/await",
      "Same promise, two notations",
      <SimpleTable
        head={["Promise chain", "async / await"]}
        rows={[
          [".then(res => …)", "const res = await …"],
          [".catch(err => …)", "try { … } catch (err) { … }"],
          [".finally(() => …)", "try { … } finally { … }"],
          ["returns the next promise", "returns a promise, automatically"],
        ]}
      />,
    ),
    check("day-8-check-async", "Part 08 · Check", "async"),

    /* ── Wrap up ── */
    slide("day-8-final", "Final check", (p) => (
      <Lesson {...p} kicker="Day 8 · Final check" title="Seven predictions to finish">
        <div className="d4-quizwrap d7">
          <Quiz items={QUIZZES8["final"] ?? []} />
        </div>
      </Lesson>
    )),
    slide("day-8-closing", "See you in the classroom", (p) => (
      <SlideLayout {...p} theme="ink" kicker="Day 08 · Closing">
        <div className="closing-content">
          <div className="slide-kicker">End of Day 08</div>
          <h2 className="slide-title-lg">
            Questions?
            <br />
            <span className="text-primary">Time to wait for the network.</span>
          </h2>
          <p className="slide-body-lg">Next up: ES6 finishes on Day 9.</p>
        </div>
      </SlideLayout>
    )),
  ],
};
