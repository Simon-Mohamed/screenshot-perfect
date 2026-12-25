import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Code } from "../presentation/lesson-kit";
import { Btn, Choice, CodeEditor, CodeView, Seg, StepBar, Terminal } from "./day-1-ui";
import type { Frame } from "./day-2-walk";
import { Walk } from "./day-2-walk";
import { DEMOS5, PAGES, type Demo5Id } from "./day-5-data";
import { act, format, makeConsole, makeDoc, runOnPage, scopedDocument } from "./day-5-run";
import { prettyHtml } from "./day-5-pair-run";
import "./day-3.css";
import "./day-5.css";

/* ───────── small helpers ───────── */

/** Browser-only values (a DOM is needed) are computed after mount, so server and client agree. */
export function useAfterMount<T>(make: () => T, initial: T, deps: readonly unknown[] = []): T {
  const [v, setV] = useState<T>(initial);
  useEffect(() => {
    setV(make());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return v;
}

/** One row of a DOM tree picture. */
export interface TreeRow {
  depth: number;
  kind: "el" | "text";
  label: string;
}

const attrText = (el: Element) =>
  ["id", "class", "name", "type"]
    .map((a) => (el.hasAttribute(a) ? ` ${a}="${el.getAttribute(a)}"` : ""))
    .join("");

export function treeRows(node: Node, depth = 0): TreeRow[] {
  const rows: TreeRow[] = [];
  node.childNodes.forEach((c) => {
    if (c.nodeType === 1) {
      const el = c as Element;
      rows.push({ depth, kind: "el", label: `<${el.tagName.toLowerCase()}${attrText(el)}>` });
      rows.push(...treeRows(el, depth + 1));
    } else if (c.nodeType === 3 && (c.textContent ?? "").trim() !== "") {
      rows.push({ depth, kind: "text", label: `"${(c.textContent ?? "").trim()}"` });
    }
  });
  return rows;
}

/** A tree picture. Rows that were not in `before` are highlighted as new. */
export function Tree({
  rows,
  before,
  empty = "(empty)",
}: {
  rows: readonly TreeRow[];
  before?: readonly TreeRow[];
  empty?: string;
}) {
  const pool = new Map<string, number>();
  (before ?? []).forEach((r) => pool.set(r.label, (pool.get(r.label) ?? 0) + 1));
  return (
    <div className="d5-tree">
      {rows.length === 0 && <span className="d5-tree-empty">{empty}</span>}
      {rows.map((r, i) => {
        const left = pool.get(r.label) ?? 0;
        const isNew = before !== undefined && left === 0;
        if (left > 0) pool.set(r.label, left - 1);
        return (
          <div
            key={`${i}-${r.label}`}
            className={`d5-trow is-${r.kind} ${isNew ? "is-new" : ""}`}
            style={{ marginLeft: r.depth * 30 }}
          >
            {r.label}
          </div>
        );
      })}
    </div>
  );
}

/* ───────── a code panel for a Day 5 demo, with the user actions it needs ───────── */

export function Demo5View({
  id,
  size = "sm",
  hideOut = false,
  label,
  outLabel,
  wrap = false,
}: {
  id: Demo5Id;
  size?: "sm" | "md" | "lg";
  hideOut?: boolean;
  /** Wrap long output lines instead of cutting them. */
  wrap?: boolean;
  label?: string;
  outLabel?: string;
}) {
  const d = DEMOS5[id];
  return (
    <div className={`d2-col ${wrap ? "ls-wrapout" : ""}`} style={{ gap: 10 }}>
      <Code
        size={size}
        code={d.code}
        {...(label ? { label } : {})}
        {...(outLabel ? { outLabel } : {})}
        {...(!hideOut && d.out.length ? { out: d.out } : {})}
      />
    </div>
  );
}

export function HtmlView({
  html,
  size = "sm",
  label = "HTML",
}: {
  html: string;
  size?: "sm" | "md";
  label?: string;
}) {
  return <CodeView code={html} size={size} file={label} />;
}

/* ───────── a real page on the slide ───────── */

/** Keeps a click on a link from leaving the slide, yet lets the code see a normal, preventable click. */
function guardLinks(stage: HTMLElement, onNav: (href: string) => void) {
  const h = (e: Event) => {
    const a = (e.target as Element).closest?.("a[href]");
    if (!a) return;
    let user = false;
    const native = e.preventDefault.bind(e);
    e.preventDefault = () => {
      user = true;
    };
    Object.defineProperty(e, "defaultPrevented", { get: () => user });
    native();
    setTimeout(() => {
      if (!user) onNav(a.getAttribute("href") ?? "");
    }, 0);
  };
  stage.addEventListener("click", h, true);
  return () => stage.removeEventListener("click", h, true);
}

export interface PageVariant {
  id: string;
  label: string;
  code: string;
}

export interface PageExtra {
  label: string;
  run: (root: HTMLElement) => void;
}

/**
 * A real page and the code that drives it. The page is real DOM inside the slide: students click it,
 * type into it, and the code they see (and can edit) reacts. The console shows what the code logs.
 */
export function LivePage({
  html,
  variants,
  extras = [],
  size = "sm",
  codeWidth = 820,
  pageLabel = "The page",
  showHtml = true,
  pageHeight = 250,
  xs = false,
}: {
  html: string;
  /** Smaller code, for programs of 12 lines or more. */
  xs?: boolean;
  variants: readonly PageVariant[];
  extras?: readonly PageExtra[];
  size?: "sm" | "md";
  codeWidth?: number;
  pageLabel?: string;
  showHtml?: boolean;
  pageHeight?: number;
}) {
  const [vi, setVi] = useState(0);
  const [codes, setCodes] = useState<Record<string, string>>(() =>
    Object.fromEntries(variants.map((v) => [v.id, v.code])),
  );
  const [lines, setLines] = useState<string[]>([]);
  const [error, setError] = useState<string | undefined>();
  const [nav, setNav] = useState<string | undefined>();
  const [tab, setTab] = useState<"page" | "html">("page");
  const [tick, setTick] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const v = variants[Math.min(vi, variants.length - 1)] as PageVariant;
  const code = codes[v.id] ?? v.code;

  /** `replay`: the Run button also performs the clicks / typing the demo needs, so its output appears. */
  const run = (src: string, replay = false) => {
    const el = root.current;
    if (!el) return;
    el.innerHTML = html;
    const arr: string[] = [];
    const feed = {
      push: (...a: string[]) => {
        arr.push(...a);
        setLines([...arr]);
        return arr.length;
      },
    } as unknown as string[];
    setLines([]);
    setNav(undefined);
    const err = runOnPage(src, el, feed);
    const steps = (DEMOS5[v.id as Demo5Id] as { actions?: string[] } | undefined)?.actions ?? [];
    if (replay && !err) {
      for (const a of steps) {
        try {
          act(el, a);
        } catch {
          /* the edited code removed what the step needs: leave the page as it is */
        }
      }
    }
    setError(err);
    setTick((t) => t + 1);
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => run(code), [vi]);
  useEffect(() => {
    const s = stage.current;
    return s ? guardLinks(s, (h) => setNav(h)) : undefined;
  }, []);

  // re-read the page after the user clicks something, so the HTML tab stays current
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const bump = () => setTimeout(() => setTick((t) => t + 1), 0);
    el.addEventListener("click", bump);
    el.addEventListener("input", bump);
    return () => {
      el.removeEventListener("click", bump);
      el.removeEventListener("input", bump);
    };
  }, []);

  const source = useMemo(
    () =>
      tab === "html" && root.current
        ? prettyHtml(root.current)
            .map((l) => l.text)
            .join("\n")
        : "",
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tab, tick, lines],
  );

  return (
    <div className="d5-live">
      <div className="d2-col" style={{ width: codeWidth, flex: "none", gap: 12 }}>
        {variants.length > 1 && (
          <Seg
            label="variant"
            value={v.id}
            onChange={(id) => setVi(variants.findIndex((x) => x.id === id))}
            options={variants.map((x) => ({ id: x.id, label: x.label }))}
          />
        )}
        <div className={xs ? "d3-xs" : ""}>
          <CodeEditor
            value={code}
            onChange={(c) => setCodes((p) => ({ ...p, [v.id]: c }))}
            size={size}
            label="JavaScript · you can edit it"
          />
        </div>
        <div className="d2-row" style={{ gap: 10 }}>
          <Btn primary onClick={() => run(code, true)}>
            ▶ Run
          </Btn>
          <Btn
            onClick={() => {
              setCodes((p) => ({ ...p, [v.id]: v.code }));
              run(v.code, true);
            }}
          >
            Reset
          </Btn>
          {extras.map((x) => (
            <Btn
              key={x.label}
              onClick={() => {
                if (root.current) x.run(root.current);
                setTick((t) => t + 1);
              }}
            >
              {x.label}
            </Btn>
          ))}
        </div>
      </div>
      <div className="d2-col d2-grow" style={{ gap: 12 }}>
        <div className="d2-row" style={{ justifyContent: "space-between" }}>
          <span className="slide-kicker">{pageLabel}</span>
          {showHtml && (
            <Seg
              label="view"
              value={tab}
              onChange={setTab}
              options={[
                { id: "page", label: "Page" },
                { id: "html", label: "HTML now" },
              ]}
            />
          )}
        </div>
        <div className="d5-stage" ref={stage} style={{ height: pageHeight }}>
          <div className="d5-page" ref={root} style={tab === "html" ? { display: "none" } : {}} />
          {tab === "html" && <pre className="d5-source">{source || "(empty)"}</pre>}
        </div>
        {nav && (
          <div className="d5-nav">
            ↗ The browser would now open <code>{nav}</code>
          </div>
        )}
        <Terminal lines={lines} error={error} empty="click, type or press Run" />
      </div>
    </div>
  );
}

