import { useState, type ReactNode } from "react";
import { Btn, CodeView, Seg, StepBar, Terminal } from "./day-1-ui";
import { at, col, colsFor, outOf, sizeFor } from "./day-7-viz";
import { MODS } from "./day-9-codes";
import { fmt } from "./fmt";
import "./day-7.css";
import "./day-8.css";

/* ───────────────────────── iterator: call next() yourself ───────────────────────── */

export function NextBoard({ items, head }: { items: string[]; head: string }) {
  const [k, setK] = useState(0);
  const result = (n: number) =>
    n < items.length ? `{value: '${at(items, n)}', done: false}` : "{value: undefined, done: true}";
  const calls = Array.from({ length: k }, (_, n) => result(n));
  const done = k > items.length;
  return (
    <div className="d2-col" style={{ gap: 14, paddingTop: 10 }}>
      <div className="d7-banner">{head}</div>
      <div>
        <div className="d7-lbl">the sequence (the iterator walks through it once)</div>
        <div className="d7-chips">
          {items.map((v, n) => (
            <div
              key={n}
              className={`d7-chip ${n < k ? "is-link" : ""} ${n === k - 1 ? "is-now" : ""}`}
              style={col(1)}
            >
              {v}
              <i>{n === k ? "▲ next" : `[${n}]`}</i>
            </div>
          ))}
          <div className={`d7-chip ${k >= items.length ? "is-default" : ""}`}>
            end<i>{k === items.length ? "▲ next" : ""}</i>
          </div>
        </div>
      </div>
      <div className="d2-row" style={{ alignItems: "center" }}>
        <Btn primary onClick={() => setK(k + 1)}>
          iter.next()
        </Btn>
        <Btn onClick={() => setK(items.length + 1)}>for...of (until done)</Btn>
        <Btn onClick={() => setK(0)}>Reset</Btn>
      </div>
      <Terminal lines={calls} empty="press iter.next()" />
      <div className="d7-note" style={{ minHeight: 76 }}>
        {k === 0 && "Nothing has been read yet. Each call to next() returns one object."}
        {k > 0 && !done && k <= items.length && (
          <>
            next() returned <b>done: false</b> with the next value.
          </>
        )}
        {k > items.length && (
          <>
            Once the sequence ends, <b>done: true</b> and the value is undefined. for...of stops
            here and never shows you that last value.
          </>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── which APIs see a Symbol key? ───────────────────────── */

export function KeySeen() {
  const API = Symbol("api");
  const cfg: Record<string | symbol, unknown> = { timeOut: 3000, [API]: "secret-123" };
  const forIn: unknown[] = [];
  for (const key in cfg) forIn.push(key);
  const rows: [string, unknown][] = [
    ["Object.keys(cfg)", Object.keys(cfg)],
    ["Object.values(cfg)", Object.values(cfg)],
    ["Object.entries(cfg)", Object.entries(cfg)],
    ["for (key in cfg)", forIn],
    ["JSON.stringify(cfg)", JSON.stringify(cfg)],
    ["Object.getOwnPropertySymbols(cfg)", Object.getOwnPropertySymbols(cfg)],
    ["Reflect.ownKeys(cfg)", Reflect.ownKeys(cfg)],
    ["cfg[API_KEY]", cfg[API]],
  ];
  return (
    <div className="d2-col" style={{ gap: 12, paddingTop: 10 }}>
      <div className="d7-banner">
        cfg = {"{"} timeOut: 3000, [API_KEY]: "secret-123" {"}"}
      </div>
      <table className="d7-table">
        <thead>
          <tr>
            <th>call</th>
            <th>result</th>
            <th>sees the Symbol key?</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([call, v]) => {
            const text = typeof v === "string" ? `"${v}"` : fmt(v, false);
            const sees = text.includes("secret-123") || text.includes("Symbol(api)");
            return (
              <tr key={call} className={sees ? "is-diff" : ""}>
                <td>{call}</td>
                <td>{text}</td>
                <td className={sees ? "is-good" : "is-bad"}>{sees ? "✔ yes" : "✖ no"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="d7-note">
        Symbol keys are skipped by the usual loops and by JSON, so they work as hidden metadata.
        They are not private: getOwnPropertySymbols finds them.
      </div>
    </div>
  );
}

/* ───────────────────────── prototype chain lookup ───────────────────────── */

const CHAIN = [
  { id: "car1", title: "car1 · the instance", props: ["brand", "model"] },
  { id: "p1", title: "Car.prototype", props: ["constructor", "start"] },
  { id: "p2", title: "Vehicle.prototype", props: ["constructor", "start"] },
  { id: "p3", title: "Object.prototype", props: ["toString", "hasOwnProperty"] },
];

export function ProtoWalk() {
  const [prop, setProp] = useState("start");
  const [i, setI] = useState(0);
  const found = CHAIN.findIndex((n) => n.props.includes(prop));
  const last = found >= 0 ? found : CHAIN.length - 1;
  return (
    <div className="d2-col" style={{ gap: 12, paddingTop: 10 }}>
      <Seg
        label="property"
        value={prop}
        onChange={(v) => {
          setProp(v);
          setI(0);
        }}
        options={["brand", "start", "toString", "fly"].map((x) => ({ id: x, label: `car1.${x}` }))}
      />
      <div className="d8-rows">
        {CHAIN.map((n, k) => {
          const shown = k <= i;
          const hit = shown && k === found;
          const miss = shown && !n.props.includes(prop) && k <= last;
          return (
            <div key={n.id} className="d8-crow">
              <div className={`d7-link ${hit ? "is-good" : miss ? "is-skip" : ""}`}>
                <small>{k === 0 ? "start here" : "[[Prototype]] ➜"}</small>
                {n.title} · {"{"}
                {n.props.join(", ")}
                {"}"}
              </div>
              <span className={`d8-stat ${hit ? "is-ran" : miss ? "is-skip" : ""}`}>
                {hit ? `✔ found ${prop}` : miss ? `no ${prop} here` : ""}
              </span>
            </div>
          );
        })}
      </div>
      <div className="d7-note" style={{ minHeight: 76 }}>
        {i < last &&
          "Not found here: JavaScript follows the [[Prototype]] link to the next object."}
        {i >= last &&
          (found >= 0
            ? prop === "start"
              ? "Found on Car.prototype first, so Vehicle's start is never reached: the subclass method shadows it (super.start() can still call it)."
              : `Found on ${at(CHAIN, found).title}.`
            : "The end of the chain: nothing has it, so the result is undefined.")}
      </div>
      <StepBar index={i} last={last} onIndex={setI} autoMs={1500} />
    </div>
  );
}

/* ───────────────────────── multi-file module samples ───────────────────────── */

export interface ModTab {
  id: string;
  label: ReactNode;
  note?: ReactNode;
  hot?: number[];
}

export function ModLab({ tabs }: { tabs: readonly ModTab[] }) {
  const [id, setId] = useState(at(tabs, 0).id);
  const tab = tabs.find((t) => t.id === id) ?? at(tabs, 0);
  const sample = MODS[tab.id];
  const names = sample ? [...Object.keys(sample.files), "main.js"] : [];
  const [file, setFile] = useState("main.js");
  const [ran, setRan] = useState(false);
  const shown = names.includes(file) ? file : "main.js";
  const code = shown === "main.js" ? (sample?.main ?? "") : (sample?.files[shown] ?? "");
  const out = ran ? outOf(tab.id) : [];
  const err =
    out.length && /^\w*Error: /.test(at(out, out.length - 1)) ? at(out, out.length - 1) : undefined;
  return (
    <div className="d7-lab" style={colsFor(code)}>
      <div className="d2-col" style={{ gap: 12 }}>
        {tabs.length > 1 && (
          <Seg
            label="sample"
            value={id}
            onChange={(v) => {
              setId(v);
              setFile("main.js");
              setRan(false);
            }}
            options={tabs.map((t) => ({ id: t.id, label: t.label }))}
          />
        )}
        {names.length > 1 && (
          <Seg
            label="file"
            value={shown}
            onChange={setFile}
            options={names.map((n) => ({ id: n, label: n }))}
          />
        )}
        <CodeView
          code={code}
          size={sizeFor(code)}
          file={shown}
          hot={ran && shown === "main.js" ? (tab.hot ?? []) : []}
        />
      </div>
      <div className="d7-side">
        <div className="d2-row" style={{ alignItems: "center" }}>
          <Btn primary onClick={() => setRan(true)}>
            ▶ Run main.js
          </Btn>
          {ran && <Btn onClick={() => setRan(false)}>Reset</Btn>}
        </div>
        <Terminal
          lines={err ? out.slice(0, -1) : out}
          error={err}
          empty="predict first, then press Run"
        />
        {ran ? (
          tab.note && <div className="d7-note">{tab.note}</div>
        ) : (
          <div className="d7-wait">What will it print? Decide, then run.</div>
        )}
      </div>
    </div>
  );
}
