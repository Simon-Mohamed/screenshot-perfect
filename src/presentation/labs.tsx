import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Lock, Play, RotateCcw, Unlock } from "lucide-react";
import {
  CART_OPS,
  HEROES,
  MONTHS,
  STAFF,
  WEEKDAYS,
  addDays,
  applyLockOp,
  formatValue,
  isIdentifier,
  makeCart,
  makeProfile,
  monthGrid,
  parsePage,
  readPath,
  rollPipeline,
  roundValues,
  runAttack,
  runContext,
  runSelect,
  runTraverse,
  startDate,
  treeRows,
  type Cart,
  type CtxMethod,
  type HeroKey,
  type LockMode,
  type LockOp,
  type SelectMethod,
  type StaffKey,
  type TraverseProp,
} from "./lab-logic";

/**
 * Interactive, animated teaching labs. Each one is a thin view over lab-logic.ts, which runs real
 * JavaScript. Motion is CSS only, so print/PDF shows the final state.
 */

const swallowKeys = (e: React.KeyboardEvent) => {
  // Space/Enter on a lab button must not also advance the slide.
  if (e.key === " " || e.key === "Enter") e.stopPropagation();
};

export function Lab({
  title,
  tight = false,
  children,
}: {
  title: string;
  tight?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`ls-lab ${tight ? "is-tight" : ""}`} onKeyDown={swallowKeys}>
      <span className="ls-lab-tag">Try it · {title}</span>
      {children}
    </div>
  );
}

function Btn({
  on = false,
  children,
  ...rest
}: { on?: boolean; children: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={`ls-btn ${on ? "is-on" : ""}`} {...rest}>
      {children}
    </button>
  );
}

// ───────────── object as a container
const showKey = (k: string) => (isIdentifier(k) ? k : `"${k}"`);

export function ObjectCard({
  name,
  data,
  lock = "normal",
  flash,
  ghost,
  highlight,
  shake = false,
  onShakeEnd,
}: {
  name: string;
  data: Record<string, unknown>;
  lock?: LockMode;
  flash?: { key: string; type: string; n: number } | null;
  ghost?: { key: string; value: unknown } | null;
  highlight?: string | null;
  shake?: boolean;
  onShakeEnd?: () => void;
}) {
  return (
    <div
      className={`ls-ocard ${lock !== "normal" ? `is-${lock}` : ""} ${shake ? "is-shake" : ""}`}
      onAnimationEnd={(e) => e.target === e.currentTarget && onShakeEnd?.()}
    >
      <div className="ls-ocard-head">
        <code>
          var {name} = {"{"}
        </code>
        <span className="ls-lockbadge">
          {lock === "normal" ? <Unlock size={22} /> : <Lock size={22} />}
          {lock === "normal" ? "open" : lock === "seal" ? "sealed" : "frozen"}
        </span>
      </div>
      <div className="ls-orows">
        {Object.entries(data).map(([k, v], i) => {
          const f = flash?.key === k ? flash : null;
          return (
            <div
              key={`${k}-${f?.n ?? 0}`}
              className={`ls-orow ${f ? `is-${f.type}` : ""} ${highlight === k ? "is-hl" : ""}`}
              style={{ ["--d" as string]: `${i * 70}ms` }}
            >
              <span className="ls-ok">{showKey(k)}</span>
              <span className="ls-ov">{formatValue(v)}</span>
              {lock === "freeze" && <Lock size={20} className="ls-rowlock" />}
            </div>
          );
        })}
        {ghost && (
          <div className="ls-orow is-ghost" key={`ghost-${ghost.key}`}>
            <span className="ls-ok">{showKey(ghost.key)}</span>
            <span className="ls-ov">{formatValue(ghost.value)}</span>
          </div>
        )}
      </div>
      <code>{"}"}</code>
    </div>
  );
}

/** Static animated card: properties slide in one by one. */
export function ObjectIntro() {
  return <ObjectCard name="cart" data={makeCart()} />;
}

