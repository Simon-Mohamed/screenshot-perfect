import { describe, expect, it } from "vitest";
import { FREEZE_ROWS, PAGE, ROUND_ROWS } from "../decks/day-3-data";
import {
  CART_OPS,
  isIdentifier,
  makeCart,
  readPath,
  addDays,
  applyLockOp,
  lockMatrix,
  makeProfile,
  monthGrid,
  parsePage,
  rollPipeline,
  roundValues,
  runAttack,
  runContext,
  runSelect,
  runTraverse,
  startDate,
  treeRows,
  type LockMode,
} from "../presentation/lab-logic";

describe("freeze / seal lab runs the real engine rules", () => {
  it.each(FREEZE_ROWS.map((r) => [r.mode, r] as const))(
    "matrix matches the comparison table: %s",
    (_m, row) => {
      const mode: LockMode =
        row.mode === "Object.freeze" ? "freeze" : row.mode === "Object.seal" ? "seal" : "normal";
      expect(lockMatrix(mode)).toEqual({ add: row.add, edit: row.edit, remove: row.remove });
    },
  );
  it("a frozen profile stays untouched, a sealed one allows edits only", () => {
    const frozen = makeProfile("freeze");
    for (const op of ["add", "edit", "remove"] as const) applyLockOp(frozen, op);
    expect(frozen).toEqual({ user: "mona", plan: "free", posts: 12 });
    const sealed = makeProfile("seal");
    for (const op of ["add", "edit", "remove"] as const) applyLockOp(sealed, op);
    expect(sealed).toEqual({ user: "mona", plan: "pro", posts: 12 });
  });
});

describe("this lab", () => {
  it("a method call binds this to the caller", () => {
    expect(runAttack("knight", false).result).toBe("Knight attacks with sword");
    expect(runAttack("mage", false).result).toBe("Mage attacks with staff");
  });
  it("a detached call loses this", () => {
    expect(runAttack("knight", true).result).toBe("undefined attacks with undefined");
  });
});

describe("call / apply / bind lab", () => {
  it("all three give the same salary; only bind waits", () => {
    expect(runContext("method", "ahmed", 500, 200).value).toBe("5300");
    expect(runContext("call", "mona", 1000, 300).value).toBe("7700");
    expect(runContext("apply", "mona", 1000, 300).value).toBe("7700");
    const b = runContext("bind", "ahmed", 500, 200);
    expect(b.value).toBe("function");
    expect(b.later?.()).toBe("5300");
  });
});

describe("Math labs", () => {
  it.each(ROUND_ROWS.map((r) => [r.expr, r] as const))(
    "rounding table row is correct: %s",
    (_e, row) => {
      expect(String(new Function(`return ${row.expr};`)())).toBe(row.result);
    },
  );
  it("number line values", () => {
    expect(roundValues(-3.5)).toEqual({ round: -3, ceil: -3, floor: -4, trunc: -3 });
    expect(roundValues(3.4)).toEqual({ round: 3, ceil: 4, floor: 3, trunc: 3 });
  });
  it("the dice pipeline covers exactly 1 to 6", () => {
    expect(rollPipeline(0).roll).toBe(1);
    expect(rollPipeline(0.9999999).roll).toBe(6);
    for (let i = 0; i < 500; i++)
      expect(rollPipeline(Math.random()).roll).toBeGreaterThanOrEqual(1);
  });
});

describe("Date lab", () => {
  it("adding days rolls over the month and never mutates the original", () => {
    const d = startDate();
    const later = addDays(d, 25);
    expect([later.getMonth(), later.getDate()]).toEqual([5, 3]);
    expect([d.getMonth(), d.getDate()]).toEqual([4, 9]);
    expect(addDays(d, -9).getDate()).toBe(30);
  });
  it("month grid places May 2027 correctly", () => {
    const weeks = monthGrid(startDate());
    expect(weeks[0]).toEqual([null, null, null, null, null, null, 1]); // Saturday
    expect(weeks.flat().filter(Boolean)).toHaveLength(31);
    expect(weeks.every((w) => w.length === 7)).toBe(true);
  });
});

describe("DOM labs use a real parsed page", () => {
  const doc = parsePage(PAGE);
  it.each([
    ["getElementById", "title", "one element", 1],
    ["getElementById", "nope", "null", 0],
    ["getElementsByClassName", "item", "HTMLCollection (3)", 3],
    ["getElementsByTagName", "li", "HTMLCollection (3)", 3],
    ["getElementsByName", "size", "NodeList (2)", 2],
    ["querySelector", ".item", "the first match", 1],
    ["querySelectorAll", ".item", "NodeList (3)", 3],
  ] as const)("%s(%s)", (method, arg, returns, hits) => {
    const r = runSelect(doc, method, arg);
    expect(r.returns).toBe(returns);
    expect(r.hits).toHaveLength(hits);
  });
  it("an invalid selector is reported, not thrown", () => {
    expect(runSelect(doc, "querySelector", "##").error).toBe("SyntaxError");
  });
  it("firstChild is a whitespace text node, firstElementChild is the first li", () => {
    const menu = Array.from(doc.body.querySelectorAll("*")).findIndex((e) => e.id === "menu");
    expect(runTraverse(doc, menu, "firstChild").nodes).toEqual(["#text (whitespace)"]);
    expect(runTraverse(doc, menu, "firstElementChild").nodes).toEqual(["li"]);
    expect(runTraverse(doc, menu, "childNodes").nodes).toHaveLength(7);
    expect(runTraverse(doc, menu, "children").hits).toHaveLength(3);
    expect(runTraverse(doc, menu, "childElementCount").value).toBe("3");
  });
  it("tree rows include the invisible whitespace nodes", () => {
    const rows = treeRows(PAGE);
    expect(rows.filter((r) => r.kind === "space").length).toBeGreaterThanOrEqual(4);
    expect(rows[0]).toEqual({ depth: 0, label: "body", kind: "element" });
  });
});

describe("cart and access labs", () => {
  it("cart operations change a normal object for real", () => {
    const cart = makeCart();
    for (const op of CART_OPS) op.run(cart);
    expect(cart).toEqual({
      owner: "Mona",
      items: ["tea", "sugar", "milk"],
      total: 35,
      coupon: "SAVE10",
    });
  });
  it("dot notation only works for identifier-like keys", () => {
    expect(isIdentifier("owner")).toBe(true);
    expect(isIdentifier("gift note")).toBe(false);
    expect(isIdentifier("2ndAddress")).toBe(false);
    expect(readPath({ address: { city: "Cairo" } }, "address.city")).toBe("Cairo");
    expect(readPath({}, "address.city")).toBeUndefined();
  });
});
