import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Callout, Lesson, PartOpener } from "../presentation/lesson-kit";
import { slide } from "../presentation/lesson-helpers";
import type { SlideDefinition } from "../presentation/types";
import { Btn, CodeEditor, Terminal } from "./day-1-ui";
import { LEVELS, TASKS, type LabLevel, type LabTask } from "./day-3-lab-data";
import { runLab, type LabRun } from "./day-3-lab-run";
import "./day-3-lab.css";

/* ───────── progress store (shared by every lab slide, lives for the session) ───────── */

interface State {
  /** Last run result per task: one entry per requirement. */
  results: Record<string, (boolean | null)[]>;
  /** Manual "explain it" ticks: task id → requirement index. */
  ticks: Record<string, number[]>;
  drafts: Record<string, string>;
}
const KEY = "d3-lab-v1";
let state: State = { results: {}, ticks: {}, drafts: {} };
try {
  const raw = typeof sessionStorage === "undefined" ? null : sessionStorage.getItem(KEY);
  if (raw) state = { ...state, ...(JSON.parse(raw) as Partial<State>) };
} catch {
  /* storage may be blocked: the lab still works in memory */
}
const listeners = new Set<() => void>();
function setState(next: State) {
  state = next;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}
function useLab(): State {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}

function isDone(t: LabTask, s: State): boolean {
  const r = s.results[t.id];
  if (!r) return false;
  const ticks = s.ticks[t.id] ?? [];
  return t.reqs.every((q, i) => (q.check === undefined ? ticks.includes(i) : r[i] === true));
}

/* ───────── progress bar ───────── */

function Progress({ current }: { current?: number }) {
  const s = useLab();
  const done = TASKS.filter((t) => isDone(t, s)).length;
  return (
    <div className="d3l-progress" aria-label={`${done} of 10 challenges done`}>
      <div className="d3l-pills">
        {TASKS.map((t) => (
          <i
            key={t.id}
            className={`d3l-pill d3l-lv${t.level} ${isDone(t, s) ? "is-done" : ""} ${
              current === t.n ? "is-cur" : ""
            }`}
          >
            {t.n}
          </i>
        ))}
      </div>
      <b>{done}/10 done</b>
    </div>
  );
}

/* ───────── small illustrations: they show the situation, never the solution ───────── */

const W = (children: ReactNode) => (
  <svg viewBox="0 0 300 130" className="d3l-svg" role="img" aria-hidden="true">
    {children}
  </svg>
);
const box = (x: number, y: number, w: number, h: number, fill = "var(--card)") => (
  <rect x={x} y={y} width={w} height={h} rx="10" fill={fill} stroke="var(--ink)" strokeWidth="3" />
);
const txt = (x: number, y: number, s: string, size = 15, anchor: "start" | "middle" = "start") => (
  <text
    x={x}
    y={y}
    fontSize={size}
    fontWeight="700"
    textAnchor={anchor}
    fill="var(--ink)"
    fontFamily="var(--font-mono)"
  >
    {s}
  </text>
);
const arrow = (x1: number, y1: number, x2: number, y2: number) => (
  <g stroke="var(--primary)" strokeWidth="3.5" fill="none" strokeLinecap="round">
    <line x1={x1} y1={y1} x2={x2} y2={y2} />
    <polyline points={`${x2 - 7},${y2 - 9} ${x2},${y2} ${x2 + 7},${y2 - 9}`} />
  </g>
);

