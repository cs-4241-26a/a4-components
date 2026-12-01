import { useState } from 'react'
import { addTodo } from './api'

export default function TodoForm({ onAdded }) {
  const today = new Date().toISOString().slice(0, 10)
  const [task, setTask] = useState('')
  const [priority, setPriority] = useState('medium')
  const [creationDate, setCreationDate] = useState(today)
  const [message, setMessage] = useState(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!task.trim()) return

    setLoading(true)
    setMessage(null)
    try {
      const created = await addTodo({
        task: task.trim(),
        priority,
        creation_date: creationDate || undefined,
      })
      setMessage({
        type: 'success',
        text: `Added “${created.task}” – deadline set to ${created.deadline}`,
      })
      setTask('')
      setPriority('medium')
      setCreationDate(today)
      onAdded?.(created)
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="card" id="form-section">
      <h2>Add a New Task</h2>
      <p className="hint">
        A deadline based on priority and creation date will be automatically calculated.
      </p>

      <form onSubmit={handleSubmit} id="todo-form">
        <div className="form-group">
          <label htmlFor="task">Task description</label>
          <input
            type="text"
            id="task"
            name="task"
            required
            maxLength={120}
            placeholder="What needs to be done?"
            value={task}
            onChange={(e) => setTask(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="priority">Priority</label>
          <select
            id="priority"
            name="priority"
            required
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="high">High (due in 1 day)</option>
            <option value="medium">Medium (due in 3 days)</option>
            <option value="low">Low (due in 7 days)</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="creation_date">Creation date</label>
          <input
            type="date"
            id="creation_date"
            name="creation_date"
            value={creationDate}
            onChange={(e) => setCreationDate(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Adding…' : 'Add Task'}
        </button>
      </form>

      {message && (
        <div className={`message ${message.type}`} role="status">
          {message.text}
        </div>
      )}
    </section>
  )
}
