import type { Chunk, NodeSpec, Traced } from "./day-3-proto";
import { trace } from "./day-3-proto";

/* Every scenario below is plain ES5. `trace` runs the code for real and draws what it finds. */

const n = (
  label: string,
  expr: string,
  x: number,
  y: number,
  kind: NodeSpec["kind"],
  o: Partial<NodeSpec> = {},
): NodeSpec => ({ label, expr, x, y, kind, ...o });

/* ───────── object creation: one blueprint, many objects ───────── */

export function blueprintTrace(): Traced {
  const fn = n("Student", "Student", 0, 150, "fn", { w: 200 });
  const s1 = (hl?: string[]) => n("s1", "s1", 330, 30, "inst", { ...(hl ? { hl } : {}) });
  const s2 = (hl?: string[]) => n("s2", "s2", 330, 230, "inst", { ...(hl ? { hl } : {}) });
  return trace([
    {
      code: "function Student(name) {\n    this.name = name;\n}",
      note: "Student is a function: a recipe for building students. No student exists yet.",
      nodes: [fn],
    },
    {
      pre: 1,
      code: 'var s1 = new Student("Ali");',
      note: "new creates a fresh empty object, runs Student with this = that object, and name becomes its own property.",
      nodes: [fn, s1(["name"])],
    },
    {
      code: 'var s2 = new Student("Mona");',
      note: "Another call, another brand-new object. Same recipe, separate data.",
      nodes: [fn, s1(), s2(["name"])],
    },
    {
      code: 's1.name = "Omar";\nconsole.log(s2.name);',
      note: "Changing s1 does not touch s2: each instance keeps its own properties.",
      nodes: [fn, s1(["name"]), s2()],
    },
  ]);
}

/* ───────── methods created inside the constructor ───────── */

export function ctorMethodsTrace(): Traced {
  const fn = n("Student", "Student", 0, 150, "fn", { w: 190 });
  const nodes = (extra: NodeSpec[] = []) => [fn, ...extra];
  const s1 = n("s1", "s1", 250, 10, "inst", { w: 210 });
  const m1 = n("s1.study", "s1.study", 560, 20, "method");
  const s2 = n("s2", "s2", 250, 220, "inst", { w: 210 });
  const m2 = n("s2.study", "s2.study", 560, 230, "method");
  return trace([
    {
      code: 'function Student(name) {\n    this.name = name;\n    this.study = function () {\n        console.log(this.name + " studies");\n    };\n}',
      note: "The constructor builds a function every time it runs. Right now it is only a recipe.",
      nodes: nodes(),
    },
    {
      pre: 1,
      code: 'var s1 = new Student("Ali");',
      note: "Line 2 adds name. Line 3 creates a NEW function object and stores it in s1.study.",
      nodes: nodes([s1, m1]),
    },
    {
      code: 'var s2 = new Student("Mona");',
      note: "The constructor runs again, so a second, separate function object is created for s2.",
      nodes: nodes([s1, m1, s2, m2]),
    },
    {
      code: "console.log(s1.study === s2.study);",
      note: "Same code, but two different objects in memory: false. Imagine 1000 students.",
      marks: { "s1.study": "check", "s2.study": "check" },
    },
  ]);
}

/* ───────── prototype: one shared method ───────── */

export function protoIntroTrace(): Traced {
  const fn = n("Student", "Student", 0, 20, "fn", { w: 200 });
  const proto = (hl?: string[]) =>
    n("Student.prototype", "Student.prototype", 330, 20, "proto", { ...(hl ? { hl } : {}) });
  const study = n("study", "Student.prototype.study", 630, 40, "method");
  const s1 = n("s1", "s1", 250, 270, "inst");
  const s2 = n("s2", "s2", 510, 270, "inst");
  return trace([
    {
      code: "function Student(name) {\n    this.name = name;\n}",
      note: "Every function comes with a free object in its prototype property. Student.prototype is a different object from Student, and its constructor points back.",
      nodes: [fn, proto(["constructor"])],
    },
    {
      pre: 1,
      code: 'Student.prototype.study = function () {\n    console.log(this.name + " studies");\n};',
      note: "We store study on Student.prototype. One function object, created once.",
      nodes: [fn, proto(["study"]), study],
    },
    {
      pre: 1,
      code: 'var s1 = new Student("Ali");',
      note: "new links s1 to Student.prototype with a [[Prototype]] arrow. s1 owns only name.",
      add: [s1],
    },
    {
      code: 'var s2 = new Student("Mona");',
      note: "s2 gets the same arrow. Nobody copies study.",
      add: [s2],
    },
    {
      code: "console.log(s1.study === s2.study);",
      note: "Both reach the very same function object through the prototype: true.",
      marks: { study: "check" },
    },
  ]);
}