function Visual({ n }: { n: number }) {
  switch (n) {
    case 1:
      return W(
        <>
          {box(40, 14, 220, 102)}
          {box(54, 28, 44, 44, "var(--primary-soft)")}
          {txt(110, 44, "name", 15)}
          {txt(110, 66, "age", 15)}
          {txt(110, 88, "grade", 15)}
          {txt(54, 104, "subjects: [ ]", 14)}
        </>,
      );
    case 2:
      return W(
        <>
          {box(30, 20, 150, 90)}
          {txt(44, 50, "name  price", 15)}
          {txt(44, 78, "stock", 15)}
          {box(200, 40, 76, 48, "var(--primary-soft)")}
          {txt(238, 70, "key?", 17, "middle")}
          {arrow(200, 64, 184, 64)}
        </>,
      );
    case 3:
      return W(
        <>
          {box(70, 18, 160, 94)}
          {txt(150, 52, "balance", 17, "middle")}
          {txt(150, 86, "$ ?", 24, "middle")}
          {arrow(30, 28, 68, 50)}
          {arrow(270, 100, 232, 80)}
        </>,
      );
    case 4:
      return W(
        <>
          {box(24, 20, 110, 90)}
          {box(166, 20, 110, 90)}
          {txt(79, 56, "freeze", 17, "middle")}
          {txt(221, 56, "seal", 17, "middle")}
          {txt(79, 88, "?", 24, "middle")}
          {txt(221, 88, "?", 24, "middle")}
        </>,
      );
    case 5:
      return W(
        <>
          {box(12, 36, 80, 58, "var(--primary-soft)")}
          {txt(52, 70, "ali", 17, "middle")}
          {box(110, 8, 80, 46)}
          {txt(150, 38, "mona", 16, "middle")}
          {box(110, 76, 80, 46)}
          {txt(150, 106, "sara", 16, "middle")}
          {box(214, 36, 74, 58)}
          {txt(251, 70, "bind", 16, "middle")}
          {arrow(92, 50, 110, 32)}
          {arrow(92, 80, 110, 100)}
        </>,
      );
    case 6:
      return W(
        <>
          {box(100, 8, 100, 40, "var(--primary-soft)")}
          {txt(150, 34, "Employee", 15, "middle")}
          {box(24, 84, 80, 38)}
          {box(196, 84, 80, 38)}
          {txt(64, 109, "e1", 16, "middle")}
          {txt(236, 109, "e2", 16, "middle")}
          {arrow(130, 50, 80, 82)}
          {arrow(170, 50, 220, 82)}
        </>,
      );
    case 7:
      return W(
        <>
          {box(10, 16, 70, 100)}
          {box(86, 16, 70, 100)}
          {box(162, 16, 70, 100)}
          {txt(45, 70, "Book", 15, "middle")}
          {txt(121, 70, "Book", 15, "middle")}
          {txt(197, 70, "Book", 15, "middle")}
          {box(238, 30, 56, 70, "var(--primary-soft)")}
          {txt(266, 70, "Lib", 16, "middle")}
        </>,
      );
    case 8:
      return W(
        <>
          {box(100, 8, 100, 38, "var(--primary-soft)")}
          {txt(150, 33, "Vehicle", 15, "middle")}
          {box(24, 84, 90, 38)}
          {box(186, 84, 90, 38)}
          {txt(69, 109, "Car", 16, "middle")}
          {txt(231, 109, "Motorcycle", 13, "middle")}
          {arrow(70, 84, 128, 48)}
          {arrow(230, 84, 172, 48)}
        </>,
      );
    case 9:
      return W(
        <>
          {box(100, 8, 100, 38, "var(--primary-soft)")}
          {txt(150, 33, "Shape", 16, "middle")}
          <rect
            x="30"
            y="80"
            width="80"
            height="40"
            fill="var(--card)"
            stroke="var(--ink)"
            strokeWidth="3"
          />
          <circle cx="232" cy="100" r="24" fill="var(--card)" stroke="var(--ink)" strokeWidth="3" />
          {arrow(70, 80, 130, 48)}
          {arrow(232, 76, 172, 48)}
        </>,
      );
    default:
      return W(
        <>
          {box(80, 14, 140, 102, "var(--primary-soft)")}
          {txt(150, 58, "🔒", 28, "middle")}
          {txt(150, 96, "owner", 15, "middle")}
          {box(10, 46, 56, 36)}
          {box(234, 46, 56, 36)}
          {arrow(66, 64, 80, 64)}
          {arrow(234, 64, 220, 64)}
        </>,
      );
  }
}

const DIFF = ["", "Easy", "Easy+", "Medium", "Hard", "Challenge"] as const;

