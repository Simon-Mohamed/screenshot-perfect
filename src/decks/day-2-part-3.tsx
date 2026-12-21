import { useMemo, useState } from "react";
import { Callout, Lesson } from "../presentation/lesson-kit";
import { slide } from "../presentation/lesson-helpers";
import type { SlideDefinition } from "../presentation/types";
import { Btn, Choice, CodeEditor, Quiz, Seg, StepBar, Terminal, type QuizItem } from "./day-1-ui";
import { runCode, runEdited, type RunResult } from "./day-2-run";
import { cutScenario, endsScenario, mapScenario, MethodWalk, WatchTry } from "./day-2-walk";
import { Card, Chips, Live, Result, Slider } from "./day-2-ui";

const K3 = "Part 03 · Arrays";

function Ends() {
  const [arr, setArr] = useState<unknown[]>(["tea", "coffee", "milk"]);
  const [last, setLast] = useState("Press a button.");
  const [n, setN] = useState(1);
  const act = (name: string) => {
    const next = [...arr];
    let ret: unknown;
    const item = `item${n}`;
    if (name === "push") ret = next.push(item);
    if (name === "unshift") ret = next.unshift(item);
    if (name === "pop") ret = next.pop();
    if (name === "shift") ret = next.shift();
    if (name === "push" || name === "unshift") setN(n + 1);
    setArr(next);
    setLast(
      `${name}(${name === "push" || name === "unshift" ? `"${item}"` : ""}) returned ${JSON.stringify(ret)}`,
    );
  };
  return (
    <div className="d2-col">
      <div className="d2-row">
        <Btn primary onClick={() => act("unshift")}>
          unshift ← add front
        </Btn>
        <Btn primary onClick={() => act("push")}>
          push → add end
        </Btn>
        <Btn onClick={() => act("shift")}>shift ← remove front</Btn>
        <Btn onClick={() => act("pop")}>pop → remove end</Btn>
        <Btn onClick={() => (setArr(["tea", "coffee", "milk"]), setN(1), setLast("Reset."))}>
          Reset
        </Btn>
      </div>
      <Chips items={arr} title={`length ${arr.length}`} />
      <Card tone="soft">
        <code className="d1-mono" style={{ fontSize: 30 }} key={last}>
          {last}
        </code>
      </Card>
      <p className="d1-note">
        push and unshift return the new length; pop and shift return the removed item (undefined
        when the array is empty). All four change the original array.
      </p>
    </div>
  );
}

function SliceSplice() {
  const base = ["a", "b", "c", "d", "e", "f"];
  const [mode, setMode] = useState<"slice" | "splice">("slice");
  const [s, setS] = useState(1);
  const [k, setK] = useState(3);
  const work = [...base];
  const result = mode === "slice" ? work.slice(s, s + k) : work.splice(s, k);
  const hot = Array.from({ length: Math.max(0, Math.min(k, base.length - s)) }, (_, i) => s + i);
  return (
    <div className="d2-col" style={{ gap: 12 }}>
      <Seg
        label="method"
        value={mode}
        onChange={setMode}
        options={[
          { id: "slice", label: "slice(start, end)" },
          { id: "splice", label: "splice(start, deleteCount)" },
        ]}
      />
      <div className="d2-row">
        <Slider label="start" value={s} min={0} max={5} onChange={setS} />
        <Slider
          label={mode === "slice" ? "items (end = start + n)" : "deleteCount"}
          value={k}
          min={0}
          max={6}
          onChange={setK}
        />
      </div>
      <Chips items={base} hot={hot} title="before" />
      <div className="d2-row" style={{ alignItems: "flex-start", gap: 40 }}>
        <Chips items={result} title="returned" />
        <Chips
          items={work}
          title={mode === "slice" ? "original (unchanged)" : "original (changed!)"}
        />
      </div>
      <code className="d1-mono" style={{ fontSize: 26 }}>
        {mode === "slice" ? `slice(${s}, ${s + k})` : `splice(${s}, ${k})`}
      </code>
    </div>
  );
}

