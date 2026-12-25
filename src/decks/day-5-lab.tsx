import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Callout, Lesson, PartOpener } from "../presentation/lesson-kit";
import { slide } from "../presentation/lesson-helpers";
import type { SlideDefinition } from "../presentation/types";
import { Btn, CodeEditor, Seg, Terminal } from "./day-1-ui";
import { D5_LEVELS, D5_TASKS, type D5Level, type D5Task } from "./day-5-lab-data";
import { gradeTask, type D5Run } from "./day-5-lab-run";
import { runOnPage } from "./day-5-run";
import "./day-3-lab.css";
import "./day-5-lab.css";

/* progress store shared by every lab slide (session only) */
interface State {
  results: Record<string, (boolean | null)[]>;
  ticks: Record<string, number[]>;
  drafts: Record<string, string>;
}
const KEY = "d5-lab-v1";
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
function isDone(t: D5Task, s: State): boolean {
  const r = s.results[t.id];
  if (!r) return false;
  const ticks = s.ticks[t.id] ?? [];
  return t.reqs.every((q, i) => (q.check === undefined ? ticks.includes(i) : r[i] === true));
}

function Progress({ current }: { current?: number }) {
  const s = useLab();
  const done = D5_TASKS.filter((t) => isDone(t, s)).length;
  return (
    <div className="d3l-progress" aria-label={`${done} of 5 challenges done`}>
      <div className="d3l-pills">
        {D5_TASKS.map((t) => (
          <i
            key={t.id}
            className={`d3l-pill d3l-lv${t.level} ${isDone(t, s) ? "is-done" : ""} ${current === t.n ? "is-cur" : ""}`}
          >
            {t.n}
          </i>
        ))}
      </div>
      <b>{done}/5 done</b>
    </div>
  );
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

function TaskBody({ t }: { t: D5Task }) {
  const s = useLab();
  const [shown, setShown] = useState(2);
  const [hint, setHint] = useState(0);
  const [openHint, setOpenHint] = useState<number | null>(null);
  const [view, setView] = useState<"page" | "console">("page");
  const [run, setRun] = useState<D5Run | null>(null);
  const page = useRef<HTMLDivElement>(null);
  const code = s.drafts[t.id] ?? t.starter;
  const results = s.results[t.id];
  const ticks = s.ticks[t.id] ?? [];
  const done = isDone(t, s);

  /** Loads a fresh copy of the page and runs the student's code on it: the page is then really live. */
  const load = (src: string) => {
    const el = page.current;
    if (!el) return undefined;
    el.innerHTML = t.html;
    const out: string[] = [];
    const error = runOnPage(src, el, out);
    return { out, error };
  };
  useEffect(() => {
    load(t.starter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const go = () => {
    const live = load(code);
    const g = gradeTask(code, t);
    setRun({ out: live?.out ?? g.out, error: live?.error ?? g.error, results: g.results });
    if (g.results) setState({ ...state, results: { ...state.results, [t.id]: g.results } });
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
    load(t.starter);
  };
  const tick = (i: number) => {
    const cur = state.ticks[t.id] ?? [];
    setState({
      ...state,
      ticks: { ...state.ticks, [t.id]: cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i] },
    });
  };

  return (
    <div className="d3l-task d5l-task">
      <div className="d3l-left">
        <div className={`d5l-spec d3l-lv${t.level}`}>
          <p>{t.scenario}</p>
          <dl>
            <dt className="in">Input</dt>
            <dd>{t.input}</dd>
            <dt className="out">Output</dt>
            <dd>{t.output}</dd>
            <dt className="note">Rule</dt>
            <dd>{t.rule}</dd>
          </dl>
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
        <div className="d3l-edit d3-xs d5l-edit">
          <CodeEditor
            value={code}
            size="sm"
            label="ES5 · your code"
            onChange={(v) => setState({ ...state, drafts: { ...state.drafts, [t.id]: v } })}
          />
        </div>
        <div className="d3l-actions">
          <Btn primary onClick={go}>
            ▶ Run and check
          </Btn>
          <Btn onClick={reset}>Reset</Btn>
          <span className={`d3l-state ${done ? "is-done" : ""}`}>
            {done
              ? "✓ Challenge complete"
              : results
                ? "Keep going: fix the ✗ rows"
                : "Run, then click on the page"}
          </span>
          <span className="d5l-view">
            <Seg
              label="view"
              value={view}
              onChange={setView}
              options={[
                { id: "page", label: "Page" },
                { id: "console", label: "Console" },
              ]}
            />
          </span>
        </div>
        <div className="d5l-stack">
          <div className={`d5-stage d5l-stage ${view === "page" ? "" : "is-off"}`}>
            <div className="d5-page d5l-page" ref={page} />
          </div>
          <div className={`d5l-console ${view === "console" ? "" : "is-off"}`}>
            <Terminal
              lines={run?.out ?? []}
              error={run?.error}
              title="Console"
              empty="run your code: console.log output and errors show here"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function TaskSlide(t: D5Task): SlideDefinition {
  const lv = D5_LEVELS[t.level];
  return slide(t.id, `DOM Lab ${t.n}: ${t.title}`, (p) => (
    <Lesson
      {...p}
      kicker={`DOM Lab · ${lv.short} · ${lv.name}`}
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

function LevelMap() {
  return (
    <div className="d3l-map">
      {([1, 2, 3] as D5Level[]).map((l) => (
        <div key={l} className={`d3l-lvcard d3l-lv${l}`} style={{ marginLeft: (l - 1) * 40 }}>
          <b>
            {D5_LEVELS[l].short} · {D5_LEVELS[l].name}
          </b>
          <span>{D5_LEVELS[l].blurb}</span>
          <em>
            Labs{" "}
            {D5_TASKS.filter((t) => t.level === l)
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
        {D5_TASKS.map((t) => (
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

export const domLabSlides: SlideDefinition[] = [
  slide("day-5-lab-part", "DOM Lab", (p) => (
    <PartOpener
      {...p}
      part="08"
      title="DOM Practice Lab"
      blurb="Now you apply it. Five challenges on a real, live page."
      topics={["Level 1 · Beginner", "Level 2 · Intermediate", "Level 3 · Final & Bonus"]}
    />
  )),
  slide("day-5-lab-intro", "DOM Lab: how it works", (p) => (
    <Lesson {...p} kicker="DOM Lab" title="Your turn: make the page work">
      <div className="d3l-intro">
        <div>
          <p className="d3l-lead">
            Each lab gives you a page that does nothing yet. You write the JavaScript that finds the
            elements, reads the input, changes the page and reacts to clicks.
          </p>
          <ul className="d3l-how">
            <li>
              <b>Run and check</b> loads the page with your code, so you can click it yourself, and
              marks every requirement ✓ or ✗.
            </li>
            <li>
              <b>Reveal</b> the requirements one at a time, and open <b>hints</b> in steps.
            </li>
            <li>
              Some steps are <b>explain it</b> questions: tick them when you can say the answer.
            </li>
          </ul>
          <Callout kind="tip">
            Only what Day 5 taught: getElementById, value, textContent, className, createElement,
            appendChild, addEventListener and e.target. ES5 only: var and function.
          </Callout>
        </div>
        <div>
          <LevelMap />
          <Progress />
        </div>
      </div>
    </Lesson>
  )),
  ...D5_TASKS.map(TaskSlide),
  slide("day-5-lab-wrap", "DOM Lab: wrap-up", (p) => (
    <Lesson {...p} kicker="DOM Lab" title="Lab complete: how did it go?">
      <Wrap />
      <Callout kind="check">
        Pick any lab and explain it aloud: which element does each line find, and which event makes
        the page change?
      </Callout>
    </Lesson>
  )),
];
