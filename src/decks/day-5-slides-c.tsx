import { SlideLayout } from "../presentation/SlideLayout";
import { slide } from "../presentation/lesson-helpers";
import { Callout, Lesson, PartOpener, Rules } from "../presentation/lesson-kit";
import type { SlideDefinition } from "../presentation/types";
import { Quiz, type QuizItem } from "./day-1-ui";
import { Steps } from "./day-3-parts";
import {
  BomMap,
  GlobalLab,
  HistoryLab,
  LocationLab,
  NowTable,
  PopupLab,
  ScrollLab,
  SizeDiagram,
  TimersLab,
} from "./day-5-bom";
import { DEMOS5, type Demo5Id } from "./day-5-data";
import { K7, Table, side } from "./day-5-kit";
import { PredictPage } from "./day-5-live";
import { Demo5 } from "./day-5-pair";

/** One quiz question: the right answer is whatever the demo really prints (verified by tests). */
export interface QuizSpec {
  id: Demo5Id;
  wrong: string[];
  /** Where the real answer sits among the options. */
  at: number;
  why: string;
}

export const QUIZ5_SPECS: QuizSpec[] = [
  {
    id: "collections",
    wrong: ["function · function", "undefined · undefined", "function · undefined"],
    at: 0,
    why: "An HTMLCollection has no forEach; a NodeList does. The loop then prints each paragraph.",
  },
  {
    id: "content-write",
    wrong: ["<mark>From JS</mark> · <mark>From JS</mark>", "From JS · From JS", "undefined"],
    at: 1,
    why: "innerText stores the tags as plain, escaped text; innerHTML parses them into a real <mark> element.",
  },
  {
    id: "append-vs",
    wrong: [
      "true · <i></i> · <b></b> and text",
      "false · undefined · <b></b>",
      "true · true · <b></b><i></i>",
    ],
    at: 2,
    why: "appendChild returns the node it added; append returns undefined. Both add to the end, in order.",
  },
  {
    id: "ev-remove",
    wrong: ["Hello · Hello · World", "Hello · World · Hello", "World · World · World"],
    at: 2,
    why: "The first listener removes itself after one run. The second one keeps answering every click.",
  },
  {
    id: "prop-capture",
    wrong: [
      "Link (target) · Paragraph (bubbling) · Div (capturing)",
      "Div (capturing) · Paragraph (bubbling) · Link (target)",
      "Link (target)",
    ],
    at: 1,
    why: "Capturing goes down first, then the target, then bubbling goes back up.",
  },
  {
    id: "deleg-parent",
    wrong: ["3 listeners · active: Home", "1 listener · active: About", "1 listener"],
    at: 3,
    why: "One listener sits on the list. e.target is the clicked item; the class check passes, so it becomes active.",
  },
  {
    id: "style-css-text",
    wrong: ["color: blue; background-color: khaki; padding: 10px;", "color: blue;", "undefined"],
    at: 2,
    why: "cssText replaces all inline styles, so the earlier color is gone.",
  },
  {
    id: "timer-interval",
    wrong: [
      "0s tick 1 · 0s tick 2 · 0s tick 3",
      "1s tick 1 · 2s tick 2 · 3s tick 3 · 4s tick 4",
      "3s tick 3",
    ],
    at: 1,
    why: "setInterval repeats every second. At the third tick clearInterval(timer) stops it.",
  },
];

const real = (id: Demo5Id) => DEMOS5[id].out.map((l) => l.replace(/\s{2,}/g, " ")).join(" · ");

export const QUIZ5: QuizItem[] = QUIZ5_SPECS.map((s) => {
  const answer = real(s.id);
  const options = [...s.wrong];
  options.splice(s.at, 0, answer);
  return { code: DEMOS5[s.id].code, options, correct: answer, why: s.why };
});

