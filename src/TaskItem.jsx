import { useState } from 'react'
import { CheckIcon, TrashIcon, PencilIcon, CalendarIcon } from './icons.jsx'

const priorityConfig = {
  low: { label: 'Low', dot: 'bg-sky-400', badge: 'text-sky-400 bg-sky-500/10' },
  medium: { label: 'Medium', dot: 'bg-amber-400', badge: 'text-amber-400 bg-amber-500/10' },
  high: { label: 'High', dot: 'bg-red-400', badge: 'text-red-400 bg-red-500/10' },
}

function formatDate(dateStr) {
  if (!dateStr) return null
  const date = new Date(dateStr + 'T00:00:00')
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const diff = Math.round((date - today) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  if (diff < 0) return `${Math.abs(diff)}d overdue`
  if (diff <= 7) return `In ${diff}d`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function TaskItem({ task, onToggle, onDelete, onEdit }) {
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [toggling, setToggling] = useState(false)
  const prio = priorityConfig[task.priority] || priorityConfig.medium
  const dueLabel = formatDate(task.due_date)
  const isOverdue = task.due_date && !task.completed && new Date(task.due_date + 'T00:00:00') < new Date(new Date().setHours(0, 0, 0, 0))

  const handleToggle = async () => {
    setToggling(true)
    try {
      await onToggle(task)
    } finally {
      setToggling(false)
    }
  }

  const handleDelete = async () => {
    if (!confirming) {
      setConfirming(true)
      setTimeout(() => setConfirming(false), 3000)
      return
    }
    setDeleting(true)
    try {
      await onDelete(task.id)
    } finally {
      setDeleting(false)
      setConfirming(false)
    }
  }

  return (
    <div className={`card p-4 group hover:border-slate-600 transition-all duration-200 animate-scale-in ${task.completed ? 'opacity-60' : ''}`}>
      <div className="flex items-start gap-3">
        <button
          onClick={handleToggle}
          disabled={toggling}
          className={`mt-0.5 flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
            task.completed
              ? 'bg-brand-600 border-brand-600 text-white'
              : 'border-slate-600 hover:border-brand-500 hover:bg-brand-500/10'
          }`}
          aria-label={task.completed ? 'Mark as not done' : 'Mark as done'}
        >
          {task.completed && <CheckIcon className="w-4 h-4" />}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className={`font-semibold text-sm leading-snug ${task.completed ? 'line-through text-slate-500' : 'text-slate-100'}`}>
              {task.title}
            </h3>
            <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => onEdit(task)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-brand-400 hover:bg-brand-500/10 transition-colors"
                aria-label="Edit task"
              >
                <PencilIcon className="w-4 h-4" />
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className={`p-1.5 rounded-lg transition-colors ${
                  confirming
                    ? 'text-red-400 bg-red-500/20'
                    : 'text-slate-400 hover:text-red-400 hover:bg-red-500/10'
                }`}
                aria-label="Delete task"
              >
                {deleting ? '...' : <TrashIcon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {task.description && (
            <p className={`text-sm mt-1 ${task.completed ? 'text-slate-600' : 'text-slate-400'}`}>
              {task.description}
            </p>
          )}

          <div className="flex items-center gap-2 mt-2.5 flex-wrap">
            <span className={`badge ${prio.badge}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${prio.dot}`}></span>
              {prio.label}
            </span>
            {dueLabel && (
              <span className={`badge ${isOverdue ? 'text-red-400 bg-red-500/10' : 'text-slate-400 bg-slate-700/40'}`}>
                <CalendarIcon className="w-3 h-3" />
                {dueLabel}
              </span>
            )}
          </div>
        </div>
      </div>
      {confirming && (
        <p className="text-xs text-red-400 mt-2 ml-9 animate-fade-in">Click again to confirm deletion</p>
      )}
    </div>
  )
}
