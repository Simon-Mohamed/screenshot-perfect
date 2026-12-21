import { useMemo, useState, type ReactNode } from "react";
import { Seg, CodeView, StepBar, Terminal } from "./day-1-ui";
import { show } from "./day-2-run";
import "./day-2.css";

/* ───────── generic step-through: code on the left, state on the right ───────── */

export interface Frame {
  /** 1-based line being executed in this step. */
  line: number;
  note: string;
  view: ReactNode;
}

export function Walk({
  code,
  frames,
  file,
}: {
  code: string;
  frames: readonly Frame[];
  file?: string;
}) {
  const [i, setI] = useState(0);
  const f = frames[Math.min(i, frames.length - 1)] as Frame;
  return (
    <div className="d2-col" style={{ gap: 14 }}>
      <div className="d2-row" style={{ alignItems: "stretch", gap: 28 }}>
        <div style={{ width: 700, flex: "none" }}>
          <CodeView code={code} active={f.line} size="sm" {...(file ? { file } : {})} />
        </div>
        <div className="d2-col d2-grow" style={{ gap: 12 }}>
          <div className="d2-stage" key={`${i}`}>
            {f.view}
          </div>
        </div>
      </div>
      <p className="d1-note" key={`n${i}`}>
        {f.note}
      </p>
      <StepBar index={i} last={frames.length - 1} onIndex={setI} autoMs={3000} />
    </div>
  );
}

/** Switch between a walkthrough and the existing hands-on lab of the same slide. */
export function WatchTry({
  watch,
  tryIt,
  tryLabel = "Try it yourself",
}: {
  watch: ReactNode;
  tryIt: ReactNode;
  tryLabel?: string;
}) {
  const [v, setV] = useState<"watch" | "try">("watch");
  return (
    <div className="d2-col" style={{ gap: 12 }}>
      <Seg
        label="mode"
        value={v}
        onChange={setV}
        options={[
          { id: "watch", label: "▶ Watch it run" },
          { id: "try", label: tryLabel },
        ]}
      />
      {v === "watch" ? watch : tryIt}
    </div>
  );
}

/* ───────── memory diagram: variables, call frames and shared objects ───────── */

export type Slot = { prim: unknown } | { ref: number } | { fn: string };
export interface Scope {
  title: string;
  vars: { name: string; slot: Slot }[];
}
export interface HeapObj {
  id: number;
  items?: unknown[];
  fn?: string;
  /** Nothing points to it any more. */
  orphan?: boolean;
}
const HUES = [18, 215, 150, 285];
const hue = (id: number) => `hsl(${HUES[id % HUES.length]} 70% 42%)`;

