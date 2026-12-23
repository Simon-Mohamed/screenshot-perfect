import { useEffect, useMemo, useRef, useState } from "react";
import { Btn, CodeEditor, CodeView, Terminal } from "./day-1-ui";
import { DEMOS5 } from "./day-5-data";
import {
  SCREEN,
  histAssign,
  histGo,
  histReplace,
  histStart,
  moveBy,
  moveTo,
  openPopup,
  resizeBy,
  resizeTo,
  urlParts,
  type Hist,
  type PopupWin,
} from "./day-5-bom-logic";
import { runGlobal, runTimers, timerLines, type TimerEvent } from "./day-5-run";
import "./day-3.css";
import "./day-5-bom.css";

/* ───────── the viewer's own browser, read live ───────── */

export interface Now {
  innerWidth: number;
  innerHeight: number;
  outerWidth: number;
  outerHeight: number;
  screenX: number;
  screenY: number;
  scrollY: number;
  scrollX: number;
  sw: number;
  sh: number;
  aw: number;
  ah: number;
  colorDepth: number;
  language: string;
  languages: string;
  online: boolean;
  protocol: string;
  host: string;
  pathname: string;
  historyLength: number;
}

const readNow = (): Now => ({
  innerWidth: window.innerWidth,
  innerHeight: window.innerHeight,
  outerWidth: window.outerWidth,
  outerHeight: window.outerHeight,
  screenX: window.screenX,
  screenY: window.screenY,
  scrollY: Math.round(window.scrollY),
  scrollX: Math.round(window.scrollX),
  sw: screen.width,
  sh: screen.height,
  aw: screen.availWidth,
  ah: screen.availHeight,
  colorDepth: screen.colorDepth,
  language: navigator.language,
  languages: navigator.languages.join(", "),
  online: navigator.onLine,
  protocol: location.protocol,
  host: location.host,
  pathname: location.pathname,
  historyLength: history.length,
});

export function useNow(): Now | null {
  const [now, setNow] = useState<Now | null>(null);
  useEffect(() => {
    const f = () => setNow(readNow());
    f();
    const ev = ["resize", "online", "offline", "scroll"] as const;
    ev.forEach((e) => window.addEventListener(e, f));
    const t = setInterval(f, 800);
    return () => {
      ev.forEach((e) => window.removeEventListener(e, f));
      clearInterval(t);
    };
  }, []);
  return now;
}

/* ───────── window, screen, sizes: nested rectangles drawn from the real numbers ───────── */

export function SizeDiagram() {
  const n = useNow();
  if (!n) return <div className="d5-size" />;
  const W = 640;
  const k = W / Math.max(n.sw, 1);
  const H = Math.max(n.sh, 1) * k;
  const ox = Math.max(0, n.screenX) * k;
  const oy = Math.max(0, n.screenY) * k;
  const ow = Math.min(n.outerWidth, n.sw) * k;
  const oh = Math.min(n.outerHeight, n.sh) * k;
  const iw = Math.min(n.innerWidth, n.outerWidth) * k;
  const ih = Math.min(n.innerHeight, n.outerHeight) * k;
  return (
    <div className="d5-size">
      <div className="d5-size-screen" style={{ width: W, height: H }}>
        <span className="d5-size-tag is-screen">
          screen.width × screen.height · {n.sw} × {n.sh}
        </span>
        <div className="d5-size-outer" style={{ left: ox, top: oy, width: ow, height: oh }}>
          <span className="d5-size-tag is-outer">
            outerWidth × outerHeight · {n.outerWidth} × {n.outerHeight}
          </span>
          <div className="d5-size-inner" style={{ width: iw, height: ih }}>
            <span className="d5-size-tag is-inner">
              innerWidth × innerHeight · {n.innerWidth} × {n.innerHeight}
            </span>
          </div>
        </div>
      </div>
      <small className="d5-note">
        Drawn from your browser right now. Resize this window and watch the boxes change.
      </small>
    </div>
  );
}

/* ───────── the BOM map: window holds everything, the DOM is one branch ───────── */

interface Branch {
  id: string;
  title: string;
  hint: string;
  members: string[];
  live: (n: Now) => [string, string][];
}

