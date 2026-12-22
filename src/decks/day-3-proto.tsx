import { useId, type ReactNode } from "react";
import { Terminal } from "./day-1-ui";
import { show } from "./day-2-run";
import type { Frame } from "./day-2-walk";
import "./day-2.css";
import "./day-3.css";

/* A prototype diagram built from REAL objects: the code on the slide is executed, and every box,
   row and arrow is read from the live objects (own properties, [[Prototype]], .prototype). */

export type Kind = "fn" | "inst" | "proto" | "root" | "method" | "null";
export type Status = "check" | "miss" | "hit" | "ghost";

export interface NodeSpec {
  label: string;
  /** JavaScript expression (evaluated inside the running program) that yields the object. */
  expr: string;
  x: number;
  y: number;
  kind: Kind;
  w?: number;
  hide?: string[];
  /** Property rows to highlight. */
  hl?: string[];
}

interface DRow {
  name: string;
  text: string;
  hl: boolean;
}
interface DNode {
  key: string;
  kind: Kind;
  title: string;
  rows: DRow[];
  x: number;
  y: number;
  w: number;
  h: number;
  status?: Status;
  shared: number;
  aliases: string[];
}
export interface DEdge {
  from: string;
  to: string;
  kind: "proto" | "prototype" | "ctor" | "ref";
  row?: number;
}
export interface Diagram {
  nodes: DNode[];
  edges: DEdge[];
  height: number;
}

const HEAD = 40;
const ROW = 27;
const INTERNAL = new Set(["length", "name", "prototype", "arguments", "caller"]);
const KIND_CAP: Record<Kind, string> = {
  fn: "function object",
  inst: "instance",
  proto: "prototype object",
  root: "Object.prototype",
  method: "function object",
  null: "end of chain",
};

export function capture(
  specs: readonly NodeSpec[],
  objs: readonly unknown[],
  marks: Record<string, Status> = {},
  height = 400,
): Diagram {
  const present = specs.filter((_, i) => objs[i] !== undefined);
  const idx = new Map<unknown, string>();
  specs.forEach((s, i) => {
    if (objs[i] !== undefined && !idx.has(objs[i])) idx.set(objs[i], s.label);
  });
  const nodes: DNode[] = [];
  const edges: DEdge[] = [];
  specs.forEach((s, i) => {
    const o = objs[i];
    if (o === undefined) return;
    if (idx.get(o) !== s.label) {
      nodes.find((n) => n.key === idx.get(o))?.aliases.push(s.label);
      return;
    }
    const rows: DRow[] = [];
    if (o !== null && s.kind !== "method" && s.kind !== "null") {
      const names =
        o === Object.prototype
          ? ["toString", "hasOwnProperty", "valueOf"]
          : Object.getOwnPropertyNames(o).filter(
              (n) => !(typeof o === "function" && INTERNAL.has(n)),
            );
      names
        .filter((n) => !s.hide?.includes(n))
        .forEach((n) => {
          const v = (o as Record<string, unknown>)[n];
          let text: string;
          if ((typeof v === "function" || (typeof v === "object" && v !== null)) && idx.has(v)) {
            text = n === "constructor" ? "→" : `→ ${idx.get(v)}`;
            edges.push({
              from: s.label,
              to: idx.get(v) as string,
              kind: n === "constructor" ? "ctor" : "ref",
              row: rows.length,
            });
          } else if (typeof v === "function") text = "ƒ";
          else if (typeof v === "object" && v !== null) text = "{…}";
          else text = show(v, false);
          rows.push({ name: n, text, hl: s.hl?.includes(n) ?? false });
        });
      if (o === Object.prototype) rows.push({ name: "…", text: "", hl: false });
    }
    const proto = o === null ? undefined : Object.getPrototypeOf(o);
    if (o !== null && s.kind !== "method") {
      if (proto === null && idx.has(null))
        edges.push({ from: s.label, to: idx.get(null) as string, kind: "proto" });
      else if (proto !== null && idx.has(proto))
        edges.push({ from: s.label, to: idx.get(proto) as string, kind: "proto" });
      if (typeof o === "function" && idx.has((o as { prototype?: unknown }).prototype))
        edges.push({
          from: s.label,
          to: idx.get((o as { prototype: unknown }).prototype) as string,
          kind: "prototype",
        });
    }
    const w = s.w ?? (s.kind === "method" ? 150 : 215);
    nodes.push({
      key: s.label,
      kind: s.kind,
      title: s.label,
      rows,
      x: s.x,
      y: s.y,
      w,
      h:
        HEAD +
        Math.max(rows.length, s.kind === "method" || s.kind === "null" ? 0 : 1) * ROW +
        (s.kind === "method" || s.kind === "null" ? 22 : 10),
      ...(marks[s.label] ? { status: marks[s.label] as Status } : {}),
      shared: 0,
      aliases: [],
    });
  });
  void present;
  for (const e of edges)
    if (e.kind === "ref" || e.kind === "ctor") {
      const t = nodes.find((n) => n.key === e.to);
      if (t && t.kind === "method") t.shared += 1;
    }
  const bottom = Math.max(0, ...nodes.map((x) => x.y + x.h)) + 14;
  return {
    nodes,
    edges,
    height: Math.min(height, Math.max(bottom, 120)) < bottom ? bottom : Math.max(bottom, 120),
  };
}

