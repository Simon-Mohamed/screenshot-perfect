/** Reference solutions for the Day 3 Practice Lab. They stay out of the app bundle on purpose. */
export const SOLUTIONS: Record<number, string> = {
  1: `var student = {
  name: "Mona",
  age: 19,
  grade: "B",
  subjects: ["Math", "Physics"]
};
console.log(student);
student.email = "mona@iti.eg";
student["grade"] = "A";
delete student.age;
console.log(student.name, student["grade"]);
console.log(student);`,
  2: `var product = { name: "Laptop", price: 900, stock: 4 };
console.log(product.name);
console.log(product["price"]);
var key = "stock";
console.log(product[key]);
var extra = "color";
product[extra] = "silver";
for (var k in product) {
  console.log(k + ": " + product[k]);
}`,
  3: `var account = {
  owner: "Sara",
  balance: 1000,
  deposit: function (amount) {
    if (amount > 0) {
      this.balance += amount;
    }
  },
  withdraw: function (amount) {
    if (amount > 0 && amount <= this.balance) {
      this.balance -= amount;
    } else {
      console.log("Invalid withdrawal");
    }
  },
  getBalance: function () {
    return this.balance;
  }
};
account.deposit(200);
account.withdraw(5000);
console.log(account.getBalance());`,
  4: `var frozenSettings = { theme: "dark", fontSize: 16 };
var sealedSettings = { theme: "dark", fontSize: 16 };
Object.freeze(frozenSettings);
Object.seal(sealedSettings);
frozenSettings.language = "en";
frozenSettings.theme = "light";
delete frozenSettings.fontSize;
console.log(frozenSettings.language, frozenSettings.theme, frozenSettings.fontSize);
sealedSettings.language = "en";
sealedSettings.theme = "light";
delete sealedSettings.fontSize;
console.log(sealedSettings.language, sealedSettings.theme, sealedSettings.fontSize);
console.log(Object.isFrozen(frozenSettings), Object.isSealed(frozenSettings));
console.log(Object.isFrozen(sealedSettings), Object.isSealed(sealedSettings));`,
  5: `var ali = {
  name: "Ali",
  city: "Cairo",
  introduce: function (greeting, job) {
    console.log(greeting + ", I am " + this.name + ", a " + job);
  }
};
var mona = { name: "Mona", city: "Giza" };
var sara = { name: "Sara", city: "Tanta" };
ali.introduce("Hi", "developer");
ali.introduce.call(mona, "Hello", "designer");
ali.introduce.apply(sara, ["Hey", "tester"]);
var f = ali.introduce.bind(mona, "Welcome");
f("manager");`,
  6: `function Employee(name, salary, department) {
  this.name = name;
  this.salary = salary;
  this.department = department;
}
Employee.prototype.getDetails = function () {
  return this.name + " earns " + this.salary + " in " + this.department;
};
var e1 = new Employee("Omar", 5000, "IT");
var e2 = new Employee("Lina", 6000, "HR");
console.log(e1.getDetails());
console.log(e1.getDetails === e2.getDetails);
console.log(e1.hasOwnProperty("name"));
console.log(e1.hasOwnProperty("getDetails"));`,
  7: `function Book(title, author, isAvailable) {
  this.title = title;
  this.author = author;
  this.isAvailable = isAvailable;
}
function Library() {
  this.books = [];
}
Library.prototype.addBook = function (book) {
  this.books.push(book);
};
Library.prototype.borrowBook = function (title) {
  for (var i = 0; i < this.books.length; i++) {
    if (this.books[i].title === title && this.books[i].isAvailable) {
      this.books[i].isAvailable = false;
      return true;
    }
  }
  return false;
};
Library.prototype.returnBook = function (title) {
  for (var i = 0; i < this.books.length; i++) {
    if (this.books[i].title === title) {
      this.books[i].isAvailable = true;
    }
  }
};
var lib = new Library();
lib.addBook(new Book("JS", "Ann", true));
console.log(lib.borrowBook("JS"));
console.log(lib.borrowBook("JS"));
lib.returnBook("JS");`,
  8: `function Vehicle(brand, speed) {
  this.brand = brand;
  this.speed = speed;
}
Vehicle.prototype.describe = function () {
  return this.brand + " at " + this.speed + " km/h";
};
function Car(brand, speed, doors) {
  Vehicle.call(this, brand, speed);
  this.doors = doors;
}
Car.prototype = Object.create(Vehicle.prototype);
Car.prototype.constructor = Car;
function Motorcycle(brand, speed) {
  Vehicle.call(this, brand, speed);
  this.wheels = 2;
}
Motorcycle.prototype = Object.create(Vehicle.prototype);
Motorcycle.prototype.constructor = Motorcycle;
var c = new Car("Kia", 180, 4);
var m = new Motorcycle("Yamaha", 200);
console.log(c.describe());
console.log(m.describe());`,
  9: `function Shape() {}
Shape.prototype.calculateArea = function () {
  return 0;
};
function Rectangle(width, height) {
  Shape.call(this);
  this.width = width;
  this.height = height;
}
Rectangle.prototype = Object.create(Shape.prototype);
Rectangle.prototype.constructor = Rectangle;
Rectangle.prototype.calculateArea = function () {
  return this.width * this.height;
};
function Circle(radius) {
  Shape.call(this);
  this.radius = radius;
}
Circle.prototype = Object.create(Shape.prototype);
Circle.prototype.constructor = Circle;
Circle.prototype.calculateArea = function () {
  return Math.PI * this.radius * this.radius;
};
var shapes = [new Shape(), new Rectangle(3, 4), new Circle(2)];
for (var i = 0; i < shapes.length; i++) {
  console.log(shapes[i].calculateArea());
}`,
  10: `function BankAccount(owner, initialBalance) {
  var balance = initialBalance;
  this.owner = owner;
  this.deposit = function (amount) {
    if (amount > 0) {
      balance += amount;
    }
  };
  this.withdraw = function (amount) {
    if (amount > 0 && amount <= balance) {
      balance -= amount;
    }
  };
  this.getBalance = function () {
    return balance;
  };
}
var acc = new BankAccount("Sara", 100);
acc.deposit(50);
console.log(acc.balance);
console.log(acc.getBalance());`,
};

