import { SlideLayout } from "../presentation/SlideLayout";
import {
  Callout,
  Cells,
  Chips,
  Code,
  Ledger,
  Lesson,
  Note,
  PartOpener,
  Rules,
  Trace,
} from "../presentation/lesson-kit";
import { slide } from "../presentation/lesson-helpers";
import type { Deck } from "../presentation/types";
import { Demo, Label, Steps } from "./day-2-parts";
import { DEMOS, SLICE_ROWS, SUBSTR_ROWS } from "./day-2-data";

// Day 2 = the instructor's outline in main.js (functions, strings, arrays), in the same order.
// Every code panel comes from DEMOS, which tests execute. Examples are new, not the live demos.
// Callouts (predict, mistake, tip, challenge) are teaching aids added on top of the lecture content.

const K1 = "Part 01 · Functions";
const K2 = "Part 02 · Strings";
const K3 = "Part 03 · Arrays";
const two = { gridTemplateColumns: "1fr 1fr" } as const;

const LANG = "JavaScript".split("");

export const baseDay2: Deck = {
  day: 2,
  title: "JavaScript · Day 2",
  slides: [
    slide("day-2-welcome", "JavaScript · Day 2", (p) => (
      <SlideLayout {...p} theme="red" kicker="Information Technology Institute" cover>
        <div className="cover-content">
          <div className="slide-kicker cover-kicker">Instructor-led training · ITI Menoufia</div>
          <h1 className="slide-title-lg">
            JavaScript
            <br />
            <span className="cover-title-soft">Day 02</span>
          </h1>
          <p className="slide-body-lg cover-description">
            Functions, strings and arrays: reusable code and the built-in tools for text and lists.
          </p>
          <div className="cover-status">
            <span className="status-dot" />
            <span className="slide-caption">Day 02 of 06</span>
          </div>
        </div>
      </SlideLayout>
    )),

    slide("day-2-agenda", "Agenda", (p) => (
      <Lesson {...p} kicker="Day 02 · Agenda" title="Today's agenda">
        <Rules
          items={[
            {
              title: "Functions",
              text: "Reusable code, callbacks, IIFE, default values, value vs reference",
            },
            {
              title: "String and string functions",
              text: "Read, search, slice and transform text",
            },
            { title: "Array and array functions", text: "Add, remove, copy and loop over lists" },
          ]}
        />
      </Lesson>
    )),

    // ───────────── Part 01 · Functions
    slide("day-2-part-1", "Functions", (p) => (
      <PartOpener
        {...p}
        part="01"
        title="Functions"
        blurb="Write a block of code once, then reuse it as many times as you need."
        topics={[
          "Declaration & parameters",
          "Expressions & callbacks",
          "IIFE & arrow",
          "Defaults & references",
        ]}
      />
    )),

    slide("day-2-why-functions", "Why functions?", (p) => (
      <Lesson {...p} kicker={K1} title="Function: a reusable block of code">
        <div className="ls-cols" style={{ ...two, alignItems: "start" }}>
          <div className="ls-stack">
            <Label>Without a function: repeat the code</Label>
            <Demo id="repeat-code" size="sm" />
          </div>
          <div className="ls-stack">
            <Label>With a function: write once, call twice</Label>
            <Demo id="reuse-function" size="sm" />
          </div>
        </div>
      </Lesson>
    )),

    slide("day-2-kinds", "Kinds of functions", (p) => (
      <Lesson {...p} kicker={K1} title="Kinds of functions">
        <div className="ls-root">Functions</div>
        <svg className="ls-tree-svg" viewBox="0 0 1700 90" aria-hidden="true">
          <path
            d="M850 0 V30 M332 30 H1202 M332 30 V90 M1202 30 V90"
            stroke="var(--primary)"
            strokeWidth="5"
            fill="none"
          />
        </svg>
        <div
          className="ls-cols"
          style={{ gridTemplateColumns: "1fr 1.5fr", marginTop: -10, alignItems: "stretch" }}
        >
          <div className="ls-panel is-ink" style={{ gap: 22 }}>
            <h3 className="ls-panel-title">Built-in</h3>
            <Chips items={["Number()", "String()", "console.log()"]} solid />
          </div>
          <div className="ls-panel" style={{ gap: 22 }}>
            <h3 className="ls-panel-title">User defined</h3>
            <Chips
              items={[
                "declaration",
                "expression",
                "anonymous",
                "callback",
                "higher-order",
                "IIFE",
                "arrow (ES6)",
              ]}
            />
          </div>
        </div>
      </Lesson>
    )),

    slide("day-2-declaration", "Function declaration", (p) => (
      <Lesson {...p} kicker={K1} title="Function declaration">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.2fr 1fr" }}>
          <Demo id="declaration" size="sm" />
          <Steps
            items={[
              <>
                The <code>function</code> keyword, a name, then parentheses.
              </>,
              <>
                The body goes between <code>{"{ }"}</code>.
              </>,
              <>
                Declaring does not run it. <code>showWelcome()</code> calls (invokes, runs) it.
              </>,
              <>Call it as many times as you like.</>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-parameters", "Parameters and arguments", (p) => (
      <Lesson {...p} kicker={K1} title="Parameters and arguments">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.1fr 1fr" }}>
          <Demo id="parameters" />
          <div className="ls-stack" style={{ gap: 36 }}>
            <div className="ls-def">
              <span className="ls-k">Parameters</span>
              <div className="ls-h">width, height</div>
              <p className="slide-caption ls-muted">Variables in the definition.</p>
            </div>
            <div className="ls-def">
              <span className="ls-k">Arguments</span>
              <div className="ls-h">4, 5</div>
              <p className="slide-caption ls-muted">Values you pass in the call.</p>
            </div>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-2-missing-args", "Missing and extra arguments", (p) => (
      <Lesson {...p} kicker={K1} title="Missing and extra arguments">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.1fr 1fr" }}>
          <Demo id="missing-args" size="sm" />
          <div className="ls-stack">
            <Trace
              expr="area(6)"
              steps={[
                ["width", "6"],
                ["height", "undefined"],
                ["6 * undefined", "NaN"],
              ]}
              result="NaN"
            />
            <Note>
              Extra arguments are ignored: <code>area(2, 3, 9)</code> uses 2 and 3.
            </Note>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-2-arguments-object", "The arguments object", (p) => (
      <Lesson {...p} kicker={K1} title="The arguments object">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.1fr 1fr" }}>
          <Demo id="arguments-object" />
          <div className="ls-stack">
            <Note>
              <code>arguments</code> holds every value passed to the call, even extras.
            </Note>
            <Callout kind="tip">
              It is array-like (it has <code>length</code> and indexes) but it is not a real array.
            </Callout>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-2-expression", "Function expression", (p) => (
      <Lesson {...p} kicker={K1} title="Declaration vs expression">
        <div className="ls-cols" style={{ ...two, alignItems: "start", flex: "none" }}>
          <div className="ls-stack">
            <Label>Function declaration</Label>
            <Demo id="expression-vs-declaration-a" size="sm" />
          </div>
          <div className="ls-stack">
            <Label>Function expression</Label>
            <Demo id="expression-vs-declaration-b" size="sm" />
          </div>
        </div>
        <Note>
          An expression stores a function in a variable. Call it through the variable name.
        </Note>
      </Lesson>
    )),

    slide("day-2-hoisting", "Calling before the definition", (p) => (
      <Lesson {...p} kicker={K1} title="Where can you call it from?">
        <div className="ls-cols" style={{ ...two, alignItems: "start", flex: "none" }}>
          <div className="ls-stack">
            <Label>Declaration: works above</Label>
            <Demo id="hoist-declaration" size="sm" />
          </div>
          <div className="ls-stack">
            <Label>Expression: fails above</Label>
            <Demo id="hoist-expression" size="sm" outLabel="Error" />
          </div>
        </div>
        <Callout kind="tip">
          A declaration is available in its whole scope. An expression only exists after its line
          has run. Define first, call after.
        </Callout>
      </Lesson>
    )),

    slide("day-2-anonymous", "Anonymous functions", (p) => (
      <Lesson {...p} kicker={K1} title="Anonymous functions">
        <p className="ls-lead">
          An <span className="ls-em">anonymous function</span> has no name:{" "}
          <code className="ls-mono">function () {"{ }"}</code>
        </p>
        <div className="ls-cols" style={{ ...two, flex: "none" }}>
          <Code
            size="sm"
            code={`var greet = function () {\n    console.log("Hi");\n};\n\ngreet();`}
            label="Stored in a variable"
          />
          <Code
            size="sm"
            code={`setTimeout(function () {\n    console.log("Time is up");\n}, 1000);`}
            label="Passed as an argument"
          />
        </div>
        <Callout kind="mistake">
          A function statement needs a name. An anonymous function must be used as a value: stored
          in a variable or passed to another function.
        </Callout>
      </Lesson>
    )),

    slide("day-2-return", "Return values", (p) => (
      <Lesson {...p} kicker={K1} title="return: sending a value back">
        <div className="ls-cols" style={{ ...two, alignItems: "start", flex: "none" }}>
          <div className="ls-stack">
            <Label>No return</Label>
            <Demo id="no-return" size="sm" />
          </div>
          <div className="ls-stack">
            <Label>With return</Label>
            <Demo id="with-return" size="sm" />
          </div>
        </div>
        <Note>
          A function without <code>return</code> gives back <code>undefined</code>. This is true for
          expressions too.
        </Note>
      </Lesson>
    )),

    slide("day-2-return-stops", "return ends the function", (p) => (
      <Lesson {...p} kicker={K1} title="return also stops the function">
        <div className="ls-cols" style={two}>
          <Demo id="return-stops" />
          <div className="ls-stack">
            <Demo id="expression-return" size="sm" />
            <Note>
              Code after <code>return</code> never runs.
            </Note>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-2-predict-return", "Predict the output", (p) => (
      <Lesson {...p} kicker={K1} title="What will this print?">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.1fr 1fr" }}>
          <Demo id="predict-return" hideOut />
          <div className="ls-stack">
            <Callout kind="predict">Choose one, then run it in your head.</Callout>
            <Chips items={["A: 115", "B: undefined", "C: NaN"]} />
          </div>
        </div>
      </Lesson>
    )),

    slide("day-2-predict-return-answer", "Answer: undefined", (p) => (
      <Lesson {...p} kicker={K1} title="Answer: undefined">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.1fr 1fr" }}>
          <Demo id="predict-return" />
          <Steps
            items={[
              <>
                <code>price + tax</code> is calculated, then thrown away.
              </>,
              <>
                There is no <code>return</code>, so the call gives <code>undefined</code>.
              </>,
              <>
                Fix: write <code>return price + tax;</code>
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-higher-order", "Higher-order functions", (p) => (
      <Lesson {...p} kicker={K1} title="Higher-order functions">
        <div className="ls-cols" style={{ gridTemplateColumns: "1fr 1.15fr" }}>
          <div className="ls-panel is-red" style={{ justifyContent: "center", gap: 18 }}>
            <span className="ls-k">Higher-order function</span>
            <h3 className="ls-panel-title" style={{ fontSize: 44 }}>
              Accepts another function as an argument, or returns a function.
            </h3>
          </div>
          <Demo id="higher-order" size="sm" />
        </div>
      </Lesson>
    )),

    slide("day-2-callback", "Callback functions", (p) => (
      <Lesson {...p} kicker={K1} title="Callback functions">
        <div className="ls-cols" style={{ gridTemplateColumns: "1fr 1.1fr", alignItems: "start" }}>
          <div className="ls-stack">
            <Note>
              A <span className="ls-em">callback</span> is a function you pass to another function,
              which decides when to run it.
            </Note>
            <Chips items={["addEventListener", "setTimeout"]} />
            <Callout kind="mistake">
              Pass <code>onFinish</code>, not <code>onFinish()</code>. With the parentheses it runs
              now and passes its result.
            </Callout>
          </div>
          <Demo
            id="callback-inline"
            size="sm"
            label="Anonymous callback (runTask from the last slide)"
          />
        </div>
      </Lesson>
    )),

    slide("day-2-returns-function", "Returning a function", (p) => (
      <Lesson {...p} kicker={K1} title="Returning a function">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.15fr 1fr" }}>
          <Demo id="returns-function" size="sm" hideOut />
          <Steps
            items={[
              <>
                <code>level1()</code> prints <code>level 1</code> and returns a function.
              </>,
              <>
                The next <code>()</code> runs it: prints <code>level 2</code>, returns another.
              </>,
              <>
                The last <code>()</code> prints <code>level 3</code>.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-extra-call", "One call too many", (p) => (
      <Lesson {...p} kicker={K1} title="Step by step, and one call too many">
        <div
          className="ls-cols"
          style={{ gridTemplateColumns: "1fr 1.15fr", alignItems: "start", flex: "none" }}
        >
          <div className="ls-stack">
            <Label>The same chain, one call at a time</Label>
            <Demo id="returns-function-steps" size="sm" />
          </div>
          <div className="ls-stack">
            <Label>A fourth ()</Label>
            <Demo id="extra-call" size="sm" outLabel="Output and error" />
          </div>
        </div>
        <Callout kind="mistake">
          The third function returns nothing, so the fourth <code>()</code> tries to call{" "}
          <code>undefined</code>.
        </Callout>
      </Lesson>
    )),

    slide("day-2-iife", "Immediately invoked function", (p) => (
      <Lesson {...p} kicker={K1} title="IIFE: Immediately Invoked Function">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.1fr 1fr" }}>
          <Demo id="iife" />
          <div className="ls-stack">
            <Steps
              items={[
                <>Wrap the function in parentheses.</>,
                <>
                  Add <code>()</code> after it: it runs at once.
                </>,
              ]}
            />
            <Callout kind="mistake">
              Without the wrapping parentheses, <code>function () {"{ }"}()</code> is a syntax
              error.
            </Callout>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-2-iife-args", "IIFE with arguments and privacy", (p) => (
      <Lesson {...p} kicker={K1} title="IIFE: arguments and private variables">
        <div className="ls-cols" style={{ ...two, alignItems: "start", flex: "none" }}>
          <div className="ls-stack">
            <Label>Pass arguments</Label>
            <Demo id="iife-args" size="sm" />
          </div>
          <div className="ls-stack">
            <Label>Variables stay inside</Label>
            <Demo id="iife-private" size="sm" />
          </div>
        </div>
        <Note>Why use one? Its variables cannot leak out and clash with other code.</Note>
      </Lesson>
    )),

    slide("day-2-iife-return", "IIFE inside a function", (p) => (
      <Lesson {...p} kicker={K1} title="An IIFE inside a function">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.15fr 1fr" }}>
          <Demo id="iife-return" size="sm" />
          <Steps
            items={[
              <>
                <code>outer()</code> prints <code>outer</code>.
              </>,
              <>
                The IIFE runs on the spot and prints <code>inner</code>.
              </>,
              <>
                It returns nothing, so <code>outer()</code> returns <code>undefined</code>.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-arrow", "Arrow functions", (p) => (
      <Lesson {...p} kicker={K1} title="Arrow functions (ES6)">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.1fr 1fr" }}>
          <Demo id="arrow" size="sm" />
          <Steps
            items={[
              <>A shorter way to write a function expression.</>,
              <>
                The arrow <code>{"=>"}</code> replaces the <code>function</code> keyword.
              </>,
              <>A single expression is returned automatically.</>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-arrow-forms", "Arrow function forms", (p) => (
      <Lesson {...p} kicker={K1} title="Arrow function forms">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.2fr 1fr" }}>
          <Demo id="arrow-forms" size="sm" />
          <Steps
            items={[
              <>One parameter: parentheses are optional.</>,
              <>
                No parameters: write <code>()</code>.
              </>,
              <>
                A <code>{"{ }"}</code> body needs an explicit <code>return</code>.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-defaults-manual", "Default values", (p) => (
      <Lesson {...p} kicker={K1} title="Default values: manual checks">
        <div
          className="ls-cols"
          style={{ gridTemplateColumns: "repeat(3, 1fr)", alignItems: "start", flex: "none" }}
        >
          <div className="ls-stack">
            <Label>=== undefined</Label>
            <Demo id="default-undefined" size="sm" />
          </div>
          <div className="ls-stack">
            <Label>falsy check</Label>
            <Demo id="default-not" size="sm" />
          </div>
          <div className="ls-stack">
            <Label>|| operator</Label>
            <Demo id="default-or" size="sm" />
          </div>
        </div>
        <Note>
          When no argument is passed, the parameter is <code>undefined</code>. Each version gives it
          a default of 5.
        </Note>
      </Lesson>
    )),

    slide("day-2-defaults-es6", "Default parameters", (p) => (
      <Lesson {...p} kicker={K1} title="Default parameters (ES6)">
        <div className="ls-cols" style={{ ...two, alignItems: "start", flex: "none" }}>
          <div className="ls-stack">
            <Demo id="default-es6" size="sm" />
          </div>
          <div className="ls-stack">
            <Demo id="default-null" size="sm" />
          </div>
        </div>
        <Callout kind="tip">
          A default applies only when the argument is missing or <code>undefined</code>.{" "}
          <code>null</code> does not trigger it.
        </Callout>
      </Lesson>
    )),

    slide("day-2-defaults-zero", "Which default check?", (p) => (
      <Lesson {...p} kicker={K1} title="Calling setVolume(0): which check is safe?">
        <div className="ls-rt">
          <div className="ls-rt-row" style={{ gridTemplateColumns: "700px 50px 1fr" }}>
            <code>if (level === undefined)</code>
            <span className="ls-arrow">→</span>
            <span>{DEMOS["zero-undefined"].out[0]}</span>
          </div>
          <div className="ls-rt-row" style={{ gridTemplateColumns: "700px 50px 1fr" }}>
            <code>if (!level)</code>
            <span className="ls-arrow">→</span>
            <span>{DEMOS["zero-not"].out[0]}</span>
          </div>
          <div className="ls-rt-row" style={{ gridTemplateColumns: "700px 50px 1fr" }}>
            <code>level = level || 5</code>
            <span className="ls-arrow">→</span>
            <span>{DEMOS["zero-or"].out[0]}</span>
          </div>
          <div className="ls-rt-row" style={{ gridTemplateColumns: "700px 50px 1fr" }}>
            <code>function (level = 5)</code>
            <span className="ls-arrow">→</span>
            <span>{DEMOS["zero-es6"].out[0]}</span>
          </div>
        </div>
        <Callout kind="mistake">
          <code>0</code> is falsy, so <code>!level</code> and <code>level || 5</code> replace a real
          0. Prefer <code>=== undefined</code> or ES6 defaults.
        </Callout>
      </Lesson>
    )),

    slide("day-2-pass-value", "Pass by value", (p) => (
      <Lesson {...p} kicker={K1} title="Primitives: the function gets a copy">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.15fr 1fr" }}>
          <Demo id="pass-value" size="sm" />
          <div className="ls-mem">
            <span className="ls-var">
              <small>score</small>50
            </span>
            <span className="ls-arrow">copy →</span>
            <span className="ls-var">
              <small>points</small>60
            </span>
            <span className="ls-note" style={{ gridColumn: "1 / -1", fontSize: 28 }}>
              Changing <code>points</code> never touches <code>score</code>.
            </span>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-2-pass-reference", "Pass by reference", (p) => (
      <Lesson {...p} kicker={K1} title="Arrays: both names point to one array">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.15fr 1fr" }}>
          <Demo id="pass-reference" size="sm" />
          <div className="ls-mem">
            <span className="ls-var" style={{ gridColumn: 1, gridRow: 1 }}>
              <small>cart</small>ref
            </span>
            <span className="ls-arrow" style={{ gridColumn: 2, gridRow: 1, fontSize: 56 }}>
              →
            </span>
            <span
              className="ls-var is-heap"
              style={{ gridColumn: 3, gridRow: "1 / span 2", alignSelf: "center" }}
            >
              <small>one array</small>
              {"['Pen', 'Mug']"}
            </span>
            <span className="ls-var" style={{ gridColumn: 1, gridRow: 2 }}>
              <small>list</small>ref
            </span>
            <span className="ls-arrow" style={{ gridColumn: 2, gridRow: 2, fontSize: 56 }}>
              →
            </span>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-2-pass-reassign", "Reassigning a parameter", (p) => (
      <Lesson {...p} kicker={K1} title="Changing the array vs replacing it">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.15fr 1fr" }}>
          <Demo id="pass-reassign" size="sm" />
          <div className="ls-stack">
            <Steps
              items={[
                <>
                  <code>list[0] = ...</code> changes the shared array: the caller sees it.
                </>,
                <>
                  <code>list = [...]</code> points the parameter at a new array: the caller does
                  not.
                </>,
              ]}
            />
            <Callout kind="tip">
              JavaScript always passes a copy of the value. For an array, that value is a reference
              to it.
            </Callout>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-2-challenge-1", "Challenge: applyDiscount", (p) => (
      <Lesson {...p} kicker={K1} title="Your turn: applyDiscount">
        <div className="ls-cols" style={two}>
          <div className="ls-stack">
            <Callout kind="challenge">
              Write <code>applyDiscount(price, discount)</code> that <em>returns</em> the price
              minus the discount. If no discount is passed, it should be 0.
            </Callout>
          </div>
          <Code
            label="Expected output"
            code={"console.log(applyDiscount(100, 20));\nconsole.log(applyDiscount(50));"}
            out={DEMOS["solution-discount"].out}
            size="sm"
          />
        </div>
      </Lesson>
    )),

    slide("day-2-solution-1", "Solution: applyDiscount", (p) => (
      <Lesson {...p} kicker={K1} title="Solution: applyDiscount">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.2fr 1fr" }}>
          <Demo id="solution-discount" size="sm" />
          <Steps
            items={[
              <>A default parameter handles the missing discount.</>,
              <>
                <code>return</code> sends the result back to the caller.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    // ───────────── Part 02 · Strings
    slide("day-2-part-2", "Strings", (p) => (
      <PartOpener
        {...p}
        part="02"
        title="String and string functions"
        blurb="Read, search, cut and transform text."
        topics={["Index and length", "Search", "slice & substring", "trim, pad, replace, split"]}
      />
    )),

    slide("day-2-string-sequence", "A string is a sequence", (p) => (
      <Lesson {...p} kicker={K2} title="A string is a sequence of characters">
        <Cells items={LANG} compact />
        <div className="ls-cols" style={{ gridTemplateColumns: "1fr 1fr", alignItems: "start" }}>
          <Steps
            items={[
              <>
                Indexes start at <code>0</code>.
              </>,
              <>
                <code>length</code> is 10, so the last index is 9.
              </>,
            ]}
          />
          <Demo id="str-arraylike" size="sm" />
        </div>
      </Lesson>
    )),

    slide("day-2-immutable", "Strings are immutable", (p) => (
      <Lesson {...p} kicker={K2} title="Strings cannot be changed in place">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.1fr 1fr" }}>
          <Demo id="immutable" />
          <div className="ls-stack">
            <Steps
              items={[
                <>
                  <code>word[0] = "K"</code> is silently ignored.
                </>,
                <>To get a different string, assign a new one to the variable.</>,
              ]}
            />
            <Callout kind="tip">
              In strict mode the failed assignment throws a <code>TypeError</code>.
            </Callout>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-2-str-access", "Length and access", (p) => (
      <Lesson {...p} kicker={K2} title="length, charAt, [ ] and charCodeAt">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.15fr 1fr" }}>
          <Demo id="str-access" size="sm" />
          <Steps
            items={[
              <>
                <code>length</code> is a property: no parentheses.
              </>,
              <>
                <code>charAt(4)</code> and <code>lang[4]</code> read the same character.
              </>,
              <>
                <code>charCodeAt(0)</code> gives its numeric code: <code>J</code> is 74.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-str-negative", "at() and out-of-range", (p) => (
      <Lesson {...p} kicker={K2} title="at() and indexes out of range">
        <Cells compact items={LANG} negative />
        <div className="ls-cols" style={{ ...two, alignItems: "start", flex: "none" }}>
          <Demo id="str-negative" size="sm" />
          <div className="ls-stack">
            <Label>Out of range index</Label>
            <Demo id="str-range" size="sm" />
          </div>
        </div>
      </Lesson>
    )),

    slide("day-2-str-search", "indexOf and lastIndexOf", (p) => (
      <Lesson {...p} kicker={K2} title="indexOf and lastIndexOf">
        <Cells compact items={LANG} marks={[1, 3]} />
        <div
          className="ls-cols"
          style={{ gridTemplateColumns: "1.15fr 1fr", alignItems: "start", flex: "none" }}
        >
          <Demo id="str-search" size="sm" />
          <Steps
            items={[
              <>
                <code>indexOf</code> finds the first match, <code>lastIndexOf</code> the last.
              </>,
              <>
                Not found gives <code>-1</code>.
              </>,
              <>The second argument is where the search starts.</>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-str-slice", "slice and substring", (p) => (
      <Lesson {...p} kicker={K2} title="slice(start, end) and substring(start, end)">
        <Cells compact items={LANG} range={[4, 10]} negative />
        <div
          className="ls-cols"
          style={{ gridTemplateColumns: "1.15fr 1fr", alignItems: "start", flex: "none" }}
        >
          <Demo id="str-slice" size="sm" />
          <Steps
            items={[
              <>
                <code>start</code> is included, <code>end</code> is excluded.
              </>,
              <>
                Leave out <code>end</code> to go to the end of the string.
              </>,
              <>
                <code>slice</code> accepts negative indexes.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-slice-vs-substring", "slice vs substring", (p) => (
      <Lesson {...p} kicker={K2} title="slice vs substring with negative values">
        <p className="slide-caption ls-muted" style={{ margin: 0 }}>
          With <span className="ls-mono">lang = "JavaScript"</span>
        </p>
        <Ledger wide rows={SLICE_ROWS} />
        <Callout kind="tip">
          <code>substring</code> turns negatives into 0. <code>slice</code> counts from the end,
          which is usually what you want.
        </Callout>
      </Lesson>
    )),

    slide("day-2-substr", "substr is deprecated", (p) => (
      <Lesson {...p} kicker={K2} title="substr(start, length) is deprecated">
        <p className="slide-caption ls-muted" style={{ margin: 0 }}>
          With <span className="ls-mono">lang = "JavaScript"</span>
        </p>
        <Ledger wide rows={SUBSTR_ROWS} />
        <Callout kind="mistake">
          The second argument of <code>substr</code> is a length, not an end index. Prefer{" "}
          <code>slice</code> in new code.
        </Callout>
      </Lesson>
    )),

    slide("day-2-str-case", "Case and checks", (p) => (
      <Lesson {...p} kicker={K2} title="Case, includes, startsWith, endsWith">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.15fr 1fr" }}>
          <Demo id="str-case" size="sm" />
          <Steps
            items={[
              <>
                <code>toUpperCase</code> and <code>toLowerCase</code> return new strings.
              </>,
              <>
                <code>includes</code>, <code>startsWith</code> and <code>endsWith</code> return true
                or false.
              </>,
              <>
                They are case sensitive: <code>"script"</code> is not <code>"Script"</code>.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-str-convert", "toString, String and concat", (p) => (
      <Lesson {...p} kicker={K2} title="toString(), String() and concat()">
        <div className="ls-cols" style={{ ...two, alignItems: "start", flex: "none" }}>
          <div className="ls-stack">
            <Demo id="str-tostring" size="sm" />
            <Note>
              <code>String(x)</code> also works for <code>null</code> and <code>undefined</code>.
            </Note>
          </div>
          <div className="ls-stack">
            <Demo id="str-concat" size="sm" />
            <Note>
              <code>concat</code> returns a new string; the original is unchanged.
            </Note>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-2-str-trim", "trim", (p) => (
      <Lesson {...p} kicker={K2} title="trim, trimStart and trimEnd">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.1fr 1fr" }}>
          <Demo id="str-trim" size="sm" />
          <Steps
            items={[
              <>They remove whitespace, not letters.</>,
              <>
                <code>trimStart</code> cleans the left, <code>trimEnd</code> the right.
              </>,
              <>The brackets in the code make the spaces visible.</>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-str-pad", "padStart and padEnd", (p) => (
      <Lesson {...p} kicker={K2} title="padStart and padEnd">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.1fr 1fr" }}>
          <Demo id="str-pad" size="sm" />
          <Steps
            items={[
              <>First argument: the final length. Second: the fill character.</>,
              <>
                <code>padStart</code> adds on the left, <code>padEnd</code> on the right.
              </>,
              <>A string already that long is returned unchanged.</>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-str-repeat-replace", "repeat, replace, replaceAll", (p) => (
      <Lesson {...p} kicker={K2} title="repeat, replace and replaceAll">
        <div className="ls-cols" style={{ ...two, alignItems: "start", flex: "none" }}>
          <Demo id="str-repeat" size="sm" />
          <Demo id="str-replace" size="sm" />
        </div>
        <Note>
          <code>replace</code> changes only the first match. <code>replaceAll</code> changes every
          match.
        </Note>
      </Lesson>
    )),

    slide("day-2-str-split", "split", (p) => (
      <Lesson {...p} kicker={K2} title="split: from string to array">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.1fr 1fr" }}>
          <Demo id="str-split" size="sm" />
          <Steps
            items={[
              <>The argument says where to cut.</>,
              <>
                <code>""</code> cuts between every character.
              </>,
              <>The result is an array. Arrays are next.</>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-predict-string", "Predict the output", (p) => (
      <Lesson {...p} kicker={K2} title="What will this print?">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.1fr 1fr" }}>
          <Demo id="predict-string" hideOut />
          <div className="ls-stack">
            <Callout kind="predict">Does the variable change?</Callout>
            <Chips items={["A: CAIRO", "B: cairo"]} />
          </div>
        </div>
      </Lesson>
    )),

    slide("day-2-predict-string-answer", "Answer: cairo", (p) => (
      <Lesson {...p} kicker={K2} title="Answer: cairo">
        <div className="ls-cols" style={{ ...two, alignItems: "start", flex: "none" }}>
          <div className="ls-stack">
            <Label>Result is thrown away</Label>
            <Demo id="predict-string" size="sm" />
          </div>
          <div className="ls-stack">
            <Label>Assign the result</Label>
            <Demo id="fix-string" size="sm" />
          </div>
        </div>
        <Callout kind="mistake">
          String methods return a new string. If you do not store it, it is lost.
        </Callout>
      </Lesson>
    )),

    slide("day-2-str-reference", "String functions at a glance", (p) => (
      <Lesson {...p} kicker={K2} title="String functions at a glance">
        <div className="ls-ops" style={{ justifyContent: "center", flex: 1 }}>
          <div
            className="ls-ops-row"
            style={{ gridTemplateColumns: "330px 1fr", padding: "18px 0" }}
          >
            <strong>Read</strong>
            <Chips items={["length", "charAt", "at", "charCodeAt"]} />
          </div>
          <div
            className="ls-ops-row"
            style={{ gridTemplateColumns: "330px 1fr", padding: "18px 0" }}
          >
            <strong>Search</strong>
            <Chips items={["indexOf", "lastIndexOf", "includes", "startsWith", "endsWith"]} />
          </div>
          <div
            className="ls-ops-row"
            style={{ gridTemplateColumns: "330px 1fr", padding: "18px 0" }}
          >
            <strong>Cut</strong>
            <Chips items={["slice", "substring", "substr ✗"]} />
          </div>
          <div
            className="ls-ops-row"
            style={{ gridTemplateColumns: "330px 1fr", padding: "18px 0" }}
          >
            <strong>Change</strong>
            <Chips items={["toUpperCase", "toLowerCase", "trim", "padStart", "padEnd"]} />
          </div>
          <div
            className="ls-ops-row"
            style={{ gridTemplateColumns: "330px 1fr", padding: "18px 0" }}
          >
            <strong>Build</strong>
            <Chips items={["concat", "repeat", "replace", "replaceAll", "split", "toString"]} />
          </div>
        </div>
      </Lesson>
    )),

    slide("day-2-challenge-2", "Challenge: formatName", (p) => (
      <Lesson {...p} kicker={K2} title="Your turn: formatName">
        <div className="ls-cols" style={two}>
          <Callout kind="challenge">
            Write <code>formatName(raw)</code>. Remove the extra spaces, make the first letter
            uppercase and the rest lowercase.
          </Callout>
          <Code
            label="Expected output"
            size="sm"
            code={'console.log(formatName("   sARA  "));\nconsole.log(formatName("omar"));'}
            out={DEMOS["solution-name"].out}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-solution-2", "Solution: formatName", (p) => (
      <Lesson {...p} kicker={K2} title="Solution: formatName">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.3fr 1fr" }}>
          <Demo id="solution-name" size="sm" />
          <Steps
            items={[
              <>
                <code>trim()</code> removes the spaces.
              </>,
              <>
                <code>charAt(0)</code> is the first letter, <code>slice(1)</code> the rest.
              </>,
              <>
                Join the two parts with <code>+</code>.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    // ───────────── Part 03 · Arrays
    slide("day-2-part-3", "Arrays", (p) => (
      <PartOpener
        {...p}
        part="03"
        title="Array and array functions"
        blurb="Collections of items, and the methods that add, remove, copy and loop."
        topics={[
          "Create & index",
          "push, pop, splice",
          "slice, join, concat",
          "forEach, map, filter",
        ]}
      />
    )),

    slide("day-2-array-intro", "What is an array?", (p) => (
      <Lesson {...p} kicker={K3} title="Array: a collection of items">
        <Cells compact items={['"Layla"', "25", "true"]} />
        <div
          className="ls-cols"
          style={{ gridTemplateColumns: "1.15fr 1fr", alignItems: "start", flex: "none" }}
        >
          <Demo id="arr-intro" size="sm" />
          <div className="ls-stack">
            <Label>An array is an object</Label>
            <Demo id="arr-type" size="sm" />
          </div>
        </div>
      </Lesson>
    )),

    slide("day-2-array-function", "Functions in arrays", (p) => (
      <Lesson {...p} kicker={K3} title="An array can hold any value">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.15fr 1fr" }}>
          <Demo id="arr-function" size="sm" />
          <Steps
            items={[
              <>Numbers, strings, booleans and functions can share one array.</>,
              <>
                <code>items[3]()</code> reads the function, then calls it.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-array-ends", "push, unshift, pop, shift", (p) => (
      <Lesson {...p} kicker={K3} title="Adding and removing at the ends">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.1fr 1fr" }}>
          <Demo id="arr-ends" size="sm" />
          <Steps
            items={[
              <>
                <code>push</code> adds at the end, <code>unshift</code> at the start. Both return
                the new length.
              </>,
              <>
                <code>pop</code> removes the last item, <code>shift</code> the first. Both return
                the removed item.
              </>,
              <>All four change the original array.</>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-array-slice-splice", "slice vs splice", (p) => (
      <Lesson {...p} kicker={K3} title="slice copies, splice changes">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.1fr 1fr", alignItems: "start" }}>
          <Demo id="arr-slice-splice" size="sm" />
          <div className="ls-stack">
            <Demo id="arr-splice-insert" size="sm" />
            <Callout kind="mistake">
              <code>splice(start, deleteCount)</code>: the second argument is a count, not an end
              index like <code>slice</code>.
            </Callout>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-2-array-copy", "Copying an array", (p) => (
      <Lesson {...p} kicker={K3} title="Copy first to protect the original">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.15fr 1fr" }}>
          <Demo id="arr-copy" size="sm" />
          <Steps
            items={[
              <>
                <code>slice()</code> with no arguments makes a copy.
              </>,
              <>
                The function changes the copy, so <code>scores</code> stays the same.
              </>,
              <>This avoids the shared-array surprise from Part 01.</>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-predict-reference", "Predict the output", (p) => (
      <Lesson {...p} kicker={K3} title="What will this print?">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.1fr 1fr" }}>
          <Demo id="predict-reference" hideOut />
          <div className="ls-stack">
            <Callout kind="predict">
              We push to <code>alias</code>. What does <code>original</code> hold?
            </Callout>
            <Chips items={["A: ['a', 'b']", "B: ['a', 'b', 'c']"]} />
          </div>
        </div>
      </Lesson>
    )),

    slide("day-2-predict-reference-answer", "Answer: both changed", (p) => (
      <Lesson {...p} kicker={K3} title="Answer: there is only one array">
        <div className="ls-cols" style={{ ...two, alignItems: "start", flex: "none" }}>
          <div className="ls-stack">
            <Label>Assignment shares the array</Label>
            <Demo id="predict-reference" size="sm" />
          </div>
          <div className="ls-stack">
            <Label>slice() makes a copy</Label>
            <Demo id="fix-reference" size="sm" />
          </div>
        </div>
        <Callout kind="mistake">
          <code>var alias = original</code> copies the reference, not the array.
        </Callout>
      </Lesson>
    )),

    slide("day-2-array-join", "Combining arrays", (p) => (
      <Lesson {...p} kicker={K3} title="+, concat and join">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.1fr 1fr" }}>
          <Demo id="arr-plus-join" size="sm" />
          <Steps
            items={[
              <>
                <code>+</code> turns both arrays into strings first.
              </>,
              <>
                <code>concat</code> joins arrays into a new array.
              </>,
              <>
                <code>join(separator)</code> turns an array into a string.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-array-tools", "More array tools", (p) => (
      <Lesson {...p} kicker={K3} title="length, indexOf, at and reverse">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.1fr 1fr" }}>
          <Demo id="arr-tools" size="sm" />
          <Steps
            items={[
              <>
                <code>indexOf</code> returns <code>-1</code> when nothing matches.
              </>,
              <>
                <code>at(-1)</code> reads the last item.
              </>,
              <>
                <code>reverse</code> changes the original array.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-foreach", "forEach", (p) => (
      <Lesson {...p} kicker={K3} title="forEach: do something for each item">
        <div
          className="ls-cols"
          style={{ gridTemplateColumns: "1.7fr 1fr", alignItems: "start", flex: "none" }}
        >
          <Demo id="foreach" size="sm" />
          <div className="ls-stack">
            <Demo id="foreach-nochange" size="sm" />
            <Note>
              The callback receives <code>(value, index, array)</code>. <code>forEach</code> returns{" "}
              <code>undefined</code>.
            </Note>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-2-map", "map", (p) => (
      <Lesson {...p} kicker={K3} title="map: a new array from the old one">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.6fr 1fr" }}>
          <Demo id="map" size="sm" />
          <Steps
            items={[
              <>The callback runs once per item.</>,
              <>What it returns goes into the new array.</>,
              <>The original array is not changed.</>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-filter", "filter", (p) => (
      <Lesson {...p} kicker={K3} title="filter: keep what matches">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.6fr 1fr" }}>
          <Demo id="filter" size="sm" />
          <Steps
            items={[
              <>The callback returns true or false.</>,
              <>
                Items with <code>true</code> go into the new array.
              </>,
              <>The original array is not changed.</>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-callback-methods", "forEach, map, filter compared", (p) => (
      <Lesson {...p} kicker={K3} title="forEach, map and filter side by side">
        <div className="ls-types">
          <div className="ls-type-row" style={{ gridTemplateColumns: "240px 1fr 1fr" }}>
            <span className="ls-type-name">method</span>
            <span className="ls-k">returns</span>
            <span className="ls-k">use it to</span>
          </div>
          <div className="ls-type-row" style={{ gridTemplateColumns: "240px 1fr 1fr" }}>
            <span className="ls-type-name">forEach</span>
            <span className="ls-type-desc">undefined</span>
            <span className="ls-type-desc">run code for every item</span>
          </div>
          <div className="ls-type-row" style={{ gridTemplateColumns: "240px 1fr 1fr" }}>
            <span className="ls-type-name">map</span>
            <span className="ls-type-desc">new array, same length</span>
            <span className="ls-type-desc">transform every item</span>
          </div>
          <div className="ls-type-row" style={{ gridTemplateColumns: "240px 1fr 1fr" }}>
            <span className="ls-type-name">filter</span>
            <span className="ls-type-desc">new array, only matches</span>
            <span className="ls-type-desc">keep some items</span>
          </div>
        </div>
        <Callout kind="check">
          Which one would you use to get the names of all users? <code>map</code>. And to remove
          inactive users? <code>filter</code>.
        </Callout>
      </Lesson>
    )),

    slide("day-2-sort", "sort (self study)", (p) => (
      <Lesson {...p} kicker={K3} title="sort: default order is text order">
        <div className="ls-cols" style={{ ...two, alignItems: "start", flex: "none" }}>
          <div className="ls-stack">
            <Label>Default sort</Label>
            <Demo id="sort" size="sm" />
          </div>
          <div className="ls-stack">
            <Label>Numbers: pass a compare function</Label>
            <Demo id="sort-numbers" size="sm" />
          </div>
        </div>
        <Callout kind="tip">
          Self study. <code>sort</code> changes the original array and compares items as strings by
          default, so <code>10</code> comes before <code>9</code>.
        </Callout>
      </Lesson>
    )),

    slide("day-2-split-reverse-join", "Strings and arrays together", (p) => (
      <Lesson {...p} kicker={K3} title="Strings and arrays work together">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.15fr 1fr" }}>
          <Demo id="split-reverse-join" size="sm" />
          <Steps
            items={[
              <>
                <code>split("")</code> turns the string into an array of characters.
              </>,
              <>
                <code>reverse()</code> reverses that array.
              </>,
              <>
                <code>join("")</code> builds a string again.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-challenge-3", "Challenge: curve the scores", (p) => (
      <Lesson {...p} kicker={K3} title="Your turn: curve the scores">
        <div className="ls-cols" style={two}>
          <Callout kind="challenge">
            Given <code>[45, 80, 62, 95, 30]</code>, keep only the scores of 50 or more, then add 5
            points to each.
          </Callout>
          <Code
            label="Expected output"
            size="sm"
            code={"console.log(curved);"}
            out={DEMOS["solution-scores"].out}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-solution-3", "Solution: curve the scores", (p) => (
      <Lesson {...p} kicker={K3} title="Solution: curve the scores">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.2fr 1fr" }}>
          <Demo id="solution-scores" size="sm" />
          <Steps
            items={[
              <>
                <code>filter</code> keeps the passing scores.
              </>,
              <>
                <code>map</code> adds the bonus to each one.
              </>,
              <>Two small steps, each with its own variable.</>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-recap", "Recap", (p) => (
      <Lesson {...p} kicker="Day 02 · Recap" title="Day 2 in one page">
        <div
          className="ls-cols"
          style={{ gridTemplateColumns: "repeat(3, 1fr)", alignItems: "start" }}
        >
          <Rules
            items={[
              { title: "Functions", text: "Declare, call, parameters, return" },
              { title: "Expressions", text: "Anonymous, callback, higher-order" },
            ]}
          />
          <Rules
            start={3}
            items={[
              { title: "IIFE & arrow", text: "Run at once · shorter syntax" },
              { title: "Strings", text: "Immutable · slice · trim · split" },
            ]}
          />
          <Rules
            start={5}
            items={[
              { title: "Arrays", text: "push, splice, slice, join" },
              { title: "Array callbacks", text: "forEach · map · filter" },
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-2-closing", "Questions", (p) => (
      <SlideLayout {...p} theme="ink" kicker="Day 02 · Closing">
        <div className="closing-content">
          <div className="slide-kicker">End of Day 02</div>
          <h2 className="slide-title-lg">
            Questions?
            <br />
            <span className="text-primary">Time to practice.</span>
          </h2>
          <p className="slide-body-lg">Self study: sort (see Arrays).</p>
        </div>
      </SlideLayout>
    )),
  ],
};
