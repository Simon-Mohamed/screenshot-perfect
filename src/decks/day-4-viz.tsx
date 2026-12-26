import { useEffect, useState, type ReactNode } from "react";
import { Btn, CodeView, Seg, StepBar, Terminal } from "./day-1-ui";
import { S, W, type EC, type MFrame } from "./day-4-data";
import "./day-2.css";
import "./day-4.css";

/** Scales a visual (CSS zoom) and keeps it as wide as the slide body (about 1700 design px). */
export function Z({ z, children }: { z: number; children: ReactNode }) {
  return (
    <div style={{ zoom: z, width: Math.floor(1690 / z), ["--mz" as string]: z }}>{children}</div>
  );
}

export const splitOut = (out: readonly string[]) => {
  const last = out[out.length - 1];
  return last && /^\w*Error: /.test(last)
    ? { lines: out.slice(0, -1), error: last }
    : { lines: [...out], error: undefined };
};

/** Effective code size (design px) by sample length: short samples read bigger. */
const codeSize = (code: string) => {
  const n = code.split("\n").length;
  return n <= 10 ? 24 : n <= 13 ? 22 : 20;
};

/** The runtime action that the highlighted line causes: what happened to the call stack between two steps. */
function runtimeAction(
  p: MFrame | undefined,
  f: MFrame,
  i: number,
): { kind: "push" | "pop" | "phase" | "run"; text: string } {
  const name = (e: EC | undefined) =>
    e ? (e.name === "Global" ? "Global EC" : `${e.name} EC`) : "";
  if (!p || i === 0) return { kind: "phase", text: `start: ${name(f.stack[0]) || "the script"}` };
  if (f.stack.length > p.stack.length) return { kind: "push", text: `PUSH ${name(f.stack[0])}` };
  if (f.stack.length < p.stack.length) return { kind: "pop", text: `POP ${name(p.stack[0])}` };
  const a = p.stack[0]?.ph;
  const b = f.stack[0]?.ph;
  if (a === "creation" && b === "execution")
    return { kind: "phase", text: "creation done → execution starts" };
  if (b === "creation") return { kind: "phase", text: "CREATE bindings (nothing runs yet)" };
  return { kind: "run", text: "EXECUTE it in " + name(f.stack[0]) };
}

/* ───────────── the machine: code + call stack (+ heap) with creation / execution phases ───────────── */

