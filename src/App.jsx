import { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'tejaskm-react-todo-v1';

const DEFAULT_TODOS = [
  { id: '1', title: 'Review React hooks and component state', completed: true, priority: 'medium' },
  { id: '2', title: 'Build responsive To-Do List with localStorage', completed: false, priority: 'high' },
  { id: '3', title: 'Deploy production build to GitHub Pages', completed: false, priority: 'low' },
];

export default function App() {
  const [todos, setTodos] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_TODOS;
    } catch {
      return DEFAULT_TODOS;
    }
  });
  const [input, setInput] = useState('');
  const [priority, setPriority] = useState('medium');
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch {}
  }, [todos]);

  const stats = useMemo(() => {
    const total = todos.length;
    const done = todos.filter((t) => t.completed).length;
    return { total, done, active: total - done };
  }, [todos]);

  const visibleTodos = useMemo(() => {
    if (filter === 'active') return todos.filter((t) => !t.completed);
    if (filter === 'completed') return todos.filter((t) => t.completed);
    return todos;
  }, [todos, filter]);

  function handleAdd(e) {
    e.preventDefault();
    const title = input.trim();
    if (!title) return;
    setTodos((prev) => [
      { id: crypto.randomUUID?.() || String(Date.now()), title, completed: false, priority },
      ...prev,
    ]);
    setInput('');
  }

  function toggleTodo(id) {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  }

  function deleteTodo(id) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  function startEdit(todo) {
    setEditingId(todo.id);
    setEditingText(todo.title);
  }

  function saveEdit(id) {
    const next = editingText.trim();
    if (!next) {
      deleteTodo(id);
    } else {
      setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, title: next } : t)));
    }
    setEditingId(null);
    setEditingText('');
  }

  function clearCompleted() {
    setTodos((prev) => prev.filter((t) => !t.completed));
  }

  return (
    <main className="app-shell">
      <section className="todo-card">
        <header className="todo-header">
          <div>
            <h1>To-Do List</h1>
            <p className="subtitle">
              {stats.active} remaining · {stats.done} of {stats.total} completed
            </p>
          </div>
          {stats.done > 0 && (
            <button type="button" className="ghost-btn" onClick={clearCompleted}>
              Clear completed
            </button>
          )}
        </header>

        <form className="add-form" onSubmit={handleAdd}>
          <input
            type="text"
            className="task-input"
            placeholder="Add a new task..."
            aria-label="New task"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <select
            className="priority-select"
            aria-label="Task priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <button type="submit" className="primary-btn">
            Add
          </button>
        </form>

        <div className="filter-bar" role="tablist" aria-label="Filter tasks">
          {['all', 'active', 'completed'].map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={filter === tab}
              className={`filter-btn ${filter === tab ? 'is-active' : ''}`}
              onClick={() => setFilter(tab)}
            >
              {tab[0].toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {visibleTodos.length === 0 ? (
          <div className="empty-state">
            <p>No tasks in this view. Add one above to get started.</p>
          </div>
        ) : (
          <ul className="todo-list">
            {visibleTodos.map((todo) => (
              <li key={todo.id} className={`todo-item ${todo.completed ? 'is-done' : ''}`}>
                <label className="todo-check">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => toggleTodo(todo.id)}
                  />
                  <span className="checkmark" aria-hidden="true" />
                </label>

                {editingId === todo.id ? (
                  <form
                    className="edit-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      saveEdit(todo.id);
                    }}
                  >
                    <input
                      type="text"
                      className="edit-input"
                      value={editingText}
                      autoFocus
                      onChange={(e) => setEditingText(e.target.value)}
                      onBlur={() => saveEdit(todo.id)}
                    />
                  </form>
                ) : (
                  <span className="todo-title" onDoubleClick={() => startEdit(todo)}>
                    {todo.title}
                  </span>
                )}

                <span className={`badge badge-${todo.priority}`}>{todo.priority}</span>

                <div className="item-actions">
                  <button
                    type="button"
                    className="action-btn"
                    onClick={() => startEdit(todo)}
                    aria-label={`Edit ${todo.title}`}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="action-btn danger"
                    onClick={() => deleteTodo(todo.id)}
                    aria-label={`Delete ${todo.title}`}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
