/**
 * Logic behind the interactive labs. Everything here runs REAL JavaScript (Reflect, Math, Date, a
 * parsed DOM), so what a student sees in a lab is what the language actually does. No React here,
 * which keeps it unit-testable (src/test/labs.test.ts).
 */

// ───────────── freeze / seal lab (user profile)
export type LockMode = "normal" | "seal" | "freeze";
export type LockOp = "add" | "edit" | "remove";
export type Profile = Record<string, unknown>;

export function makeProfile(mode: LockMode): Profile {
  const p: Profile = { user: "mona", plan: "free", posts: 12 };
  if (mode === "seal") Object.seal(p);
  if (mode === "freeze") Object.freeze(p);
  return p;
}

export const LOCK_OPS: Record<LockOp, { code: string; key: string; value: unknown }> = {
  add: { code: 'profile.email = "mona@mail.com"', key: "email", value: "mona@mail.com" },
  edit: { code: 'profile.plan = "pro"', key: "plan", value: "pro" },
  remove: { code: "delete profile.posts", key: "posts", value: undefined },
};

/** Runs one operation for real. `changed` is false when the engine refused it (silently, in sloppy mode). */
export function applyLockOp(obj: Profile, op: LockOp): { changed: boolean; code: string } {
  const { code, key, value } = LOCK_OPS[op];
  const before = JSON.stringify(obj);
  if (op === "remove") Reflect.deleteProperty(obj, key);
  else Reflect.set(obj, key, value);
  return { changed: JSON.stringify(obj) !== before, code };
}

/** What a fresh object allows in each mode (used to verify the comparison table). */
export function lockMatrix(mode: LockMode): Record<LockOp, boolean> {
  const out = {} as Record<LockOp, boolean>;
  for (const op of ["add", "edit", "remove"] as const)
    out[op] = applyLockOp(makeProfile(mode), op).changed;
  return out;
}

// ───────────── this lab (game characters)
export type HeroKey = "knight" | "mage";
export const HEROES: Record<HeroKey, { hero: string; weapon: string }> = {
  knight: { hero: "Knight", weapon: "sword" },
  mage: { hero: "Mage", weapon: "staff" },
};
// Created with the Function constructor so it is sloppy-mode code: a detached call sees the global object.
const attack = new Function('return this.hero + " attacks with " + this.weapon') as () => string;

export function runAttack(who: HeroKey, detached: boolean): { code: string; result: string } {
  const obj = { ...HEROES[who], attack };
  if (!detached) return { code: `${who}.attack()`, result: obj.attack() };
  const loose = obj.attack;
  return { code: `var f = ${who}.attack;  f()`, result: loose() };
}

// ───────────── call / apply / bind lab (salary calculator)
export type CtxMethod = "method" | "call" | "apply" | "bind";
export type StaffKey = "ahmed" | "mona";
export const STAFF: Record<StaffKey, { name: string; base: number }> = {
  ahmed: { name: "Ahmed", base: 5000 },
  mona: { name: "Mona", base: 7000 },
};

function netSalary(this: { base: number }, bonus: number, tax: number): number {
  return this.base + bonus - tax;
}

export interface CtxResult {
  code: string;
  /** Value to show right away (a number, or "function" for bind). */
  value: string;
  /** For bind: run the bound function later. */
  later?: () => string;
}

export function runContext(
  method: CtxMethod,
  who: StaffKey,
  bonus: number,
  tax: number,
): CtxResult {
  const person = STAFF[who];
  if (method === "method") {
    const holder = { ...person, netSalary };
    return {
      code: `${who}.netSalary(${bonus}, ${tax})`,
      value: String(holder.netSalary(bonus, tax)),
    };
  }
  if (method === "call") {
    return {
      code: `netSalary.call(${who}, ${bonus}, ${tax})`,
      value: String(netSalary.call(person, bonus, tax)),
    };
  }
  if (method === "apply") {
    return {
      code: `netSalary.apply(${who}, [${bonus}, ${tax}])`,
      value: String(netSalary.apply(person, [bonus, tax])),
    };
  }
  const bound = netSalary.bind(person, bonus, tax);
  return {
    code: `netSalary.bind(${who}, ${bonus}, ${tax})`,
    value: typeof bound,
    later: () => String(bound()),
  };
}

