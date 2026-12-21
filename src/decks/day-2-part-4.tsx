import { useState } from "react";
import { Callout, Lesson } from "../presentation/lesson-kit";
import { slide } from "../presentation/lesson-helpers";
import type { SlideDefinition } from "../presentation/types";
import { Choice, CodeView, StepBar } from "./day-1-ui";
import { DEMOS, type DemoId } from "./day-2-data";
import { runCode } from "./day-2-run";
import { Card, Chips, Live } from "./day-2-ui";

/** A real "predict, then check" slide: the right answer is whatever the code really prints. */
function Predict({ id, options, why }: { id: DemoId; options: string[]; why: string }) {
  const [pick, setPick] = useState<string | null>(null);
  const real = runCode(DEMOS[id].code).out.join(" ");
  return (
    <div className="d2-row" style={{ gap: 32, alignItems: "stretch" }}>
      <div className="d2-grow">
        <CodeView code={DEMOS[id].code} size="md" />
      </div>
      <div className="d2-col" style={{ width: 640 }}>
        <Callout kind="predict">Choose what it prints, then see if you were right.</Callout>
        <div className="d2-col">
          {options.map((o) => {
            const right = o === real;
            return (
              <Choice
                key={o}
                on={pick === o}
                disabled={pick !== null}
                {...(pick !== null
                  ? { tone: right ? ("good" as const) : pick === o ? ("bad" as const) : undefined }
                  : {})}
                onClick={() => setPick(o)}
              >
                <code>{o}</code>
              </Choice>
            );
          })}
        </div>
        {pick !== null && (
          <Card tone="soft">
            <b style={{ fontSize: 28 }}>
              {pick === real ? "Correct!" : `Not quite: it prints ${real}.`}
            </b>
            <p className="d1-small">{why} The next slide walks through it.</p>
          </Card>
        )}
      </div>
    </div>
  );
}

function ForEachLab() {
  const data = [10, 20, 30];
  const [i, setI] = useState(0);
  const lines = data.slice(0, Math.min(i, data.length)).map((v, k) => `${k}: ${v}`);
  const cur = i < data.length ? i : null;
  return (
    <div className="d2-col">
      <Live
        code={
          'var prices = [10, 20, 30];\nvar result = prices.forEach(function (value, index, array) {\n    console.log(index + ": " + value);\n});\nconsole.log(result);'
        }
      />
      <div className="d2-row" style={{ alignItems: "flex-start", gap: 30 }}>
        <Chips items={data} hot={cur === null ? [] : [cur]} title="prices" />
        <Card tone="soft">
          <span className="d1-cap">callback receives</span>
          <code className="d1-mono" style={{ fontSize: 28 }}>
            {cur === null
              ? "done: forEach returns undefined"
              : `value=${data[cur]}, index=${cur}, array=[10, 20, 30]`}
          </code>
          <code className="d1-mono" style={{ fontSize: 24 }}>
            {lines.join("  ·  ") || "nothing printed yet"}
          </code>
        </Card>
      </div>
      <StepBar index={i} last={data.length} onIndex={setI} autoMs={800} />
    </div>
  );
}

const AGENDA = [
  {
    n: "01",
    title: "Functions",
    sub: "Reusable code",
    topics: ["declaration", "arrow", "callbacks", "IIFE", "defaults", "value vs reference"],
    teaser: "function greet(name) {\n  return 'Hi ' + name;\n}",
    out: "greet('Sara') → 'Hi Sara'",
  },
  {
    n: "02",
    title: "Strings",
    sub: "Work with text",
    topics: ["index", "search", "slice", "trim", "pad", "split"],
    teaser: "'JavaScript'.slice(0, 4)",
    out: "→ 'Java'",
  },
  {
    n: "03",
    title: "Arrays",
    sub: "Work with lists",
    topics: ["push / pop", "slice / splice", "forEach", "map", "filter"],
    teaser: "[1, 2, 3].map(n => n * 2)",
    out: "→ [2, 4, 6]",
  },
] as const;

function Agenda() {
  const [open, setOpen] = useState(0);
  return (
    <div className="d2-agenda">
      {AGENDA.map((a, i) => (
        <button
          key={a.n}
          type="button"
          className={`d2-ag ${open === i ? "is-open" : ""}`}
          style={{ animationDelay: `${i * 120}ms` }}
          onClick={() => setOpen(i)}
          aria-pressed={open === i}
        >
          <span className="d2-ag-n">{a.n}</span>
          <span className="d2-ag-t">{a.title}</span>
          <span className="d2-ag-s">{a.sub}</span>
          <span className="d2-ag-chips">
            {a.topics.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </span>
          <span className="d2-ag-code">
            <code>{a.teaser}</code>
            <b>{a.out}</b>
          </span>
        </button>
      ))}
    </div>
  );
}

export const part4Slides: SlideDefinition[] = [
  slide("day-2-agenda", "Agenda", (p) => (
    <Lesson {...p} kicker="Day 02 · Agenda" title="Three tools, one toolbox">
      <Agenda />
    </Lesson>
  )),
  slide("day-2-predict-return", "Predict the output", (p) => (
    <Lesson {...p} kicker="Part 01 · Functions" title="What will this print?">
      <Predict
        id="predict-return"
        options={["115", "undefined", "NaN"]}
        why="Without return, a function gives back undefined."
      />
    </Lesson>
  )),
  slide("day-2-predict-string", "Predict the output", (p) => (
    <Lesson {...p} kicker="Part 02 · Strings" title="What will this print?">
      <Predict
        id="predict-string"
        options={["CAIRO", "cairo"]}
        why="Strings are immutable, and the result was not stored."
      />
    </Lesson>
  )),
  slide("day-2-predict-reference", "Predict the output", (p) => (
    <Lesson {...p} kicker="Part 03 · Arrays" title="What will this print?">
      <Predict
        id="predict-reference"
        options={["['a', 'b']", "['a', 'b', 'c']"]}
        why="alias and original are the same array."
      />
    </Lesson>
  )),
  slide("day-2-foreach", "forEach", (p) => (
    <Lesson {...p} kicker="Part 03 · Arrays" title="forEach: step through the callback">
      <ForEachLab />
    </Lesson>
  )),
];
