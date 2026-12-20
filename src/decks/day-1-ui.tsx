import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Check, ChevronLeft, ChevronRight, Pause, Pencil, Play, RotateCcw, X } from "lucide-react";
import { highlight } from "../presentation/lesson-helpers";
import { lit, traceProgram, type TraceResult, type TraceStep } from "./day-1-engine";
import type { Demo } from "./day-1-demos";
import { runEdited } from "./day-1-runner";
import "./day-1.css";

/* ───────────────────────── values, types and boxes ───────────────────────── */

export const kindOf = (v: unknown): string => (v === null ? "null" : typeof v);

export function TypeTag({ kind }: { kind: string }) {
  return <span className={`d1-type is-${kind}`}>{kind}</span>;
}

/** A primitive shown as code, tinted by its datatype. */
export function Pill({
  v,
  size = "md",
  tag = false,
}: {
  v: unknown;
  size?: "sm" | "md" | "lg";
  tag?: boolean;
}) {
  return (
    <span className={`d1-pill d1-pill-${size} is-${kindOf(v)}`}>
      <code>{lit(v)}</code>
      {tag && <TypeTag kind={kindOf(v)} />}
    </span>
  );
}

/** A variable drawn as a labelled box. `declared = false` draws the empty outline (no box yet). */
export function MemBox({
  name,
  value,
  declared = true,
  hint,
}: {
  name: string;
  value: unknown;
  declared?: boolean;
  hint?: string;
}) {
  return (
    <div className={`d1-box ${declared ? "" : "is-ghost"}`}>
      <span className="d1-box-name">{name}</span>
      <div className="d1-box-slot" key={declared ? `${kindOf(value)}:${lit(value)}` : "ghost"}>
        {declared ? (
          <>
            <code className="d1-box-val">{lit(value)}</code>
            <TypeTag kind={kindOf(value)} />
          </>
        ) : (
          <span className="d1-box-empty">{hint ?? "not declared yet"}</span>
        )}
      </div>
    </div>
  );
}

