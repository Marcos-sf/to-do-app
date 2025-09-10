// ====== Select Elements ======
const form = document.getElementById("todoForm");
const input = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const clearCompletedBtn = document.getElementById("clearCompleted");
const clearAllBtn = document.getElementById("clearAll");

// ====== State: tasks array ======
let tasks = [];

// ====== Local Storage Helpers ======
function saveTasks() {
  localStorage.setItem("todo.tasks.v1", JSON.stringify(tasks));
  render();
}

function loadTasks() {
  try {
    tasks = JSON.parse(localStorage.getItem("todo.tasks.v1")) || [];
  } catch (e) {
    tasks = [];
  }
}

// ====== Utilities ======
function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return Math.random().toString(36).substr(2, 9);
}

// ====== Render UI ======
function render() {
  taskList.innerHTML = "";
  tasks.forEach(task => {
    const li = document.createElement("li");
    li.className = "todo-item";
    if (task.done) li.classList.add("done");

    // Checkbox
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "toggle";
    checkbox.checked = task.done;
    li.appendChild(checkbox);

    // Task text span
    const taskText = document.createElement("span");
    taskText.className = "task-text";
    taskText.textContent = task.text;
    li.appendChild(taskText);

    // ====== Inline Edit (Double Click to Edit) ======
    taskText.addEventListener("dblclick", () => {
      const input = document.createElement("input");
      input.type = "text";
      input.value = task.text;
      input.classList.add("edit-input");
      li.replaceChild(input, taskText);
      input.focus();

      // Save on Enter
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          task.text = input.value.trim() || task.text; // prevent empty overwrite
          saveTasks();
        } else if (e.key === "Escape") {
          render(); // cancel edit
        }
      });

      // Save on blur
      input.addEventListener("blur", () => {
        task.text = input.value.trim() || task.text;
        saveTasks();
      });
    });

    // Delete button
    const delBtn = document.createElement("button");
    delBtn.className = "delete";
    delBtn.textContent = "❌";
    li.appendChild(delBtn);

    li.dataset.id = task.id;
    taskList.appendChild(li);
  });
}

// ====== Event Handlers ======
form.addEventListener("submit", e => {
  e.preventDefault();
  const text = input.value.trim();
  if (text !== "") {
    tasks.push({ id: uuid(), text, done: false });
    input.value = "";
    saveTasks();
  }
});

taskList.addEventListener("click", e => {
  const id = e.target.closest("li")?.dataset.id;
  if (!id) return;

  if (e.target.classList.contains("delete")) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
  }
});

taskList.addEventListener("change", e => {
  const id = e.target.closest("li")?.dataset.id;
  if (!id) return;

  if (e.target.classList.contains("toggle")) {
    const task = tasks.find(t => t.id === id);
    if (task) {
      task.done = e.target.checked;
      saveTasks();
    }
  }
});

clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter(t => !t.done);
  saveTasks();
});

clearAllBtn.addEventListener("click", () => {
  if (confirm("Clear all tasks?")) {
    tasks = [];
    saveTasks();
  }
});

// ====== Init ======
loadTasks();
render();