const BRANCHES: Branch[] = [
  {
    id: "document",
    title: "document",
    hint: "The page itself. This is the DOM you already know.",
    members: [
      "title",
      "body",
      "forms",
      "images",
      "links",
      "getElementById()",
      "querySelector()",
      "createElement()",
    ],
    live: () => [],
  },
  {
    id: "location",
    title: "location",
    hint: "The address of the page.",
    members: ["href", "protocol", "host", "hostname", "pathname", "port", "assign()", "replace()"],
    live: (n) => [
      ["protocol", n.protocol],
      ["host", n.host],
      ["pathname", n.pathname],
    ],
  },
  {
    id: "navigator",
    title: "navigator",
    hint: "Facts about the browser and the visitor's setup.",
    members: ["onLine", "language", "languages"],
    live: (n) => [
      ["language", n.language],
      ["languages", n.languages],
      ["onLine", String(n.online)],
    ],
  },
  {
    id: "history",
    title: "history",
    hint: "The pages this tab visited.",
    members: ["back()", "forward()", "go(2)", "go(-2)"],
    live: (n) => [["history.length", String(n.historyLength)]],
  },
  {
    id: "screen",
    title: "screen",
    hint: "The visitor's physical display.",
    members: ["width", "height", "availWidth", "availHeight", "colorDepth"],
    live: (n) => [
      ["width × height", `${n.sw} × ${n.sh}`],
      ["availWidth × availHeight", `${n.aw} × ${n.ah}`],
      ["colorDepth", String(n.colorDepth)],
    ],
  },
  {
    id: "window",
    title: "window itself",
    hint: "The browser window: sizes, scrolling, opening other windows, timers.",
    members: [
      "innerWidth",
      "innerHeight",
      "outerWidth",
      "outerHeight",
      "open()",
      "close()",
      "focus()",
      "moveTo()",
      "resizeTo()",
      "scrollTo()",
      "scrollY",
      "setTimeout()",
      "setInterval()",
      "clearInterval()",
    ],
    live: (n) => [
      ["innerWidth × innerHeight", `${n.innerWidth} × ${n.innerHeight}`],
      ["outerWidth × outerHeight", `${n.outerWidth} × ${n.outerHeight}`],
      ["scrollY", String(n.scrollY)],
    ],
  },
];

