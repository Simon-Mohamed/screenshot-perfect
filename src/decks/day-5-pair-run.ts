import { act, ensureInnerText, makeConsole, makeDoc, scopedDocument } from "./day-5-run";

/**
 * The HTML behind a DOM example. `trackRun` runs the demo for real and records which elements the code
 * selected, so the slide can point at the exact HTML line each selector matches, and show the page
 * before and after the code ran.
 */

export interface Selection {
  /** `document.getElementById("title")` */
  call: string;
  method: string;
  /** Indexes of the matched elements in the page (document order), taken when the call happened. */
  at: number[];
  /** Opening tag of each matched element (first 3), for the "selector → element" strip. */
  tags: string[];
  count: number;
  /** The same elements, by identity (they live in the page the code ran on). */
  els: Element[];
}

export interface HtmlLine {
  text: string;
  /** The element whose opening tag starts on this line, or the element printed on this line. */
  el: Element | null;
  /** The whole element is printed on this one line, so elements inside it belong to the line too. */
  whole: boolean;
}

const VOID = new Set(["img", "input", "br", "hr", "meta", "link"]);
const INLINE = new Set(["b", "i", "em", "strong", "span", "mark", "code", "a", "small", "u"]);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function openTag(el: Element): string {
  const attrs = Array.from(el.attributes)
    .map((a) => (a.value === "" ? a.name : `${a.name}="${a.value}"`))
    .join(" ");
  return `<${el.localName}${attrs ? ` ${attrs}` : ""}>`;
}

function isInlineOnly(el: Element): boolean {
  return Array.from(el.childNodes).every(
    (n) =>
      n.nodeType === 3 ||
      (n.nodeType === 1 &&
        INLINE.has((n as Element).localName) &&
        Array.from((n as Element).childNodes).every((m) => m.nodeType === 3)),
  );
}

/** Pretty-prints the children of `root` as indented HTML, one entry per line. */
export function prettyHtml(root: Element): HtmlLine[] {
  const lines: HtmlLine[] = [];
  const walk = (el: Element, depth: number) => {
    const pad = "  ".repeat(depth);
    if (VOID.has(el.localName)) {
      lines.push({ text: pad + openTag(el), el, whole: true });
      return;
    }
    if (isInlineOnly(el)) {
      const inner = el.innerHTML.replace(/\s+/g, " ").trim();
      const text = `${pad}${openTag(el)}${inner}</${el.localName}>`;
      if (text.length <= 72) {
        lines.push({ text, el, whole: true });
        return;
      }
    }
    lines.push({ text: pad + openTag(el), el, whole: false });
    el.childNodes.forEach((n) => {
      if (n.nodeType === 1) walk(n as Element, depth + 1);
      else if (n.nodeType === 3 && (n.textContent ?? "").trim()) {
        lines.push({
          text: `${"  ".repeat(depth + 1)}${esc((n.textContent ?? "").replace(/\s+/g, " ").trim())}`,
          el: null,
          whole: false,
        });
      }
    });
    lines.push({ text: `${pad}</${el.localName}>`, el: null, whole: false });
  };
  Array.from(root.children).forEach((c) => walk(c, 0));
  return lines;
}

/** 1-based numbers of the printed lines that belong to any of `targets`. */
export function linesOf(lines: readonly HtmlLine[], targets: readonly Element[]): number[] {
  const out: number[] = [];
  lines.forEach((l, i) => {
    if (!l.el) return;
    if (targets.some((t) => t === l.el || (l.whole && l.el!.contains(t)))) out.push(i + 1);
  });
  return out;
}

export interface Tracked {
  before: Element;
  after: Element;
  selections: Selection[];
  error?: string | undefined;
}

type Fn = (...a: unknown[]) => unknown;