/* ───────── the two different "prototype" ideas ───────── */

export const WORLD_CODE = `function Student(name) {
    this.name = name;
}

Student.prototype.study = function () {
    console.log(this.name + " studies");
};

var student1 = new Student("Ahmed");`;

const W = {
  student1: (o: Partial<NodeSpec> = {}) =>
    n("student1", "student1", 0, 10, "inst", { w: 215, ...o }),
  proto: (o: Partial<NodeSpec> = {}) =>
    n("Student.prototype", "Student.prototype", 335, 10, "proto", { w: 215, ...o }),
  root: (o: Partial<NodeSpec> = {}) =>
    n("Object.prototype", "Object.prototype", 670, 10, "root", { w: 215, ...o }),
  nul: () => n("null", "null", 790, 290, "null", { w: 110 }),
  fn: () => n("Student", "Student", 335, 250, "fn", { w: 215 }),
  study: () => n("study", "Student.prototype.study", 590, 250, "method"),
};
export { W as WORLD_NODES };
export const worldSpecs = (): NodeSpec[] => [
  W.student1(),
  W.proto(),
  W.root(),
  W.nul(),
  W.fn(),
  W.study(),
];

export function twoThingsTrace(): Traced {
  return trace([
    {
      code: "function Student(name) {\n    this.name = name;\n}",
      note: "Student is a function object. Keep an eye on it: it will NOT be the prototype.",
      nodes: [W.fn()],
    },
    {
      code: "",
      note: "1) Student.prototype is a property of the function. It points to a separate, plain object (green). Student and Student.prototype are two objects.",
      nodes: [W.fn(), W.proto({ hl: ["constructor"] })],
    },
    {
      pre: 1,
      code: 'Student.prototype.study = function () {\n    console.log(this.name + " studies");\n};',
      note: "Shared behavior is stored on the green object, not on Student.",
      nodes: [W.fn(), W.proto({ hl: ["study"] }), W.study()],
    },
    {
      pre: 1,
      code: 'var student1 = new Student("Ahmed");',
      note: "2) [[Prototype]] is the internal link every object has. new sets student1's link to the object that Student.prototype holds.",
      add: [W.student1({ hl: ["name"] })],
    },
    {
      code: "",
      note: "The green object is an object too, so it has its own [[Prototype]]: Object.prototype, and after that null.",
      add: [W.root(), W.nul()],
    },
  ]);
}

/* ───────── shadowing ───────── */

export function shadowTrace(): Traced {
  const inst = (hl?: string[]) =>
    n("student1", "student1", 20, 60, "inst", { w: 240, ...(hl ? { hl } : {}) });
  const proto = (hl?: string[]) =>
    n("Student.prototype", "Student.prototype", 620, 60, "proto", {
      w: 240,
      ...(hl ? { hl } : {}),
    });
  return trace(
    [
      {
        code: 'function Student(name) {\n    this.name = name;\n}\nStudent.prototype.name = "Unknown";',
        note: 'The prototype now carries a default name: "Unknown".',
        nodes: [proto(["name"])],
      },
      {
        pre: 1,
        code: 'var student1 = new Student("Ahmed");',
        note: "student1 gets its OWN name, and the prototype still has one. The same key now exists at two levels.",
        nodes: [inst(["name"]), proto(["name"])],
      },
      {
        code: "console.log(student1.name);",
        note: "The search starts at student1 and finds its own name first, so it stops. The prototype's name is shadowed.",
        nodes: [inst(["name"]), proto(["name"])],
        marks: { student1: "hit", "Student.prototype": "ghost" },
      },
      {
        code: "delete student1.name;",
        note: "Deleting removes only the own property. The prototype is untouched.",
        nodes: [inst(), proto(["name"])],
        marks: {},
      },
      {
        code: "console.log(student1.name);",
        note: 'Nothing on student1 now, so the search follows [[Prototype]] and finds "Unknown".',
        nodes: [inst(), proto(["name"])],
        marks: { student1: "miss", "Student.prototype": "hit" },
      },
    ],
    330,
  );
}

/* ───────── constructor inheritance: Person.call(this, name) ───────── */

export type CallMode = "call" | "forgot";

