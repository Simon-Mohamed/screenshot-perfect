import { useMemo, useState } from "react";
import { Code } from "../presentation/lesson-kit";
import { CodeView, Seg } from "./day-1-ui";
import {
  changedLines,
  foldLines,
  elementsAt,
  linesOf,
  prettyHtml,
  trackRun,
  type HtmlLine,
  type Selection,
} from "./day-5-pair-run";
import { DEMOS, type DemoId } from "./day-3-data";
import { DEMOS5, type Demo5Id } from "./day-5-data";
import { Demo5View, useAfterMount } from "./day-5-live";

/**
 * One DOM example, two views of the SAME page: the HTML it works on and the JavaScript that works on it.
 * The strip above the tabs always shows "selector → element"; the HTML tab highlights the matched lines,
 * shows a small rendered preview, and (when the code changes the page) a Before / After switch.
 */

const strip = (s: Selection) =>
  s.count === 0 ? "null" : s.count === 1 ? s.tags[0]! : `${s.count} elements · ${s.tags[0]!} …`;

export function Pair({
  html,
  code,
  out,
  actions = [],
  size = "sm",
  label,
  outLabel,
  defaultTab = "js",
  strip: showStrip = true,
}: {
  html: string;
  code: string;
  out: readonly string[];
  actions?: readonly string[];
  size?: "sm" | "md";
  label?: string;
  outLabel?: string;
  defaultTab?: "html" | "js";
  strip?: boolean;
}) {
  const [tab, setTab] = useState<"html" | "js">(defaultTab);
  const [when, setWhen] = useState<"before" | "after">("before");
  const t = useAfterMount(() => trackRun(html, code, actions), null, [html, code]);

  const view = useMemo(() => {
    if (!t) return null;
    const idx = Array.from(new Set(t.selections.flatMap((s) => s.at)));
    const b = prettyHtml(t.before);
    const a = prettyHtml(t.after);
    const bHot = linesOf(b, elementsAt(t.before, idx));
    // After the code ran, the selected elements are the same objects in `after`
    const aHot = linesOf(
      a,
      t.selections.flatMap((s) => s.els),
    );
    const tagsFor = (lines: readonly HtmlLine[], pick: (s: Selection) => Element[]) => {
      const tags: Record<number, string> = {};
      t.selections.forEach((s) =>
        linesOf(lines, pick(s)).forEach((n) => {
          tags[n] = tags[n] ?? `← ${s.method}`;
        }),
      );
      return tags;
    };
    const changed = changedLines(a, b);
    return {
      b,
      a,
      bHot,
      aHot,
      bTags: tagsFor(b, (s) => elementsAt(t.before, s.at)),
      aTags: tagsFor(a, (s) => s.els),
      changed,
      differs: changed.length > 0 || a.length !== b.length,
    };
  }, [t]);

  /** The rendered page with the selected elements outlined. */
  const render = (root: Element, picked: readonly Element[]) => {
    const list = Array.from(root.querySelectorAll("*"));
    const c = root.cloneNode(true) as Element;
    const copy = Array.from(c.querySelectorAll("*"));
    picked.forEach((e) => copy[list.indexOf(e)]?.classList.add("d5p-hit"));
    return c.innerHTML;
  };

  const uniq = t
    ? t.selections.filter((s, i, all) => all.findIndex((x) => x.call === s.call) === i)
    : [];
  const empty = html.trim() === "";
  const text = (ls: { text: string }[]) =>
    ls.length ? ls.map((l) => l.text).join("\n") : "(empty page)";

  return (
    <div className="d5p">
      {showStrip && (
        <div className="d5p-strip" aria-label="Selector to element">
          {uniq.length > 0 ? (
            uniq.slice(0, actions.length > 0 && size === "sm" ? 1 : 3).map((s, i) => (
              <div key={i} className="d5p-sel">
                <code className="d5p-js">{s.call}</code>
                <span aria-hidden="true">⟶</span>
                <code className={`d5p-el ${s.count === 0 ? "is-null" : ""}`}>{strip(s)}</code>
              </div>
            ))
          ) : (
            <div className="d5p-sel">
              <code className="d5p-js">
                {empty ? "the page has no elements" : "no element is selected"}
              </code>
            </div>
          )}
        </div>
      )}
      <Seg
        label="view"
        value={tab}
        onChange={setTab}
        options={[
          { id: "html", label: "HTML" },
          { id: "js", label: "JavaScript" },
        ]}
      />
      <div className="d5p-stack">
        <div className={`d5p-pane ${tab === "js" ? "" : "is-off"}`} aria-hidden={tab !== "js"}>
          <Code
            size={size}
            code={code}
            {...(label ? { label } : {})}
            {...(outLabel ? { outLabel } : {})}
            {...(out.length ? { out: [...out] } : {})}
          />
        </div>
        <div className={`d5p-pane ${tab === "html" ? "" : "is-off"}`} aria-hidden={tab !== "html"}>
          {view && t && (
            <div className="d5p-htmlpane">
              {view.differs && (
                <Seg
                  label="page"
                  value={when}
                  onChange={setWhen}
                  options={[
                    { id: "before", label: "Before the code" },
                    { id: "after", label: "After the code" },
                  ]}
                />
              )}
              <div className="d5p-stack">
                {(["before", "after"] as const).map((w) => {
                  const lines = w === "before" ? view.b : view.a;
                  const hot = w === "before" ? view.bHot : view.aHot;
                  const tags = w === "before" ? view.bTags : view.aTags;
                  const root = w === "before" ? t.before : t.after;
                  const shown = view.differs ? when === w : w === "before";
                  const fresh = w === "after" ? view.changed : [];
                  const folded = foldLines(lines, [...hot, ...fresh]);
                  return (
                    <div
                      key={w}
                      className={`d5p-pane ${shown ? "" : "is-off"}`}
                      aria-hidden={!shown}
                    >
                      <CodeView
                        size={size}
                        code={folded.text}
                        file={w === "before" ? "HTML" : "HTML after the code"}
                        label="HTML"
                        hot={folded.hot}
                        tags={Object.fromEntries(
                          [...Object.keys(tags).map(Number), ...fresh]
                            .filter((n) => (lines[n - 1]?.text.length ?? 99) <= 30)
                            .map((n) => [
                              folded.at(n),
                              fresh.includes(n) && !tags[n] ? "changed" : tags[n],
                            ])
                            .filter(([n]) => n),
                        )}
                      />
                      {!empty &&
                        folded.text.split("\n").length <= 5 &&
                        !(size === "sm" && actions.length > 0) && (
                          <div className="d5p-preview">
                            <span className="slide-kicker">How it looks</span>
                            <div
                              className="d5p-render"
                              dangerouslySetInnerHTML={{
                                __html: render(
                                  root,
                                  w === "before"
                                    ? elementsAt(
                                        t.before,
                                        t.selections.flatMap((x) => x.at),
                                      )
                                    : t.selections.flatMap((x) => x.els),
                                ),
                              }}
                            />
                          </div>
                        )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** A Day 3 DOM demo (same code and page, read-only) shown as an HTML / JavaScript pair. */
export function DomDemo({
  id,
  size = "sm",
  label,
  wrap = false,
  strip = true,
}: {
  id: DemoId;
  size?: "sm" | "md";
  label?: string;
  wrap?: boolean;
  strip?: boolean;
}) {
  const d = DEMOS[id] as { html?: string; code: string; out: string[] };
  const pair = (
    <Pair
      html={d.html ?? ""}
      code={d.code}
      out={d.out}
      size={size}
      strip={strip}
      {...(label ? { label } : {})}
    />
  );
  return wrap ? <div className="ls-wrapout">{pair}</div> : pair;
}

/** A Day 5 demo: DOM demos show their page (HTML / JavaScript tabs), BOM and timer demos stay as code. */
export function Demo5({
  id,
  size = "sm",
  wrap = false,
  label,
  outLabel,
  strip = true,
}: {
  id: Demo5Id;
  size?: "sm" | "md";
  wrap?: boolean;
  label?: string;
  outLabel?: string;
  strip?: boolean;
}) {
  const d = DEMOS5[id] as {
    kind?: string;
    html?: string;
    code: string;
    out: string[];
    actions?: string[];
  };
  if (d.kind || !d.html) {
    return (
      <Demo5View
        id={id}
        size={size}
        wrap={wrap}
        {...(label ? { label } : {})}
        {...(outLabel ? { outLabel } : {})}
      />
    );
  }
  const actions = d.actions ?? [];
  return (
    <div className={`d2-col ${wrap ? "ls-wrapout" : ""}`} style={{ gap: 10 }}>
      <Pair
        html={d.html}
        code={d.code}
        out={d.out}
        actions={actions}
        size={size}
        strip={strip}
        {...(label ? { label } : {})}
        {...(outLabel ? { outLabel } : {})}
      />
      {actions.length > 0 && (
        <div className="d5-actions">
          <span className="slide-kicker">Then the user does</span>
          {actions.map((a, i) => (
            <code key={i}>{a}</code>
          ))}
        </div>
      )}
    </div>
  );
}
