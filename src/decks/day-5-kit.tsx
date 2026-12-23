import type { ReactNode } from "react";
import { DEMOS5, type Demo5Id } from "./day-5-data";
import type { PageVariant } from "./day-5-live";

/** Shared pieces of the Day 5 slides. */
export const K1 = "Part 01 · DOM: find and walk";
export const K2 = "Part 02 · Content and attributes";
export const K3 = "Part 03 · Create elements";
export const K4 = "Part 04 · Events";
export const K5 = "Part 05 · Propagation and delegation";
export const K6 = "Part 06 · Style and classes";
export const K7 = "Part 07 · BOM: the browser";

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

/** A LivePage variant whose code is a verified Day 5 demo. */
export const variant = (id: Demo5Id, label: string): PageVariant => ({
  id,
  label,
  code: DEMOS5[id].code,
});

export const pageOf = (id: Demo5Id): string =>
  "html" in DEMOS5[id] ? (DEMOS5[id].html as string) : "";