function CopyLab() {
  type M = "ref" | "spread" | "slice";
  const [m, setM] = useState<M>("ref");
  const copy =
    m === "ref" ? "var b = a;" : m === "spread" ? "var b = [...a];" : "var b = a.slice();";
  const code = `var a = [1, 2, 3];\n${copy}\nb.push(99);\nconsole.log("a:", a);\nconsole.log("b:", b);`;
  const r = runCode(code);
  const same = m === "ref";
  return (
    <div className="d2-col">
      <Seg
        label="copy"
        value={m}
        onChange={setM}
        options={[
          { id: "ref", label: "b = a" },
          { id: "spread", label: "[...a]" },
          { id: "slice", label: "a.slice()" },
        ]}
      />
      <div className="d2-row" style={{ alignItems: "stretch", gap: 28 }}>
        <div className="d2-grow">
          <Live code={code} />
        </div>
        <div className="d2-col" style={{ width: 560 }}>
          <div className="d2-col" style={{ gap: 14 }}>
            {(["a", "b"] as const).map((v) => (
              <div key={v} className="d2-row" style={{ gap: 14, alignItems: "center" }}>
                <span className="d1-pill">
                  <code>{v}</code>
                </span>
                <span style={{ fontSize: 34 }}>→</span>
                {same ? (
                  v === "a" ? (
                    <Chips items={[1, 2, 3, 99]} title="the one shared array" />
                  ) : (
                    <span className="d1-hint">same array as a</span>
                  )
                ) : (
                  <Chips items={v === "a" ? [1, 2, 3] : [1, 2, 3, 99]} title={`its own array`} />
                )}
              </div>
            ))}
          </div>
          <Callout kind={same ? "mistake" : "tip"}>
            {same
              ? "b = a copies the arrow, not the array. Both names reach the same list."
              : "A real copy: pushing to b leaves a alone."}
          </Callout>
        </div>
      </div>
    </div>
  );
}

const PREDS: Record<string, string> = {
  "n > 20": "(n) => n > 20",
  even: "(n) => n % 2 === 0",
};
const MAPS: Record<string, string> = {
  "n * 2": "(n) => n * 2",
  "n + 1": "(n) => n + 1",
};

function Pipeline() {
  const data = [12, 7, 30, 18, 25];
  const [pred, setPred] = useState("n > 20");
  const [map, setMap] = useState("n * 2");
  const [step, setStep] = useState(0);
  const test = (n: number) => (pred === "even" ? n % 2 === 0 : n > 20);
  const fn = (n: number) => (map === "n + 1" ? n + 1 : n * 2);
  const kept = data.filter(test);
  const code = `var nums = [12, 7, 30, 18, 25];\n\nvar kept = nums.filter(${PREDS[pred]});\nvar result = kept.map(${MAPS[map]});\nconsole.log(kept);\nconsole.log(result);`;
  const shown = data.slice(0, step);
  return (
    <div className="d2-col" style={{ gap: 12 }}>
      <div className="d2-row">
        <span className="d1-cap">filter keeps</span>
        {Object.keys(PREDS).map((k) => (
          <Choice key={k} on={k === pred} onClick={() => (setPred(k), setStep(0))}>
            <code>{k}</code>
          </Choice>
        ))}
        <span className="d1-cap">map does</span>
        {Object.keys(MAPS).map((k) => (
          <Choice key={k} on={k === map} onClick={() => (setMap(k), setStep(0))}>
            <code>{k}</code>
          </Choice>
        ))}
      </div>
      <div className="d2-row" style={{ alignItems: "stretch", gap: 24 }}>
        <div style={{ width: 860 }}>
          <Live code={code} />
        </div>
        <div className="d2-col d2-grow">
          <div className="d2-arr-row">
            {data.map((n, i) => (
              <div key={i} className="d2-chip" style={{ opacity: i < step ? 1 : 0.35 }}>
                <code
                  className={i < step && test(n) ? "" : i < step ? "d2-ghost" : ""}
                  style={i < step && test(n) ? { background: "var(--primary)", color: "#fff" } : {}}
                >
                  {n}
                </code>
                <span>{i < step ? (test(n) ? `→ ${fn(n)}` : "✖ dropped") : i}</span>
              </div>
            ))}
          </div>
          <StepBar index={step} last={data.length} onIndex={setStep} autoMs={700} />
          <p className="d1-note">
            {step === data.length
              ? `filter kept ${kept.length} of ${data.length}; map transformed those ${kept.length}.`
              : "Step through the elements: filter asks yes/no, then map transforms the survivors."}
            {shown.length === 0 ? "" : ""}
          </p>
        </div>
      </div>
    </div>
  );
}