// ───────────── add / edit / delete, and freeze / seal
export function ObjectLab({ scenario }: { scenario: "cart" | "profile" }) {
  const [mode, setMode] = useState<LockMode>("normal");
  const [, setVersion] = useState(0);
  const [flash, setFlash] = useState<{ key: string; type: string; n: number } | null>(null);
  const [ghost, setGhost] = useState<{ key: string; value: unknown } | null>(null);
  const [shake, setShake] = useState(false);
  const [log, setLog] = useState<{ code: string; ok: boolean }[]>([]);
  const build = (m: LockMode): Cart => (scenario === "profile" ? makeProfile(m) : makeCart());
  const [obj, setObj] = useState<Cart>(() => build("normal"));
  const name = scenario === "profile" ? "profile" : "cart";

  const reset = (m: LockMode = mode) => {
    setMode(m);
    setObj(build(m));
    setFlash(null);
    setGhost(null);
    setLog([]);
  };

  const finish = (code: string, ok: boolean, key: string, type: string, removed?: unknown) => {
    setLog((l) => [{ code, ok }, ...l].slice(0, 3));
    setVersion((v) => v + 1);
    if (ok) {
      setFlash(type === "remove" ? null : { key, type, n: Date.now() });
      setGhost(type === "remove" ? { key, value: removed } : null);
    } else {
      setShake(true);
    }
  };

  const profileOp = (op: LockOp, label: string, key: string) => (
    <Btn
      key={op}
      onClick={() => {
        const removed = obj[key];
        const r = applyLockOp(obj, op);
        finish(r.code, r.changed, key, op, removed);
      }}
    >
      {label}
    </Btn>
  );

  return (
    <Lab title={scenario === "profile" ? "lock a user profile" : "change the shopping cart"}>
      <div className="ls-lab-grid">
        <ObjectCard
          name={name}
          data={obj}
          lock={mode}
          flash={flash}
          ghost={ghost}
          shake={shake}
          onShakeEnd={() => setShake(false)}
        />
        <div className="ls-lab-side ls-lab-controls">
          {scenario === "profile" && (
            <div className="ls-btnrow">
              {(["normal", "seal", "freeze"] as const).map((m) => (
                <Btn key={m} on={mode === m} onClick={() => reset(m)}>
                  {m === "normal" ? "normal" : m === "seal" ? "Object.seal" : "Object.freeze"}
                </Btn>
              ))}
            </div>
          )}
          <div className="ls-btnrow">
            {scenario === "profile" ? (
              <>
                {profileOp("add", "Add email", "email")}
                {profileOp("edit", "Edit plan", "plan")}
                {profileOp("remove", "Delete posts", "posts")}
              </>
            ) : (
              CART_OPS.map((op) => (
                <Btn
                  key={op.id}
                  onClick={() => {
                    const removed = obj[op.key];
                    const before = JSON.stringify(obj);
                    op.run(obj);
                    finish(op.code, JSON.stringify(obj) !== before, op.key, op.id, removed);
                  }}
                >
                  {op.label}
                </Btn>
              ))
            )}
            <Btn onClick={() => reset()} aria-label="Reset">
              <RotateCcw size={22} />
            </Btn>
          </div>
          <div className="ls-log" aria-live="polite">
            {log.length === 0 && (
              <span className="ls-muted">
                Press a button. The result is what JavaScript really does.
              </span>
            )}
            {log.map((l, i) => (
              <div key={`${l.code}-${i}`} className={l.ok ? "is-ok" : "is-no"}>
                <b>{l.ok ? "✓ changed" : "✗ blocked"}</b>
                <code>{l.code}</code>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Lab>
  );
}

// ───────────── reading values: dot, bracket, variable
const ACCESS_OBJ = {
  owner: "Mona",
  total: 40,
  "gift note": "Happy day",
  address: { city: "Cairo" },
};
const ACCESS_KEYS = ["owner", "total", "gift note", "address.city"];

export function AccessLab() {
  const [key, setKey] = useState("total");
  const [how, setHow] = useState<"dot" | "bracket" | "variable">("dot");
  const top = key.split(".")[0] ?? key;
  const dotOk = key.split(".").every(isIdentifier);
  let code = "";
  let result: string;
  let bad = false;
  if (how === "dot") {
    code = `cart.${key}`;
    bad = !dotOk;
    result = bad
      ? "SyntaxError: a space can't follow a dot"
      : formatValue(readPath(ACCESS_OBJ, key));
  } else if (how === "bracket") {
    code = `cart${key
      .split(".")
      .map((k) => `["${k}"]`)
      .join("")}`;
    result = formatValue(readPath(ACCESS_OBJ, key));
  } else {
    code = `var field = "${top}";  cart[field]`;
    result = formatValue(readPath(ACCESS_OBJ, top));
  }
  const wrong = how === "variable" ? "cart.field → undefined" : null;
  return (
    <Lab title="reading values">
      <div className="ls-lab-grid">
        <ObjectCard name="cart" data={ACCESS_OBJ} highlight={bad ? null : top} />
        <div className="ls-lab-side ls-lab-controls">
          <div className="ls-btnrow">
            {(["dot", "bracket", "variable"] as const).map((h) => (
              <Btn key={h} on={how === h} onClick={() => setHow(h)}>
                {h}
              </Btn>
            ))}
          </div>
          <div className="ls-btnrow">
            {ACCESS_KEYS.map((k) => (
              <Btn
                key={k}
                on={key === k}
                onClick={() => setKey(k)}
                disabled={how === "variable" && k.includes(".")}
              >
                {k}
              </Btn>
            ))}
          </div>
          <div className={`ls-result ${bad ? "is-no" : "is-ok"}`} key={`${how}-${key}`}>
            <code>{code}</code>
            <span className="ls-arrow">→</span>
            <b>{result}</b>
          </div>
          {wrong && (
            <div className="ls-muted ls-small">
              <code>{wrong}</code>, because <code>field</code> is not a key of cart.
            </div>
          )}
        </div>
      </div>
    </Lab>
  );
}

// ───────────── reference vs copy
export function CopyLab() {
  const [how, setHow] = useState<"ref" | "clone">("ref");
  const [resets, setResets] = useState(0);
  const [changed, setChanged] = useState(false);
  const makePair = (h: "ref" | "clone") => {
    const a: Cart = { owner: "Mona", total: 40 };
    return { a, b: h === "ref" ? a : (structuredClone(a) as Cart) };
  };
  const [pair, setPair] = useState(() => makePair("ref"));
  const set = (h: "ref" | "clone") => {
    setHow(h);
    setPair(makePair(h));
    setResets((n) => n + 1);
    setChanged(false);
  };
  return (
    <Lab title="one object or two?">
      <div className="ls-btnrow ls-lab-controls">
        <Btn on={how === "ref"} onClick={() => set("ref")}>
          var backup = cart
        </Btn>
        <Btn on={how === "clone"} onClick={() => set("clone")}>
          var backup = structuredClone(cart)
        </Btn>
      </div>
      <div className={`ls-copy is-${how}`} key={`${how}-${resets}`}>
        <span className="ls-var" style={{ gridRow: 1 }}>
          <small>cart</small>→
        </span>
        <span className="ls-ptr" style={{ gridRow: 1 }}>
          →
        </span>
        <div className="ls-box" style={{ gridRow: how === "ref" ? "1 / span 2" : 1 }}>
          <small>{how === "ref" ? "one object" : "original"}</small>
          {formatValue(pair.a)}
        </div>
        <span className="ls-var" style={{ gridRow: 2 }}>
          <small>backup</small>→
        </span>
        <span className="ls-ptr" style={{ gridRow: 2 }}>
          →
        </span>
        {how === "clone" && (
          <div className="ls-box is-copy" style={{ gridRow: 2 }}>
            <small>a separate copy</small>
            {formatValue(pair.b)}
          </div>
        )}
      </div>
      <div className="ls-btnrow ls-lab-controls">
        <Btn
          onClick={() => {
            pair.b["total"] = 0;
            setChanged(true);
          }}
        >
          backup.total = 0
        </Btn>
        <Btn onClick={() => set(how)} aria-label="Reset">
          <RotateCcw size={22} />
        </Btn>
        {changed && (
          <span className="ls-result is-ok">
            <code>cart.total</code>
            <span className="ls-arrow">→</span>
            <b>{String(pair.a["total"])}</b>
          </span>
        )}
      </div>
    </Lab>
  );
}

// ───────────── what `new` does
export function NewSteps() {
  const [run, setRun] = useState(0);
  return (
    <Lab title="what new does">
      <div className="ls-newsteps" key={run}>
        <ol>
          <li style={{ ["--d" as string]: "0.2s" }}>
            <b>1</b> <code>new</code> creates an empty object
          </li>
          <li style={{ ["--d" as string]: "1.1s" }}>
            <b>2</b> <code>this</code> points to it
          </li>
          <li style={{ ["--d" as string]: "2.0s" }}>
            <b>3</b> the constructor fills it in
          </li>
          <li style={{ ["--d" as string]: "3.2s" }}>
            <b>4</b> it is returned to <code>car1</code>
          </li>
        </ol>
        <div className="ls-newbox">
          <span className="ls-thistag" style={{ ["--d" as string]: "1.1s" }}>
            this
          </span>
          <div className="ls-ocard ls-ocard-mini">
            <code>{"{"}</code>
            <div className="ls-orow ls-late" style={{ ["--d" as string]: "2.2s" }}>
              <span className="ls-ok">brand</span>
              <span className="ls-ov">"Kia"</span>
            </div>
            <div className="ls-orow ls-late" style={{ ["--d" as string]: "2.6s" }}>
              <span className="ls-ok">year</span>
              <span className="ls-ov">2020</span>
            </div>
            <code>{"}"}</code>
          </div>
          <span className="ls-vartag" style={{ ["--d" as string]: "3.2s" }}>
            car1
          </span>
        </div>
      </div>
      <div className="ls-btnrow ls-lab-controls">
        <Btn onClick={() => setRun((n) => n + 1)}>
          <Play size={22} /> Replay
        </Btn>
      </div>
    </Lab>
  );
}

// ───────────── this: one function, different callers
export function ThisLab() {
  const [who, setWho] = useState<HeroKey>("knight");
  const [detached, setDetached] = useState(false);
  const r = runAttack(who, detached);
  return (
    <Lab title="who is this?">
      <div className="ls-lab-controls">
        <div className="ls-btnrow">
          {(Object.keys(HEROES) as HeroKey[]).map((h) => (
            <Btn key={h} on={who === h} onClick={() => setWho(h)}>
              {HEROES[h].hero}
            </Btn>
          ))}
          <span className="ls-sep" />
          <Btn on={!detached} onClick={() => setDetached(false)}>
            method call
          </Btn>
          <Btn on={detached} onClick={() => setDetached(true)}>
            detached call
          </Btn>
        </div>
      </div>
      <div className="ls-ctx" key={`${who}-${detached}`}>
        <div className="ls-ctx-who">
          <div className={`ls-hero ${detached ? "is-dim" : ""}`}>
            <b>{HEROES[who].hero}</b>
            <span>hero: "{HEROES[who].hero}"</span>
            <span>weapon: "{HEROES[who].weapon}"</span>
          </div>
        </div>
        <span className={`ls-fly ${detached ? "is-cut" : ""}`}>{detached ? "✕" : "→"}</span>
        <div className="ls-fn">
          <code>function attack()</code>
          <div className={`ls-slot ${detached ? "is-empty" : ""}`}>
            <small>this</small>
            <span className="ls-chipfly">{detached ? "global object" : HEROES[who].hero}</span>
          </div>
        </div>
      </div>
      <div className={`ls-result ${detached ? "is-no" : "is-ok"}`} key={`r-${who}-${detached}`}>
        <code>{r.code}</code>
        <span className="ls-arrow">→</span>
        <b>{r.result}</b>
      </div>
    </Lab>
  );
}

// ───────────── call / apply / bind: salary calculator
export function ContextLab() {
  const [who, setWho] = useState<StaffKey>("ahmed");
  const [method, setMethod] = useState<CtxMethod>("call");
  const [bonus, setBonus] = useState(500);
  const [tax, setTax] = useState(200);
  const [later, setLater] = useState<string | null>(null);
  const r = useMemo(() => runContext(method, who, bonus, tax), [method, who, bonus, tax]);
  const person = STAFF[who];
  const num = (v: string) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  return (
    <Lab title="salary calculator">
      <div className="ls-lab-controls">
        <div className="ls-btnrow">
          {(Object.keys(STAFF) as StaffKey[]).map((k) => (
            <Btn
              key={k}
              on={who === k}
              onClick={() => {
                setWho(k);
                setLater(null);
              }}
            >
              {STAFF[k].name}
            </Btn>
          ))}
          <span className="ls-sep" />
          {(["method", "call", "apply", "bind"] as const).map((m) => (
            <Btn
              key={m}
              on={method === m}
              onClick={() => {
                setMethod(m);
                setLater(null);
              }}
            >
              {m === "method" ? "own method" : m}
            </Btn>
          ))}
        </div>
        <div className="ls-btnrow">
          <label className="ls-field">
            bonus{" "}
            <input
              type="number"
              value={bonus}
              onChange={(e) => {
                setBonus(num(e.target.value));
                setLater(null);
              }}
            />
          </label>
          <label className="ls-field">
            tax{" "}
            <input
              type="number"
              value={tax}
              onChange={(e) => {
                setTax(num(e.target.value));
                setLater(null);
              }}
            />
          </label>
        </div>
      </div>
      <div className="ls-ctx" key={`${who}-${method}`}>
        <div className="ls-ctx-who">
          <div className="ls-hero">
            <b>{person.name}</b>
            <span>base: {person.base}</span>
          </div>
        </div>
        <span className="ls-fly">{method === "apply" ? "[ ]→" : "→"}</span>
        <div className="ls-fn">
          <code>netSalary(bonus, tax)</code>
          <div className="ls-slot">
            <small>this</small>
            <span className="ls-chipfly">{person.name}</span>
          </div>
          <div className="ls-slot is-args">
            <small>bonus · tax</small>
            <span className="ls-chipfly">
              {bonus} · {tax}
            </span>
          </div>
        </div>
      </div>
      <div className="ls-result is-ok" key={`${method}-${who}-${bonus}-${tax}`}>
        <code>{r.code}</code>
        <span className="ls-arrow">→</span>
        <b>{r.value === "function" ? "a new function (not run yet)" : r.value}</b>
        {r.later && (
          <Btn onClick={() => setLater(r.later?.() ?? null)}>
            <Play size={20} /> run it
          </Btn>
        )}
        {later && <b className="ls-later">→ {later}</b>}
      </div>
    </Lab>
  );
}

// ───────────── Math: rounding number line
export function RoundLab() {
  const [x, setX] = useState(3.4);
  const v = roundValues(x);
  const min = -6;
  const max = 6;
  const pos = (n: number) => ((n - min) / (max - min)) * 100;
  const tags: [string, number, string][] = [
    ["floor", v.floor, "is-floor"],
    ["ceil", v.ceil, "is-ceil"],
    ["round", v.round, "is-round"],
    ["trunc", v.trunc, "is-trunc"],
  ];
  return (
    <Lab title="the number line">
      <div className="ls-numline">
        <div className="ls-line" />
        {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((n) => (
          <span className="ls-tick" key={n} style={{ left: `${pos(n)}%` }}>
            <i />
            <em>{n}</em>
          </span>
        ))}
        {tags.map(([name, val, cls], i) => (
          <span
            className={`ls-landing ${cls}`}
            key={name}
            style={{ left: `${pos(val)}%`, ["--i" as string]: i }}
          >
            {name} {val}
          </span>
        ))}
        <span className="ls-x" style={{ left: `${pos(x)}%` }} />
      </div>
      <div className="ls-btnrow ls-lab-controls ls-slider">
        <b className="ls-xval">x = {x.toFixed(1)}</b>
        <input
          type="range"
          min={min}
          max={max}
          step={0.1}
          value={x}
          onChange={(e) => setX(Number(e.target.value))}
          aria-label="x"
        />
        {[3.4, 3.5, -3.1, -3.5].map((n) => (
          <Btn key={n} onClick={() => setX(n)}>
            {n}
          </Btn>
        ))}
      </div>
    </Lab>
  );
}

// ───────────── Math.random: dice
const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

export function RandomLab() {
  const [rolls, setRolls] = useState<number[]>([]);
  const [last, setLast] = useState<ReturnType<typeof rollPipeline> | null>(null);
  const [n, setN] = useState(0);
  const roll = (times: number) => {
    const made = Array.from({ length: times }, () => rollPipeline(Math.random()));
    const final = made[made.length - 1];
    if (final) setLast(final);
    setRolls((r) => [...r, ...made.map((m) => m.roll)].slice(-300));
    setN((k) => k + 1);
  };
  const counts = [1, 2, 3, 4, 5, 6].map((f) => rolls.filter((r) => r === f).length);
  const peak = Math.max(1, ...counts);
  const face = last?.roll ?? 1;
  return (
    <Lab title="Math.random() dice">
      <div className="ls-dice-row">
        <div className="ls-die" key={n}>
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} className={PIPS[face]?.includes(i) ? "pip" : ""} />
          ))}
        </div>
        <div className="ls-pipeline">
          <div className="ls-step">
            <small>Math.random()</small>
            <b>{last ? last.r.toFixed(4) : "0.xxxx"}</b>
          </div>
          <span className="ls-arrow">× 6</span>
          <div className="ls-step">
            <small>scaled</small>
            <b>{last ? last.scaled.toFixed(3) : "…"}</b>
          </div>
          <span className="ls-arrow">floor</span>
          <div className="ls-step">
            <small>0 … 5</small>
            <b>{last ? last.floor : "…"}</b>
          </div>
          <span className="ls-arrow">+ 1</span>
          <div className="ls-step is-final">
            <small>roll</small>
            <b>{last ? last.roll : "…"}</b>
          </div>
        </div>
      </div>
      <div className="ls-bars">
        {counts.map((c, i) => (
          <div className="ls-bar" key={i}>
            <i style={{ height: `${(c / peak) * 100}%` }} />
            <b>{i + 1}</b>
            <em>{c}</em>
          </div>
        ))}
      </div>
      <div className="ls-btnrow ls-lab-controls">
        <Btn onClick={() => roll(1)}>Roll once</Btn>
        <Btn onClick={() => roll(60)}>Roll 60 times</Btn>
        <Btn
          onClick={() => {
            setRolls([]);
            setLast(null);
          }}
          aria-label="Reset"
        >
          <RotateCcw size={22} />
        </Btn>
      </div>
    </Lab>
  );
}

