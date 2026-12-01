import { formatDate } from './api'

export default function TodoPreview({ todos }) {
  const latest = [...todos].slice(-3).reverse()

  if (!latest.length) {
    return <p className="empty">No tasks yet.</p>
  }

  return (
    <div className="todo-list" id="preview-list">
      {latest.map((todo) => (
        <div
          key={todo.id}
          className={`todo-item priority-${todo.priority}`}
        >
          <div>
            <div className="task-text">{todo.task}</div>
            <div className="meta">
              {todo.priority} · due {formatDate(todo.deadline)}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
