import { SlideLayout } from "../presentation/SlideLayout";
import { slide } from "../presentation/lesson-helpers";
import { Callout, Chips, Code, Lesson, PartOpener, Rules } from "../presentation/lesson-kit";
import { DomSelectLab, DomTraverseLab, DomTree } from "../presentation/labs";
import type { SlideDefinition } from "../presentation/types";
import { PAGE } from "./day-3-data";
import { PREDICTS, Predict } from "./day-3-enhanced";
import { Steps } from "./day-3-parts";
import { PAGES } from "./day-5-data";
import { Demo5, DomDemo } from "./day-5-pair";
import { Demo5View } from "./day-5-live";
import { K1, K2, K3, Table, pageOf, side, tbl, variant } from "./day-5-kit";
import { AttrLab, ContentLab, DomWalk, HtmlView, InsertLab, LivePage } from "./day-5-live";

const two = { gridTemplateColumns: "1fr 1fr" } as const;

/**
 * Cover, agenda, Part 01 (the DOM section recovered from Day 3, now with its own IDs), Part 02
 * (content, collections, attributes) and Part 03 (creating elements).
 */
export const slidesA: SlideDefinition[] = [
  slide("day-5-welcome", "JavaScript · Day 4", (p) => (
    <SlideLayout {...p} theme="red" kicker="Information Technology Institute" cover>
      <div className="cover-content">
        <div className="slide-kicker cover-kicker">Instructor-led training · ITI Menoufia</div>
        <h1 className="slide-title-lg">
          JavaScript
          <br />
          <span className="cover-title-soft">Day 04</span>
        </h1>
        <p className="slide-body-lg cover-description">
          The DOM and the BOM: control the page, react to the user, and talk to the browser itself.
        </p>
        <div className="cover-status">
          <span className="status-dot" />
          <span className="slide-caption">Day 04 of 06</span>
        </div>
      </div>
    </SlideLayout>
  )),

  slide("day-5-agenda", "Agenda", (p) => (
    <Lesson {...p} kicker="Day 04 · Agenda" title="Today's agenda">
      <div className="ls-cols" style={two}>
        <Rules
          items={[
            { title: "DOM: find and walk", text: "Select elements, move through the tree" },
            { title: "Content and attributes", text: "innerText, innerHTML, getAttribute" },
            { title: "Create elements", text: "createElement, append, insertAdjacent" },
            { title: "Events", text: "Listeners, the event object, keys" },
          ]}
        />
        <Rules
          start={5}
          items={[
            { title: "Propagation and delegation", text: "Capturing, bubbling, one listener" },
            { title: "Style and classes", text: "style, cssText, classList" },
            { title: "BOM: window, screen, location", text: "Sizes, popups, scroll, URL" },
            { title: "BOM: history, navigator, timers", text: "setTimeout, setInterval" },
          ]}
        />
      </div>
    </Lesson>
  )),

  // ───────────── Part 01 · DOM: find and walk (recovered from Day 3)
  slide("day-5-dom-part", "DOM", (p) => (
    <PartOpener
      {...p}
      part="01"
      title="DOM: find and walk"
      blurb="The page as a tree of objects, and how JavaScript finds its parts and moves between them."
      topics={["The DOM tree", "Select elements", "querySelector", "Walk the tree"]}
    />
  )),

  slide("day-5-dom-tree", "The page and its tree", (p) => (
    <Lesson {...p} kicker={K1} title="The browser turns HTML into a tree">
      <div className="ls-cols" style={side("1fr 1fr")}>
        <Code size="sm" label="HTML · menu.html" code={PAGE} />
        <DomTree html={PAGE} />
      </div>
    </Lesson>
  )),

  slide("day-5-dom-shortcuts", "Shortcuts on document", (p) => (
    <Lesson {...p} kicker={K1} title="document already holds shortcuts">
      <div className="ls-cols" style={side("1.25fr 1fr")}>
        <Demo5 strip={false} id="doc-props" size="sm" />
        <Steps
          items={[
            <>
              <code>document.title</code> and <code>document.body</code> reach the page and its
              body.
            </>,
            <>
              <code>document.forms</code>, <code>images</code> and <code>links</code> are
              collections of every form, image and link.
            </>,
            <>
              Pick one with an index: <code>document.links[1]</code>.
            </>,
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-dom-null", "When is the page ready?", (p) => (
    <Lesson {...p} kicker={K1} title="Select only what already exists">
      <div className="ls-cols" style={side("1.2fr 1fr")}>
        <DomDemo strip={false} id="dom-null" size="sm" label="Script ran on an empty page" />
        <Callout kind="mistake">
          A script placed before the elements runs before they exist, so the search finds{" "}
          <code>null</code>. Put the script at the end of the body, or use <code>defer</code>.
        </Callout>
      </div>
    </Lesson>
  )),

  slide("day-5-dom-id", "getElementById", (p) => (
    <Lesson {...p} kicker={K1} title="getElementById">
      <div className="ls-cols" style={side("1.2fr 1fr")}>
        <DomDemo strip={false} id="dom-id" size="sm" />
        <Steps
          items={[
            <>
              Finds the <b>one</b> element with that id.
            </>,
            <>
              No match gives <code>null</code>.
            </>,
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-dom-class-tag", "By class and tag", (p) => (
    <Lesson {...p} kicker={K1} title="getElementsByClassName and getElementsByTagName">
      <div className="ls-cols" style={side("1.2fr 1fr")}>
        <DomDemo id="dom-class-tag" size="sm" />
        <Steps
          items={[
            <>
              They return a <b>collection</b>, even for one match.
            </>,
            <>
              Pick one with an index: <code>items[1]</code>.
            </>,
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-dom-name", "getElementsByName", (p) => (
    <Lesson {...p} kicker={K1} title="getElementsByName">
      <div className="ls-cols" style={side("1.2fr 1fr")}>
        <DomDemo strip={false} id="dom-name" size="sm" />
        <Steps
          items={[
            <>
              Matches the <code>name</code> attribute.
            </>,
            <>Typical for a group of radio buttons.</>,
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-dom-query", "querySelector", (p) => (
    <Lesson {...p} kicker={K1} title="querySelector and querySelectorAll">
      <div className="ls-cols" style={side("1.2fr 1fr")}>
        <DomDemo strip={false} id="dom-query" size="sm" />
        <Steps
          items={[
            <>
              They take any CSS selector: <code>#id</code>, <code>.class</code>, <code>tag</code>.
            </>,
            <>
              <code>querySelector</code> returns the first match.
            </>,
            <>
              <code>querySelectorAll</code> returns all matches.
            </>,
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-dom-select-lab", "Selection lab", (p) => (
    <Lesson {...p} kicker={K1} title="Try each method on the page">
      <DomSelectLab html={PAGE} />
    </Lesson>
  )),

  slide("day-5-dom-compare", "Selection methods compared", (p) => (
    <Lesson {...p} kicker={K1} title="Which method returns what?">
      <Table
        cols="400px 260px 1fr"
        head={["method", "you pass", "you get"]}
        mono={1}
        size={28}
        rows={[
          ["getElementById", "an id", "one element, or null"],
          ["getElementsByClassName", "a class name", "HTMLCollection (live)"],
          ["getElementsByTagName", "a tag name", "HTMLCollection (live)"],
          ["getElementsByName", "a name attribute", "NodeList (live)"],
          ["querySelector", "a CSS selector", "first match, or null"],
          ["querySelectorAll", "a CSS selector", "NodeList (a snapshot)"],
        ]}
      />
    </Lesson>
  )),

  slide("day-5-dom-live", "Live or snapshot?", (p) => (
    <Lesson {...p} kicker={K1} title="Live collection or snapshot: add an item and see">
      <LivePage
        html={pageOf("live-collection")}
        variants={[variant("live-collection", "Add an item after selecting")]}
        pageHeight={190}
      />
    </Lesson>
  )),

  slide("day-5-dom-parent", "parent and siblings", (p) => (
    <Lesson {...p} kicker={K1} title="parentNode and sibling elements">
      <div className="ls-cols" style={side("1.2fr 1fr")}>
        <DomDemo strip={false} id="dom-parent-sibling" size="sm" />
        <Steps
          items={[
            <>
              <code>parentNode</code> is the element that contains it.
            </>,
            <>
              <code>previousElementSibling</code> and <code>nextElementSibling</code> are its
              neighbours.
            </>,
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-dom-traverse-lab", "Tree walking lab", (p) => (
    <Lesson {...p} kicker={K1} title="Click an element, then walk the tree">
      <DomTraverseLab html={PAGE} />
    </Lesson>
  )),

  slide("day-5-dom-predict", "Predict the output", (p) => (
    <Lesson {...p} kicker={K1} title="What will this print?">
      <Predict {...PREDICTS.firstchild} />
    </Lesson>
  )),

  slide("day-5-dom-first-last", "First and last child", (p) => (
    <Lesson {...p} kicker={K1} title="Answer: B. #text. Child or element child?">
      <div className="ls-cols" style={side("1.2fr 1fr")}>
        <DomDemo strip={false} id="dom-first-last" size="sm" />
        <Steps
          items={[
            <>
              The line breaks and spaces in the HTML are <b>text nodes</b>.
            </>,
            <>
              <code>firstChild</code> and <code>lastChild</code> can return them.
            </>,
            <>
              <code>firstElementChild</code> and <code>lastElementChild</code> skip them.
            </>,
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-dom-children", "childNodes vs children", (p) => (
    <Lesson {...p} kicker={K1} title="childNodes, children and childElementCount">
      <div className="ls-cols" style={side("1.2fr 1fr")}>
        <DomDemo strip={false} id="dom-children" size="sm" />
        <Steps
          items={[
            <>
              <code>childNodes</code>: everything, text nodes included: 7.
            </>,
            <>
              <code>children</code>: elements only: 3.
            </>,
            <>
              <code>childElementCount</code>: that count as a number.
            </>,
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-dom-pairs", "Node or element?", (p) => (
    <Lesson {...p} kicker={K1} title="Node versions vs element versions">
      <Table
        cols="1fr 1fr"
        head={["includes text nodes", "elements only"]}
        mono={2}
        size={34}
        rows={[
          ["firstChild", "firstElementChild"],
          ["lastChild", "lastElementChild"],
          ["childNodes", "children"],
        ]}
      />
      <Callout kind="tip">Most of the time you want the element versions.</Callout>
    </Lesson>
  )),

  slide("day-5-dom-challenge", "Challenge: walk the menu", (p) => (
    <Lesson {...p} kicker={K1} title="Your turn: walk the menu">
      <div className="ls-cols" style={two}>
        <Callout kind="challenge">
          Select the first <code>.item</code>. Print the text of its next sibling element, the{" "}
          <code>id</code> of its parent, and how many elements the parent has.
        </Callout>
        <Code
          label="Expected output"
          size="sm"
          code={"// next sibling text\n// parent id\n// parent element count"}
          out={["Coffee", "menu", "3"]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-dom-solution", "Solution: walk the menu", (p) => (
    <Lesson {...p} kicker={K1} title="Solution: walk the menu">
      <div className="ls-cols" style={side("1.2fr 1fr")}>
        <DomDemo strip={false} id="solution-dom" size="sm" />
        <Steps
          items={[
            <>Start with one selected element.</>,
            <>Move with sibling and parent properties.</>,
            <>
              <code>childElementCount</code> ignores text nodes.
            </>,
          ]}
        />
      </div>
    </Lesson>
  )),

  // ───────────── Part 02 · Content and attributes
  slide("day-5-content-part", "Content and attributes", (p) => (
    <PartOpener
      {...p}
      part="02"
      title="Content and attributes"
      blurb="Finding an element is only the start. Now read and change what is inside it and what is written on its tag."
      topics={[
        "innerText vs innerHTML",
        "Collections and forEach",
        "Attributes",
        "getAttribute and friends",
      ]}
    />
  )),

  slide("day-5-content-read", "Reading content", (p) => (
    <Lesson {...p} kicker={K2} title="Three ways to read what is inside an element">
      <div className="ls-cols" style={side("1.25fr 1fr")}>
        <div className="d2-col" style={{ gap: 14 }}>
          <HtmlView html={`<p id="p1">Hello <b>from</b> HTML</p>`} />
          <Demo5View id="content-read" size="sm" />
        </div>
        <Steps
          items={[
            <>
              <code>innerHTML</code>: the markup inside, tags included.
            </>,
            <>
              <code>innerText</code>: only the text a visitor sees.
            </>,
            <>
              <code>textContent</code>: all the text of the element. Self study.
            </>,
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-content-lab", "innerText vs innerHTML", (p) => (
    <Lesson {...p} kicker={K2} title="Write the same string with both: what changes?">
      <ContentLab />
    </Lesson>
  )),

  slide("day-5-content-compare", "Which one to use", (p) => (
    <Lesson {...p} kicker={K2} title="innerText, innerHTML and textContent">
      <Table
        cols="300px 1fr 1fr"
        head={["property", "reading it gives", "writing to it"]}
        mono={1}
        size={27}
        rows={[
          [
            "innerText",
            "the visible text, as the page shows it",
            "plain text, tags are shown as characters",
          ],
          ["innerHTML", "the HTML markup inside", "parsed as HTML: tags become elements"],
          [
            "textContent",
            "all the text, hidden text too (self study)",
            "plain text, like innerText",
          ],
        ]}
      />
      <Callout kind="mistake">
        Never put text typed by a visitor into <code>innerHTML</code>: it would run as HTML. Use{" "}
        <code>innerText</code> for plain text.
      </Callout>
    </Lesson>
  )),

  slide("day-5-collections", "HTMLCollection and NodeList", (p) => (
    <Lesson {...p} kicker={K2} title="Two kinds of collection: only one has forEach">
      <div className="ls-cols" style={side("1.25fr 1fr")}>
        <Demo5 strip={false} id="collections" size="sm" />
        <Steps
          items={[
            <>
              <code>getElementsByTagName</code> returns an <b>HTMLCollection</b>: no{" "}
              <code>forEach</code>.
            </>,
            <>
              <code>querySelectorAll</code> returns a <b>NodeList</b>: <code>forEach</code> works.
            </>,
            <>Both have a length and an index, so a normal for loop works on either.</>,
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-attr-intro", "What is an attribute?", (p) => (
    <Lesson {...p} kicker={K2} title="Attributes are the settings written on the tag">
      <div className="ls-cols" style={side("1.1fr 1fr")}>
        <div className="d2-col" style={{ gap: 18 }}>
          <HtmlView html={`<img src="imgs/coffee.png" alt="Coffee">`} />
          <Chips items={["src", "alt", "id", "class", "href", "type", "name"]} />
        </div>
        <Steps
          items={[
            <>
              An <b>attribute</b> is a name and a value inside the opening tag.
            </>,
            <>
              JavaScript reaches it in two ways: as a <b>property</b> of the element, or with{" "}
              <b>methods</b>.
            </>,
            <>Today: dot and brackets first, then the five attribute methods.</>,
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-attr-dot", "Dot and brackets", (p) => (
    <Lesson {...p} kicker={K2} title='Properties: img.alt and img["alt"]'>
      <div className="ls-cols" style={side("1.25fr 1fr")}>
        <Demo5 strip={false} id="attr-dot" size="sm" />
        <Steps
          items={[
            <>
              Dot or brackets read <b>and</b> write: <code>img.alt = "…"</code>.
            </>,
            <>
              <code>img.src</code> is the full address the browser worked out.
            </>,
            <>
              <code>getAttribute("src")</code> is exactly what the HTML says.
            </>,
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-attr-methods", "Attribute methods", (p) => (
    <Lesson {...p} kicker={K2} title="getAttribute, setAttribute, hasAttribute">
      <div className="ls-cols" style={side("1.25fr 1fr")}>
        <Demo5 id="attr-methods" size="sm" />
        <Table
          cols="1fr"
          head={["method"]}
          size={26}
          mono={1}
          rows={[
            [<code key="a">getAttribute(name)</code>],
            [<code key="b">setAttribute(name, value)</code>],
            [<code key="c">hasAttribute(name)</code>],
            [<code key="d">hasAttributes()</code>],
            [<code key="e">attributes</code>],
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-attr-remove", "removeAttribute", (p) => (
    <Lesson {...p} kicker={K2} title="removeAttribute">
      <div className="ls-cols" style={side("1.25fr 1fr")}>
        <Demo5 strip={false} id="attr-remove" size="sm" />
        <Steps
          items={[
            <>
              <code>removeAttribute("alt")</code> deletes the attribute from the tag.
            </>,
            <>
              Afterwards <code>hasAttribute</code> is <code>false</code> and{" "}
              <code>getAttribute</code> gives <code>null</code>.
            </>,
            <>
              <code>attributes.length</code> went from 3 to 2.
            </>,
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-attr-lab", "Attribute lab", (p) => (
    <Lesson {...p} kicker={K2} title="Run a line on the image and watch its attributes">
      <AttrLab />
    </Lesson>
  )),

  // ───────────── Part 03 · Create elements
  slide("day-5-create-part", "Create elements", (p) => (
    <PartOpener
      {...p}
      part="03"
      title="Create elements"
      blurb="Build new elements in memory, then put them on the page exactly where you want them."
      topics={["createElement", "createTextNode", "appendChild and append", "insertAdjacent"]}
    />
  )),

  slide("day-5-create-walk", "createElement", (p) => (
    <Lesson {...p} kicker={K3} title="A new element lives in memory first">
      <DomWalk
        html={PAGES.todo}
        watch={["list", "li"]}
        steps={[
          {
            code: 'var list = document.getElementById("todo");',
            note: "Select the list that is already on the page.",
          },
          {
            code: 'var li = document.createElement("li");',
            note: "createElement builds a new <li>. It exists, but it is not on the page yet.",
          },
          {
            code: 'li.innerText = "Buy tea";',
            note: "Fill it while it is still in memory. The page has not changed.",
          },
          {
            code: "list.appendChild(li);",
            note: "appendChild puts it last inside the list. Now the page shows it.",
          },
        ]}
      />
    </Lesson>
  )),

  slide("day-5-create-text", "createTextNode", (p) => (
    <Lesson {...p} kicker={K3} title="Text is a node too">
      <DomWalk
        html={PAGES.box}
        watch={["note", "text", "mark"]}
        steps={[
          {
            code: 'var box = document.getElementById("box");',
            note: "The empty box that will receive our nodes.",
          },
          {
            code: 'var note = document.createElement("p");',
            note: "A new <p>, in memory.",
          },
          {
            code: 'var text = document.createTextNode("Created in memory");',
            note: "createTextNode builds a text node: just text, no tag.",
          },
          {
            code: "note.appendChild(text);",
            note: "The text node becomes the child of <p>. Both are still off the page.",
          },
          {
            code: 'var mark = document.createElement("mark");',
            note: "A second element, in memory.",
          },
          {
            code: 'mark.textContent = "new";',
            note: "textContent is the short way to give an element text.",
          },
          {
            code: "box.append(note, mark);",
            note: "append takes several nodes at once and adds them all, in order.",
          },
        ]}
      />
    </Lesson>
  )),

  slide("day-5-append-vs", "appendChild vs append", (p) => (
    <Lesson {...p} kicker={K3} title="appendChild or append?">
      <div className="ls-cols" style={side("1.2fr 1fr")}>
        <Demo5 strip={false} id="append-vs" size="sm" />
        <Table
          cols="300px 1fr"
          head={["", "what it does"]}
          size={26}
          mono={1}
          rows={[
            [<code key="a">appendChild</code>, "one node only, returns that node"],
            [<code key="b">append</code>, "many nodes and strings, returns undefined"],
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-insert-intro", "insertAdjacent", (p) => (
    <Lesson {...p} kicker={K3} title="Four places around any element">
      <div className="ls-cols" style={side("1.3fr 1fr")}>
        <Demo5 strip={false} id="adjacent" size="sm" wrap />
        <Steps
          items={[
            <>
              <code>insertAdjacentElement</code> takes an element.
            </>,
            <>
              <code>insertAdjacentHTML</code> takes a string and parses it.
            </>,
            <>
              <code>insertAdjacentText</code> takes a string and keeps it as text.
            </>,
            <>
              Position: <code>beforebegin</code>, <code>afterbegin</code>, <code>beforeend</code>,{" "}
              <code>afterend</code>.
            </>,
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-5-insert-lab", "insertAdjacent lab", (p) => (
    <Lesson {...p} kicker={K3} title="Pick a method and a place: see where it lands">
      <InsertLab />
    </Lesson>
  )),
];

void tbl;
