import { useMemo, useState, type ReactNode } from "react";
import { Code } from "../presentation/lesson-kit";
import { explainOp, lit, runProgram, type Op, type Operand } from "./day-1-engine";
import { Choice, Pill, Seg, TypeTag, kindOf } from "./day-1-ui";

/** Code with its output computed by really running it, so the displayed result is never typed by hand. */
export function LiveCode({
  code,
  file,
  size = "md",
  label,
}: {
  code: string;
  file?: string;
  size?: "sm" | "md" | "lg";
  label?: string;
}) {
  const r = useMemo(() => runProgram(code), [code]);
  return (
    <Code
      code={code}
      out={r.error ? [r.error] : r.out}
      size={size}
      {...(file ? { file } : {})}
      {...(label ? { label } : {})}
    />
  );
}

/** Pick two values and an operator; the result, the conversions and the rule come from explainOp. */
export function OperatorLab({
  ops,
  palette,
  initial = ["5", '"3"'],
  left,
  right,
}: {
  ops: readonly Op[];
  palette: readonly Operand[];
  initial?: [string, string];
  left?: ReactNode;
  right?: ReactNode;
}) {
  const [op, setOp] = useState<Op>(ops[0] as Op);
  const [a, setA] = useState(initial[0]);
  const [b, setB] = useState(initial[1]);
  const va = palette.find((p) => p.id === a) ?? (palette[0] as Operand);
  const vb = palette.find((p) => p.id === b) ?? (palette[0] as Operand);
  const e = explainOp(op, va.value, vb.value);
  const row = (cur: string, set: (s: string) => void, name: string) => (
    <div className="d1-col">
      <span className="d1-cap">{name}</span>
      <div className="d1-row" style={{ flexWrap: "wrap", gap: 10 }}>
        {palette.map((p) => (
          <Choice key={p.id} on={p.id === cur} onClick={() => set(p.id)}>
            <code>{p.label}</code>
          </Choice>
        ))}
      </div>
    </div>
  );
  return (
    <div className="d1-col" style={{ gap: 16 }}>
      {left}
      {row(a, setA, "left operand")}
      {ops.length > 1 && (
        <Seg
          label="operator"
          value={op}
          onChange={setOp}
          options={ops.map((o) => ({ id: o, label: <code>{o}</code> }))}
        />
      )}
      {row(b, setB, "right operand")}
      <div className="d1-row" style={{ alignItems: "center", gap: 20 }}>
        <code className="d1-mono" style={{ fontSize: 44, fontWeight: 700 }}>
          {lit(va.value)} {op} {lit(vb.value)}
        </code>
        <span style={{ fontSize: 40 }}>→</span>
        <Pill v={e.result} size="lg" tag />
      </div>
      <p className="d1-note" key={`${a}${op}${b}`}>
        {e.rule}
        {e.convs.length > 0 && (
          <>
            {" "}
            {e.convs.map((c) => (
              <code key={c.from} style={{ marginRight: 14 }}>
                {c.from} → {c.to}
              </code>
            ))}
          </>
        )}
      </p>
      {right}
    </div>
  );
}

export { TypeTag, kindOf };
