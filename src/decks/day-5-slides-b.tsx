import { slide } from "../presentation/lesson-helpers";
import { Callout, Code, Lesson, PartOpener, Rules } from "../presentation/lesson-kit";
import type { SlideDefinition } from "../presentation/types";
import { Steps } from "./day-3-parts";
import { DEMOS5, PAGES } from "./day-5-data";
import { K4, K5, K6, Table, pageOf, side, variant } from "./day-5-kit";
import { HtmlView, LivePage, PredictPage, PropLab } from "./day-5-live";
import { Demo5 } from "./day-5-pair";

const two = { gridTemplateColumns: "1fr 1fr" } as const;

const addLink = {
  label: "＋ Add a link",
  run: (root: HTMLElement) => {
    const ul = root.querySelector("#main-nav");
    if (!ul) return;
    const li = root.ownerDocument.createElement("li");
    li.className = "nav-link";
    li.textContent = `Link ${ul.children.length + 1}`;
    ul.appendChild(li);
  },
};

/** Part 04 events, Part 05 propagation and delegation, Part 06 style and classes. */
export const slidesB: SlideDefinition[] = [
  // ───────────── Part 04 · Events
  slide("day-5-events-part", "Events", (p) => (
    <PartOpener
      {...p}
      part="04"
      title="Events"
      blurb="A page comes alive when it reacts: a click, a key, a change. Learn how to listen and what the browser hands you."
      topics={[
        "Target, type, handler, event",
        "Three ways to listen",
        "The event object",
        "Keys and inputs",
      ]}
    />
  )),

  slide("day-5-event-three-ways", "Three ways to listen", (p) => (
    <Lesson {...p} kicker={K4} title="Three ways to attach a handler">
      <div className="d5-ways d5-xs">
        {[
          {
            n: "1 · Inline HTML",
            note: "JavaScript hidden inside HTML. Hard to maintain, avoid it.",
            el: null,
            label: "HTML",
            code: '<button id="btn" onclick="sayHello()">\n  Click me\n</button>',
          },
          {
            n: "2 · DOM property",
            note: "One handler per event: a second assignment replaces it.",
            el: '<button id="btn">',
            label: "JavaScript",
            code: 'var btn = document.getElementById("btn");\n\nbtn.onclick = function () {\n  console.log("Hello");\n};',
          },
          {
            n: "3 · addEventListener",
            note: "Add as many as you need. The modern choice.",
            el: '<button id="btn">',
            label: "JavaScript",
            code: 'var btn = document.getElementById("btn");\n\nbtn.addEventListener("click", function () {\n  console.log("Hello");\n});',
          },
        ].map((w) => (
          <div className="d5-way-row" key={w.n}>
            <div className="d2-col" style={{ gap: 8 }}>
              <b className="d5-way">{w.n}</b>
              <small className="d5-hint">{w.note}</small>
              {w.el && (
                <div className="d5p-sel">
                  <code className="d5p-js">btn</code>
                  <span aria-hidden="true">⟶</span>
                  <code className="d5p-el">{w.el}</code>
                </div>
              )}
            </div>
            <Code size="sm" label={w.label} code={w.code} />
          </div>
        ))}
      </div>
    </Lesson>
  )),

  slide("day-5-event-anatomy", "Anatomy of an event", (p) => (
    <Lesson {...p} kicker={K4} title="An event: something happens to an element">
      <div className="ls-cols" style={side("400px 1fr")}>
        <Rules
          items={[
            { title: "Target", text: "The element where it happened" },
            { title: "Type", text: "click, load, change…" },
            { title: "Handler", text: "The function that reacts" },
            { title: "Event object", text: "Details, passed to the handler" },
          ]}
        />
        <LivePage
          html={pageOf("ev-object")}
          variants={[variant("ev-object", "Click the button")]}
          pageHeight={150}
          codeWidth={730}
          xs
        />
      </div>
    </Lesson>
  )),

  slide("day-5-event-overwrite", "Replace or add", (p) => (
    <Lesson {...p} kicker={K4} title="Click the button: one handler or two?">
      <LivePage
        html={pageOf("ev-onclick")}
        variants={[
          variant("ev-onclick", "onclick property"),
          variant("ev-listener", "addEventListener"),
        ]}
        pageHeight={130}
      />
    </Lesson>
  )),

  slide("day-5-event-this", "this in a handler", (p) => (
    <Lesson {...p} kicker={K4} title="Inside a handler, this is the element">
      <LivePage
        html={pageOf("ev-this")}
        variants={[variant("ev-this", "this and bind")]}
        pageHeight={130}
      />
    </Lesson>
  )),

  slide("day-5-event-prevent", "preventDefault", (p) => (
    <Lesson {...p} kicker={K4} title="preventDefault stops the browser's own action">
      <LivePage
        html={pageOf("ev-prevent")}
        variants={[
          variant("ev-link-plain", "Plain handler"),
          variant("ev-prevent", "With preventDefault"),
        ]}
        pageHeight={130}
      />
    </Lesson>
  )),

  slide("day-5-event-keys", "Keyboard events", (p) => (
    <Lesson {...p} kicker={K4} title="keyup: which key, and what is in the input?">
      <LivePage
        html={pageOf("ev-keyup")}
        variants={[variant("ev-keyup", "keyup and e.key")]}
        pageHeight={130}
      />
    </Lesson>
  )),

  slide("day-5-event-input-change", "input vs change", (p) => (
    <Lesson {...p} kicker={K4} title="input fires on every key, change on leaving">
      <LivePage
        html={pageOf("ev-input-change")}
        variants={[variant("ev-input-change", "input and change")]}
        pageHeight={130}
      />
    </Lesson>
  )),

  slide("day-5-event-remove", "removeEventListener", (p) => (
    <Lesson {...p} kicker={K4} title="Remove a listener: it needs a name">
      <div className="ls-cols" style={side("1.6fr 1fr")}>
        <LivePage
          html={pageOf("ev-remove")}
          variants={[variant("ev-remove", "Hello once, World always")]}
          pageHeight={120}
          codeWidth={700}
        />
        <Callout kind="tip">
          <code>removeEventListener</code> needs the <b>same function</b> that was added. An
          anonymous function cannot be removed, so store it in a variable first.
        </Callout>
      </div>
    </Lesson>
  )),

  slide("day-5-check-events", "Check: events", (p) => (
    <Lesson {...p} kicker={K4} title="Two assignments, two clicks: what prints?">
      <PredictPage
        id="ev-onclick"
        options={["Hello · Hello 2", "Hello 2 · Hello 2", "Hello · Hello", "Hello 2"]}
        why="onclick holds one function. The second assignment replaced the first, so both clicks run Hello 2."
      />
    </Lesson>
  )),

  // ───────────── Part 05 · Propagation and delegation
  slide("day-5-prop-part", "Propagation and delegation", (p) => (
    <PartOpener
      {...p}
      part="05"
      title="Propagation and delegation"
      blurb="A click on a link is also a click on its paragraph and its div. See how the event travels, and use it to write less code."
      topics={["Capturing", "Target", "Bubbling", "Event delegation"]}
    />
  )),

  slide("day-5-prop-phases", "Three phases", (p) => (
    <Lesson {...p} kicker={K5} title="An event travels in three phases">
      <div className="ls-cols" style={side("1fr 1.3fr")}>
        <Rules
          items={[
            { title: "1 · Capturing", text: "Down from the top to the target" },
            { title: "2 · Target", text: "The element that was clicked" },
            { title: "3 · Bubbling", text: "Back up, to every ancestor" },
          ]}
        />
        <Demo5 id="prop-bubble" size="sm" />
      </div>
    </Lesson>
  )),

  slide("day-5-prop-lab", "Propagation lab", (p) => (
    <Lesson {...p} kicker={K5} title="Click a box and follow the event, step by step">
      <PropLab />
    </Lesson>
  )),

  slide("day-5-prop-capture", "Listening while capturing", (p) => (
    <Lesson {...p} kicker={K5} title="Pass true to listen on the way down">
      <div className="ls-cols" style={side("1.7fr 1fr")}>
        <Demo5 id="prop-capture" size="sm" />
        <Steps
          items={[
            <>
              The third argument of <code>addEventListener</code> is <code>true</code> for
              capturing.
            </>,
            <>Default is bubbling, so most handlers run on the way up.</>,
            <>Order: capturing, target, then bubbling.</>,
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-prop-stop", "stopPropagation", (p) => (
    <Lesson {...p} kicker={K5} title="stopPropagation ends the trip">
      <div className="ls-cols" style={side("1.7fr 1fr")}>
        <Demo5 id="prop-stop" size="sm" />
        <Steps
          items={[
            <>
              The paragraph handler calls <code>e.stopPropagation()</code>.
            </>,
            <>The event never reaches the div.</>,
            <>Use it rarely: parents that expect the event will silently miss it.</>,
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-prop-target", "target and currentTarget", (p) => (
    <Lesson {...p} kicker={K5} title="e.target and e.currentTarget">
      <div className="ls-cols" style={side("1.7fr 1fr")}>
        <Demo5 id="prop-target" size="sm" />
        <Table
          cols="260px 1fr"
          head={["", "is"]}
          size={26}
          mono={1}
          rows={[
            [<code key="a">e.target</code>, "the element the user actually clicked"],
            [<code key="b">e.currentTarget</code>, "the element the listener is attached to"],
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-check-prop", "Check: propagation", (p) => (
    <Lesson {...p} kicker={K5} title="Click the link: what prints?">
      <PredictPage
        id="prop-stop"
        options={["Link · Paragraph · Div", "Link · Paragraph", "Div · Paragraph · Link", "Link"]}
        why="Bubbling goes Link, then Paragraph. The paragraph stops propagation, so the Div never hears it."
      />
    </Lesson>
  )),

  slide("day-5-deleg-problem", "A listener on every link", (p) => (
    <Lesson {...p} kicker={K5} title="One listener per link: add a link and click it">
      <LivePage
        html={pageOf("deleg-each")}
        variants={[variant("deleg-each", "Listener on each link")]}
        extras={[addLink]}
        pageHeight={130}
        codeWidth={900}
        xs
      />
    </Lesson>
  )),

  slide("day-5-deleg-solution", "Event delegation", (p) => (
    <Lesson {...p} kicker={K5} title="Delegation: one listener on the parent">
      <LivePage
        html={pageOf("deleg-parent")}
        variants={[variant("deleg-parent", "Listener on the list")]}
        extras={[addLink]}
        pageHeight={130}
        codeWidth={900}
        xs
      />
    </Lesson>
  )),

  slide("day-5-deleg-compare", "Why delegation", (p) => (
    <Lesson {...p} kicker={K5} title="Each element or the parent?">
      <Table
        cols="360px 1fr 1fr"
        head={["", "listener on each", "delegation"]}
        size={27}
        mono={1}
        rows={[
          ["How many listeners", "one per element", "one, on the parent"],
          ["Elements added later", "have no listener", "work at once"],
          ["Which one was clicked?", "this, or e.target", "e.target, then check it"],
          ["Good for", "a few fixed elements", "lists, menus, tables"],
        ]}
      />
      <Callout kind="tip">
        Delegation works because of bubbling: the click rises from the link to the list, where the
        one listener waits.
      </Callout>
    </Lesson>
  )),

  slide("day-5-table-lab", "Practice: student table", (p) => (
    <Lesson {...p} kicker={K5} title="Practice: add and delete students">
      <LivePage
        html={pageOf("table-demo")}
        variants={[variant("table-demo", "Create + events + delegation")]}
        pageHeight={250}
        codeWidth={1000}
        xs
      />
    </Lesson>
  )),

  slide("day-5-table-template", "Strings for rows", (p) => (
    <Lesson {...p} kicker={K5} title="Building the row string">
      <div className="ls-cols" style={two}>
        <Code
          size="sm"
          label="Concatenation"
          code={'var st = "Mona";\nvar row = "<tr><td>" + st + "</td></tr>";'}
        />
        <Code
          size="sm"
          label="Template literal (ES6)"
          code={'var st = "Mona";\nvar row = `<tr><td>${st}</td></tr>`;'}
        />
      </div>
      <Callout kind="tip">
        Both build the same string. Backticks and <code>{"${ }"}</code> keep long HTML readable.
      </Callout>
    </Lesson>
  )),

  // ───────────── Part 06 · Style and classes
  slide("day-5-style-part", "Style and classes", (p) => (
    <PartOpener
      {...p}
      part="06"
      title="Style and classes"
      blurb="Change how an element looks: one property at a time, a whole style at once, or by switching CSS classes."
      topics={[
        "style.property",
        "cssText",
        "setProperty / removeProperty",
        "className and classList",
      ]}
    />
  )),

  slide("day-5-style-prop", "style property", (p) => (
    <Lesson {...p} kicker={K6} title="element.style: change what you see">
      <LivePage
        html={pageOf("style-prop")}
        variants={[
          variant("style-prop", "style.color"),
          variant("style-css-text", "style.cssText"),
        ]}
        pageHeight={130}
      />
    </Lesson>
  )),

  slide("day-5-style-set", "setProperty and removeProperty", (p) => (
    <Lesson {...p} kicker={K6} title="setProperty and removeProperty use CSS names">
      <LivePage
        html={pageOf("style-set-property")}
        variants={[variant("style-set-property", "setProperty / removeProperty")]}
        pageHeight={130}
      />
    </Lesson>
  )),

  slide("day-5-style-compare", "Style approaches", (p) => (
    <Lesson {...p} kicker={K6} title="Four ways to write inline style">
      <Table
        cols="360px 1fr"
        head={["way", "remember"]}
        size={27}
        mono={1}
        rows={[
          ["style.backgroundColor", "camelCase name, one property"],
          ["style.cssText", "a whole string, replaces ALL inline styles"],
          ["style.setProperty(name, v)", "CSS name with a hyphen: background-color"],
          ["style.removeProperty(name)", "removes just that one property"],
        ]}
      />
      <Callout kind="mistake">
        <code>cssText</code> erases the styles set before it. Use it to set everything at once, not
        to add one more.
      </Callout>
    </Lesson>
  )),

  slide("day-5-class-name", "className and classList", (p) => (
    <Lesson {...p} kicker={K6} title="Switch classes instead of writing styles">
      <LivePage
        html={pageOf("class-name")}
        variants={[variant("class-name", "className"), variant("class-list", "classList")]}
        pageHeight={130}
      />
    </Lesson>
  )),

  slide("day-5-class-methods", "classList methods", (p) => (
    <Lesson {...p} kicker={K6} title="classList: add, remove, toggle, contains, length">
      <Table
        cols="360px 1fr"
        head={["classList", "does"]}
        size={27}
        mono={1}
        rows={[
          ["add(name)", "adds the class if it is missing"],
          ["remove(name)", "removes it; a missing class is no error"],
          ["toggle(name)", "adds it if absent, removes it if present"],
          ["contains(name)", "true or false"],
          ["length", "how many classes the element has"],
        ]}
      />
      <Callout kind="tip">
        <code>className = "x"</code> replaces every class. <code>classList.add("x")</code> keeps the
        others.
      </Callout>
    </Lesson>
  )),

  slide("day-5-check-style", "Check: classList", (p) => (
    <Lesson {...p} kicker={K6} title="Starting from class card big: what prints?">
      <PredictPage
        id="class-list"
        options={[
          "card big test dark · true · 4",
          "card test · true · 2",
          "test · true · 1",
          "card test dark · false · 3",
        ]}
        why="add test, remove big, then toggle dark twice: on, then off. Left: card and test, so length is 2."
      />
    </Lesson>
  )),
];

void DEMOS5;
void side;
