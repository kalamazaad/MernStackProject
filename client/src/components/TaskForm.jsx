import { useEffect, useState } from 'react';
import { Plus, Save, X } from 'lucide-react';

export default function TaskForm({ editingTask, onSubmit, onCancelEdit, submitting }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('todo');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title || '');
      setDescription(editingTask.description || '');
      setStatus(editingTask.status || 'todo');
      setPriority(editingTask.priority || 'medium');
      setDueDate(editingTask.dueDate ? editingTask.dueDate.slice(0, 10) : '');
      setLocalError('');
    } else {
      setTitle('');
      setDescription('');
      setStatus('todo');
      setPriority('medium');
      setDueDate('');
      setLocalError('');
    }
  }, [editingTask]);

  async function handleSubmit(e) {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (cleanTitle.length < 3) {
      setLocalError('Task title must be at least 3 characters.');
      return;
    }

    setLocalError('');
    const ok = await onSubmit({
      title: cleanTitle,
      description: description.trim(),
      status,
      priority,
      dueDate: dueDate || null,
    });

    if (ok && !editingTask) {
      setTitle('');
      setDescription('');
      setStatus('todo');
      setPriority('medium');
      setDueDate('');
    }
  }

  return (
    <section className="card">
      <div className="card-title">
        <span>{editingTask ? 'Edit Task' : 'Create New Task'}</span>
        {editingTask && (
          <button type="button" className="btn btn-sm" onClick={onCancelEdit}>
            <X size={14} />
            Cancel
          </button>
        )}
      </div>

      {localError && (
        <div id="task-title-error" role="alert" className="alert-error">
          {localError}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="task-title">Title *</label>
          <input
            id="task-title"
            className="input"
            placeholder="e.g., Implement MongoDB validation"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            minLength={3}
            maxLength={120}
            aria-invalid={Boolean(localError)}
            aria-describedby={localError ? 'task-title-error' : undefined}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="task-desc">Description</label>
          <textarea
            id="task-desc"
            className="textarea"
            rows={3}
            placeholder="Optional details or acceptance criteria..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={1000}
          />
        </div>

        <div className="form-row-2">
          <div className="field">
            <label htmlFor="task-status">Status</label>
            <select
              id="task-status"
              className="select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="task-priority">Priority</label>
            <select
              id="task-priority"
              className="select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="task-due">Due Date (optional)</label>
          <input
            id="task-due"
            type="date"
            className="input"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn-primary full-width" disabled={submitting}>
          {editingTask ? <Save size={15} /> : <Plus size={15} />}
          {submitting ? 'Saving...' : editingTask ? 'Update Task' : 'Add Task'}
        </button>
      </form>
    </section>
  );
}
