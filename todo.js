
// To-Do List Application
// Create, Read, Update and Delete

const STORAGE_KEY = "nitishTodoTasks";

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let currentFilter = "all";

// Get or create application elements
let container = document.querySelector(".container");

if (!container) {
  container = document.createElement("main");
  container.className = "container";
  document.body.appendChild(container);
}

container.innerHTML = `
  <form class="input-group" id="taskForm">
    <label for="taskInput" class="visually-hidden">
      Enter a new task
    </label>
    <input type="text" id="taskInput"
      placeholder="Enter your task..." required>
    <button type="submit" id="addBtn">Add Task</button>
  </form>

  <div class="filters" aria-label="Filter tasks">
    <button type="button" data-filter="all" class="active">All</button>
    <button type="button" data-filter="active">Active</button>
    <button type="button" data-filter="completed">Completed</button>
  </div>

  <p id="taskCount" aria-live="polite"></p>

  <ul id="taskList" aria-label="Your tasks"></ul>
`;

// Save tasks in local storage
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Display tasks
function renderTasks() {
  const taskList = document.getElementById("taskList");
  taskList.innerHTML = "";

  const filteredTasks = tasks.filter(task => {
    if (currentFilter === "active") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  filteredTasks.forEach(task => {
    const li = document.createElement("li");
    li.dataset.id = task.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Mark task completed");

    const span = document.createElement("span");
    span.textContent = task.text;

    if (task.completed) {
      span.classList.add("completed");
    }

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.type = "button";
    editBtn.className = "edit-btn";
    editBtn.dataset.action = "edit";
    editBtn.setAttribute("aria-label", "Edit " + task.text);

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.dataset.action = "delete";
    deleteBtn.setAttribute("aria-label", "Delete " + task.text);

    li.append(checkbox, span, editBtn, deleteBtn);
    taskList.appendChild(li);
  });

  const remaining = tasks.filter(task => !task.completed).length;
  document.getElementById("taskCount").textContent =
    `${remaining} active tasks out of ${tasks.length}`;

  document.querySelectorAll("[data-filter]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.filter === currentFilter
    );
    button.setAttribute(
      "aria-pressed",
      button.dataset.filter === currentFilter
    );
  });
}

// Add new task
document.getElementById("taskForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const input = document.getElementById("taskInput");
  const text = input.value.trim();

  if (!text) return;

  tasks.push({
    id: Date.now().toString(),
    text: text,
    completed: false
  });

  saveTasks();
  input.value = "";
  currentFilter = "all";
  renderTasks();
  input.focus();
});

// Event delegation for edit, delete and complete
document.getElementById("taskList").addEventListener("click", function(e) {
  const li = e.target.closest("li");
  if (!li) return;

  const task = tasks.find(t => t.id === li.dataset.id);
  if (!task) return;

  const action = e.target.dataset.action;

  if (action === "delete") {
    tasks = tasks.filter(t => t.id !== task.id);
    saveTasks();
    renderTasks();
  }

  if (action === "edit") {
    const updatedText = prompt("Edit your task:", task.text);

    if (updatedText !== null && updatedText.trim()) {
      task.text = updatedText.trim();
      saveTasks();
      renderTasks();
    }
  }
});

// Mark task as completed
document.getElementById("taskList").addEventListener("change", function(e) {
  if (e.target.type !== "checkbox") return;

  const li = e.target.closest("li");
  const task = tasks.find(t => t.id === li.dataset.id);

  if (task) {
    task.completed = e.target.checked;
    saveTasks();
    renderTasks();
  }
});

// Filter tasks
document.querySelector(".filters").addEventListener("click", function(e) {
  const filter = e.target.dataset.filter;
  if (!filter) return;

  currentFilter = filter;
  renderTasks();
});

// Initial display
renderTasks();
