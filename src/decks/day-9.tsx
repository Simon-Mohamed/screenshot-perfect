import { SlideLayout } from "../presentation/SlideLayout";
import { Lesson } from "../presentation/lesson-kit";
import { slide } from "../presentation/lesson-helpers";
import type { Deck } from "../presentation/types";
import { Quiz, type QuizItem } from "./day-1-ui";
import { SimpleTable, lesson, part } from "./day-7";
import { Lab, Walk, codeOf, short, type WStep } from "./day-7-viz";
import { KeySeen, ModLab, NextBoard, ProtoWalk } from "./day-9-viz";
import "./day-7.css";
import "./day-8.css";

const q = (id: string, options: string[], why: string): QuizItem => ({
  code: codeOf(id),
  options,
  correct: short(id),
  why,
});

export const QUIZZES9: Record<string, QuizItem[]> = {
  symbol: [
    q(
      "symId",
      [
        "Symbol(id), Symbol(id), true",
        "Symbol(id), Symbol(id), false",
        "id, id, true",
        "Symbol(), Symbol(), false",
      ],
      "The text is only a description. Every Symbol() call creates a brand new, unique value.",
    ),
    q(
      "keysSym",
      [
        "['timeOut', 'Symbol()'], 3000, {timeOut: 3000, Symbol(): 'secret-123'}",
        "['timeOut'], 3000, {timeOut: 3000, Symbol(): 'secret-123'}",
        "['timeOut'], 3000, secret-123, {timeOut: 3000}",
        "['timeOut'], 3000, {timeOut: 3000}",
      ],
      "keys and for...in skip symbol keys, but the object still owns the property.",
    ),
    q(
      "symSafe",
      [
        "true, true, ['validate']",
        "mine, true, ['validate']",
        "true, true, ['validate', 'validate']",
        "mine, mine, ['validate']",
      ],
      "The plugin's Symbol key cannot collide with the string key validate.",
    ),
  ],
  iter: [
    q(
      "itObj",
      ["name, age", "mona, 20", "TypeError", "undefined"],
      "A plain object has no [Symbol.iterator], so for...of cannot loop over it.",
    ),
    q(
      "whileBug",
      ["banana, apple, orange", "apple, undefined", "banana, orange", "apple, orange"],
      "next() is called twice per round: the condition throws one value away and the body reads the next.",
    ),
    q(
      "forOfNotIter",
      ["banana, apple, orange", "TypeError", "undefined", "SyntaxError"],
      "An iterator is not iterable: for...of needs an object with [Symbol.iterator]() that returns the iterator.",
    ),
    q(
      "rangeUse",
      ["[1, 2, 3] 3", "[1, 2, 3] 1", "TypeError", "[3] 3"],
      "Once an object is iterable, spread and Math.max work on it.",
    ),
  ],
  gen: [
    q(
      "genKeys",
      ["['name', 'age', 'email']", "['omar', 30, 'omar@gmail.com']", "TypeError", "[]"],
      "The generator yields the values. for...in skips the symbol key, so only the three data properties are used.",
    ),
    q(
      "genUser",
      [
        "omar, 30, omar@gmail.com, ['omar', 30, 'omar@gmail.com']",
        "name, age, email, ['name', 'age', 'email']",
        "omar, 30, omar@gmail.com, []",
        "TypeError",
      ],
      "A generator method makes the object iterable: for...of and spread both use it.",
    ),
  ],
  cls: [
    q(
      "classHoist",
      ["before, Person {}", "before, ReferenceError", "ReferenceError", "before, TypeError"],
      "Classes are not hoisted usable: before the declaration they are in the temporal dead zone.",
    ),
    q(
      "classProto",
      [
        "false, true, ['name', 'arrow']",
        "true, false, ['name', 'arrow']",
        "true, false, ['name', 'greet', 'arrow']",
        "true, true, ['name']",
      ],
      "greet lives once on the prototype and is shared. The arrow is created per instance in the constructor.",
    ),
    q(
      "classPrivateErr",
      ["before, undefined", "SyntaxError", "before, TypeError", "before, 1000"],
      "Reading #balance outside the class is a syntax error, found while parsing, so nothing runs.",
    ),
    q(
      "classGetCall",
      [
        "mona mohamed, mona mohamed",
        "mona mohamed, TypeError",
        "TypeError",
        "mona mohamed, undefined",
      ],
      "A getter is read like a property. Calling its string result as a function throws.",
    ),
    q(
      "superMissing",
      ["before, ReferenceError", "before", "ReferenceError", "before, TypeError"],
      "A derived constructor must call super() before it touches this.",
    ),
  ],
  mod: [
    q(
      "strictLate",
      ["First, ReferenceError", "First, mona", "ReferenceError", "mona"],
      "'use strict' only counts as the first statement. After console.log it is just a string, so fname becomes a global.",
    ),
    q(
      "implicitGlobal",
      ["mona, false", "mona, true", "undefined, true", "ReferenceError"],
      "In sloppy mode, assigning to an undeclared name creates a global property on window, even inside a function.",
    ),
    q(
      "modAll",
      [
        "Script 1, Script 2 runs first, 5, -1",
        "Script 2 runs first, Script 1, 5, -1",
        "Script 1, 5, -1",
        "Script 2 runs first, 5, -1",
      ],
      "Imports are processed first, so the imported file runs before the rest of the importing file.",
    ),
    q(
      "modLive",
      ["0, 0, TypeError", "0, 1, TypeError", "0, 1, 5", "0, 1"],
      "An import is a live, read-only view of the export: it follows the exporter's changes, but you cannot assign to it.",
    ),
  ],
  final: [
    q(
      "symId",
      [
        "Symbol(id), Symbol(id), true",
        "Symbol(id), Symbol(id), false",
        "id, id, true",
        "Symbol(), Symbol(), false",
      ],
      "Every symbol is unique.",
    ),
    q(
      "whileBug",
      ["banana, apple, orange", "apple, undefined", "banana, orange", "apple, orange"],
      "next() runs twice per round.",
    ),
    q(
      "genKeys",
      ["['name', 'age', 'email']", "['omar', 30, 'omar@gmail.com']", "TypeError", "[]"],
      "The generator yields the values.",
    ),
    q(
      "classProto",
      [
        "false, true, ['name', 'arrow']",
        "true, false, ['name', 'arrow']",
        "true, false, ['name', 'greet', 'arrow']",
        "true, true, ['name']",
      ],
      "Prototype methods are shared.",
    ),
    q(
      "abstractBase",
      [
        "Car {brand: 'Toyota'}, Car {}",
        "Car {brand: 'Toyota'}, Error",
        "Car {brand: 'Toyota'}, Error: Cannot instantiate Vehicle",
        "Error: Cannot instantiate Vehicle",
      ],
      "new Car passes the check (this.constructor is Car), new Vehicle throws.",
    ),
    q(
      "strictLate",
      ["First, ReferenceError", "First, mona", "ReferenceError", "mona"],
      "Only a first-statement directive counts.",
    ),
    q(
      "modLive",
      ["0, 0, TypeError", "0, 1, TypeError", "0, 1, 5", "0, 1"],
      "Imports are live and read-only.",
    ),
  ],
};