function Dots({ d }: { d: number }) {
  return (
    <span className="d3l-diff" title={`Difficulty ${d} of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <i key={i} className={i <= d ? "on" : ""} />
      ))}
      <b>{DIFF[d]}</b>
    </span>
  );
}

/* ───────── one task ───────── */

function TaskBody({ t }: { t: LabTask }) {
  const s = useLab();
  const [shown, setShown] = useState(2);
  const [hint, setHint] = useState(0);
  const [openHint, setOpenHint] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [run, setRun] = useState<LabRun | null>(null);
  const code = s.drafts[t.id] ?? t.starter;
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const results = s.results[t.id];
  const ticks = s.ticks[t.id] ?? [];
  const done = isDone(t, s);
  const lines = code.split("\n").length;

  const go = async () => {
    setBusy(true);
    const r = await runLab(code, t);
    if (!alive.current) return;
    setRun(r);
    setBusy(false);
    if (r.results) setState({ ...state, results: { ...state.results, [t.id]: r.results } });
    else {
      const { [t.id]: _gone, ...rest } = state.results;
      setState({ ...state, results: rest });
    }
  };
  const reset = () => {
    const { [t.id]: _d, ...drafts } = state.drafts;
    const { [t.id]: _r, ...res } = state.results;
    setRun(null);
    setState({ ...state, drafts, results: res });
  };
  const tick = (i: number) => {
    const cur = state.ticks[t.id] ?? [];
    setState({
      ...state,
      ticks: { ...state.ticks, [t.id]: cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i] },
    });
  };

  return (
    <div className="d3l-task">
      <div className="d3l-left">
        <div className={`d3l-scn d3l-lv${t.level}`}>
          <Visual n={t.n} />
          <p>{t.scenario}</p>
        </div>

        <div className="d3l-reqs">
          <div className="d3l-reqs-head">
            <b>Requirements</b>
            <span>
              {Math.min(shown, t.reqs.length)} of {t.reqs.length} revealed
            </span>
          </div>
          {t.reqs.map((q, i) => {
            const visible = i < shown;
            const manual = q.check === undefined;
            const ok = manual ? ticks.includes(i) : results?.[i] === true;
            const bad = !manual && results?.[i] === false;
            return (
              <div
                key={i}
                className={`d3l-req ${visible ? "" : "is-hidden"} ${ok ? "is-ok" : ""} ${bad ? "is-bad" : ""}`}
              >
                {manual ? (
                  <button
                    type="button"
                    className="d3l-box"
                    aria-pressed={ok}
                    aria-label="Tick when you can explain it"
                    disabled={!visible}
                    onClick={() => tick(i)}
                  >
                    {ok ? "✓" : ""}
                  </button>
                ) : (
                  <span
                    className="d3l-mark"
                    aria-label={ok ? "passed" : bad ? "not yet" : "not run"}
                  >
                    {ok ? "✓" : bad ? "✗" : "○"}
                  </span>
                )}
                <span>{visible ? q.text : "· · ·"}</span>
              </div>
            );
          })}
          <div className="d3l-reqs-foot">
            <Btn
              onClick={() => setShown((n) => Math.min(n + 1, t.reqs.length))}
              disabled={shown >= t.reqs.length}
            >
              Reveal next
            </Btn>
            <Btn onClick={() => setShown(t.reqs.length)} disabled={shown >= t.reqs.length}>
              Show all
            </Btn>
          </div>
        </div>

        <div className="d3l-hints">
          <div className="d3l-hint-row">
            <b>Hints</b>
            {[0, 1, 2].map((i) => (
              <button
                key={i}
                type="button"
                className={`d3l-hbtn ${openHint === i ? "is-on" : ""}`}
                disabled={i > hint}
                aria-expanded={openHint === i}
                onClick={() => {
                  setOpenHint(openHint === i ? null : i);
                  setHint((h) => Math.max(h, i + 1));
                }}
              >
                {i + 1}
              </button>
            ))}
          </div>
          {openHint !== null && <p className="d3l-hint">{t.hints[openHint]}</p>}
        </div>
      </div>

      <div className="d3l-right">
        <div className="d3l-edit d3-xs" style={{ maxHeight: 330 }}>
          <CodeEditor
            value={code}
            size="sm"
            label="ES5 · your code"
            onChange={(v) => setState({ ...state, drafts: { ...state.drafts, [t.id]: v } })}
          />
        </div>
        {lines > 0 && (
          <div className="d3l-actions">
            <Btn primary onClick={() => void go()} disabled={busy}>
              {busy ? "Running…" : "▶ Run and check"}
            </Btn>
            <Btn onClick={reset}>Reset</Btn>
            <span className={`d3l-state ${done ? "is-done" : ""}`}>
              {done
                ? "✓ Challenge complete"
                : results
                  ? "Keep going: fix the ✗ rows"
                  : "Run to check your work"}
            </span>
          </div>
        )}
        <Terminal
          lines={run?.out ?? []}
          error={run?.error}
          title="Console"
          empty="run your code to see output"
        />
      </div>
    </div>
  );
}

function TaskSlide(t: LabTask): SlideDefinition {
  const lv = LEVELS[t.level];
  return slide(t.id, `Lab ${t.n}: ${t.title}`, (p) => (
    <Lesson
      {...p}
      kicker={`Practice Lab · ${lv.short} · ${lv.name}`}
      title={`${String(t.n).padStart(2, "0")} · ${t.title}`}
    >
      <div className="d3l-meta">
        <span className={`d3l-badge d3l-lv${t.level}`}>
          {lv.short} · {lv.name}
        </span>
        <Dots d={t.difficulty} />
        <span className="d3l-chips">
          {t.concepts.map((c) => (
            <i key={c}>{c}</i>
          ))}
        </span>
        <Progress current={t.n} />
      </div>
      <TaskBody t={t} />
    </Lesson>
  ));
}

/* ───────── opener, intro, wrap ───────── */

function LevelMap() {
  return (
    <div className="d3l-map">
      {([1, 2, 3] as LabLevel[]).map((l) => (
        <div key={l} className={`d3l-lvcard d3l-lv${l}`} style={{ marginLeft: (l - 1) * 40 }}>
          <b>
            {LEVELS[l].short} · {LEVELS[l].name}
          </b>
          <span>{LEVELS[l].blurb}</span>
          <em>
            Tasks{" "}
            {TASKS.filter((t) => t.level === l)
              .map((t) => String(t.n).padStart(2, "0"))
              .join(" · ")}
          </em>
        </div>
      ))}
    </div>
  );
}

function Wrap() {
  const s = useLab();
  return (
    <div className="d3l-wrap">
      <Progress />
      <div className="d3l-wrapgrid">
        {TASKS.map((t) => (
          <div key={t.id} className={`d3l-wcard d3l-lv${t.level} ${isDone(t, s) ? "is-done" : ""}`}>
            <b>{String(t.n).padStart(2, "0")}</b>
            <span>{t.title}</span>
            <em>{isDone(t, s) ? "✓ done" : "not yet"}</em>
          </div>
        ))}
      </div>
    </div>
  );
}

export const labSlides: SlideDefinition[] = [
  slide("day-3-lab-part", "Practice Lab", (p) => (
    <PartOpener
      {...p}
      part="08"
      title="Practice Lab – Objects & OOP"
      blurb="Now you apply it. Ten challenges, three levels, all in ES5."
      topics={[
        "Level 1 · Working with Objects",
        "Level 2 · Object Methods & Behavior",
        "Level 3 · OOP & Prototypes",
      ]}
    />
  )),
  slide("day-3-lab-intro", "Lab: how it works", (p) => (
    <Lesson {...p} kicker="Practice Lab · Objects & OOP" title="Your turn: apply what you learned">
      <div className="d3l-intro">
        <div>
          <p className="d3l-lead">
            You have seen objects, <code>this</code>, prototypes and inheritance. Now you build with
            them. Each challenge gives a short scenario and a list of requirements, and you write
            the code yourself.
          </p>
          <ul className="d3l-how">
            <li>
              <b>Reveal</b> the requirements one at a time.
            </li>
            <li>
              <b>Run and check</b> runs your ES5 code and marks every requirement ✓ or ✗.
            </li>
            <li>
              <b>Hints</b> open in steps. There are no full solutions here.
            </li>
            <li>
              Some steps are <b>explain it</b> questions: tick them when you can say the answer out
              loud.
            </li>
          </ul>
          <Callout kind="tip">
            ES5 only: var, function and prototypes. No let, const, arrows or class.
          </Callout>
        </div>
        <div>
          <LevelMap />
          <Progress />
        </div>
      </div>
    </Lesson>
  )),
  ...TASKS.map(TaskSlide),
  slide("day-3-lab-wrap", "Lab: wrap-up", (p) => (
    <Lesson {...p} kicker="Practice Lab · Objects & OOP" title="Lab complete: how did it go?">
      <Wrap />
      <Callout kind="check">
        Pick any challenge and explain it aloud: which object owns each method, and what{" "}
        <code>this</code> points to when it runs.
      </Callout>
    </Lesson>
  )),
];
