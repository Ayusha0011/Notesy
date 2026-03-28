let time = document.getElementById("time");
setInterval(()=>{
let d = new Date();
time.innerHTML = d.toLocaleTimeString();
},1000)

let tasks = [];

function loadTasks() {
  const saved = localStorage.getItem("tasks");
  if (saved) {
    tasks = JSON.parse(saved);
    tasks.forEach(scheduleReminder);
    renderTasks();
  }
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function addTask() {
  const text = document.getElementById("taskInput").value;
  const deadline = document.getElementById("deadlineInput").value;

  if (!text || !deadline) {
    alert("Please provide task and deadline.");
    return;
  }

  const task = {
    id: Date.now().toString(),
    text,
    deadline,
    completed: false
  };

  tasks.push(task);
  saveTasks();
  renderTasks();
  scheduleReminder(task);

  document.getElementById("taskInput").value = "";
  document.getElementById("deadlineInput").value = "";
}

function renderTasks() {
  const list = document.getElementById("taskList");
  list.innerHTML = "";
  tasks.forEach(task => {
    const li = document.createElement("li");
    li.innerHTML = `
      <input type="checkbox" id="${task.id}" ${task.completed ? "checked" : ""} onchange="toggleComplete('${task.id}')">
      <label for="${task.id}">
        ${task.text} <br><small>Due: ${new Date(task.deadline).toLocaleString()}</small>
      </label>
    `;
    list.appendChild(li);
  });
}

function toggleComplete(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
  }
}

function scheduleReminder(task) {
  const timeLeft = new Date(task.deadline) - new Date();
  if (timeLeft > 0) {
    setTimeout(() => {
      const latest = JSON.parse(localStorage.getItem("tasks"));
      const current = latest.find(t => t.id === task.id);
      if (current && !current.completed) {
        alert(`!! Reminder: "${current.text}" is overdue!`);
      }
    }, timeLeft);
  }
}

function toggleTodo() {
  const todoBox = document.getElementById("todoContainer");
  todoBox.style.display = todoBox.style.display === "block" ? "none" : "block";
}

// Load on page load
window.onload = loadTasks;