export function BomMap() {
  const [sel, setSel] = useState("document");
  const n = useNow();
  const b = BRANCHES.find((x) => x.id === sel) as Branch;
  return (
    <div className="d5-bom">
      <div className="d5-bom-tree">
        <div className="d5-bom-root">
          <b>window</b>
          <small>the global object of the browser · BOM</small>
        </div>
        <div className="d5-bom-kids">
          {BRANCHES.map((x) => (
            <button
              key={x.id}
              type="button"
              className={`d5-bom-kid ${x.id === sel ? "is-on" : ""} ${x.id === "document" ? "is-dom" : ""}`}
              onClick={() => setSel(x.id)}
            >
              <code>{x.title}</code>
              {x.id === "document" && <em>DOM</em>}
            </button>
          ))}
        </div>
      </div>
      <div className="d5-bom-detail" key={sel}>
        <h3>{b.title}</h3>
        <p>{b.hint}</p>
        <div className="d5-chips">
          {b.members.map((m) => (
            <code key={m}>{m}</code>
          ))}
        </div>
        {n && b.live(n).length > 0 && (
          <div className="d5-live-rows">
            <span className="slide-kicker">Your browser, right now</span>
            {b.live(n).map(([k, v]) => (
              <div key={k}>
                <b>{k}</b>
                <code>{v}</code>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** Live readout of the viewer's browser for a few properties. */
export function NowTable({ rows }: { rows: readonly [string, (n: Now) => string][] }) {
  const n = useNow();
  return (
    <div className="d5-live-rows is-big">
      <span className="slide-kicker">Your browser, right now</span>
      {rows.map(([k, f]) => (
        <div key={k}>
          <b>{k}</b>
          <code>{n ? f(n) : "…"}</code>
        </div>
      ))}
    </div>
  );
}

/* ───────── global scope: what lands on window ───────── */

const declared = (code: string): string[] =>
  Array.from(code.matchAll(/^\s*(?:var|let|const|function)\s+([A-Za-z_$][\w$]*)/gm)).map(
    (m) => m[1] as string,
  );

export function GlobalLab() {
  const base = DEMOS5["bom-global"].code;
  const [code, setCode] = useState<string>(base);
  const [shown, setShown] = useState<{
    out: string[];
    error?: string | undefined;
    names: { n: string; on: boolean; kw: string }[];
  }>({
    out: [],
    names: [],
  });
  const run = (src: string) => {
    const names = declared(src);
    const probe = `${src}\nconsole.log(${JSON.stringify(names)}.map(function (n) { return window.hasOwnProperty(n); }).join(","));`;
    const r = runGlobal(probe);
    const flags = (r.out.at(-1) ?? "").split(",");
    const kws = Array.from(src.matchAll(/^\s*(var|let|const|function)\s+([A-Za-z_$][\w$]*)/gm)).map(
      (m) => m[1] as string,
    );
    setShown({
      out: r.error ? r.out : r.out.slice(0, -1),
      error: r.error,
      names: names.map((n, i) => ({ n, on: flags[i] === "true", kw: kws[i] ?? "" })),
    });
  };
  useEffect(() => run(base), []);
  return (
    <div className="d5-live">
      <div className="d2-col" style={{ width: 800, flex: "none", gap: 12 }}>
        <CodeEditor
          value={code}
          onChange={setCode}
          size="sm"
          label="JavaScript · global scope, you can edit it"
        />
        <div className="d2-row">
          <Btn primary onClick={() => run(code)}>
            ▶ Run
          </Btn>
          <Btn
            onClick={() => {
              setCode(base);
              run(base);
            }}
          >
            Reset
          </Btn>
        </div>
      </div>
      <div className="d2-col d2-grow" style={{ gap: 12 }}>
        <span className="slide-kicker">Is it a property of window?</span>
        <div className="d5-winbox">
          <b>window</b>
          {shown.names.map((x) => (
            <div key={x.n} className={x.on ? "is-in" : "is-out"}>
              <code>
                {x.kw} {x.n}
              </code>
              <span>{x.on ? "✓ window." + x.n + " exists" : "✗ not on window"}</span>
            </div>
          ))}
        </div>
        <Terminal lines={shown.out} error={shown.error} />
      </div>
    </div>
  );
}

/* ───────── window.open and the window it returns ───────── */

const POPUP_SRC = {
  open: `function openMyWindow() {
    myWin = open("about.html", "_blank",
        "width=200,height=200,left=200,top=100");
}`,
  focus: `function focusMyWindow() {
    myWin.focus();
}`,
  close: `function closeMyWindow() {
    myWin.close();
}`,
  moveTo: `function moveToMyWindow() {
    focusMyWindow();
    myWin.moveTo(300, 200);
}`,
  moveBy: `function moveByMyWindow() {
    focusMyWindow();
    myWin.moveBy(100, 100);
}`,
  resizeTo: `function resizeToMyWindow() {
    focusMyWindow();
    myWin.resizeTo(300, 200);
}`,
  resizeBy: `function resizeByMyWindow() {
    focusMyWindow();
    myWin.resizeBy(100, 100);
}`,
} as const;
export type PopupFn = keyof typeof POPUP_SRC;

export function PopupLab({ fns }: { fns: readonly PopupFn[] }) {
  const [win, setWin] = useState<PopupWin | null>(null);
  const [cur, setCur] = useState<PopupFn>(fns[0] as PopupFn);
  const [err, setErr] = useState<string | undefined>();
  const [log, setLog] = useState<string[]>([]);
  const S = 0.5;
  const call = (f: PopupFn) => {
    setCur(f);
    if (f === "open") {
      setWin(openPopup("width=200,height=200,left=200,top=100"));
      setErr(undefined);
      setLog((l) => [...l, "myWin = open(…)"]);
      return;
    }
    if (!win) {
      setErr("Uncaught TypeError: Cannot read properties of undefined (reading '" + f + "')");
      return;
    }
    setErr(undefined);
    const focused = { ...win, focused: true };
    const next =
      f === "focus"
        ? focused
        : f === "close"
          ? null
          : f === "moveTo"
            ? moveTo(focused, 300, 200)
            : f === "moveBy"
              ? moveBy(focused, 100, 100)
              : f === "resizeTo"
                ? resizeTo(focused, 300, 200)
                : resizeBy(focused, 100, 100);
    setWin(next);
    setLog((l) => [...l, `myWin.${f}(…)`]);
  };
  const reset = () => {
    setWin(null);
    setErr(undefined);
    setLog([]);
  };
  return (
    <div className="d5-live">
      <div className="d2-col" style={{ width: 760, flex: "none", gap: 12 }}>
        <div className="d5-desk" style={{ width: SCREEN.w * S, height: SCREEN.h * S }}>
          <span className="d5-desk-tag">
            the screen · {SCREEN.w} × {SCREEN.h} (simulated)
          </span>
          <div className="d5-opener">
            <small>your page</small>
          </div>
          {win && (
            <div
              className={`d5-popup ${win.focused ? "is-focus" : ""}`}
              style={{ left: win.x * S, top: win.y * S, width: win.w * S, height: win.h * S }}
            >
              <div className="d5-popup-bar">
                <i />
                about.html
              </div>
              <small>
                {win.w}×{win.h}
              </small>
            </div>
          )}
        </div>
        <div className="d5-state">
          <b>myWin</b>
          {win ? (
            <code>
              left {win.x} · top {win.y} · width {win.w} · height {win.h}
            </code>
          ) : (
            <code>{log.length ? "closed" : "undefined"}</code>
          )}
        </div>
      </div>
      <div className="d2-col d2-grow" style={{ gap: 12 }}>
        <div className="d2-row" style={{ gap: 10 }}>
          {fns.map((f) => (
            <Btn key={f} primary={f === cur} onClick={() => call(f)}>
              {f}()
            </Btn>
          ))}
          <Btn onClick={reset}>Reset</Btn>
        </div>
        <CodeView code={POPUP_SRC[cur]} size="sm" file="called by a button" />
        {err && <div className="d5-err">{err}</div>}
        <small className="d5-note">
          Browsers only allow a popup after a real click, which is why each call is a button. The
          screen here is a drawing: the numbers are computed by the same rules.
        </small>
      </div>
    </div>
  );
}

/* ───────── scrolling: a real scroll container stands in for the page ───────── */

export const SCROLL_CODE = `var toTop = document.getElementById("top");

box.onscroll = function () {
    if (box.scrollTop >= 150) {
        toTop.style.display = "block";
    } else {
        toTop.style.display = "none";
    }
};

toTop.addEventListener("click", function () {
    box.scroll({
        top: 0,
        behavior: "smooth"
    });
});`;

export function ScrollLab() {
  const box = useRef<HTMLDivElement>(null);
  const topBtn = useRef<HTMLButtonElement>(null);
  const [y, setY] = useState(0);
  const [last, setLast] = useState("");
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    // the code shown on the slide is the code that runs
    new Function("box", "document", SCROLL_CODE)(el, { getElementById: () => topBtn.current });
    const on = () => setY(Math.round(el.scrollTop));
    el.addEventListener("scroll", on);
    return () => {
      el.removeEventListener("scroll", on);
      el.onscroll = null;
    };
  }, []);
  const doIt = (label: string, f: (el: HTMLDivElement) => void) => {
    if (box.current) f(box.current);
    setLast(label);
  };
  return (
    <div className="d5-live">
      <div className="d2-col" style={{ width: 800, flex: "none", gap: 12 }}>
        <div className="d3-xs">
          <CodeView code={SCROLL_CODE} size="sm" file="runs for real" />
        </div>
        <div className="d2-row" style={{ gap: 10 }}>
          <Btn onClick={() => doIt("scrollTo(0, 300)", (e) => e.scrollTo(0, 300))}>
            scrollTo(0, 300)
          </Btn>
          <Btn onClick={() => doIt("scrollBy(0, 100)", (e) => e.scrollBy(0, 100))}>
            scrollBy(0, 100)
          </Btn>
          <Btn
            onClick={() =>
              doIt("scroll({ top: 0, behavior: 'smooth' })", (e) =>
                e.scroll({ top: 0, left: 0, behavior: "smooth" }),
              )
            }
          >
            scroll({"{ top: 0 }"})
          </Btn>
        </div>
        <small className="d5-note">
          A scrolling box stands in for the browser window: <code>scrollTo</code>,{" "}
          <code>scrollBy</code> and <code>scroll</code> are the same methods on both.
        </small>
      </div>
      <div className="d2-col d2-grow" style={{ gap: 12 }}>
        <div className="d5-scroll-wrap">
          <div className="d5-scroll" ref={box}>
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className="d5-scroll-row" style={{ top: i * 100 }}>
                <code>{i * 100}px</code>
              </div>
            ))}
            <div className="d5-scroll-tall" />
          </div>
          <button id="top" ref={topBtn} type="button" className="d5-top" aria-label="Back to top">
            ↑ Top
          </button>
        </div>
        <div className="d5-state">
          <b>scrollY</b>
          <code>{y}</code>
          <span className={y >= 150 ? "is-yes" : ""}>
            {y >= 150 ? "≥ 150: the button is shown" : "< 150: the button is hidden"}
          </span>
        </div>
        {last && <small className="d5-note">last call: {last}</small>}
      </div>
    </div>
  );
}

/* ───────── location: the parts of a URL ───────── */

const PART_COLOR: Record<string, string> = {
  protocol: "d5-p1",
  hostname: "d5-p2",
  port: "d5-p3",
  pathname: "d5-p4",
  search: "d5-p5",
  hash: "d5-p6",
};

export function LocationLab() {
  const [text, setText] = useState("https://iti.example:8080/courses/js/day5.html?lesson=3#events");
  const r = urlParts(text);
  const rows: [string, string][] = r
    ? [
        ["href", r.url.href],
        ["protocol", r.url.protocol],
        ["host", r.url.host],
        ["hostname", r.url.hostname],
        ["port", r.url.port || '"" (default)'],
        ["pathname", r.url.pathname],
        ["search", r.url.search || '""'],
        ["hash", r.url.hash || '""'],
      ]
    : [];
  return (
    <div className="d2-col" style={{ gap: 16 }}>
      <input
        className="d5-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="A URL"
        spellCheck={false}
      />
      <div className="d5-url">
        {r ? (
          r.parts.map((p, i) => (
            <span key={i} className={`d5-url-part ${PART_COLOR[p.prop]}`}>
              {p.text}
              <small>{p.prop}</small>
            </span>
          ))
        ) : (
          <span className="d5-url-bad">
            That is not a valid URL: it needs a protocol such as https://
          </span>
        )}
      </div>
      <div className="d5-urlrows">
        {rows.map(([k, v]) => (
          <div key={k} className={PART_COLOR[k] ?? ""}>
            <code>location.{k}</code>
            <b>{v}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ───────── history: pages in a row and a pointer ───────── */

const NEXT_PAGES = ["contact.html", "blog.html", "faq.html", "news.html", "help.html"];

/** A tab that already visited three pages, so back and forward have somewhere to go. */
const seed = (): Hist => histAssign(histAssign(histStart(), "about.html"), "courses.html");

export function HistoryLab({ withLocation = false }: { withLocation?: boolean }) {
  const [h, setH] = useState<Hist>(seed);
  const [msg, setMsg] = useState("");
  const [n, setN] = useState(2);
  const page = NEXT_PAGES[n % NEXT_PAGES.length] as string;
  const act = (label: string, next: Hist) => {
    setH(next);
    setMsg(label);
  };
  return (
    <div className="d2-col" style={{ gap: 16 }}>
      <div className="d5-hist">
        {h.pages.map((p, k) => (
          <div
            key={`${k}-${p}`}
            className={`d5-hist-page ${k === h.i ? "is-now" : k > h.i ? "is-ahead" : ""}`}
          >
            <code>{p}</code>
            {k === h.i && <em>you are here</em>}
          </div>
        ))}
      </div>
      <div className="d5-state">
        <b>history.length</b>
        <code>{h.pages.length}</code>
        <span>
          back goes to <code>{h.pages[h.i - 1] ?? "nothing"}</code> · forward goes to{" "}
          <code>{h.pages[h.i + 1] ?? "nothing"}</code>
        </span>
      </div>
      <div className="d2-row" style={{ gap: 10 }}>
        <Btn onClick={() => act("history.back()", histGo(h, -1))}>back()</Btn>
        <Btn onClick={() => act("history.forward()", histGo(h, 1))}>forward()</Btn>
        <Btn onClick={() => act("history.go(-2)", histGo(h, -2))}>go(-2)</Btn>
        <Btn onClick={() => act("history.go(2)", histGo(h, 2))}>go(2)</Btn>
        {withLocation && (
          <>
            <Btn
              primary
              onClick={() => {
                act(`location.assign("${page}")`, histAssign(h, page));
                setN(n + 1);
              }}
            >
              assign("{page}")
            </Btn>
            <Btn
              primary
              onClick={() => {
                act(`location.replace("${page}")`, histReplace(h, page));
                setN(n + 1);
              }}
            >
              replace("{page}")
            </Btn>
          </>
        )}
        <Btn
          onClick={() => {
            setH(seed());
            setMsg("");
            setN(2);
          }}
        >
          Reset
        </Btn>
      </div>
      {msg && (
        <code className="d5-last">
          {msg}
          {msg.startsWith("history.go") && h.pages.length > 0 ? "" : ""}
        </code>
      )}
    </div>
  );
}

/* ───────── timers on a clock you can watch ───────── */

export function TimersLab({ id }: { id: "timer-timeout" | "timer-interval" }) {
  const base = DEMOS5[id].code;
  const [code, setCode] = useState<string>(base);
  const [applied, setApplied] = useState<string>(base);
  const [clock, setClock] = useState(0);
  const [playing, setPlaying] = useState(false);
  const run = useMemo(() => runTimers(applied), [applied]);
  const end = Math.max(1000, ...run.events.map((e) => e.t)) + 400;
  const last = Math.max(0, ...run.events.map((e) => e.t));

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setClock((c) => {
        if (c >= last) {
          setPlaying(false);
          return last;
        }
        return Math.min(last, c + 50);
      });
    }, 50);
    return () => clearInterval(t);
  }, [playing, last]);

  const shown = run.events.filter((e: TimerEvent) => e.t <= clock);
  const play = () => {
    setClock(0);
    setPlaying(true);
  };
  return (
    <div className="d5-live">
      <div className="d2-col" style={{ width: 800, flex: "none", gap: 12 }}>
        <CodeEditor
          value={code}
          onChange={setCode}
          size="sm"
          label="JavaScript · you can edit it"
        />
        <div className="d2-row" style={{ gap: 10 }}>
          <Btn
            primary
            onClick={() => {
              setApplied(code);
              setClock(0);
              setPlaying(true);
            }}
          >
            ▶ Run and watch the clock
          </Btn>
          <Btn
            onClick={() => {
              setCode(base);
              setApplied(base);
              setClock(0);
              setPlaying(false);
            }}
          >
            Reset
          </Btn>
        </div>
      </div>
      <div className="d2-col d2-grow" style={{ gap: 12 }}>
        <div className="d5-clock">
          <b>{(clock / 1000).toFixed(1)}s</b>
          <div className="d5-axis">
            {Array.from({ length: Math.floor(end / 1000) + 1 }, (_, s) => (
              <i key={s} style={{ left: `${((s * 1000) / end) * 100}%` }}>
                <small>{s}s</small>
              </i>
            ))}
            {run.events.map((e, i) => (
              <span
                key={i}
                className={e.t <= clock ? "is-fired" : ""}
                style={{ left: `${(e.t / end) * 100}%` }}
                title={e.line}
              />
            ))}
            <em style={{ left: `${(clock / end) * 100}%` }} />
          </div>
        </div>
        <Terminal
          lines={timerLines(shown)}
          error={run.error}
          title="Console · time of each line"
          empty="press Run"
        />
        <Btn onClick={play}>↺ Replay the clock</Btn>
      </div>
    </div>
  );
}
