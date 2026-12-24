import { SlideLayout } from "../presentation/SlideLayout";
import { slide } from "../presentation/lesson-helpers";
import { Added, Callout, Code, Lesson, PartOpener, Rules } from "../presentation/lesson-kit";
import type { SlideDefinition } from "../presentation/types";
import { Quiz, type QuizItem } from "./day-1-ui";
import { Steps } from "./day-3-parts";
import { DEMOS6, PREDICTS6 } from "./day-6-data";
import { K5, K6, Table, side } from "./day-6-kit";
import { CookieLab, CookieSplit, Live6, Predict6, TraceWalk } from "./day-6-ui";

export const QUIZ6: QuizItem[] = [
  {
    code: "// Which readyState means the whole response has arrived?\nif (xhr.readyState == ___) { … }",
    options: ["1", "2", "3", "4"],
    correct: "4",
    why: "readyState 4 is DONE. 2 means headers arrived and 3 means the body is still downloading.",
  },
  {
    code: "// Which status means the server says everything is fine?\nif (xhr.status == ___) { … }",
    options: ["100", "200", "404", "500"],
    correct: "200",
    why: "200 is OK. 404 is Not Found and 500 is a server error.",
  },
  {
    code: "console.log(typeof JSON.stringify({ a: 1 }));",
    options: ["object", "string", "array", "undefined"],
    correct: "string",
    why: "stringify turns an object into JSON text, which is a string. parse goes the other way.",
  },
  {
    code: "// Which one is valid JSON?",
    options: ['{ name: "ali" }', "{ 'name': 'ali' }", '{ "name": "ali" }', '{ "name": "ali", }'],
    correct: '{ "name": "ali" }',
    why: "JSON needs double quotes around keys and strings, and it never allows a trailing comma.",
  },
  {
    code: 'document.cookie = "theme=dark";\n// How long does it live?',
    options: ["For 30 days", "Until the browser is closed", "Forever", "Until the page reloads"],
    correct: "Until the browser is closed",
    why: "With no expires date it is a session cookie. It survives reloads but not closing the browser.",
  },
  {
    code: "// How do you delete a cookie?",
    options: [
      "document.cookie = null",
      "Set it again with an expiry date in the past",
      "Call document.cookie.delete()",
      "Set its value to 0",
    ],
    correct: "Set it again with an expiry date in the past",
    why: "An expiry date in the past makes the browser remove the cookie at once.",
  },
  {
    code: "try { … } catch (e) { … } finally { … }\n// When does finally run?",
    options: [
      "Only when an error happens",
      "Always, error or not",
      "Only when there is no error",
      "Never after a return",
    ],
    correct: "Always, error or not",
    why: "finally runs after try and catch whatever happened, even when the try block returns.",
  },
  {
    code: 'console.log("A");\nxhr.send();\nconsole.log("B");\n// When does the response callback run?',
    options: [
      "Between A and B",
      "Before A",
      "After B, once the response arrives",
      "Never, without a loop",
    ],
    correct: "After B, once the response arrives",
    why: "send() does not wait. The rest of the script runs first, then the callback runs when the answer is ready.",
  },
];