// ───────────── Date: calendar and timestamp
export function DateLab() {
  const [d, setD] = useState(startDate);
  const [last, setLast] = useState<string | null>(null);
  const move = (days: number) => {
    setD((cur) => addDays(cur, days));
    setLast(`d.setDate(d.getDate() ${days < 0 ? "-" : "+"} ${Math.abs(days)})`);
  };
  const weeks = monthGrid(d);
  return (
    <Lab title="calendar and timestamp">
      <div className="ls-lab-grid is-date">
        <div className="ls-cal">
          <div className="ls-cal-head">
            {MONTHS[d.getMonth()]} {d.getFullYear()} <small>getMonth() = {d.getMonth()}</small>
          </div>
          <div className="ls-cal-grid">
            {WEEKDAYS.map((w, i) => (
              <span className="ls-cal-wd" key={w}>
                {w}
                <em>{i}</em>
              </span>
            ))}
            {weeks.flat().map((n, i) => (
              <span
                key={`${d.getMonth()}-${i}`}
                className={`ls-cal-day ${n === d.getDate() ? "is-sel" : ""} ${n ? "" : "is-blank"}`}
              >
                {n ?? ""}
              </span>
            ))}
          </div>
        </div>
        <div className="ls-lab-side">
          <div className="ls-kv">
            <span>getFullYear()</span>
            <b>{d.getFullYear()}</b>
          </div>
          <div className="ls-kv">
            <span>getMonth()</span>
            <b>{d.getMonth()}</b>
          </div>
          <div className="ls-kv">
            <span>getDate()</span>
            <b>{d.getDate()}</b>
          </div>
          <div className="ls-kv">
            <span>getDay()</span>
            <b>
              {d.getDay()} · {WEEKDAYS[d.getDay()]}
            </b>
          </div>
          <div className="ls-kv is-stamp">
            <span>getTime()</span>
            <b>{d.getTime()}</b>
          </div>
          <div className="ls-btnrow ls-lab-controls">
            <Btn onClick={() => move(-1)}>−1 day</Btn>
            <Btn onClick={() => move(1)}>+1 day</Btn>
            <Btn onClick={() => move(25)}>+25 days</Btn>
            <Btn
              onClick={() => {
                setD(startDate());
                setLast(null);
              }}
              aria-label="Reset"
            >
              <RotateCcw size={22} />
            </Btn>
          </div>
          {last && (
            <div className="ls-result is-ok">
              <code>{last}</code>
            </div>
          )}
        </div>
      </div>
    </Lab>
  );
}

