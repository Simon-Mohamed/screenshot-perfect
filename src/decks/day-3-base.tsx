import { SlideLayout } from "../presentation/SlideLayout";
import { slide } from "../presentation/lesson-helpers";
import {
  Callout,
  Cells,
  Chips,
  Code,
  Ledger,
  Lesson,
  Note,
  PartOpener,
  Rules,
} from "../presentation/lesson-kit";
import type { Deck } from "../presentation/types";
import { MONTHS, WEEKDAYS } from "../presentation/lab-logic";
import {
  AccessLab,
  ContextLab,
  CopyLab,
  DateLab,
  DomSelectLab,
  DomTraverseLab,
  DomTree,
  NewSteps,
  ObjectIntro,
  ObjectLab,
  RandomLab,
  RoundLab,
  ThisLab,
} from "../presentation/labs";
import { DEMOS, FREEZE_ROWS, PAGE, ROUND_ROWS } from "./day-3-data";
import { Demo, Label, Steps } from "./day-3-parts";

// Day 3 = the instructor's outline in main.js (objects, freeze/seal, this, call/apply/bind, Math, Date,
// DOM selection), in the same order. Every code panel comes from DEMOS (executed by tests); every lab
// runs real JavaScript through lab-logic.ts. Examples are new, not the live demos.

const K1 = "Part 01 · Objects";
const K2 = "Part 02 · freeze and seal";
const K3 = "Part 03 · this and constructors";
const K4 = "Part 04 · call, apply, bind";
const K5 = "Part 05 · Math";
const K6 = "Part 06 · Date";
const K7 = "Part 07 · DOM";
const two = { gridTemplateColumns: "1fr 1fr" } as const;
const top2 = { ...two, alignItems: "start", flex: "none" } as const;
const side = (a: string) => ({ gridTemplateColumns: a }) as const;

const tbl = (cols: string) => ({ gridTemplateColumns: cols }) as const;