function Compare() {
  const code = `var nums = [1, 2, 3, 4];\nvar a = nums.forEach(function (n) { return n * 2; });\nvar b = nums.map(function (n) { return n * 2; });\nvar c = nums.filter(function (n) { return n > 2; });\nconsole.log(a);\nconsole.log(b);\nconsole.log(c);`;
  const rows = [
    ["forEach", "Does something for each item.", "undefined"],
    ["map", "Transforms each item.", "new array, same length"],
    ["filter", "Keeps items that pass a test.", "new array, same or shorter"],
  ];
  return (
    <div className="d2-row" style={{ gap: 28, alignItems: "stretch" }}>
      <div className="d2-grow">
        <Live code={code} />
      </div>
      <div className="d2-col" style={{ width: 640 }}>
        {rows.map(([n, d, r]) => (
          <Card key={n}>
            <code className="d1-mono" style={{ fontSize: 30, fontWeight: 700 }}>
              {n}
            </code>
            <span className="d1-small">
              {d} Returns: <b>{r}</b>
            </span>
          </Card>
        ))}
      </div>
    </div>
  );
}

function SortLab() {
  const [cmp, setCmp] = useState(false);
  const code = cmp
    ? "var nums = [10, 9, 1, 100];\nnums.sort(function (a, b) {\n    return a - b;\n});\nconsole.log(nums);"
    : "var nums = [10, 9, 1, 100];\nnums.sort();\nconsole.log(nums);";
  return (
    <div className="d2-col">
      <Seg
        label="sort"
        value={cmp ? "cmp" : "default"}
        onChange={(v) => setCmp(v === "cmp")}
        options={[
          { id: "default", label: "sort()" },
          { id: "cmp", label: "sort((a, b) => a − b)" },
        ]}
      />
      <Live code={code} />
      <p className="d1-note">
        {cmp
          ? "The compare function returns negative, zero or positive, so numbers are ordered numerically."
          : 'By default sort() converts items to text: "10" comes before "9" because "1" < "9". Always pass a compare function for numbers. Sort also changes the original array.'}
      </p>
    </div>
  );
}

function Pipe() {
  const [text, setText] = useState("level up");
  const rev = text.split("").reverse().join("");
  return (
    <div className="d2-col">
      <div className="d2-row">
        <span className="d1-cap">Type text</span>
        <input
          className="d1-input"
          value={text}
          aria-label="text"
          onChange={(e) => setText(e.target.value.slice(0, 18))}
        />
      </div>
      <div className="d2-row" style={{ gap: 14 }}>
        <Result label='split("")' value={text.split("").slice(0, 8)} />
        <span style={{ fontSize: 40 }}>→</span>
        <Result label="reverse()" value={text.split("").reverse().slice(0, 8)} />
        <span style={{ fontSize: 40 }}>→</span>
        <Result label='join("")' value={rev} />
      </div>
      <Callout kind="check">
        {text === rev ? `"${text}" is a palindrome.` : `"${text}" reads differently backwards.`}{" "}
        (Spaces count, so "level up" is not.)
      </Callout>
    </div>
  );
}

