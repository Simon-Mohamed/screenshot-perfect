/**
 * Day 3 Practice Lab: 10 tasks in 3 levels. Everything here is ES5 (students write ES5, and the
 * checks below run in the same program as their code).
 *
 * A check is an ES5 expression evaluated AFTER the student's code ran, in the same scope, so it can
 * use the names the task fixes (student, account, Employee…). Two helpers exist: `__has(/regex/)`
 * tests the student's source, and `__n` is how many times console.log was called.
 * A requirement without a check is an "explain it" step the student ticks by hand.
 * Reference solutions live in src/test (not in the bundle), so students never get the answers here.
 */
export type LabLevel = 1 | 2 | 3;

export const LEVELS: Record<LabLevel, { name: string; short: string; blurb: string }> = {
  1: {
    name: "Working with Objects",
    short: "Level 1",
    blurb: "Create, read, change and loop over objects.",
  },
  2: {
    name: "Object Methods & Behavior",
    short: "Level 2",
    blurb: "Give objects behavior, protect them, borrow methods.",
  },
  3: {
    name: "OOP & Prototypes",
    short: "Level 3",
    blurb: "Constructors, prototypes, inheritance, encapsulation.",
  },
};

export interface LabReq {
  text: string;
  /** ES5 expression, true when the requirement is met. Omit for an explain-it step. */
  check?: string;
}

export interface LabTask {
  n: number;
  id: string;
  level: LabLevel;
  title: string;
  /** 1 to 5. */
  difficulty: 1 | 2 | 3 | 4 | 5;
  scenario: string;
  concepts: string[];
  reqs: LabReq[];
  starter: string;
  hints: [string, string, string];
}

