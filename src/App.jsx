import { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'tejaskm-paper-todo-v2';

const DEFAULT_TODOS = [
  { id: '1', title: 'Finish OS lab record before Friday 9 AM', completed: false, priority: 'high' },
  { id: '2', title: 'Practice 3 graph traversal problems', completed: true, priority: 'medium' },
  { id: '3', title: 'Recharge Kochi1 Metro card at Aluva station', completed: false, priority: 'low' },
  { id: '4', title: 'Clean up mobile spacing on portfolio footer', completed: false, priority: 'medium' },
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

  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });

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
    if (!next) deleteTodo(id);
    else setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, title: next } : t)));
    setEditingId(null);
    setEditingText('');
  }

  return (
    <main className="desk">
      <section className="paper-sheet">
        <header className="sheet-header">
          <div>
            <p className="date-label">{todayLabel}</p>
            <h1>Today</h1>
          </div>
          <div className="counter-chip">
            <span>{stats.done}/{stats.total} done</span>
          </div>
        </header>

        <form className="composer" onSubmit={handleAdd}>
          <input
            type="text"
            className="task-input"
            placeholder="Write a task and press Enter..."
            aria-label="New task"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <select
            className="prio-select"
            aria-label="Priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="high">P1 · High</option>
            <option value="medium">P2 · Normal</option>
            <option value="low">P3 · Low</option>
          </select>
          <button type="submit" className="add-btn">Add</button>
        </form>

        <div className="tabs-row">
          <div className="tabs" role="tablist" aria-label="Filter tasks">
            {[
              ['all', `All (${stats.total})`],
              ['active', `Open (${stats.active})`],
              ['completed', `Done (${stats.done})`],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={filter === key}
                className={`tab ${filter === key ? 'is-active' : ''}`}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>

          {stats.done > 0 && (
            <button
              type="button"
              className="clear-link"
              onClick={() => setTodos((prev) => prev.filter((t) => !t.completed))}
            >
              Clear completed
            </button>
          )}
        </div>

        {visibleTodos.length === 0 ? (
          <p className="empty-note">Nothing left on this list.</p>
        ) : (
          <ul className="task-list">
            {visibleTodos.map((todo) => (
              <li key={todo.id} className={`task-row ${todo.completed ? 'is-done' : ''}`}>
                <input
                  type="checkbox"
                  className={`check-circle prio-${todo.priority}`}
                  checked={todo.completed}
                  onChange={() => toggleTodo(todo.id)}
                  aria-label={`Mark "${todo.title}" as ${todo.completed ? 'incomplete' : 'complete'}`}
                />

                {editingId === todo.id ? (
                  <form
                    className="edit-wrap"
                    onSubmit={(e) => {
                      e.preventDefault();
                      saveEdit(todo.id);
                    }}
                  >
                    <input
                      type="text"
                      className="edit-field"
                      value={editingText}
                      autoFocus
                      onChange={(e) => setEditingText(e.target.value)}
                      onBlur={() => saveEdit(todo.id)}
                    />
                  </form>
                ) : (
                  <span className="task-text" onDoubleClick={() => startEdit(todo)}>
                    {todo.title}
                  </span>
                )}

                <span className={`prio-dot dot-${todo.priority}`} title={`${todo.priority} priority`} />

                <div className="row-actions">
                  <button type="button" className="text-btn" onClick={() => startEdit(todo)}>
                    Edit
                  </button>
                  <button type="button" className="text-btn remove" onClick={() => deleteTodo(todo.id)}>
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
