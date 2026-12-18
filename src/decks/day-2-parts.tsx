import type { ReactNode } from "react";
import { Code } from "../presentation/lesson-kit";
import { DEMOS, type DemoId } from "./day-2-data";

/** Small shared pieces for the Day 2 slides. */
export function Demo({
  id,
  size = "md",
  hideOut = false,
  label,
  outLabel,
}: {
  id: DemoId;
  size?: "sm" | "md" | "lg";
  hideOut?: boolean;
  label?: string;
  outLabel?: string;
}) {
  const d = DEMOS[id];
  return (
    <Code
      size={size}
      code={d.code}
      {...(label ? { label } : {})}
      {...(outLabel ? { outLabel } : {})}
      {...(hideOut || d.out.length === 0 ? {} : { out: d.out })}
    />
  );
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