export const TASKS: LabTask[] = [
  {
    n: 1,
    id: "day-3-lab-01-student",
    level: 1,
    title: "Student Profile",
    difficulty: 1,
    scenario:
      "The registrar's office keeps one record per student. You will build a student's record, then keep it up to date.",
    concepts: ["Object literal", "Dot and bracket notation", "Add, update, delete", "delete"],
    reqs: [
      {
        text: "Create student with name, age, grade and subjects (an array).",
        check:
          'typeof student === "object" && typeof student.name === "string" && "grade" in student && Array.isArray(student.subjects) && student.subjects.length > 0',
      },
      { text: "Display the student's information.", check: "__n > 0" },
      { text: "Add a new property called email.", check: 'typeof student.email === "string"' },
      {
        text: "Update the grade.",
        check: "__has(/(\\.grade|\\[\\s*[\"']grade[\"']\\s*\\])\\s*=[^=]/)",
      },
      { text: "Delete the age property.", check: '!("age" in student) && __has(/delete\\s/)' },
      {
        text: "Read properties with dot notation AND bracket notation.",
        check: "__has(/student\\.\\w+/) && __has(/student\\[\\s*[\"']\\w+[\"']\\s*\\]/)",
      },
    ],
    starter: `// Name your object: student
var student = {

};

// show it, then change it
`,
    hints: [
      "An object literal is a list of key: value pairs inside { }, separated by commas.",
      'student.email = ... adds a property. student["grade"] = ... changes one with brackets.',
      "delete student.age removes a property. console.log(student) prints the whole object.",
    ],
  },
  {
    n: 2,
    id: "day-3-lab-02-product",
    level: 1,
    title: "Dynamic Product",
    difficulty: 1,
    scenario:
      "A shop's page lets the owner choose which detail of a product to show: the name, the price, anything. The detail is chosen at run time, so the key is not known when you write the code.",
    concepts: ["Bracket notation with a variable", "Computed keys", "for...in"],
    reqs: [
      {
        text: "Create product with at least three properties.",
        check: 'typeof product === "object" && Object.keys(product).length >= 3',
      },
      {
        text: "Read a property with dot notation and with bracket notation.",
        check: "__has(/product\\.\\w+/) && __has(/product\\[\\s*[\"']\\w+[\"']\\s*\\]/)",
      },
      {
        text: "Store a property name in a variable and read the property through that variable.",
        check: "__has(/product\\[\\s*[A-Za-z_$][\\w$]*\\s*\\]/)",
      },
      {
        text: "Add a new property whose key comes from a variable.",
        check: "__has(/product\\[\\s*[A-Za-z_$][\\w$]*\\s*\\]\\s*=[^=]/)",
      },
      {
        text: "Use for...in to display every key and value.",
        check:
          "__has(/for\\s*\\(\\s*var\\s+\\w+\\s+in\\s+product\\s*\\)/) && __n >= Object.keys(product).length",
      },
    ],
    starter: `// Name your object: product
var product = {

};

var key = "price"; // the property to look at
`,
    hints: [
      'product.price and product["price"] read the same property.',
      "product.key looks for a property literally named key. To use the variable's value, write product[key].",
      "for (var k in product) { ... }: inside the loop, k is each key and product[k] is its value.",
    ],
  },
  {
    n: 3,
    id: "day-3-lab-03-bank",
    level: 2,
    title: "Bank Account",
    difficulty: 2,
    scenario:
      "A branch needs a simple account: money goes in, money goes out, and nobody may spend more than the balance.",
    concepts: ["Methods", "this", "Guarding with if"],
    reqs: [
      {
        text: "account has owner, balance and the methods deposit(amount), withdraw(amount), getBalance().",
        check:
          'typeof account.owner === "string" && typeof account.balance === "number" && typeof account.deposit === "function" && typeof account.withdraw === "function" && typeof account.getBalance === "function"',
      },
      {
        text: "deposit(amount) adds to the balance.",
        check:
          "(function () { account.balance = 100; account.deposit(50); return account.getBalance() === 150; })()",
      },
      {
        text: "withdraw(amount) subtracts when the balance is enough.",
        check:
          "(function () { account.balance = 100; account.withdraw(30); return account.getBalance() === 70; })()",
      },
      {
        text: "An invalid withdrawal (more than the balance, or a negative amount) changes nothing.",
        check:
          "(function () { account.balance = 100; account.withdraw(500); account.withdraw(-50); return account.getBalance() === 100; })()",
      },
      { text: "The methods reach the balance with this.", check: "__has(/this\\.balance/)" },
    ],
    starter: `var account = {
  owner: "Sara",
  balance: 1000,
  // deposit, withdraw, getBalance
};

// try it
`,
    hints: [
      "A method is a function stored in a property: deposit: function (amount) { ... }",
      "Inside a method, this is the object the method was called on, so this.balance is the account's balance.",
      "Test first: if (amount > 0 && amount <= this.balance) { ... }",
    ],
  },
  {
    n: 4,
    id: "day-3-lab-04-freeze-seal",
    level: 2,
    title: "Freeze vs Seal",
    difficulty: 2,
    scenario:
      "An app's settings must not be changed by accident. Two protections exist. Find out how strict each one really is.",
    concepts: ["Object.freeze", "Object.seal", "Object.isFrozen", "Object.isSealed"],
    reqs: [
      {
        text: "Create two settings objects: frozenSettings and sealedSettings.",
        check: 'typeof frozenSettings === "object" && typeof sealedSettings === "object"',
      },
      {
        text: "Freeze one and seal the other.",
        check: "Object.isFrozen(frozenSettings) && Object.isSealed(sealedSettings)",
      },
      {
        text: "On each one, try to add a property, change a value and delete a property. Print what happens.",
        check: "__has(/delete\\s+frozenSettings/) && __has(/delete\\s+sealedSettings/) && __n >= 2",
      },
      {
        text: "Inspect both with Object.isFrozen() and Object.isSealed() and print the answers.",
        check: "__has(/Object\\.isFrozen\\(/) && __has(/Object\\.isSealed\\(/)",
      },
      {
        text: "The sealed object still lets you change a value, so it is sealed but not frozen.",
        check: "Object.isSealed(sealedSettings) && !Object.isFrozen(sealedSettings)",
      },
      { text: "Explain to a partner: what does freeze stop, and what does seal stop?" },
    ],
    starter: `// Names: frozenSettings, sealedSettings
var frozenSettings = {
  theme: "dark",
  fontSize: 16
};

`,
    hints: [
      "Object.freeze(obj) and Object.seal(obj) change the object itself and return it.",
      "Print the object after each attempt: console.log(frozenSettings.theme, frozenSettings.language).",
      "Compare three operations on each object: add, modify, delete.",
    ],
  },
  {
    n: 5,
    id: "day-3-lab-05-borrow",
    level: 2,
    title: "Borrowing Methods",
    difficulty: 3,
    scenario:
      "Three employees, but only one of them has an introduce method. The others should be able to borrow it without copying it.",
    concepts: ["call", "apply", "bind", "this"],
    reqs: [
      {
        text: "ali, mona and sara are objects with different names and cities.",
        check:
          'typeof ali === "object" && typeof mona === "object" && typeof sara === "object" && ali.name !== mona.name',
      },
      {
        text: "Only one of them defines introduce(greeting, job), and it prints this.name.",
        check:
          '[ali, mona, sara].filter(function (e) { return e.hasOwnProperty("introduce"); }).length === 1 && __has(/this\\.name/)',
      },
      {
        text: "Borrow it for another employee with call().",
        check: "__has(/\\.introduce\\.call\\(/)",
      },
      {
        text: "Borrow it with apply(), passing the arguments in an array.",
        check: "__has(/\\.introduce\\.apply\\(/)",
      },
      {
        text: "Borrow it with bind(), then run the bound function yourself.",
        check: "__has(/\\.introduce\\.bind\\(/) && __n >= 3",
      },
      {
        text: "Explain: which of these runs now, and which one returns a new function?",
      },
    ],
    starter: `var ali = { name: "Ali", city: "Cairo" };
var mona = { name: "Mona", city: "Giza" };
var sara = { name: "Sara", city: "Tanta" };

// give ONE of them an introduce method, then borrow it
`,
    hints: [
      'Borrowing looks like ali.introduce.call(mona, "Hi", "developer"): the first argument becomes this.',
      'apply takes the same arguments in one array: introduce.apply(mona, ["Hi", "developer"]).',
      'bind does not run anything. It returns a new function with this fixed: var f = ali.introduce.bind(mona); f("Hi", "developer");',
    ],
  },
  {
    n: 6,
    id: "day-3-lab-06-employee",
    level: 3,
    title: "Employee Constructor",
    difficulty: 3,
    scenario:
      "HR needs to create many employees from one pattern. A constructor is the blueprint, and the prototype holds what every employee shares.",
    concepts: ["Constructor function", "new", "Employee.prototype", "hasOwnProperty"],
    reqs: [
      {
        text: "Employee(name, salary, department) stores the three values on the instance.",
        check:
          '(function () { var e = new Employee("Omar", 5000, "IT"); return e.name === "Omar" && e.salary === 5000 && e.department === "IT"; })()',
      },
      {
        text: "Create at least two instances with new.",
        check: "(__src.match(/new\\s+Employee\\s*\\(/g) || []).length >= 2",
      },
      {
        text: "Add getDetails() on Employee.prototype (not inside the constructor).",
        check:
          'typeof Employee.prototype.getDetails === "function" && !new Employee("a", 1, "b").hasOwnProperty("getDetails")',
      },
      {
        text: "Show that two instances share the same method: e1.getDetails === e2.getDetails.",
        check:
          'new Employee("a", 1, "b").getDetails === new Employee("c", 2, "d").getDetails && __has(/getDetails\\s*===\\s*\\w+\\.getDetails/)',
      },
      {
        text: "Use hasOwnProperty to tell own properties (name) from inherited ones (getDetails).",
        check:
          "__has(/hasOwnProperty\\(\\s*[\"']getDetails[\"']\\s*\\)/) && __has(/hasOwnProperty\\(\\s*[\"']name[\"']\\s*\\)/)",
      },
    ],
    starter: `function Employee(name, salary, department) {
  // store the values on this
}

// prototype method, instances, checks
`,
    hints: [
      "Inside a constructor, this is the new object: this.name = name;",
      "Employee.prototype.getDetails = function () { return this.name + ...; };",
      'e1.hasOwnProperty("name") is true. For a method found on the prototype it is false.',
    ],
  },
  {
    n: 7,
    id: "day-3-lab-07-library",
    level: 3,
    title: "Library Management System",
    difficulty: 4,
    scenario:
      "A small library lends books. Each book knows whether it is on the shelf, and the library keeps track of all of its books.",
    concepts: ["Two constructors", "Shared prototype methods", "this", "Collections"],
    reqs: [
      {
        text: "Book(title, author, isAvailable) stores the three values.",
        check:
          '(function () { var b = new Book("JS", "Ann", true); return b.title === "JS" && b.author === "Ann" && b.isAvailable === true; })()',
      },
      {
        text: "Every Library has its own books array. Two libraries never share one.",
        check: "Array.isArray(new Library().books) && new Library().books !== new Library().books",
      },
      {
        text: "library.addBook(book) puts a book in the collection.",
        check:
          '(function () { var l = new Library(); l.addBook(new Book("A", "x", true)); return l.books.length === 1; })()',
      },
      {
        text: "library.borrowBook(title) marks an available book as not available and returns true. A book that is already out gives false.",
        check:
          '(function () { var l = new Library(); var b = new Book("A", "x", true); l.addBook(b); var first = l.borrowBook("A"); var second = l.borrowBook("A"); return first === true && second === false && b.isAvailable === false; })()',
      },
      {
        text: "library.returnBook(title) makes it available again.",
        check:
          '(function () { var l = new Library(); var b = new Book("A", "x", true); l.addBook(b); l.borrowBook("A"); l.returnBook("A"); return b.isAvailable === true; })()',
      },
      {
        text: "addBook, borrowBook and returnBook live on Library.prototype and use this.",
        check:
          'typeof Library.prototype.addBook === "function" && typeof Library.prototype.borrowBook === "function" && typeof Library.prototype.returnBook === "function" && !new Library().hasOwnProperty("borrowBook") && __has(/this\\.books/)',
      },
    ],
    starter: `function Book(title, author, isAvailable) {

}

function Library() {

}

// prototype methods: addBook, borrowBook, returnBook
`,
    hints: [
      "A new array must be created inside the constructor: this.books = []; Otherwise every library would share it.",
      "borrowBook loops over this.books and compares each book's title with the one asked for.",
      "Return true only when you found the book AND it was available. Otherwise return false.",
    ],
  },
  {
    n: 8,
    id: "day-3-lab-08-vehicle",
    level: 3,
    title: "Vehicle Inheritance",
    difficulty: 4,
    scenario:
      "A garage tracks cars and motorcycles. They share a lot (brand, speed, a description), so they should inherit it instead of repeating it.",
    concepts: ["Vehicle.call(this)", "Object.create", "Restoring constructor", "Inherited methods"],
    reqs: [
      {
        text: "Vehicle(brand, speed) and Vehicle.prototype.describe() exist.",
        check:
          'typeof Vehicle === "function" && typeof Vehicle.prototype.describe === "function" && new Vehicle("Kia", 90).brand === "Kia"',
      },
      {
        text: "Car(brand, speed, doors) and Motorcycle(brand, speed) call Vehicle.call(this, ...).",
        check:
          '(__src.match(/Vehicle\\.call\\(\\s*this/g) || []).length >= 2 && new Car("Kia", 180, 4).hasOwnProperty("brand") && new Motorcycle("Yamaha", 200).hasOwnProperty("speed") && new Car("Kia", 180, 4).doors === 4',
      },
      {
        text: "Car.prototype and Motorcycle.prototype are created with Object.create(Vehicle.prototype).",
        check:
          "Object.getPrototypeOf(Car.prototype) === Vehicle.prototype && Object.getPrototypeOf(Motorcycle.prototype) === Vehicle.prototype && Car.prototype !== Vehicle.prototype && __has(/Object\\.create\\(\\s*Vehicle\\.prototype/)",
      },
      {
        text: "Each child's constructor property points back to the child.",
        check:
          "Car.prototype.constructor === Car && Motorcycle.prototype.constructor === Motorcycle",
      },
      {
        text: "A car and a motorcycle use the parent's describe without owning a copy of it.",
        check:
          '(function () { var c = new Car("Kia", 180, 4); var m = new Motorcycle("Yamaha", 200); return typeof c.describe === "function" && c.describe === m.describe && !c.hasOwnProperty("describe") && c instanceof Vehicle && c instanceof Car; })()',
      },
    ],
    starter: `function Vehicle(brand, speed) {

}

// Vehicle.prototype.describe = ...

function Car(brand, speed, doors) {

}

function Motorcycle(brand, speed) {

}

// link the prototypes, restore constructor
`,
    hints: [
      "Inside Car, Vehicle.call(this, brand, speed); runs the Vehicle constructor on the new car.",
      "Car.prototype = Object.create(Vehicle.prototype); makes a NEW object linked to Vehicle.prototype. Assigning Vehicle.prototype directly would make both the same object.",
      "Object.create leaves Car.prototype.constructor pointing at Vehicle. Set it back: Car.prototype.constructor = Car;",
    ],
  },
  {
    n: 9,
    id: "day-3-lab-09-shape",
    level: 3,
    title: "Shape Calculator",
    difficulty: 4,
    scenario:
      "A drawing tool must ask any shape for its area without knowing which shape it is. Each shape answers in its own way.",
    concepts: ["Method overriding", "Polymorphism", "Prototype chain"],
    reqs: [
      {
        text: "Shape has calculateArea() on its prototype. For a plain shape it returns 0.",
        check:
          'typeof Shape.prototype.calculateArea === "function" && new Shape().calculateArea() === 0',
      },
      {
        text: "Rectangle(width, height) and Circle(radius) inherit from Shape and restore their constructor.",
        check:
          "Object.getPrototypeOf(Rectangle.prototype) === Shape.prototype && Object.getPrototypeOf(Circle.prototype) === Shape.prototype && Rectangle.prototype.constructor === Rectangle && Circle.prototype.constructor === Circle",
      },
      {
        text: "Rectangle overrides calculateArea(): width * height.",
        check:
          'Rectangle.prototype.hasOwnProperty("calculateArea") && new Rectangle(3, 4).calculateArea() === 12',
      },
      {
        text: "Circle overrides calculateArea(): Math.PI * radius * radius.",
        check:
          'Circle.prototype.hasOwnProperty("calculateArea") && Math.abs(new Circle(2).calculateArea() - Math.PI * 4) < 1e-9',
      },
      {
        text: "Put one Shape, one Rectangle and one Circle in an array. Call calculateArea() on each in a loop and print the results.",
        check: "__n >= 3 && __has(/calculateArea\\(\\)/) && __has(/\\[\\s*new\\s+Shape/)",
      },
    ],
    starter: `function Shape() {

}

function Rectangle(width, height) {

}

function Circle(radius) {

}

// prototypes, then the loop
`,
    hints: [
      "Overriding means giving the child its own method with the same name: Rectangle.prototype.calculateArea = function () { ... };",
      "Because of the chain, shape.calculateArea() finds the closest version: the child's own, or the parent's if the child has none.",
      "var shapes = [new Shape(), new Rectangle(3, 4), ...]; then loop and call shapes[i].calculateArea().",
    ],
  },
  {
    n: 10,
    id: "day-3-lab-10-private",
    level: 3,
    title: "Private Bank Account",
    difficulty: 5,
    scenario:
      "In Task 03 anyone could write account.balance = 1000000. A real account must hide the balance and offer only safe doors: deposit, withdraw, check.",
    concepts: ["Encapsulation", "Data hiding with a local variable", "Public methods"],
    reqs: [
      {
        text: "BankAccount(owner, initialBalance): owner is public, the balance is not a property of the object.",
        check:
          '(function () { var a = new BankAccount("Sara", 100); return a.owner === "Sara" && a.balance === undefined && Object.keys(a).every(function (k) { return typeof a[k] !== "number"; }); })()',
      },
      {
        text: "getBalance() returns the balance.",
        check:
          '(function () { var a = new BankAccount("Sara", 100); return a.getBalance() === 100; })()',
      },
      {
        text: "deposit(amount) adds to it.",
        check:
          '(function () { var a = new BankAccount("Sara", 100); a.deposit(50); return a.getBalance() === 150; })()',
      },
      {
        text: "withdraw(amount) refuses an amount over the balance (or a negative one).",
        check:
          '(function () { var a = new BankAccount("Sara", 100); a.withdraw(500); a.withdraw(-5); return a.getBalance() === 100; })()',
      },
      {
        text: "Writing account.balance = 999999 from outside does not change the real balance.",
        check:
          '(function () { var a = new BankAccount("Sara", 100); a.balance = 999999; return a.getBalance() === 100; })()',
      },
    ],
    starter: `function BankAccount(owner, initialBalance) {
  this.owner = owner;
  // where can the balance live so that
  // only your methods can reach it?
}
`,
    hints: [
      "A var declared inside the constructor is not a property: it can only be seen by code written inside that function.",
      "Methods defined inside the constructor (this.deposit = function () { ... }) can still use that local variable.",
      "If the balance is a local var, outside code can write account.balance, but that only creates a new, unrelated property.",
    ],
  },
];
