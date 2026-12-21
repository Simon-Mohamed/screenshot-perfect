import type { ReactNode } from "react";
import { Terminal } from "./day-1-ui";
import { show } from "./day-2-run";
import type { Frame } from "./day-2-walk";
import "./day-2.css";
import "./day-3.css";

/* ───────── object memory: variables on the left, objects (with their arrows) on the right ───────── */

const HUES = [18, 215, 150, 285, 340];
const hue = (id: number) => `hsl(${HUES[id % HUES.length]} 70% 42%)`;

interface ObjView {
  id: number;
  entries: { key: string; value: unknown; ref?: number }[];
  lock?: "frozen" | "sealed";
}
interface ScopeView {
  title: string;
  vars: { name: string; value: unknown; ref?: number }[];
}

/** Gives every object an id the first time it is seen and turns live objects into plain pictures. */
export class Recorder {
  private ids = new Map<object, number>();
  private idOf(o: object): number {
    let id = this.ids.get(o);
    if (id === undefined) {
      id = this.ids.size + 1;
      this.ids.set(o, id);
    }
    return id;
  }
  snap(
    scopes: readonly { title: string; vars: Record<string, unknown> }[],
    out?: readonly string[],
  ): ReactNode {
    const objs = new Map<number, ObjView>();
    const visit = (o: object) => {
      const id = this.idOf(o);
      if (objs.has(id)) return id;
      const view: ObjView = { id, entries: [] };
      objs.set(id, view);
      if (Object.isFrozen(o) && Object.keys(o).length > 0) view.lock = "frozen";
      else if (Object.isSealed(o) && Object.keys(o).length > 0) view.lock = "sealed";
      for (const [key, value] of Object.entries(o)) {
        if (typeof value === "object" && value !== null) {
          view.entries.push({ key, value, ref: visit(value) });
        } else view.entries.push({ key, value });
      }
      return id;
    };
    const sv: ScopeView[] = scopes.map((s) => ({
      title: s.title,
      vars: Object.entries(s.vars).map(([name, value]) =>
        typeof value === "object" && value !== null
          ? { name, value, ref: visit(value) }
          : { name, value },
      ),
    }));
    const list = [...objs.values()].sort((a, b) => a.id - b.id);
    return <ObjMem scopes={sv} objs={list} {...(out ? { out } : {})} />;
  }
}