/* ───────── drawing ───────── */

type Side = "l" | "r" | "t" | "b";
interface Pt {
  x: number;
  y: number;
  d: Side;
}

function anchors(a: DNode, b: DNode, rowY?: number, off = 0): [Pt, Pt] {
  const ay = rowY ?? a.y + a.h / 2;
  if (b.x > a.x + a.w - 4 && b.x - (a.x + a.w) > 20)
    return [
      { x: a.x + a.w, y: ay + off, d: "r" },
      { x: b.x, y: b.y + b.h / 2 + off, d: "l" },
    ];
  if (b.x + b.w < a.x + 4 && a.x - (b.x + b.w) > 20)
    return [
      { x: a.x, y: ay + off, d: "l" },
      { x: b.x + b.w, y: b.y + b.h / 2 + off, d: "r" },
    ];
  if (b.y >= a.y + a.h)
    return [
      { x: a.x + a.w / 2 + off, y: a.y + a.h, d: "b" },
      { x: b.x + b.w / 2 + off, y: b.y, d: "t" },
    ];
  return [
    { x: a.x + a.w / 2 + off, y: a.y, d: "t" },
    { x: b.x + b.w / 2 + off, y: b.y + b.h, d: "b" },
  ];
}
const ctl = (p: Pt, k: number) =>
  p.d === "r"
    ? `${p.x + k},${p.y}`
    : p.d === "l"
      ? `${p.x - k},${p.y}`
      : p.d === "b"
        ? `${p.x},${p.y + k}`
        : `${p.x},${p.y - k}`;

const EDGE_LABEL: Record<DEdge["kind"], string> = {
  proto: "[[Prototype]]",
  prototype: ".prototype",
  ctor: "constructor",
  ref: "",
};

