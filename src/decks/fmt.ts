/** Console-like formatting used by the displayed outputs: strings raw at the top level, quoted inside values. */
export function fmt(v: unknown, top = true): string {
  if (typeof v === "string") return top ? v : `'${v}'`;
  if (typeof v === "function") return `ƒ ${(v as { name: string }).name || "(anonymous)"}()`;
  if (Array.isArray(v))
    return v.length === 0 ? "[]" : `[${v.map((x) => fmt(x, false)).join(", ")}]`;
  if (Object.prototype.toString.call(v) === "[object Set]") {
    const s = [...(v as Set<unknown>)];
    return `Set(${s.length}) {${s.map((x) => fmt(x, false)).join(", ")}}`;
  }
  if (Object.prototype.toString.call(v) === "[object Map]") {
    const m = [...(v as Map<unknown, unknown>)];
    return `Map(${m.length}) {${m.map(([k, x]) => `${fmt(k, false)} => ${fmt(x, false)}`).join(", ")}}`;
  }
  if (v && typeof v === "object") {
    const e: [string, unknown][] = Object.entries(v as Record<string, unknown>);
    const own = Object.getOwnPropertySymbols(v);
    const name = (v as { constructor?: { name?: string } }).constructor?.name;
    const prefix = name && name !== "Object" ? `${name} ` : "";
    if (e.length === 0 && own.length === 0) return `${prefix}{}`;
    const parts = e.map(
      ([k, x]) => `${/^[A-Za-z_$][\w$]*$/.test(k) ? k : `'${k}'`}: ${fmt(x, false)}`,
    );
    for (const sy of own)
      parts.push(`${String(sy)}: ${fmt((v as Record<symbol, unknown>)[sy], false)}`);
    return `${prefix}{${parts.join(", ")}}`;
  }
  return String(v);
}