/** Plausible wrong answers: each must fail the named requirement (index into the task's reqs). */
export const WRONG: { task: number; name: string; code: string; fails: number }[] = [
  {
    task: 8,
    name: "Car.prototype = Vehicle.prototype",
    fails: 2,
    code: SOLUTIONS[8]!.replace(
      "Car.prototype = Object.create(Vehicle.prototype);",
      "Car.prototype = Vehicle.prototype;",
    ),
  },
  {
    task: 8,
    name: "forgot to restore constructor",
    fails: 3,
    code: SOLUTIONS[8]!.replace("Car.prototype.constructor = Car;\n", ""),
  },
  {
    task: 6,
    name: "method inside the constructor",
    fails: 2,
    code: `function Employee(name, salary, department) {
  this.name = name; this.salary = salary; this.department = department;
  this.getDetails = function () { return this.name; };
}
var a = new Employee("a", 1, "b"); var b = new Employee("c", 2, "d");
console.log(a.getDetails === b.getDetails);`,
  },
  {
    task: 10,
    name: "this.balance is public",
    fails: 0,
    code: `function BankAccount(owner, initialBalance) {
  this.owner = owner; this.balance = initialBalance;
  this.getBalance = function () { return this.balance; };
  this.deposit = function (a) { this.balance += a; };
  this.withdraw = function (a) { if (a <= this.balance) { this.balance -= a; } };
}`,
  },
  {
    task: 3,
    name: "withdraw without the guard",
    fails: 3,
    code: SOLUTIONS[3]!.replace("if (amount > 0 && amount <= this.balance)", "if (true)"),
  },
  {
    task: 7,
    name: "shared books array on the prototype",
    fails: 1,
    code: SOLUTIONS[7]!
      .replace("this.books = [];", "")
      .replace(
        "Library.prototype.addBook",
        "Library.prototype.books = [];\nLibrary.prototype.addBook",
      ),
  },
  {
    task: 4,
    name: "sealing both",
    fails: 4,
    code: SOLUTIONS[4]!
      .replace("Object.freeze(frozenSettings);", "Object.seal(frozenSettings);")
      .replace("Object.seal(sealedSettings);", "Object.freeze(sealedSettings);"),
  },
];
