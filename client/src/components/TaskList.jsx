import { Calendar, Edit3, Search, Trash2 } from 'lucide-react';

const STATUS_LABELS = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  done: 'Done',
};

export default function TaskList({
  tasks,
  loading,
  filters,
  onFiltersChange,
  onStatusChange,
  onEdit,
  onDelete,
}) {
  return (
    <section className="card">
      <div className="toolbar">
        <div className="search-wrap">
          <Search size={16} className="search-icon" />
          <input
            className="input search-input"
            placeholder="Search tasks by title or description..."
            value={filters.search}
            onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
          />
        </div>

        <select
          aria-label="Filter by status"
          className="select filter-select"
          value={filters.status}
          onChange={(e) => onFiltersChange({ ...filters, status: e.target.value })}
        >
          <option value="all">All Statuses</option>
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>

        <select
          aria-label="Filter by priority"
          className="select filter-select"
          value={filters.priority}
          onChange={(e) => onFiltersChange({ ...filters, priority: e.target.value })}
        >
          <option value="all">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      {loading ? (
        <p className="empty-text">Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <p className="empty-text">No tasks match your filters. Create a task on the left!</p>
      ) : (
        <div className="task-list">
          {tasks.map((task) => (
            <article
              key={task._id}
              className={`task-card ${task.status === 'done' ? 'is-done' : ''}`}
            >
              <div className="task-header">
                <div>
                  <h3 className="task-title">{task.title}</h3>
                  <div className="badge-row">
                    <span className={`badge status-${task.status}`}>
                      {STATUS_LABELS[task.status] || task.status}
                    </span>
                    <span className={`badge priority-${task.priority}`}>
                      {task.priority} priority
                    </span>
                    {task.dueDate && (
                      <span className="badge">
                        <Calendar size={12} />
                        {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                <div className="task-actions">
                  <select
                    aria-label={`Change status for ${task.title}`}
                    className="select status-select"
                    value={task.status}
                    onChange={(e) => onStatusChange(task._id, e.target.value)}
                  >
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onEdit(task)}
                    aria-label={`Edit ${task.title}`}
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => onDelete(task._id)}
                    aria-label={`Delete ${task.title}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {task.description && <p className="task-desc">{task.description}</p>}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