// ───────────── DOM: a tiny browser window rendering the same page the demos use
function Page({
  html,
  current,
  hits,
  onPick,
}: {
  html: string;
  current?: number | null;
  hits: number[];
  onPick?: (i: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const els = Array.from(ref.current?.querySelectorAll("*") ?? []);
    els.forEach((el, i) => {
      el.classList.toggle("is-hit", hits.includes(i));
      el.classList.toggle("is-current", current === i);
    });
  }, [hits, current, html]);
  return (
    <div className="ls-browser">
      <div className="ls-browser-bar">
        <i />
        <i />
        <i />
        <span>menu.html</span>
      </div>
      <div
        className="ls-page"
        ref={ref}
        dangerouslySetInnerHTML={{ __html: html }}
        onClick={(e) => {
          e.preventDefault();
          if (!onPick || !ref.current) return;
          const all = Array.from(ref.current.querySelectorAll("*"));
          const hit = (e.target as HTMLElement).closest("*");
          const i = hit ? all.indexOf(hit) : -1;
          if (i >= 0) onPick(i);
        }}
      />
    </div>
  );
}

const SELECT_ARGS: Record<SelectMethod, string[]> = {
  getElementById: ["title", "menu", "nope"],
  getElementsByClassName: ["item", "special", "nope"],
  getElementsByTagName: ["li", "a", "input"],
  getElementsByName: ["size"],
  querySelector: ["#title", ".item", ".item.special", ".nope"],
  querySelectorAll: [".item", "li", "input", "label"],
};

