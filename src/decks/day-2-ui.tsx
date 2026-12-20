import { useMemo, useState, type ReactNode } from "react";
import { Code } from "../presentation/lesson-kit";
import { Btn, CodeEditor, Terminal } from "./day-1-ui";
import { runCode, runEdited, show, type RunResult } from "./day-2-run";
import "./day-2.css";

/** Code with its output produced by really running it. */
export function Live({
  code,
  label,
  size = "sm",
}: {
  code: string;
  label?: string;
  size?: "sm" | "md" | "lg";
}) {
  const r = useMemo(() => runCode(code), [code]);
  return (
    <Code
      code={code}
      size={size}
      out={r.error ? [...r.out, r.error] : r.out}
      {...(label ? { label } : {})}
    />
  );
}

/** Editable code: the first result is computed at once, edits run in a Worker with a time limit. */
export function TryIt({ code, label = "Edit me and run" }: { code: string; label?: string }) {
  const [src, setSrc] = useState(code);
  const [res, setRes] = useState<RunResult>(() => runCode(code));
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    setRes(await runEdited(src));
    setBusy(false);
  };
  return (
    <div className="d2-col">
      <CodeEditor value={src} onChange={setSrc} size="sm" label={label} />
      <div className="d2-row">
        <Btn primary disabled={busy} onClick={run}>
          {busy ? "Running…" : "Run"}
        </Btn>
        <Btn onClick={() => (setSrc(code), setRes(runCode(code)))}>Reset</Btn>
      </div>
      <Terminal lines={res.out.slice(0, 10)} error={res.error} empty="press Run" />
    </div>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
}) {
  return (
    <label className="d2-slider">
      <span className="d1-cap">{label}</span>
      <input
        className="d1-range"
        type="range"
        min={min}
        max={max}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <b className="d1-mono">{value}</b>
    </label>
  );
}

/** A string drawn as boxes with indexes (and optional negative indexes). */
export function Chars({
  text,
  on = [],
  mark,
  neg = false,
  onPick,
}: {
  text: string;
  on?: readonly number[];
  mark?: number | undefined;
  neg?: boolean;
  onPick?: (i: number) => void;
}) {
  return (
    <div className="d2-chars">
      {[...text].map((ch, i) => (
        <div
          key={i}
          className={`d2-ch ${on.includes(i) ? "is-on" : ""} ${mark === i ? "is-mark" : ""}`}
          onClick={onPick ? () => onPick(i) : undefined}
          style={onPick ? { cursor: "pointer" } : {}}
        >
          <span className="d2-ch-n">{neg ? i - text.length : ""}</span>
          <span className="d2-ch-c">{ch === " " ? "␣" : ch}</span>
          <span className="d2-ch-i">{i}</span>
        </div>
      ))}
    </div>
  );
}

/** An array drawn as chips. `hot` indexes are highlighted, `ghost` chips are crossed out. */
export function Chips({
  items,
  hot = [],
  title,
}: {
  items: readonly unknown[];
  hot?: readonly number[];
  title?: string;
}) {
  return (
    <div className="d2-arr">
      {title && <span className="d1-cap d2-arr-title">{title}</span>}
      <div className="d2-arr-row">
        {items.length === 0 && <span className="d1-hint">[ ] empty</span>}
        {items.map((x, i) => (
          <div
            key={`${i}-${show(x, false)}`}
            className={`d2-chip ${hot.includes(i) ? "is-hot" : ""}`}
          >
            <code>{show(x, false)}</code>
            <span>{i}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Card({ children, tone }: { children: ReactNode; tone?: "soft" | "red" | "ghost" }) {
  return <div className={`d1-card ${tone ? `is-${tone}` : ""}`}>{children}</div>;
}

export const Result = ({ label, value }: { label: string; value: unknown }) => (
  <div className="d2-result">
    <span className="d1-cap">{label}</span>
    <code>{show(value, false)}</code>
  </div>
);
