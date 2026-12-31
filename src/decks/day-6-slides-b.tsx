import { slide } from "../presentation/lesson-helpers";
import { Added, Callout, Code, Lesson, PartOpener, Rules } from "../presentation/lesson-kit";
import type { SlideDefinition } from "../presentation/types";
import { Steps } from "./day-3-parts";
import { DEMOS6, PREDICTS6, type Demo6Id } from "./day-6-data";
import { HOST } from "./day-6-net";
import { K3, K4, Table, side } from "./day-6-kit";
import { AjaxLab, ApiExplorer, Live6, Predict6, ReqResWalk, XhrWalk } from "./day-6-ui";

const variant = (id: Demo6Id, label: string) => {
  const d = DEMOS6[id];
  return { id, label, code: d.code, ...("html" in d ? { html: d.html } : {}) };
};

/** Part 03 (client, server, API) and Part 04 (Ajax with XMLHttpRequest). */
export const slidesB: SlideDefinition[] = [
  // ───────────── Part 03 · Client, server and API
  slide("day-6-net-part", "Client, server and API", (p) => (
    <PartOpener
      {...p}
      part="03"
      title="Client, server and API"
      blurb="Every web page is a conversation: the browser asks, the server answers."
      topics={["Request and response", "API", "HTTP methods", "Status codes"]}
    />
  )),

  slide("day-6-req-res", "Request and response", (p) => (
    <Lesson {...p} kicker={K3} title="Every exchange is a request and a response">
      <ReqResWalk />
    </Lesson>
  )),

  slide("day-6-api", "API", (p) => (
    <Lesson {...p} kicker={K3} title="An API is the server's menu">
      <div className="ls-cols" style={side("1fr 1.1fr")}>
        <Table
          cols="1fr 1fr"
          head={["In a restaurant", "On the web"]}
          size={26}
          rows={[
            ["The menu lists what you can order", "The API lists what you can ask"],
            ["You tell the waiter your order", "You send a request"],
            ["The kitchen stays hidden", "The server code stays hidden"],
            ["A dish arrives", "A response arrives"],
          ]}
        />
        <Rules
          items={[
            {
              title: "API",
              text: "Application Programming Interface: the agreed way for programs to talk",
            },
            { title: "URL", text: "Where: the address of the thing you want" },
            { title: "HTTP method", text: "What to do with it: get, post, …" },
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-6-http", "Methods and status codes", (p) => (
    <Lesson {...p} kicker={K3} title="The method is the verb, the status is the verdict">
      <div className="ls-cols" style={side("1fr 1fr")}>
        <Table
          cols="0.7fr 1.4fr"
          head={["Method", "Means"]}
          mono={1}
          size={26}
          rows={[
            ["GET", "Read data. Nothing changes."],
            ["POST", "Send new data to create something."],
            ["PUT", "Replace or update existing data."],
            ["DELETE", "Remove data."],
          ]}
        />
        <Table
          cols="0.5fr 1.5fr"
          head={["Status", "Means"]}
          mono={1}
          size={26}
          rows={[
            ["200", "OK: here is what you asked for"],
            ["201", "Created: your new data is saved"],
            ["404", "Not Found: no such address or item"],
            ["500", "Server error: the server failed"],
          ]}
        />
      </div>
      <Callout kind="tip">
        The first digit is the family: 2xx success, 3xx redirect, 4xx you made a mistake, 5xx the
        server made a mistake.
      </Callout>
    </Lesson>
  )),

  slide("day-6-api-explorer", "Try the API", (p) => (
    <Lesson {...p} kicker={K3} title="Send a request, read the answer">
      <ApiExplorer />
      <Added>
        This is a practice server in the slide. It answers like jsonplaceholder.typicode.com, with 6
        posts.
      </Added>
    </Lesson>
  )),

  // ───────────── Part 04 · Ajax with XMLHttpRequest
  slide("day-6-ajax-part", "Ajax with XMLHttpRequest", (p) => (
    <PartOpener
      {...p}
      part="04"
      title="Ajax with XMLHttpRequest"
      blurb="Build a request in JavaScript, send it, and update the page when the answer comes back."
      topics={[
        "Create, configure, send",
        "readyState and status",
        "Render a table",
        "Handle failures",
      ]}
    />
  )),

  slide("day-6-xhr-steps", "Three steps", (p) => (
    <Lesson {...p} kicker={K4} title="Create, configure, send">
      <div className="ls-cols" style={side("1.2fr 1fr")}>
        <Code
          size="md"
          label="Every Ajax request starts like this"
          code={`// 1. create the request\nvar xhr = new XMLHttpRequest();\n\n// 2. configure it\nxhr.open("GET", "${HOST}/posts");\n\n// 3. send it\nxhr.send();`}
        />
        <Rules
          items={[
            { title: "Create", text: "An empty request object" },
            { title: "Configure", text: "open(method, url): nothing leaves the browser yet" },
            { title: "Send", text: "send(): the request goes out, JavaScript carries on" },
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-6-xhr-walk", "Follow one request", (p) => (
    <Lesson {...p} kicker={K4} title="Follow one request, step by step">
      <XhrWalk />
    </Lesson>
  )),

  slide("day-6-readystate", "readyState", (p) => (
    <Lesson {...p} kicker={K4} title="readyState counts the stages from 0 to 4">
      <div className="ls-cols" style={side("1fr 1fr")}>
        <Table
          cols="0.4fr 1.2fr 1.5fr"
          head={["#", "Name", "Meaning"]}
          size={24}
          rows={[
            ["0", "UNSENT", "Created, open() not called"],
            ["1", "OPENED", "open() was called"],
            ["2", "HEADERS_RECEIVED", "Status and headers arrived"],
            ["3", "LOADING", "The body is downloading"],
            ["4", "DONE", "Everything has arrived"],
          ]}
        />
        <div className="d2-col" style={{ gap: 12 }}>
          <Live6 id="xhr-states" size="sm" xs />
          <Callout kind="check">
            onreadystatechange fires on every change. We register it before open() here, so even
            stage 1 is visible.
          </Callout>
        </div>
      </div>
    </Lesson>
  )),

  slide("day-6-xhr-basic", "Check readyState and status", (p) => (
    <Lesson {...p} kicker={K4} title="Wait for 4, then check for 200">
      <div className="ls-cols" style={side("1.15fr 1fr")}>
        <Live6 id="xhr-basic" size="sm" wrap xs />
        <Rules
          items={[
            { title: "readyState == 4", text: "The response is complete" },
            { title: "status == 200", text: "The server says everything is fine" },
            {
              title: "JSON.parse(xhr.response)",
              text: "The body is text. Parse it into an array of objects.",
            },
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-6-status", "Status codes in code", (p) => (
    <Lesson {...p} kicker={K4} title="A response can arrive and still be a failure">
      <AjaxLab
        variants={[
          {
            id: "ok",
            label: "200 OK",
            code: DEMOS6["status-404"].code.replace("/posts/99", "/posts/1"),
          },
          variant("status-404", "404 Not Found"),
        ]}
        showEvents
      />
    </Lesson>
  )),

  slide("day-6-onload", "onload", (p) => (
    <Lesson {...p} kicker={K4} title="onload is the shorter way">
      <div className="ls-cols" style={side("minmax(0, 1.15fr) minmax(0, 1fr)")}>
        <Live6 id="xhr-parse" size="sm" xs wrap />
        <Table
          cols="1fr 1fr"
          head={["onreadystatechange", "onload"]}
          size={24}
          rows={[
            ["Runs on every stage", "Runs once, when the response is complete"],
            ["You check readyState == 4", "No readyState check needed"],
            ["Still check status", "Still check status"],
          ]}
        />
      </div>
      <Callout kind="tip">
        xhr.response is always text. typeof proves it: only JSON.parse turns it into an object.
      </Callout>
    </Lesson>
  )),

  slide("day-6-render-table", "Fill a table", (p) => (
    <Lesson {...p} kicker={K4} title="Server data becomes rows on the page">
      <AjaxLab
        variants={[variant("xhr-onload", "Posts → table")]}
        pageLabel="The page"
        showEvents={false}
      />
    </Lesson>
  )),

  slide("day-6-row-template", "Build one row", (p) => (
    <Lesson {...p} kicker={K4} title="What happens for each post">
      <div className="ls-cols" style={side("minmax(0, 1.55fr) minmax(0, 1fr)")}>
        <Live6 id="row-template" size="sm" xs wrap />
        <Steps
          items={[
            <>
              <code>forEach</code> visits every post in the array.
            </>,
            <>
              A template literal builds a string of HTML. <code>{"${…}"}</code> puts values in.
            </>,
            <>
              <code>insertAdjacentHTML("beforeend", row)</code> adds it at the end of the table.
            </>,
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-6-get-post", "A reusable function", (p) => (
    <Lesson {...p} kicker={K4} title="Wrap the request in a function">
      <div className="ls-cols" style={side("1.15fr 1fr")}>
        <Live6 id="get-post" size="sm" xs />
        <Rules
          items={[
            { title: "One parameter", text: "postId changes the URL each time" },
            { title: "Template literal URL", text: "`…/posts/${postId}`" },
            { title: "Both requests run together", text: "Neither waits for the other" },
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-6-order-predict", "Predict the order", (p) => (
    <Lesson {...p} kicker={K4} title="Predict: where does the response line go?">
      <Predict6 id="order-xhr" {...PREDICTS6["order-xhr"]!} />
    </Lesson>
  )),

  slide("day-6-ajax-errors", "When it goes wrong", (p) => (
    <Lesson {...p} kicker={K4} title="Three ways a request can fail">
      <AjaxLab
        variants={[
          variant("status-404", "Bad status"),
          variant("xhr-offline", "No network"),
          variant("xhr-badjson", "Bad data"),
        ]}
      />
      <Added>Handling failures connects today's two halves: Ajax and error handling.</Added>
    </Lesson>
  )),

  slide("day-6-ajax-safe", "The safe pattern", (p) => (
    <Lesson {...p} kicker={K4} title="Put it together: load posts safely">
      <AjaxLab variants={[variant("xhr-safe", "Load posts safely")]} showEvents />
    </Lesson>
  )),
];