const PRESETS: [string, string][] = [
  [
    "Names",
    'var names = ["omar", "sara", "mona"];\nvar upper = names.map(function (n) {\n    return n.charAt(0).toUpperCase() + n.slice(1);\n});\nconsole.log(upper);',
  ],
  [
    "Cart total",
    "function total(prices) {\n    var sum = 0;\n    prices.forEach(function (p) {\n        sum += p;\n    });\n    return sum;\n}\nconsole.log(total([120, 80, 45]));",
  ],
  [
    "Word count",
    'var sentence = "learn javascript every day";\nconsole.log(sentence.split(" ").length);',
  ],
  ["Endless loop", 'while (true) {\n    console.log("never ends");\n}'],
];

function Playground() {
  const [code, setCode] = useState((PRESETS[0] as [string, string])[1]);
  const [res, setRes] = useState<RunResult | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div className="d2-row" style={{ gap: 28, alignItems: "stretch" }}>
      <div className="d2-col d2-grow">
        <div className="d2-row">
          {PRESETS.map(([n, c]) => (
            <Choice key={n} on={c === code} onClick={() => (setCode(c), setRes(null))}>
              {n}
            </Choice>
          ))}
        </div>
        <CodeEditor value={code} onChange={setCode} size="sm" />
        <div className="d2-row">
          <Btn
            primary
            disabled={busy}
            onClick={async () => (setBusy(true), setRes(await runEdited(code)), setBusy(false))}
          >
            {busy ? "Running…" : "Run"}
          </Btn>
        </div>
      </div>
      <div className="d2-col" style={{ width: 600 }}>
        <Terminal lines={res?.out.slice(0, 12) ?? []} error={res?.error} empty="press Run" />
        <p className="d1-hint">
          Functions, strings and arrays all work here. Runaway loops are stopped after 2 seconds.
        </p>
      </div>
    </div>
  );
}

export const QUIZ2: readonly QuizItem[] = [
  {
    code: "function f(a, b) { return a + b; }\nconsole.log(f(1));",
    options: ["1", "NaN", "undefined", "Error"],
    correct: "NaN",
    why: "b is undefined and 1 + undefined is NaN.",
  },
  {
    code: "function f() { return; }\nconsole.log(f());",
    options: ["undefined", "null", "0", "Error"],
    correct: "undefined",
    why: "A bare return (or no return) gives undefined.",
  },
  {
    code: 'console.log("JavaScript".slice(-6, -3));',
    options: ["Scr", "Java", "ipt", "Scri"],
    correct: "Scr",
    why: "Negative positions count from the end: index 4 up to 7.",
  },
  {
    code: 'console.log("banana".lastIndexOf("an"));',
    options: ["3", "1", "-1", "5"],
    correct: "3",
    why: "The last match starts at index 3.",
  },
  {
    code: "var a = [1, 2, 3];\nvar b = a;\nb.push(4);\nconsole.log(a.length);",
    options: ["4", "3", "undefined", "Error"],
    correct: "4",
    why: "a and b are the same array.",
  },
  {
    code: "var a = [1, 2, 3, 4];\nconsole.log(a.splice(1, 2), a);",
    options: ["[2, 3] [1, 4]", "[2, 3] [1, 2, 3, 4]", "[1, 4] [2, 3]", "[2, 3, 4] [1]"],
    correct: "[2, 3] [1, 4]",
    why: "splice returns the removed items and changes the original.",
  },
  {
    code: "console.log([10, 9, 1].sort());",
    options: ["[1, 10, 9]", "[1, 9, 10]", "[10, 9, 1]", "[9, 10, 1]"],
    correct: "[1, 10, 9]",
    why: "Default sort compares as text.",
  },
  {
    code: "var r = [1, 2, 3].map(function (n) { return n * 2; });\nconsole.log(r);",
    options: ["[2, 4, 6]", "undefined", "[1, 2, 3]", "6"],
    correct: "[2, 4, 6]",
    why: "map returns a new transformed array.",
  },
];