const rowText = (r: TreeRow) => `${"  ".repeat(r.depth)}${r.label}`;

/* ───────── step-by-step DOM walk: every frame is the real result of the code so far ───────── */

export interface DomStep {
  code: string;
  note: string;
}

interface Snap {
  rows: TreeRow[];
  vars: { name: string; rows: TreeRow[]; state: "none" | "memory" | "page" }[];
}

function snapshot(
  html: string,
  steps: readonly DomStep[],
  upTo: number,
  watch: readonly string[],
): Snap {
  const root = makeDoc(html).body;
  const src = steps
    .slice(0, upTo + 1)
    .map((s) => s.code)
    .join("\n");
  const grab = watch.map((n) => `${n}: typeof ${n} === "undefined" ? undefined : ${n}`).join(", ");
  let got: Record<string, Node | undefined> = {};
  try {
    got = new Function("document", "console", `${src}\nreturn { ${grab} };`)(
      scopedDocument(root),
      makeConsole([]),
    );
  } catch {
    /* a frame can stop in the middle of an unfinished idea; show what exists */
  }
  return {
    rows: treeRows(root),
    vars: watch.map((name) => {
      const n = got[name];
      if (!n) return { name, rows: [], state: "none" as const };
      const own: TreeRow[] =
        n.nodeType === 1
          ? [
              {
                depth: 0,
                kind: "el",
                label: `<${(n as Element).tagName.toLowerCase()}${attrText(n as Element)}>`,
              },
              ...treeRows(n, 1),
            ]
          : [{ depth: 0, kind: "text", label: `"${n.textContent ?? ""}"` }];
      return { name, rows: own, state: n.parentNode ? ("page" as const) : ("memory" as const) };
    }),
  };
}

