import { useState } from "react";
import { Callout, Lesson } from "../presentation/lesson-kit";
import { slide } from "../presentation/lesson-helpers";
import type { SlideDefinition } from "../presentation/types";
import { DEMOS, SNIPPETS } from "./day-1-demos";
import { checkName, toCamel, toKebab, toPascal, toSnake, TYPEOF_ITEMS, lit } from "./day-1-engine";
import { LiveCode } from "./day-1-labs";
import { Btn, Choice, CodeView, MemBox, Pill, Seg, TraceView, TypeTag, kindOf } from "./day-1-ui";

const K = {
  p1: "Part 01 · The story of JavaScript",
  p2: "Part 02 · Including JavaScript",
  p3: "Part 03 · Variables",
  p4: "Part 04 · Datatypes",
};

/* ───────── part 1 ───────── */

function Journey() {
  const stops = [
    ["01", "Story", "Where JS came from"],
    ["02", "Include", "Put it in a page"],
    ["03", "Variables", "Boxes for values"],
    ["04", "Datatypes", "What values are"],
    ["05", "Operators", "Work with values"],
    ["06", "Coercion", "When types mix"],
    ["07", "More operators", "Compare and combine"],
    ["08", "Control flow", "Decide and repeat"],
    ["09", "The user", "Ask and answer"],
  ] as const;
  const [at, setAt] = useState(0);
  return (
    <div className="d1-col" style={{ gap: 22 }}>
      <div className="d1-row" style={{ flexWrap: "wrap", gap: 12 }}>
        {stops.map(([n, t], i) => (
          <Choice key={n} on={i === at} onClick={() => setAt(i)}>
            <b>{n}</b> {t}
          </Choice>
        ))}
      </div>
      <div className="d1-card is-soft" key={at}>
        <span className="d1-cap">Station {stops[at]?.[0]}</span>
        <h3 className="d1-h3">{stops[at]?.[1]}</h3>
        <p className="d1-lead">{stops[at]?.[2]}</p>
      </div>
      <p className="d1-small">
        By the end of today you will build one thing with every station: a{" "}
        <b>cinema ticket kiosk</b> that asks an age, picks a price and asks to confirm.
      </p>
    </div>
  );
}

function Layers() {
  const [on, setOn] = useState({ html: true, css: false, js: false });
  const [likes, setLikes] = useState(0);
  const tog = (k: "html" | "css" | "js") => setOn((o) => ({ ...o, [k]: !o[k] }));
  return (
    <div className="d1-row" style={{ gap: 40 }}>
      <div className="d1-col" style={{ width: 520 }}>
        <Choice on={on.html} onClick={() => tog("html")}>
          HTML · structure — "there is a button"
        </Choice>
        <Choice on={on.css} onClick={() => tog("css")}>
          CSS · looks — "make it red and round"
        </Choice>
        <Choice on={on.js} onClick={() => tog("js")}>
          JavaScript · behaviour — "count the clicks"
        </Choice>
        <p className="d1-hint">Switch the layers on and off, then click the button.</p>
      </div>
      <div className="d1-card d1-grow d1-center" style={{ minHeight: 420, gap: 22 }}>
        {on.html ? (
          <button
            type="button"
            onClick={() => on.js && setLikes((n) => n + 1)}
            style={
              on.css
                ? {
                    background: "var(--gradient-red)",
                    color: "#fff",
                    border: 0,
                    borderRadius: 999,
                    padding: "22px 52px",
                    font: "700 40px var(--font-display)",
                    boxShadow: "0 12px 30px rgb(0 0 0 / .25)",
                  }
                : { font: "32px serif" }
            }
          >
            ♥ Like {on.js ? likes : ""}
          </button>
        ) : (
          <span className="d1-hint">No HTML, nothing to show.</span>
        )}
        <p className="d1-small">
          {on.js ? "Alive: it reacts." : on.css ? "Styled but lifeless." : "Plain but present."}
        </p>
      </div>
    </div>
  );
}

