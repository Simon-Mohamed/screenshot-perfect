import type { ReactNode } from "react";

/** Shared pieces of the Day 6 slides. */
export const K1 = "Part 01 · Synchronous and asynchronous";
export const K2 = "Part 02 · XML and JSON";
export const K3 = "Part 03 · Client, server and API";
export const K4 = "Part 04 · Ajax with XMLHttpRequest";
export const K5 = "Part 05 · Cookies";
export const K6 = "Part 06 · Error handling";

export const side = (a: string) => ({ gridTemplateColumns: a }) as const;
export const tbl = (cols: string) => ({ gridTemplateColumns: cols }) as const;

/** A comparison table in the course's table style. */
export function Table({
  cols,
  head,
  rows,
  size = 28,
  mono = 0,
}: {
  cols: string;
  head: string[];
  rows: ReactNode[][];
  size?: number;
  /** How many leading columns are code. */
  mono?: number;
}) {
  return (
    <div className="ls-types">
      <div className="ls-type-row" style={tbl(cols)}>
        {head.map((h) => (
          <span className="ls-k" key={h}>
            {h}
          </span>
        ))}
      </div>
      {rows.map((r, i) => (
        <div className="ls-type-row" style={tbl(cols)} key={i}>
          {r.map((c, j) => (
            <span
              key={j}
              className={j < mono ? "ls-type-name" : "ls-type-desc"}
              style={{ fontSize: j < mono ? size - 1 : size }}
            >
              {c}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