/** BOM, practice, recap and closing. */
export const slidesC: SlideDefinition[] = [
  slide("day-5-bom-part", "BOM", (p) => (
    <PartOpener
      {...p}
      part="07"
      title="BOM: the browser"
      blurb="The page was one part of the browser. Now meet the rest: the window, the screen, the address, the history and the clock."
      topics={["window", "screen and location", "history and navigator", "Timers"]}
    />
  )),

  slide("day-5-bom-map", "DOM is a branch of BOM", (p) => (
    <Lesson {...p} kicker={K7} title="document is one branch of window">
      <BomMap />
    </Lesson>
  )),

  slide("day-5-bom-global", "Globals live on window", (p) => (
    <Lesson {...p} kicker={K7} title="window is the global object">
      <GlobalLab />
    </Lesson>
  )),

  slide("day-5-bom-window", "window facts", (p) => (
    <Lesson {...p} kicker={K7} title="window.console, window.document, window.alert">
      <div className="ls-cols" style={side("1.2fr 1fr")}>
        <Demo5 id="bom-window" size="sm" />
        <Steps
          items={[
            <>
              <code>console</code> and <code>document</code> are properties of <code>window</code>.
            </>,
            <>
              That is why you can write <code>alert("hi")</code> without <code>window.</code>.
            </>,
            <>
              <code>var</code> and function declarations land on it too. <code>let</code> does not.
            </>,
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-bom-sizes", "Window sizes", (p) => (
    <Lesson {...p} kicker={K7} title="innerWidth, innerHeight, outerWidth, outerHeight">
      <div className="ls-cols" style={side("700px 1fr")}>
        <Steps
          items={[
            <>
              <code>inner</code>: the page area you can draw in.
            </>,
            <>
              <code>outer</code>: the whole browser window, toolbars included.
            </>,
            <>
              <code>screen</code>: the display itself.
            </>,
          ]}
        />
        <SizeDiagram />
      </div>
    </Lesson>
  )),

  slide("day-5-bom-open", "open, focus, close", (p) => (
    <Lesson {...p} kicker={K7} title="open() returns the window it opened">
      <PopupLab fns={["open", "focus", "close"]} />
    </Lesson>
  )),

  slide("day-5-bom-move", "move and resize", (p) => (
    <Lesson {...p} kicker={K7} title="moveTo, moveBy, resizeTo, resizeBy">
      <PopupLab fns={["open", "moveTo", "moveBy", "resizeTo", "resizeBy", "close"]} />
    </Lesson>
  )),

  slide("day-5-bom-move-table", "To or by", (p) => (
    <Lesson {...p} kicker={K7} title="To means a place, by means a step">
      <Table
        cols="360px 1fr"
        head={["method", "meaning"]}
        size={28}
        mono={1}
        rows={[
          ["moveTo(x, y)", "put the window at exactly x, y"],
          ["moveBy(dx, dy)", "shift it from where it is now"],
          ["resizeTo(w, h)", "make it exactly w by h"],
          ["resizeBy(dw, dh)", "grow or shrink it by that much"],
        ]}
      />
      <Callout kind="tip">
        Browsers only allow these on windows your script opened, after a click.
      </Callout>
    </Lesson>
  )),

  slide("day-5-bom-scroll", "Scroll", (p) => (
    <Lesson {...p} kicker={K7} title="scrollY, scrollTo, scrollBy and a back-to-top button">
      <ScrollLab />
    </Lesson>
  )),

  slide("day-5-bom-scroll-table", "Scroll methods", (p) => (
    <Lesson {...p} kicker={K7} title="Reading and moving the scroll position">
      <Table
        cols="440px 1fr"
        head={["", "meaning"]}
        size={27}
        mono={1}
        rows={[
          ["scrollX, scrollY", "how far the page is scrolled now"],
          ["scrollTo(x, y)", "jump to a place"],
          ["scrollBy(dx, dy)", "move by a step"],
          ["scroll({ top: 0, behavior: 'smooth' })", "options object, animated"],
          ["window.onscroll", "runs while the user scrolls"],
        ]}
      />
    </Lesson>
  )),

  slide("day-5-bom-screen", "screen", (p) => (
    <Lesson {...p} kicker={K7} title="screen: the visitor's display">
      <div className="ls-cols" style={side("1fr 1.2fr")}>
        <Steps
          items={[
            <>
              <code>width</code> and <code>height</code>: the full display.
            </>,
            <>
              <code>availWidth</code> and <code>availHeight</code>: minus the taskbar.
            </>,
            <>
              <code>colorDepth</code>: bits per pixel.
            </>,
          ]}
        />
        <NowTable
          rows={[
            ["screen.width", (n) => String(n.sw)],
            ["screen.height", (n) => String(n.sh)],
            ["screen.availWidth", (n) => String(n.aw)],
            ["screen.availHeight", (n) => String(n.ah)],
            ["screen.colorDepth", (n) => String(n.colorDepth)],
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-bom-location", "location", (p) => (
    <Lesson {...p} kicker={K7} title="location: every part of the address">
      <LocationLab />
    </Lesson>
  )),

  slide("day-5-bom-history", "history", (p) => (
    <Lesson {...p} kicker={K7} title="history: back, forward and go">
      <HistoryLab />
    </Lesson>
  )),

  slide("day-5-bom-assign", "assign and replace", (p) => (
    <Lesson {...p} kicker={K7} title="assign adds a page, replace swaps it">
      <HistoryLab withLocation />
    </Lesson>
  )),

  slide("day-5-bom-navigator", "navigator", (p) => (
    <Lesson {...p} kicker={K7} title="navigator: the browser and its setup">
      <div className="ls-cols" style={side("1fr 1.2fr")}>
        <Steps
          items={[
            <>
              <code>onLine</code>: is there a connection?
            </>,
            <>
              <code>language</code>: the preferred language.
            </>,
            <>
              <code>languages</code>: the whole list, in order.
            </>,
          ]}
        />
        <NowTable
          rows={[
            ["navigator.onLine", (n) => String(n.online)],
            ["navigator.language", (n) => n.language],
            ["navigator.languages", (n) => n.languages],
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-bom-timeout", "setTimeout", (p) => (
    <Lesson {...p} kicker={K7} title="setTimeout runs a function once, later">
      <TimersLab id="timer-timeout" />
    </Lesson>
  )),

  slide("day-5-bom-interval", "setInterval", (p) => (
    <Lesson {...p} kicker={K7} title="setInterval repeats until clearInterval">
      <TimersLab id="timer-interval" />
    </Lesson>
  )),

  slide("day-5-bom-timers-table", "Timers", (p) => (
    <Lesson {...p} kicker={K7} title="Three timer functions">
      <Table
        cols="440px 1fr"
        head={["function", "does"]}
        size={27}
        mono={1}
        rows={[
          ["setTimeout(fn, ms)", "runs fn once after ms milliseconds"],
          ["setInterval(fn, ms)", "runs fn again and again every ms"],
          ["clearInterval(timer)", "stops it, using the value setInterval returned"],
        ]}
      />
      <Callout kind="mistake">
        Keep the returned value: <code>var timer = setInterval(…)</code>. Without it you cannot stop
        the interval.
      </Callout>
    </Lesson>
  )),

  slide("day-5-check-bom", "Check: globals", (p) => (
    <Lesson {...p} kicker={K7} title="What does this print?">
      <PredictPage
        id="bom-global"
        options={[
          "10 10 · 20 20 · true",
          "10 10 · 20 undefined · true",
          "undefined 10 · 20 20 · false",
        ]}
        why="var and function declarations become properties of window. let does not, so window.b is undefined."
      />
    </Lesson>
  )),

  slide("day-5-quiz", "Quiz", (p) => (
    <Lesson {...p} kicker="Day 05 · Practice" title="Predict the output">
      <Quiz items={QUIZ5} />
    </Lesson>
  )),

  slide("day-5-recap", "Recap", (p) => (
    <Lesson {...p} kicker="Day 05 · Recap" title="Day 5 in one page">
      <div
        className="ls-cols"
        style={{ gridTemplateColumns: "repeat(3, 1fr)", alignItems: "start" }}
      >
        <Rules
          items={[
            { title: "Select and walk", text: "getElementById, querySelector, parentNode" },
            { title: "Content", text: "innerText, innerHTML, attributes" },
            { title: "Create", text: "createElement, append, insertAdjacent" },
          ]}
        />
        <Rules
          start={4}
          items={[
            { title: "Events", text: "addEventListener, e, preventDefault" },
            { title: "Delegation", text: "Bubbling lets one parent listen" },
            { title: "Style", text: "style, cssText, classList" },
          ]}
        />
        <Rules
          start={7}
          items={[
            { title: "window", text: "Sizes, open, scroll, globals" },
            { title: "location, history", text: "URL parts, assign, replace" },
            { title: "Timers", text: "setTimeout, setInterval, clear" },
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-closing", "Questions", (p) => (
    <SlideLayout {...p} theme="ink" kicker="Day 05 · Closing">
      <div className="closing-content">
        <div className="slide-kicker">End of Day 05</div>
        <h2 className="slide-title-lg">
          Questions?
          <br />
          <span className="text-primary">Time to practice.</span>
        </h2>
        <p className="slide-body-lg">
          Self study: textContent, and how a script differs when it uses defer.
        </p>
      </div>
    </SlideLayout>
  )),
];