/** Step through DOM code: the variables in memory on one side, the page tree on the other. */
export function DomWalk({
  html,
  steps,
  watch,
  pageTitle = "The page (the DOM tree)",
}: {
  html: string;
  steps: readonly DomStep[];
  watch: readonly string[];
  pageTitle?: string;
}) {
  const snaps = useAfterMount(
    () => steps.map((_, i) => snapshot(html, steps, i, watch)),
    [] as Snap[],
    [html],
  );
  const base = useAfterMount(() => treeRows(makeDoc(html).body), [] as TreeRow[], [html]);
  const frames: Frame[] = steps.map((s, i) => {
    const sn = snaps[i];
    const prev = i === 0 ? base : snaps[i - 1]?.rows;
    return {
      line: i + 1,
      note: s.note,
      view: (
        <div className="d5-walk">
          <div className="d5-walk-col">
            <span className="slide-kicker">Variables in memory</span>
            {(sn?.vars ?? []).map((x) => (
              <div key={x.name} className={`d5-var is-${x.state}`}>
                <div className="d5-var-head">
                  <code>{x.name}</code>
                  <b>
                    {x.state === "none"
                      ? "not created yet"
                      : x.state === "memory"
                        ? "in memory, not on the page"
                        : "on the page ✓"}
                  </b>
                </div>
                {x.state !== "none" && <Tree rows={x.rows} />}
              </div>
            ))}
          </div>
          <div className="d5-walk-col">
            <span className="slide-kicker">{pageTitle}</span>
            <div className="d5-var is-page">
              <Tree
                rows={sn?.rows ?? []}
                {...(prev ? { before: prev } : {})}
                empty="(empty page)"
              />
            </div>
          </div>
        </div>
      ),
    };
  });
  return <Walk code={steps.map((s) => s.code).join("\n")} frames={frames} />;
}

