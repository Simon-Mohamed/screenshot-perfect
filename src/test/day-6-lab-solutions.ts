/** Reference solutions for the Day 6 Practice Lab. They live in tests only, never in the bundle. */
const H = "https://jsonplaceholder.typicode.com";
export const SOLUTIONS: Record<number, string> = {
  1: `
var xhr = new XMLHttpRequest();
xhr.open("GET", "${H}/posts/1");
xhr.onload = function () {
  var post = JSON.parse(xhr.response);
  document.getElementById("title").textContent = post.title;
  document.getElementById("body").textContent = post.body;
};
xhr.send();`,
  2: `
var d = new Date();
d.setDate(d.getDate() + 7);
document.cookie = "username=Sara; expires=" + d.toUTCString();
var value = document.cookie.split("=")[1];
console.log("Hello, " + value);`,
  3: `
var rows = document.getElementById("rows");
var xhr = new XMLHttpRequest();
xhr.open("GET", "${H}/posts");
xhr.onload = function () {
  var posts = JSON.parse(xhr.response);
  posts.forEach(function (post) {
    rows.insertAdjacentHTML("beforeend", "<tr><td>" + post.id + "</td><td>" + post.title + "</td></tr>");
  });
};
xhr.send();`,
  4: `
function load(id, target) {
  var xhr = new XMLHttpRequest();
  xhr.open("GET", "${H}/posts/" + id);
  xhr.onload = function () {
    if (xhr.status === 200) { target.textContent = JSON.parse(xhr.response).title; }
    else { target.textContent = "Post not found"; }
  };
  xhr.send();
}
load(2, document.getElementById("a"));
load(99, document.getElementById("b"));`,
  5: `
var msg = document.getElementById("msg");
var end = document.getElementById("end");
var xhr = new XMLHttpRequest();
xhr.open("GET", "${H}/page");
xhr.onload = function () {
  try {
    var data = JSON.parse(xhr.response);
    msg.textContent = data.title;
  } catch (err) {
    console.log(err.name);
    msg.textContent = "Bad response";
  } finally {
    end.textContent = "Finished";
  }
};
xhr.send();`,
  6: `
function load(path, target) {
  var xhr = new XMLHttpRequest();
  xhr.open("GET", "${H}" + path);
  xhr.onload = function () {
    if (xhr.status === 200) { target.textContent = JSON.parse(xhr.response).title; }
    else { target.textContent = "failed: " + xhr.status; }
  };
  xhr.onerror = function () { target.textContent = "failed: network"; };
  xhr.send();
}
load("/posts/1", document.getElementById("r1"));
load("/posts/99", document.getElementById("r2"));
load("/offline", document.getElementById("r3"));`,
};