/** Runs the demo, recording every element selection. Needs a DOM (browser or jsdom). */
export function trackRun(html: string, code: string, actions: readonly string[] = []): Tracked {
  ensureInnerText();
  const before = makeDoc(html).body;
  const root = makeDoc(html).body;
  const base = scopedDocument(root);
  const selections: Selection[] = [];
  const all = () => Array.from(root.querySelectorAll("*"));

  const record = (call: string, method: string, res: unknown) => {
    const els: Element[] =
      res && (res as Element).nodeType === 1
        ? [res as Element]
        : res && typeof (res as ArrayLike<Element>).length === "number"
          ? Array.from(res as ArrayLike<Element>)
          : [];
    const list = all();
    selections.push({
      call,
      method,
      at: els.map((e) => list.indexOf(e)).filter((i) => i >= 0),
      tags: els.slice(0, 3).map((e) => openTag(e)),
      count: els.length,
      els,
    });
  };

  const doc: Record<string, unknown> = { ...base };
  for (const m of [
    "getElementById",
    "getElementsByClassName",
    "getElementsByTagName",
    "getElementsByName",
    "querySelector",
    "querySelectorAll",
  ]) {
    const orig = base[m] as Fn;
    doc[m] = (...a: unknown[]) => {
      const res = orig(...a);
      record(`document.${m}(${JSON.stringify(a[0])})`, m, res);
      return res;
    };
  }
  for (const p of ["forms", "images", "links"]) {
    if (new RegExp(`document\\.${p}\\b`).test(code)) record(`document.${p}`, p, base[p]);
  }

  let error: string | undefined;
  try {
    new Function("document", "console", code)(doc, makeConsole([]));
    for (const a of actions) act(root, a);
  } catch (e) {
    const err = e as Error;
    error = `${err.name}: ${err.message}`;
  }
  return { before, after: root, selections, error };
}

/** Elements of `root` at the given document-order indexes. */
export function elementsAt(root: Element, at: readonly number[]): Element[] {
  const list = Array.from(root.querySelectorAll("*"));
  return at.map((i) => list[i]).filter((e): e is Element => !!e);
}

/** Printed lines that are not in `old`: what the code added or changed. */
export function changedLines(now: readonly HtmlLine[], old: readonly HtmlLine[]): number[] {
  const seen = new Set(old.map((l) => l.text));
  return now.map((l, i) => (seen.has(l.text) ? 0 : i + 1)).filter(Boolean);
}

export interface Folded {
  text: string;
  /** Hot lines, renumbered for the folded text (1-based). */
  hot: number[];
  /** Maps an original 1-based line number to its number in the folded text (0 if folded away). */
  at: (n: number) => number;
}

/** Long pages: keep the lines that matter (plus one line of context) and fold the rest into "⋯". */
export function foldLines(
  lines: readonly { text: string }[],
  hot: readonly number[],
  max = 8,
): Folded {
  const show = new Set<number>();
  if (lines.length <= max) lines.forEach((_, i) => show.add(i + 1));
  else {
    hot.forEach((n) =>
      [n - 1, n, n + 1].forEach((k) => k >= 1 && k <= lines.length && show.add(k)),
    );
    if (show.size === 0) for (let k = 1; k <= Math.min(max, lines.length); k++) show.add(k);
  }
  const out: string[] = [];
  const map = new Map<number, number>();
  let skipped = 0;
  lines.forEach((l, i) => {
    const n = i + 1;
    if (show.has(n)) {
      if (skipped) {
        out.push(`${"  ".repeat(0)}⋯ ${skipped} more line${skipped > 1 ? "s" : ""}`);
        skipped = 0;
      }
      out.push(l.text);
      map.set(n, out.length);
    } else skipped++;
  });
  if (skipped) out.push(`⋯ ${skipped} more line${skipped > 1 ? "s" : ""}`);
  const at = (n: number) => map.get(n) ?? 0;
  return {
    text: out.length ? out.join("\n") : "(empty page)",
    hot: hot.map(at).filter(Boolean),
    at,
  };
}