export function Mem({
  scopes,
  heap,
  out,
}: {
  scopes: readonly Scope[];
  heap: readonly HeapObj[];
  out?: readonly string[];
}) {
  return (
    <div className="d2-col" style={{ gap: 10 }}>
      <div className="d2-row" style={{ alignItems: "flex-start", gap: 18 }}>
        <div className="d2-col" style={{ gap: 10, minWidth: 330 }}>
          {scopes.map((s) => (
            <div key={s.title} className="d2-scope">
              <span className="d1-cap">{s.title}</span>
              {s.vars.map((v) => {
                const slot = v.slot;
                const label =
                  "prim" in slot
                    ? show(slot.prim, false)
                    : "ref" in slot
                      ? `→ #${slot.ref}`
                      : `→ ƒ ${slot.fn}`;
                const color =
                  "ref" in slot
                    ? hue(slot.ref)
                    : "fn" in slot
                      ? hue(heapIdOfFn(heap, slot.fn))
                      : undefined;
                return (
                  <div key={v.name} className="d2-var">
                    <code className="d2-var-name">{v.name}</code>
                    <code
                      className="d2-var-val"
                      key={label}
                      style={color ? { background: color, color: "#fff", borderColor: color } : {}}
                    >
                      {label}
                    </code>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        {heap.length > 0 && (
          <div className="d2-col" style={{ gap: 10 }}>
            {heap.map((h) => (
              <div
                key={h.id}
                className={`d2-heap ${h.orphan ? "is-orphan" : ""}`}
                style={{ borderColor: hue(h.id) }}
              >
                <span className="d1-cap" style={{ color: hue(h.id) }}>
                  #{h.id} {h.fn ? "function" : "array"}
                  {h.orphan ? " · nothing points here" : ""}
                </span>
                {h.fn ? (
                  <code className="d1-mono" style={{ fontSize: 28 }}>
                    ƒ {h.fn}(n)
                  </code>
                ) : (
                  <div className="d2-arr-row" style={{ minHeight: 0 }}>
                    {(h.items ?? []).length === 0 && <span className="d1-hint">[ ] empty</span>}
                    {(h.items ?? []).map((x, i) => (
                      <div key={`${i}-${show(x, false)}`} className="d2-chip">
                        <code>{show(x, false)}</code>
                        <span>{i}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      {out && out.length > 0 && <Terminal lines={out} />}
    </div>
  );
}
function heapIdOfFn(heap: readonly HeapObj[], fn: string): number {
  return heap.find((h) => h.fn === fn)?.id ?? 0;
}

/* ───────── scenarios: every state is produced by running the real operation ───────── */

export interface Scenario {
  code: string;
  frames: Frame[];
  /** What the finished program really prints (tests compare it with running `code`). */
  out: string[];
}

const G = "global";
const mem = (scopes: Scope[], heap: HeapObj[] = [], out?: string[]) => (
  <Mem scopes={scopes} heap={heap} {...(out ? { out } : {})} />
);

export function valueScenario(): Scenario {
  const code = `function addOne(n) {
    n = n + 1;
    return n;
}
var score = 10;
var result = addOne(score);
console.log(score, result);`;
  const score = 10;
  let n = score; // the copy made when the function is called
  const callView = mem([
    { title: G, vars: [{ name: "score", slot: { prim: score } }] },
    { title: "addOne(…)", vars: [{ name: "n", slot: { prim: n } }] },
  ]);
  n = n + 1;
  const result = n;
  return {
    code,
    out: [`${score} ${result}`],
    frames: [
      {
        line: 5,
        note: "score holds the number 10 itself.",
        view: mem([{ title: G, vars: [{ name: "score", slot: { prim: 10 } }] }]),
      },
      {
        line: 6,
        note: "Calling addOne(score) copies the value 10 into the parameter n. Two separate boxes.",
        view: callView,
      },
      {
        line: 2,
        note: "n becomes 11. Only the copy changed: score is still 10.",
        view: mem([
          { title: G, vars: [{ name: "score", slot: { prim: score } }] },
          { title: "addOne(…)", vars: [{ name: "n", slot: { prim: n } }] },
        ]),
      },
      {
        line: 3,
        note: "return sends 11 back. The function ends and its local n disappears.",
        view: mem([
          {
            title: G,
            vars: [
              { name: "score", slot: { prim: score } },
              { name: "result", slot: { prim: result } },
            ],
          },
        ]),
      },
      {
        line: 7,
        note: "score is untouched: a primitive is passed by value.",
        view: mem(
          [
            {
              title: G,
              vars: [
                { name: "score", slot: { prim: score } },
                { name: "result", slot: { prim: result } },
              ],
            },
          ],
          [],
          [`${score} ${result}`],
        ),
      },
    ],
  };
}

export function referenceScenario(): Scenario {
  const code = `function addItem(list) {
    list.push("pizza");
}
var cart = ["tea"];
addItem(cart);
console.log(cart);`;
  const cart = ["tea"];
  const list = cart; // same array: the argument is a reference
  const before = [...cart];
  list.push("pizza");
  const one = (items: unknown[]) => [{ id: 1, items }];
  return {
    code,
    out: [show(cart)],
    frames: [
      {
        line: 4,
        note: "cart points to an array (#1). The variable holds the arrow, the items live in the array.",
        view: mem([{ title: G, vars: [{ name: "cart", slot: { ref: 1 } }] }], one(before)),
      },
      {
        line: 5,
        note: "The call copies the arrow, not the array. list and cart now point to the same array.",
        view: mem(
          [
            { title: G, vars: [{ name: "cart", slot: { ref: 1 } }] },
            { title: "addItem(…)", vars: [{ name: "list", slot: { ref: 1 } }] },
          ],
          one(before),
        ),
      },
      {
        line: 2,
        note: "push follows the arrow and changes the shared array.",
        view: mem(
          [
            { title: G, vars: [{ name: "cart", slot: { ref: 1 } }] },
            { title: "addItem(…)", vars: [{ name: "list", slot: { ref: 1 } }] },
          ],
          one([...cart]),
        ),
      },
      {
        line: 6,
        note: "The function is over, but the change stays: cart sees it. Arrays are passed by reference.",
        view: mem([{ title: G, vars: [{ name: "cart", slot: { ref: 1 } }] }], one([...cart]), [
          show(cart),
        ]),
      },
    ],
  };
}

export function reassignScenario(): Scenario {
  const code = `function reset(list) {
    list = [];
}
var cart = ["tea", "pizza"];
reset(cart);
console.log(cart);`;
  const cart = ["tea", "pizza"];
  let list = cart;
  const kept = [...cart];
  list = []; // only moves the local name
  return {
    code,
    out: [show(cart)],
    frames: [
      {
        line: 4,
        note: "cart points to an array (#1).",
        view: mem(
          [{ title: G, vars: [{ name: "cart", slot: { ref: 1 } }] }],
          [{ id: 1, items: kept }],
        ),
      },
      {
        line: 5,
        note: "list receives a copy of the arrow: both point at #1.",
        view: mem(
          [
            { title: G, vars: [{ name: "cart", slot: { ref: 1 } }] },
            { title: "reset(…)", vars: [{ name: "list", slot: { ref: 1 } }] },
          ],
          [{ id: 1, items: kept }],
        ),
      },
      {
        line: 2,
        note: "list = [] builds a NEW array (#2) and moves only list's arrow. cart still points to #1.",
        view: mem(
          [
            { title: G, vars: [{ name: "cart", slot: { ref: 1 } }] },
            { title: "reset(…)", vars: [{ name: "list", slot: { ref: 2 } }] },
          ],
          [
            { id: 1, items: kept },
            { id: 2, items: list },
          ],
        ),
      },
      {
        line: 6,
        note: "The new array is forgotten when the function ends. cart is unchanged: reassigning a parameter never affects the caller.",
        view: mem(
          [{ title: G, vars: [{ name: "cart", slot: { ref: 1 } }] }],
          [
            { id: 1, items: cart },
            { id: 2, items: list, orphan: true },
          ],
          [show(cart)],
        ),
      },
    ],
  };
}

export function callbackScenario(): Scenario {
  const code = `function double(n) {
    return n * 2;
}
function applyTo(value, fn) {
    return fn(value);
}
console.log(applyTo(7, double));`;
  const fnCard: HeapObj[] = [{ id: 1, fn: "double" }];
  const result = (7 * 2) as number;
  return {
    code,
    out: [String(result)],
    frames: [
      {
        line: 7,
        note: "double is passed WITHOUT parentheses: we hand over the function itself, not its result.",
        view: mem([{ title: G, vars: [{ name: "double", slot: { fn: "double" } }] }], fnCard),
      },
      {
        line: 4,
        note: "applyTo(7, double) starts. Its parameter fn now points to the same function.",
        view: mem(
          [
            { title: G, vars: [{ name: "double", slot: { fn: "double" } }] },
            {
              title: "applyTo(…)",
              vars: [
                { name: "value", slot: { prim: 7 } },
                { name: "fn", slot: { fn: "double" } },
              ],
            },
          ],
          fnCard,
        ),
      },
      {
        line: 5,
        note: "fn(value) calls the callback: a new call frame, double(7).",
        view: mem(
          [
            { title: G, vars: [{ name: "double", slot: { fn: "double" } }] },
            {
              title: "applyTo(…)",
              vars: [
                { name: "value", slot: { prim: 7 } },
                { name: "fn", slot: { fn: "double" } },
              ],
            },
            { title: "double(…) ← running now", vars: [{ name: "n", slot: { prim: 7 } }] },
          ],
          fnCard,
        ),
      },
      {
        line: 2,
        note: `double returns 7 * 2 = ${result}. Its frame is removed.`,
        view: mem(
          [
            { title: G, vars: [{ name: "double", slot: { fn: "double" } }] },
            {
              title: "applyTo(…) ← got 14 back",
              vars: [
                { name: "value", slot: { prim: 7 } },
                { name: "fn", slot: { fn: "double" } },
              ],
            },
          ],
          fnCard,
        ),
      },
      {
        line: 7,
        note: `applyTo returns ${result} to the caller and console.log prints it.`,
        view: mem([{ title: G, vars: [{ name: "double", slot: { fn: "double" } }] }], fnCard, [
          String(result),
        ]),
      },
    ],
  };
}

/* ───────── array rows with entering / leaving items ───────── */

export interface Cell {
  v: unknown;
  state?: "new" | "gone" | "hot" | "dim" | undefined;
}
export function Row({ title, cells }: { title: string; cells: readonly Cell[] }) {
  return (
    <div className="d2-arr">
      <span className="d1-cap d2-arr-title">{title}</span>
      <div className="d2-arr-row">
        {cells.length === 0 && <span className="d1-hint">[ ] empty</span>}
        {cells.map((c, i) => (
          <div
            key={`${i}-${show(c.v, false)}-${c.state ?? ""}`}
            className={`d2-chip ${c.state ? `is-${c.state}` : ""}`}
          >
            <code>{show(c.v, false)}</code>
            <span>{c.state === "gone" ? "✖" : c.state === "new" ? "new" : i}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
const cells = (a: readonly unknown[], state?: Cell["state"]): Cell[] =>
  a.map((v) => (state ? { v, state } : { v }));

export type EndsMethod = "push" | "pop" | "shift" | "unshift";
export function endsScenario(m: EndsMethod): Scenario {
  const start = ["tea", "coffee", "milk"];
  const a = [...start];
  const arg = m === "push" ? "juice" : m === "unshift" ? "water" : undefined;
  const call = arg ? `a.${m}("${arg}")` : `a.${m}()`;
  const code = `var a = ["tea", "coffee", "milk"];\nvar r = ${call};\nconsole.log(r, a);`;
  let ret: unknown;
  let mid: Cell[];
  let note1: string;
  if (m === "push") {
    ret = a.push(arg as string);
    mid = [...cells(start), { v: arg, state: "new" }];
    note1 = "push adds a new slot after the last item. Nothing else moves.";
  } else if (m === "unshift") {
    ret = a.unshift(arg as string);
    mid = [{ v: arg, state: "new" }, ...cells(start)];
    note1 = "unshift opens a slot at index 0, so every item moves one place to the right.";
  } else if (m === "pop") {
    ret = a.pop();
    mid = [...cells(start.slice(0, -1)), { v: start[start.length - 1], state: "gone" }];
    note1 = "pop takes the last item out. Nothing else moves.";
  } else {
    ret = a.shift();
    mid = [{ v: start[0], state: "gone" }, ...cells(start.slice(1))];
    note1 = "shift takes the first item out, so every other item moves one place to the left.";
  }
  const grows = m === "push" || m === "unshift";
  return {
    code,
    out: [`${show(ret)} ${show(a)}`],
    frames: [
      {
        line: 1,
        note: "The starting array: three items, indexes 0 to 2.",
        view: <Row title="a" cells={cells(start)} />,
      },
      { line: 2, note: note1, view: <Row title={`${call} in progress`} cells={mid} /> },
      {
        line: 3,
        note: grows
          ? `The array changed in place and ${m} returned the new length: ${show(ret)}.`
          : `The array changed in place and ${m} returned the removed item: ${show(ret)}.`,
        view: (
          <div className="d2-col">
            <Row title={`a  (length ${a.length})`} cells={cells(a)} />
            <div className="d2-result">
              <span className="d1-cap">r = returned</span>
              <code>{show(ret, false)}</code>
            </div>
          </div>
        ),
      },
    ],
  };
}

export type CutMethod = "slice" | "splice";
export function cutScenario(m: CutMethod): Scenario {
  const base = ["a", "b", "c", "d", "e", "f"];
  const a = [...base];
  const call = m === "slice" ? "a.slice(1, 4)" : "a.splice(1, 3)";
  const code = `var a = ["a", "b", "c", "d", "e", "f"];\nvar r = ${call};\nconsole.log(r, a);`;
  const r = m === "slice" ? a.slice(1, 4) : a.splice(1, 3);
  const picked = base.map((v, i) => ({ v, state: i >= 1 && i < 4 ? ("hot" as const) : undefined }));
  return {
    code,
    out: [`${show(r)} ${show(a)}`],
    frames: [
      { line: 1, note: "Six items.", view: <Row title="a" cells={cells(base)} /> },
      {
        line: 2,
        note:
          m === "slice"
            ? "slice(1, 4) looks at indexes 1, 2 and 3 (the end index 4 is excluded)."
            : "splice(1, 3) starts at index 1 and takes 3 items: the second number is a COUNT.",
        view: <Row title="selected" cells={picked} />,
      },
      {
        line: 2,
        note:
          m === "slice"
            ? "slice COPIES the selection into a brand-new array. The original is not touched."
            : "splice REMOVES the selection from the original and hands it back as a new array.",
        view: (
          <div className="d2-col" style={{ gap: 8 }}>
            <Row title="r (new array)" cells={cells(r, "new")} />
            <Row
              title={m === "slice" ? "a (unchanged)" : "a (changed!)"}
              cells={m === "slice" ? cells(base) : cells(a)}
            />
          </div>
        ),
      },
      {
        line: 3,
        note:
          m === "slice"
            ? "Printed: r is the copy, a still has all six items."
            : "Printed: r holds what was removed, a is now shorter.",
        view: <Terminal lines={[`${show(r)} ${show(a)}`]} />,
      },
    ],
  };
}

export type MapMode = "map" | "filter";
export function mapScenario(mode: MapMode): Scenario {
  const nums = [1, 2, 3, 4];
  const fn = mode === "map" ? (n: number) => n * 2 : (n: number) => n > 2;
  const body = mode === "map" ? "n * 2" : "n > 2";
  const code = `var nums = [1, 2, 3, 4];\nvar out = nums.${mode}(function (n) {\n    return ${body};\n});\nconsole.log(out);`;
  const real = mode === "map" ? nums.map((n) => n * 2) : nums.filter((n) => n > 2);
  const so: unknown[] = [];
  const frames: Frame[] = [
    { line: 1, note: "Four numbers go in.", view: <Row title="nums" cells={cells(nums)} /> },
  ];
  nums.forEach((n, i) => {
    const r = fn(n);
    if (mode === "map") so.push(r);
    else if (r) so.push(n);
    frames.push({
      line: 3,
      note:
        mode === "map"
          ? `The callback gets n = ${n} and returns ${show(r)}. That value goes into the new array.`
          : `The callback gets n = ${n} and returns ${show(r)}. ${r ? "true: the item is kept." : "false: the item is dropped."}`,
      view: (
        <div className="d2-col" style={{ gap: 8 }}>
          <Row
            title="nums"
            cells={nums.map((v, k) => ({
              v,
              state: k === i ? ("hot" as const) : k < i ? ("dim" as const) : undefined,
            }))}
          />
          <Row title="out (being built)" cells={cells(so, "new")} />
        </div>
      ),
    });
  });
  frames.push({
    line: 5,
    note:
      mode === "map"
        ? "Same length out as in: every item was transformed. nums is unchanged."
        : "Fewer items out than in: only those that passed the test. nums is unchanged.",
    view: (
      <div className="d2-col" style={{ gap: 8 }}>
        <Row title="nums (unchanged)" cells={cells(nums)} />
        <Row title="out" cells={cells(so)} />
        <Terminal lines={[show(so)]} />
      </div>
    ),
  });
  return { code, frames, out: [show(real)] };
}

/** A walkthrough built from a scenario (frames are produced by really running the operations). */
export function ScenarioWalk({ make }: { make: () => Scenario }) {
  const s = useMemo(make, [make]);
  return <Walk code={s.code} frames={s.frames} />;
}

export function MethodWalk<T extends string>({
  methods,
  make,
  initial,
}: {
  methods: readonly { id: T; label: string }[];
  make: (m: T) => Scenario;
  initial: T;
}) {
  const [m, setM] = useState<T>(initial);
  const s = useMemo(() => make(m), [make, m]);
  return (
    <div className="d2-col" style={{ gap: 10 }}>
      <Seg
        label="method"
        value={m}
        onChange={setM}
        options={methods.map((x) => ({ id: x.id, label: x.label }))}
      />
      <Walk key={m} code={s.code} frames={s.frames} />
    </div>
  );
}
