import { useState } from "react";
import { Callout, Lesson } from "../presentation/lesson-kit";
import { slide } from "../presentation/lesson-helpers";
import type { SlideDefinition } from "../presentation/types";
import { Choice, Seg } from "./day-1-ui";
import { runCode } from "./day-2-run";
import {
  callbackScenario,
  reassignScenario,
  referenceScenario,
  ScenarioWalk,
  valueScenario,
  WatchTry,
} from "./day-2-walk";
import { Card, Live, Result, Slider, TryIt } from "./day-2-ui";

const K1 = "Part 01 · Functions";

/* ───────── why functions ───────── */

function WhyFunctions() {
  const [fee, setFee] = useState(15);
  const [fn, setFn] = useState(false);
  const code = fn
    ? `function addFee(subtotal) {\n    return subtotal + ${fee};\n}\nconsole.log(addFee(120));\nconsole.log(addFee(80));\nconsole.log(addFee(200));`
    : `console.log(120 + ${fee});\nconsole.log(80 + ${fee});\nconsole.log(200 + ${fee});`;
  return (
    <div className="d2-row" style={{ gap: 36, alignItems: "stretch" }}>
      <div className="d2-col d2-grow">
        <Seg
          label="style"
          value={fn ? "fn" : "copy"}
          onChange={(v) => setFn(v === "fn")}
          options={[
            { id: "copy", label: "Copy and paste" },
            { id: "fn", label: "One function" },
          ]}
        />
        <Slider label="service fee changes to" value={fee} min={5} max={30} onChange={setFee} />
        <Live code={code} size="sm" />
      </div>
      <div className="d2-col" style={{ width: 520 }}>
        <Card tone={fn ? "soft" : "ghost"}>
          <span className="d1-cap">Places you must edit when the fee changes</span>
          <b className="d1-mono" style={{ fontSize: 80 }}>
            {fn ? 1 : 3}
          </b>
          <p className="d1-small">
            {fn
              ? "Change the number inside the function once. Every call follows."
              : "Miss one line and the app quietly charges different fees."}
          </p>
        </Card>
        <Callout kind="tip">
          A function is a recipe: write it once, cook it as many times as you like.
        </Callout>
      </div>
    </div>
  );
}

/* ───────── function machine ───────── */

function Machine() {
  const [w, setW] = useState(4);
  const [h, setH] = useState(3);
  const code = `function area(width, height) {\n    return width * height;\n}\nconsole.log(area(${w}, ${h}));`;
  return (
    <div className="d2-col">
      <div className="d2-row">
        <Slider label="argument 1" value={w} min={1} max={9} onChange={setW} />
        <Slider label="argument 2" value={h} min={1} max={9} onChange={setH} />
      </div>
      <div className="d2-row" style={{ gap: 20, alignItems: "center" }}>
        <Result label="width ←" value={w} />
        <Result label="height ←" value={h} />
        <span style={{ fontSize: 56 }}>⚙️</span>
        <Result label="returns" value={w * h} />
      </div>
      <Live code={code} />
      <p className="d1-note">
        <b>Parameters</b> (width, height) are the names in the definition. <b>Arguments</b> ({w},{" "}
        {h}) are the values you pass. They are matched by position.
      </p>
    </div>
  );
}

/* ───────── missing / extra arguments ───────── */