const check = (id: string, kicker: string, key: string) =>
  slide(id, "Quick check", (p) => (
    <Lesson {...p} kicker={kicker} title="Predict, then check">
      <div className="d4-quizwrap d7">
        <Quiz items={QUIZZES9[key] ?? []} />
      </div>
    </Lesson>
  ));

const GEN_VARS = (v: string) => [{ n: "it", v }];
/** Generator walkthrough. The last frame's output is checked against the real run by the tests. */
export const GEN_STEPS: WStep[] = [
  {
    line: 7,
    note: (
      <>
        Calling steps() does <b>not</b> run its body. It only creates a generator object.
      </>
    ),
    vars: GEN_VARS("generator · not started"),
    out: [],
  },
  {
    line: 8,
    note: <>Nothing from the body has printed yet.</>,
    vars: GEN_VARS("generator · not started"),
    out: ["created"],
  },
  {
    line: 2,
    note: <>The first next() starts the body. It runs until the first yield.</>,
    vars: GEN_VARS("▶ running"),
    out: ["created", "A"],
  },
  {
    line: 3,
    note: (
      <>
        <b>yield 1</b> pauses the generator and hands 1 to the caller. The call returns{" "}
        {"{ value: 1, done: false }"}.
      </>
    ),
    vars: GEN_VARS("⏸ paused at yield 1"),
    out: ["created", "A", "{value: 1, done: false}"],
  },
  {
    line: 4,
    note: (
      <>
        The second next() <b>resumes</b> exactly where it stopped.
      </>
    ),
    vars: GEN_VARS("▶ running"),
    out: ["created", "A", "{value: 1, done: false}", "B"],
  },
  {
    line: 5,
    note: <>It pauses again at the next yield.</>,
    vars: GEN_VARS("⏸ paused at yield 2"),
    out: ["created", "A", "{value: 1, done: false}", "B", "{value: 2, done: false}"],
  },
  {
    line: 6,
    note: (
      <>
        The third next() lets the body finish. No more yields: <b>done: true</b>.
      </>
    ),
    vars: GEN_VARS("✔ finished"),
    out: [
      "created",
      "A",
      "{value: 1, done: false}",
      "B",
      "{value: 2, done: false}",
      "{value: undefined, done: true}",
    ],
  },
];

