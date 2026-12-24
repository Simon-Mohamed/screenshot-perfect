// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { DEMOS6, run6, type Demo6Id } from "../decks/day-6-data";
import { CookieJar, runAjax, runAjaxOnPage, runCookies, serve, HOST } from "../decks/day-6-net";

const out = (id: Demo6Id) => run6(id).lines;

describe("Day 6 demos print what the slides say", () => {
  it("every demo runs without crashing", () => {
    for (const id of Object.keys(DEMOS6) as Demo6Id[]) {
      const r = run6(id);
      if (id === "err-stop" || id === "err-async") expect(r.error, id).toBeDefined();
      else expect(r.error, id).toBeUndefined();
    }
  });
  it("sync vs async", () => {
    expect(out("order-timer")).toEqual(["0.0s  A", "0.0s  C", "0.0s  B"]);
    const { run, root } = runAjaxOnPage(DEMOS6["async-timer"].code, DEMOS6["async-timer"].html);
    expect(root.querySelector("p")!.textContent).toBe("This text is from js");
    expect(root.querySelector("p")!.style.color).toBe("yellow");
    expect(run.end).toBe(10000);
    const early = runAjaxOnPage(DEMOS6["async-timer"].code, DEMOS6["async-timer"].html, 9999);
    expect(early.root.querySelector("p")!.textContent).toBe("Waiting for JavaScript…");
    expect(early.root.querySelector("p")!.style.color).toBe("yellow");
  });
  it("JSON", () => {
    expect(out("xml-read")).toEqual(["ali", "string"]);
    expect(out("json-roundtrip")).toEqual([
      '{"id":1,"name":"ali","salary":20000}',
      "string",
      "ali",
    ]);
    expect(out("json-lost")).toEqual([
      '{"id":1,"tags":["a","b"],"active":true,"note":null,"when":"1970-01-01T00:00:00.000Z"}',
    ]);
    expect(out("json-copy")).toEqual(["2 3", "false"]);
  });
  it("Ajax", () => {
    const states = out("xhr-states");
    expect(states.map((l) => l.replace(/^\S+\s+/, ""))).toEqual([
      "readyState 1 status 0",
      "readyState 2 status 200",
      "readyState 3 status 200",
      "readyState 4 status 200",
    ]);
    expect(out("xhr-basic")[0]).toMatch(/^0\.8s {2}\[\{ userId: 1, id: 1,/);
    expect(out("xhr-parse")).toEqual([
      "0.5s  string",
      "0.5s  object",
      "0.5s  sunt aut facere repellat",
    ]);
    expect(out("row-template")).toEqual(["<tr><td>1</td><td>sunt aut facere repellat</td></tr>"]);
    expect(out("get-post")).toEqual(["0.5s  sunt aut facere repellat", "0.5s  qui est esse"]);
    expect(out("order-xhr")).toEqual([
      "0.0s  1: before",
      "0.0s  2: after send",
      "0.5s  3: response for post 1",
    ]);
    expect(out("status-404")).toEqual(["0.4s  Server said 404 Not Found"]);
    expect(out("xhr-offline")).toEqual(["0.7s  network error, status 0"]);
    expect(out("xhr-badjson")).toEqual(["0.4s  SyntaxError - the server did not send JSON"]);
    expect(out("xhr-safe")).toEqual(["0.8s  6 posts shown"]);
  });
  it("renders the table once the response arrives", () => {
    const d = DEMOS6["xhr-onload"];
    const before = runAjaxOnPage(d.code, d.html, 799);
    expect(before.root.querySelectorAll("tr")).toHaveLength(1);
    const after = runAjaxOnPage(d.code, d.html);
    expect(after.root.querySelectorAll("tr")).toHaveLength(7);
    expect(after.root.querySelectorAll("td")[1]!.textContent).toBe("sunt aut facere repellat");
  });
  it("cookies", () => {
    expect(out("ck-session")).toEqual(["theme=dark"]);
    expect(out("ck-two")).toEqual(["theme=dark; favLang=en"]);
    expect(out("ck-persistent")).toEqual([
      "Fri, 22 Jan 2027 12:00:00 GMT",
      "theme=dark; favLang=en",
    ]);
    expect(out("ck-read")).toEqual(["['theme=dark', ' favLang=en']", "en"]);
    expect(out("ck-getcookie")).toEqual(["en", "null"]);
    expect(out("ck-delete")).toEqual(["favLang=en; theme=dark", "[]"]);
  });
  it("cookie lifetimes", () => {
    const j = new CookieJar();
    runCookies(
      'document.cookie="s=1"; var d=new Date(); d.setDate(d.getDate()+30); document.cookie="p=2; expires="+d;',
      j,
    );
    expect(j.get()).toBe("s=1; p=2");
    j.closeBrowser();
    expect(j.get()).toBe("p=2");
    j.advanceDays(29);
    expect(j.get()).toBe("p=2");
    j.advanceDays(2);
    expect(j.get()).toBe("");
    j.set("x=1");
    j.set("x=2");
    expect(j.get()).toBe("x=2");
  });
  it("errors", () => {
    expect(run6("err-stop").lines).toEqual(["Line 1"]);
    expect(run6("err-stop").error).toMatch(/TypeError: Cannot read properties of null/);
    expect(out("try-const")).toEqual([
      "TypeError: Assignment to constant variable.",
      "Finally",
      "line",
    ]);
    expect(out("try-ok")).toEqual(["15", "Finally", "line"]);
    expect(out("throw-div")).toEqual(["Infinity", "Cannot divide by zero", "hello"]);
    expect(out("finally-return")).toEqual(["finally still runs", "from try"]);
    const t = out("err-types");
    expect(t[0]).toBe("ReferenceError: missing is not defined");
    expect(t[1]).toMatch(/^TypeError: Cannot read properties of null/);
    expect(t[2]).toBe("RangeError: Invalid array length");
    expect(t[3]).toMatch(/^SyntaxError:/);
    const a = run6("err-async");
    expect(a.lines).toEqual(["0.0s  try block finished"]);
    expect(a.error).toBe("Uncaught Error: too late");
  });
  it("the practice server", () => {
    expect(serve("GET", `${HOST}/posts/3`)).toMatchObject({ status: 200 });
    expect(serve("GET", `${HOST}/posts/42`)).toMatchObject({ status: 404 });
    expect(serve("POST", `${HOST}/posts`, '{"title":"x"}')).toMatchObject({ status: 201 });
    expect(serve("GET", "https://example.org/x")).toMatchObject({ network: true });
    const r = runAjax("var x=new XMLHttpRequest(); x.send();");
    expect(r.error).toMatch(/InvalidStateError|OPENED/);
  });
});

describe("Day 6 deck", () => {
  it("predict slides have exactly one correct option, equal to the real output", async () => {
    const { PREDICTS6, runDemo } = await import("../decks/day-6-data");
    const { plain } = await import("../decks/day-6-ui");
    for (const [id, spec] of Object.entries(PREDICTS6)) {
      const real = plain(runDemo(DEMOS6[id as Demo6Id]).lines).join(" · ");
      expect(
        spec!.options.filter((o) => o === real),
        id,
      ).toHaveLength(1);
      expect(new Set(spec!.options).size).toBe(spec!.options.length);
    }
  });
  it("the quiz has one correct answer per question, among its options", async () => {
    const { QUIZ6 } = await import("../decks/day-6-slides-c");
    expect(QUIZ6).toHaveLength(8);
    for (const q of QUIZ6) expect(q.options.filter((o) => o === q.correct)).toHaveLength(1);
  });
  it("has unique day-6 slide ids, a cover first and the closing last", async () => {
    const { day6Deck } = await import("../decks/day-6");
    const ids = day6Deck.slides.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((i) => i.startsWith("day-6-"))).toBe(true);
    expect(ids[0]).toBe("day-6-welcome");
    expect(ids.at(-1)).toBe("day-6-closing");
    for (const part of ["sync", "data", "net", "ajax", "cookie", "err"]) {
      expect(ids, part).toContain(`day-6-${part}-part`);
    }
  });
  it("the Ajax walk and the trace walk follow the real run", async () => {
    const { traceRun } = await import("../decks/day-6-ui");
    const t = traceRun(DEMOS6["try-const"].code);
    expect(t.hits.map((h) => h.line)).toEqual([2, 3, 7, 8, 9, 10, 12]);
    expect(t.out).toEqual(["TypeError: Assignment to constant variable.", "Finally", "line"]);
  });
});
