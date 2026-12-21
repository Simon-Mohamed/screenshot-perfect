import type { ReactNode } from "react";
import { Code } from "../presentation/lesson-kit";
import { DEMOS, type DemoId } from "./day-3-data";

/** Small shared pieces for the Day 3 slides. */
export function Demo({
  id,
  size = "md",
  hideOut = false,
  inline = false,
  wrap = false,
  label,
  outLabel,
}: {
  id: DemoId;
  size?: "sm" | "md" | "lg";
  hideOut?: boolean;
  /** Join the output lines on one row (for long lists of short values). */
  inline?: boolean;
  /** Wrap long output lines instead of cutting them. */
  wrap?: boolean;
  label?: string;
  outLabel?: string;
}) {
  const d = DEMOS[id];
  const out = hideOut || d.out.length === 0 ? undefined : inline ? [d.out.join("  ·  ")] : d.out;
  const code = (
    <Code
      size={size}
      code={d.code}
      {...(label ? { label } : {})}
      {...(outLabel ? { outLabel } : inline ? { outLabel: "Output · one per line" } : {})}
      {...(out ? { out } : {})}
    />
  );
  return wrap ? <div className="ls-wrapout">{code}</div> : code;
}

export function Steps({ items }: { items: ReactNode[] }) {
  return (
    <div className="ls-flowlist" style={{ justifyContent: "center" }}>
      {items.map((it, i) => (
        <div key={i}>
          <span>{it}</span>
        </div>
      ))}
    </div>
  );
}

export const Label = ({ children }: { children: ReactNode }) => (
  <span className="ls-k">{children}</span>
);
