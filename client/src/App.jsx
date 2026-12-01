import { useState, useEffect, useCallback } from 'react'
import TodoForm from './TodoForm'
import TodoTable from './TodoTable'
import TodoPreview from './TodoPreview'
import { fetchTodos, deleteTodo } from './api'
import './App.css'

export default function App() {
  const [view, setView] = useState('home') // 'home' | 'all tasks'
  const [todos, setTodos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadTodos = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchTodos()
      setTodos(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadTodos()
  }, [loadTodos])

  async function handleDelete(id) {
    if (!window.confirm('Delete this task?')) return
    try {
      await deleteTodo(id)
      setTodos((prev) => prev.filter((t) => t.id !== id))
    } catch (err) {
      alert(err.message)
    }
  }

  function handleAdded(newTodo) {
    setTodos((prev) => [...prev, newTodo])
  }

  return (
    <>
      <header id="main-header">
        <h1>The Todo List, Definitive Edition MKII Improved</h1>
        <nav>
          <button
            type="button"
            className={`nav-link ${view === 'home' ? 'active' : ''}`}
            onClick={() => setView('home')}
          >
            Home / Add
          </button>
          <button
            type="button"
            className={`nav-link ${view === 'results' ? 'active' : ''}`}
            onClick={() => setView('results')}
          >
            View All Tasks
          </button>
        </nav>
      </header>

      <main className="container">
        {error && (
          <div className="message error" role="alert">
            {error} — is the Node server running on port 3000?
          </div>
        )}

        {view === 'home' && (
          <>
            <TodoForm onAdded={handleAdded} />
            <section className="card" id="quick-preview">
              <h2>Quick Preview (latest 3)</h2>
              <TodoPreview todos={todos} />
              <p className="link-more">
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => setView('results')}
                >
                  See full results →
                </button>
              </p>
            </section>
          </>
        )}

        {view === 'results' && (
          <section className="card" id="results-section">
            <div className="results-header">
              <h2>All Tasks</h2>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={loadTodos}
                disabled={loading}
              >
                Refresh
              </button>
            </div>
            <p className="hint">
              This table shows every task created, including the calculated deadline for each task.
            </p>
            <TodoTable
              todos={todos}
              onDelete={handleDelete}
              loading={loading}
            />
          </section>
        )}
      </main>

      <footer>
        <p>
          We have scammed you out of 300 U.S. dollars. I bet you didn't notice the increase.
        </p>
      </footer>
    </>
  )
}