/* ───────── innerText vs innerHTML ───────── */

export function ContentLab() {
  const [text, setText] = useState("<mark>This text from JS</mark>");
  const [written, setWritten] = useState<{ t: string; h: string } | null>(null);
  const a = useRef<HTMLParagraphElement>(null);
  const b = useRef<HTMLParagraphElement>(null);
  const write = () => {
    if (!a.current || !b.current) return;
    a.current.innerText = text;
    b.current.innerHTML = text;
    setWritten({ t: `<p>${a.current.innerHTML}</p>`, h: `<p>${b.current.innerHTML}</p>` });
  };
  useEffect(write, []);
  return (
    <div className="d2-col" style={{ gap: 14 }}>
      <div className="d2-row" style={{ gap: 14, flexWrap: "nowrap" }}>
        <span className="slide-kicker" style={{ flex: "none" }}>
          The string
        </span>
        <input
          className="d5-input d2-grow"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Text to write into the paragraphs"
        />
        <Btn primary onClick={write}>
          Write it
        </Btn>
      </div>
      <div className="d5-two">
        <div className="d5-panel">
          <code className="d5-code-title">p.innerText = string</code>
          <p className="d5-result-p" ref={a} />
          <span className="slide-kicker">The element now</span>
          <code className="d5-out">{written?.t ?? ""}</code>
          <small>Treated as plain text. The tags show up as characters.</small>
        </div>
        <div className="d5-panel">
          <code className="d5-code-title">p.innerHTML = string</code>
          <p className="d5-result-p" ref={b} />
          <span className="slide-kicker">The element now</span>
          <code className="d5-out">{written?.h ?? ""}</code>
          <small>Parsed as HTML. Tags become real elements.</small>
        </div>
      </div>
    </div>
  );
}

/* ───────── attributes ───────── */

const SVG_SRC =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" rx="20" fill="#f6e3c8"/><path d="M30 48h50v28a20 20 0 0 1-20 20H50a20 20 0 0 1-20-20z" fill="#7a4a2b"/><path d="M80 54h10a10 10 0 0 1 0 22H80" fill="none" stroke="#7a4a2b" stroke-width="7"/><path d="M45 38c-6-8 6-10 0-18M62 38c-6-8 6-10 0-18" fill="none" stroke="#b9855c" stroke-width="5" stroke-linecap="round"/></svg>',
  );

export const ATTR_ACTIONS = [
  "img.alt",
  'img.alt = "Coffee cup"',
  'img["alt"]',
  'img.getAttribute("src")',
  'img.setAttribute("alt", "coffee image")',
  'img.hasAttribute("src")',
  "img.hasAttributes()",
  "img.attributes.length",
  'img.removeAttribute("alt")',
  'img.removeAttribute("src")',
] as const;

