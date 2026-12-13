const $ = id => document.getElementById(id);
const show = text => $("message").textContent = text || "";

// one common function to call the backend
async function api(url, method = "GET", body) {
  const res = await fetch("/api/" + url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = res.status === 204 ? {} : await res.json();
  if (!res.ok) {
    if (res.status === 401 && url.startsWith("todos")) await checkLogin();
    show(data.error);
    return null;
  }
  show("");
  return data;
}

// show login box or to-do box
async function checkLogin() {
  const data = await api("me");
  if (!data) return;
  $("todoBox").hidden = !data.user;
  if (data.user) {
    $("loginBox").hidden = true;
    $("registerBox").hidden = true;
    $("welcome").textContent = "Welcome, " + data.user.username;
    await showTasks();
  } else {
    if ($("registerBox").hidden) $("loginBox").hidden = false;
    $("username").value = data.remembered;
    $("remember").checked = !!data.remembered;
    $("list").innerHTML = "";
  }
}

function showLogin() {
  show("");
  $("registerBox").hidden = true;
  $("loginBox").hidden = false;
}

function clearRegisterForm() {
  ["regUsername", "regPassword", "regConfirm"].forEach(id => $(id).value = "");
}

function showRegister() {
  show("");
  clearRegisterForm();
  $("loginBox").hidden = true;
  $("registerBox").hidden = false;
}

async function register() {
  const username = $("regUsername").value;
  const password = $("regPassword").value;
  if (password !== $("regConfirm").value) return show("Passwords do not match.");
  const data = await api("register", "POST", { username, password });
  if (!data) return;
  clearRegisterForm();
  showLogin();
  $("username").value = username;
  show("Registration successful. Please login.");
}

async function login() {
  const data = await api("login", "POST", {
    username: $("username").value,
    password: $("password").value,
    remember: $("remember").checked
  });
  if (!data) return;
  $("password").value = "";
  await checkLogin();
}

async function logout() {
  if (await api("logout", "POST")) {
    clearRegisterForm();
    $("password").value = "";
    await checkLogin();
  }
}

async function showTasks() {
  const tasks = await api("todos");
  if (!tasks) return;
  $("list").innerHTML = "";
  if (tasks.length === 0) $("list").textContent = "No tasks yet. Add your first one.";
  tasks.forEach(t => {
    const li = document.createElement("li");
    li.className = "list-group-item d-flex gap-2 px-0" + (t.done ? " done" : "");
    const tick = document.createElement("input");
    tick.type = "checkbox";
    tick.checked = !!t.done;
    tick.onchange = () => toggleTask(t.id, tick.checked);
    const text = document.createElement("span");
    text.textContent = t.title; // textContent prevents XSS
    li.append(tick, text, button("Edit", "secondary", () => editTask(t)), button("Delete", "danger", () => deleteTask(t.id)));
    $("list").append(li);
  });
}

function button(label, color, action) {
  const b = document.createElement("button");
  b.className = "btn btn-sm btn-outline-" + color;
  b.textContent = label;
  b.onclick = action;
  return b;
}

async function addTask() {
  if (!await api("todos", "POST", { title: $("task").value })) return;
  $("task").value = "";
  await showTasks();
}

async function toggleTask(id, done) {
  await api("todos/" + id, "PUT", { done });
  await showTasks();
}

async function editTask(t) {
  const title = prompt("Edit task:", t.title);
  if (title === null) return;
  if (await api("todos/" + t.id, "PUT", { title })) await showTasks();
}

async function deleteTask(id) {
  if (!confirm("Delete this task?")) return;
  if (await api("todos/" + id, "DELETE")) await showTasks();
}

checkLogin();