/** Parses the page on the client only: DOMParser does not exist during server rendering. */
function usePage(html: string): Document | null {
  const [doc, setDoc] = useState<Document | null>(null);
  useEffect(() => {
    setDoc(parsePage(html));
  }, [html]);
  return doc;
}

const EMPTY_SELECT = { code: "", returns: "…", hits: [] as number[], error: undefined };

export function DomSelectLab({ html }: { html: string }) {
  const doc = usePage(html);
  const [method, setMethod] = useState<SelectMethod>("querySelectorAll");
  const [arg, setArg] = useState(".item");
  const r = doc
    ? runSelect(doc, method, arg)
    : { ...EMPTY_SELECT, code: `document.${method}("${arg}")` };
  return (
    <Lab tight title="select elements">
      <div className="ls-lab-grid">
        <Page html={html} hits={r.hits} />
        <div className="ls-lab-side ls-lab-controls">
          <label className="ls-field">
            method
            <select
              value={method}
              onChange={(e) => {
                const m = e.target.value as SelectMethod;
                setMethod(m);
                setArg(SELECT_ARGS[m][0] ?? "");
              }}
            >
              {(Object.keys(SELECT_ARGS) as SelectMethod[]).map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <div className="ls-btnrow">
            {SELECT_ARGS[method].map((a) => (
              <Btn key={a} on={arg === a} onClick={() => setArg(a)}>
                {a}
              </Btn>
            ))}
          </div>
          <label className="ls-field">
            or type <input type="text" value={arg} onChange={(e) => setArg(e.target.value)} />
          </label>
          <div className={`ls-result ${r.error ? "is-no" : "is-ok"}`} key={`${method}-${arg}`}>
            <code>{r.code}</code>
            <span className="ls-arrow">→</span>
            <b>{r.error ?? r.returns}</b>
          </div>
          <div className="ls-muted ls-small">{r.hits.length} highlighted in the page</div>
        </div>
      </div>
    </Lab>
  );
}

const TRAVERSE: TraverseProp[] = [
  "parentNode",
  "previousElementSibling",
  "nextElementSibling",
  "firstChild",
  "firstElementChild",
  "lastChild",
  "lastElementChild",
  "childNodes",
  "children",
  "childElementCount",
];

export function DomTraverseLab({ html }: { html: string }) {
  const doc = usePage(html);
  const menuIndex = useMemo(
    () => (doc ? Array.from(doc.body.querySelectorAll("*")).findIndex((e) => e.id === "menu") : -1),
    [doc],
  );
  const [picked, setCurrent] = useState<number | null>(null);
  const current = picked ?? menuIndex;
  const [prop, setProp] = useState<TraverseProp>("firstChild");
  const r =
    doc && current >= 0
      ? runTraverse(doc, current, prop)
      : { code: `current.${prop}`, hits: [] as number[], nodes: [] as string[], value: undefined };
  const all = doc ? Array.from(doc.body.querySelectorAll("*")) : [];
  return (
    <Lab tight title="walk the tree">
      <div className="ls-lab-grid">
        <Page html={html} hits={r.hits} current={current} onPick={setCurrent} />
        <div className="ls-lab-side ls-lab-controls">
          <div className="ls-muted ls-small">
            Click an element in the page, then pick a property. Current:{" "}
            <code>
              {all[current]?.nodeName.toLowerCase()}
              {all[current]?.id ? `#${all[current]?.id}` : ""}
            </code>
          </div>
          <div className="ls-btnrow">
            {TRAVERSE.map((p) => (
              <Btn key={p} on={prop === p} onClick={() => setProp(p)}>
                {p}
              </Btn>
            ))}
          </div>
          <div className="ls-result is-ok" key={`${current}-${prop}`}>
            <code>{r.code}</code>
            <span className="ls-arrow">→</span>
            {r.value ? (
              <b>{r.value}</b>
            ) : (
              <span className="ls-nodes">
                {r.nodes.map((n, i) => (
                  <i
                    key={i}
                    className={
                      n.startsWith("#text") ? "is-text" : n === "null" ? "is-null" : "is-el"
                    }
                  >
                    {n}
                  </i>
                ))}
              </span>
            )}
          </div>
        </div>
      </div>
    </Lab>
  );
}

/** The page as a tree, including the invisible whitespace text nodes. Rows appear one by one. */
export function DomTree({ html }: { html: string }) {
  const [rows, setRows] = useState<ReturnType<typeof treeRows>>([]);
  useEffect(() => {
    setRows(treeRows(html));
  }, [html]);
  return (
    <div className="ls-domtree">
      {rows.map((r, i) => (
        <div
          key={i}
          className={`ls-dnode is-${r.kind}`}
          style={{ marginLeft: r.depth * 34, ["--d" as string]: `${i * 90}ms` }}
        >
          {r.label}
        </div>
      ))}
    </div>
  );
}