export function AttrLab() {
  const host = useRef<HTMLDivElement>(null);
  const [res, setRes] = useState<{ code: string; value: string } | null>(null);
  const [attrs, setAttrs] = useState<[string, string][]>([]);
  const imgOf = () => host.current?.querySelector("img") as HTMLImageElement;
  const read = () => {
    const img = imgOf();
    setAttrs(
      Array.from(img.attributes).map((a) => [
        a.name,
        a.value.length > 34 ? `${a.value.slice(0, 30)}…` : a.value,
      ]),
    );
  };
  const reset = () => {
    if (!host.current) return;
    host.current.innerHTML = `<img id="logo" src="${SVG_SRC}" alt="Coffee" width="120" height="120">`;
    setRes(null);
    read();
  };
  useEffect(reset, []);
  const run = (code: string) => {
    let value: string;
    try {
      value = format(new Function("img", `return (${code});`)(imgOf()));
    } catch (e) {
      value = String(e);
    }
    if (value.length > 40) value = `${value.slice(0, 36)}…`;
    setRes({ code, value });
    read();
  };
  return (
    <div className="d5-attr">
      <div className="d2-col" style={{ width: 880, flex: "none", gap: 8 }}>
        <span className="slide-kicker">Run a line on the image</span>
        {ATTR_ACTIONS.map((a) => (
          <button key={a} type="button" className="d5-line" onClick={() => run(a)}>
            <code>{a}</code>
          </button>
        ))}
        <div className="d2-row">
          <Btn onClick={reset}>Reset the image</Btn>
        </div>
      </div>
      <div className="d2-col d2-grow" style={{ gap: 12 }}>
        <span className="slide-kicker">The element</span>
        <div className="d5-imgbox" ref={host} />
        <span className="slide-kicker">Its attributes right now</span>
        <div className="d5-attrs">
          {attrs.length === 0 && <i>no attributes</i>}
          {attrs.map(([n, v]) => (
            <div key={n}>
              <b>{n}</b>
              <code>{v}</code>
            </div>
          ))}
        </div>
        <div className="d5-res">
          {res ? (
            <>
              <code>{res.code}</code>
              <span>
                → <b>{res.value}</b>
              </span>
            </>
          ) : (
            <i>press a line to run it</i>
          )}
        </div>
      </div>
    </div>
  );
}

/* ───────── insertAdjacent: four places around one element ───────── */

const POSITIONS = ["beforebegin", "afterbegin", "beforeend", "afterend"] as const;
type Pos = (typeof POSITIONS)[number];
type How = "Element" | "HTML" | "Text";

const SLOT_HINT: Record<Pos, string> = {
  beforebegin: "before the element, as its previous sibling",
  afterbegin: "inside, before its first child",
  beforeend: "inside, after its last child",
  afterend: "after the element, as its next sibling",
};

export function InsertLab() {
  const [pos, setPos] = useState<Pos>("beforeend");
  const [how, setHow] = useState<How>("HTML");
  const [text, setText] = useState("<mark>New</mark>");
  const page = `<section><div id="box"><p>Middle</p></div></section>`;

  const code = useMemo(() => {
    const s = JSON.stringify(text);
    const head = 'var box = document.getElementById("box");\n';
    if (how === "Element")
      return `${head}var el = document.createElement("mark");\nel.textContent = ${s};\nbox.insertAdjacentElement("${pos}", el);`;
    return `${head}box.insertAdjacent${how}("${pos}", ${s});`;
  }, [pos, how, text]);

  const result = useAfterMount(
    () => {
      const before = treeRows(makeDoc(page).body);
      const root = makeDoc(page).body;
      const out: string[] = [];
      const error = runOnPage(code, root, out);
      return { before, rows: treeRows(root), error };
    },
    { before: [] as TreeRow[], rows: [] as TreeRow[], error: undefined as string | undefined },
    [code],
  );

  return (
    <div className="d5-insert">
      <div className="d2-col" style={{ width: 760, flex: "none", gap: 12 }}>
        <span className="slide-kicker">insertAdjacent…</span>
        <Seg
          label="method"
          value={how}
          onChange={setHow}
          options={[
            { id: "Element", label: "…Element" },
            { id: "HTML", label: "…HTML" },
            { id: "Text", label: "…Text" },
          ]}
        />
        <div className="d5-slots" role="radiogroup" aria-label="Position">
          <Slot pos="beforebegin" cur={pos} set={setPos} />
          <div className="d5-box">
            <span className="d5-box-tag">&lt;div id="box"&gt;</span>
            <Slot pos="afterbegin" cur={pos} set={setPos} />
            <div className="d5-child">&lt;p&gt; "Middle"</div>
            <Slot pos="beforeend" cur={pos} set={setPos} />
            <span className="d5-box-tag">&lt;/div&gt;</span>
          </div>
          <Slot pos="afterend" cur={pos} set={setPos} />
        </div>
        <div className="d2-row" style={{ flexWrap: "nowrap", gap: 12 }}>
          <span className="slide-kicker" style={{ flex: "none" }}>
            Content
          </span>
          <input
            className="d5-input d2-grow"
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label="Content to insert"
          />
        </div>
      </div>
      <div className="d2-col d2-grow" style={{ gap: 12 }}>
        <CodeView code={code} size="sm" file="the code that ran" />
        <span className="slide-kicker">The tree after it ran</span>
        <div className="d5-var is-page">
          <Tree rows={result.rows} before={result.before} />
        </div>
        <small className="d5-hint">
          {pos}: {SLOT_HINT[pos]}.
          {how === "Text" && " Text is never parsed: tags stay visible as characters."}
        </small>
      </div>
    </div>
  );
}

