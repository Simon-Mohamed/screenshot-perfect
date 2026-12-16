import type { ReactNode } from "react";
import type { SlideDefinition, SlideProps } from "./types";

/** Non-component helpers for lesson slides (kept apart so lesson-kit.tsx only exports components). */

const KEYWORDS = new Set([
  "var",
  "let",
  "const",
  "if",
  "else",
  "switch",
  "case",
  "default",
  "break",
  "continue",
  "for",
  "while",
  "do",
  "function",
  "return",
  "typeof",
  "true",
  "false",
  "null",
  "undefined",
  "NaN",
  "new",
]);
const TOKEN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\[\s\S]|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b\d[\d_]*(?:\.\d+)?n?\b)|([A-Za-z_$][\w$]*)/g;

/** Tiny JavaScript highlighter (comments, strings, numbers, keywords, calls). */
export function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = new RegExp(TOKEN.source, "g");
  let last = 0;
  let key = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(code))) {
    if (m.index > last) out.push(code.slice(last, m.index));
    const [text, comment, str, num, ident] = m;
    let cls = "";
    if (comment) cls = "tok-c";
    else if (str) cls = "tok-s";
    else if (num) cls = "tok-n";
    else if (ident) {
      if (KEYWORDS.has(ident)) cls = "tok-k";
      else if (/^\s*\(/.test(code.slice(m.index + text.length))) cls = "tok-f";
    }
    out.push(
      cls ? (
        <span key={key++} className={cls}>
          {text}
        </span>
      ) : (
        text
      ),
    );
    last = m.index + text.length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

export function slide(
  id: string,
  title: string,
  render: (props: SlideProps) => ReactNode,
): SlideDefinition {
  return { id, title, component: render as SlideDefinition["component"] };
}