export const day9Deck: Deck = {
  day: 9,
  title: "JavaScript · Day 9",
  slides: [
    slide("day-9-welcome", "JavaScript · Day 9", (p) => (
      <SlideLayout {...p} theme="red" kicker="Information Technology Institute" cover>
        <div className="cover-content">
          <div className="slide-kicker cover-kicker">Instructor-led training · ITI Menoufia</div>
          <h1 className="slide-title-lg">
            JavaScript
            <br />
            <span className="cover-title-soft">Day 09 · ES6</span>
          </h1>
          <p className="slide-body-lg cover-description">
            Modern JavaScript, part three: Symbols, iterators and generators, object-oriented
            programming with ES6 classes, and splitting code into modules.
          </p>
          <div className="cover-status">
            <span className="status-dot" />
            <span className="slide-caption">ECMAScript 6 · Day 3 of 3</span>
          </div>
        </div>
      </SlideLayout>
    )),

    /* ── Part 01 · Symbol ── */
    part("01", "day-9-part-symbol", "Symbol", "A value that is guaranteed to be unique."),
    lesson(
      "day-9-sym-create",
      "Creating a Symbol",
      "Part 01 · Symbol",
      "Every Symbol() is different",
      <Lab
        tabs={[
          {
            id: "symSame",
            label: "Symbol()",
            hot: [5],
            note: <>Two symbols are never equal, even when created the same way.</>,
          },
          {
            id: "symId",
            label: 'Symbol("id")',
            hot: [5],
            note: (
              <>
                The text is only a description for debugging. Two symbols with the same description
                are still different.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-9-sym-hidden",
      "Hidden metadata",
      "Part 01 · Symbol",
      "Symbol keys stay out of the usual loops",
      <Lab
        tabs={[
          {
            id: "keysPlain",
            label: "string keys",
            hot: [8],
            note: (
              <>With string keys, keys and for...in see every property, including the secret.</>
            ),
          },
          {
            id: "keysSym",
            label: "symbol key",
            hot: [4, 6],
            note: (
              <>
                The symbol key is skipped by Object.keys and for...in. The console still shows it,
                because the object really has it.
              </>
            ),
          },
          {
            id: "symGet",
            label: "reading it",
            hot: [6, 7],
            note: (
              <>
                Hidden does not mean private: getOwnPropertySymbols returns the symbols, and with
                the symbol in hand you can read the value.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-9-sym-seen",
      "Who sees a Symbol key?",
      "Part 01 · Symbol",
      "Skipped by loops and by JSON",
      <KeySeen />,
    ),
    lesson(
      "day-9-sym-collide",
      "Preventing name collisions",
      "Part 01 · Symbol",
      "A library can add data without clashing",
      <Lab
        tabs={[
          {
            id: "symClobber",
            label: "string key",
            hot: [3],
            note: (
              <>
                The plugin overwrote the form's own <b>validate</b> property: a collision.
              </>
            ),
          },
          {
            id: "symSafe",
            label: "Symbol key",
            hot: [4],
            note: (
              <>
                The plugin's key is a Symbol, so it cannot collide with any string key. Both values
                live side by side.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-9-sym-tag",
      "Built-in symbols",
      "Part 01 · Symbol",
      "Symbols that customize JavaScript itself",
      <Lab
        tabs={[
          {
            id: "tagPlain",
            label: "default",
            note: <>toString normally reports the type of the value.</>,
          },
          {
            id: "tagSym",
            label: "Symbol.toStringTag",
            hot: [4],
            note: (
              <>
                The well-known symbol <b>Symbol.toStringTag</b> changes that label. Another one,{" "}
                <b>Symbol.iterator</b>, is the next topic.
              </>
            ),
          },
        ]}
      />,
    ),
    check("day-9-check-symbol", "Part 01 · Check", "symbol"),

    /* ── Part 02 · Iterators ── */
    part("02", "day-9-part-iterator", "Iterators", "What for...of really does behind the scenes."),
    lesson(
      "day-9-iter-forof",
      "for...of needs an iterable",
      "Part 02 · Iterators",
      "Arrays work, plain objects do not",
      <Lab
        tabs={[
          { id: "itArr", label: "array", note: <>Arrays, strings, Set and Map are iterable.</> },
          {
            id: "itObj",
            label: "object",
            hot: [2],
            note: (
              <>
                A plain object is not iterable. Why? It has no <b>[Symbol.iterator]</b> method.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-9-iter-rules",
      "The iterator protocol",
      "Part 02 · Iterators",
      "Four rules make an iterator",
      <SimpleTable
        head={["Rule", "Meaning"]}
        rows={[
          ["1 · next()", "the object must have a next() method"],
          [
            "2 · result",
            <>
              each call returns an object with exactly <code>{"{ value, done }"}</code>
            </>,
          ],
          ["3 · done", "done is a boolean: false while there is more"],
          ["4 · the end", "when done is true, value is undefined"],
        ]}
      />,
    ),
    lesson(
      "day-9-iter-manual",
      "Build an iterator",
      "Part 02 · Iterators",
      "next() walks through the array once",
      <Lab
        tabs={[
          {
            id: "iterManual",
            label: "iterator",
            hot: [5, 6, 8],
            note: (
              <>
                index remembers the position. Each call returns the next element with done: false,
                and finally done: true.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-9-iter-board",
      "Calling next()",
      "Part 02 · Iterators",
      "One call, one step",
      <NextBoard items={["banana", "apple", "orange"]} head="iter.next()" />,
    ),
    lesson(
      "day-9-iter-while",
      "Looping with an iterator",
      "Part 02 · Iterators",
      "Call next() once per round",
      <Lab
        tabs={[
          {
            id: "whileBug",
            label: "bug: two calls",
            hot: [10, 11],
            note: (
              <>
                The condition calls next() and throws that value away. The body calls it again.
                Banana is lost, and the last round prints undefined.
              </>
            ),
          },
          {
            id: "whileOk",
            label: "keep the result",
            hot: [10, 11, 13],
            note: (
              <>
                Store the result of next() once, test done, use value, then ask for the next one.
                This is what for...of does for you.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-9-iter-builtin",
      "Iterator versus iterable",
      "Part 02 · Iterators",
      "for...of wants an iterable",
      <Lab
        tabs={[
          {
            id: "forOfNotIter",
            label: "iterator in for...of",
            hot: [10],
            note: (
              <>
                An iterator alone is not enough. for...of needs an <b>iterable</b>: an object with a
                [Symbol.iterator]() method that returns the iterator.
              </>
            ),
          },
          {
            id: "arrIter",
            label: "arr[Symbol.iterator]()",
            hot: [2],
            note: <>This is what an array gives to for...of: an iterator object with next().</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-9-iter-custom",
      "Make an object iterable",
      "Part 02 · Iterators",
      "Add [Symbol.iterator]()",
      <Lab
        tabs={[
          {
            id: "rangeIter",
            label: "for...of",
            hot: [4, 8],
            note: (
              <>
                The method returns an iterator, so for...of works. The arrow function keeps this and
                current in reach.
              </>
            ),
          },
          {
            id: "rangeUse",
            label: "spread",
            hot: [14],
            note: (
              <>Once an object is iterable, spread, destructuring and Array.from work on it too.</>
            ),
          },
        ]}
      />,
    ),
    check("day-9-check-iter", "Part 02 · Check", "iter"),

    /* ── Part 03 · Generators ── */
    part("03", "day-9-part-generator", "Generators", "Functions that can pause and resume."),
    lesson(
      "day-9-gen-basic",
      "function* and yield",
      "Part 03 · Generators",
      "A generator builds the iterator for you",
      <Lab
        tabs={[
          {
            id: "genBasic",
            label: "yield",
            hot: [1, 2, 3, 4],
            note: (
              <>
                function* makes a generator function. Each yield becomes one{" "}
                {"{ value, done: false }"} result, then done: true.
              </>
            ),
          },
          {
            id: "genLazy",
            label: "lazy",
            hot: [2, 4],
            note: <>The body runs only when next() is called, and it stops at each yield.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-9-gen-walk",
      "Pause and resume",
      "Part 03 · Generators",
      "Follow a generator, one next() at a time",
      <Walk code={codeOf("genLazy")} steps={GEN_STEPS} />,
    ),
    lesson(
      "day-9-gen-use",
      "Generators are iterable",
      "Part 03 · Generators",
      "Spread, destructure, loop",
      <Lab
        tabs={[
          {
            id: "genRange",
            label: "range",
            hot: [1, 5, 6, 8, 10],
            note: (
              <>
                A generator object is iterable, so spread, Array.from, destructuring and for...of
                all work. Destructuring takes only the first two values.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-9-gen-object",
      "Generators and objects",
      "Part 03 · Generators",
      "The shortest way to make an object iterable",
      <Lab
        tabs={[
          {
            id: "genUser",
            label: "*[Symbol.iterator]",
            hot: [5, 6, 7, 8],
            note: (
              <>A generator method replaces the hand-written iterator: just yield the values.</>
            ),
          },
          {
            id: "genKeys",
            label: "yield in a loop",
            hot: [5, 6, 7],
            note: (
              <>
                yield can sit inside a loop. for...in skips the symbol key, so only data properties
                are yielded.
              </>
            ),
          },
          {
            id: "genAssign",
            label: "assign later",
            hot: [2, 6],
            note: (
              <>
                A generator function can be attached afterwards. When called as
                user[Symbol.iterator](), this is user.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-9-gen-compare",
      "Iterator by hand or generator",
      "Part 03 · Generators",
      "Same result, far less code",
      <SimpleTable
        head={["", "Hand-written iterator", "Generator"]}
        rows={[
          [
            "Position",
            "you keep it in a variable (index, current)",
            "the function remembers where it paused",
          ],
          ["Result object", "you build { value, done } yourself", "created for you by yield"],
          ["End", "you return { done: true }", "the function simply finishes"],
          ["Code", "10+ lines", "3 to 5 lines"],
        ]}
      />,
    ),
    check("day-9-check-gen", "Part 03 · Check", "gen"),

    /* ── Part 04 · Classes ── */
    part(
      "04",
      "day-9-part-class",
      "OOP with ES6 classes",
      "A cleaner syntax for constructors, methods and inheritance.",
    ),
    lesson(
      "day-9-class-basic",
      "Declaring a class",
      "Part 04 · Classes",
      "Fields, constructor, methods",
      <Lab
        tabs={[
          {
            id: "classBasic",
            label: "declaration",
            hot: [2, 3, 8],
            note: (
              <>
                A field (email) is created for every instance, the constructor sets the rest, and
                greet is a method. new creates the object.
              </>
            ),
          },
          {
            id: "classExpr",
            label: "expression",
            hot: [1],
            note: (
              <>
                A class can also be an expression stored in a variable. Either way it is a function.
              </>
            ),
          },
          {
            id: "classHoist",
            label: "not hoisted",
            hot: [2],
            note: (
              <>
                Unlike a function declaration, a class cannot be used before its declaration:
                temporal dead zone.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-9-class-proto",
      "Where methods live",
      "Part 04 · Classes",
      "Methods are shared, constructor properties are not",
      <Lab
        tabs={[
          {
            id: "classProto",
            label: "shared methods",
            hot: [4, 6, 12, 13],
            note: (
              <>
                greet exists once on the prototype, shared by every instance. The arrow created in
                the constructor is a new function per object, and it is an own property.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-9-class-private",
      "Private fields",
      "Part 04 · Classes",
      "# means only the class can touch it",
      <Lab
        tabs={[
          {
            id: "classPrivate",
            label: "#balance",
            hot: [2, 6],
            note: (
              <>
                Inside the class, #balance is readable. From outside, acc.balance is just a missing
                public property.
              </>
            ),
          },
          {
            id: "classPrivateErr",
            label: "outside access",
            hot: [9],
            note: (
              <>
                Even writing acc.#balance outside the class is a syntax error, found at parse time.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-9-class-getset",
      "Getters and setters",
      "Part 04 · Classes",
      "Properties that run code",
      <Lab
        tabs={[
          {
            id: "classGetSet",
            label: "get / set",
            hot: [4, 7],
            note: (
              <>
                A getter is read like a property, a setter runs on assignment. No parentheses on
                either.
              </>
            ),
          },
          {
            id: "classGetCall",
            label: "called like a method",
            hot: [6, 12],
            note: (
              <>p.name already is the string. Adding () tries to call that string: TypeError.</>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-9-class-inherit",
      "Inheritance",
      "Part 04 · Classes",
      "extends and super",
      <Lab
        tabs={[
          {
            id: "inherit",
            label: "extends",
            hot: [5, 7, 10],
            note: (
              <>
                Car extends Vehicle. super(brand) runs the parent's constructor, and super.start()
                calls the parent's method before adding its own behaviour.
              </>
            ),
          },
          {
            id: "superMissing",
            label: "no super()",
            hot: [6, 7],
            note: <>In a derived constructor, touching this before super() throws.</>,
          },
          {
            id: "abstractBase",
            label: "abstract class",
            hot: [3, 9, 11],
            note: (
              <>
                this.constructor tells which class was really instantiated. Vehicle refuses direct
                use, but its subclass is fine.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-9-class-chain",
      "The prototype chain",
      "Part 04 · Classes",
      "How a property is looked up",
      <ProtoWalk />,
    ),
    check("day-9-check-class", "Part 04 · Check", "cls"),

    /* ── Part 05 · Modules ── */
    part(
      "05",
      "day-9-part-module",
      "Modules",
      "Split code into files that share only what they export.",
    ),
    lesson(
      "day-9-mod-globals",
      "Scripts and the global object",
      "Part 05 · Modules",
      "In a classic script, names leak to window",
      <Lab
        tabs={[
          {
            id: "implicitGlobal",
            label: "no declaration",
            hot: [1, 4],
            note: (
              <>
                Assigning to an undeclared name creates a global property, even inside a function.
                That is how typos become globals.
              </>
            ),
          },
          {
            id: "varGlobal",
            label: "var",
            hot: [1, 2],
            note: <>A top-level var lands on window. A var inside a function stays local.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-9-mod-strict",
      "Strict mode",
      "Part 05 · Modules",
      "'use strict' turns silent mistakes into errors",
      <Lab
        tabs={[
          {
            id: "strictFirst",
            label: "first statement",
            hot: [1, 2],
            note: <>With the directive first, the undeclared assignment throws a ReferenceError.</>,
          },
          {
            id: "strictLate",
            label: "too late",
            hot: [2, 3],
            note: (
              <>
                It must be the first statement. After console.log it is just a string, so the script
                stays sloppy.
              </>
            ),
          },
          {
            id: "strictFn",
            label: "inside a function",
            hot: [2, 3, 7],
            note: <>A directive inside a function applies to that function only.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-9-mod-vs-script",
      "Module or script?",
      "Part 05 · Modules",
      "Two kinds of JavaScript file",
      <SimpleTable
        head={["", "Module", "Classic script"]}
        rows={[
          ["Scope", "private to the file", "global"],
          ["Strict mode", "always on", "off unless asked"],
          ["Top-level this", "undefined", "window"],
          ["import / export", "allowed", "not allowed"],
          [
            "In HTML",
            <code key="m">{'<script src="app.js" type="module">'}</code>,
            <code key="s">{'<script src="app.js">'}</code>,
          ],
        ]}
      />,
    ),
    lesson(
      "day-9-mod-all",
      "Exporting and importing",
      "Part 05 · Modules",
      "import * gathers every export",
      <ModLab
        tabs={[
          {
            id: "modAll",
            label: "named exports",
            hot: [1, 3, 4],
            note: (
              <>
                An imported file runs <b>first</b>, once. Everything it exports becomes a property
                of the namespace object.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-9-mod-default",
      "Named and default exports",
      "Part 05 · Modules",
      "Rename with as, name a default yourself",
      <ModLab
        tabs={[
          {
            id: "modDefault",
            label: "named + default",
            hot: [1, 2, 3, 4],
            note: (
              <>
                Named exports are imported by name (and can be renamed with <b>as</b>). A default
                export has no fixed name: you choose it, and it goes outside the braces.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-9-mod-live",
      "Live bindings",
      "Part 05 · Modules",
      "An import follows the export",
      <ModLab
        tabs={[
          {
            id: "modLive",
            label: "live binding",
            hot: [3, 6],
            note: (
              <>
                x is not a copy: after inc() runs in the other file, the importer sees 1. But the
                importer cannot assign to it.
              </>
            ),
          },
          {
            id: "modThis",
            label: "top-level this",
            hot: [1],
            note: (
              <>At the top of a module, this is undefined and a var stays private to the module.</>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-9-mod-script-error",
      "import in a classic script",
      "Part 05 · Modules",
      'Forgetting type="module"',
      <Lab
        tabs={[
          {
            id: "importInScript",
            label: "classic script",
            hot: [1],
            note: (
              <>
                Without <b>type="module"</b> the file is a classic script, and import is a syntax
                error.
              </>
            ),
          },
        ]}
      />,
    ),
    check("day-9-check-module", "Part 05 · Check", "mod"),

    /* ── Wrap up ── */
    slide("day-9-final", "Final check", (p) => (
      <Lesson {...p} kicker="Day 9 · Final check" title="Seven predictions to finish">
        <div className="d4-quizwrap d7">
          <Quiz items={QUIZZES9["final"] ?? []} />
        </div>
      </Lesson>
    )),
    slide("day-9-closing", "See you in the classroom", (p) => (
      <SlideLayout {...p} theme="ink" kicker="Day 09 · Closing">
        <div className="closing-content">
          <div className="slide-kicker">End of Day 09</div>
          <h2 className="slide-title-lg">
            Questions?
            <br />
            <span className="text-primary">ES6 is done. Time to build.</span>
          </h2>
          <p className="slide-body-lg">
            Self study: build your own iterable class with a generator.
          </p>
        </div>
      </SlideLayout>
    )),
  ],
};