// ───────────── Math labs
export function roundValues(x: number) {
  return { round: Math.round(x), ceil: Math.ceil(x), floor: Math.floor(x), trunc: Math.trunc(x) };
}

export function rollPipeline(r: number) {
  const scaled = r * 6;
  const floor = Math.floor(scaled);
  return { r, scaled, floor, roll: floor + 1 };
}

// ───────────── Date lab
export const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const startDate = (): Date => new Date(2027, 4, 9, 14, 45, 30);

export function addDays(d: Date, n: number): Date {
  const next = new Date(d.getTime());
  next.setDate(next.getDate() + n);
  return next;
}

/** Weeks of the month containing `d`: numbers for days, null for blanks. */
export function monthGrid(d: Date): (number | null)[][] {
  const first = new Date(d.getFullYear(), d.getMonth(), 1).getDay();
  const count = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array<null>(first).fill(null),
    ...Array.from({ length: count }, (_, i) => i + 1),
  ];
  while (cells.length % 7) cells.push(null);
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

// ───────────── DOM labs (the same page as the DOM demos)
export type SelectMethod =
  | "getElementById"
  | "getElementsByClassName"
  | "getElementsByTagName"
  | "getElementsByName"
  | "querySelector"
  | "querySelectorAll";

export function parsePage(html: string): Document {
  return new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");
}

export function elementIndexes(doc: Document, els: Iterable<Element | null>): number[] {
  const all = Array.from(doc.body.querySelectorAll("*"));
  const out: number[] = [];
  for (const el of els) if (el) out.push(all.indexOf(el));
  return out.filter((i) => i >= 0);
}

export interface SelectResult {
  code: string;
  /** What the call returns, as a student would see it described. */
  returns: string;
  hits: number[];
  error?: string;
}

export function runSelect(doc: Document, method: SelectMethod, arg: string): SelectResult {
  const code = `document.${method}("${arg}")`;
  try {
    if (method === "getElementById") {
      const el = doc.getElementById(arg);
      return { code, returns: el ? "one element" : "null", hits: elementIndexes(doc, [el]) };
    }
    if (method === "querySelector") {
      const el = doc.querySelector(arg);
      return { code, returns: el ? "the first match" : "null", hits: elementIndexes(doc, [el]) };
    }
    const list =
      method === "getElementsByClassName"
        ? doc.getElementsByClassName(arg)
        : method === "getElementsByTagName"
          ? doc.getElementsByTagName(arg)
          : method === "getElementsByName"
            ? doc.getElementsByName(arg)
            : doc.querySelectorAll(arg);
    const kind =
      method === "querySelectorAll"
        ? "NodeList"
        : method === "getElementsByName"
          ? "NodeList"
          : "HTMLCollection";
    return {
      code,
      returns: `${kind} (${list.length})`,
      hits: elementIndexes(doc, Array.from(list as ArrayLike<Element>)),
    };
  } catch (e) {
    return { code, returns: "error", hits: [], error: (e as Error).name };
  }
}

export type TraverseProp =
  | "parentNode"
  | "previousElementSibling"
  | "nextElementSibling"
  | "firstChild"
  | "firstElementChild"
  | "lastChild"
  | "lastElementChild"
  | "childNodes"
  | "children"
  | "childElementCount";

export function describeNode(n: Node | null): string {
  if (!n) return "null";
  if (n.nodeType === 3) return /^\s*$/.test(n.textContent ?? "") ? "#text (whitespace)" : "#text";
  const el = n as Element;
  return el.id ? `${el.nodeName.toLowerCase()}#${el.id}` : el.nodeName.toLowerCase();
}