function EcCard({
  ec,
  prev,
  top,
  labels,
}: {
  ec: EC;
  prev: EC | undefined;
  top: boolean;
  labels: boolean;
}) {
  const phase = ec.ph;
  return (
    <div className={`d4-ec is-${ec.kind} ${top ? "is-top" : ""} ${phase ? `ph-${phase}` : ""}`}>
      <div className="d4-ec-head">
        {ec.name === "Global"
          ? labels
            ? "Global EC"
            : "Global"
          : labels
            ? `${ec.name} EC`
            : ec.name}
        {phase && <i>{phase === "creation" ? "① creation" : "② execution"}</i>}
      </div>
      <div className="d4-ec-vars">
        {ec.vars.map((v) => {
          const old = prev?.vars.find((p) => p.n === v.n);
          const changed = !old || old.v !== v.v;
          return (
            <div
              key={`${v.n}-${v.v}`}
              className={`d4-var st-${v.st ?? "val"} ${changed && prev ? "is-new" : ""}`}
            >
              <span>{v.n}</span>
              <b>{v.v}</b>
            </div>
          );
        })}
        {ec.vars.length === 0 && (
          <div className="d4-var st-empty">
            <span>{phase === "creation" ? "no bindings yet" : "empty"}</span>
          </div>
        )}
      </div>
      {(ec.this !== undefined || ec.outer !== undefined) && (
        <div className="d4-ec-meta">
          {ec.this !== undefined && (
            <span>
              this <b>{ec.this}</b>
            </span>
          )}
          {ec.outer !== undefined && (
            <span>
              outer <b>{ec.outer}</b>
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function Machine({
  sample,
  frames,
  heapTitle = "HEAP",
  codeWidth = 600,
  compact = false,
  labels = true,
  zoom = 1,
}: {
  sample: string;
  frames: readonly MFrame[];
  heapTitle?: string;
  codeWidth?: number;
  compact?: boolean;
  labels?: boolean;
  zoom?: number;
}) {
  const [i, setI] = useState(0);
  const f = frames[Math.min(i, frames.length - 1)] as MFrame;
  const p = i > 0 ? frames[i - 1] : undefined;
  const hasHeap = frames.some((x) => x.heap);
  const hasChain = frames.some((x) => x.chain);
  const hasPhase = frames.some((x) => x.stack.some((e) => e.ph));
  const code = (S[sample] ?? { code: "" }).code;
  const { lines, error } = splitOut(f.out ?? []);
  const topPhase = f.stack[0]?.ph;
  const gone =
    p && p.stack.length > f.stack.length ? p.stack.slice(0, p.stack.length - f.stack.length) : [];
  const act = runtimeAction(p, f, i);
  return (
    <div className="d2-col" style={{ gap: 10 }}>
      <div
        className={`d4-machine ${compact ? "is-compact" : ""} ${hasHeap ? "" : "no-heap"}`}
        style={{
          zoom,
          width: Math.floor(1690 / zoom),
          ["--mz" as string]: zoom,
          ["--cs" as string]: `${codeSize(code)}px`,
        }}
      >
        <div style={{ width: codeWidth, flex: "none" }} className="d2-col">
          <CodeView code={code} active={f.hot ? undefined : f.line} hot={f.hot ?? []} size="sm" />
          <div className={`d4-action is-${act.kind}`} key={`a${i}`}>
            <span>{f.hot ? "lines " + f.hot.join(", ") : `line ${f.line}`}</span>
            <i>→</i>
            <b>{act.text}</b>
          </div>
        </div>
        <div className="d4-stackcol">
          {hasPhase && (
            <div className="d4-phases">
              <span className={topPhase === "creation" ? "is-on is-c" : ""}>① Creation</span>
              <i>→</i>
              <span className={topPhase === "execution" ? "is-on is-e" : ""}>② Execution</span>
            </div>
          )}
          <div className="d4-colhead">
            CALL STACK <small>top ↑</small>
          </div>
          <div className={`d4-stack ${topPhase === "creation" ? "is-building" : ""}`}>
            {gone.map((e) => (
              <div key={`gone-${i}-${e.name}`} className="d4-leaving" aria-hidden="true">
                <EcCard ec={e} prev={undefined} top={false} labels={labels} />
              </div>
            ))}
            {f.stack.map((e, n) => (
              <EcCard
                key={`${e.name}-${f.stack.length - n}`}
                ec={e}
                prev={p?.stack.find((x) => x.name === e.name)}
                top={n === 0}
                labels={labels}
              />
            ))}
          </div>
        </div>
        {hasHeap && (
          <div className="d4-heapcol">
            <div className="d4-colhead">{heapTitle}</div>
            <div className="d4-heap">
              {(f.heap ?? []).map((h) => (
                <div key={h.id} className={`d4-obj is-${h.kind ?? "obj"} ${h.hl ? "is-hl" : ""}`}>
                  <b>{h.title}</b>
                  {h.rows?.map((r) => (
                    <div key={r} className="d4-obj-row">
                      {r}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="d4-sidecol">
          <Terminal lines={lines} error={error} />
          {hasChain && (
            <div className="d4-chain">
              <div className="d4-colhead">SCOPE CHAIN</div>
              {(f.chain ?? []).map((c, n) => (
                <span key={`${c}-${n}`} className="d4-link">
                  {c}
                </span>
              ))}
            </div>
          )}
        </div>
        {f.banner && (
          <div className="d4-banner" key={`b${i}`}>
            {f.banner}
          </div>
        )}
      </div>
      <p className="d1-note d4-cap" key={`n${i}`}>
        {f.note}
      </p>
      <StepBar index={i} last={frames.length - 1} onIndex={setI} autoMs={3600} />
    </div>
  );
}

export function SampleMachine({
  id,
  ...rest
}: {
  id: string;
  heapTitle?: string;
  codeWidth?: number;
  compact?: boolean;
  labels?: boolean;
  zoom?: number;
}) {
  return <Machine sample={id} frames={W[id] ?? []} {...rest} />;
}

export interface MTab {
  id: string;
  label: ReactNode;
  sample: string;
  caption?: ReactNode;
}

/** The same walkthrough for several variants: switch tabs, the machine restarts. */
export function MachineTabs({
  tabs,
  codeWidth = 560,
  zoom = 1,
}: {
  tabs: readonly MTab[];
  codeWidth?: number;
  zoom?: number;
}) {
  const [id, setId] = useState(tabs[0]?.id ?? "");
  const t = tabs.find((x) => x.id === id) ?? (tabs[0] as MTab);
  return (
    <div className="d2-col" style={{ gap: 10, paddingTop: 14 }}>
      <Seg
        label="variant"
        value={id}
        onChange={setId}
        options={tabs.map((x) => ({ id: x.id, label: x.label }))}
      />
      <Machine
        key={t.id}
        sample={t.sample}
        frames={W[t.sample] ?? []}
        codeWidth={codeWidth}
        zoom={zoom}
      />
    </div>
  );
}

/* ───────────── variants: same idea, several code samples (all really run in the tests) ───────────── */

export interface Variant {
  id: string;
  label: ReactNode;
  sample: string;
  caption: ReactNode;
}

export function Variants({
  items,
  codeWidth = 640,
}: {
  items: readonly Variant[];
  codeWidth?: number;
}) {
  const [id, setId] = useState(items[0]?.id ?? "");
  const [ran, setRan] = useState(false);
  const v = items.find((x) => x.id === id) ?? (items[0] as Variant);
  const s = S[v.sample] as { code: string; out: string[] };
  const { lines, error } = splitOut(s.out);
  return (
    <div className="d2-col" style={{ gap: 14 }}>
      <Seg
        label="variant"
        value={id}
        onChange={(x) => {
          setId(x);
          setRan(false);
        }}
        options={items.map((x) => ({ id: x.id, label: x.label }))}
      />
      <div className="d2-row" style={{ alignItems: "stretch", gap: 28, flexWrap: "nowrap" }}>
        <div style={{ width: codeWidth, flex: "none" }}>
          <CodeView code={s.code} size="sm" />
        </div>
        <div className="d2-col d2-grow" style={{ gap: 14 }} key={`${id}-${ran}`}>
          <Btn primary onClick={() => setRan(true)}>
            ▶ Run it
          </Btn>
          {ran ? (
            <Terminal lines={lines} error={error} />
          ) : (
            <Terminal lines={[]} empty="press Run" />
          )}
          <p className="d1-note d4-cap">{v.caption}</p>
        </div>
      </div>
    </div>
  );
}

/* ───────────── hot code ───────────── */

export function HotLab() {
  const [n, setN] = useState(0);
  const [auto, setAuto] = useState(false);
  const HOT = 6;
  useEffect(() => {
    if (!auto) return;
    if (n >= 12) {
      setAuto(false);
      return;
    }
    const t = setTimeout(() => setN((x) => x + 1), 450);
    return () => clearTimeout(t);
  }, [auto, n]);
  const hot = n >= HOT;
  return (
    <div className="d2-col" style={{ gap: 14 }}>
      <Z z={1.25}>
        <div className="d2-row" style={{ gap: 28, flexWrap: "nowrap", alignItems: "stretch" }}>
          <div style={{ width: 600, flex: "none" }}>
            <CodeView
              size="sm"
              code={`function add(a, b) {\n  return a + b;\n}\n\nfor (var i = 0; i < 12; i++) {\n  add(i, 1);\n}`}
              active={n === 0 ? undefined : 6}
            />
          </div>
          <div className="d2-col d2-grow" style={{ gap: 12 }}>
            <div className={`d4-heat ${hot ? "is-hot" : ""}`}>
              <span>profiler: add() called</span>
              <b>{n}×</b>
              <div className="d4-heat-bar">
                <i style={{ width: `${Math.min(100, (n / HOT) * 100)}%` }} />
                <u style={{ left: "100%" }}>hot</u>
              </div>
              <em>
                {hot
                  ? "🔥 add() is HOT: the engine recompiles it into optimized machine code"
                  : n === 0
                    ? "press Run: the engine starts with the quick-to-start version"
                    : "counting calls… still running as plain bytecode"}
              </em>
            </div>
            <div className="d4-costs">
              {Array.from({ length: Math.min(n, 12) }, (_, k) => (
                <i
                  key={k}
                  className={k >= HOT ? "is-fast" : ""}
                  title={k >= HOT ? "optimized" : "bytecode"}
                />
              ))}
            </div>
            <div className="d4-key">
              <span className="k-slow">■ bytecode call: slower</span>
              <span className="k-fast">■ optimized call: much faster</span>
            </div>
          </div>
        </div>
      </Z>
      <p className="d1-note d4-cap">
        {hot
          ? "Optimized code relies on assumptions (here: a and b are always numbers). If an assumption breaks, the engine throws the fast version away and falls back."
          : "Code that runs again and again is worth the extra work of optimizing. Code that runs once is not."}
      </p>
      <div className="d2-row">
        <Btn
          primary
          onClick={() => {
            setN(0);
            setAuto(true);
          }}
        >
          ▶ Run the loop
        </Btn>
        <Btn
          onClick={() => {
            setAuto(false);
            setN(0);
          }}
        >
          Reset
        </Btn>
      </div>
    </div>
  );
}
