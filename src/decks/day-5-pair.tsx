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
}: {
  html: string;
  code: string;
  out: readonly string[];
  actions?: readonly string[];
  size?: "sm" | "md";
  label?: string;
  outLabel?: string;
  defaultTab?: "html" | "js";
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

  const empty = html.trim() === "";
  const text = (ls: { text: string }[]) =>
    ls.length ? ls.map((l) => l.text).join("\n") : "(empty page)";

  return (
    <div className="d5p">
      {tab === "html" && view?.differs && (
        <div className="d5p-when">
          <Seg
            label="page"
            value={when}
            onChange={setWhen}
            options={[
              { id: "before", label: "Before" },
              { id: "after", label: "After" },
            ]}
          />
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
        {(["before", "after"] as const).map((w) => {
          if (!view || !t) return null;
          const lines = w === "before" ? view.b : view.a;
          const hot = w === "before" ? view.bHot : view.aHot;
          const tags = w === "before" ? view.bTags : view.aTags;
          const shown = tab === "html" && (view.differs ? when === w : w === "before");
          if (w === "after" && !view.differs) return null;
          const fresh = w === "after" ? view.changed : [];
          const folded = foldLines(lines, [...hot, ...fresh]);
          return (
            <div key={w} className={`d5p-pane ${shown ? "" : "is-off"}`} aria-hidden={!shown}>
              <CodeView
                size={size}
                code={empty ? "(empty page)" : folded.text}
                file={w === "before" ? "HTML" : "HTML after the code"}
                label="HTML"
                hot={folded.hot}
                tags={Object.fromEntries(
                  [...Object.keys(tags).map(Number), ...fresh]
                    .filter((n) => (lines[n - 1]?.text.length ?? 99) <= 30)
                    .map((n) => [folded.at(n), fresh.includes(n) && !tags[n] ? "changed" : tags[n]])
                    .filter(([n]) => n),
                )}
              />
            </div>
          );
        })}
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
}: {
  id: DemoId;
  size?: "sm" | "md";
  label?: string;
  wrap?: boolean;
}) {
  const d = DEMOS[id] as { html?: string; code: string; out: string[] };
  const pair = (
    <Pair
      html={d.html ?? ""}
      code={d.code}
      out={d.out}
      size={size}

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
}: {
  id: Demo5Id;
  size?: "sm" | "md";
  wrap?: boolean;
  label?: string;
  outLabel?: string;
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

        {...(label ? { label } : {})}
        {...(outLabel ? { outLabel } : {})}
      />
    </div>
  );
}
