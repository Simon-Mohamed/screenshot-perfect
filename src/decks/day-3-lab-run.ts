import { runEdited, type RunResult } from "./day-2-run";
import type { LabTask } from "./day-3-lab-data";

const MARK = "@@CHK:";

/**
 * Builds one ES5 program: the student's code, then every check of the task in the same scope.
 * `__has(re)` tests the student's source; `__n` counts console.log calls made by the student.
 */
export function buildProgram(code: string, reqs: LabTask["reqs"]): string {
  const pre = [
    `var __src = ${JSON.stringify(code)};`,
    "var __n = 0;",
    "var __log = console.log;",
    "console.log = function () { __n++; return __log.apply(console, arguments); };",
    "var __has = function (re) { return re.test(__src); };",
    "",
  ].join("\n");
  const checks = reqs
    .map((r) =>
      r.check === undefined
        ? "__res.push(null);"
        : `try { __res.push(!!(${r.check})); } catch (e) { __res.push(false); }`,
    )
    .join("\n");
  return `${pre}${code}\n;\nconsole.log = __log;\nvar __res = [];\n${checks}\n__log("${MARK}" + __res.join(","));\n`;
}

export interface LabRun {
  out: string[];
  error?: string | undefined;
  /** true / false per requirement, null for explain-it steps. Undefined when the program crashed. */
  results?: (boolean | null)[] | undefined;
}

export function readResult(r: RunResult): LabRun {
  const line = r.out.find((l) => l.startsWith(MARK));
  const out = r.out.filter((l) => !l.startsWith(MARK));
  if (!line) return { out, error: r.error };
  return {
    out,
    error: r.error,
    results: line
      .slice(MARK.length)
      .split(",")
      .map((x) => (x === "true" ? true : x === "false" ? false : null)),
  };
}

export async function runLab(code: string, task: LabTask): Promise<LabRun> {
  return readResult(await runEdited(buildProgram(code, task.reqs)));
}