function Definition() {
  const facts = [
    ["High-level", "You write readable code; the engine deals with the hardware."],
    ["Interpreted / JIT", "Engines run the source directly and compile hot code on the fly."],
    ["Dynamically typed", "A variable has no fixed type. Values do."],
    ["Multi-paradigm", "Procedural, object-oriented and functional styles all work."],
  ] as const;
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="d1-col">
      <p className="d1-lead">
        JavaScript is the programming language of the web. Tap each term to see what it means.
      </p>
      <div className="d1-row" style={{ gap: 20 }}>
        {facts.map(([t, d], i) => (
          <button
            key={t}
            type="button"
            className={`d1-card ${open === i ? "is-red" : ""} d1-grow`}
            style={{ cursor: "pointer", minHeight: 230, textAlign: "left" }}
            onClick={() => setOpen(open === i ? null : i)}
          >
            <h3 className="d1-h3" style={{ fontSize: 34 }}>
              {t}
            </h3>
            {open === i && (
              <p className="d1-small" style={{ color: "inherit" }}>
                {d}
              </p>
            )}
          </button>
        ))}
      </div>
      <Callout kind="mistake">
        JavaScript is <b>not</b> Java. They are two different languages; the name was marketing.
      </Callout>
    </div>
  );
}

const HISTORY = [
  [
    "1995",
    "Born in 10 days",
    "Brendan Eich at Netscape creates it for Netscape Navigator. First called Mocha, then LiveScript, then JavaScript.",
  ],
  [
    "1997",
    "Standardised",
    "ECMAScript becomes the official standard managed by Ecma International.",
  ],
  ["2009", "Leaves the browser", "Node.js runs JavaScript on servers, using Chrome's V8 engine."],
  [
    "2015",
    "ES6",
    "A big update: let, const, arrow functions, classes, template literals and more.",
  ],
  ["Today", "A new edition every year", "Browsers, servers, phones and desktop apps all run it."],
] as const;

function Timeline() {
  const [i, setI] = useState(0);
  const h = HISTORY[i];
  return (
    <div className="d1-col" style={{ gap: 26 }}>
      <div className="d1-row" style={{ gap: 0, alignItems: "center" }}>
        {HISTORY.map(([y], k) => (
          <div key={y} className="d1-row" style={{ flex: 1, alignItems: "center", gap: 0 }}>
            <button
              type="button"
              className={`d1-choice ${k === i ? "is-on" : ""}`}
              onClick={() => setI(k)}
              aria-pressed={k === i}
            >
              {y}
            </button>
            {k < HISTORY.length - 1 && (
              <span
                style={{
                  flex: 1,
                  height: 6,
                  background: k < i ? "var(--primary)" : "var(--border)",
                }}
              />
            )}
          </div>
        ))}
      </div>
      <div className="d1-card is-soft" key={i} style={{ minHeight: 240 }}>
        <h3 className="d1-h3">{h?.[1]}</h3>
        <p className="d1-lead">{h?.[2]}</p>
      </div>
    </div>
  );
}

function Uses() {
  const places = [
    [
      "Browser",
      "Make pages react to clicks, forms and scrolling.",
      "document.querySelector('button')",
    ],
    ["Server", "Node.js answers requests and talks to databases.", "http.createServer(...)"],
    ["Mobile", "React Native and web apps in your pocket.", "<App />"],
    ["Desktop", "VS Code, Slack and Discord are JavaScript apps.", "Electron"],
    ["Games & IoT", "Canvas games, robots and sensors.", "canvas.getContext('2d')"],
  ] as const;
  const [i, setI] = useState(0);
  return (
    <div className="d1-row" style={{ gap: 30 }}>
      <div className="d1-col" style={{ width: 480 }}>
        {places.map(([t], k) => (
          <Choice key={t} on={i === k} onClick={() => setI(k)}>
            {t}
          </Choice>
        ))}
      </div>
      <div className="d1-card is-soft d1-grow" key={i} style={{ justifyContent: "center" }}>
        <h3 className="d1-h3">{places[i]?.[0]}</h3>
        <p className="d1-lead">{places[i]?.[1]}</p>
        <code className="d1-mono" style={{ fontSize: 30, color: "var(--primary-deep)" }}>
          {places[i]?.[2]}
        </code>
      </div>
    </div>
  );
}