function Missing() {
  const [n, setN] = useState(1);
  const args = ["10", "20", "30", "40"].slice(0, n).join(", ");
  const code = `function sum(a, b) {\n    console.log("a =", a, " b =", b);\n    console.log("a + b =", a + b);\n    console.log("received:", arguments.length);\n}\nsum(${args});`;
  const note =
    n < 2
      ? "Missing parameters become undefined, so the maths gives NaN. No error is thrown."
      : n === 2
        ? "Exactly as many arguments as parameters."
        : "Extra arguments are ignored by the parameters, but arguments still holds them all.";
  return (
    <div className="d2-col">
      <Slider label="arguments passed" value={n} min={0} max={4} onChange={setN} />
      <div className="d2-row" style={{ alignItems: "stretch", gap: 28 }}>
        <div className="d2-grow">
          <Live code={code} />
        </div>
        <div className="d2-col" style={{ width: 520 }}>
          <Card tone="soft">
            <p className="d1-lead" key={n}>
              {note}
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ArgumentsObject() {
  const [n, setN] = useState(3);
  const call = Array.from({ length: n }, (_, i) => (i + 1) * 5).join(", ");
  const code = `function total() {\n    var sum = 0;\n    for (var i = 0; i < arguments.length; i++) {\n        sum += arguments[i];\n    }\n    return sum;\n}\nconsole.log(total(${call}));`;
  return (
    <div className="d2-col">
      <Slider label="values passed" value={n} min={0} max={6} onChange={setN} />
      <Live code={code} />
      <p className="d1-note">
        <code>arguments</code> exists inside every ordinary function: a list-like object of
        everything passed, even with no parameters declared. It is not a real array, and arrow
        functions do not have it.
      </p>
    </div>
  );
}

/* ───────── hoisting ───────── */

function Hoisting() {
  const [kind, setKind] = useState<"decl" | "expr">("decl");
  const code =
    kind === "decl"
      ? `console.log(greet("Mona"));\n\nfunction greet(name) {\n    return "Hello " + name;\n}`
      : `console.log(greet("Mona"));\n\nvar greet = function (name) {\n    return "Hello " + name;\n};`;
  return (
    <div className="d2-col">
      <Seg
        label="kind"
        value={kind}
        onChange={setKind}
        options={[
          { id: "decl", label: "Declaration" },
          { id: "expr", label: "Expression" },
        ]}
      />
      <Live code={code} />
      <p className="d1-note" key={kind}>
        {kind === "decl"
          ? "Declarations are hoisted whole: JavaScript registers them before running, so calling early works."
          : "Only the variable name greet is hoisted, holding undefined. The function arrives when the line runs, so the early call fails."}
      </p>
    </div>
  );
}

/* ───────── return ───────── */

function ReturnStops() {
  const [after, setAfter] = useState(true);
  const code = `function check(age) {\n    if (age < 18) {\n        return "too young";\n    }\n${after ? "    console.log('checking age...');\n" : ""}    return "welcome";\n}\nconsole.log(check(${after ? 15 : 25}));`;
  return (
    <div className="d2-col">
      <Seg
        label="age"
        value={after ? "young" : "adult"}
        onChange={(v) => setAfter(v === "young")}
        options={[
          { id: "young", label: "age 15: return runs early" },
          { id: "adult", label: "age 25: the if is skipped" },
        ]}
      />
      <Live code={code} />
      <p className="d1-note">
        <code>return</code> ends the function immediately, so nothing after it runs. A function with
        no return gives back <code>undefined</code>.
      </p>
    </div>
  );
}

/* ───────── callbacks ───────── */

const CALLBACKS: Record<string, string> = {
  double: "function double(n) { return n * 2; }",
  square: "function square(n) { return n * n; }",
  negate: "function negate(n) { return -n; }",
};

function Callback() {
  const [cb, setCb] = useState("double");
  const code = `${CALLBACKS[cb]}\n\nfunction applyTo(value, fn) {\n    return fn(value);\n}\nconsole.log(applyTo(7, ${cb}));`;
  return (
    <div className="d2-col">
      <div className="d2-row">
        <span className="d1-cap">Pass this function</span>
        {Object.keys(CALLBACKS).map((k) => (
          <Choice key={k} on={k === cb} onClick={() => setCb(k)}>
            <code>{k}</code>
          </Choice>
        ))}
      </div>
      <Live code={code} size="sm" />
      <p className="d1-note">
        Functions are values. <code>applyTo</code> does not know what <code>fn</code> does; it just
        calls whatever you hand it. Pass <code>{cb}</code> without parentheses: <code>{cb}()</code>{" "}
        would call it first.
      </p>
    </div>
  );
}

function Factory() {
  const [rate, setRate] = useState(14);
  const code = `function makeTax(rate) {\n    return function (price) {\n        return price + price * rate / 100;\n    };\n}\nvar vat = makeTax(${rate});\nconsole.log(vat(200));\nconsole.log(vat(50));`;
  return (
    <div className="d2-col">
      <Slider label="tax rate %" value={rate} min={0} max={30} onChange={setRate} />
      <Live code={code} />
      <p className="d1-note">
        A function can return another function. The inner one remembers <code>rate</code> even after{" "}
        <code>makeTax</code> has finished: that memory is a <b>closure</b>.
      </p>
    </div>
  );
}

function ExtraCall() {
  const [calls, setCalls] = useState(2);
  const call = "level1()".concat("()".repeat(calls - 1));
  const code = `function level1() {\n    return function () {\n        return "level 2";\n    };\n}\nconsole.log(${call});`;
  return (
    <div className="d2-col">
      <Seg
        label="calls"
        value={String(calls)}
        onChange={(v) => setCalls(Number(v))}
        options={[1, 2, 3].map((n) => ({ id: String(n), label: `${n} call${n > 1 ? "s" : ""}` }))}
      />
      <Live code={code} />
      <p className="d1-note">
        Each <code>()</code> calls whatever is to its left. After the second call you have a string;
        a third <code>()</code> tries to call a string, which is not a function.
      </p>
    </div>
  );
}

/* ───────── IIFE ───────── */

function Iife() {
  const [mode, setMode] = useState<"normal" | "iife">("iife");
  const code =
    mode === "iife"
      ? `(function () {\n    var secret = 42;\n    console.log("inside:", secret);\n})();\nconsole.log(typeof secret);`
      : `function setup() {\n    var secret = 42;\n    console.log("inside:", secret);\n}\nconsole.log(typeof setup);\nsetup();`;
  return (
    <div className="d2-col">
      <Seg
        label="mode"
        value={mode}
        onChange={setMode}
        options={[
          { id: "normal", label: "Normal function" },
          { id: "iife", label: "IIFE" },
        ]}
      />
      <Live code={code} />
      <p className="d1-note">
        An IIFE (Immediately Invoked Function Expression) defines and runs a function in one go. Its
        variables stay private: from outside, <code>secret</code> does not exist.
      </p>
    </div>
  );
}

/* ───────── arrow functions ───────── */

const FORMS = [
  ["Classic", "var add = function (a, b) {\n    return a + b;\n};"],
  ["Arrow", "var add = (a, b) => {\n    return a + b;\n};"],
  ["Implicit return", "var add = (a, b) => a + b;"],
  ["One parameter", "var add = (a) => a + 10;"],
] as const;

function ArrowForms() {
  const [i, setI] = useState(0);
  const f = FORMS[i] as (typeof FORMS)[number];
  const call = i === 3 ? "add(5)" : "add(5, 3)";
  return (
    <div className="d2-col">
      <div className="d2-row">
        {FORMS.map(([n], k) => (
          <Choice key={n} on={k === i} onClick={() => setI(k)}>
            {n}
          </Choice>
        ))}
      </div>
      <Live code={`${f[1]}\nconsole.log(${call});`} />
      <p className="d1-note">
        {i === 0 && "The long way: the keyword function."}
        {i === 1 && "Drop the word function and add =>. Same behaviour."}
        {i === 2 && "One expression and no braces: the value is returned automatically."}
        {i === 3 &&
          "With a single parameter, the extra parentheses are optional in practice (a => a + 10)."}
      </p>
    </div>
  );
}

/* ───────── default values ───────── */

const INPUTS: [string, string][] = [
  ["undefined", "undefined"],
  ["0", "0"],
  ['""', '""'],
  ["null", "null"],
  ["5", "5"],
];

function Defaults() {
  const [inp, setInp] = useState("0");
  const rows = [
    [
      "x || 10",
      `function f(x) { return x || 10; }\nconsole.log(f(${inp === "undefined" ? "" : inp}));`,
    ],
    [
      "x === undefined ? 10 : x",
      `function f(x) { return x === undefined ? 10 : x; }\nconsole.log(f(${inp === "undefined" ? "" : inp}));`,
    ],
    [
      "x = 10 (ES6 default)",
      `function f(x = 10) { return x; }\nconsole.log(f(${inp === "undefined" ? "" : inp}));`,
    ],
  ] as const;
  return (
    <div className="d2-col">
      <div className="d2-row">
        <span className="d1-cap">Caller passes</span>
        {INPUTS.map(([l, v]) => (
          <Choice key={l} on={v === inp} onClick={() => setInp(v)}>
            <code>{l}</code>
          </Choice>
        ))}
      </div>
      <div className="d2-row" style={{ gap: 18, alignItems: "stretch" }}>
        {rows.map(([n, c]) => (
          <div key={n} className="d1-card d2-grow" style={{ gap: 10 }}>
            <code className="d1-mono" style={{ fontSize: 24 }}>
              {n}
            </code>
            <Result label="f() returns" value={eval1(c)} />
          </div>
        ))}
      </div>
      <Callout kind="mistake">
        <code>||</code> replaces <em>every</em> falsy value, including a real <code>0</code> or an
        empty string. ES6 defaults only replace <code>undefined</code>.
      </Callout>
    </div>
  );
}
function eval1(code: string): unknown {
  const r = runCode(code);
  return r.error
    ? r.error
    : r.out[0] === "10"
      ? 10
      : r.out[0] === "5"
        ? 5
        : r.out[0] === "0"
          ? 0
          : r.out[0] === "null"
            ? null
            : r.out[0] === ""
              ? ""
              : r.out[0];
}

/* ───────── pass by value / reference ───────── */

const PASS = {
  value: {
    label: "Primitive",
    code: `function addOne(n) {\n    n = n + 1;\n    return n;\n}\nvar score = 10;\nvar result = addOne(score);\nconsole.log(score, result);`,
    say: "A primitive is copied into the parameter. Changing n never touches score.",
  },
  reference: {
    label: "Object / array",
    code: `function addItem(list) {\n    list.push("pizza");\n}\nvar cart = ["tea"];\naddItem(cart);\nconsole.log(cart);`,
    say: "An array is passed as a reference: list and cart point at the same array, so the push is visible outside.",
  },
  reassign: {
    label: "Reassigning the parameter",
    code: `function reset(list) {\n    list = [];\n}\nvar cart = ["tea", "pizza"];\nreset(cart);\nconsole.log(cart);`,
    say: "Reassigning only moves the local name to a new array. The caller's array is untouched. Mutating and reassigning are different.",
  },
} as const;

function Pass({ start }: { start: keyof typeof PASS }) {
  const [k, setK] = useState<keyof typeof PASS>(start);
  const p = PASS[k];
  return (
    <div className="d2-col">
      <Seg
        label="case"
        value={k}
        onChange={setK}
        options={(Object.keys(PASS) as (keyof typeof PASS)[]).map((x) => ({
          id: x,
          label: PASS[x].label,
        }))}
      />
      <div className="d2-row" style={{ alignItems: "stretch", gap: 28 }}>
        <div className="d2-grow">
          <Live code={p.code} />
        </div>
        <div className="d2-col" style={{ width: 520 }}>
          <Card tone="soft">
            <p className="d1-lead" key={k}>
              {p.say}
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ───────── challenge ───────── */

export interface Test {
  call: string;
  expect: string;
}

export function ChallengeLab({
  brief,
  starter,
  tests,
}: {
  brief: React.ReactNode;
  starter: string;
  tests: readonly Test[];
}) {
  const [src, setSrc] = useState(starter);
  const [results, setResults] = useState<{ got: string; ok: boolean }[] | null>(null);
  const check = () => {
    setResults(
      tests.map((t) => {
        const r = runCode(`${src}\nconsole.log(${t.call});`);
        const got = r.error ?? r.out.join(" ");
        return { got, ok: !r.error && got === t.expect };
      }),
    );
  };
  return (
    <div className="d2-row" style={{ gap: 28, alignItems: "stretch" }}>
      <div className="d2-col" style={{ width: 640 }}>
        <Callout kind="challenge">{brief}</Callout>
        {tests.map((t, i) => (
          <div
            key={t.call}
            className={`d1-card ${results?.[i]?.ok ? "is-soft" : ""}`}
            style={{ padding: "10px 18px" }}
          >
            <code className="d1-mono" style={{ fontSize: 24 }}>
              {t.call} → {t.expect}
            </code>
            {results?.[i] && (
              <b style={{ color: results[i]?.ok ? "var(--primary-deep)" : "var(--primary)" }}>
                {results[i]?.ok ? "✓ passes" : `✖ got ${results[i]?.got}`}
              </b>
            )}
          </div>
        ))}
      </div>
      <div className="d2-col d2-grow">
        <TryEditor value={src} onChange={setSrc} />
        <div className="d2-row">
          <button type="button" className="d1-btn is-primary" onClick={check}>
            Check my solution
          </button>
        </div>
      </div>
    </div>
  );
}
import { CodeEditor } from "./day-1-ui";
function TryEditor({ value, onChange }: { value: string; onChange: (s: string) => void }) {
  return <CodeEditor value={value} onChange={onChange} size="sm" label="Your solution" />;
}

export const part1Slides: SlideDefinition[] = [
  slide("day-2-why-functions", "Why functions?", (p) => (
    <Lesson {...p} kicker={K1} title="Change it once, not three times">
      <WhyFunctions />
    </Lesson>
  )),
  slide("day-2-parameters", "Parameters and arguments", (p) => (
    <Lesson {...p} kicker={K1} title="Parameters in, result out">
      <Machine />
    </Lesson>
  )),
  slide("day-2-missing-args", "Missing and extra arguments", (p) => (
    <Lesson {...p} kicker={K1} title="Too few, too many arguments">
      <Missing />
    </Lesson>
  )),
  slide("day-2-arguments-object", "The arguments object", (p) => (
    <Lesson {...p} kicker={K1} title="The arguments object">
      <ArgumentsObject />
    </Lesson>
  )),
  slide("day-2-hoisting", "Calling before the definition", (p) => (
    <Lesson {...p} kicker={K1} title="Hoisting: can you call it early?">
      <Hoisting />
    </Lesson>
  )),
  slide("day-2-return-stops", "return ends the function", (p) => (
    <Lesson {...p} kicker={K1} title="return ends the function">
      <ReturnStops />
    </Lesson>
  )),
  slide("day-2-callback", "Callback functions", (p) => (
    <Lesson {...p} kicker={K1} title="Pass a function as an argument">
      <WatchTry watch={<ScenarioWalk make={callbackScenario} />} tryIt={<Callback />} />
    </Lesson>
  )),
  slide("day-2-returns-function", "Returning a function", (p) => (
    <Lesson {...p} kicker={K1} title="A function that builds functions">
      <Factory />
    </Lesson>
  )),
  slide("day-2-extra-call", "One call too many", (p) => (
    <Lesson {...p} kicker={K1} title="Count the parentheses">
      <ExtraCall />
    </Lesson>
  )),
  slide("day-2-iife", "Immediately invoked function", (p) => (
    <Lesson {...p} kicker={K1} title="IIFE: run now, stay private">
      <Iife />
    </Lesson>
  )),
  slide("day-2-arrow-forms", "Arrow function forms", (p) => (
    <Lesson {...p} kicker={K1} title="Four ways to write the same function">
      <ArrowForms />
    </Lesson>
  )),
  slide("day-2-defaults-zero", "Which default check?", (p) => (
    <Lesson {...p} kicker={K1} title="Which default check is safe?">
      <Defaults />
    </Lesson>
  )),
  slide("day-2-pass-value", "Pass by value", (p) => (
    <Lesson {...p} kicker={K1} title="Pass by value">
      <WatchTry watch={<ScenarioWalk make={valueScenario} />} tryIt={<Pass start="value" />} />
    </Lesson>
  )),
  slide("day-2-pass-reference", "Pass by reference", (p) => (
    <Lesson {...p} kicker={K1} title="Pass by reference">
      <WatchTry
        watch={<ScenarioWalk make={referenceScenario} />}
        tryIt={<Pass start="reference" />}
      />
    </Lesson>
  )),
  slide("day-2-pass-reassign", "Reassigning a parameter", (p) => (
    <Lesson {...p} kicker={K1} title="Mutate or reassign?">
      <WatchTry
        watch={<ScenarioWalk make={reassignScenario} />}
        tryIt={<Pass start="reassign" />}
      />
    </Lesson>
  )),
  slide("day-2-challenge-1", "Challenge: applyDiscount", (p) => (
    <Lesson {...p} kicker={K1} title="Your turn: applyDiscount">
      <ChallengeLab
        brief={
          <>
            Write <code>applyDiscount(price, discount)</code> that <em>returns</em> the price minus
            the discount. With no discount, use 0.
          </>
        }
        starter={"function applyDiscount(price, discount) {\n    // your code\n}"}
        tests={[
          { call: "applyDiscount(100, 20)", expect: "80" },
          { call: "applyDiscount(50)", expect: "50" },
        ]}
      />
    </Lesson>
  )),
  slide("day-2-challenge-2", "Challenge: formatName", (p) => (
    <Lesson {...p} kicker="Part 02 · Strings" title="Your turn: formatName">
      <ChallengeLab
        brief={
          <>
            Write <code>formatName(raw)</code>: remove extra spaces, first letter uppercase, the
            rest lowercase.
          </>
        }
        starter={"function formatName(raw) {\n    // your code\n}"}
        tests={[
          { call: 'formatName("   sARA  ")', expect: "Sara" },
          { call: 'formatName("omar")', expect: "Omar" },
        ]}
      />
    </Lesson>
  )),
  slide("day-2-challenge-3", "Challenge: curve the scores", (p) => (
    <Lesson {...p} kicker="Part 03 · Arrays" title="Your turn: curve the scores">
      <ChallengeLab
        brief={
          <>
            Write <code>curve(scores)</code>: keep scores of 50 or more, then add 5 to each.
          </>
        }
        starter={"function curve(scores) {\n    // your code\n}"}
        tests={[{ call: "curve([45, 80, 62, 95, 30])", expect: "[85, 67, 100]" }]}
      />
    </Lesson>
  )),
];

export { Live, TryIt };
