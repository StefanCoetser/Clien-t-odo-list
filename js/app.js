/**
 * app.js — Clien-t-odo-list
 * Shared JavaScript for all pages.
 * Uses localStorage so data persists between page loads without a server.
 */

/* ── Storage helpers ── */
const STORAGE_KEY = 'clt_todos';

function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTodos(todos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

/* ── CRUD ── */
function addTodo(data) {
  const todos = loadTodos();
  const todo = {
    id:          Date.now().toString(),
    title:       data.title.trim(),
    description: (data.description || '').trim(),
    priority:    data.priority || 'medium',
    category:    (data.category || '').trim(),
    dueDate:     data.dueDate || '',
    completed:   false,
    createdAt:   new Date().toISOString(),
    completedAt: null,
  };
  todos.unshift(todo);
  saveTodos(todos);
  return todo;
}

function updateTodo(id, changes) {
  const todos = loadTodos();
  const idx = todos.findIndex(t => t.id === id);
  if (idx === -1) return null;
  todos[idx] = { ...todos[idx], ...changes };
  if (changes.completed === true && !todos[idx].completedAt) {
    todos[idx].completedAt = new Date().toISOString();
  }
  if (changes.completed === false) {
    todos[idx].completedAt = null;
  }
  saveTodos(todos);
  return todos[idx];
}

function deleteTodo(id) {
  const todos = loadTodos().filter(t => t.id !== id);
  saveTodos(todos);
}

function getTodo(id) {
  return loadTodos().find(t => t.id === id) || null;
}

/* ── Date helpers ── */
function dueDateStatus(dueDate) {
  if (!dueDate) return 'none';
  const today  = new Date(); today.setHours(0,0,0,0);
  const due    = new Date(dueDate + 'T00:00:00');
  const diff   = Math.round((due - today) / 86400000);
  if (diff < 0)  return 'overdue';
  if (diff === 0) return 'today';
  if (diff <= 3) return 'upcoming';
  return 'future';
}

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString(undefined, { month:'short', day:'numeric', year:'numeric' });
}

function relativeCreated(isoFull) {
  const diff = Date.now() - new Date(isoFull).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins  < 1)    return 'just now';
  if (mins  < 60)   return `${mins}m ago`;
  if (hours < 24)   return `${hours}h ago`;
  if (days  < 7)    return `${days}d ago`;
  return formatDate(isoFull.split('T')[0]);
}

/* ── Due-date badge HTML ── */
function dueBadgeHtml(dueDate) {
  if (!dueDate) return '<span class="badge badge-no-date">📅 No date</span>';
  const status = dueDateStatus(dueDate);
  const label  = formatDate(dueDate);
  const map = {
    overdue:  ['badge-overdue',   '⚠️'],
    today:    ['badge-due-today', '🔔'],
    upcoming: ['badge-upcoming',  '📅'],
    future:   ['badge-upcoming',  '📅'],
  };
  const [cls, icon] = map[status] || ['badge-no-date', '📅'];
  return `<span class="badge ${cls}">${icon} ${label}</span>`;
}

/* ── Priority badge HTML ── */
function priorityBadgeHtml(priority) {
  const map = {
    high:   ['badge-high',   '🔴 High'],
    medium: ['badge-medium', '🟡 Medium'],
    low:    ['badge-low',    '🟢 Low'],
  };
  const [cls, label] = map[priority] || ['badge-medium', priority];
  return `<span class="badge ${cls}">${label}</span>`;
}

/* ── Stats ── */
function getStats() {
  const todos  = loadTodos();
  const active = todos.filter(t => !t.completed);
  const done   = todos.filter(t => t.completed);
  const overdue = active.filter(t => dueDateStatus(t.dueDate) === 'overdue');
  const dueToday = active.filter(t => dueDateStatus(t.dueDate) === 'today');
  return { total: todos.length, active: active.length, done: done.length, overdue: overdue.length, dueToday: dueToday.length };
}

/* ── Toast notification ── */
function showToast(message, type = 'default') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icons = { success: '✅', error: '❌', default: 'ℹ️' };
  toast.innerHTML = `<span>${icons[type] || icons.default}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

/* ── Mark active nav link ── */
function markActiveNavLink() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(a => {
    const href = a.getAttribute('href').split('/').pop();
    if (href === path) a.classList.add('active');
  });
}

document.addEventListener('DOMContentLoaded', markActiveNavLink);
