/* =========================================================
   TASKFLOW — TO-DO LIST
   CRUD de tarefas, persistência em LocalStorage, filtros,
   edição inline, drag-and-drop para reordenar e dark mode
========================================================= */

const STORAGE_KEY = 'taskflow.tasks';
const THEME_KEY = 'taskflow.theme';

/* ---------------------------------------------------------
   ESTADO DA APLICAÇÃO
   - tasks: array de objetos { id, text, completed, priority, createdAt }
   - currentFilter: 'all' | 'active' | 'completed'
   - draggedTaskId: id da tarefa sendo arrastada (drag and drop)
--------------------------------------------------------- */
const state = {
  tasks: [],
  currentFilter: 'all',
  draggedTaskId: null,
};

/* ---------------------------------------------------------
   REFERÊNCIAS DO DOM
--------------------------------------------------------- */
const dom = {
  form: document.getElementById('taskForm'),
  input: document.getElementById('taskInput'),
  prioritySelect: document.getElementById('taskPriority'),
  formError: document.getElementById('formError'),
  taskList: document.getElementById('taskList'),
  template: document.getElementById('taskItemTemplate'),
  emptyState: document.getElementById('emptyState'),
  bulkActions: document.getElementById('bulkActions'),
  clearCompletedBtn: document.getElementById('clearCompletedBtn'),
  filterButtons: document.querySelectorAll('.filter-btn'),
  countAll: document.getElementById('countAll'),
  countActive: document.getElementById('countActive'),
  countCompleted: document.getElementById('countCompleted'),
  progressBar: document.getElementById('progressBar'),
  summaryText: document.getElementById('summaryText'),
  themeToggle: document.getElementById('themeToggle'),
  themeIcon: document.getElementById('themeIcon'),
  toast: document.getElementById('toast'),
};

/* =========================================================
   PERSISTÊNCIA — LocalStorage
========================================================= */

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    state.tasks = raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error('Erro ao carregar tarefas do LocalStorage:', error);
    state.tasks = [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
  } catch (error) {
    console.error('Erro ao salvar tarefas no LocalStorage:', error);
    showToast('⚠️ Não foi possível salvar suas alterações.');
  }
}

/* =========================================================
   TEMA (DARK MODE)
========================================================= */

function loadTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = savedTheme || (prefersDark ? 'dark' : 'light');
  applyTheme(theme);
}

function applyTheme(theme) {
  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    dom.themeIcon.textContent = '☀️';
  } else {
    document.documentElement.removeAttribute('data-theme');
    dom.themeIcon.textContent = '🌙';
  }
  localStorage.setItem(THEME_KEY, theme);
}

function toggleTheme() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  applyTheme(isDark ? 'light' : 'dark');
}

/* =========================================================
   CRUD DE TAREFAS
========================================================= */

