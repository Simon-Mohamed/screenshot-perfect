/** Reference solutions for the Day 5 DOM Lab. They live in tests only, never in the bundle. */
export const SOLUTIONS: Record<number, string> = {
  1: `
var num = document.getElementById("num");
var go = document.getElementById("go");
var lights = document.getElementsByClassName("light");
var word = document.getElementById("word");
var words = ["Ready", "Steady", "Go"];
go.addEventListener("click", function () {
  var n = Number(num.value);
  for (var i = 0; i < lights.length; i++) { lights[i].className = "light"; }
  if (n >= 1 && n <= 3 && n % 1 === 0) {
    lights[n - 1].className = "light on";
    word.textContent = words[n - 1];
  } else {
    word.textContent = "Pick 1, 2 or 3";
  }
});`,
  2: `
var num = document.getElementById("num");
var check = document.getElementById("check");
var out = document.getElementById("out");
function fizzBuzz(n) {
  if (n % 3 === 0 && n % 5 === 0) { return "fizz buzz"; }
  if (n % 3 === 0) { return "fizz"; }
  if (n % 5 === 0) { return "buzz"; }
  return "none";
}
check.addEventListener("click", function () {
  if (num.value === "") { out.textContent = "Enter a number"; return; }
  out.textContent = fizzBuzz(Number(num.value));
});`,
  3: `
var text = document.getElementById("text");
var letter = document.getElementById("letter");
var find = document.getElementById("find");
var preview = document.getElementById("preview");
var positions = document.getElementById("positions");
find.addEventListener("click", function () {
  var found = [];
  var s = text.value;
  preview.innerHTML = "";
  for (var i = 0; i < s.length; i++) {
    var span = document.createElement("span");
    span.textContent = s.charAt(i);
    if (s.charAt(i) === letter.value) { span.className = "hit"; found.push(i); }
    preview.appendChild(span);
  }
  positions.textContent = "[" + found.join(", ") + "]";
});`,
  4: `
var name = document.getElementById("name");
var age = document.getElementById("age");
var add = document.getElementById("add");
var rows = document.getElementById("rows");
var nameErr = document.getElementById("nameErr");
var ageErr = document.getElementById("ageErr");
var nextId = 1;
add.addEventListener("click", function () {
  nameErr.textContent = "";
  ageErr.textContent = "";
  var ok = true;
  if (name.value === "") { nameErr.textContent = "Name is required"; ok = false; }
  else if (name.value.length <= 3) { nameErr.textContent = "Name must be longer than 3"; ok = false; }
  if (age.value === "") { ageErr.textContent = "Age is required"; ok = false; }
  else if (Number(age.value) <= 18) { ageErr.textContent = "Age must be above 18"; ok = false; }
  if (!ok) { return; }
  var tr = document.createElement("tr");
  var cells = [nextId++, name.value, age.value];
  for (var i = 0; i < cells.length; i++) {
    var td = document.createElement("td");
    td.textContent = cells[i];
    tr.appendChild(td);
  }
  var last = document.createElement("td");
  var btn = document.createElement("button");
  btn.textContent = "Remove";
  last.appendChild(btn);
  tr.appendChild(last);
  rows.appendChild(tr);
});
rows.addEventListener("click", function (e) {
  if (e.target.tagName === "BUTTON") {
    var tr = e.target.parentNode.parentNode;
    rows.removeChild(tr);
  }
});`,
  5: `
var question = document.getElementById("question");
var answer = document.getElementById("answer");
var yes = document.getElementById("yes");
var no = document.getElementById("no");
var restart = document.getElementById("restart");
var tree = {
  q: "Do you fly?",
  yes: { q: "Are you wild?", yes: "Eagle", no: "Parrot" },
  no: {
    q: "Do you live under sea?",
    yes: { q: "Are you wild?", yes: "Shark", no: "Dolphin" },
    no: { q: "Are you wild?", yes: "Lion", no: "Cat" }
  }
};
var node = tree;
function show() {
  if (typeof node === "string") {
    answer.textContent = "I am a " + node;
    yes.disabled = true; no.disabled = true;
  } else {
    question.textContent = node.q;
    answer.textContent = "";
    yes.disabled = false; no.disabled = false;
  }
}
yes.addEventListener("click", function () { node = node.yes; show(); });
no.addEventListener("click", function () { node = node.no; show(); });
restart.addEventListener("click", function () { node = tree; show(); });
show();`,
};