export function ctorInheritTrace(mode: CallMode): Traced {
  const person = n("Person", "Person", 0, 20, "fn", { w: 200 });
  const student = n("Student", "Student", 0, 210, "fn", { w: 200 });
  const inst = (hl?: string[]) =>
    n("student1", "student1", 520, 100, "inst", { w: 260, ...(hl ? { hl } : {}) });
  const body =
    mode === "call"
      ? "function Student(name, grade) {\n    Person.call(this, name);\n    this.grade = grade;\n}"
      : "function Student(name, grade) {\n    this.grade = grade;\n}";
  return trace(
    [
      {
        code: "function Person(name) {\n    this.name = name;\n}",
        note: "Person knows how to set a name on whatever object it is given as this.",
        nodes: [person],
      },
      {
        pre: 1,
        code: body,
        note:
          mode === "call"
            ? "Student wants a name too. Instead of repeating the line, it will borrow Person."
            : "This Student never asks Person for help.",
        nodes: [person, student],
      },
      {
        pre: 1,
        code: 'var student1 = new Student("Ahmed", 3);',
        note:
          mode === "call"
            ? "new creates the empty object (this). Person.call(this, name) runs Person with THAT object as this, so name lands on student1. Then grade is added."
            : "Only grade is set. name was never assigned by anyone.",
        nodes: [person, student, inst(mode === "call" ? ["name", "grade"] : ["grade"])],
      },
      {
        code: "console.log(student1.name, student1.grade);",
        note:
          mode === "call"
            ? "Both are own properties of the same object: one from each constructor."
            : "name is undefined: constructor inheritance did not happen.",
      },
    ],
    360,
  );
}

/* ───────── prototype inheritance: Object.create ───────── */

export function protoInheritTrace(): Traced {
  const person = n("Person", "Person", 0, 10, "fn", { w: 190 });
  const pp = (hl?: string[]) =>
    n("Person.prototype", "Person.prototype", 300, 10, "proto", { w: 230, ...(hl ? { hl } : {}) });
  const student = n("Student", "Student", 0, 240, "fn", { w: 190 });
  const sp = (hl?: string[]) =>
    n("Student.prototype", "Student.prototype", 270, 240, "proto", {
      w: 230,
      ...(hl ? { hl } : {}),
    });
  const old = n("old prototype", "__old", 640, 240, "proto", { w: 230 });
  return trace(
    [
      {
        code: 'function Person(name) {\n    this.name = name;\n}\nPerson.prototype.introduce = function () {\n    console.log("Hi, I\'m " + this.name);\n};',
        note: "Person.prototype holds the method every person can use.",
        nodes: [person, pp(["introduce"])],
      },
      {
        pre: 1,
        code: "function Student(name, grade) {\n    Person.call(this, name);\n    this.grade = grade;\n}",
        note: "Student starts with its own default prototype object, unrelated to Person's.",
        nodes: [person, pp(), student, sp()],
        hidden: "var __old = Student.prototype;",
      },
      {
        pre: 1,
        code: "Student.prototype = Object.create(Person.prototype);",
        note: "Object.create builds a NEW empty object whose [[Prototype]] is Person.prototype. Student.prototype now points to it; the old object is abandoned. No method was copied.",
        nodes: [person, pp(), student, sp(), old],
        marks: { "old prototype": "ghost" },
      },
      {
        code: "console.log(Object.getPrototypeOf(Student.prototype) === Person.prototype);",
        note: "Confirmed: the link is real. Lookups that fail on Student.prototype will continue to Person.prototype.",
      },
    ],
    400,
  );
}

/* ───────── Object.create vs direct assignment ───────── */

export type AssignMode = "create" | "same";

