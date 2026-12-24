import { SlideLayout } from "../presentation/SlideLayout";
import { slide } from "../presentation/lesson-helpers";
import { Added, Callout, Code, Lesson, PartOpener, Rules } from "../presentation/lesson-kit";
import type { SlideDefinition } from "../presentation/types";
import { Steps } from "./day-3-parts";
import { K1, K2, Table, side } from "./day-6-kit";
import { DEMOS6, PREDICTS6 } from "./day-6-data";
import { AjaxLab, JsonLab, JsonXml, Live6, Predict6, Xs } from "./day-6-ui";

const two = { gridTemplateColumns: "1fr 1fr" } as const;

/** Cover, agenda, Part 01 (synchronous and asynchronous) and Part 02 (XML and JSON). */
export const slidesA: SlideDefinition[] = [
  slide("day-6-welcome", "JavaScript · Day 6", (p) => (
    <SlideLayout {...p} theme="red" kicker="Information Technology Institute" cover>
      <div className="cover-content">
        <div className="slide-kicker cover-kicker">Instructor-led training · ITI Menoufia</div>
        <h1 className="slide-title-lg">
          JavaScript
          <br />
          <span className="cover-title-soft">Day 06</span>
        </h1>
        <p className="slide-body-lg cover-description">
          Talk to servers with Ajax, remember things with cookies, and keep your code alive when
          something goes wrong.
        </p>
        <div className="cover-status">
          <span className="status-dot" />
          <span className="slide-caption">Day 06 of 06</span>
        </div>
      </div>
    </SlideLayout>
  )),

  slide("day-6-agenda", "Agenda", (p) => (
    <Lesson {...p} kicker="Day 06 · Agenda" title="Today's agenda">
      <div className="ls-cols" style={two}>
        <Rules
          items={[
            { title: "Synchronous and asynchronous", text: "Why some code must not wait" },
            { title: "XML and JSON", text: "How data travels as text" },
            { title: "Client, server and API", text: "Requests, responses, status codes" },
          ]}
        />
        <Rules
          start={4}
          items={[
            { title: "Ajax with XMLHttpRequest", text: "Fetch data and update the page" },
            { title: "Cookies", text: "Small notes the browser remembers" },
            { title: "Error handling", text: "try, catch, finally, throw" },
          ]}
        />
      </div>
    </Lesson>
  )),

  // ───────────── Part 01 · Synchronous and asynchronous
  slide("day-6-sync-part", "Synchronous and asynchronous", (p) => (
    <PartOpener
      {...p}
      part="01"
      title="Synchronous and asynchronous"
      blurb="Some work takes time. Asynchronous code lets the page keep going while it waits."
      topics={["One line at a time", "The buzzer: callbacks", "Why Ajax needs it"]}
    />
  )),

  slide("day-6-sync-async", "One line or a buzzer", (p) => (
    <Lesson {...p} kicker={K1} title="Wait in line, or take a buzzer">
      <div className="d6-two">
        <div className="d6-lane">
          <b>Synchronous</b>
          <span>
            You stand at the counter until your coffee is ready. Nobody behind you is served. Every
            line of code waits for the line before it to <em>finish</em>.
          </span>
          <Code
            size="sm"
            label="Line by line"
            code={`console.log("1");\nconsole.log("2");\nconsole.log("3");`}
            out={["1", "2", "3"]}
          />
        </div>
        <div className="d6-lane">
          <b>Asynchronous</b>
          <span>
            You order, take a buzzer, and sit down. When the coffee is ready the buzzer rings. In
            code, the buzzer is a <em>callback</em>: a function the browser calls later.
          </span>
          <Code
            size="sm"
            label="Start now, finish later"
            code={`console.log("1");\nsetTimeout(function () {\n  console.log("2");\n}, 1000);\nconsole.log("3");`}
            out={["1", "3", "2   (a second later)"]}
          />
        </div>
      </div>
    </Lesson>
  )),

  slide("day-6-timer-lab", "Ten seconds later", (p) => (
    <Lesson {...p} kicker={K1} title="Watch ten seconds pass in a moment">
      <AjaxLab
        variants={[
          {
            id: "timer",
            label: "setTimeout 10 s",
            code: DEMOS6["async-timer"].code,
            html: DEMOS6["async-timer"].html,
          },
        ]}
        pageLabel="The paragraph"
      />
      <Callout kind="tip">
        Drag the clock. The text turns yellow at 0 s because that line is not waiting for anything.
        The new text only appears at 10 s, when the callback finally runs.
      </Callout>
    </Lesson>
  )),

  slide("day-6-timer-predict", "Predict the order", (p) => (
    <Lesson {...p} kicker={K1} title="Predict: a timer of zero milliseconds">
      <Predict6 id="order-timer" {...PREDICTS6["order-timer"]!} />
    </Lesson>
  )),

  slide("day-6-why-ajax", "Why Ajax", (p) => (
    <Lesson {...p} kicker={K1} title="Ajax: ask the server without leaving the page">
      <div className="ls-cols" style={side("1.1fr 1fr")}>
        <Rules
          items={[
            {
              title: "A: Asynchronous",
              text: "The request runs in the background. The page stays alive.",
            },
            { title: "J: JavaScript", text: "Your code sends the request and uses the answer." },
            {
              title: "A: And",
              text: "Joins the two worlds, JavaScript and the data format.",
            },
            {
              title: "X: XML",
              text: "The original data format. Today most servers send JSON instead.",
            },
          ]}
        />
        <Table
          cols="1fr 1.2fr"
          head={["Without Ajax", "With Ajax"]}
          size={26}
          rows={[
            ["Every change reloads the whole page", "Only the part that changed is updated"],
            ["The user waits and loses their place", "The user keeps reading and typing"],
            ["The server sends a full page", "The server sends just the data"],
          ]}
        />
      </div>
    </Lesson>
  )),

  // ───────────── Part 02 · XML and JSON
  slide("day-6-data-part", "XML and JSON", (p) => (
    <PartOpener
      {...p}
      part="02"
      title="XML and JSON"
      blurb="A browser and a server are different programs. They need a shared text format to exchange data."
      topics={["Why a format", "XML", "JSON", "stringify and parse"]}
    />
  )),

  slide("day-6-data-why", "Data travels as text", (p) => (
    <Lesson {...p} kicker={K2} title="A JavaScript object cannot travel. Text can.">
      <div className="ls-cols" style={side("1fr 1fr")}>
        <Code
          size="md"
          label="In memory, only inside JavaScript"
          code={`var employee = {\n  id: 1,\n  name: "ali",\n  salary: 20000\n};`}
        />
        <Steps
          items={[
            <>
              A server may be written in <b>any</b> language: Java, PHP, Python…
            </>,
            <>
              Only <b>text</b> can cross the network and be understood by all of them.
            </>,
            <>
              Both sides agree on a text <b>format</b>: XML or JSON.
            </>,
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-6-xml", "XML", (p) => (
    <Lesson {...p} kicker={K2} title="XML: the data wrapped in tags">
      <div className="ls-cols" style={side("1fr 1fr")}>
        <Xs>
          <Code
            size="sm"
            label="XML"
            code={`<employees class="employees">
  <employee>
    <id>1</id>
    <name>ali</name>
    <salary>20000</salary>
  </employee>
  <employee>
    <id>2</id>
    <name>mohamed</name>
    <salary>30000</salary>
  </employee>
</employees>`}
          />
        </Xs>
        <div className="d2-col" style={{ gap: 14 }}>
          <Rules
            items={[
              { title: "eXtensible", text: "You invent the tags. They describe the data." },
              { title: "A tree like HTML", text: "Every tag opens and closes." },
            ]}
          />
          <Live6 id="xml-read" size="sm" xs label="Reading XML needs a parser" />
        </div>
      </div>
    </Lesson>
  )),

  slide("day-6-json-xml", "JSON beats XML for data", (p) => (
    <Lesson {...p} kicker={K2} title="Same data, two formats">
      <JsonXml />
    </Lesson>
  )),

  slide("day-6-json-rules", "JSON rules", (p) => (
    <Lesson {...p} kicker={K2} title="JSON looks like an object, with strict rules">
      <div className="ls-cols" style={side("1fr 1fr")}>
        <Code
          size="md"
          label="JSON"
          code={`{\n  "id": 1,\n  "name": "omar",\n  "salary": 20000\n}`}
        />
        <Rules
          items={[
            { title: "Keys in double quotes", text: "\"name\", never name or 'name'" },
            { title: "Strings in double quotes", text: "Single quotes are not allowed" },
            {
              title: "Only plain values",
              text: "string, number, true / false, null, array, object",
            },
            { title: "No extras", text: "No functions, undefined, comments, or trailing comma" },
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-6-json-lab", "Is it valid JSON?", (p) => (
    <Lesson {...p} kicker={K2} title="Break the JSON and read the error">
      <JsonLab />
    </Lesson>
  )),

  slide("day-6-json-convert", "stringify and parse", (p) => (
    <Lesson {...p} kicker={K2} title="Two methods move between object and text">
      <div className="ls-cols" style={side("1.2fr 1fr")}>
        <Live6 id="json-roundtrip" size="md" />
        <div className="d6-lane">
          <b>JSON.stringify(object)</b>
          <span>
            Object → JSON <em>string</em>. Use it before sending.
          </span>
          <b>JSON.parse(text)</b>
          <span>JSON string → real object. Use it after receiving.</span>
        </div>
      </div>
    </Lesson>
  )),

  slide("day-6-json-lost", "What stringify drops", (p) => (
    <Lesson {...p} kicker={K2} title="Not everything survives the trip">
      <div className="ls-cols" style={side("1.2fr 1fr")}>
        <Live6 id="json-lost" size="sm" wrap />
        <Rules
          items={[
            { title: "undefined and functions vanish", text: "secret and hello are gone" },
            { title: "A Date becomes a string", text: "It does not come back as a Date" },
            { title: "null is kept", text: "note: null is a real JSON value" },
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-6-json-copy", "A copy through JSON", (p) => (
    <Lesson {...p} kicker={K2} title="parse(stringify(x)) makes an independent copy">
      <div className="ls-cols" style={side("1.2fr 1fr")}>
        <Live6 id="json-copy" size="md" />
        <Callout kind="mistake">
          It works only for plain data. Functions, undefined and Dates are lost on the way, exactly
          like the previous slide.
        </Callout>
      </div>
    </Lesson>
  )),
];
