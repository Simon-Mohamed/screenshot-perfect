import type { ReactNode } from "react";
import { SlideLayout } from "./SlideLayout";
import { highlight } from "./lesson-helpers";
import type { SlideProps } from "./types";

/**
 * Shared lesson primitives for every daily deck. Each helper wraps SlideLayout and uses the
 * `.ls-*` classes in styles.css, so all six days keep one visual identity.
 */

export function Lesson({
  children,
  kicker,
  title,
  ...props
}: SlideProps & { children: ReactNode; kicker: string; title: string }) {
  return (
    <SlideLayout {...props} kicker={kicker}>
      <h2 className="ls-title">{title}</h2>
      <div className="ls-rule" />
      <div className="ls-body">{children}</div>
    </SlideLayout>
  );
}

export function PartOpener({
  part,
  title,
  blurb,
  topics,
  ...props
}: SlideProps & { part: string; title: string; blurb: string; topics: string[] }) {
  return (
    <SlideLayout {...props} theme="red" kicker={`Part ${part}`}>
      <div className="ls-part">
        <div className="ls-part-num">{part}</div>
        <h2 className="slide-title-lg ls-part-title">{title}</h2>
        <p className="slide-body-lg ls-part-blurb">{blurb}</p>
      </div>
      <ul className="ls-part-topics">
        {topics.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </SlideLayout>
  );
}

export function Code({
  code,
  label = "JavaScript",
  file,
  out,
  outLabel = "Output",
  size = "md",
}: {
  code: string;
  label?: string;
  file?: string;
  out?: string[];
  outLabel?: string;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <div className={`ls-code ls-code-${size}`}>
      <div className="ls-code-head">
        <span className="slide-kicker code-label">{label}</span>
        {file && <span className="ls-file">{file}</span>}
      </div>
      <pre>
        <code>{highlight(code)}</code>
      </pre>
      {out && (
        <div className="ls-out">
          <span className="slide-kicker">{outLabel}</span>
          <pre>{out.join("\n")}</pre>
        </div>
      )}
    </div>
  );
}

/** Marks material that is NOT in the lecture files, so it is never mistaken for lecture content. */
export function Added({ children }: { children: ReactNode }) {
  return (
    <div className="ls-added">
      <span className="ls-added-tag">Added · supporting note</span>
      <div>{children}</div>
    </div>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <div className="ls-note">{children}</div>;
}

export function Chips({ items, solid = false }: { items: string[]; solid?: boolean }) {
  return (
    <div className="ls-chips">
      {items.map((i) => (
        <span key={i} className={`ls-chip ${solid ? "is-solid" : ""}`}>
          {i}
        </span>
      ))}
    </div>
  );
}

export function Rules({
  items,
  start = 1,
}: {
  items: { title: ReactNode; text?: ReactNode }[];
  start?: number;
}) {
  return (
    <ol className="ls-rules">
      {items.map((r, i) => (
        <li key={i}>
          <span className="ls-rules-num">{String(i + start).padStart(2, "0")}</span>
          <div>
            <div className="ls-rules-title">{r.title}</div>
            {r.text && <div className="slide-caption ls-rules-text">{r.text}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export interface LedgerRow {
  expr: string;
  result: string;
  type: string;
  note?: string;
}

/** expression → console result, with the resulting type. */
export function Ledger({ rows, wide = false }: { rows: readonly LedgerRow[]; wide?: boolean }) {
  return (
    <div className={`ls-ledger ${wide ? "is-wide" : ""}`}>
      {rows.map((r) => (
        <div className="ls-ledger-row" key={r.expr}>
          <code className="ls-ledger-expr">{highlight(r.expr)}</code>
          <span className="ls-arrow">→</span>
          <code className="ls-ledger-result">{r.result}</code>
          <span className="ls-type">{r.type}</span>
          <span className="slide-caption ls-ledger-note">{r.note}</span>
        </div>
      ))}
    </div>
  );
}

/** Step-by-step evaluation chain: each step is [expression, value]. */
export function Trace({
  expr,
  steps,
  result,
}: {
  expr: string;
  steps: [string, string][];
  result: string;
}) {
  return (
    <div className="ls-trace">
      <code className="ls-trace-expr">{highlight(expr)}</code>
      {steps.map(([from, to]) => (
        <div className="ls-trace-step" key={from}>
          <code>{highlight(from)}</code>
          <span className="ls-arrow">=</span>
          <code className="ls-trace-to">{highlight(to)}</code>
        </div>
      ))}
      <div className="ls-trace-result">
        <span className="slide-kicker">Result</span>
        <code>{result}</code>
      </div>
    </div>
  );
}

export type CalloutKind = "predict" | "mistake" | "tip" | "challenge" | "check";
const CALLOUT_LABEL: Record<CalloutKind, string> = {
  predict: "Predict the output",
  mistake: "Common mistake",
  tip: "Good to know",
  challenge: "Your turn",
  check: "Quick check",
};

/** Teaching aids that are not lecture content: predictions, mistakes, tips, challenges. */
export function Callout({ kind, children }: { kind: CalloutKind; children: ReactNode }) {
  return (
    <div className={`ls-callout is-${kind}`}>
      <span className="ls-callout-tag">{CALLOUT_LABEL[kind]}</span>
      <div>{children}</div>
    </div>
  );
}

/** A row of boxes (string characters or array items) with positive and optional negative indexes. */
export function Cells({
  items,
  range,
  marks = [],
  negative = false,
  compact = false,
}: {
  items: string[];
  /** Highlight indexes from range[0] (included) up to range[1] (excluded). */
  range?: [number, number];
  marks?: number[];
  negative?: boolean;
  compact?: boolean;
}) {
  return (
    <div className={`ls-cells ${compact ? "is-compact" : ""}`}>
      {items.map((item, i) => {
        const on = (range && i >= range[0] && i < range[1]) || marks.includes(i);
        return (
          <div className={`ls-cell ${on ? "is-on" : ""}`} key={i}>
            <span className="ls-cell-n">{negative ? i - items.length : ""}</span>
            <span className="ls-cell-ch">{item}</span>
            <span className="ls-cell-i">{i}</span>
          </div>
        );
      })}
    </div>
  );
}