export function assignTrace(mode: AssignMode): Traced {
  const person = n("Person", "Person", 0, 10, "fn", { w: 170 });
  const pp = (hl?: string[]) =>
    n("Person.prototype", "Person.prototype", 300, 10, "proto", { w: 250, ...(hl ? { hl } : {}) });
  const student = n("Student", "Student", 0, 250, "fn", { w: 170 });
  const sp = (hl?: string[]) =>
    n("Student.prototype", "Student.prototype", 260, 250, "proto", {
      w: 250,
      ...(hl ? { hl } : {}),
    });
  const link =
    mode === "create"
      ? "Student.prototype = Object.create(Person.prototype);"
      : "Student.prototype = Person.prototype;";
  return trace(
    [
      {
        code: "function Person() {}\nfunction Student() {}",
        note: "Each constructor owns its own prototype object.",
        nodes: [person, pp(), student, sp()],
      },
      {
        pre: 1,
        code: link,
        note:
          mode === "create"
            ? "Student gets a NEW object linked to Person.prototype: two objects, one chain."
            : "No new object: both functions now point at the same one. There is only one box.",
        nodes: [person, pp(), student, sp()],
      },
      {
        pre: 1,
        code: "Student.prototype.study = function () {};",
        note:
          mode === "create"
            ? "study is added to Student's own object. Person.prototype is unaffected."
            : "study is added to the single shared object, which is also Person.prototype.",
        nodes: [person, pp(), student, sp(["study"])],
      },
      {
        code: "console.log(typeof Person.prototype.study);",
        note:
          mode === "create"
            ? "undefined: parents do not learn child methods. That is the separation we want."
            : "function: every Person now has study. Child changes leak into the parent.",
      },
    ],
    400,
  );
}

/* ───────── restoring constructor ───────── */

export type CtorMode = "restored" | "missing";

export function ctorRestoreTrace(mode: CtorMode): Traced {
  const person = n("Person", "Person", 0, 10, "fn", { w: 160 });
  const pp = (hl?: string[]) =>
    n("Person.prototype", "Person.prototype", 290, 10, "proto", { w: 230, ...(hl ? { hl } : {}) });
  const student = n("Student", "Student", 0, 250, "fn", { w: 160 });
  const sp = (hl?: string[]) =>
    n("Student.prototype", "Student.prototype", 250, 250, "proto", {
      w: 230,
      ...(hl ? { hl } : {}),
    });
  const inst = n("s", "s", 640, 250, "inst", { w: 200 });
  const chunks: Chunk[] = [
    {
      code: "function Person() {}\nfunction Student() {}",
      note: "Each default prototype object has a constructor property pointing back at its function.",
      nodes: [person, pp(["constructor"]), student, sp(["constructor"])],
    },
    {
      pre: 1,
      code: "Student.prototype = Object.create(Person.prototype);",
      note: "The default Student.prototype is replaced by a blank object. It has no constructor of its own any more.",
      nodes: [person, pp(["constructor"]), student, sp()],
    },
  ];
  if (mode === "restored")
    chunks.push({
      pre: 1,
      code: "Student.prototype.constructor = Student;",
      note: "We add the missing own property back, pointing at Student.",
      nodes: [person, pp(), student, sp(["constructor"])],
    });
  chunks.push(
    {
      pre: 1,
      code: "var s = new Student();",
      note: "s is linked to the new Student.prototype.",
      add: [inst],
    },
    {
      code: "console.log(s.constructor === Student);\nconsole.log(s.constructor === Person);",
      note:
        mode === "restored"
          ? "s.constructor is found on Student.prototype: Student. Correct."
          : "Not found on Student.prototype, so the search continues to Person.prototype and finds Person: s claims to be built by Person.",
      nodes: [person, pp(mode === "restored" ? [] : ["constructor"]), student, sp(), inst],
    },
  );
  return trace(chunks, 400);
}

/* ───────── the complete ES5 inheritance example ───────── */

export const FULL_CODE = `function Person(name) { this.name = name; }
Person.prototype.introduce = function () {
    console.log("Hi, I'm " + this.name);
};
function Student(name, grade) {
    Person.call(this, name);
    this.grade = grade;
}
Student.prototype = Object.create(Person.prototype);
Student.prototype.constructor = Student;
Student.prototype.study = function () {
    console.log(this.name + " studies");
};
var student1 = new Student("Ahmed", 3);`;

const F = {
  student: () => n("Student", "Student", 320, 0, "fn", { w: 200 }),
  person: () => n("Person", "Person", 640, 0, "fn", { w: 200 }),
  inst: (hl?: string[]) =>
    n("student1", "student1", 0, 150, "inst", { w: 200, ...(hl ? { hl } : {}) }),
  sp: (hl?: string[]) =>
    n("Student.prototype", "Student.prototype", 320, 150, "proto", {
      w: 200,
      ...(hl ? { hl } : {}),
    }),
  pp: (hl?: string[]) =>
    n("Person.prototype", "Person.prototype", 640, 150, "proto", { w: 200, ...(hl ? { hl } : {}) }),
  root: () => n("Object.prototype", "Object.prototype", 640, 330, "root", { w: 200 }),
  nul: () => n("null", "null", 380, 370, "null", { w: 110 }),
};