/* ───────── part 2 ───────── */

const WAYS = {
  inline: {
    file: "index.html",
    code: `<button onclick="alert('Hi')">Click</button>`,
    pros: "Fastest to write. Fine for a one-line demo.",
    cons: "Mixes behaviour into the markup and cannot be reused.",
  },
  internal: {
    file: "index.html",
    code: `<script>\n  alert("Hi");\n</script>`,
    pros: "Everything in one file. Good for small pages.",
    cons: "The code cannot be shared between pages.",
  },
  external: {
    file: "index.html + script.js",
    code: `<script src="script.js"></script>`,
    pros: "Reusable, cacheable and clean. This is the real-project way.",
    cons: "One more file to load.",
  },
} as const;

function Including() {
  const [w, setW] = useState<keyof typeof WAYS>("inline");
  const d = WAYS[w];
  return (
    <div className="d1-col">
      <Seg
        label="way"
        value={w}
        onChange={setW}
        options={[
          { id: "inline", label: "Inline" },
          { id: "internal", label: "Internal" },
          { id: "external", label: "External" },
        ]}
      />
      <div className="d1-row" style={{ gap: 28 }}>
        <div className="d1-grow">
          <CodeView code={d.code} file={d.file} label="HTML" size="lg" />
        </div>
        <div className="d1-col d1-grow" key={w}>
          <div className="d1-card">
            <span className="d1-cap">Good</span>
            <p className="d1-lead">{d.pros}</p>
          </div>
          <div className="d1-card is-ghost">
            <span className="d1-cap">Watch out</span>
            <p className="d1-lead">{d.cons}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

const LOAD = [
  "Browser reads the HTML from top to bottom.",
  "It meets the <script src> tag and stops to download script.js.",
  "The script runs. Elements below it do not exist yet.",
  "The rest of the page is read and drawn.",
];

function External() {
  const [s, setS] = useState(0);
  const [place, setPlace] = useState<"head" | "end">("head");
  const bad = place === "head";
  return (
    <div className="d1-col">
      <Seg
        label="script position"
        value={place}
        onChange={(v) => (setPlace(v), setS(0))}
        options={[
          { id: "head", label: "Script before the button" },
          { id: "end", label: "Script after the button" },
        ]}
      />
      <div className="d1-row" style={{ gap: 28 }}>
        <div className="d1-grow">
          <CodeView
            size="sm"
            file="index.html"
            label="HTML"
            code={
              bad
                ? `<script src="script.js"></script>\n<button id="btn">Click</button>`
                : `<button id="btn">Click</button>\n<script src="script.js"></script>`
            }
          />
          <CodeView
            size="sm"
            file="script.js"
            label="JavaScript"
            code={`var btn = document.getElementById("btn");\nconsole.log(btn);`}
          />
        </div>
        <div className="d1-col d1-grow">
          <p className="d1-note" key={`${place}${s}`}>
            {LOAD[Math.min(s, LOAD.length - 1)]}
          </p>
          {s >= 2 && (
            <div className={`d1-card ${bad ? "is-ghost" : "is-soft"}`}>
              <span className="d1-cap">console</span>
              <code className="d1-mono" style={{ fontSize: 32 }}>
                {bad ? "null" : '<button id="btn">'}
              </code>
              <p className="d1-small">
                {bad
                  ? "The button is not in the page yet, so getElementById finds nothing."
                  : "The button already exists, so it is found."}
              </p>
            </div>
          )}
          <div className="d1-row">
            <Btn primary onClick={() => setS((n) => Math.min(3, n + 1))} disabled={s >= 3}>
              Next step
            </Btn>
            <Btn onClick={() => setS(0)}>Restart</Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

const ENGINES = [
  ["Chrome · Edge · Opera", "V8", "Also powers Node.js."],
  ["Firefox", "SpiderMonkey", "The very first JavaScript engine, written by Brendan Eich."],
  ["Safari", "JavaScriptCore", "Apple's engine. 'Nitro' is its marketing name."],
  [
    "Internet Explorer (retired)",
    "Chakra",
    "Retired together with IE. Old Edge used it too, before switching to V8.",
  ],
] as const;

function Engines() {
  const [i, setI] = useState<number | null>(null);
  return (
    <div className="d1-col">
      <p className="d1-lead">
        The browser reads your code with an <b>engine</b>. Which engine hides behind each browser?
      </p>
      <div className="d1-row" style={{ gap: 18 }}>
        {ENGINES.map(([b, ,], k) => (
          <Choice key={b} on={i === k} onClick={() => setI(k)}>
            {b}
          </Choice>
        ))}
      </div>
      {i !== null && (
        <div className="d1-card is-red" key={i}>
          <span className="d1-cap" style={{ color: "inherit" }}>
            engine
          </span>
          <h3 className="d1-h3" style={{ fontSize: 64 }}>
            {ENGINES[i]?.[1]}
          </h3>
          <p className="d1-lead" style={{ color: "inherit" }}>
            {ENGINES[i]?.[2]}
          </p>
        </div>
      )}
      <p className="d1-hint">An engine turns source text into instructions the CPU can run.</p>
    </div>
  );
}

/* ───────── part 3 ───────── */

function Variables() {
  const [val, setVal] = useState<unknown>(10);
  const [js, setJs] = useState(true);
  const opts: [string, unknown][] = [
    ["10", 10],
    ['"mona"', "mona"],
    ["true", true],
  ];
  return (
    <div className="d1-row" style={{ gap: 40 }}>
      <div className="d1-col d1-grow">
        <p className="d1-lead">
          A variable is a <b>named box</b> for one value. Put something in:
        </p>
        <div className="d1-row" style={{ gap: 12 }}>
          {opts.map(([l, v]) => (
            <Choice key={l} on={val === v} onClick={() => setVal(v)}>
              <code>{l}</code>
            </Choice>
          ))}
        </div>
        <Seg
          label="language"
          value={js ? "js" : "typed"}
          onChange={(v) => setJs(v === "js")}
          options={[
            { id: "js", label: "JavaScript box" },
            { id: "typed", label: "Typed-language box" },
          ]}
        />
        <p className="d1-note">
          {js
            ? "JavaScript boxes accept anything. The type is decided by the value inside."
            : "In a language like C or Java the box is declared as int, so only whole numbers fit."}
        </p>
      </div>
      <div className="d1-col d1-center" style={{ width: 520, gap: 24 }}>
        <CodeView
          code={js ? `var box = ${lit(val)};` : `int box = ${lit(val)};`}
          size="md"
          {...(js ? {} : { label: "C / Java" })}
        />
        {!js && typeof val !== "number" ? (
          <div className="d1-card is-ghost" style={{ animation: "d1-shake .4s" }}>
            <b>Error:</b> a {kindOf(val)} does not fit in an int.
          </div>
        ) : (
          <MemBox name="box" value={val} />
        )}
      </div>
    </div>
  );
}

function NamingRules() {
  const [name, setName] = useState("1st_name");
  const r = checkName(name);
  const why = {
    empty: "A name needs at least one character.",
    "digit-start": "A name cannot start with a digit.",
    characters: "Only letters, digits, _ and $ are allowed. No spaces or dashes.",
    reserved: "This word already has a meaning in JavaScript (a reserved keyword).",
  } as const;
  const tries = ["age", "_count", "$price", "1st_name", "my-name", "user name", "class", "Age"];
  return (
    <div className="d1-col">
      <p className="d1-lead">Type a variable name. The checker applies the rules live.</p>
      <div className="d1-row" style={{ alignItems: "center", gap: 18 }}>
        <code className="d1-mono" style={{ fontSize: 40 }}>
          var
        </code>
        <input
          className="d1-input"
          value={name}
          aria-label="Variable name"
          onChange={(e) => setName(e.target.value)}
        />
        <span className="d1-type" style={{ fontSize: 26, padding: "10px 18px" }}>
          {r.ok ? "✓ valid" : "✖ invalid"}
        </span>
      </div>
      <p className="d1-note" key={name}>
        {r.ok
          ? "Valid. Remember that names are case-sensitive: age, Age and AGE are three different variables."
          : why[r.why]}
      </p>
      <div className="d1-row" style={{ flexWrap: "wrap", gap: 10 }}>
        {tries.map((t) => (
          <Choice key={t} on={t === name} onClick={() => setName(t)}>
            <code>{t}</code>
          </Choice>
        ))}
      </div>
    </div>
  );
}

function Conventions() {
  const [text, setText] = useState("student first name");
  const rows = [
    ["camelCase", toCamel(text), "Variables and functions: the JavaScript standard"],
    ["PascalCase", toPascal(text), "Classes (later in the course)"],
    ["snake_case", toSnake(text), "Valid, but not the usual JavaScript style"],
    [
      "kebab-case",
      toKebab(text),
      "INVALID in JavaScript: the dash means minus. Used in CSS and URLs.",
    ],
  ] as const;
  return (
    <div className="d1-col">
      <div className="d1-row" style={{ alignItems: "center", gap: 18 }}>
        <span className="d1-cap">Type words</span>
        <input
          className="d1-input"
          value={text}
          aria-label="Words"
          onChange={(e) => setText(e.target.value)}
        />
      </div>
      {rows.map(([n, v, d]) => {
        const ok = n === "kebab-case" ? checkName(v).ok : true;
        return (
          <div
            key={n}
            className={`d1-card ${n === "camelCase" ? "is-soft" : ""}`}
            style={{ flexDirection: "row", alignItems: "center", gap: 24 }}
          >
            <span className="d1-cap" style={{ width: 200 }}>
              {n}
            </span>
            <code
              className="d1-mono"
              style={{
                fontSize: 34,
                width: 480,
                fontWeight: 700,
                textDecoration: ok ? "none" : "line-through",
              }}
            >
              {v || "…"}
            </code>
            <span className="d1-small">{d}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ───────── part 4 ───────── */

const TREE = {
  Primitive: ["number", "string", "boolean", "undefined", "null", "bigint", "symbol"],
  Reference: ["object", "array", "function"],
} as const;

function DatatypeMap() {
  const [side, setSide] = useState<"Primitive" | "Reference">("Primitive");
  return (
    <div className="d1-col">
      <div className="d1-row" style={{ gap: 16 }}>
        <Choice on>Datatypes</Choice>
        <span style={{ fontSize: 34 }}>→</span>
        <Seg
          label="family"
          value={side}
          onChange={setSide}
          options={[
            { id: "Primitive", label: "Primitive · the 7 simple values" },
            { id: "Reference", label: "Object · everything else" },
          ]}
        />
      </div>
      <div className="d1-row" style={{ flexWrap: "wrap", gap: 12 }} key={side}>
        {TREE[side].map((t) => (
          <span
            key={t}
            className={`d1-type is-${t === "array" || t === "function" ? "object" : t}`}
            style={{ fontSize: 24, padding: "10px 18px" }}
          >
            {t}
          </span>
        ))}
      </div>
      <div className="d1-row" style={{ gap: 28 }}>
        <div className="d1-col d1-grow">
          <LiveCode
            size="sm"
            label="Copy a primitive"
            code={`var a = 5;\nvar b = a;\nb = 9;\nconsole.log(a, b);`}
          />
        </div>
        <div className="d1-col d1-grow">
          <LiveCode
            size="sm"
            label="Copy an object"
            code={`var a = { n: 5 };\nvar b = a;\nb.n = 9;\nconsole.log(a.n, b.n);`}
          />
        </div>
      </div>
      <p className="d1-note">
        A primitive is <b>copied</b>: changing b leaves a alone. An object is shared: both names
        point to the same thing. (Objects get their own day.)
      </p>
    </div>
  );
}

function Primitives() {
  const [i, setI] = useState(0);
  const it = TYPEOF_ITEMS[i];
  const v = it?.make();
  return (
    <div className="d1-col">
      <div className="d1-row" style={{ flexWrap: "wrap", gap: 10 }}>
        {TYPEOF_ITEMS.map((t, k) => (
          <Choice key={t.label} on={k === i} onClick={() => setI(k)}>
            <code>{t.label}</code>
          </Choice>
        ))}
      </div>
      <div className="d1-row" style={{ gap: 30, alignItems: "center" }} key={i}>
        <code className="d1-mono" style={{ fontSize: 40 }}>
          typeof {it?.label}
        </code>
        <span style={{ fontSize: 40 }}>→</span>
        <Pill v={typeof v} size="lg" />
      </div>
      <p className="d1-note">{it?.note}</p>
      <div className="d1-row" style={{ gap: 28 }}>
        <div className="d1-grow">
          <LiveCode size="sm" label="Quirk 1" code={SNIPPETS.typeofNaN.code} />
        </div>
        <div className="d1-grow">
          <LiveCode size="sm" label="Quirk 2 · a famous old bug" code={SNIPPETS.typeofNull.code} />
        </div>
      </div>
    </div>
  );
}

function StringBuilder() {
  const [name, setName] = useState("Mona");
  const [age, setAge] = useState(20);
  const [mode, setMode] = useState<"concat" | "template">("template");
  const code =
    mode === "template"
      ? `var name = "${name}";\nvar age = ${age};\nconsole.log(\`\${name} is \${age} years old\`);`
      : `var name = "${name}";\nvar age = ${age};\nconsole.log(name + " is " + age + " years old");`;
  return (
    <div className="d1-col">
      <div className="d1-row" style={{ alignItems: "center", gap: 20 }}>
        <span className="d1-cap">name</span>
        <input
          className="d1-input"
          value={name}
          aria-label="name"
          onChange={(e) => setName(e.target.value.replace(/["\\`$]/g, ""))}
        />
        <span className="d1-cap">age</span>
        <input
          className="d1-range"
          type="range"
          min={1}
          max={99}
          value={age}
          aria-label="age"
          onChange={(e) => setAge(Number(e.target.value))}
        />
        <b className="d1-mono" style={{ fontSize: 32 }}>
          {age}
        </b>
      </div>
      <Seg
        label="style"
        value={mode}
        onChange={setMode}
        options={[
          { id: "template", label: "Template literal (backticks)" },
          { id: "concat", label: "Concatenation (+)" },
        ]}
      />
      <LiveCode code={code} />
      <Callout kind="mistake">
        Only backticks understand <code>{"${ }"}</code>. In ordinary quotes it is just text:{" "}
        <code>{SNIPPETS.inlineQuote.code.split("\n")[1]}</code> prints{" "}
        <code>{SNIPPETS.inlineQuote.out[0]}</code>.
      </Callout>
    </div>
  );
}

function Trio() {
  const cards = [
    {
      t: "boolean",
      code: "var isOpen = true;\nconsole.log(typeof isOpen);",
      say: "Exactly two values: true or false. Like a light switch.",
    },
    {
      t: "undefined",
      code: "var seat;\nconsole.log(seat);",
      say: "Declared, but nothing was put in. JavaScript's own default: the seat was never assigned.",
    },
    {
      t: "null",
      code: "var seat = null;\nconsole.log(seat);",
      say: "You decided the seat is empty. Same emptiness, but on purpose.",
    },
  ];
  return (
    <div className="d1-row" style={{ gap: 22 }}>
      {cards.map((c) => (
        <div key={c.t} className="d1-col d1-grow" style={{ gap: 14 }}>
          <TypeTag kind={c.t} />
          <LiveCode size="sm" code={c.code} />
          <p className="d1-small">{c.say}</p>
        </div>
      ))}
    </div>
  );
}

export const partASlides: SlideDefinition[] = [
  slide("day-1-agenda", "Agenda", (p) => (
    <Lesson {...p} kicker="Day 01 · Agenda" title="Nine stations, one kiosk">
      <Journey />
    </Lesson>
  )),
  slide("day-1-html-css-js", "HTML + CSS + JavaScript", (p) => (
    <Lesson {...p} kicker={K.p1} title="Three languages, three jobs">
      <Layers />
    </Lesson>
  )),
  slide("day-1-definition", "What is JavaScript?", (p) => (
    <Lesson {...p} kicker={K.p1} title="What is JavaScript?">
      <Definition />
    </Lesson>
  )),
  slide("day-1-history", "A short history", (p) => (
    <Lesson {...p} kicker={K.p1} title="From ten days to everywhere">
      <Timeline />
    </Lesson>
  )),
  slide("day-1-uses", "Where JavaScript is used", (p) => (
    <Lesson {...p} kicker={K.p1} title="Where does it run?">
      <Uses />
    </Lesson>
  )),
  slide("day-1-including", "Three ways to include JS", (p) => (
    <Lesson {...p} kicker={K.p2} title="Three ways to include JavaScript">
      <Including />
    </Lesson>
  )),
  slide("day-1-external", "External JavaScript file", (p) => (
    <Lesson {...p} kicker={K.p2} title="Where the script tag goes matters">
      <External />
    </Lesson>
  )),
  slide("day-1-engines", "JS engines", (p) => (
    <Lesson {...p} kicker={K.p2} title="The engine behind each browser">
      <Engines />
    </Lesson>
  )),
  slide("day-1-variables", "What is a variable?", (p) => (
    <Lesson {...p} kicker={K.p3} title="A variable is a named box">
      <Variables />
    </Lesson>
  )),
  slide("day-1-declare-assign", "Declare and assign", (p) => (
    <Lesson {...p} kicker={K.p3} title="Declare, then assign">
      <TraceView demo={DEMOS.declareAssign} />
    </Lesson>
  )),
  slide("day-1-naming-rules", "Variable naming rules", (p) => (
    <Lesson {...p} kicker={K.p3} title="Naming rules: try to break them">
      <NamingRules />
    </Lesson>
  )),
  slide("day-1-naming-conventions", "Naming conventions", (p) => (
    <Lesson {...p} kicker={K.p3} title="Naming conventions">
      <Conventions />
    </Lesson>
  )),
  slide("day-1-var-reassign", "var: reassign", (p) => (
    <Lesson {...p} kicker={K.p3} title="Reassign: same box, new value">
      <TraceView demo={DEMOS.reassign} editable />
    </Lesson>
  )),
  slide("day-1-var-redeclare", "var: redeclare", (p) => (
    <Lesson {...p} kicker={K.p3} title="Redeclare: no error, no warning">
      <TraceView demo={DEMOS.redeclare} editable />
    </Lesson>
  )),
  slide("day-1-datatype-map", "Datatype map", (p) => (
    <Lesson {...p} kicker={K.p4} title="Primitive or object?">
      <DatatypeMap />
    </Lesson>
  )),
  slide("day-1-primitives", "Primitive types", (p) => (
    <Lesson {...p} kicker={K.p4} title="Ask typeof">
      <Primitives />
    </Lesson>
  )),
  slide("day-1-number-string", "Strings and template literals", (p) => (
    <Lesson {...p} kicker={K.p4} title="Build text: + or backticks">
      <StringBuilder />
    </Lesson>
  )),
  slide("day-1-boolean-undefined-null", "boolean, undefined, null", (p) => (
    <Lesson {...p} kicker={K.p4} title="A switch, an unassigned seat, an empty seat">
      <Trio />
    </Lesson>
  )),
];