/** Part 05 (cookies), Part 06 (error handling), practice, recap and closing. */
export const slidesC: SlideDefinition[] = [
  // ───────────── Part 05 · Cookies
  slide("day-6-cookie-part", "Cookies", (p) => (
    <PartOpener
      {...p}
      part="05"
      title="Cookies"
      blurb="Small notes the browser keeps for a site, so it can remember who you are and what you chose."
      topics={["What a cookie is", "Session and persistent", "Read and write", "Delete"]}
    />
  )),

  slide("day-6-cookie-what", "What is a cookie", (p) => (
    <Lesson {...p} kicker={K5} title="A cookie is a small name=value note">
      <div className="ls-cols" style={side("1fr 1fr")}>
        <Steps
          items={[
            <>
              The site asks the browser to store a note: <code>theme=dark</code>.
            </>,
            <>
              The browser keeps it, <b>per website</b>.
            </>,
            <>On the next visit, the note is sent back, so the site remembers you.</>,
          ]}
        />
        <Table
          cols="1fr 1.3fr"
          head={["Good for", "Examples"]}
          size={26}
          rows={[
            ["Preferences", "theme=dark, favLang=en"],
            ["Staying signed in", "a session id from the server"],
            ["Small facts", "items seen, banner closed"],
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-6-cookie-types", "Session and persistent", (p) => (
    <Lesson {...p} kicker={K5} title="How long does a cookie live?">
      <div className="d6-two">
        <div className="d6-lane">
          <b>Session cookie</b>
          <span>No expiry date. It lives until the browser is closed.</span>
          <Code size="sm" code={`document.cookie = "theme=dark";`} />
        </div>
        <div className="d6-lane">
          <b>Persistent cookie</b>
          <span>Has an expiry date. It survives closing the browser, until that date.</span>
          <Code size="sm" code={`document.cookie =\n  "theme=dark; expires=" + date;`} />
        </div>
      </div>
    </Lesson>
  )),

  slide("day-6-cookie-set", "Write and read", (p) => (
    <Lesson {...p} kicker={K5} title="Assigning adds a cookie, it does not replace them all">
      <div className="ls-cols" style={side("1.1fr 1fr")}>
        <Live6 id="ck-two" size="md" />
        <Rules
          items={[
            {
              title: "Assign one cookie at a time",
              text: 'Each = "name=value" adds or updates one',
            },
            {
              title: "Read them all as one string",
              text: "name=value pairs joined with a semicolon",
            },
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-6-cookie-expires", "Expiry date", (p) => (
    <Lesson {...p} kicker={K5} title="Make it persistent with expires">
      <div className="ls-cols" style={side("1.15fr 1fr")}>
        <Live6 id="ck-persistent" size="sm" />
        <Steps
          items={[
            <>
              <code>new Date()</code> is now.
            </>,
            <>
              <code>setDate(getDate() + 30)</code> moves it 30 days ahead.
            </>,
            <>
              <code>"expires=" + date</code> writes that moment into the cookie.
            </>,
            <>
              <code>favLang</code> has no expiry, so it is a session cookie.
            </>,
          ]}
        />
      </div>
      <Added>toUTCString() prints the standard cookie date format.</Added>
    </Lesson>
  )),

  slide("day-6-cookie-lab", "Cookie lab", (p) => (
    <Lesson {...p} kicker={K5} title="Close the browser, wait a month">
      <CookieLab
        variants={[
          { id: "mix", label: "Session + persistent", code: DEMOS6["ck-persistent"].code },
          { id: "two", label: "Two session cookies", code: DEMOS6["ck-two"].code },
          { id: "del", label: "Delete", code: DEMOS6["ck-delete"].code },
        ]}
      />
    </Lesson>
  )),

  slide("day-6-cookie-read", "Read one value", (p) => (
    <Lesson {...p} kicker={K5} title="Pick one value out of the string">
      <CookieSplit />
    </Lesson>
  )),

  slide("day-6-cookie-helper", "A getCookie helper", (p) => (
    <Lesson {...p} kicker={K5} title="Do not count positions: look up by name">
      <div className="ls-cols" style={side("1.2fr 1fr")}>
        <Live6 id="ck-getcookie" size="sm" xs />
        <Rules
          items={[
            { title: "split once, loop through", text: "Each piece is split again at =" },
            { title: "Match the name", text: "The order of cookies no longer matters" },
            { title: "Return null when missing", text: "So the caller can tell" },
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-6-cookie-delete", "Delete a cookie", (p) => (
    <Lesson {...p} kicker={K5} title="Delete by expiring it yesterday">
      <div className="ls-cols" style={side("1.2fr 1fr")}>
        <Live6 id="ck-delete" size="sm" />
        <Rules
          items={[
            { title: "There is no delete function", text: "You overwrite the cookie instead" },
            { title: "Expiry in the past", text: "setDate(getDate() - 1) is yesterday" },
            { title: "The browser removes it", text: "Both cookies are gone" },
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-6-cookie-predict", "Predict cookies", (p) => (
    <Lesson {...p} kicker={K5} title="Predict: set, then delete">
      <Predict6 id="ck-delete" {...PREDICTS6["ck-delete"]!} />
    </Lesson>
  )),

  // ───────────── Part 06 · Error handling
  slide("day-6-err-part", "Error handling", (p) => (
    <PartOpener
      {...p}
      part="06"
      title="Error handling"
      blurb="Things go wrong. Good code expects it, stays calm, and keeps the rest of the program alive."
      topics={["Errors stop the script", "try / catch / finally", "The error object", "throw"]}
    />
  )),

  slide("day-6-err-stop", "An error stops everything", (p) => (
    <Lesson {...p} kicker={K6} title="An uncaught error stops the script right there">
      <TraceWalk
        id="err-stop"
        notes={{
          1: "user holds null: nothing, on purpose.",
          2: "Line 1 prints normally.",
          3: "null has no properties. Reading user.name is impossible, so JavaScript throws a TypeError.",
        }}
      />
    </Lesson>
  )),

  slide("day-6-err-types", "Kinds of errors", (p) => (
    <Lesson {...p} kicker={K6} title="Each error has a name that tells you what broke">
      <div className="ls-cols" style={side("1fr 1fr")}>
        <Table
          cols="1fr 1.6fr"
          head={["Name", "Typical cause"]}
          mono={1}
          size={24}
          rows={[
            ["SyntaxError", "Code or JSON that is not written correctly"],
            ["ReferenceError", "Using a variable that does not exist"],
            ["TypeError", "Using a value the wrong way (null.name)"],
            ["RangeError", "A number outside what is allowed"],
          ]}
        />
        <Live6 id="err-types" size="sm" wrap xs />
      </div>
    </Lesson>
  )),

  slide("day-6-try-catch", "try / catch / finally", (p) => (
    <Lesson {...p} kicker={K6} title="try, catch, finally: when nothing goes wrong">
      <TraceWalk
        id="try-ok"
        notes={{
          2: "Inside try. A normal assignment, no error.",
          4: "Still inside try.",
          5: "Prints 15.",
          8: "catch was skipped completely: nothing was thrown. The finally block starts: it always runs.",
          9: "Prints Finally.",
          11: "The program carries on after the whole block.",
        }}
      />
    </Lesson>
  )),

  slide("day-6-try-error", "When try fails", (p) => (
    <Lesson {...p} kicker={K6} title="When an error happens, jump to catch">
      <TraceWalk
        id="try-const"
        notes={{
          2: "const x = 5 works.",
          3: "x is a constant. Assigning to it throws a TypeError, and the rest of try is abandoned.",
          7: "Control jumps to catch. error holds the problem.",
          8: "We print its name and its message.",
          9: "The finally block starts. It runs after catch, whatever happened.",
          10: "Prints Finally.",
          12: "The error was handled, so the program is not stopped.",
        }}
      />
    </Lesson>
  )),

  slide("day-6-try-predict", "Predict try", (p) => (
    <Lesson {...p} kicker={K6} title="Predict: what prints?">
      <Predict6 id="try-const" {...PREDICTS6["try-const"]!} />
    </Lesson>
  )),

  slide("day-6-err-object", "The error object", (p) => (
    <Lesson {...p} kicker={K6} title="catch receives an error object">
      <div className="ls-cols" style={side("1fr 1fr")}>
        <Code
          size="md"
          label="Inside catch (error)"
          code={`catch (error) {\n  console.log(error.name);\n  console.log(error.message);\n}`}
        />
        <Rules
          items={[
            { title: "error.name", text: "The kind: TypeError, ReferenceError…" },
            { title: "error.message", text: "A sentence describing what happened" },
            {
              title: "console.log(error)",
              text: "Prints name, message and where it happened. Great for debugging.",
            },
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-6-throw", "throw", (p) => (
    <Lesson {...p} kicker={K6} title="throw: raise your own error">
      <TraceWalk
        id="throw-div"
        size="sm"
        notes={{
          3: "JavaScript does NOT throw when dividing by zero. It returns Infinity, so we guard it ourselves.",
          6: "We decide that dividing by zero is an error.",
          7: "throw creates an error and jumps to catch at once.",
          12: "e.message is the text we passed to Error.",
          14: "The program carries on after the try / catch.",
        }}
      />
    </Lesson>
  )),

  slide("day-6-finally", "finally", (p) => (
    <Lesson {...p} kicker={K6} title="finally runs even when try returns">
      <div className="ls-cols" style={side("1.2fr 1fr")}>
        <Live6 id="finally-return" size="md" />
        <Callout kind="tip">
          Use finally for clean-up that must always happen: hiding a loading message, closing
          something you opened.
        </Callout>
      </div>
    </Lesson>
  )),

  slide("day-6-finally-predict", "Predict finally", (p) => (
    <Lesson {...p} kicker={K6} title="Predict: the order of the two lines">
      <Predict6 id="finally-return" {...PREDICTS6["finally-return"]!} />
    </Lesson>
  )),

  slide("day-6-err-async", "try and the callback", (p) => (
    <Lesson {...p} kicker={K6} title="try cannot catch errors from later">
      <div className="ls-cols" style={side("1.2fr 1fr")}>
        <Live6 id="err-async" size="sm" />
        <Rules
          items={[
            { title: "The try block ends first", text: "The callback runs after it is over" },
            { title: "The error is uncaught", text: "Nothing is around it any more" },
            {
              title: "Put try inside the callback",
              text: "Or use xhr.onerror and check xhr.status",
            },
          ]}
        />
      </div>
      <Added>This is why the Ajax slides handle errors inside the callbacks.</Added>
    </Lesson>
  )),

  // ───────────── practice, recap, closing
  slide("day-6-quiz", "Quiz", (p) => (
    <Lesson {...p} kicker="Day 06 · Check yourself" title="Quick quiz">
      <Quiz items={QUIZ6} />
    </Lesson>
  )),

  slide("day-6-recap", "Recap", (p) => (
    <Lesson {...p} kicker="Day 06 · Recap" title="What you can do now">
      <div className="ls-cols" style={side("1fr 1fr")}>
        <Rules
          items={[
            { title: "Asynchronous code", text: "Callbacks run later, the page stays alive" },
            { title: "JSON", text: "stringify before sending, parse after receiving" },
            {
              title: "Client and server",
              text: "A request goes out, a response with a status comes back",
            },
          ]}
        />
        <Rules
          start={4}
          items={[
            { title: "Ajax", text: "create, open, send, then readyState 4 and status 200" },
            {
              title: "Cookies",
              text: "name=value, session or persistent, delete with a past date",
            },
            { title: "Errors", text: "try, catch, finally, throw, and the error object" },
          ]}
        />
      </div>
    </Lesson>
  )),

  slide("day-6-closing", "Questions", (p) => (
    <SlideLayout {...p} theme="ink" kicker="Day 06 · Closing">
      <div className="closing-content">
        <div className="slide-kicker">End of Day 06</div>
        <h2 className="slide-title-lg">
          Questions?
          <br />
          <span className="text-primary">Time to practice.</span>
        </h2>
        <p className="slide-body-lg">
          Self study: what the newer fetch() does differently from XMLHttpRequest.
        </p>
      </div>
    </SlideLayout>
  )),
];
