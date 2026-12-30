const STORAGE_KEY = "studyPlannerTasks";
const form = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const filterButtons = document.querySelectorAll(".filter");
let tasks = loadTasks();
let currentFilter = "all";

document.getElementById("today").textContent = new Intl.DateTimeFormat("es-MX", {
  weekday: "long", day: "numeric", month: "long"
}).format(new Date());

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function formatDate(value) {
  if (!value) return "Sin fecha";
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", year: "numeric" })
    .format(new Date(year, month - 1, day));
}

function render() {
  const completed = tasks.filter(task => task.done).length;
  document.getElementById("totalCount").textContent = tasks.length;
  document.getElementById("pendingCount").textContent = tasks.length - completed;
  document.getElementById("doneCount").textContent = completed;

  const visibleTasks = tasks.filter(task =>
    currentFilter === "all" ||
    (currentFilter === "pending" && !task.done) ||
    (currentFilter === "done" && task.done)
  );
  document.getElementById("visibleCount").textContent =
    `${visibleTasks.length} ${visibleTasks.length === 1 ? "tarea" : "tareas"}`;

  if (visibleTasks.length === 0) {
    const message = currentFilter === "done"
      ? "Todavía no has completado tareas."
      : currentFilter === "pending"
        ? "¡No tienes tareas pendientes!"
        : "Agrega tu primera tarea para comenzar a organizarte.";
    taskList.innerHTML = `<div class="empty-state"><span>✧</span><h3>Aún no hay tareas</h3><p>${message}</p></div>`;
    return;
  }

  taskList.replaceChildren();
  visibleTasks
    .slice()
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .forEach(task => {
      const article = document.createElement("article");
      article.className = `task${task.done ? " done" : ""}`;

      const check = document.createElement("input");
      check.type = "checkbox";
      check.className = "task-check";
      check.checked = task.done;
      check.setAttribute("aria-label", `Marcar ${task.title} como completada`);
      check.addEventListener("change", () => {
        task.done = check.checked;
        saveTasks();
        render();
      });

      const main = document.createElement("div");
      main.className = "task-main";
      const title = document.createElement("p");
      title.className = "task-title";
      title.textContent = task.title;
      const meta = document.createElement("div");
      meta.className = "task-meta";

      const subject = document.createElement("span");
      subject.className = "tag";
      subject.textContent = task.subject;
      const date = document.createElement("span");
      date.className = "tag";
      date.textContent = `Entrega: ${formatDate(task.dueDate)}`;
      const priority = document.createElement("span");
      priority.className = `tag ${task.priority === "Alta" ? "priority-high" : task.priority === "Baja" ? "priority-low" : ""}`;
      priority.textContent = `Prioridad ${task.priority}`;

      meta.append(subject, date, priority);
      main.append(title, meta);

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "delete-btn";
      remove.textContent = "×";
      remove.setAttribute("aria-label", `Eliminar ${task.title}`);
      remove.addEventListener("click", () => {
        tasks = tasks.filter(item => item.id !== task.id);
        saveTasks();
        render();
      });

      article.append(check, main, remove);
      taskList.append(article);
    });
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  const title = String(data.get("title")).trim();
  const subject = String(data.get("subject")).trim();
  const dueDate = String(data.get("dueDate"));
  if (!title || !subject || !dueDate) return;

  tasks.push({
    id: (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`),
    title,
    subject,
    dueDate,
    priority: String(data.get("priority")),
    done: false
  });
  saveTasks();
  form.reset();
  document.getElementById("formMessage").textContent = "¡Tarea agregada!";
  currentFilter = "all";
  filterButtons.forEach(button => button.classList.toggle("active", button.dataset.filter === "all"));
  render();
});

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach(item => item.classList.toggle("active", item === button));
    render();
  });
});

render();