export interface TraverseResult {
  code: string;
  hits: number[];
  /** Every node returned, with text nodes included, so students can SEE them. */
  nodes: string[];
  value?: string;
}

export function runTraverse(doc: Document, startIndex: number, prop: TraverseProp): TraverseResult {
  const all = Array.from(doc.body.querySelectorAll("*"));
  const start = all[startIndex];
  const code = `current.${prop}`;
  if (!start) return { code, hits: [], nodes: [] };
  if (prop === "childElementCount")
    return { code, hits: [], nodes: [], value: String(start.childElementCount) };
  const raw = start[prop] as Node | NodeList | HTMLCollection | null;
  const list: Node[] =
    raw == null
      ? []
      : "length" in raw && !("nodeType" in raw)
        ? Array.from(raw as ArrayLike<Node>)
        : [raw as Node];
  return {
    code,
    hits: elementIndexes(doc, list.filter((n) => n.nodeType === 1) as Element[]),
    nodes: raw == null ? ["null"] : list.map(describeNode),
  };
}

export interface TreeRow {
  depth: number;
  label: string;
  kind: "element" | "text" | "space";
}

/** Flattens a page into tree rows, including the invisible whitespace text nodes. */
export function treeRows(html: string): TreeRow[] {
  const doc = parsePage(html);
  const rows: TreeRow[] = [{ depth: 0, label: "body", kind: "element" }];
  const walk = (node: Node, depth: number) => {
    node.childNodes.forEach((child) => {
      if (child.nodeType === 3) {
        const text = (child.textContent ?? "").trim();
        rows.push(
          text
            ? { depth, label: `#text "${text}"`, kind: "text" }
            : { depth, label: "#text (space)", kind: "space" },
        );
      } else if (child.nodeType === 1) {
        rows.push({ depth, label: describeNode(child), kind: "element" });
        walk(child, depth + 1);
      }
    });
  };
  walk(doc.body, 1);
  return rows;
}

// ───────────── Object lab helpers
export function formatValue(v: unknown): string {
  if (typeof v === "string") return `"${v}"`;
  if (Array.isArray(v)) return `[${v.map(formatValue).join(", ")}]`;
  if (v && typeof v === "object") {
    return `{ ${Object.entries(v as Record<string, unknown>)
      .map(([k, x]) => `${k}: ${formatValue(x)}`)
      .join(", ")} }`;
  }
  return String(v);
}

// ───────────── shopping-cart lab (add / edit / delete on a normal object)
export type Cart = Record<string, unknown>;
export const makeCart = (): Cart => ({
  owner: "Mona",
  items: ["tea", "sugar"],
  total: 40,
  express: true,
});

export interface CartOp {
  id: "add" | "edit" | "push" | "remove";
  label: string;
  code: string;
  key: string;
  run: (c: Cart) => void;
}

export const CART_OPS: CartOp[] = [
  {
    id: "add",
    label: "Add coupon",
    code: 'cart.coupon = "SAVE10"',
    key: "coupon",
    run: (c) => void Reflect.set(c, "coupon", "SAVE10"),
  },
  {
    id: "edit",
    label: "Edit total",
    code: "cart.total = 35",
    key: "total",
    run: (c) => void Reflect.set(c, "total", 35),
  },
  {
    id: "push",
    label: "Push item",
    code: 'cart.items.push("milk")',
    key: "items",
    run: (c) => void (c["items"] as string[]).push("milk"),
  },
  {
    id: "remove",
    label: "Delete express",
    code: "delete cart.express",
    key: "express",
    run: (c) => void Reflect.deleteProperty(c, "express"),
  },
];

/** Read a key or a dotted path ("address.city") from an object. */
export function readPath(obj: unknown, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>((o, k) => (o == null ? undefined : (o as Record<string, unknown>)[k]), obj);
}

/** True when `key` can be used after a dot (a plain identifier). */
export const isIdentifier = (key: string): boolean => /^[A-Za-z_$][\w$]*$/.test(key);