export const baseDay3: Deck = {
  day: 3,
  title: "JavaScript · Day 3",
  slides: [
    slide("day-3-welcome", "JavaScript · Day 3", (p) => (
      <SlideLayout {...p} theme="red" kicker="Information Technology Institute" cover>
        <div className="cover-content">
          <div className="slide-kicker cover-kicker">Instructor-led training · ITI Menoufia</div>
          <h1 className="slide-title-lg">
            JavaScript
            <br />
            <span className="cover-title-soft">Day 03</span>
          </h1>
          <p className="slide-body-lg cover-description">
            Objects, this, Math, Date and object-oriented programming: build things, control them,
            and share behavior through prototypes.
          </p>
          <div className="cover-status">
            <span className="status-dot" />
            <span className="slide-caption">Day 03 of 06</span>
          </div>
        </div>
      </SlideLayout>
    )),

    slide("day-3-agenda", "Agenda", (p) => (
      <Lesson {...p} kicker="Day 03 · Agenda" title="Today's agenda">
        <div className="ls-cols" style={two}>
          <Rules
            items={[
              { title: "Object" },
              { title: "freeze, seal" },
              { title: "this" },
              { title: "call, apply, bind" },
            ]}
          />
          <Rules
            start={5}
            items={[
              { title: "Math object" },
              { title: "Date object" },
              { title: "OOP: prototypes and inheritance" },
            ]}
          />
        </div>
      </Lesson>
    )),

    // ───────────── Part 01 · Objects
    slide("day-3-part-1", "Objects", (p) => (
      <PartOpener
        {...p}
        part="01"
        title="Object"
        blurb="A container of key-value pairs: how to build it, read it, change it and copy it."
        topics={["Key-value pairs", "Access & change", "Copy vs reference", "Factory & new Object"]}
      />
    )),

    slide("day-3-object-container", "An object is a container", (p) => (
      <Lesson {...p} kicker={K1} title="Object: a collection of key-value pairs">
        <div className="ls-cols" style={side("1.1fr 1fr")}>
          <ObjectIntro />
          <Steps
            items={[
              <>
                Each <b>key</b> names a piece of data.
              </>,
              <>
                Each <b>value</b> can be any type: text, number, array, object, boolean or function.
              </>,
              <>
                A function stored in an object is called a <b>method</b>.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-five-ways", "Five ways to create objects", (p) => (
      <Lesson {...p} kicker={K1} title="Five ways to create an object">
        <div className="ls-types">
          {[
            ["1  Object literal { }", "Simple, clean, most common. One object at a time."],
            ["2  new Object()", "The old way. Passing an object returns that same object."],
            ["3  Factory function", "A function that builds and returns a new object."],
            ["4  Function constructor", "Called with new, using this. After we learn this."],
            ["5  Classes (ES6)", "Newer syntax for the same idea."],
          ].map(([a, b]) => (
            <div className="ls-type-row" style={tbl("470px 1fr")} key={a}>
              <span className="ls-type-name" style={{ fontSize: 32 }}>
                {a}
              </span>
              <span className="ls-type-desc" style={{ fontSize: 30 }}>
                {b}
              </span>
            </div>
          ))}
        </div>
      </Lesson>
    )),

    slide("day-3-literal", "Object literal", (p) => (
      <Lesson {...p} kicker={K1} title="Object literal">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="obj-literal" size="sm" />
          <Steps
            items={[
              <>
                <code>key: value</code> pairs, separated by commas.
              </>,
              <>Values can be arrays, nested objects, booleans…</>,
              <>
                <code>summary() {"{ }"}</code> is a method (short for{" "}
                <code>summary: function () {"{ }"}</code>).
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-literal-limit", "Literal limitation", (p) => (
      <Lesson {...p} kicker={K1} title="The limit of the literal">
        <div className="ls-cols" style={side("1.3fr 1fr")}>
          <Demo id="obj-repeat" size="sm" />
          <Callout kind="mistake">
            A literal creates <b>one</b> object. Many objects with the same shape means copying the
            same lines again and again.
          </Callout>
        </div>
      </Lesson>
    )),

    slide("day-3-dot", "Dot notation", (p) => (
      <Lesson {...p} kicker={K1} title="Reading values: dot notation">
        <div className="ls-cols" style={side("1.25fr 1fr")}>
          <Demo id="access-dot" size="sm" />
          <Steps
            items={[
              <>
                <code>object.key</code> reads a value.
              </>,
              <>
                Chain through nested objects: <code>cart.address.city</code>.
              </>,
              <>
                A method needs <code>()</code> to run. This one prints, then returns{" "}
                <code>undefined</code>.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-bracket", "Bracket notation", (p) => (
      <Lesson {...p} kicker={K1} title="Reading values: bracket notation">
        <div className="ls-cols" style={side("1.1fr 1fr")}>
          <Demo id="access-bracket" size="sm" />
          <Steps
            items={[
              <>
                <code>object["key"]</code> takes the key as text.
              </>,
              <>
                Needed when a key has a space or starts with a digit: dot notation would be a syntax
                error.
              </>,
              <>It also accepts a variable: next.</>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-dynamic-key", "Dynamic keys", (p) => (
      <Lesson {...p} kicker={K1} title="A key stored in a variable">
        <div className="ls-cols" style={side("1.1fr 1fr")}>
          <Demo id="dynamic-key" />
          <Steps
            items={[
              <>
                <code>cart.field</code> looks for a key literally named <code>"field"</code>.
              </>,
              <>
                <code>cart[field]</code> uses the variable's value as the key.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-access-lab", "Access lab", (p) => (
      <Lesson {...p} kicker={K1} title="Which notation works?">
        <AccessLab />
      </Lesson>
    )),

    slide("day-3-missing", "Missing properties", (p) => (
      <Lesson {...p} kicker={K1} title="Reading a property that does not exist">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo wrap id="missing-prop" size="sm" outLabel="Output and error" />
          <Callout kind="mistake">
            A missing key gives <code>undefined</code>. Reading <i>from</i> that{" "}
            <code>undefined</code> throws a TypeError.
          </Callout>
        </div>
      </Lesson>
    )),

    slide("day-3-object-lab", "Add, edit, delete", (p) => (
      <Lesson {...p} kicker={K1} title="Add, edit and delete: watch the object">
        <ObjectLab scenario="cart" />
      </Lesson>
    )),

    slide("day-3-add-edit", "Add and edit in code", (p) => (
      <Lesson {...p} kicker={K1} title="Adding and editing in code">
        <div className="ls-cols" style={{ ...top2, gridTemplateColumns: "1.25fr 1fr" }}>
          <Demo wrap id="add-edit" size="sm" />
          <div className="ls-stack">
            <Demo id="add-method" size="sm" />
            <Note>Assigning to a new key adds it. Assigning to an existing key edits it.</Note>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-3-delete", "delete", (p) => (
      <Lesson {...p} kicker={K1} title="delete removes a property">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="delete-prop" size="sm" />
          <Steps
            items={[
              <>
                <code>delete object.key</code> removes the key and its value.
              </>,
              <>
                Reading it afterwards gives <code>undefined</code>.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-predict-ref", "Predict the output", (p) => (
      <Lesson {...p} kicker={K1} title="What will this print?">
        <div className="ls-cols" style={side("1.1fr 1fr")}>
          <Demo id="obj-ref" hideOut />
          <div className="ls-stack">
            <Callout kind="predict">
              We change <code>backup.total</code>. What is <code>cart.total</code>?
            </Callout>
            <Chips items={["A: 40", "B: 0"]} />
          </div>
        </div>
      </Lesson>
    )),

    slide("day-3-copy-lab", "Reference or copy", (p) => (
      <Lesson {...p} kicker={K1} title="Answer: B. There is only one object">
        <CopyLab />
      </Lesson>
    )),

    slide("day-3-clone", "structuredClone", (p) => (
      <Lesson {...p} kicker={K1} title="structuredClone makes a real copy">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="obj-clone" size="sm" />
          <div className="ls-stack">
            <Steps
              items={[
                <>It copies nested objects too (a deep copy).</>,
                <>Changing the clone leaves the original alone.</>,
              ]}
            />
            <Callout kind="tip">
              It cannot copy functions: an object with methods makes it throw an error.
            </Callout>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-3-new-object", "new Object()", (p) => (
      <Lesson {...p} kicker={K1} title="new Object()">
        <div className="ls-cols" style={{ ...top2 }}>
          <Demo id="new-object" size="sm" />
          <Demo id="new-object-same" size="sm" />
        </div>
        <Callout kind="tip">
          <code>new Object(source)</code> does not copy: it hands back <code>source</code> itself.
        </Callout>
      </Lesson>
    )),

    slide("day-3-factory", "Factory function", (p) => (
      <Lesson {...p} kicker={K1} title="Factory function">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="factory" size="sm" />
          <Steps
            items={[
              <>
                A normal function that <code>return</code>s a new object each call.
              </>,
              <>
                <code>{"{ name, score }"}</code> is shorthand for{" "}
                <code>{"{ name: name, score: score }"}</code>.
              </>,
              <>
                Name it like an action, <code>createPlayer</code>. Capital letters are for
                constructors.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-factory-shared", "Shared references", (p) => (
      <Lesson {...p} kicker={K1} title="Careful with objects passed in">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="factory-shared" size="sm" />
          <Callout kind="mistake">
            Both players point to the same <code>team</code> object. Changing it through one player
            changes it for the other.
          </Callout>
        </div>
      </Lesson>
    )),

    slide("day-3-factory-fixed", "A copy for each player", (p) => (
      <Lesson {...p} kicker={K1} title="Give each object its own copy">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="factory-fixed" size="sm" />
          <Steps
            items={[
              <>
                <code>structuredClone(team)</code> makes a separate object for each player.
              </>,
              <>Now changing one player no longer affects the other.</>,
            ]}
          />
        </div>
      </Lesson>
    )),
    slide("day-3-challenge-1", "Challenge: createStudent", (p) => (
      <Lesson {...p} kicker={K1} title="Your turn: createStudent">
        <div className="ls-cols" style={two}>
          <Callout kind="challenge">
            Write <code>createStudent(name, grade)</code> that returns an object. Then add a{" "}
            <code>passed</code> property that is true when the grade is 50 or more.
          </Callout>
          <Code
            label="Expected output"
            size="sm"
            code={
              'var s = createStudent("Lina", 88);\nconsole.log(s);\n// ... add passed ...\nconsole.log(s);'
            }
            out={DEMOS["solution-student"].out}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-solution-1", "Solution: createStudent", (p) => (
      <Lesson {...p} kicker={K1} title="Solution: createStudent">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="solution-student" size="sm" />
          <Steps
            items={[
              <>The factory returns a fresh object each call.</>,
              <>
                A comparison gives <code>true</code> or <code>false</code>, which is stored as the
                value.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    // ───────────── Part 02 · freeze and seal
    slide("day-3-part-2", "freeze and seal", (p) => (
      <PartOpener
        {...p}
        part="02"
        title="freeze, seal"
        blurb="Lock an object so it cannot be changed by accident."
        topics={["Object.freeze", "Object.seal", "Side by side", "What they do not cover"]}
      />
    )),

    slide("day-3-lock-lab", "Lock lab", (p) => (
      <Lesson {...p} kicker={K2} title="Lock the profile, then try to change it">
        <ObjectLab scenario="profile" />
      </Lesson>
    )),

    slide("day-3-freeze-seal-code", "freeze and seal in code", (p) => (
      <Lesson {...p} kicker={K2} title="Object.freeze and Object.seal">
        <div className="ls-cols" style={top2}>
          <div className="ls-stack">
            <Label>Object.freeze</Label>
            <Demo id="freeze" size="sm" />
          </div>
          <div className="ls-stack">
            <Label>Object.seal</Label>
            <Demo id="seal" size="sm" />
          </div>
        </div>
      </Lesson>
    )),

    slide("day-3-lock-table", "freeze vs seal", (p) => (
      <Lesson {...p} kicker={K2} title="freeze vs seal at a glance">
        <div className="ls-types">
          <div className="ls-type-row" style={tbl("360px repeat(3, 1fr)")}>
            <span className="ls-k">object</span>
            <span className="ls-k">add a key</span>
            <span className="ls-k">edit a value</span>
            <span className="ls-k">delete a key</span>
          </div>
          {FREEZE_ROWS.map((r) => (
            <div className="ls-type-row" style={tbl("360px repeat(3, 1fr)")} key={r.mode}>
              <span className="ls-type-name" style={{ fontSize: 32 }}>
                {r.mode}
              </span>
              {[r.add, r.edit, r.remove].map((ok, i) => (
                <span
                  key={i}
                  className="ls-type-desc"
                  style={{ fontWeight: 800, color: ok ? "var(--foreground)" : "var(--primary)" }}
                >
                  {ok ? "✓ allowed" : "✗ blocked"}
                </span>
              ))}
            </div>
          ))}
        </div>
        <Callout kind="check">
          Which one lets you change a price but not add or remove fields? <code>Object.seal</code>.
        </Callout>
      </Lesson>
    )),

    slide("day-3-freeze-shallow", "freeze is shallow", (p) => (
      <Lesson {...p} kicker={K2} title="freeze protects only one level">
        <div className="ls-cols" style={side("1.25fr 1fr")}>
          <Demo id="freeze-shallow" size="sm" />
          <div className="ls-stack">
            <Steps
              items={[
                <>The top-level key is locked.</>,
                <>
                  The nested <code>settings</code> object is a separate object: still open.
                </>,
              ]}
            />
            <Callout kind="tip">
              <code>Object.isFrozen(obj)</code> asks whether an object is frozen. There is also{" "}
              <code>Object.isSealed</code>.
            </Callout>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-3-freeze-alias", "Frozen through every name", (p) => (
      <Lesson {...p} kicker={K2} title="Frozen stays frozen, and fails quietly">
        <div className="ls-cols" style={top2}>
          <div className="ls-stack">
            <Label>Another name, same object</Label>
            <Demo id="freeze-alias" size="sm" />
          </div>
          <div className="ls-stack">
            <Label>Strict mode speaks up</Label>
            <Demo wrap id="freeze-strict" size="sm" outLabel="Error" />
          </div>
        </div>
        <Note>
          One frozen object, every name sees it locked. The blocked change is silent, except in
          strict mode.
        </Note>
      </Lesson>
    )),

    slide("day-3-predict-seal", "Predict the output", (p) => (
      <Lesson {...p} kicker={K2} title="What will this print?">
        <div className="ls-cols" style={side("1.1fr 1fr")}>
          <Demo id="predict-seal" size="sm" hideOut />
          <div className="ls-stack">
            <Callout kind="predict">
              The object is sealed. Which of the three changes survive?
            </Callout>
            <Chips items={["A: none", "B: only the edit", "C: edit and add"]} />
          </div>
        </div>
      </Lesson>
    )),

    slide("day-3-predict-seal-answer", "Answer: only the edit", (p) => (
      <Lesson {...p} kicker={K2} title="Answer: B. Only the edit">
        <div className="ls-cols" style={side("1.1fr 1fr")}>
          <Demo id="predict-seal" size="sm" />
          <Steps
            items={[
              <>
                <code>plan</code> already exists, so editing it works.
              </>,
              <>
                Adding <code>email</code> is blocked.
              </>,
              <>
                Deleting <code>followers</code> is blocked.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    // ───────────── Part 03 · this and constructors
    slide("day-3-part-3", "this and constructors", (p) => (
      <PartOpener
        {...p}
        part="03"
        title="this"
        blurb="Who is calling? That decides what this means, and it is how constructors work."
        topics={["this in a method", "Losing this", "Function constructor", "Classes (ES6)"]}
      />
    )),

    slide("day-3-this-lab", "this lab", (p) => (
      <Lesson {...p} kicker={K3} title="One function, two callers">
        <ThisLab />
      </Lesson>
    )),

    slide("day-3-this-method", "this in a method", (p) => (
      <Lesson {...p} kicker={K3} title="this is the object before the dot">
        <div className="ls-cols" style={side("1.15fr 1fr")}>
          <Demo id="this-method" size="sm" />
          <Steps
            items={[
              <>
                <code>car.describe()</code>: the caller is <code>car</code>.
              </>,
              <>
                So inside the method, <code>this</code> is <code>car</code>.
              </>,
              <>
                <code>this.brand</code> reads <code>car.brand</code>.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-this-shared", "Shared function", (p) => (
      <Lesson {...p} kicker={K3} title="The same function, a different this">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="this-shared" size="sm" />
          <Steps
            items={[
              <>One function, written once.</>,
              <>
                Each object calls it, and <code>this</code> follows the caller.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-this-lost", "Losing this", (p) => (
      <Lesson {...p} kicker={K3} title="A detached method loses its this">
        <div className="ls-cols" style={side("1.1fr 1fr")}>
          <Demo id="this-lost" size="sm" />
          <div className="ls-stack">
            <Callout kind="mistake">
              Calling <code>detached()</code> has no object before the dot, so <code>this</code> is
              not <code>car</code>.
            </Callout>
            <Callout kind="tip">
              Arrow functions do not have their own <code>this</code>, so they make poor object
              methods.
            </Callout>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-3-new-steps", "What new does", (p) => (
      <Lesson {...p} kicker={K3} title="Function constructor: what new does">
        <NewSteps />
      </Lesson>
    )),

    slide("day-3-constructor", "Function constructor", (p) => (
      <Lesson {...p} kicker={K3} title="Function constructor in code">
        <div className="ls-cols" style={side("1.3fr 1fr")}>
          <Demo wrap id="constructor" size="sm" />
          <Steps
            items={[
              <>
                Capital first letter: <code>Car</code> (PascalCase).
              </>,
              <>
                Fill the new object through <code>this</code>.
              </>,
              <>
                Always call it with <code>new</code>.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-no-new", "Forgetting new", (p) => (
      <Lesson {...p} kicker={K3} title="Forgetting new">
        <div className="ls-cols" style={top2}>
          <div className="ls-stack">
            <Label>Normal mode</Label>
            <Demo id="constructor-no-new" size="sm" />
          </div>
          <div className="ls-stack">
            <Label>Strict mode</Label>
            <Demo wrap id="constructor-no-new-strict" size="sm" outLabel="Error" />
          </div>
        </div>
        <Callout kind="mistake">
          Without <code>new</code> there is no new object: nothing is returned.
        </Callout>
      </Lesson>
    )),

    slide("day-3-class", "Classes", (p) => (
      <Lesson {...p} kicker={K3} title="Classes (ES6)">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="class" size="sm" />
          <Steps
            items={[
              <>
                <code>constructor</code> plays the role of the constructor function.
              </>,
              <>Methods are written inside the class.</>,
              <>
                Still created with <code>new</code>.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-compare-ways", "Five ways compared", (p) => (
      <Lesson {...p} kicker={K3} title="The five ways, side by side">
        <div className="ls-types">
          <div className="ls-type-row" style={tbl("330px 250px 1fr")}>
            <span className="ls-k">way</span>
            <span className="ls-k">many objects?</span>
            <span className="ls-k">note</span>
          </div>
          {[
            ["Object literal", "one at a time", "simple, most common"],
            ["new Object()", "one at a time", "old style"],
            ["Factory function", "yes", "returns an object"],
            ["Function constructor", "yes", "new + this, PascalCase"],
            ["Class (ES6)", "yes", "new + this, newer syntax"],
          ].map(([a, b, c]) => (
            <div className="ls-type-row" style={tbl("330px 250px 1fr")} key={a}>
              <span className="ls-type-name" style={{ fontSize: 30 }}>
                {a}
              </span>
              <span className="ls-type-desc">{b}</span>
              <span className="ls-type-desc">{c}</span>
            </div>
          ))}
        </div>
      </Lesson>
    )),

    slide("day-3-challenge-2", "Challenge: Player", (p) => (
      <Lesson {...p} kicker={K3} title="Your turn: a Player constructor">
        <div className="ls-cols" style={two}>
          <Callout kind="challenge">
            Write a constructor <code>Player(name, score)</code>. Create two players and print each
            as <code>name: score</code>.
          </Callout>
          <Code
            label="Expected output"
            size="sm"
            code={'// new Player("Ziad", 10)\n// new Player("Mai", 25)'}
            out={DEMOS["solution-player"].out}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-solution-2", "Solution: Player", (p) => (
      <Lesson {...p} kicker={K3} title="Solution: Player">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="solution-player" size="sm" />
          <Steps
            items={[
              <>
                <code>this</code> is the new object being built.
              </>,
              <>
                Each <code>new</code> call makes a separate player.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    // ───────────── Part 04 · call, apply, bind
    slide("day-3-part-4", "call, apply, bind", (p) => (
      <PartOpener
        {...p}
        part="04"
        title="call, apply, bind"
        blurb="Choose what this is, instead of letting the dot decide."
        topics={["Borrowing a method", "call", "apply", "bind"]}
      />
    )),

    slide("day-3-call-missing", "A method that belongs to one object", (p) => (
      <Lesson {...p} kicker={K4} title="A method that belongs to one object">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="call-missing" size="sm" outLabel="Error" />
          <Callout kind="mistake">
            <code>anna</code> has no <code>print</code> method of its own. We want to <i>borrow</i>{" "}
            the printer's method and run it for Anna.
          </Callout>
        </div>
      </Lesson>
    )),

    slide("day-3-context-lab", "Context lab", (p) => (
      <Lesson {...p} kicker={K4} title="Choose who this is: salary calculator">
        <ContextLab />
      </Lesson>
    )),

    slide("day-3-call", "call", (p) => (
      <Lesson {...p} kicker={K4} title="call(thisValue, arg1, arg2)">
        <div className="ls-cols" style={side("1.3fr 1fr")}>
          <Demo id="call" size="sm" />
          <Steps
            items={[
              <>
                The first argument becomes <code>this</code>.
              </>,
              <>The other arguments are listed one by one.</>,
              <>
                The function runs <b>immediately</b>.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-apply", "apply", (p) => (
      <Lesson {...p} kicker={K4} title="apply(thisValue, [args])">
        <div className="ls-cols" style={top2}>
          <Demo id="apply" size="sm" />
          <div className="ls-stack">
            <Demo id="apply-max" size="sm" />
            <Note>
              Same as <code>call</code>, but the arguments travel in one array. Handy when you
              already have an array.
            </Note>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-3-bind", "bind", (p) => (
      <Lesson {...p} kicker={K4} title="bind(thisValue, args): run it later">
        <div className="ls-cols" style={side("1.3fr 1fr")}>
          <Demo id="bind" size="sm" />
          <Steps
            items={[
              <>
                <code>bind</code> does <b>not</b> run the function.
              </>,
              <>
                It returns a new function with <code>this</code> (and any arguments) fixed.
              </>,
              <>Call that new function whenever you want.</>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-compare-cab", "call vs apply vs bind", (p) => (
      <Lesson {...p} kicker={K4} title="call vs apply vs bind">
        <div className="ls-types">
          <div className="ls-type-row" style={tbl("200px 1fr 1fr 1fr")}>
            <span />
            <span className="ls-type-name" style={{ fontSize: 34 }}>
              call
            </span>
            <span className="ls-type-name" style={{ fontSize: 34 }}>
              apply
            </span>
            <span className="ls-type-name" style={{ fontSize: 34 }}>
              bind
            </span>
          </div>
          {[
            ["runs it", "now", "now", "later"],
            ["arguments", "listed", "in an array", "listed, preset"],
            ["gives back", "the result", "the result", "a new function"],
          ].map((r) => (
            <div className="ls-type-row" style={tbl("200px 1fr 1fr 1fr")} key={r[0]}>
              <span className="ls-k">{r[0]}</span>
              {r.slice(1).map((c) => (
                <span className="ls-type-desc" key={c}>
                  {c}
                </span>
              ))}
            </div>
          ))}
        </div>
        <Code
          size="sm"
          code={"f.call(obj, 1, 2)\nf.apply(obj, [1, 2])\nvar later = f.bind(obj, 1, 2);  later()"}
          label="Same job, three shapes"
        />
      </Lesson>
    )),

    slide("day-3-bind-events", "bind and events", (p) => (
      <Lesson {...p} kicker={K4} title="Why bind is handy for events">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <div className="ls-stack">
            <Code
              size="sm"
              label="Runs when clicked"
              code={
                'button.addEventListener(\n    "click",\n    printer.print.bind(anna, 2, "color")\n);'
              }
            />
            <Code
              size="sm"
              label="Runs immediately"
              code={
                'button.addEventListener(\n    "click",\n    printer.print.call(anna, 2, "color")\n);'
              }
            />
          </div>
          <Callout kind="mistake">
            An event listener needs a function to call <i>later</i>. <code>call</code> runs the
            method right now and hands the listener its result. <code>bind</code> hands over a
            ready-to-run function.
          </Callout>
        </div>
      </Lesson>
    )),

    slide("day-3-predict-bind", "Predict the output", (p) => (
      <Lesson {...p} kicker={K4} title="What will this print?">
        <div className="ls-cols" style={side("1.1fr 1fr")}>
          <Demo id="predict-bind" size="sm" hideOut />
          <div className="ls-stack">
            <Callout kind="predict">
              One line uses <code>call</code>, the other <code>bind</code>. How many lines are
              printed?
            </Callout>
            <Chips items={["A: 0", "B: 1", "C: 2"]} />
          </div>
        </div>
      </Lesson>
    )),

    slide("day-3-predict-bind-answer", "Answer: one line", (p) => (
      <Lesson {...p} kicker={K4} title="Answer: B. One line">
        <div className="ls-cols" style={side("1.1fr 1fr")}>
          <Demo id="predict-bind" size="sm" />
          <Steps
            items={[
              <>
                <code>call</code> runs the function now.
              </>,
              <>
                <code>bind</code> only creates a function. Nobody calls it.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-challenge-3", "Challenge: bonus", (p) => (
      <Lesson {...p} kicker={K4} title="Your turn: three ways to the same total">
        <div className="ls-cols" style={two}>
          <Callout kind="challenge">
            Given <code>showTotal(bonus)</code> that prints <code>this.name</code> and{" "}
            <code>this.score + bonus</code>, run it for Ziad with <code>call</code>, for Mai with{" "}
            <code>apply</code>, and make a bound version for Mai with a bonus of 3.
          </Callout>
          <Code
            label="Expected output"
            size="sm"
            code={"// call  → Ziad, bonus 5\n// apply → Mai, bonus 10\n// bind  → Mai, bonus 3"}
            out={DEMOS["solution-bonus"].out}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-solution-3", "Solution: bonus", (p) => (
      <Lesson {...p} kicker={K4} title="Solution: bonus">
        <div className="ls-cols" style={side("1.3fr 1fr")}>
          <Demo id="solution-bonus" size="sm" />
          <Steps
            items={[
              <>
                <code>call</code> and <code>apply</code> run right away.
              </>,
              <>
                <code>bind</code> gives back a function: calling it runs the third line.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    // ───────────── Part 05 · Math
    slide("day-3-part-5", "Math", (p) => (
      <PartOpener
        {...p}
        part="05"
        title="Math object"
        blurb="Built-in tools for numbers: no new needed."
        topics={["max, min, PI", "Rounding", "abs, sqrt, pow", "random"]}
      />
    )),

    slide("day-3-math-basic", "Math basics", (p) => (
      <Lesson {...p} kicker={K5} title="Math.max, Math.min and Math.PI">
        <div className="ls-cols" style={side("1.1fr 1fr")}>
          <Demo id="math-basic" size="sm" />
          <Steps
            items={[
              <>
                <code>Math</code> is a ready-made object. Use it directly.
              </>,
              <>
                <code>max</code> and <code>min</code> take any number of values.
              </>,
              <>
                One value that is not a number gives <code>NaN</code>.
              </>,
              <>
                <code>PI</code> is a property: no parentheses.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-round-lab", "Rounding lab", (p) => (
      <Lesson {...p} kicker={K5} title="round, ceil, floor, trunc on a number line">
        <RoundLab />
      </Lesson>
    )),

    slide("day-3-round-table", "Rounding reference", (p) => (
      <Lesson {...p} kicker={K5} title="Rounding functions in numbers">
        <Ledger wide rows={ROUND_ROWS} />
        <Callout kind="mistake">
          <code>floor(-7.2)</code> is <code>-8</code> but <code>trunc(-7.2)</code> is{" "}
          <code>-7</code>. For negative numbers they are not the same.
        </Callout>
      </Lesson>
    )),

    slide("day-3-math-abs", "abs, sqrt, pow", (p) => (
      <Lesson {...p} kicker={K5} title="abs, sqrt and pow">
        <div className="ls-cols" style={side("1.1fr 1fr")}>
          <Demo id="math-abs" size="sm" />
          <Steps
            items={[
              <>
                <code>abs</code> removes the minus sign.
              </>,
              <>
                <code>pow(base, power)</code> and <code>**</code> do the same job.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-math-trig", "sin, cos and PI", (p) => (
      <Lesson {...p} kicker={K5} title="sin and cos use radians">
        <div className="ls-cols" style={side("1.1fr 1fr")}>
          <Demo id="math-trig" size="sm" />
          <Steps
            items={[
              <>
                Angles are in <b>radians</b>, not degrees.
              </>,
              <>
                <code>Math.PI</code> is half a turn.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-random-lab", "Random lab", (p) => (
      <Lesson {...p} kicker={K5} title="Math.random(): roll a die">
        <RandomLab />
      </Lesson>
    )),

    slide("day-3-random-formula", "Random numbers", (p) => (
      <Lesson {...p} kicker={K5} title="Random whole numbers">
        <div className="ls-cols" style={side("1.1fr 1fr")}>
          <Demo id="random-range" size="sm" />
          <Steps
            items={[
              <>
                <code>Math.random()</code> gives 0 up to (not including) 1.
              </>,
              <>Multiply by the count of values you want.</>,
              <>
                <code>floor</code> cuts to a whole number, then shift the start.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-challenge-4", "Challenge: random item", (p) => (
      <Lesson {...p} kicker={K5} title="Your turn: pick a random colour">
        <div className="ls-cols" style={two}>
          <Callout kind="challenge">
            From <code>["red", "green", "blue"]</code>, print one colour chosen at random. It must
            work for an array of any length.
          </Callout>
          <Code
            label="Expected output"
            size="sm"
            code={"console.log(...);"}
            out={["red  or  green  or  blue"]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-solution-4", "Solution: random item", (p) => (
      <Lesson {...p} kicker={K5} title="Solution: pick a random colour">
        <div className="ls-cols" style={side("1.3fr 1fr")}>
          <Demo id="solution-random" size="sm" />
          <Steps
            items={[
              <>
                Use <code>colors.length</code> as the multiplier.
              </>,
              <>The result is a valid index: 0, 1 or 2.</>,
            ]}
          />
        </div>
      </Lesson>
    )),

    // ───────────── Part 06 · Date
    slide("day-3-part-6", "Date", (p) => (
      <PartOpener
        {...p}
        part="06"
        title="Date object"
        blurb="Dates are objects too: create them, read them and move them."
        topics={["Creating dates", "Getters", "Months start at 0", "setDate"]}
      />
    )),

    slide("day-3-date-create", "Creating dates", (p) => (
      <Lesson {...p} kicker={K6} title="Four ways to get a Date">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="date-create" size="sm" />
          <Steps
            items={[
              <>
                <code>new Date()</code> is right now.
              </>,
              <>
                <code>new Date("2027-05-09T14:45:30")</code> from an ISO text.
              </>,
              <>
                <code>new Date(2027, 4, 9, 14, 45, 30)</code> from parts.
              </>,
              <>
                <code>Date.now()</code> is a timestamp.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-date-lab", "Date lab", (p) => (
      <Lesson {...p} kicker={K6} title="Move a date, watch the calendar">
        <DateLab />
      </Lesson>
    )),

    slide("day-3-date-getters", "Date getters", (p) => (
      <Lesson {...p} kicker={K6} title="Reading the parts of a date">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="date-getters" size="sm" inline />
          <Steps
            items={[
              <>
                <code>getDate()</code> is the day of the <b>month</b>.
              </>,
              <>
                <code>getDay()</code> is the day of the <b>week</b>: 0 is Sunday.
              </>,
              <>
                <code>getMonth()</code> starts at 0.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-date-zero", "Zero-based months and days", (p) => (
      <Lesson {...p} kicker={K6} title="Months and weekdays start at 0">
        <Label>getMonth()</Label>
        <Cells compact items={MONTHS} />
        <Label>getDay()</Label>
        <Cells compact items={WEEKDAYS} />
        <Callout kind="mistake">
          January is <code>0</code>, so <code>new Date(2027, 4, 9)</code> is <b>May</b> 9. Add 1
          when you show a month to people.
        </Callout>
      </Lesson>
    )),

    slide("day-3-date-stamp", "Date vs timestamp", (p) => (
      <Lesson {...p} kicker={K6} title="A Date is a number under the hood">
        <div className="ls-cols" style={side("1.3fr 1fr")}>
          <Demo id="date-diff" size="sm" />
          <div className="ls-stack">
            <div className="ls-panel is-ink" style={{ gap: 8 }}>
              <span className="ls-k">timestamp</span>
              <p>milliseconds since 1 January 1970</p>
            </div>
            <Note>
              Subtracting two dates gives milliseconds, because <code>-</code> converts both to
              numbers.
            </Note>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-3-date-set", "setDate", (p) => (
      <Lesson {...p} kicker={K6} title="Changing a date with setDate">
        <div className="ls-cols" style={side("1.1fr 1fr")}>
          <Demo id="date-setdate" size="sm" />
          <div className="ls-stack">
            <Steps
              items={[
                <>Add 25 days to the day of the month.</>,
                <>JavaScript carries the overflow into the next month.</>,
              ]}
            />
            <Callout kind="tip">
              Other setters exist: <code>setMonth</code>, <code>setFullYear</code>,{" "}
              <code>setHours</code>…
            </Callout>
          </div>
        </div>
      </Lesson>
    )),

    slide("day-3-predict-date", "Predict the output", (p) => (
      <Lesson {...p} kicker={K6} title="What will this print?">
        <div className="ls-cols" style={side("1.1fr 1fr")}>
          <Demo id="predict-date" hideOut />
          <div className="ls-stack">
            <Callout kind="predict">
              Which month is <code>new Date(2027, 1, 14)</code>?
            </Callout>
            <Chips items={["A: January", "B: February"]} />
          </div>
        </div>
      </Lesson>
    )),

    slide("day-3-predict-date-answer", "Answer: February", (p) => (
      <Lesson {...p} kicker={K6} title="Answer: B. February, printed as 1">
        <div className="ls-cols" style={side("1.1fr 1fr")}>
          <Demo id="predict-date" />
          <Steps
            items={[
              <>
                Month numbers start at 0: <code>1</code> is February.
              </>,
              <>
                <code>getMonth()</code> gives 1 back.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-challenge-5", "Challenge: ten days later", (p) => (
      <Lesson {...p} kicker={K6} title="Your turn: ten days after Christmas">
        <div className="ls-cols" style={two}>
          <Callout kind="challenge">
            Start from 25 December 2027, add 10 days, and print it as <code>year-month-day</code>{" "}
            with the month as people count it.
          </Callout>
          <Code
            label="Expected output"
            size="sm"
            code={"// year-month-day"}
            out={DEMOS["solution-date"].out}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-solution-5", "Solution: ten days later", (p) => (
      <Lesson {...p} kicker={K6} title="Solution: ten days later">
        <div className="ls-cols" style={side("1.3fr 1fr")}>
          <Demo id="solution-date" size="sm" />
          <Steps
            items={[
              <>
                <code>11</code> is December. <code>setDate</code> rolls into January 2028.
              </>,
              <>
                <code>getMonth() + 1</code> turns the month into a human number.
              </>,
            ]}
          />
        </div>
      </Lesson>
    )),

    // ───────────── Part 07 · DOM
    slide("day-3-part-7", "DOM", (p) => (
      <PartOpener
        {...p}
        part="07"
        title="DOM: selecting elements"
        blurb="The page as a tree of objects, and how JavaScript finds its parts."
        topics={["The DOM tree", "Select elements", "querySelector", "Walk the tree"]}
      />
    )),

    slide("day-3-dom-tree", "The page and its tree", (p) => (
      <Lesson {...p} kicker={K7} title="The browser turns HTML into a tree">
        <div className="ls-cols" style={side("1fr 1fr")}>
          <Code size="sm" label="HTML · menu.html" code={PAGE} />
          <DomTree html={PAGE} />
        </div>
      </Lesson>
    )),

    slide("day-3-dom-null", "When is the page ready?", (p) => (
      <Lesson {...p} kicker={K7} title="Select only what already exists">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="dom-null" size="sm" label="Script ran on an empty page" />
          <Callout kind="mistake">
            A script placed before the elements runs before they exist, so the search finds{" "}
            <code>null</code>. Put the script at the end of the body, or use <code>defer</code>.
          </Callout>
        </div>
      </Lesson>
    )),

    slide("day-3-dom-id", "getElementById", (p) => (
      <Lesson {...p} kicker={K7} title="getElementById">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="dom-id" size="sm" />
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

    slide("day-3-dom-class-tag", "By class and tag", (p) => (
      <Lesson {...p} kicker={K7} title="getElementsByClassName and getElementsByTagName">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="dom-class-tag" size="sm" />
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

    slide("day-3-dom-name", "getElementsByName", (p) => (
      <Lesson {...p} kicker={K7} title="getElementsByName">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="dom-name" size="sm" />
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

    slide("day-3-dom-query", "querySelector", (p) => (
      <Lesson {...p} kicker={K7} title="querySelector and querySelectorAll">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="dom-query" size="sm" />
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

    slide("day-3-dom-select-lab", "Selection lab", (p) => (
      <Lesson {...p} kicker={K7} title="Try each method on the page">
        <DomSelectLab html={PAGE} />
      </Lesson>
    )),

    slide("day-3-dom-compare", "Selection methods compared", (p) => (
      <Lesson {...p} kicker={K7} title="Which method returns what?">
        <div className="ls-types">
          <div className="ls-type-row" style={tbl("400px 260px 1fr")}>
            <span className="ls-k">method</span>
            <span className="ls-k">you pass</span>
            <span className="ls-k">you get</span>
          </div>
          {[
            ["getElementById", "an id", "one element, or null"],
            ["getElementsByClassName", "a class name", "HTMLCollection (live)"],
            ["getElementsByTagName", "a tag name", "HTMLCollection (live)"],
            ["getElementsByName", "a name attribute", "NodeList (live)"],
            ["querySelector", "a CSS selector", "first match, or null"],
            ["querySelectorAll", "a CSS selector", "NodeList (a snapshot)"],
          ].map(([a, b, c]) => (
            <div className="ls-type-row" style={tbl("400px 260px 1fr")} key={a}>
              <span className="ls-type-name" style={{ fontSize: 27 }}>
                {a}
              </span>
              <span className="ls-type-desc" style={{ fontSize: 28 }}>
                {b}
              </span>
              <span className="ls-type-desc" style={{ fontSize: 28 }}>
                {c}
              </span>
            </div>
          ))}
        </div>
      </Lesson>
    )),

    slide("day-3-dom-parent", "parent and siblings", (p) => (
      <Lesson {...p} kicker={K7} title="parentNode and sibling elements">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="dom-parent-sibling" size="sm" />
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

    slide("day-3-dom-traverse-lab", "Tree walking lab", (p) => (
      <Lesson {...p} kicker={K7} title="Click an element, then walk the tree">
        <DomTraverseLab html={PAGE} />
      </Lesson>
    )),

    slide("day-3-predict-firstchild", "Predict the output", (p) => (
      <Lesson {...p} kicker={K7} title="What will this print?">
        <div className="ls-cols" style={side("1.1fr 1fr")}>
          <Demo id="predict-firstchild" hideOut />
          <div className="ls-stack">
            <Callout kind="predict">
              The first thing inside <code>ul</code> is <code>li</code>. What is{" "}
              <code>firstChild</code>?
            </Callout>
            <Chips items={["A: LI", "B: #text"]} />
          </div>
        </div>
      </Lesson>
    )),

    slide("day-3-first-last", "First and last child", (p) => (
      <Lesson {...p} kicker={K7} title="Answer: B. #text. Child or element child?">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="dom-first-last" size="sm" />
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

    slide("day-3-dom-children", "childNodes vs children", (p) => (
      <Lesson {...p} kicker={K7} title="childNodes, children and childElementCount">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="dom-children" size="sm" />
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

    slide("day-3-dom-pairs", "Node or element?", (p) => (
      <Lesson {...p} kicker={K7} title="Node versions vs element versions">
        <div className="ls-types">
          <div className="ls-type-row" style={tbl("1fr 1fr")}>
            <span className="ls-k">includes text nodes</span>
            <span className="ls-k">elements only</span>
          </div>
          {[
            ["firstChild", "firstElementChild"],
            ["lastChild", "lastElementChild"],
            ["childNodes", "children"],
          ].map(([a, b]) => (
            <div className="ls-type-row" style={tbl("1fr 1fr")} key={a}>
              <span className="ls-type-name" style={{ fontSize: 34 }}>
                {a}
              </span>
              <span className="ls-type-name" style={{ fontSize: 34, color: "var(--foreground)" }}>
                {b}
              </span>
            </div>
          ))}
        </div>
        <Callout kind="tip">Most of the time you want the element versions.</Callout>
      </Lesson>
    )),

    slide("day-3-challenge-6", "Challenge: walk the menu", (p) => (
      <Lesson {...p} kicker={K7} title="Your turn: walk the menu">
        <div className="ls-cols" style={two}>
          <Callout kind="challenge">
            Select the first <code>.item</code>. Print the text of its next sibling element, the{" "}
            <code>id</code> of its parent, and how many elements the parent has.
          </Callout>
          <Code
            label="Expected output"
            size="sm"
            code={"// next sibling text\n// parent id\n// parent element count"}
            out={DEMOS["solution-dom"].out}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-solution-6", "Solution: walk the menu", (p) => (
      <Lesson {...p} kicker={K7} title="Solution: walk the menu">
        <div className="ls-cols" style={side("1.2fr 1fr")}>
          <Demo id="solution-dom" size="sm" />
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

    slide("day-3-recap", "Recap", (p) => (
      <Lesson {...p} kicker="Day 03 · Recap" title="Day 3 in one page">
        <div
          className="ls-cols"
          style={{ gridTemplateColumns: "repeat(3, 1fr)", alignItems: "start" }}
        >
          <Rules
            items={[
              { title: "Objects", text: "Key-value pairs, five ways" },
              { title: "freeze, seal", text: "Lock the shape or everything" },
              { title: "this", text: "The caller decides" },
            ]}
          />
          <Rules
            start={4}
            items={[
              { title: "Constructors", text: "new + this, or class" },
              { title: "call, apply, bind", text: "Choose this yourself" },
              { title: "Math", text: "round, random, max…" },
            ]}
          />
          <Rules
            start={7}
            items={[
              { title: "Date", text: "Months start at 0" },
              { title: "Prototypes", text: "Shared methods, the lookup chain" },
              { title: "Inheritance", text: "call + Object.create, overriding" },
            ]}
          />
        </div>
      </Lesson>
    )),

    slide("day-3-closing", "Questions", (p) => (
      <SlideLayout {...p} theme="ink" kicker="Day 03 · Closing">
        <div className="closing-content">
          <div className="slide-kicker">End of Day 03</div>
          <h2 className="slide-title-lg">
            Questions?
            <br />
            <span className="text-primary">Time to practice.</span>
          </h2>
          <p className="slide-body-lg">
            Self study: the other Date setters and Math.sin / Math.cos.
          </p>
        </div>
      </SlideLayout>
    )),
  ],
};
