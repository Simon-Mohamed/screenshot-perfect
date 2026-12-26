import { useId, type ReactNode } from "react";

/** A small absolute-positioned diagram: coloured nodes, labelled arrows, travelling chips. Same visual language as Day 3's prototype diagrams. */

export type Tone = "ink" | "red" | "green" | "blue" | "amber" | "grey";
export type Side = "t" | "b" | "l" | "r";

export interface DItem {
  text: ReactNode;
  tone?: Tone;
  key?: string;
}
export interface DNode {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  title?: ReactNode;
  sub?: ReactNode;
  tone?: Tone;
  /** `frame` nodes are containers drawn behind the others (dashed outline, label on top). */
  frame?: boolean;
  items?: readonly DItem[];
  /** Stack-like: items sit at the bottom and the newest is on top. */
  stack?: boolean;
  row?: boolean;
  empty?: string;
  lit?: boolean;
  dim?: boolean;
  body?: ReactNode;
}
export interface DEdge {
  from: string;
  to: string;
  fromSide: Side;
  toSide: Side;
  label?: string;
  tone?: Tone;
  dashed?: boolean;
  lit?: boolean;
  dyFrom?: number;
  dyTo?: number;
  /** Hidden edges are not drawn (lets a frame reveal an arrow step by step). */
  hide?: boolean;
}

const pt = (n: DNode, s: Side) =>
  s === "t"
    ? { x: n.x + n.w / 2, y: n.y }
    : s === "b"
      ? { x: n.x + n.w / 2, y: n.y + n.h }
      : s === "l"
        ? { x: n.x, y: n.y + n.h / 2 }
        : { x: n.x + n.w, y: n.y + n.h / 2 };
const ctl = (p: { x: number; y: number }, s: Side, k: number) =>
  `${p.x + (s === "r" ? k : s === "l" ? -k : 0)},${p.y + (s === "b" ? k : s === "t" ? -k : 0)}`;

export function Diagram({
  w,
  h,
  nodes,
  edges = [],
  zoom = 1,
}: {
  w: number;
  h: number;
  zoom?: number;
  nodes: readonly DNode[];
  edges?: readonly DEdge[];
}) {
  const uid = useId().replace(/:/g, "");
  const by = new Map(nodes.map((n) => [n.id, n]));
  return (
    <div
      className="d4-dg"
      style={{ width: w, height: h, ...(zoom !== 1 ? { zoom } : {}), ["--mz" as string]: zoom }}
    >
      {nodes
        .filter((n) => n.frame)
        .map((n) => (
          <div
            key={n.id}
            className={`d4-frame tone-${n.tone ?? "ink"} ${n.lit ? "is-lit" : ""}`}
            style={{ left: n.x, top: n.y, width: n.w, height: n.h }}
          >
            <span>{n.title}</span>
          </div>
        ))}
      <svg className="d4-dg-svg" width={w} height={h}>
        <defs>
          {(["ink", "red", "green", "blue", "amber", "grey"] as const).map((t) => (
            <marker
              key={t}
              id={`${uid}-${t}`}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerUnits="userSpaceOnUse"
              markerWidth="20"
              markerHeight="20"
              orient="auto-start-reverse"
            >
              <path d="M0,0 L10,5 L0,10 z" className={`d4-head tone-${t}`} />
            </marker>
          ))}
        </defs>
        {edges.map((e) => {
          const a = by.get(e.from);
          const b = by.get(e.to);
          if (!a || !b || e.hide) return null;
          const p0 = pt(a, e.fromSide);
          const q0 = pt(b, e.toSide);
          const p = { x: p0.x, y: p0.y + (e.dyFrom ?? 0) };
          const q = { x: q0.x, y: q0.y + (e.dyTo ?? 0) };
          const k = Math.max(30, Math.min(110, Math.hypot(q.x - p.x, q.y - p.y) / 2.4));
          const tone = e.tone ?? "ink";
          return (
            <g
              key={`${e.from}-${e.to}-${e.label ?? ""}`}
              className={`d4-edge tone-${tone} ${e.lit ? "is-lit" : ""}`}
            >
              <path
                d={`M${p.x},${p.y} C${ctl(p, e.fromSide, k)} ${ctl(q, e.toSide, k)} ${q.x},${q.y}`}
                markerEnd={`url(#${uid}-${tone})`}
                strokeDasharray={e.dashed ? "12 8" : undefined}
              />
              <circle cx={p.x} cy={p.y} r={4} />
              {e.label && (
                <text
                  x={(p.x + q.x) / 2}
                  y={
                    (p.y + q.y) / 2 +
                    (e.fromSide === "b" && e.toSide === "b" ? Math.round(k * 0.75 + 26) : -8)
                  }
                  textAnchor="middle"
                >
                  {e.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {nodes
        .filter((n) => !n.frame)
        .map((n) => (
          <div
            key={n.id}
            className={`d4-n tone-${n.tone ?? "ink"} ${n.lit ? "is-lit" : ""} ${n.dim ? "is-dim" : ""}`}
            style={{ left: n.x, top: n.y, width: n.w, height: n.h }}
          >
            {n.title !== undefined && (
              <div className="d4-n-head">
                <b>{n.title}</b>
                {n.sub && <span>{n.sub}</span>}
              </div>
            )}
            {n.body}
            {(n.items || n.empty) && (
              <div className={`d4-n-items ${n.stack ? "is-stack" : ""} ${n.row ? "is-row" : ""}`}>
                {(n.items ?? []).map((it, i) => (
                  <span key={it.key ?? `${i}`} className={`d4-chip2 tone-${it.tone ?? "ink"}`}>
                    {it.text}
                  </span>
                ))}
                {(n.items?.length ?? 0) === 0 && n.empty && <em>{n.empty}</em>}
              </div>
            )}
          </div>
        ))}
    </div>
  );
}

export function Legend({ items }: { items: readonly { tone: Tone; label: string }[] }) {
  return (
    <div className="d4-legend">
      {items.map((i) => (
        <span key={i.label} className={`tone-${i.tone}`}>
          {i.label}
        </span>
      ))}
    </div>
  );
}