export function Terminal({
  lines,
  error,
  title = "Console",
  empty = "nothing printed yet",
}: {
  lines: readonly string[];
  error?: string | undefined;
  title?: string;
  empty?: string;
}) {
  return (
    <div className="d1-term">
      <div className="d1-term-head">
        <span className="d1-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        {title}
      </div>
      <div className="d1-term-body">
        {lines.length === 0 && !error && <span className="d1-term-empty">{empty}</span>}
        {lines.map((l, i) => (
          <div key={i} className="d1-term-line">
            <span className="d1-term-gt">›</span>
            <span>{l === "" ? "\u00a0" : l}</span>
          </div>
        ))}
        {error && (
          <div className="d1-term-line is-error">
            <span className="d1-term-gt">✖</span>
            <span>{error}</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── code ───────────────────────── */

export function CodeView({
  code,
  active,
  hot = [],
  tags = {},
  size = "md",
  label = "JavaScript",
  file,
}: {
  code: string;
  active?: number | undefined;
  hot?: readonly number[];
  tags?: Record<number, ReactNode>;
  size?: "sm" | "md" | "lg";
  label?: string;
  file?: string | undefined;
}) {
  return (
    <div className={`d1-code d1-code-${size}`}>
      <div className="d1-code-head">
        <span className="slide-kicker d1-code-label">{label}</span>
        {file && <span className="ls-file">{file}</span>}
      </div>
      <div className="d1-code-lines">
        {code.split("\n").map((ln, i) => {
          const n = i + 1;
          return (
            <div
              key={n}
              className={`d1-ln ${n === active ? "is-active" : ""} ${hot.includes(n) ? "is-hot" : ""}`}
            >
              <span className="d1-ln-no">{n}</span>
              <span className="d1-ln-src">{ln === "" ? "\u00a0" : highlight(ln)}</span>
              {tags[n] !== undefined && <span className="d1-ln-tag">{tags[n]}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** A textarea laid over a syntax-highlighted copy, so students can type into coloured code. */
export function CodeEditor({
  value,
  onChange,
  size = "md",
  label = "JavaScript · editing",
}: {
  value: string;
  onChange: (v: string) => void;
  size?: "sm" | "md" | "lg";
  label?: string;
}) {
  const count = value.split("\n").length;
  return (
    <div className={`d1-code d1-code-${size} is-editing`}>
      <div className="d1-code-head">
        <span className="slide-kicker d1-code-label">{label}</span>
      </div>
      <div className="d1-editor" style={{ height: `calc(${count} * var(--d1-lh))` }}>
        <pre className="d1-editor-gutter" aria-hidden="true">
          {Array.from({ length: count }, (_, i) => i + 1).join("\n")}
        </pre>
        <div className="d1-editor-area">
          <pre className="d1-editor-hl" aria-hidden="true">
            <code>{highlight(value)}</code>
            {"\n"}
          </pre>
          <textarea
            className="d1-editor-ta"
            value={value}
            spellCheck={false}
            wrap="off"
            aria-label="Edit the code"
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── small controls ───────────────────────── */

export function Seg<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { id: T; label: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  label?: string;
}) {
  return (
    <div className="d1-seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          className={o.id === value ? "is-on" : ""}
          aria-pressed={o.id === value}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Choice({
  children,
  on = false,
  onClick,
  tone,
  disabled = false,
  label,
}: {
  children: ReactNode;
  on?: boolean;
  onClick?: () => void;
  tone?: "good" | "bad" | undefined;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      className={`d1-choice ${on ? "is-on" : ""} ${tone ? `is-${tone}` : ""}`}
      aria-pressed={on}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function Btn({
  children,
  onClick,
  primary = false,
  disabled = false,
  label,
}: {
  children: ReactNode;
  onClick?: () => void;
  primary?: boolean;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      className={`d1-btn ${primary ? "is-primary" : ""}`}
      disabled={disabled}
      aria-label={label}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

/** Back / Next / Restart / Auto-play, shared by every step-through widget. */
export function StepBar({
  index,
  last,
  onIndex,
  autoMs = 850,
  extra,
}: {
  index: number;
  last: number;
  onIndex: (i: number) => void;
  autoMs?: number;
  extra?: ReactNode;
}) {
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    if (index >= last) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => onIndex(index + 1), autoMs);
    return () => clearTimeout(t);
  }, [playing, index, last, autoMs, onIndex]);
  return (
    <div className="d1-stepbar">
      <Btn label="Restart" onClick={() => onIndex(0)} disabled={index === 0}>
        <RotateCcw size={22} />
      </Btn>
      <Btn
        label="Previous step"
        onClick={() => onIndex(Math.max(0, index - 1))}
        disabled={index === 0}
      >
        <ChevronLeft size={26} />
      </Btn>
      <Btn
        primary
        label="Next step"
        onClick={() => onIndex(Math.min(last, index + 1))}
        disabled={index >= last}
      >
        Step <ChevronRight size={26} />
      </Btn>
      <Btn label={playing ? "Pause" : "Play automatically"} onClick={() => setPlaying((p) => !p)}>
        {playing ? <Pause size={22} /> : <Play size={22} />}
        Auto
      </Btn>
      <span className="d1-stepcount">
        {Math.min(index, last) + 1}
        <small> / {last + 1}</small>
      </span>
      {extra}
    </div>
  );
}

/** A "predict, then reveal" cover. */
export function Reveal({
  children,
  label = "Reveal",
  open: openInitially = false,
}: {
  children: ReactNode;
  label?: string;
  open?: boolean;
}) {
  const [open, setOpen] = useState(openInitially);
  if (open) return <div className="d1-revealed">{children}</div>;
  return (
    <button type="button" className="d1-cover" onClick={() => setOpen(true)}>
      <span>?</span>
      {label}
    </button>
  );
}

/* ───────────────────────── step-through execution ───────────────────────── */

const isDeclared = (step: TraceStep, declLine: number) =>
  declLine > 0 && (step.line === 0 || step.line > declLine);

/**
 * Steps through a real program. Variable values, console output and dialogs come from actually
 * running the code (see traceProgram), never from hand-written steps.
 */
export function TraceView({
  demo,
  size = "md",
  editable = false,
  showDialogs = false,
  prompts,
  confirms,
  stack = false,
}: {
  demo: Demo;
  size?: "sm" | "md" | "lg";
  editable?: boolean;
  showDialogs?: boolean;
  prompts?: (string | null)[];
  confirms?: boolean[];
  stack?: boolean;
}) {
  const answers = useMemo(
    () => ({
      ...((prompts ?? demo.prompts) ? { prompts: prompts ?? demo.prompts } : {}),
      ...((confirms ?? demo.confirms) ? { confirms: confirms ?? demo.confirms } : {}),
    }),
    [prompts, confirms, demo],
  );
  const base = useMemo(
    () => traceProgram({ code: demo.code, probes: demo.probes, watch: demo.watch, ...answers }),
    [demo, answers],
  );
  const [custom, setCustom] = useState<{
    code: string;
    result: TraceResult;
    stepped: boolean;
  } | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(demo.code);
  const [busy, setBusy] = useState(false);
  const [index, setIndex] = useState(0);
  const result = custom?.result ?? base;
  const code = custom?.code ?? demo.code;
  const last = Math.max(0, result.steps.length - 1);
  const step = result.steps[Math.min(index, last)];
  const atEnd = index >= last;

  const run = async () => {
    setBusy(true);
    const sameShape = draft.split("\n").length === demo.code.split("\n").length;
    const r = await runEdited({
      code: draft,
      probes: sameShape ? demo.probes : [],
      watch: demo.watch,
      ...answers,
    });
    setCustom({ code: draft, result: r, stepped: sameShape });
    setIndex(0);
    setEditing(false);
    setBusy(false);
  };
  const reset = () => {
    setCustom(null);
    setDraft(demo.code);
    setEditing(false);
    setIndex(0);
  };

  const note = !step ? "" : step.line === 0 ? demo.done : (demo.notes[step.line] ?? "");
  const dialog = step?.dialogs.at(-1);

  return (
    <div className={`d1-trace ${stack ? "is-stack" : ""}`}>
      <div className="d1-trace-code">
        {editing ? (
          <CodeEditor value={draft} onChange={setDraft} size={size} />
        ) : (
          <CodeView
            code={code}
            size={size}
            active={step && step.line > 0 && !atEnd ? step.line : undefined}
            hot={[]}
            file={demo.file}
          />
        )}
        {editing ? (
          <div className="d1-stepbar">
            <Btn primary onClick={() => void run()} disabled={busy} label="Run edited code">
              <Play size={22} /> Run
            </Btn>
            <Btn onClick={reset} label="Cancel editing">
              <X size={22} /> Reset code
            </Btn>
          </div>
        ) : (
          <StepBar
            index={index}
            last={last}
            onIndex={setIndex}
            extra={
              editable && (
                <Btn onClick={() => setEditing(true)} label="Edit the code">
                  <Pencil size={20} /> Edit
                </Btn>
              )
            }
          />
        )}
        {custom && !custom.stepped && !editing && (
          <p className="d1-hint">
            Edited code with a different number of lines: showing the final result only.
          </p>
        )}
      </div>
      <div className="d1-trace-side">
        {demo.watch.length > 0 && (
          <div className="d1-boxes">
            {demo.watch.map((name) => {
              const decl = result.declLine[name] ?? -1;
              if (decl < 0) return null;
              return (
                <MemBox
                  key={name}
                  name={name}
                  value={step?.vars[name]}
                  declared={step ? isDeclared(step, decl) : false}
                />
              );
            })}
          </div>
        )}
        {showDialogs && dialog && (
          <div className="d1-dialog-card" key={step?.dialogs.length}>
            <span className="d1-dialog-kind">{dialog.kind}</span>
            <span className="d1-dialog-msg">{dialog.message}</span>
            {dialog.answer !== undefined && (
              <span className="d1-dialog-ans">
                returned <code>{lit(dialog.answer)}</code>
              </span>
            )}
          </div>
        )}
        <Terminal lines={step?.out ?? []} error={atEnd ? result.error : undefined} />
        {(step?.page.length ?? 0) > 0 && (
          <div className="d1-page" key={step?.page.length}>
            <span className="d1-page-tag">Page</span>
            {step?.page.map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>
        )}
        {note && (
          <p className="d1-note" key={`${index}:${note}`}>
            {note}
          </p>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── quiz ───────────────────────── */

export interface QuizItem {
  code: string;
  options: string[];
  correct: string;
  why: string;
}

export function Quiz({ items }: { items: readonly QuizItem[] }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const item = items[i];
  const finished = i >= items.length;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  if (finished) {
    const pct = score / items.length;
    return (
      <div className="d1-quiz is-done">
        <div className="d1-score">
          {score}
          <small> / {items.length}</small>
        </div>
        <p className="d1-quiz-msg">
          {pct === 1
            ? "Perfect. You can predict what JavaScript will do."
            : pct >= 0.6
              ? "Solid. Look again at the ones you missed."
              : "Worth another pass through today's slides."}
        </p>
        <Btn
          primary
          onClick={() => {
            setI(0);
            setScore(0);
            setPicked(null);
          }}
        >
          <RotateCcw size={22} /> Try again
        </Btn>
      </div>
    );
  }
  if (!item) return null;
  const answered = picked !== null;
  return (
    <div className="d1-quiz">
      <div className="d1-quiz-top">
        <span className="slide-kicker">
          Question {i + 1} of {items.length}
        </span>
        <div className="d1-dotsrow" aria-hidden="true">
          {items.map((_, k) => (
            <i key={k} className={k < i ? "is-done" : k === i ? "is-now" : ""} />
          ))}
        </div>
      </div>
      <div className="d1-quiz-q">
        <span className="slide-kicker">What does it print?</span>
        <pre>
          <code>{highlight(item.code)}</code>
        </pre>
      </div>
      <div className="d1-quiz-opts">
        {item.options.map((o) => {
          const tone = !answered
            ? undefined
            : o === item.correct
              ? "good"
              : o === picked
                ? "bad"
                : undefined;
          return (
            <Choice
              key={o}
              on={picked === o}
              tone={tone}
              disabled={answered}
              onClick={() => {
                setPicked(o);
                if (o === item.correct) setScore((s) => s + 1);
              }}
            >
              {tone === "good" && <Check size={26} />}
              {tone === "bad" && <X size={26} />}
              <code>{o}</code>
            </Choice>
          );
        })}
      </div>
      <div className="d1-quiz-foot">
        {answered ? (
          <>
            <p className="d1-note">{item.why}</p>
            <Btn primary onClick={() => (setI(i + 1), setPicked(null))}>
              {i + 1 === items.length ? "See my score" : "Next question"} <ChevronRight size={24} />
            </Btn>
          </>
        ) : (
          <p className="d1-hint">Pick the output you expect.</p>
        )}
      </div>
    </div>
  );
}
