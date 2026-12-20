import { useState } from "react";
import { Callout, Lesson } from "../presentation/lesson-kit";
import { slide } from "../presentation/lesson-helpers";
import type { SlideDefinition } from "../presentation/types";
import { Btn, Choice, Seg } from "./day-1-ui";
import { Card, Chars, Live, Result, Slider, TryIt } from "./day-2-ui";

const K2 = "Part 02 · Strings";
const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
// substr is deprecated but still taught: call it without a deprecated-API type error.
const substr = (s: string, a: number, n?: number) =>
  (String.prototype as unknown as { substr: (a: number, n?: number) => string }).substr.call(
    s,
    a,
    n,
  );

function Sequence() {
  const [text, setText] = useState("Cairo");
  const [at, setAt] = useState<number | undefined>(0);
  return (
    <div className="d2-col">
      <div className="d2-row">
        <span className="d1-cap">Type a word</span>
        <input
          className="d1-input"
          value={text.slice(0, 14)}
          aria-label="word"
          onChange={(e) => (setText(e.target.value.slice(0, 14)), setAt(0))}
        />
      </div>
      <div className="d2-row" style={{ gap: 6 }}>
        {[...text].map((c, i) => (
          <button
            key={i}
            type="button"
            className="d2-bare"
            onClick={() => setAt(i)}
            aria-label={`index ${i}`}
          >
            <Chars text={c} on={at === i ? [0] : []} />
          </button>
        ))}
      </div>
      <div className="d2-row">
        <Result label="text.length" value={text.length} />
        <Result
          label={at === undefined ? "pick a box" : `text[${at}]`}
          value={at === undefined ? "" : text[at]}
        />
        <Result label="last letter" value={text[text.length - 1] ?? ""} />
      </div>
      <p className="d1-note">
        A string is a numbered sequence of characters. Counting starts at 0, so the last index is
        length − 1.
      </p>
    </div>
  );
}

function Immutable() {
  return (
    <div className="d2-row" style={{ gap: 28, alignItems: "stretch" }}>
      <div className="d2-col d2-grow">
        <TryIt
          label="Try to change a letter"
          code={'var word = "cat";\nword[0] = "b";\nconsole.log(word);'}
        />
      </div>
      <div className="d2-col d2-grow">
        <Live
          code={'var word = "cat";\nvar loud = word.toUpperCase();\nconsole.log(word, loud);'}
        />
        <Callout kind="tip">
          Strings never change in place. Methods like <code>toUpperCase</code> return a <b>new</b>{" "}
          string: save it in a variable.
        </Callout>
      </div>
    </div>
  );
}

function Access() {
  const text = "JavaScript";
  const [i, setI] = useState(4);
  const mark = i >= 0 ? i : text.length + i;
  const inside = mark >= 0 && mark < text.length;
  return (
    <div className="d2-col">
      <Slider label="index" value={i} min={-12} max={12} onChange={setI} />
      <Chars text={text} neg mark={inside ? mark : undefined} on={inside ? [mark] : []} />
      <div className="d2-row">
        <Result label={`text[${i}]`} value={text[i]} />
        <Result label={`charAt(${i})`} value={text.charAt(i)} />
        <Result label={`at(${i})`} value={text.at(i)} />
      </div>
      <p className="d1-note">
        Out of range: <code>[ ]</code> and <code>at()</code> give <code>undefined</code>,{" "}
        <code>charAt()</code> gives an empty string. Only <code>at()</code> understands negative
        positions (−1 is the last character).
      </p>
    </div>
  );
}

function Search() {
  const text = "banana bread";
  const [q, setQ] = useState("an");
  const first = text.indexOf(q);
  const last = text.lastIndexOf(q);
  const all: number[] = [];
  if (q) for (let k = text.indexOf(q); k !== -1; k = text.indexOf(q, k + 1)) all.push(k);
  const on = all.flatMap((s) => range(s, s + q.length));
  return (
    <div className="d2-col">
      <div className="d2-row">
        <span className="d1-cap">Search for</span>
        {["an", "a", "bread", "x"].map((s) => (
          <Choice key={s} on={q === s} onClick={() => setQ(s)}>
            <code>{s}</code>
          </Choice>
        ))}
        <input
          className="d1-input"
          style={{ width: 200 }}
          value={q}
          aria-label="search text"
          onChange={(e) => setQ(e.target.value.slice(0, 6))}
        />
      </div>
      <Chars text={text} on={on} mark={first >= 0 ? first : undefined} />
      <div className="d2-row">
        <Result label={`indexOf("${q}")`} value={first} />
        <Result label={`lastIndexOf("${q}")`} value={last} />
        <Result label="all matches" value={all} />
      </div>
      <p className="d1-note">
        Both return the position of the first character of the match, or −1 when there is none.
      </p>
    </div>
  );
}