export function fullTrace(): Traced {
  return trace(
    [
      {
        code: "function Person(name) { this.name = name; }",
        note: "Parent constructor, with its own default prototype object.",
        nodes: [F.person(), F.pp(["constructor"])],
      },
      {
        code: 'Person.prototype.introduce = function () {\n    console.log("Hi, I\'m " + this.name);\n};',
        note: "Shared behavior of every person.",
        nodes: [F.person(), F.pp(["introduce"])],
      },
      {
        code: "function Student(name, grade) {\n    Person.call(this, name);\n    this.grade = grade;\n}",
        note: "Child constructor: it will call Person to set name (constructor inheritance).",
        nodes: [F.person(), F.pp(), F.student(), F.sp(["constructor"])],
      },
      {
        code: "Student.prototype = Object.create(Person.prototype);",
        note: "Prototype inheritance: a new object linked to Person.prototype replaces Student's default one.",
        nodes: [F.person(), F.pp(), F.student(), F.sp()],
      },
      {
        code: "Student.prototype.constructor = Student;",
        note: "Restore the constructor reference that the replacement lost.",
        nodes: [F.person(), F.pp(), F.student(), F.sp(["constructor"])],
      },
      {
        code: 'Student.prototype.study = function () {\n    console.log(this.name + " studies");\n};',
        note: "Behavior that only students have.",
        nodes: [F.person(), F.pp(), F.student(), F.sp(["study"])],
      },
      {
        code: 'var student1 = new Student("Ahmed", 3);',
        note: "Own properties name and grade, one from each constructor. [[Prototype]] points to Student.prototype.",
        nodes: [F.person(), F.pp(), F.student(), F.sp(), F.inst(["name", "grade"])],
      },
      {
        code: "",
        note: "The complete chain: student1 → Student.prototype → Person.prototype → Object.prototype → null.",
        add: [F.root(), F.nul()],
      },
    ],
    450,
  );
}

/* ───────── lookup worlds (used by the animated lookup lab) ───────── */

export interface LookupWorld {
  code: string;
  specs: NodeSpec[];
  chain: string[];
  height: number;
}

export const SIMPLE_WORLD: LookupWorld = {
  code: WORLD_CODE,
  specs: worldSpecs(),
  chain: ["student1", "Student.prototype", "Object.prototype", "null"],
  height: 390,
};

export const FULL_WORLD: LookupWorld = {
  code: FULL_CODE,
  specs: [
    n("student1", "student1", 0, 10, "inst", { w: 200 }),
    n("Student.prototype", "Student.prototype", 330, 10, "proto", { w: 200 }),
    n("Person.prototype", "Person.prototype", 660, 10, "proto", { w: 200 }),
    n("Object.prototype", "Object.prototype", 660, 165, "root", { w: 200 }),
    n("null", "null", 710, 335, "null", { w: 100 }),
  ],
  chain: ["student1", "Student.prototype", "Person.prototype", "Object.prototype", "null"],
  height: 400,
};

export const POLY_BASE = `function Person(name) { this.name = name; }
Person.prototype.introduce = function () {
    console.log("Hi, I'm " + this.name);
};
function Student(name, grade) {
    Person.call(this, name);
    this.grade = grade;
}
Student.prototype = Object.create(Person.prototype);
Student.prototype.introduce = function () {
    console.log(this.name + ", grade " + this.grade);
};
var person1 = new Person("Sara");
var student1 = new Student("Ahmed", 3);`;

export function polyWorld(chain: "person" | "student", removed: boolean): LookupWorld {
  const personChain = ["person1", "Person.prototype", "Object.prototype", "null"];
  const studentChain = [
    "student1",
    "Student.prototype",
    "Person.prototype",
    "Object.prototype",
    "null",
  ];
  const all: NodeSpec[] = [
    n("student1", "student1", 0, 10, "inst", { w: 200 }),
    n("Student.prototype", "Student.prototype", 330, 10, "proto", { w: 200 }),
    n("Person.prototype", "Person.prototype", 660, 10, "proto", { w: 200 }),
    n("Object.prototype", "Object.prototype", 660, 165, "root", { w: 200 }),
    n("null", "null", 710, 335, "null", { w: 100 }),
    n("person1", "person1", 330, 250, "inst", { w: 200 }),
  ];
  const c = chain === "person" ? personChain : studentChain;
  return {
    code: POLY_BASE + (removed ? "\ndelete Student.prototype.introduce;" : ""),
    specs: all.filter((s) => c.includes(s.label)),
    chain: c,
    height: 400,
  };
}
