import { useState } from 'react'
import { PlusIcon, XIcon, CalendarIcon } from './icons.jsx'

const priorities = [
  { value: 'low', label: 'Low', color: 'text-sky-400 bg-sky-500/10 border-sky-500/20' },
  { value: 'medium', label: 'Medium', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
  { value: 'high', label: 'High', color: 'text-red-400 bg-red-500/10 border-red-500/20' },
]

export default function TaskForm({ onAdd, onUpdate, editingTask, onCancelEdit }) {
  const [title, setTitle] = useState(editingTask?.title || '')
  const [description, setDescription] = useState(editingTask?.description || '')
  const [priority, setPriority] = useState(editingTask?.priority || 'medium')
  const [dueDate, setDueDate] = useState(editingTask?.due_date || '')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const isEditing = !!editingTask

  const handleSubmit = async (e) => {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      setError('Task title is required')
      return
    }
    if (trimmed.length > 200) {
      setError('Title must be 200 characters or less')
      return
    }
    setError('')
    setSubmitting(true)
    const payload = {
      title: trimmed,
      description: description.trim(),
      priority,
      due_date: dueDate || null,
    }
    try {
      if (isEditing) {
        await onUpdate(editingTask.id, payload)
        onCancelEdit()
      } else {
        await onAdd(payload)
        setTitle('')
        setDescription('')
        setPriority('medium')
        setDueDate('')
      }
    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = () => {
    onCancelEdit()
    setTitle('')
    setDescription('')
    setPriority('medium')
    setDueDate('')
    setError('')
  }

  return (
    <div className="card p-5 animate-slide-up">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          {isEditing ? 'Edit Task' : 'Add New Task'}
        </h2>
        {isEditing && (
          <button onClick={handleCancel} className="text-slate-400 hover:text-white transition-colors" aria-label="Cancel edit">
            <XIcon className="w-5 h-5" />
          </button>
        )}
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs to be done?"
            className="input"
            autoFocus
            maxLength={200}
          />
        </div>
        <div>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add a description (optional)"
            className="input resize-none"
            rows={2}
            maxLength={500}
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Priority</label>
            <div className="flex gap-2">
              {priorities.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setPriority(p.value)}
                  className={`flex-1 px-3 py-2 rounded-lg text-sm font-semibold border transition-all ${
                    priority === p.value
                      ? p.color
                      : 'bg-slate-800/50 text-slate-500 border-slate-700 hover:border-slate-600'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Due Date</label>
            <div className="relative">
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="input pr-10"
              />
              <CalendarIcon className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>
        {error && (
          <p className="text-sm text-red-400 animate-fade-in">{error}</p>
        )}
        <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
          {submitting ? 'Saving...' : isEditing ? 'Update Task' : (
            <span className="flex items-center gap-2">
              <PlusIcon className="w-4 h-4" /> Add Task
            </span>
          )}
        </button>
      </form>
    </div>
  )
}