const MAP: [string, string][] = [
  [
    "Functions",
    "Declaration, expression, arrow. Parameters in, return out. Callbacks, IIFE, defaults.",
  ],
  [
    "Value vs reference",
    "Primitives are copied; arrays and objects are shared. Mutating is not reassigning.",
  ],
  [
    "Strings",
    "Immutable sequences. slice, indexOf, trim, pad, split and friends all return new values.",
  ],
  [
    "Arrays",
    "push/pop/shift/unshift mutate; slice copies; spread copies; sort() sorts text by default.",
  ],
  ["Callbacks", "forEach does, map transforms, filter selects. Chain them."],
];

function Recap() {
  const [i, setI] = useState(0);
  return (
    <div className="d2-col">
      <div className="d2-row">
        {MAP.map(([t], k) => (
          <Choice key={t} on={k === i} onClick={() => setI(k)}>
            {t}
          </Choice>
        ))}
      </div>
      <Card tone="soft">
        <h3 className="d1-h3">{MAP[i]?.[0]}</h3>
        <p className="d1-lead" key={i}>
          {MAP[i]?.[1]}
        </p>
      </Card>
      <p className="d1-hint">Tomorrow: objects and the DOM.</p>
    </div>
  );
}

export const part3Slides: SlideDefinition[] = [
  slide("day-2-array-ends", "push, unshift, pop, shift", (p) => (
    <Lesson {...p} kicker={K3} title="Add and remove at both ends">
      <WatchTry
        watch={
          <MethodWalk
            initial="push"
            make={endsScenario}
            methods={[
              { id: "push", label: "push" },
              { id: "pop", label: "pop" },
              { id: "unshift", label: "unshift" },
              { id: "shift", label: "shift" },
            ]}
          />
        }
        tryIt={<Ends />}
      />
    </Lesson>
  )),
  slide("day-2-array-slice-splice", "slice vs splice", (p) => (
    <Lesson {...p} kicker={K3} title="slice copies, splice changes">
      <WatchTry
        watch={
          <MethodWalk
            initial="slice"
            make={cutScenario}
            methods={[
              { id: "slice", label: "slice(1, 4)" },
              { id: "splice", label: "splice(1, 3)" },
            ]}
          />
        }
        tryIt={<SliceSplice />}
        tryLabel="Sliders"
      />
    </Lesson>
  )),
  slide("day-2-array-copy", "Copying an array", (p) => (
    <Lesson {...p} kicker={K3} title="Is it a copy or the same array?">
      <CopyLab />
    </Lesson>
  )),
  slide("day-2-filter", "filter", (p) => (
    <Lesson {...p} kicker={K3} title="filter, then map: watch every item">
      <Pipeline />
    </Lesson>
  )),
  slide("day-2-callback-methods", "forEach, map, filter compared", (p) => (
    <Lesson {...p} kicker={K3} title="forEach vs map vs filter">
      <WatchTry
        watch={
          <MethodWalk
            initial="map"
            make={mapScenario}
            methods={[
              { id: "map", label: "map" },
              { id: "filter", label: "filter" },
            ]}
          />
        }
        tryIt={<Compare />}
        tryLabel="forEach · map · filter"
      />
    </Lesson>
  )),
  slide("day-2-sort", "sort (self study)", (p) => (
    <Lesson {...p} kicker={K3} title="sort: the text trap">
      <SortLab />
    </Lesson>
  )),
  slide("day-2-split-reverse-join", "Strings and arrays together", (p) => (
    <Lesson {...p} kicker={K3} title="split → reverse → join">
      <Pipe />
    </Lesson>
  )),
  slide("day-2-playground", "Playground", (p) => (
    <Lesson {...p} kicker="Day 02 · Practice" title="Your turn: the playground">
      <Playground />
    </Lesson>
  )),
  slide("day-2-quiz", "Quiz", (p) => (
    <Lesson {...p} kicker="Day 02 · Practice" title="Predict the output">
      <Quiz items={QUIZ2} />
    </Lesson>
  )),
  slide("day-2-recap", "Recap", (p) => (
    <Lesson {...p} kicker="Day 02 · Recap" title="Five ideas to keep">
      <Recap />
    </Lesson>
  )),
];

export { useMemo };