function SliceLab() {
  const text = "JavaScript";
  const [a, setA] = useState(2);
  const [b, setB] = useState(6);
  const sl = text.slice(a, b);
  const sub = text.substring(a, b);
  const su = substr(text, a, b);
  const sel = (s: string) => {
    const at = s ? text.indexOf(s) : -1;
    return at < 0 ? [] : range(at, at + s.length);
  };
  const rows: [string, string, string, string][] = [
    [
      "slice(start, end)",
      sl,
      "Negative numbers count from the end. start > end gives an empty string.",
      "good",
    ],
    ["substring(start, end)", sub, "Negatives become 0. If start > end the two are swapped.", ""],
    [
      "substr(start, length) · deprecated",
      su,
      "Second argument is a LENGTH. Avoid it in new code.",
      "",
    ],
  ];
  return (
    <div className="d2-col" style={{ gap: 12 }}>
      <div className="d2-row">
        <Slider label="start" value={a} min={-10} max={10} onChange={setA} />
        <Slider label="end / length" value={b} min={-10} max={10} onChange={setB} />
      </div>
      <Chars text={text} neg on={sel(sl)} />
      {rows.map(([n, v, d]) => (
        <div
          key={n}
          className="d1-card"
          style={{ flexDirection: "row", alignItems: "center", gap: 20, padding: "10px 20px" }}
        >
          <code className="d1-mono" style={{ width: 400, fontSize: 24, fontWeight: 700 }}>
            {n}
          </code>
          <code className="d1-mono" style={{ width: 230, fontSize: 30 }}>
            {JSON.stringify(v)}
          </code>
          <span className="d1-small">{d}</span>
        </div>
      ))}
    </div>
  );
}

function Checks() {
  const text = "Learn JavaScript Today";
  const [q, setQ] = useState("java");
  return (
    <div className="d2-col">
      <div className="d2-row">
        <span className="d1-cap">Ask about</span>
        <input
          className="d1-input"
          style={{ width: 260 }}
          value={q}
          aria-label="query"
          onChange={(e) => setQ(e.target.value.slice(0, 12))}
        />
        {["Learn", "Today", "java"].map((s) => (
          <Choice key={s} on={q === s} onClick={() => setQ(s)}>
            <code>{s}</code>
          </Choice>
        ))}
      </div>
      <code className="d1-mono" style={{ fontSize: 36 }}>
        "{text}"
      </code>
      <div className="d2-row">
        <Result label={`includes("${q}")`} value={text.includes(q)} />
        <Result label={`startsWith("${q}")`} value={text.startsWith(q)} />
        <Result label={`endsWith("${q}")`} value={text.endsWith(q)} />
      </div>
      <div className="d2-row">
        <Result label="toUpperCase()" value={text.toUpperCase()} />
        <Result label="toLowerCase()" value={text.toLowerCase()} />
      </div>
      <Callout kind="tip">
        These checks are case-sensitive. Lowercase both sides to compare ignoring case:{" "}
        <code>text.toLowerCase().includes(q.toLowerCase())</code>.
      </Callout>
    </div>
  );
}

function Trim() {
  const [raw, setRaw] = useState("   Sara  ");
  const show = (s: string) => s.replace(/ /g, "·");
  return (
    <div className="d2-col">
      <div className="d2-row">
        <span className="d1-cap">Raw input</span>
        <input
          className="d1-input"
          value={raw}
          aria-label="raw"
          onChange={(e) => setRaw(e.target.value.slice(0, 16))}
        />
      </div>
      <div className="d2-row">
        <Result label="original (· = space)" value={show(raw)} />
        <Result label="trim()" value={show(raw.trim())} />
        <Result label="trimStart()" value={show(raw.trimStart())} />
        <Result label="trimEnd()" value={show(raw.trimEnd())} />
      </div>
      <Result label={`length: ${raw.length} → ${raw.trim().length}`} value={raw.trim()} />
      <p className="d1-note">
        Always trim user input before comparing it: "Sara " is not equal to "Sara".
      </p>
    </div>
  );
}

function Pad() {
  const [w, setW] = useState(6);
  const [side, setSide] = useState<"start" | "end">("start");
  const [fill, setFill] = useState("0");
  const ids = ["7", "42", "305"];
  return (
    <div className="d2-col">
      <div className="d2-row">
        <Slider label="target length" value={w} min={1} max={9} onChange={setW} />
        <Seg
          label="side"
          value={side}
          onChange={setSide}
          options={[
            { id: "start", label: "padStart" },
            { id: "end", label: "padEnd" },
          ]}
        />
        {["0", "*", "-"].map((c) => (
          <Choice key={c} on={fill === c} onClick={() => setFill(c)}>
            <code>{c}</code>
          </Choice>
        ))}
      </div>
      <div className="d2-row">
        {ids.map((s) => (
          <Result
            key={s}
            label={`"${s}".pad${side === "start" ? "Start" : "End"}(${w}, "${fill}")`}
            value={side === "start" ? s.padStart(w, fill) : s.padEnd(w, fill)}
          />
        ))}
      </div>
      <p className="d1-note">
        Pads until the string reaches the target length. A string that is already long enough is
        left alone. Perfect for ticket numbers and masked card digits.
      </p>
    </div>
  );
}

