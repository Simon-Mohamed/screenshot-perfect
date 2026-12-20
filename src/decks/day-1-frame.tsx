import { SlideLayout } from "../presentation/SlideLayout";
import { PartOpener } from "../presentation/lesson-kit";
import { slide } from "../presentation/lesson-helpers";
import type { SlideDefinition } from "../presentation/types";

export const frameSlides: SlideDefinition[] = [
  slide("day-1-welcome", "JavaScript · Day 1", (p) => (
    <SlideLayout {...p} theme="red" kicker="Information Technology Institute" cover>
      <div className="cover-content">
        <div className="slide-kicker cover-kicker">Instructor-led training · ITI Menoufia</div>
        <h1 className="slide-title-lg">
          JavaScript
          <br />
          <span className="cover-title-soft">Day 01</span>
        </h1>
        <p className="slide-body-lg cover-description">
          History, variables, datatypes, operators, control flow and talking to the user.
        </p>
        <div className="cover-status">
          <span className="status-dot" />
          <span className="slide-caption">Day 01 of 06</span>
        </div>
      </div>
    </SlideLayout>
  )),

  slide("day-1-part-1", "The story of JavaScript", (p) => (
    <PartOpener
      {...p}
      part="01"
      title="The story of JavaScript"
      blurb="What it is, where it came from, and where it runs."
      topics={["Static vs dynamic pages", "Definition", "History", "Where JS is used"]}
    />
  )),

  slide("day-1-part-2", "Including JavaScript", (p) => (
    <PartOpener
      {...p}
      part="02"
      title="Including JavaScript"
      blurb="Three ways to bring JavaScript into a page, and the engines that run it."
      topics={["Inline", "Internal", "External", "JS engines"]}
    />
  )),

  slide("day-1-part-3", "Variables", (p) => (
    <PartOpener
      {...p}
      part="03"
      title="Variables"
      blurb="Containers for data values: declare them, name them, change them."
      topics={["Declare & assign", "Naming rules", "Conventions", "var"]}
    />
  )),

  slide("day-1-part-4", "Datatypes", (p) => (
    <PartOpener
      {...p}
      part="04"
      title="Datatypes"
      blurb="Primitive values and reference values."
      topics={["Primitive types", "Non-primitive: Object", "typeof"]}
    />
  )),

  slide("day-1-part-5", "Operators", (p) => (
    <PartOpener
      {...p}
      part="05"
      title="Operators in JS"
      blurb="The groups of operators, and how + and − behave with different types."
      topics={["Types of operators", "The + rules", "The − rules"]}
    />
  )),

  slide("day-1-part-6", "Coercion & conversion", (p) => (
    <PartOpener
      {...p}
      part="06"
      title="Coercion & conversion"
      blurb="When JavaScript changes the type for you, and when the type comes in wrong."
      topics={["Coercion", "Evaluation order", "prompt() and Number()", "Falsy values"]}
    />
  )),

  slide("day-1-part-7", "Operators, continued", (p) => (
    <PartOpener
      {...p}
      part="07"
      title="Operators, continued"
      blurb="Assignment, increment, comparison and logical operators."
      topics={["Assignment", "++ and --", "== vs ===", "Short-circuiting"]}
    />
  )),

  slide("day-1-part-8", "Control statements & looping", (p) => (
    <PartOpener
      {...p}
      part="08"
      title="Control statements & looping"
      blurb="Make decisions and repeat work."
      topics={["if / else if / else", "switch", "Ternary operator", "for, while, do…while"]}
    />
  )),

  slide("day-1-part-9", "Communication with user", (p) => (
    <PartOpener
      {...p}
      part="09"
      title="Communication with user"
      blurb="Ask the user, tell the user, and write to the page."
      topics={["prompt", "alert", "confirm", "console.log", "document.writeln"]}
    />
  )),

  slide("day-1-closing", "Questions", (p) => (
    <SlideLayout {...p} theme="ink" kicker="Day 01 · Closing">
      <div className="closing-content">
        <div className="slide-kicker">End of Day 01</div>
        <h2 className="slide-title-lg">
          Questions?
          <br />
          <span className="text-primary">Time to practice.</span>
        </h2>
        <p className="slide-body-lg">Self study: bigint (see Datatypes).</p>
      </div>
    </SlideLayout>
  )),
];
