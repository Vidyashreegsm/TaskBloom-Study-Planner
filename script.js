const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "taskbloom.tasks.v1";
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let filter = "all";
let duration = 25 * 60;
let remaining = duration;
let timer = null;

function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }
function visibleTasks() {
  if (filter === "active") return tasks.filter(t => !t.done);
  if (filter === "completed") return tasks.filter(t => t.done);
  return tasks;
}
function render() {
  const list = $("taskList");
  list.innerHTML = "";
  const shown = visibleTasks();
  $("emptyState").style.display = shown.length ? "none" : "block";
  shown.forEach(task => {
    const row = document.createElement("div");
    row.className = `task-row ${task.done ? "done" : ""}`;
    const check = document.createElement("button");
    check.className = "check-btn";
    check.setAttribute("aria-label", task.done ? "Mark task incomplete" : "Complete task");
    check.textContent = task.done ? "✓" : "";
    check.addEventListener("click", () => { task.done = !task.done; save(); render(); });
    const name = document.createElement("span");
    name.className = "task-name"; name.textContent = task.name;
    const priority = document.createElement("span");
    priority.className = `priority ${task.priority}`; priority.textContent = task.priority;
    const del = document.createElement("button");
    del.className = "delete-btn"; del.textContent = "×"; del.setAttribute("aria-label", "Delete task");
    del.addEventListener("click", () => { tasks = tasks.filter(t => t.id !== task.id); save(); render(); });
    row.append(check, name, priority, del); list.appendChild(row);
  });
  const done = tasks.filter(t => t.done).length;
  const percent = tasks.length ? Math.round(done / tasks.length * 100) : 0;
  $("allCount").textContent = tasks.length;
  $("totalStat").textContent = tasks.length;
  $("doneStat").textContent = done;
  $("progressStat").textContent = percent + "%";
  $("progressLabel").textContent = percent + "%";
  $("progressBar").style.width = percent + "%";
  $("taskCount").textContent = `${shown.length} ${shown.length === 1 ? "task" : "tasks"}`;
  $("listTitle").textContent = filter === "all" ? "All tasks" : filter === "active" ? "In progress" : "Completed";
}
$("taskForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = $("taskInput").value.trim();
  if (!name) return;
  tasks.unshift({ id: Date.now(), name, priority: $("priorityInput").value, done: false });
  $("taskInput").value = ""; save(); render(); $("taskInput").focus();
});
document.querySelectorAll(".nav-item").forEach(btn => btn.addEventListener("click", () => {
  filter = btn.dataset.filter;
  document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", item === btn));
  render();
}));
$("clearDone").addEventListener("click", () => { tasks = tasks.filter(t => !t.done); save(); render(); });

function updateTimer() {
  const mins = Math.floor(remaining / 60).toString().padStart(2, "0");
  const secs = (remaining % 60).toString().padStart(2, "0");
  $("timerDisplay").textContent = `${mins}:${secs}`;
}
function stopTimer() { clearInterval(timer); timer = null; $("startTimer").textContent = "▶ Start focus"; }
$("startTimer").addEventListener("click", () => {
  if (timer) { stopTimer(); return; }
  $("startTimer").textContent = "Ⅱ Pause";
  timer = setInterval(() => {
    remaining--; updateTimer();
    if (remaining <= 0) {
      stopTimer();
      $("timerMode").textContent = "SESSION COMPLETE";
      $("startTimer").textContent = "✓ Finished";
      if ("Notification" in window && Notification.permission === "granted") new Notification("TaskBloom", { body: "Your focus session is complete. Take a short break!" });
    }
  }, 1000);
});
$("resetTimer").addEventListener("click", () => { stopTimer(); remaining = duration; $("timerMode").textContent = "FOCUS TIME"; $("startTimer").textContent = "▶ Start focus"; updateTimer(); });
document.querySelectorAll(".preset").forEach(btn => btn.addEventListener("click", () => {
  stopTimer();
  document.querySelectorAll(".preset").forEach(p => p.classList.toggle("active", p === btn));
  duration = Number(btn.dataset.minutes) * 60; remaining = duration;
  $("timerMode").textContent = btn.dataset.minutes === "5" ? "BREAK TIME" : "FOCUS TIME";
  $("startTimer").textContent = "▶ Start focus"; updateTimer();
}));
const now = new Date();
$("dateText").textContent = now.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
$("todayLabel").textContent = now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }).toUpperCase();
render(); updateTimer();