function Slot({ pos, cur, set }: { pos: Pos; cur: Pos; set: (p: Pos) => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={pos === cur}
      className={`d5-slot ${pos === cur ? "is-on" : ""}`}
      onClick={() => set(pos)}
    >
      <code>{pos}</code>
    </button>
  );
}

/* ───────── event propagation: a real click, dispatched on a real DOM ───────── */

type Layer = "div" | "p" | "link";
const LAYERS: Layer[] = ["div", "p", "link"];
const LAYER_NAME: Record<Layer, string> = { div: "Div", p: "Paragraph", link: "Link" };
type Phase = "capturing" | "target" | "bubbling";
interface Hit {
  layer: Layer;
  phase: Phase;
  listens: boolean;
  stops: boolean;
}
interface Listen {
  capture: boolean;
  bubble: boolean;
  stop: boolean;
}
type Config = Record<Layer, Listen>;

export const PROP_PRESETS: Record<string, { label: string; cfg: Config }> = {
  bubble: {
    label: "Bubbling",
    cfg: {
      div: { capture: false, bubble: true, stop: false },
      p: { capture: false, bubble: true, stop: false },
      link: { capture: false, bubble: true, stop: false },
    },
  },
  capture: {
    label: "Capturing",
    cfg: {
      div: { capture: true, bubble: false, stop: false },
      p: { capture: false, bubble: true, stop: false },
      link: { capture: false, bubble: true, stop: false },
    },
  },
  stop: {
    label: "Stop at paragraph",
    cfg: {
      div: { capture: false, bubble: true, stop: false },
      p: { capture: false, bubble: true, stop: true },
      link: { capture: false, bubble: true, stop: false },
    },
  },
};

/** Dispatches a real click on a real (detached) div > p > a and records every listener that is reached. */
export function propagate(target: Layer, cfg: Config): Hit[] {
  const root = makeDoc(PAGES.prop).body;
  const el: Record<Layer, Element> = {
    div: root.querySelector("#div") as Element,
    p: root.querySelector("#p") as Element,
    link: root.querySelector("#link") as Element,
  };
  const hits: Hit[] = [];
  for (const layer of LAYERS) {
    for (const capture of [true, false]) {
      el[layer].addEventListener(
        "click",
        (e) => {
          const ph = e.eventPhase === 2 ? "target" : capture ? "capturing" : "bubbling";
          // at the target the two listeners run once each; keep one picture node for it
          if (ph === "target" && !capture) return;
          const c = cfg[layer];
          const listens =
            ph === "capturing" ? c.capture : ph === "bubbling" ? c.bubble : c.bubble || c.capture;
          const stops = listens && c.stop;
          hits.push({ layer, phase: ph, listens, stops });
          if (stops) e.stopPropagation();
        },
        capture,
      );
    }
  }
  el[target].dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
  return hits;
}

