/** Pure models behind the Day 5 BOM simulations (tested in src/test/day-5.test.ts). */

/* ───────── window.open and the popup it returns ───────── */

export const SCREEN = { w: 1200, h: 700 } as const;

export interface PopupWin {
  x: number;
  y: number;
  w: number;
  h: number;
  focused: boolean;
}

/** "width=200,height=200,left=200,top=100" → numbers (missing keys fall back to defaults). */
export function parseFeatures(features: string): {
  width: number;
  height: number;
  left: number;
  top: number;
} {
  const o: Record<string, number> = { width: 400, height: 300, left: 100, top: 100 };
  for (const part of features.split(",")) {
    const [k, v] = part.split("=").map((s) => s.trim());
    if (k && v !== undefined && k in o && !Number.isNaN(Number(v))) o[k] = Number(v);
  }
  return o as { width: number; height: number; left: number; top: number };
}

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

/** Browsers keep a popup at least 100×100 and on the screen. */
export function place(w: PopupWin): PopupWin {
  const width = clamp(w.w, 100, SCREEN.w);
  const height = clamp(w.h, 100, SCREEN.h);
  return {
    ...w,
    w: width,
    h: height,
    x: clamp(w.x, 0, SCREEN.w - width),
    y: clamp(w.y, 0, SCREEN.h - height),
  };
}

export const openPopup = (features: string): PopupWin => {
  const f = parseFeatures(features);
  return place({ x: f.left, y: f.top, w: f.width, h: f.height, focused: true });
};
export const moveTo = (w: PopupWin, x: number, y: number) => place({ ...w, x, y });
export const moveBy = (w: PopupWin, dx: number, dy: number) =>
  place({ ...w, x: w.x + dx, y: w.y + dy });
export const resizeTo = (w: PopupWin, width: number, height: number) =>
  place({ ...w, w: width, h: height });
export const resizeBy = (w: PopupWin, dw: number, dh: number) =>
  place({ ...w, w: w.w + dw, h: w.h + dh });

/* ───────── history: a list of pages and a pointer ───────── */

export interface Hist {
  pages: string[];
  i: number;
}
export const histStart = (): Hist => ({ pages: ["home.html"], i: 0 });
/** location.assign(url) (or a link click): adds an entry and drops everything ahead. */
export const histAssign = (h: Hist, page: string): Hist => ({
  pages: [...h.pages.slice(0, h.i + 1), page],
  i: h.i + 1,
});
/** location.replace(url): swaps the current entry, so Back cannot return to it. */
export const histReplace = (h: Hist, page: string): Hist => ({
  pages: h.pages.map((p, k) => (k === h.i ? page : p)),
  i: h.i,
});
/** history.go(n): history.back() is go(-1), forward() is go(1). Out of range does nothing. */
export const histGo = (h: Hist, n: number): Hist => {
  const t = h.i + n;
  return t < 0 || t >= h.pages.length ? h : { ...h, i: t };
};

/* ───────── location: the parts of a URL ───────── */

export interface UrlPart {
  prop: "protocol" | "hostname" | "port" | "pathname" | "search" | "hash";
  text: string;
}

/** Splits a URL string into the pieces `location` names. Returns undefined when it is not a valid URL. */
export function urlParts(s: string): { parts: UrlPart[]; url: URL } | undefined {
  let url: URL;
  try {
    url = new URL(s);
  } catch {
    return undefined;
  }
  const m = /^([a-z][a-z0-9+.-]*:)(\/\/)?([^/:?#]*)(:\d+)?([^?#]*)(\?[^#]*)?(#.*)?$/i.exec(s);
  if (!m) return undefined;
  const parts: UrlPart[] = [{ prop: "protocol", text: `${m[1]}${m[2] ?? ""}` }];
  if (m[3]) parts.push({ prop: "hostname", text: m[3] });
  if (m[4]) parts.push({ prop: "port", text: m[4] });
  if (m[5]) parts.push({ prop: "pathname", text: m[5] });
  if (m[6]) parts.push({ prop: "search", text: m[6] });
  if (m[7]) parts.push({ prop: "hash", text: m[7] });
  return { parts, url };
}