function SplitLab() {
  const text = "red,green;blue red";
  const [sep, setSep] = useState<string>(",");
  const parts = text.split(sep === "space" ? " " : sep === "none" ? "" : sep);
  return (
    <div className="d2-col">
      <code className="d1-mono" style={{ fontSize: 36 }}>
        "{text}"
      </code>
      <div className="d2-row">
        <span className="d1-cap">split by</span>
        {[",", ";", "space", "none"].map((s) => (
          <Choice key={s} on={sep === s} onClick={() => setSep(s)}>
            <code>{s === "none" ? '""' : s}</code>
          </Choice>
        ))}
      </div>
      <div className="d2-row">
        {parts.slice(0, 12).map((p, i) => (
          <div key={i} className="d2-chip">
            <code>{JSON.stringify(p)}</code>
            <span>{i}</span>
          </div>
        ))}
      </div>
      <div className="d2-row">
        <Result label="join('-') puts them back" value={parts.join("-")} />
        <Result label="replace('red', 'pink')" value={text.replace("red", "pink")} />
        <Result label="replaceAll('red', 'pink')" value={text.replaceAll("red", "pink")} />
      </div>
      <p className="d1-note">
        <code>split</code> turns text into an array; <code>join</code> turns an array back into
        text. <code>replace</code> changes only the first match.
      </p>
    </div>
  );
}

function ConvertConcat() {
  return (
    <div className="d2-row" style={{ gap: 28, alignItems: "stretch" }}>
      <div className="d2-col d2-grow">
        <Live
          code={
            'var n = 42;\nconsole.log(n.toString() + "!");\nconsole.log(String(true) + "!");\nconsole.log("ab".concat("cd", 1));\nconsole.log("ab".repeat(3));'
          }
        />
      </div>
      <div className="d2-col" style={{ width: 520 }}>
        <Card tone="soft">
          <p className="d1-lead">
            <code>String(x)</code> works on anything, even <code>null</code>.{" "}
            <code>x.toString()</code> fails on null and undefined.
          </p>
        </Card>
        <Live size="sm" code={"console.log(String(null));\nconsole.log(null.toString());"} />
      </div>
    </div>
  );
}

export const part2Slides: SlideDefinition[] = [
  slide("day-2-string-sequence", "A string is a sequence", (p) => (
    <Lesson {...p} kicker={K2} title="A string is numbered characters">
      <Sequence />
    </Lesson>
  )),
  slide("day-2-immutable", "Strings are immutable", (p) => (
    <Lesson {...p} kicker={K2} title="Strings never change in place">
      <Immutable />
    </Lesson>
  )),
  slide("day-2-str-negative", "at() and out-of-range", (p) => (
    <Lesson {...p} kicker={K2} title="Index slider: [ ] vs charAt vs at">
      <Access />
    </Lesson>
  )),
  slide("day-2-str-search", "indexOf and lastIndexOf", (p) => (
    <Lesson {...p} kicker={K2} title="Find text with indexOf">
      <Search />
    </Lesson>
  )),
  slide("day-2-str-slice", "slice and substring", (p) => (
    <Lesson {...p} kicker={K2} title="slice, substring and substr: one lab">
      <SliceLab />
    </Lesson>
  )),
  slide("day-2-str-case", "Case and checks", (p) => (
    <Lesson {...p} kicker={K2} title="Ask questions about a string">
      <Checks />
    </Lesson>
  )),
  slide("day-2-str-convert", "toString, String and concat", (p) => (
    <Lesson {...p} kicker={K2} title="Converting and joining">
      <ConvertConcat />
    </Lesson>
  )),
  slide("day-2-str-trim", "trim", (p) => (
    <Lesson {...p} kicker={K2} title="trim: clean the edges">
      <Trim />
    </Lesson>
  )),
  slide("day-2-str-pad", "padStart and padEnd", (p) => (
    <Lesson {...p} kicker={K2} title="Pad to a fixed width">
      <Pad />
    </Lesson>
  )),
  slide("day-2-str-split", "split", (p) => (
    <Lesson {...p} kicker={K2} title="split, join and replace">
      <SplitLab />
    </Lesson>
  )),
];

export { Btn };
