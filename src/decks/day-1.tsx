import { SlideLayout } from "../presentation/SlideLayout";
import {
  Added,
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
import { COERCION_ROWS, EQUALITY_ROWS } from "./day-1-data";

// IDs belong to content, not position: keep them stable when reordering.
// Day 1 is built from the instructor's two files: the lecture explanation (demo) and script.js.
// Anything NOT in those files is wrapped in <Added> so it is never mistaken for lecture content.

const K = {
  p1: "Part 01 · The story of JavaScript",
  p2: "Part 02 · Including JavaScript",
  p3: "Part 03 · Variables",
  p4: "Part 04 · Datatypes",
  p5: "Part 05 · Operators",
  p6: "Part 06 · Coercion & conversion",
  p7: "Part 07 · Operators, continued",
  p8: "Part 08 · Control statements & looping",
  p9: "Part 09 · Communication with user",
};

const two = { gridTemplateColumns: "1fr 1fr" } as const;

export const day1Deck: Deck = {
  day: 1,
  title: "JavaScript · Day 1",
  slides: [
    slide("day-1-welcome", "JavaScript · Day 1", (p) => (
      <SlideLayout {...p} theme="red" kicker="Information Technology Institute" cover>
        <div className="cover-content">
          <div className="slide-kicker cover-kicker">Instructor-led training · ITI Menoufia</div>
          <h1 className="slide-title-lg">
            JavaScript
            <br />
            <span className="cover-title-soft">Day 01</span>
          </h1>
          <p className="slide-body-lg cover-description">
            History, variables, datatypes, operators, control flow and talking to the user.
          </p>
          <div className="cover-status">
            <span className="status-dot" />
            <span className="slide-caption">Day 01 of 06</span>
          </div>
        </div>
      </SlideLayout>
    )),

    slide("day-1-agenda", "Agenda", (p) => (
      <Lesson {...p} kicker="Day 01 · Agenda" title="Today's agenda">
        <div className="ls-cols" style={two}>
          <Rules
            items={[
              { title: "JS History" },
              { title: "Including JS" },
              { title: "Variables" },
              { title: "Datatypes" },
            ]}
          />
          <Rules
            start={5}
            items={[
              { title: "Operators in JS" },
              { title: "Coercion, conversion" },
              { title: "Control statements, looping" },
              { title: "Communication with user" },
            ]}
          />
        </div>
      </Lesson>
    )),

    // ───────────── Part 01 · The story of JavaScript
    slide("day-1-part-1", "The story of JavaScript", (p) => (
      <PartOpener
        {...p}
        part="01"
        title="The story of JavaScript"
        blurb="What it is, where it came from, and where it runs."
        topics={["Static vs dynamic pages", "Definition", "History", "Where JS is used"]}
      />
    )),

    slide("day-1-html-css-js", "HTML + CSS + JavaScript", (p) => (
      <Lesson {...p} kicker={K.p1} title="Static pages and dynamic pages">
        <div className="ls-cols" style={{ gridTemplateColumns: "560px 1fr" }}>
          <div className="ls-stack" style={{ justifyContent: "center", gap: 44 }}>
            <div className="ls-def">
              <span className="ls-k">html</span>
              <div className="ls-h">Content</div>
            </div>
            <div className="ls-def">
              <span className="ls-k">css</span>
              <div className="ls-h">Styling, presentation</div>
            </div>
          </div>
          <div className="ls-stack" style={{ justifyContent: "center", gap: 36 }}>
            <div className="ls-eq-row">
              <span className="ls-term">html</span>
              <span className="ls-op">+</span>
              <span className="ls-term">css</span>
              <span className="ls-op">=</span>
              <span className="ls-eq-result">Static webpage</span>
            </div>
            <div className="ls-eq-row is-red">
              <span className="ls-term">html</span>
              <span className="ls-op">+</span>
              <span className="ls-term">css</span>
              <span className="ls-op">+</span>
              <span className="ls-term is-js">js</span>
              <span className="ls-op">=</span>
              <span className="ls-eq-result">Dynamic webpage</span>
            </div>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-1-definition", "What is JavaScript?", (p) => (
      <Lesson {...p} kicker={K.p1} title="What is JavaScript?">
        <p className="ls-statement" style={{ marginBottom: 40 }}>
          JavaScript is a <mark>high level</mark>, <mark>multi paradigm</mark>{" "}
          <mark>programming language</mark>.
        </p>
        <div
          className="ls-cols"
          style={{ gridTemplateColumns: "repeat(3, 1fr)", alignItems: "start" }}
        >
          <div className="ls-def">
            <span className="ls-k">Programming language</span>
            <div className="ls-h">Instructions</div>
          </div>
          <div className="ls-def">
            <span className="ls-k">High level</span>
            <div className="ls-h">js, python …</div>
            <p className="slide-caption ls-muted">Low level: c</p>
          </div>
          <div className="ls-def">
            <span className="ls-k">Multi paradigm</span>
            <div className="ls-h">Paradigm = style</div>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-1-history", "A short history", (p) => (
      <Lesson {...p} kicker={K.p1} title="A short history of JavaScript">
        <div className="ls-tl">
          <div className="ls-panel is-red" style={{ justifyContent: "center", gap: 22 }}>
            <span className="ls-k">1995</span>
            <h3 className="ls-panel-title" style={{ fontSize: 58 }}>
              Netscape
            </h3>
            <p>Brendan Eich · 10 days</p>
            <div className="ls-flow">
              <span>mocha</span>
              <span className="ls-arrow">→</span>
              <span>livescript</span>
              <span className="ls-arrow">→</span>
              <span>javascript</span>
            </div>
            <p>First shipped in Netscape Navigator</p>
          </div>
          <ul className="ls-tl-list">
            <li>
              <span className="ls-tl-year">1996</span>
              <span className="ls-tl-text">Microsoft · JScript · IE 3</span>
            </li>
            <li>
              <span className="ls-tl-year">1997</span>
              <span className="ls-tl-text">Ecma · first standard version (ECMAScript 1 / ES1)</span>
            </li>
            <li>
              <span className="ls-tl-year">1998</span>
              <span className="ls-tl-text">ES2</span>
            </li>
            <li>
              <span className="ls-tl-year">1999</span>
              <span className="ls-tl-text">ES3</span>
            </li>
            <li>
              <span className="ls-tl-year">2009</span>
              <span className="ls-tl-text">ES5</span>
            </li>
            <li>
              <span className="ls-tl-year">2015</span>
              <span className="ls-tl-text">ES6 · ES2015</span>
            </li>
            <li>
              <span className="ls-tl-year">…</span>
              <span className="ls-tl-text ls-muted">later versions follow</span>
            </li>
          </ul>
        </div>
      </Lesson>
    )),

    slide("day-1-uses", "Where JavaScript is used", (p) => (
      <Lesson {...p} kicker={K.p1} title="Where is JavaScript used?">
        <div className="ls-ops" style={{ justifyContent: "center", flex: 1 }}>
          <div
            className="ls-ops-row"
            style={{ padding: "30px 0", gridTemplateColumns: "640px 1fr" }}
          >
            <strong>Web development</strong>
            <Chips items={["Frontend → dynamic webpage", "Backend → Node.js (Express)"]} />
          </div>
          <div
            className="ls-ops-row"
            style={{ padding: "30px 0", gridTemplateColumns: "640px 1fr" }}
          >
            <strong>Mobile app development</strong>
            <Chips items={["React Native (JS framework)"]} />
          </div>
          <div
            className="ls-ops-row"
            style={{ padding: "30px 0", gridTemplateColumns: "640px 1fr" }}
          >
            <strong>Desktop development</strong>
            <Chips items={["Electron (VS Code)"]} />
          </div>
        </div>
      </Lesson>
    )),

    // ───────────── Part 02 · Including JavaScript
    slide("day-1-part-2", "Including JavaScript", (p) => (
      <PartOpener
        {...p}
        part="02"
        title="Including JavaScript"
        blurb="Three ways to bring JavaScript into a page, and the engines that run it."
        topics={["Inline", "Internal", "External", "JS engines"]}
      />
    )),

    slide("day-1-including", "Three ways to include JS", (p) => (
      <Lesson {...p} kicker={K.p2} title="Including JS: three ways">
        <div
          className="ls-cols"
          style={{ gridTemplateColumns: "repeat(3, 1fr)", flex: "none", alignItems: "start" }}
        >
          <div className="ls-stack" style={{ gap: 16 }}>
            <span className="ls-k">01</span>
            <div className="ls-h">Inline</div>
            <Code
              size="sm"
              label="HTML"
              code={`<button\n  onclick="alert('inline')">\n  Click me\n</button>`}
            />
          </div>
          <div className="ls-stack" style={{ gap: 16 }}>
            <span className="ls-k">02</span>
            <div className="ls-h">Internal</div>
            <Code size="sm" label="HTML" code={`<script>\n  console.log("internal")\n</script>`} />
          </div>
          <div className="ls-stack" style={{ gap: 16 }}>
            <span className="ls-k">03</span>
            <div className="ls-h">External</div>
            <Code size="sm" label="HTML" code={`<script\n  src="script.js">\n</script>`} />
          </div>
        </div>
        <Added>
          The lecture names the three ways. These small snippets are added only to illustrate each
          one.
        </Added>
      </Lesson>
    )),

    slide("day-1-external", "External JavaScript file", (p) => (
      <Lesson {...p} kicker={K.p2} title="External: code lives in script.js">
        <Code
          size="md"
          file="script.js"
          code={`document.getElementById("btn").addEventListener('click', function () {\n    alert("external")\n})\n\nconsole.log("Hello from script.js")`}
          out={["Console  →  Hello from script.js", "Click on #btn  →  alert: external"]}
          outLabel="Result"
        />
        <Added>
          The page that loads it needs a button with <code>id="btn"</code> and{" "}
          <code>{'<script src="script.js"></script>'}</code>.
        </Added>
      </Lesson>
    )),

    slide("day-1-engines", "JS engines", (p) => (
      <Lesson {...p} kicker={K.p2} title="JS engine">
        <div
          className="ls-cols"
          style={{ gridTemplateColumns: "560px 1fr", alignItems: "stretch" }}
        >
          <div className="ls-panel is-ink" style={{ justifyContent: "center", gap: 24 }}>
            <span className="ls-k">Definition</span>
            <h3 className="ls-panel-title" style={{ fontSize: 56 }}>
              The program that executes JS code.
            </h3>
          </div>
          <div className="ls-engines" style={{ justifyContent: "center" }}>
            <div className="ls-engine" style={{ gridTemplateColumns: "420px 1fr" }}>
              <strong>V8</strong>
              <span>Chrome · Edge · Opera</span>
            </div>
            <div className="ls-engine" style={{ gridTemplateColumns: "420px 1fr" }}>
              <strong>SpiderMonkey</strong>
              <span>Firefox</span>
            </div>
            <div className="ls-engine" style={{ gridTemplateColumns: "420px 1fr" }}>
              <strong>Chakra</strong>
              <span>IE</span>
            </div>
            <div className="ls-engine" style={{ gridTemplateColumns: "420px 1fr" }}>
              <strong>Nitro</strong>
              <span>Safari</span>
            </div>
          </div>
        </div>
      </Lesson>
    )),

    // ───────────── Part 03 · Variables
    slide("day-1-part-3", "Variables", (p) => (
      <PartOpener
        {...p}
        part="03"
        title="Variables"
        blurb="Containers for data values: declare them, name them, change them."
        topics={["Declare & assign", "Naming rules", "Conventions", "var"]}
      />
    )),

    slide("day-1-variables", "What is a variable?", (p) => (
      <Lesson {...p} kicker={K.p3} title="Variables are containers">
        <p className="ls-lead">
          A variable is a <span className="ls-em">container to store data values</span>. JavaScript
          is <span className="ls-em">dynamically typed</span>.
        </p>
        <div className="ls-cols" style={two}>
          <div className="ls-panel" style={{ justifyContent: "center" }}>
            <span className="ls-k">Declare with a type</span>
            <code className="ls-mono" style={{ fontSize: 72, fontWeight: 700 }}>
              int x = 5;
            </code>
            <p className="ls-muted">The type is written in the declaration.</p>
          </div>
          <div className="ls-stack" style={{ justifyContent: "center" }}>
            <Code size="lg" code={`var x = 10;\n\nx = "mona"`} />
            <p className="ls-muted" style={{ margin: 0, fontSize: 28 }}>
              No type is declared — the same variable can hold a number, then a string.
            </p>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-1-declare-assign", "Declare and assign", (p) => (
      <Lesson {...p} kicker={K.p3} title="Declare, then assign">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.05fr 1fr" }}>
          <Code
            size="lg"
            code={`var x ;  //declare\n\nx =  10; // assign\n\nvar x = 10;\n\nx = "mona"`}
          />
          <div className="ls-flowlist" style={{ justifyContent: "center" }}>
            <div>
              <span>
                <code>var x;</code> creates the container.
              </span>
            </div>
            <div>
              <span>
                <code>x = 10;</code> puts a value in it.
              </span>
            </div>
            <div>
              <span>
                Declare and assign in one line: <code>var x = 10;</code>
              </span>
            </div>
            <div>
              <span>
                <code>x = "mona"</code> the same variable now holds a string.
              </span>
            </div>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-1-naming-rules", "Variable naming rules", (p) => (
      <Lesson {...p} kicker={K.p3} title="Rules of variable naming">
        <Rules
          items={[
            { title: "Only letters, digits, $ and _" },
            { title: "Must not start with a digit" },
            { title: "Cannot use a reserved keyword" },
            { title: "Case sensitive" },
          ]}
        />
      </Lesson>
    )),

    slide("day-1-naming-conventions", "Naming conventions", (p) => (
      <Lesson {...p} kicker={K.p3} title="Naming conventions">
        <div
          className="ls-cols"
          style={{ gridTemplateColumns: "repeat(3, 1fr)", alignItems: "stretch" }}
        >
          {[
            {
              k: "Used in JavaScript",
              t: "Camel Case",
              lang: "js",
              a: "nameOfFirstStudent",
              red: true,
            },
            {
              k: "Used in C++",
              t: "Pascal Case",
              lang: "c++",
              a: "NameOfFirstStudent",
              red: false,
            },
            {
              k: "Used in Python",
              t: "Snake Case",
              lang: "python",
              a: "name_of_first_student",
              red: false,
            },
          ].map((c) => (
            <div
              key={c.t}
              className={`ls-panel ${c.red ? "is-red" : ""}`}
              style={{ justifyContent: "center", gap: 20 }}
            >
              <span className="ls-k">{c.k}</span>
              <h3 className="ls-panel-title">{c.t}</h3>
              <code className="ls-mono" style={{ fontSize: 28, opacity: 0.75 }}>
                nameoffirststudent
              </code>
              <span className="ls-arrow" style={{ textAlign: "left", color: "inherit" }}>
                ↓
              </span>
              <code className="ls-mono" style={{ fontSize: 31, fontWeight: 700 }}>
                {c.a}
              </code>
            </div>
          ))}
        </div>
      </Lesson>
    )),

    slide("day-1-var-reassign", "var: reassign", (p) => (
      <Lesson {...p} kicker={K.p3} title="var: reassign">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.2fr 1fr" }}>
          <Code
            code={`var x = 5.4;\n\nx = 10\n\nconsole.log(x);\n\nconsole.log(typeof x);`}
            out={["10", "number"]}
          />
          <div className="ls-stack" style={{ justifyContent: "center" }}>
            <Note>Reassign: give an existing variable a new value.</Note>
            <Code size="sm" code={`var x = 10;\n\nx = 5;`} />
          </div>
        </div>
      </Lesson>
    )),

    slide("day-1-var-redeclare", "var: redeclare", (p) => (
      <Lesson {...p} kicker={K.p3} title="var: redeclare">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.2fr 1fr" }}>
          <Code code={`var x = 7;\n\nvar x = 5;\n\nconsole.log(x);`} out={["5"]} />
          <div className="ls-stack" style={{ justifyContent: "center" }}>
            <Note>
              Redeclare: declare the same name again with <code>var</code>.
            </Note>
            <p className="ls-muted" style={{ margin: 0, fontSize: 28 }}>
              The second declaration wins — <code className="ls-mono">x</code> is 5.
            </p>
          </div>
        </div>
      </Lesson>
    )),

    // ───────────── Part 04 · Datatypes
    slide("day-1-part-4", "Datatypes", (p) => (
      <PartOpener
        {...p}
        part="04"
        title="Datatypes"
        blurb="Primitive values and reference values."
        topics={["Primitive types", "Non-primitive: Object", "typeof"]}
      />
    )),

    slide("day-1-datatype-map", "Datatype map", (p) => (
      <Lesson {...p} kicker={K.p4} title="Datatypes at a glance">
        <div className="ls-root">Datatypes</div>
        <svg className="ls-tree-svg" viewBox="0 0 1700 90" aria-hidden="true">
          <path
            d="M850 0 V30 M498 30 H1368 M498 30 V90 M1368 30 V90"
            stroke="var(--primary)"
            strokeWidth="5"
            fill="none"
          />
        </svg>
        <div
          className="ls-cols"
          style={{ gridTemplateColumns: "1.5fr 1fr", marginTop: -10, alignItems: "stretch" }}
        >
          <div className="ls-panel" style={{ gap: 22 }}>
            <h3 className="ls-panel-title">Primitive</h3>
            <Chips
              items={["number", "string", "boolean", "undefined", "null", "bigint", "Symbol"]}
            />
          </div>
          <div className="ls-panel is-ink" style={{ gap: 22 }}>
            <h3 className="ls-panel-title">
              Non-primitive{" "}
              <span className="ls-muted" style={{ fontWeight: 500, fontSize: 30 }}>
                (reference)
              </span>
            </h3>
            <Chips items={["Object"]} solid />
          </div>
        </div>
      </Lesson>
    )),

    slide("day-1-primitives", "Primitive types", (p) => (
      <Lesson {...p} kicker={K.p4} title="The primitive types">
        <div className="ls-types">
          <div className="ls-type-row">
            <span className="ls-type-name">number</span>
            <span className="ls-type-desc">integers and floating point numbers</span>
            <span className="ls-type-ex">4 , 2.5</span>
          </div>
          <div className="ls-type-row">
            <span className="ls-type-name">string</span>
            <span className="ls-type-desc">sequence of characters</span>
            <span className="ls-type-ex">"" &nbsp;'' &nbsp;``</span>
          </div>
          <div className="ls-type-row">
            <span className="ls-type-name">boolean</span>
            <span className="ls-type-desc">true , false</span>
            <span className="ls-type-ex">var x = false</span>
          </div>
          <div className="ls-type-row">
            <span className="ls-type-name">undefined</span>
            <span className="ls-type-desc">standalone datatype has undefined value</span>
            <span className="ls-type-ex">var x;</span>
          </div>
          <div className="ls-type-row">
            <span className="ls-type-name">null</span>
            <span className="ls-type-desc">standalone datatype has null value</span>
            <span className="ls-type-ex">var x = null;</span>
          </div>
          <div className="ls-type-row">
            <span className="ls-type-name">bigint</span>
            <span className="ls-type-desc">Self study</span>
            <span className="ls-type-ex">
              1475757777777777777777777777777777099338n + 234757575777777777777739939n
            </span>
          </div>
          <div className="ls-type-row">
            <span className="ls-type-name">Symbol</span>
            <span className="ls-type-desc">(ES6)</span>
            <span className="ls-type-ex" />
          </div>
        </div>
      </Lesson>
    )),

    slide("day-1-number-string", "Strings and template literals", (p) => (
      <Lesson {...p} kicker={K.p4} title="string: a template literal">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.8fr 1fr" }}>
          <Code
            size="md"
            code={
              "var age = 20;\nvar message = `firstname is mona and age is ${age}`;\n\nconsole.log(message);\nconsole.log(typeof message);"
            }
            out={["firstname is mona and age is 20", "string"]}
          />
          <div className="ls-stack" style={{ justifyContent: "center", gap: 20 }}>
            <span className="ls-k">number</span>
            <Chips items={["4", "2.5"]} />
            <span className="ls-k">string</span>
            <Chips items={['""', "''", "``"]} />
            <p className="ls-muted" style={{ margin: 0, fontSize: 26 }}>
              With backticks, <code className="ls-mono">{"${age}"}</code> inserts the variable's
              value into the text.
            </p>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-1-boolean-undefined-null", "boolean, undefined, null", (p) => (
      <Lesson {...p} kicker={K.p4} title="boolean, undefined, null">
        <div className="ls-cols" style={{ gridTemplateColumns: "repeat(3, 1fr)", flex: "none" }}>
          <Code
            size="sm"
            code={`var x = false\n\nconsole.log(x, typeof x);`}
            out={["false boolean"]}
          />
          <Code
            size="sm"
            code={`var x;\n\nconsole.log(x, typeof x);`}
            out={["undefined undefined"]}
          />
          <Code
            size="sm"
            code={`var x = null;\n\nconsole.log(x, typeof x);`}
            out={["null object"]}
          />
        </div>
        <Added>
          <code>typeof null</code> prints <code>"object"</code> — a long-standing JavaScript quirk.
          The type of <code>null</code> is still the standalone null type.
        </Added>
      </Lesson>
    )),

    // ───────────── Part 05 · Operators
    slide("day-1-part-5", "Operators", (p) => (
      <PartOpener
        {...p}
        part="05"
        title="Operators in JS"
        blurb="The groups of operators, and how + and − behave with different types."
        topics={["Types of operators", "The + rules", "The − rules"]}
      />
    )),

    slide("day-1-operator-types", "Types of operators", (p) => (
      <Lesson {...p} kicker={K.p5} title="Types of operators">
        <div className="ls-ops" style={{ justifyContent: "center", flex: 1 }}>
          <div className="ls-ops-row" style={{ padding: "30px 0" }}>
            <strong>Arithmetic</strong>
            <Chips items={["+", "-", "*", "/", "%"]} />
          </div>
          <div className="ls-ops-row" style={{ padding: "30px 0" }}>
            <strong>Assignment</strong>
            <Chips items={["=", "+=", "-=", "++", "--"]} />
          </div>
          <div className="ls-ops-row" style={{ padding: "30px 0" }}>
            <strong>Comparison</strong>
            <Chips items={[">", "<", ">=", "==", "==="]} />
          </div>
          <div className="ls-ops-row" style={{ padding: "30px 0" }}>
            <strong>Logical</strong>
            <Chips items={["&&", "||", "!"]} />
          </div>
        </div>
      </Lesson>
    )),

    slide("day-1-plus-rules", "The + operator", (p) => (
      <Lesson {...p} kicker={K.p5} title="The + operator">
        <div className="ls-rt">
          <div className="ls-rt-row">
            <code>number + number</code>
            <span className="ls-arrow">→</span>
            <span>numeric addition</span>
          </div>
          <div className="ls-rt-row">
            <code>number + string</code>
            <span className="ls-arrow">→</span>
            <span>concatenation</span>
          </div>
          <div className="ls-rt-row">
            <code>string + number</code>
            <span className="ls-arrow">→</span>
            <span>concatenation</span>
          </div>
          <div className="ls-rt-row">
            <code>string + string</code>
            <span className="ls-arrow">→</span>
            <span>concatenation</span>
          </div>
          <div className="ls-rt-row">
            <code>boolean + number</code>
            <span className="ls-arrow">→</span>
            <span>the boolean is converted to a number</span>
          </div>
          <div className="ls-rt-row">
            <code>boolean + string</code>
            <span className="ls-arrow">→</span>
            <span>the string forces concatenation</span>
          </div>
          <div className="ls-rt-row">
            <code>undefined + number</code>
            <span className="ls-arrow">→</span>
            <span>undefined becomes NaN, and NaN + number → NaN</span>
          </div>
          <div className="ls-rt-row">
            <code>NaN + anything</code>
            <span className="ls-arrow">→</span>
            <span>NaN (except when a string is involved)</span>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-1-minus-rules", "The - operator", (p) => (
      <Lesson {...p} kicker={K.p5} title="The − operator">
        <div
          className="ls-panel is-red"
          style={{ padding: "26px 44px 34px", borderRadius: "60px 24px 24px 24px" }}
        >
          <span className="ls-k">Always</span>
          <h3 className="ls-panel-title">converts its operands to numbers</h3>
        </div>
        <div className="ls-rt">
          <div className="ls-rt-row">
            <code>string − number</code>
            <span className="ls-arrow">→</span>
            <span>string converted to number</span>
          </div>
          <div className="ls-rt-row">
            <code>number − string</code>
            <span className="ls-arrow">→</span>
            <span>string converted to number</span>
          </div>
          <div className="ls-rt-row">
            <code>string − string</code>
            <span className="ls-arrow">→</span>
            <span>both strings converted to numbers</span>
          </div>
          <div className="ls-rt-row">
            <code>boolean − number</code>
            <span className="ls-arrow">→</span>
            <span>a number</span>
          </div>
          <div className="ls-rt-row">
            <code>undefined − number</code>
            <span className="ls-arrow">→</span>
            <span>NaN</span>
          </div>
          <div className="ls-rt-row">
            <code>NaN − anything</code>
            <span className="ls-arrow">→</span>
            <span>NaN</span>
          </div>
        </div>
      </Lesson>
    )),

    // ───────────── Part 06 · Coercion & conversion
    slide("day-1-part-6", "Coercion & conversion", (p) => (
      <PartOpener
        {...p}
        part="06"
        title="Coercion & conversion"
        blurb="When JavaScript changes the type for you, and when the type comes in wrong."
        topics={["Coercion", "Evaluation order", "prompt() and Number()", "Falsy values"]}
      />
    )),

    slide("day-1-coercion", "Coercion", (p) => (
      <Lesson {...p} kicker={K.p6} title="Coercion">
        <div className="ls-cols" style={{ ...two, alignItems: "stretch" }}>
          <div className="ls-panel is-red" style={{ justifyContent: "center", gap: 22 }}>
            <span className="ls-k">Coercion</span>
            <h3 className="ls-panel-title" style={{ fontSize: 54 }}>
              Implicitly convert from one datatype to another datatype.
            </h3>
          </div>
          <Code
            code={`var x = "mona";\n\nvar y = " mohamed";\n\nconsole.log(x + y);`}
            out={["mona mohamed"]}
          />
        </div>
      </Lesson>
    )),

    slide("day-1-left-to-right", "Evaluation order", (p) => (
      <Lesson {...p} kicker={K.p6} title="Left to right: the first string wins">
        <div className="ls-cols" style={{ ...two, flex: "none" }}>
          <Trace
            expr={'console.log(3 + 5 + 2 + "9");'}
            steps={[
              ["3 + 5", "8"],
              ["8 + 2", "10"],
              ['10 + "9"', '"109"'],
            ]}
            result="109"
          />
          <Trace
            expr={'console.log("9" + 3 + 5 + 2);'}
            steps={[
              ['"9" + 3', '"93"'],
              ['"93" + 5', '"935"'],
              ['"935" + 2', '"9352"'],
            ]}
            result="9352"
          />
        </div>
        <Note>
          Operators run left to right: numbers add up until a string appears, then everything is
          concatenation.
        </Note>
      </Lesson>
    )),

    slide("day-1-coercion-ledger", "Coercion with boolean, undefined, NaN, null", (p) => (
      <Lesson {...p} kicker={K.p6} title="boolean, undefined, NaN, null">
        <p className="slide-caption ls-muted" style={{ margin: 0 }}>
          Each expression is wrapped in <span className="ls-mono">console.log( … )</span>
        </p>
        <Ledger rows={COERCION_ROWS} />
      </Lesson>
    )),

    slide("day-1-minus-traces", "Minus converts to numbers", (p) => (
      <Lesson {...p} kicker={K.p6} title="Minus always converts to numbers">
        <div className="ls-cols" style={{ ...two, flex: "none" }}>
          <Trace
            expr={'console.log(10 - "mona");'}
            steps={[
              ['Number("mona")', "NaN"],
              ["10 - NaN", "NaN"],
            ]}
            result="NaN"
          />
          <Trace
            expr={'console.log(NaN - "5");'}
            steps={[
              ['Number("5")', "5"],
              ["NaN - 5", "NaN"],
            ]}
            result="NaN"
          />
        </div>
      </Lesson>
    )),

    slide("day-1-power-comma", "Exponent and comma operators", (p) => (
      <Lesson {...p} kicker={K.p6} title="** and the comma operator">
        <div className="ls-cols" style={two}>
          <div className="ls-stack">
            <Code code={"console.log(3 ** 2);"} out={["9"]} />
          </div>
          <div className="ls-stack">
            <Code
              code={`var x = 2;\n\nvar y = (x += 1, x * 2)\n\nconsole.log(x);\nconsole.log(y);`}
              out={["3", "6"]}
            />
            <Note>
              <code>x += 1</code> makes x 3, then <code>x * 2</code> gives 6 to y.
            </Note>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-1-conversion", "Conversion: prompt and Number", (p) => (
      <Lesson {...p} kicker={K.p6} title="Conversion">
        <div className="ls-cols" style={two}>
          <div className="ls-stack">
            <Code
              size="sm"
              code={`var x = prompt("Enter your age");\n\nconsole.log(x);\n\nconsole.log(x, typeof x);\nconsole.log(x + 10);`}
              out={["25", "25 string", "2510"]}
              outLabel="Output · if the user types 25"
            />
            <Note>
              prompt() gives back a string, so <code>x + 10</code> concatenates.
            </Note>
          </div>
          <div className="ls-stack">
            <Code
              size="sm"
              code={`var x = "5.3t";\n\nconsole.log(Number(x));\n\n\nconsole.log(Number(x));`}
              out={["NaN", "NaN"]}
            />
            <Note>
              <code>Number("5.3t")</code> cannot read the text as a number, so the result is NaN.
            </Note>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-1-falsy", "Falsy values", (p) => (
      <Lesson {...p} kicker={K.p6} title="Falsy values">
        <Chips items={["0", "NaN", "null", "undefined", "''", '""']} solid />
        <Code code={"console.log(Boolean(-1)); //true"} out={["true"]} />
        <Note>
          <code>-1</code> is not in the falsy list, so <code>Boolean(-1)</code> is true.
        </Note>
      </Lesson>
    )),

    // ───────────── Part 07 · Operators, continued
    slide("day-1-part-7", "Operators, continued", (p) => (
      <PartOpener
        {...p}
        part="07"
        title="Operators, continued"
        blurb="Assignment, increment, comparison and logical operators."
        topics={["Assignment", "++ and --", "== vs ===", "Short-circuiting"]}
      />
    )),

    slide("day-1-assignment", "Assignment operators", (p) => (
      <Lesson {...p} kicker={K.p7} title="Assignment operators">
        <div className="ls-cols" style={{ gridTemplateColumns: "1fr 1.3fr" }}>
          <div className="ls-stack" style={{ justifyContent: "center" }}>
            <Chips items={["=", "+=", "-=", "++", "--"]} />
            <Note>
              <code>x += 2</code> is the same as <code>x = x + 2</code>.
            </Note>
          </div>
          <Code code={`var x = 5;\n\nx += 2; // x = x + 2\n\nconsole.log(x);`} out={["7"]} />
        </div>
      </Lesson>
    )),

    slide("day-1-increment", "++ and --", (p) => (
      <Lesson {...p} kicker={K.p7} title="x++ and ++x">
        <div className="ls-cols" style={{ ...two, flex: "none" }}>
          <div className="ls-stack">
            <Code
              size="sm"
              code={`var x = 5;\nconsole.log(x++); //5\n\n// 6\nconsole.log(++x); // 7`}
              out={["5", "7"]}
            />
            <Note>
              <code>x++</code> gives the current value, then adds 1. <code>++x</code> adds 1, then
              gives the value.
            </Note>
          </div>
          <div className="ls-stack">
            <Code
              size="sm"
              code={`var x = 3;\n\nconsole.log(x++); //3\nconsole.log(x);  //4\nconsole.log(++x); //5\nconsole.log(x++); //5\nconsole.log(x); //6`}
              out={["3 · 4 · 5 · 5 · 6"]}
              outLabel="Output · one per line"
            />
          </div>
        </div>
      </Lesson>
    )),

    slide("day-1-comparison", "Comparison operators", (p) => (
      <Lesson {...p} kicker={K.p7} title="Comparison operators">
        <div className="ls-cols" style={{ gridTemplateColumns: "1fr 1.3fr" }}>
          <div className="ls-stack" style={{ justifyContent: "center" }}>
            <Chips items={[">", "<", ">=", "==", "==="]} />
          </div>
          <div className="ls-stack" style={{ justifyContent: "center" }}>
            <Code code={"console.log(true < 3);"} out={["true"]} />
            <Note>
              The boolean <code>true</code> is converted to 1, so the comparison is{" "}
              <code>1 &lt; 3</code>.
            </Note>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-1-equality", "== vs ===", (p) => (
      <Lesson {...p} kicker={K.p7} title="== vs ===">
        <div className="ls-cols" style={{ ...two, alignItems: "stretch" }}>
          <div className="ls-panel" style={{ gap: 10 }}>
            <span className="ls-k">==</span>
            <h3 className="ls-panel-title">Loose equality operator</h3>
            <p>
              <strong>Performs coercion</strong>
            </p>
            {EQUALITY_ROWS.slice(0, 2).map((r) => (
              <div className="ls-mini" key={r.expr}>
                <code>{r.expr}</code>
                <span className="ls-arrow">→</span>
                <b>{r.result}</b>
              </div>
            ))}
          </div>
          <div className="ls-panel is-ink" style={{ gap: 10 }}>
            <span className="ls-k">===</span>
            <h3 className="ls-panel-title">Strict equality operator</h3>
            <p>
              <strong>Does not perform coercion</strong>
            </p>
            {EQUALITY_ROWS.slice(2).map((r) => (
              <div className="ls-mini" key={r.expr}>
                <code>{r.expr}</code>
                <span className="ls-arrow">→</span>
                <b>{r.result}</b>
              </div>
            ))}
          </div>
        </div>
      </Lesson>
    )),

    slide("day-1-logical", "Logical operators and short-circuiting", (p) => (
      <Lesson {...p} kicker={K.p7} title="Logical operators & short-circuiting">
        <Chips items={["&&", "||", "!"]} />
        <Code
          code={`console.log(5 && undefined && 2);\n\nconsole.log(0 || null || 2);`}
          out={["undefined", "2"]}
        />
        <Added>
          Short-circuiting: evaluation stops as soon as the result is known, and the value it
          stopped at is returned.
        </Added>
      </Lesson>
    )),

    slide("day-1-default-value", "Short-circuit in practice", (p) => (
      <Lesson {...p} kicker={K.p7} title="Short-circuit in practice">
        <div className="ls-cols" style={{ gridTemplateColumns: "1fr 1.3fr" }}>
          <div className="ls-stack">
            <Code
              size="sm"
              code={`var user;\n\nuser && alert("hello, " + user)`}
              out={["(nothing — user is undefined)"]}
            />
            <Note>
              alert runs only when <code>user</code> has a value.
            </Note>
          </div>
          <div className="ls-stack">
            <Code
              size="sm"
              label="JavaScript · default value"
              code={`var username = prompt("Enter your name") || 'guest'\n\nconsole.log(username);`}
              out={["guest"]}
              outLabel="Output · if the user enters nothing"
            />
            <Note>
              If the left side is falsy, the default <code>'guest'</code> is used.
            </Note>
          </div>
        </div>
      </Lesson>
    )),

    // ───────────── Part 08 · Control statements & looping
    slide("day-1-part-8", "Control statements & looping", (p) => (
      <PartOpener
        {...p}
        part="08"
        title="Control statements & looping"
        blurb="Make decisions and repeat work."
        topics={["if / else if / else", "switch", "Ternary operator", "for, while, do…while"]}
      />
    )),

    slide("day-1-if-else", "if / else if / else", (p) => (
      <Lesson {...p} kicker={K.p8} title="if / else if / else">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.25fr 1fr" }}>
          <Code
            size="sm"
            code={`if (5 < 3)\n    console.log("5 is greater than 3");\n\nelse if (3 > 2) {\n\n    console.log("3 is greater than 2");\n\n}\nelse\n    console.log("5 is less than 3");`}
            out={["3 is greater than 2"]}
          />
          <div className="ls-flowlist" style={{ justifyContent: "center" }}>
            <div>
              <span>
                <code>5 &lt; 3</code> is false, so the first block is skipped.
              </span>
            </div>
            <div>
              <span>
                <code>3 &gt; 2</code> is true, so this block runs.
              </span>
            </div>
            <div>
              <span>
                <code>else</code> is not reached.
              </span>
            </div>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-1-switch", "switch", (p) => (
      <Lesson {...p} kicker={K.p8} title="switch">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.3fr 1fr" }}>
          <Code
            size="sm"
            code={`var day = 'monday';\n\n// strict equality operator\nswitch (day) {\n    case 'sunday':\n    case 'monday':\n        console.log('sunday or monday');\n        break\n    default:\n        console.log("Not a valid day");\n}`}
            out={["sunday or monday"]}
          />
          <div className="ls-flowlist" style={{ justifyContent: "center" }}>
            <div>
              <span>
                <code>day</code> is compared with each case using strict equality.
              </span>
            </div>
            <div>
              <span>
                <code>'sunday'</code> and <code>'monday'</code> share one block.
              </span>
            </div>
            <div>
              <span>
                <code>break</code> leaves the switch.
              </span>
            </div>
            <div>
              <span>
                <code>default</code> runs when no case matches.
              </span>
            </div>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-1-ternary", "Ternary operator", (p) => (
      <Lesson {...p} kicker={K.p8} title="Ternary operator">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.3fr 1fr" }}>
          <Code
            size="sm"
            code={`var age = 19;\n\nvar result = age > 20\n    ? 'age is greater than 20'\n    : age > 15\n        ? 'greater than 15'\n        : 'less than 15'\n\nconsole.log(result);`}
            out={["greater than 15"]}
          />
          <div className="ls-flowlist" style={{ justifyContent: "center" }}>
            <div>
              <span>
                <code>age &gt; 20</code> is false, so move to the next condition.
              </span>
            </div>
            <div>
              <span>
                <code>age &gt; 15</code> is true, so the result is <code>'greater than 15'</code>.
              </span>
            </div>
            <div className="ls-muted">
              <span style={{ fontSize: 24 }}>
                Shown on several lines for readability; the original is one line.
              </span>
            </div>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-1-for", "for loop", (p) => (
      <Lesson {...p} kicker={K.p8} title="for loop">
        <div className="ls-cols" style={{ gridTemplateColumns: "1.1fr 1fr" }}>
          <Code
            code={`for (var i = 0; i < 10; i++) {\n\n    if (i == 5)\n        continue\n    console.log(i);\n\n}`}
            out={["0 1 2 3 4 6 7 8 9"]}
            outLabel="Output · one number per line"
          />
          <div className="ls-flowlist" style={{ justifyContent: "center" }}>
            <div>
              <span>
                <code>var i = 0</code> starts the counter.
              </span>
            </div>
            <div>
              <span>
                <code>i &lt; 10</code> is checked before every pass.
              </span>
            </div>
            <div>
              <span>
                <code>i++</code> runs after every pass.
              </span>
            </div>
            <div>
              <span>
                <code>continue</code> skips the rest of a pass: 5 is never printed.
              </span>
            </div>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-1-while", "while and do...while", (p) => (
      <Lesson {...p} kicker={K.p8} title="while and do…while">
        <div className="ls-cols" style={{ ...two, flex: "none" }}>
          <Code
            size="sm"
            code={`var i = 0;\n\nwhile (i < 10) {\n\n    console.log(i);\n    i++\n\n}`}
            out={["0 1 2 … 9"]}
            outLabel="Output · one number per line"
          />
          <Code
            size="sm"
            code={`var i = 0;\n\ndo {\n    console.log(i);\n    i++\n\n} while (i < 10)`}
            out={["0 1 2 … 9"]}
            outLabel="Output · one number per line"
          />
        </div>
        <Added>
          <code>while</code> checks the condition before each pass; <code>do…while</code> runs the
          body first, so it always runs at least once.
        </Added>
      </Lesson>
    )),

    // ───────────── Part 09 · Communication with user
    slide("day-1-part-9", "Communication with user", (p) => (
      <PartOpener
        {...p}
        part="09"
        title="Communication with user"
        blurb="Ask the user, tell the user, and write to the page."
        topics={["prompt", "alert", "confirm", "console.log", "document.writeln"]}
      />
    )),

    slide("day-1-user-methods", "Ways to communicate", (p) => (
      <Lesson {...p} kicker={K.p9} title="Talking to the user">
        <div className="ls-ops" style={{ justifyContent: "center", flex: 1 }}>
          {[
            ['prompt("Enter your age")', "asks the user to type a value — returns a string"],
            ['alert("hello, " + user)', "shows a message"],
            ['confirm("Are you sure you want to delete this item?")', "asks the user to confirm"],
            ["console.log(x)", "prints to the console"],
            ['document.writeln("Hello from js")', "writes into the page"],
          ].map(([c, t]) => (
            <div
              className="ls-ops-row"
              key={c}
              style={{ gridTemplateColumns: "1020px 1fr", padding: "22px 0" }}
            >
              <code
                className="ls-mono"
                style={{ fontSize: 30, fontWeight: 600, color: "var(--primary-deep)" }}
              >
                {c}
              </code>
              <span style={{ fontSize: 28 }}>{t}</span>
            </div>
          ))}
        </div>
      </Lesson>
    )),

    slide("day-1-confirm-writeln", "confirm and document.writeln", (p) => (
      <Lesson {...p} kicker={K.p9} title="confirm and document.writeln">
        <Code
          code={'console.log(confirm("Are you sure you want to delete this item?"));'}
          size="sm"
          out={["true  (OK)   ·   false  (Cancel)"]}
        />
        <Code
          code={'document.writeln("<h></h>")\ndocument.writeln("Hello from js")'}
          size="sm"
          out={["Hello from js  — written into the page"]}
          outLabel="Page"
        />
      </Lesson>
    )),

    // ───────────── Recap and closing
    slide("day-1-recap", "Recap", (p) => (
      <Lesson {...p} kicker="Day 01 · Recap" title="Day 1 in one page">
        <div className="ls-cols" style={two}>
          <Rules
            items={[
              { title: "JavaScript", text: "High level, multi paradigm — web, mobile, desktop" },
              { title: "Including JS", text: "Inline, internal, external · run by a JS engine" },
              { title: "Variables", text: "var · dynamically typed · camelCase names" },
              { title: "Datatypes", text: "7 primitive types + Object (reference)" },
            ]}
          />
          <Rules
            items={[
              { title: "Operators", text: "Arithmetic, assignment, comparison, logical" },
              {
                title: "Coercion & conversion",
                text: "Implicit coercion · prompt() → string · falsy",
              },
              { title: "Control & loops", text: "if · switch · ternary · for · while · do…while" },
              {
                title: "Talking to the user",
                text: "prompt · alert · confirm · console.log · writeln",
              },
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-1-closing", "Questions", (p) => (
      <SlideLayout {...p} theme="ink" kicker="Day 01 · Closing">
        <div className="closing-content">
          <div className="slide-kicker">End of Day 01</div>
          <h2 className="slide-title-lg">
            Questions?
            <br />
            <span className="text-primary">Time to practice.</span>
          </h2>
          <p className="slide-body-lg">Self study: bigint (see Datatypes).</p>
        </div>
      </SlideLayout>
    )),
  ],
};