export function PropLab() {
  const [preset, setPreset] = useState("bubble");
  const [cfg, setCfg] = useState<Config>(PROP_PRESETS["bubble"]!.cfg);
  const [target, setTarget] = useState<Layer>("link");
  const [step, setStep] = useState(0);
  const [hits, setHits] = useState<Hit[]>([]);

  const fire = (t: Layer, c: Config = cfg) => {
    setTarget(t);
    setHits(propagate(t, c));
    setStep(0);
  };
  useEffect(() => fire("link"), []);
  const pickPreset = (id: string) => {
    setPreset(id);
    const c = PROP_PRESETS[id]!.cfg;
    setCfg(c);
    fire(target, c);
  };
  const toggle = (l: Layer, k: keyof Listen) => {
    const c = { ...cfg, [l]: { ...cfg[l], [k]: !cfg[l][k] } };
    setPreset("custom");
    setCfg(c);
    fire(target, c);
  };
  const cur = step >= 0 ? hits[Math.min(step, hits.length - 1)] : undefined;
  const log = hits.slice(0, step + 1).filter((h) => h.listens);
  const total = hits.length - 1;

  return (
    <div className="d5-prop">
      <div className="d2-col" style={{ width: 780, flex: "none", gap: 12 }}>
        <Seg
          label="scenario"
          value={preset}
          onChange={pickPreset}
          options={[...Object.entries(PROP_PRESETS).map(([id, p]) => ({ id, label: p.label }))]}
        />
        <div className="d5-nest">
          {(["div", "p", "link"] as Layer[]).map((l, i) => (
            <button
              key={l}
              type="button"
              className={`d5-layer is-${l} ${cur?.layer === l ? `is-hot is-${cur.phase}` : ""} ${target === l ? "is-target" : ""}`}
              style={{ ["--depth" as string]: i }}
              onClick={(e) => {
                e.stopPropagation();
                fire(l);
              }}
              aria-label={`Click the ${LAYER_NAME[l]}`}
            >
              <span>
                {LAYER_NAME[l]} <small>{`<${l === "link" ? "a" : l}>`}</small>
              </span>
              {l === "link" && <b className="d5-clickme">👆 click</b>}
            </button>
          ))}
        </div>
        <small className="d5-hint">
          Click any box: a real click event is dispatched on that element. Switch the listeners
          below.
        </small>
        <table className="d5-listen">
          <tbody>
            <tr>
              <th />
              <th>capturing</th>
              <th>bubbling</th>
              <th>stopPropagation</th>
            </tr>
            {LAYERS.map((l) => (
              <tr key={l}>
                <th>{LAYER_NAME[l]}</th>
                {(["capture", "bubble", "stop"] as const).map((k) => (
                  <td key={k}>
                    <input
                      type="checkbox"
                      checked={cfg[l][k]}
                      onChange={() => toggle(l, k)}
                      aria-label={`${LAYER_NAME[l]} ${k}`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="d2-col d2-grow" style={{ gap: 12 }}>
        <span className="slide-kicker">The journey of the click</span>
        <div className="d5-path">
          {hits.map((h, i) => (
            <div
              key={i}
              className={`d5-hop is-${h.phase} ${i <= step ? "is-done" : ""} ${i === step ? "is-now" : ""} ${h.listens ? "is-listens" : ""}`}
            >
              <span className="d5-hop-arrow">
                {h.phase === "capturing" ? "↓" : h.phase === "bubbling" ? "↑" : "●"}
              </span>
              <b>{LAYER_NAME[h.layer]}</b>
              <small>{h.phase}</small>
              {h.listens && <em>runs your handler</em>}
              {h.stops && <em className="is-stop">stopPropagation</em>}
            </div>
          ))}
        </div>
        <StepBar
          index={Math.max(step, 0)}
          last={Math.max(total, 0)}
          onIndex={setStep}
          autoMs={900}
        />
        <Terminal
          lines={log.map((h) => `${LAYER_NAME[h.layer]} (${h.phase})`)}
          title="Handlers that ran, in order"
          empty="press Step to follow the click"
        />
      </div>
    </div>
  );
}

/* ───────── quiz-style "predict the page" using a real run ───────── */

export function PredictPage({ id, options, why }: { id: Demo5Id; options: string[]; why: string }) {
  const d = DEMOS5[id];
  const [pick, setPick] = useState<string | null>(null);
  const real = d.out.join(" · ");
  return (
    <div className="d2-row" style={{ gap: 32, alignItems: "stretch", flexWrap: "nowrap" }}>
      <div className="d2-grow">
        <Demo5View id={id} size="md" hideOut />
      </div>
      <div className="d2-col" style={{ width: 660 }}>
        <div className="d2-col">
          {options.map((o) => (
            <Choice
              key={o}
              on={pick === o}
              disabled={pick !== null}
              {...(pick !== null
                ? {
                    tone:
                      o === real ? ("good" as const) : pick === o ? ("bad" as const) : undefined,
                  }
                : {})}
              onClick={() => setPick(o)}
            >
              <code>{o}</code>
            </Choice>
          ))}
        </div>
        {pick !== null && (
          <div className="d5-answer">
            <b>{pick === real ? "Correct!" : `Not quite: it prints ${real}.`}</b>
            <p>{why}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export type { ReactNode };