export function ProtoDiagram({ d }: { d: Diagram }) {
  const uid = useId().replace(/:/g, "");
  const byKey = new Map(d.nodes.map((n) => [n.key, n]));
  return (
    <div className="d3p" style={{ height: d.height }}>
      <svg className="d3p-svg" width="100%" height={d.height}>
        <defs>
          {(["proto", "prototype", "ctor", "ref"] as const).map((k) => (
            <marker
              key={k}
              id={`${uid}-${k}`}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M0,0 L10,5 L0,10 z" className={`d3p-head is-${k}`} />
            </marker>
          ))}
        </defs>
        {d.edges.map((e, i) => {
          const a = byKey.get(e.from);
          const b = byKey.get(e.to);
          if (!a || !b) return null;
          const rowY = e.row !== undefined ? a.y + HEAD + e.row * ROW + ROW / 2 : undefined;
          const sib = d.edges.filter((x) => x.kind === "proto" && x.to === e.to);
          const off =
            e.kind === "prototype"
              ? -16
              : e.kind === "ctor"
                ? 16
                : e.kind === "proto"
                  ? sib.length > 1
                    ? (sib.indexOf(e) - (sib.length - 1) / 2) * 44
                    : 0
                  : 0;
          const [p, q] = anchors(
            a,
            b,
            e.kind === "ref" || e.kind === "ctor" ? rowY : undefined,
            off,
          );
          const mx = (p.x + q.x) / 2;
          const my = (p.y + q.y) / 2;
          const k = Math.max(40, Math.min(110, Math.hypot(q.x - p.x, q.y - p.y) / 2.2));
          const lab = EDGE_LABEL[e.kind];
          return (
            <g
              key={`${e.from}>${e.kind}>${e.to}>${e.row ?? ""}`}
              className={`d3p-edge is-${e.kind}`}
            >
              <path
                d={`M${p.x},${p.y} C${ctl(p, k)} ${ctl(q, k)} ${q.x},${q.y}`}
                markerEnd={`url(#${uid}-${e.kind})`}
              />
              {e.kind !== "ref" && <circle cx={p.x} cy={p.y} r={4} className="d3p-dot" />}
              {lab && (
                <text
                  x={p.d === "l" || p.d === "r" ? mx : mx + (off > 0 ? 10 : off < 0 ? -10 : 0)}
                  y={p.d === "l" || p.d === "r" ? my + (off > 0 ? 22 : -8) : my}
                  textAnchor={p.d === "l" || p.d === "r" ? "middle" : off > 0 ? "start" : "end"}
                  key={i}
                >
                  {lab}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {d.nodes.map((n) => (
        <div
          key={n.key}
          className={`d3p-node is-${n.kind} ${n.status ? `st-${n.status}` : ""}`}
          style={{ left: n.x, top: n.y, width: n.w, minHeight: n.h }}
        >
          <div className="d3p-head-row">
            <b
              style={
                n.title.length > 13
                  ? { fontSize: 17 }
                  : n.title.length > 10
                    ? { fontSize: 20 }
                    : undefined
              }
            >
              {n.kind === "fn" || n.kind === "method" ? "ƒ " : ""}
              {n.title}
            </b>
            <span>
              {n.status === "hit"
                ? "✓ found"
                : n.status === "ghost"
                  ? "not used"
                  : n.aliases.length
                    ? `also ${n.aliases.join(", ")}`
                    : KIND_CAP[n.kind]}
            </span>
          </div>
          {n.rows.map((r) => (
            <div key={r.name} className={`d3p-row ${r.hl ? "is-hl" : ""}`}>
              <code>{r.name}</code>
              <code>{r.text}</code>
            </div>
          ))}
          {n.shared > 1 && <div className="d3p-shared">shared by {n.shared}</div>}
        </div>
      ))}
    </div>
  );
}

export function ProtoLegend() {
  return (
    <div className="d3p-legend">
      <span className="lg-inst">instance</span>
      <span className="lg-fn">function</span>
      <span className="lg-proto">prototype object</span>
      <i className="lg-l is-proto">[[Prototype]]</i>
      <i className="lg-l is-prototype">.prototype</i>
      <i className="lg-l is-ctor">constructor</i>
    </div>
  );
}

/* ───────── run the displayed code for real and snapshot it step by step ───────── */

export interface Chunk {
  code: string;
  note: string;
  /** blank lines before this chunk */
  pre?: number;
  /** which line of the chunk to highlight (1-based) */
  line?: number;
  nodes?: NodeSpec[];
  add?: NodeSpec[];
  drop?: string[];
  marks?: Record<string, Status>;
  extra?: ReactNode;
  /** Runs for real but is not shown (e.g. to keep a reference to an object that gets replaced). */
  hidden?: string;
}
export interface Traced {
  code: string;
  frames: Frame[];
  out: string[];
}

export function chunkCode(chunks: readonly Chunk[]): string {
  return chunks
    .filter((c) => c.code !== "")
    .map((c) => "\n".repeat(c.pre ?? 0) + c.code)
    .join("\n");
}

export function trace(chunks: readonly Chunk[], height = 400): Traced {
  let specs: NodeSpec[] = [];
  let lastMarks: Record<string, Status> = {};
  const marksPlan = chunks.map((c) => (lastMarks = c.marks ?? lastMarks));
  const plan = chunks.map((c) => {
    if (c.nodes) specs = [...c.nodes];
    if (c.drop) specs = specs.filter((s) => !c.drop?.includes(s.label));
    if (c.add) specs = [...specs, ...c.add];
    return [...specs];
  });
  let body = "";
  chunks.forEach((c, i) => {
    const exprs = (plan[i] as NodeSpec[])
      .map((s) => `(function(){try{return ${s.expr};}catch(e){return undefined;}})()`)
      .join(",");
    body +=
      (c.code === "" ? "" : "\n".repeat(c.pre ?? 0) + c.code) +
      `\n${c.hidden ?? ""}\n__s(${i}, function(){return [${exprs}];});\n`;
  });
  const out: string[] = [];
  const frames: Frame[] = [];
  let startLine = 1;
  const starts = chunks.map((c) => {
    if (c.code === "") return startLine - 1;
    const st = startLine + (c.pre ?? 0);
    startLine = st + c.code.split("\n").length;
    return st;
  });
  const cons = { log: (...a: unknown[]) => void out.push(a.map((x) => show(x)).join(" ")) };
  const snap = (i: number, get: () => unknown[]) => {
    const c = chunks[i] as Chunk;
    const d = capture(plan[i] as NodeSpec[], get(), marksPlan[i], height);
    const outs = [...out];
    frames[i] = {
      line: (starts[i] as number) + (c.line ?? 1) - 1,
      note: c.note,
      view: (
        <div className="d3p-wrap">
          <ProtoDiagram d={d} />
          <ProtoLegend />
          {c.extra}
          {outs.length > 0 && <Terminal lines={outs} />}
        </div>
      ),
    };
  };
  // Statement chunks are separated by snapshot calls, so the code that really runs is the code shown.
  new Function("console", "__s", chunkCode(chunks).length > 0 ? body : "")(cons, snap);
  return { code: chunkCode(chunks), frames, out };
}

/** Evaluates expressions after running a program (used by lookups and inspectors). */
export function runEnv(code: string, exprs: readonly string[]): { vals: unknown[]; out: string[] } {
  const out: string[] = [];
  const cons = { log: (...a: unknown[]) => void out.push(a.map((x) => show(x)).join(" ")) };
  const fn = new Function(
    "console",
    `${code}\nreturn [${exprs.map((e) => `(function(){try{return ${e};}catch(e){return undefined;}})()`).join(",")}];`,
  );
  return { vals: fn(cons) as unknown[], out };
}