function ObjMem({
  scopes,
  objs,
  out,
}: {
  scopes: ScopeView[];
  objs: ObjView[];
  out?: readonly string[];
}) {
  return (
    <div className="d2-col" style={{ gap: 10 }}>
      <div className="d2-row" style={{ alignItems: "flex-start", gap: 18 }}>
        <div className="d2-col" style={{ gap: 10, minWidth: 300 }}>
          {scopes.map((s) => (
            <div key={s.title} className="d2-scope">
              <span className="d1-cap">{s.title}</span>
              {s.vars.map((v) => (
                <div key={v.name} className="d2-var">
                  <code className="d2-var-name">{v.name}</code>
                  <code
                    className="d2-var-val"
                    style={
                      v.ref !== undefined
                        ? { background: hue(v.ref), color: "#fff", borderColor: hue(v.ref) }
                        : {}
                    }
                  >
                    {v.ref !== undefined ? `→ #${v.ref}` : show(v.value, false)}
                  </code>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="d2-col" style={{ gap: 10 }}>
          {objs.map((o) => (
            <div key={o.id} className="d3-obj" style={{ borderColor: hue(o.id) }}>
              <span className="d1-cap" style={{ color: hue(o.id) }}>
                #{o.id} object
              </span>
              {o.entries.map((e) => (
                <div key={e.key} className="d3-kv">
                  <code className="is-key">{e.key}:</code>
                  <code
                    key={e.ref !== undefined ? `r${e.ref}` : show(e.value, false)}
                    style={e.ref !== undefined ? { color: hue(e.ref) } : {}}
                  >
                    {e.ref !== undefined ? `→ #${e.ref}` : show(e.value, false)}
                  </code>
                </div>
              ))}
              {o.lock && <span className="d3-lock">🔒 {o.lock}</span>}
            </div>
          ))}
        </div>
      </div>
      {out && out.length > 0 && <Terminal lines={out} />}
    </div>
  );
}

/* ───────── scenario type (same shape as Day 2: tests compare `out` with a real run) ───────── */

export interface Scenario3 {
  code: string;
  frames: Frame[];
  out: string[];
}

const G = "global";

/* ───────── copy, spread or structuredClone: who shares what? ───────── */

export type CopyMode = "alias" | "spread" | "clone";

export function copyScenario(mode: CopyMode): Scenario3 {
  const how = {
    alias: "cart",
    spread: "{ ...cart }",
    clone: "structuredClone(cart)",
  }[mode];
  const code = `var cart = {
    owner: "Mona",
    total: 40,
    address: { city: "Cairo" }
};
var backup = ${how};

backup.total = 0;
backup.address.city = "Giza";
console.log(cart.total, cart.address.city);`;
  const r = new Recorder();
  const cart = { owner: "Mona", total: 40, address: { city: "Cairo" } };
  const g = (vars: Record<string, unknown>, out?: string[]) => r.snap([{ title: G, vars }], out);
  const f: Frame[] = [];
  f.push({
    line: 1,
    note: "cart holds an arrow to object #1. The nested address is its own object (#2).",
    view: g({ cart }),
  });
  const backup = mode === "alias" ? cart : mode === "spread" ? { ...cart } : structuredClone(cart);
  f.push({
    line: 6,
    note: {
      alias: "No copy is made: backup is a second arrow to the same object #1.",
      spread:
        "The spread copies the top level into a new object (#3), but its address arrow still points at #2.",
      clone: "structuredClone copies every level: #3 is new and so is its own address (#4).",
    }[mode],
    view: g({ cart, backup }),
  });
  backup.total = 0;
  f.push({
    line: 8,
    note:
      mode === "alias"
        ? "backup.total follows the arrow to #1, so cart sees the 0 as well."
        : "backup.total changes only #3. cart keeps its 40.",
    view: g({ cart, backup }),
  });
  backup.address.city = "Giza";
  f.push({
    line: 9,
    note:
      mode === "clone"
        ? "The clone's own address changes. cart.address is a different object and stays Cairo."
        : "The address is one shared object (#2), so cart.address.city changes too, even after a spread.",
    view: g({ cart, backup }),
  });
  const out = [`${cart.total} ${cart.address.city}`];
  f.push({
    line: 10,
    note:
      mode === "alias"
        ? "Both changes leaked: it is really one object."
        : mode === "spread"
          ? "The spread is a shallow copy: the top level is safe, nested objects are still shared."
          : "A fully independent copy: nothing leaked.",
    view: g({ cart, backup }, out),
  });
  return { code, frames: f, out };
}

/* ───────── a team object handed to two players ───────── */

export type TeamMode = "shared" | "cloned";

export function teamScenario(mode: TeamMode): Scenario3 {
  const d = mode === "shared" ? 0 : 1;
  const mid = mode === "shared" ? "team" : "mine";
  const code = `function createPlayer(name, team) {
    return { name, team };
}

var team = { city: "Cairo" };
var p1 = createPlayer("Ziad", team);
${mode === "shared" ? "" : "var mine = structuredClone(team);\n"}var p2 = createPlayer("Mai", ${mid});

p1.team.city = "Giza";
console.log(p2.team.city);`;
  const r = new Recorder();
  const make = (name: string, t: { city: string }) => ({ name, team: t });
  const team = { city: "Cairo" };
  const g = (vars: Record<string, unknown>, out?: string[]) => r.snap([{ title: G, vars }], out);
  const f: Frame[] = [];
  f.push({ line: 5, note: "One team object (#1).", view: g({ team }) });
  const p1 = make("Ziad", team);
  f.push({
    line: 6,
    note: "The factory returns a new player (#2). Its team key holds an arrow to #1.",
    view: g({ team, p1 }),
  });
  const p2 = make("Mai", mode === "shared" ? team : structuredClone(team));
  f.push({
    line: 7 + d,
    note:
      mode === "shared"
        ? "Another new player (#3), but its team arrow also points at #1: the team is shared."
        : "structuredClone makes a separate team (#4) just for Mai.",
    view: g({ team, p1, p2 }),
  });
  p1.team.city = "Giza";
  f.push({
    line: 9 + d,
    note:
      mode === "shared"
        ? "Ziad's team arrow leads to #1 and the city changes there."
        : "Ziad's arrow leads to #1: only #1 changes.",
    view: g({ team, p1, p2 }),
  });
  const out = [p2.team.city];
  f.push({
    line: 10 + d,
    note:
      mode === "shared"
        ? "Mai's team is the same object, so she sees Giza too."
        : "Mai's team is her own copy: still Cairo.",
    view: g({ team, p1, p2 }, out),
  });
  return { code, frames: f, out };
}

/* ───────── what is this? ───────── */

export interface CallBinding {
  label: string;
  value: string;
  bad?: boolean;
}

export function CallView({
  call,
  status,
  wait,
  rows,
  out,
}: {
  call: ReactNode;
  status: string;
  wait?: boolean;
  rows: readonly CallBinding[];
  out?: readonly string[];
}) {
  return (
    <div className="d3-this">
      <div className="d3-call">{call}</div>
      <span className={`d3-status ${wait ? "is-wait" : ""}`}>{status}</span>
      <div className="d3-bind">
        {rows.map((r) => (
          <div key={r.label} style={{ display: "contents" }}>
            <code>{r.label}</code>
            <code key={r.value} className={`d3-v ${r.bad ? "is-bad" : ""}`}>
              {r.value}
            </code>
          </div>
        ))}
      </div>
      {out && out.length > 0 && <Terminal lines={out} />}
    </div>
  );
}

export type ThisMode = "dot" | "detached" | "bound";

export function thisScenario(mode: ThisMode): Scenario3 {
  const setup = `var car = {
    brand: "Kia",
    describe() {
        console.log("A " + this.brand);
    }
};
`;
  const tail = {
    dot: "car.describe();",
    detached: "var go = car.describe;\ngo();",
    bound: "var go = car.describe.bind(car);\ngo();",
  }[mode];
  const code = setup + tail;
  const callLine = mode === "dot" ? 7 : 8;
  const callText = mode === "dot" ? "car.describe()" : "go()";
  const f: Frame[] = [];
  const car = { brand: "Kia" };
  const r = new Recorder();
  f.push({
    line: 1,
    note: "car is an object with a brand and a method. The method is just a function stored in the object.",
    view: r.snap([{ title: G, vars: { car } }]),
  });
  if (mode !== "dot") {
    f.push({
      line: 7,
      note:
        mode === "detached"
          ? "go receives the function itself. It does not remember that it came from car."
          : "bind builds a new function go whose this is permanently car.",
      view: r.snap([{ title: G, vars: { car } }]),
    });
  }
  const works = mode !== "detached";
  f.push({
    line: callLine,
    note:
      mode === "dot"
        ? "Look left of the dot: car. That object becomes this for this call."
        : mode === "detached"
          ? "Nothing sits before the dot, so JavaScript has no object to use as this."
          : "go() has nothing before the dot, but bind already fixed this.",
    view: (
      <CallView
        call={
          mode === "dot" ? (
            <>
              <b>car</b>.describe()
            </>
          ) : (
            <>go()</>
          )
        }
        status="calling…"
        rows={[
          {
            label: "this",
            value: works ? "car" : "window (no owner)",
            bad: !works,
          },
        ]}
      />
    ),
  });
  const out = [`A ${works ? "Kia" : "undefined"}`];
  f.push({
    line: 4,
    note: works
      ? "this.brand reads car.brand."
      : "this.brand looks for brand on the global object: undefined.",
    view: (
      <CallView
        call={<>this.brand</>}
        status={`inside ${callText}`}
        rows={[
          { label: "this", value: works ? "car" : "window", bad: !works },
          { label: "this.brand", value: works ? '"Kia"' : "undefined", bad: !works },
        ]}
        out={out}
      />
    ),
  });
  return { code, frames: f, out };
}

/* ───────── call, apply, bind ───────── */

export type CabMode = "call" | "apply" | "bind";

export function cabScenario(mode: CabMode): Scenario3 {
  const head = `function intro(city, job) {
    console.log(this.name, city, job);
}
var sara = { name: "Sara" };
`;
  const tail = {
    call: 'intro.call(sara, "Cairo", "dev");',
    apply: 'intro.apply(sara, ["Cairo", "dev"]);',
    bind: 'var hi = intro.bind(sara, "Cairo", "dev");\nhi();',
  }[mode];
  const code = head + tail;
  const rows: CallBinding[] = [
    { label: "this", value: "sara" },
    { label: "city", value: '"Cairo"' },
    { label: "job", value: '"dev"' },
  ];
  const out = ["Sara Cairo dev"];
  const f: Frame[] = [];
  f.push({
    line: 4,
    note: "intro uses this.name, but it belongs to no object. We choose the owner ourselves.",
    view: <CallView call={<>intro(city, job)</>} status="not called yet" wait rows={[]} />,
  });
  if (mode === "call") {
    f.push({
      line: 5,
      note: "call: the first argument becomes this. The rest follow one by one.",
      view: (
        <CallView
          call={
            <>
              intro.call(<b>sara</b>, "Cairo", "dev")
            </>
          }
          status="runs now"
          rows={rows}
        />
      ),
    });
  } else if (mode === "apply") {
    f.push({
      line: 5,
      note: "apply: same, but the arguments travel together in one array.",
      view: (
        <CallView
          call={
            <>
              intro.apply(<b>sara</b>, ["Cairo", "dev"])
            </>
          }
          status="runs now"
          rows={rows}
        />
      ),
    });
  } else {
    f.push({
      line: 5,
      note: "bind does not run intro. It returns a new function with this and both arguments already fixed.",
      view: (
        <CallView
          call={
            <>
              hi = intro.bind(<b>sara</b>, "Cairo", "dev")
            </>
          }
          status="waiting: nothing printed"
          wait
          rows={rows}
        />
      ),
    });
    f.push({
      line: 6,
      note: "Whenever we call hi(), it runs with the stored this and arguments.",
      view: <CallView call={<>hi()</>} status="runs now" rows={rows} />,
    });
  }
  f.push({
    line: 2,
    note: `Inside intro: this.name is Sara, so it prints "${out[0]}".`,
    view: <CallView call={<>intro runs</>} status="done" rows={rows} out={out} />,
  });
  return { code, frames: f, out };
}
