import { formatDate } from './api'

export default function TodoTable({ todos, onDelete, loading }) {
  if (loading) {
    return <p className="empty">Loading…</p>
  }

  if (!todos.length) {
    return (
      <p className="empty" id="empty-message">
        No tasks yet. Add one on the Home page.
      </p>
    )
  }

  return (
    <div className="table-wrapper">
      <table id="todos-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Task</th>
            <th>Priority</th>
            <th>Created</th>
            <th>
              Deadline
            </th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {todos.map((todo) => (
            <tr key={todo.id}>
              <td>{todo.id}</td>
              <td>{todo.task}</td>
              <td>
                <span className={`priority-tag ${todo.priority}`}>
                  {todo.priority}
                </span>
              </td>
              <td>{formatDate(todo.creation_date)}</td>
              <td>
                <strong>{formatDate(todo.deadline)}</strong>
              </td>
              <td>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => onDelete(todo.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
