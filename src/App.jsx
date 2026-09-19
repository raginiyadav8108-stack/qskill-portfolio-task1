import { useState, useEffect, useCallback } from 'react'
import { supabase } from './supabase.js'
import TaskForm from './TaskForm.jsx'
import TaskItem from './TaskItem.jsx'
import { ClipboardIcon, SearchIcon, SpinnerIcon } from './icons.jsx'

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
]

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 }

export default function App() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [editingTask, setEditingTask] = useState(null)

  const fetchTasks = useCallback(async () => {
    setLoading(true)
    setError('')
    const { data, error: fetchError } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false })
    if (fetchError) {
      setError(fetchError.message)
    } else {
      setTasks(data || [])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const addTask = async (payload) => {
    const { data, error: insertError } = await supabase
      .from('tasks')
      .insert(payload)
      .select()
      .single()
    if (insertError) throw new Error(insertError.message)
    setTasks((prev) => [data, ...prev])
  }

  const updateTask = async (id, payload) => {
    const { data, error: updateError } = await supabase
      .from('tasks')
      .update({ ...payload, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
    if (updateError) throw new Error(updateError.message)
    setTasks((prev) => prev.map((t) => (t.id === id ? data : t)))
  }

  const toggleTask = async (task) => {
    const { data, error: toggleError } = await supabase
      .from('tasks')
      .update({ completed: !task.completed, updated_at: new Date().toISOString() })
      .eq('id', task.id)
      .select()
      .single()
    if (toggleError) throw new Error(toggleError.message)
    setTasks((prev) => prev.map((t) => (t.id === task.id ? data : t)))
  }

  const deleteTask = async (id) => {
    const { error: deleteError } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)
    if (deleteError) throw new Error(deleteError.message)
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }

  const handleEdit = (task) => {
    setEditingTask(task)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCancelEdit = () => setEditingTask(null)

  const handleUpdate = async (id, payload) => {
    await updateTask(id, payload)
    setEditingTask(null)
  }

  // Filtered + searched + sorted tasks
  const visibleTasks = tasks
    .filter((t) => {
      if (filter === 'active') return !t.completed
      if (filter === 'completed') return t.completed
      return true
    })
    .filter((t) => {
      if (!search.trim()) return true
      const q = search.toLowerCase()
      return t.title.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q)
    })
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1
      const pa = PRIORITY_ORDER[a.priority] ?? 1
      const pb = PRIORITY_ORDER[b.priority] ?? 1
      if (pa !== pb) return pa - pb
      return new Date(b.created_at) - new Date(a.created_at)
    })

  const stats = {
    total: tasks.length,
    active: tasks.filter((t) => !t.completed).length,
    completed: tasks.filter((t) => t.completed).length,
  }
  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0

  return (
    <div className="min-h-screen bg-slate-950 relative overflow-hidden">
      {/* Background decoration */}
      <div className="fixed top-0 left-0 w-[50%] h-[50%] bg-brand-600/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-0 right-0 w-[40%] h-[40%] bg-teal-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Header */}
        <header className="mb-8 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-3 mb-2">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-600 to-teal-500 flex items-center justify-center">
              <ClipboardIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">TaskFlow</h1>
            </div>
          </div>
          <p className="text-slate-400 text-sm sm:text-base">
            Organize your work, track progress, and get things done.
          </p>
        </header>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-6">
          <StatCard label="Total" value={stats.total} color="text-slate-200" />
          <StatCard label="Active" value={stats.active} color="text-brand-400" />
          <StatCard label="Done" value={stats.completed} color="text-teal-400" />
        </div>

        {/* Progress bar */}
        {stats.total > 0 && (
          <div className="card p-4 mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-slate-300">Progress</span>
              <span className="text-sm font-bold text-white">{completionRate}%</span>
            </div>
            <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-brand-500 to-teal-400 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${completionRate}%` }}
              />
            </div>
          </div>
        )}

        {/* Task form */}
        <div className="mb-6">
          <TaskForm
            onAdd={addTask}
            onUpdate={handleUpdate}
            editingTask={editingTask}
            onCancelEdit={handleCancelEdit}
          />
        </div>

        {/* Search + filters */}
        {tasks.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="relative flex-1">
              <SearchIcon className="w-5 h-5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks..."
                className="input pl-10"
              />
            </div>
            <div className="flex gap-2">
              {FILTERS.map((f) => (
                <button
                  key={f.value}
                  onClick={() => setFilter(f.value)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    filter === f.value
                      ? 'bg-brand-600 text-white'
                      : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700/50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="card p-4 mb-4 border-red-500/30 bg-red-500/5 animate-fade-in">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {/* Task list */}
        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-500">
            <SpinnerIcon className="w-8 h-8" />
            <span className="ml-3 text-sm">Loading your tasks...</span>
          </div>
        ) : visibleTasks.length === 0 ? (
          <EmptyState hasTasks={tasks.length > 0} filter={filter} search={search} />
        ) : (
          <div className="space-y-3">
            {visibleTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={toggleTask}
                onDelete={deleteTask}
                onEdit={handleEdit}
              />
            ))}
          </div>
        )}

        {/* Footer */}
        <footer className="mt-12 text-center">
          <p className="text-xs text-slate-600">
            TaskFlow — Your tasks are saved and synced automatically.
          </p>
        </footer>
      </div>
    </div>
  )
}

function StatCard({ label, value, color }) {
  return (
    <div className="card p-3 sm:p-4 text-center">
      <div className={`text-2xl sm:text-3xl font-extrabold ${color}`}>{value}</div>
      <div className="text-xs sm:text-sm text-slate-500 mt-0.5">{label}</div>
    </div>
  )
}

function EmptyState({ hasTasks, filter, search }) {
  let message = 'No tasks yet. Add your first task above to get started!'
  if (hasTasks && filter === 'active') message = 'No active tasks. You\'re all caught up!'
  if (hasTasks && filter === 'completed') message = 'No completed tasks yet. Keep going!'
  if (search) message = `No tasks match "${search}".`

  return (
    <div className="card p-12 text-center animate-fade-in">
      <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-800/50 flex items-center justify-center mb-4">
        <ClipboardIcon className="w-8 h-8 text-slate-600" />
      </div>
      <p className="text-slate-400 text-sm">{message}</p>
    </div>
  )
}