function generateId() {
  return `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function addTask(text, priority) {
  const newTask = {
    id: generateId(),
    text: text.trim(),
    completed: false,
    priority,
    createdAt: Date.now(),
  };

  state.tasks.unshift(newTask);
  saveTasks();
  render();
  showToast('Tarefa adicionada ✅');
}

function toggleTaskCompleted(id) {
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return;

  task.completed = !task.completed;
  saveTasks();
  render();
}

function deleteTask(id) {
  const listItem = dom.taskList.querySelector(`[data-id="${id}"]`);

  // Anima a saída antes de remover do estado, para feedback visual
  if (listItem) {
    listItem.classList.add('removing');
    setTimeout(() => {
      state.tasks = state.tasks.filter((t) => t.id !== id);
      saveTasks();
      render();
    }, 220);
  } else {
    state.tasks = state.tasks.filter((t) => t.id !== id);
    saveTasks();
    render();
  }
}

function updateTaskText(id, newText) {
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return;

  const trimmed = newText.trim();
  if (trimmed) {
    task.text = trimmed;
  }
  // Se vier vazio, mantém o texto anterior (não permite tarefa sem nome)
  saveTasks();
  render();
}

function clearCompletedTasks() {
  const completedCount = state.tasks.filter((t) => t.completed).length;
  if (completedCount === 0) return;

  state.tasks = state.tasks.filter((t) => !t.completed);
  saveTasks();
  render();
  showToast(`${completedCount} tarefa(s) concluída(s) removida(s) 🗑️`);
}

function reorderTasks(draggedId, targetId) {
  const draggedIndex = state.tasks.findIndex((t) => t.id === draggedId);
  const targetIndex = state.tasks.findIndex((t) => t.id === targetId);
  if (draggedIndex === -1 || targetIndex === -1 || draggedIndex === targetIndex) return;

  const [draggedTask] = state.tasks.splice(draggedIndex, 1);
  state.tasks.splice(targetIndex, 0, draggedTask);

  saveTasks();
  render();
}

/* =========================================================
   FILTROS
========================================================= */

function getFilteredTasks() {
  switch (state.currentFilter) {
    case 'active':
      return state.tasks.filter((t) => !t.completed);
    case 'completed':
      return state.tasks.filter((t) => t.completed);
    default:
      return state.tasks;
  }
}

function setFilter(filter) {
  state.currentFilter = filter;
  dom.filterButtons.forEach((btn) => {
    const isActive = btn.dataset.filter === filter;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });
  render();
}

/* =========================================================
   RENDERIZAÇÃO
========================================================= */

const PRIORITY_LABELS = {
  low: 'Baixa',
  medium: 'Média',
  high: 'Alta',
};

function createTaskElement(task) {
  const fragment = dom.template.content.cloneNode(true);
  const li = fragment.querySelector('.task-item');

  li.dataset.id = task.id;
  li.classList.toggle('completed', task.completed);

  const checkbox = li.querySelector('.task-item__checkbox');
  checkbox.setAttribute('aria-pressed', String(task.completed));

  const textEl = li.querySelector('.task-item__text');
  textEl.textContent = task.text;

  const editInput = li.querySelector('.task-item__edit-input');
  editInput.value = task.text;

  const priorityEl = li.querySelector('.task-item__priority');
  priorityEl.dataset.priority = task.priority;
  priorityEl.title = `Prioridade ${PRIORITY_LABELS[task.priority] || ''}`;

  return li;
}

function render() {
  const filteredTasks = getFilteredTasks();

  // Limpa a lista atual e reconstrói (simples e suficiente para o volume de itens esperado)
  dom.taskList.innerHTML = '';

  filteredTasks.forEach((task) => {
    dom.taskList.appendChild(createTaskElement(task));
  });

  updateEmptyState(filteredTasks.length === 0);
  updateCounts();
  updateSummary();
  updateBulkActionsVisibility();
}

function updateEmptyState(isEmpty) {
  dom.emptyState.classList.toggle('show', isEmpty);
}

function updateCounts() {
  const total = state.tasks.length;
  const completed = state.tasks.filter((t) => t.completed).length;
  const active = total - completed;

  dom.countAll.textContent = total;
  dom.countActive.textContent = active;
  dom.countCompleted.textContent = completed;
}

function updateSummary() {
  const total = state.tasks.length;
  const completed = state.tasks.filter((t) => t.completed).length;

  if (total === 0) {
    dom.summaryText.textContent = 'Nenhuma tarefa ainda';
    dom.progressBar.style.width = '0%';
    return;
  }

  const percentage = Math.round((completed / total) * 100);
  dom.progressBar.style.width = `${percentage}%`;
  dom.summaryText.textContent = `${completed} de ${total} concluídas (${percentage}%)`;
}

function updateBulkActionsVisibility() {
  const hasCompleted = state.tasks.some((t) => t.completed);
  const hasMultiple = state.tasks.length > 1;
  dom.bulkActions.classList.toggle('show', hasCompleted || hasMultiple);
  dom.clearCompletedBtn.style.visibility = hasCompleted ? 'visible' : 'hidden';
}

/* =========================================================
   TOAST DE NOTIFICAÇÃO
========================================================= */

let toastTimeout = null;

function showToast(message) {
  clearTimeout(toastTimeout);
  dom.toast.textContent = message;
  dom.toast.classList.add('show');

  toastTimeout = setTimeout(() => {
    dom.toast.classList.remove('show');
  }, 2200);
}

/* =========================================================
   EDIÇÃO INLINE
========================================================= */

function enterEditMode(li) {
  const editInput = li.querySelector('.task-item__edit-input');
  li.classList.add('editing');
  editInput.focus();
  editInput.select();
}

function exitEditMode(li, save) {
  const id = li.dataset.id;
  const editInput = li.querySelector('.task-item__edit-input');

  li.classList.remove('editing');
  if (save) {
    updateTaskText(id, editInput.value);
  }
}

/* =========================================================
   EVENT LISTENERS
========================================================= */

function initFormSubmit() {
  dom.form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = dom.input.value;
    const priority = dom.prioritySelect.value;

    if (!text.trim()) {
      dom.formError.textContent = 'Digite uma tarefa antes de adicionar.';
      dom.input.focus();
      return;
    }

    if (text.trim().length > 120) {
      dom.formError.textContent = 'A tarefa deve ter no máximo 120 caracteres.';
      return;
    }

    dom.formError.textContent = '';
    addTask(text, priority);
    dom.input.value = '';
    dom.input.focus();
  });

  // Limpa erro ao digitar
  dom.input.addEventListener('input', () => {
    if (dom.formError.textContent) dom.formError.textContent = '';
  });
}

function initFilterButtons() {
  dom.filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => setFilter(btn.dataset.filter));
  });
}

function initClearCompleted() {
  dom.clearCompletedBtn.addEventListener('click', clearCompletedTasks);
}

function initThemeToggle() {
  dom.themeToggle.addEventListener('click', toggleTheme);
}

/* ---------------------------------------------------------
   Delegação de eventos na lista de tarefas
   (evita adicionar listeners individuais por item)
--------------------------------------------------------- */
function initTaskListEvents() {
  dom.taskList.addEventListener('click', (e) => {
    const li = e.target.closest('.task-item');
    if (!li) return;
    const id = li.dataset.id;

    if (e.target.closest('.task-item__checkbox')) {
      toggleTaskCompleted(id);
    } else if (e.target.closest('.task-item__delete')) {
      deleteTask(id);
    } else if (e.target.closest('.task-item__edit')) {
      enterEditMode(li);
    }
  });

  // Edição: salvar com Enter, cancelar com Escape, salvar ao perder foco
  dom.taskList.addEventListener('keydown', (e) => {
    if (!e.target.classList.contains('task-item__edit-input')) return;
    const li = e.target.closest('.task-item');

    if (e.key === 'Enter') {
      e.preventDefault();
      exitEditMode(li, true);
    } else if (e.key === 'Escape') {
      exitEditMode(li, false);
    }
  });

  dom.taskList.addEventListener('focusout', (e) => {
    if (!e.target.classList.contains('task-item__edit-input')) return;
    const li = e.target.closest('.task-item');
    if (li.classList.contains('editing')) {
      exitEditMode(li, true);
    }
  });

  // Double-click no texto também entra em modo de edição
  dom.taskList.addEventListener('dblclick', (e) => {
    const textEl = e.target.closest('.task-item__text');
    if (!textEl) return;
    enterEditMode(textEl.closest('.task-item'));
  });

  initDragAndDrop();
}

/* ---------------------------------------------------------
   DRAG AND DROP — reordenar tarefas
--------------------------------------------------------- */
function initDragAndDrop() {
  dom.taskList.addEventListener('dragstart', (e) => {
    const li = e.target.closest('.task-item');
    if (!li) return;
    state.draggedTaskId = li.dataset.id;
    li.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
  });

  dom.taskList.addEventListener('dragend', (e) => {
    const li = e.target.closest('.task-item');
    if (li) li.classList.remove('dragging');
    dom.taskList.querySelectorAll('.drag-over').forEach((el) => el.classList.remove('drag-over'));
    state.draggedTaskId = null;
  });

  dom.taskList.addEventListener('dragover', (e) => {
    e.preventDefault();
    const li = e.target.closest('.task-item');
    if (!li || li.dataset.id === state.draggedTaskId) return;

    dom.taskList.querySelectorAll('.drag-over').forEach((el) => el.classList.remove('drag-over'));
    li.classList.add('drag-over');
  });

  dom.taskList.addEventListener('drop', (e) => {
    e.preventDefault();
    const li = e.target.closest('.task-item');
    if (!li || !state.draggedTaskId) return;

    const targetId = li.dataset.id;
    li.classList.remove('drag-over');

    if (targetId !== state.draggedTaskId) {
      reorderTasks(state.draggedTaskId, targetId);
    }
  });
}

/* =========================================================
   INICIALIZAÇÃO
========================================================= */

function init() {
  loadTheme();
  loadTasks();

  initFormSubmit();
  initFilterButtons();
  initClearCompleted();
  initThemeToggle();
  initTaskListEvents();

  render();
}

document.addEventListener('DOMContentLoaded', init);
