import { useCallback, useEffect, useState } from 'react';
import { CheckSquare } from 'lucide-react';
import { tasksApi } from './api/client.js';
import StatsBar from './components/StatsBar.jsx';
import TaskForm from './components/TaskForm.jsx';
import TaskList from './components/TaskList.jsx';

const EMPTY_STATS = { total: 0, todo: 0, inProgress: 0, done: 0, highPriority: 0 };

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [filters, setFilters] = useState({ status: 'all', priority: 'all', search: '' });
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [apiHealthy, setApiHealthy] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadTasks = useCallback(async (currentFilters) => {
    setLoading(true);
    try {
      const data = await tasksApi.list(currentFilters);
      setTasks(data.tasks);
      setStats(data.stats);
      setApiHealthy(true);
      setError('');
    } catch (err) {
      setError(err.message);
      setApiHealthy(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadTasks(filters);
    }, 150);
    return () => clearTimeout(timer);
  }, [filters, loadTasks]);

  async function handleSaveTask(payload) {
    setSubmitting(true);
    setError('');
    setNotice('');
    try {
      if (editingTask) {
        await tasksApi.update(editingTask._id, payload);
        setNotice('Task updated.');
        setEditingTask(null);
      } else {
        await tasksApi.create(payload);
        setNotice('Task created.');
      }
      await loadTasks(filters);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(id, status) {
    setError('');
    setNotice('');
    try {
      await tasksApi.update(id, { status });
      await loadTasks(filters);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    setError('');
    setNotice('');
    try {
      await tasksApi.remove(id);
      if (editingTask?._id === id) setEditingTask(null);
      setNotice('Task deleted.');
      await loadTasks(filters);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="navbar-inner">
          <div className="brand">
            <div className="brand-icon">
              <CheckSquare size={19} />
            </div>
            <div>
              <span className="brand-name">TaskFlow</span>
              <span className="brand-sub">MERN Task & Priority Tracker</span>
            </div>
          </div>

          <div className="status-pill">
            <span className={`status-dot ${apiHealthy ? '' : 'offline'}`} />
            <span>{apiHealthy ? 'API Connected' : 'API Offline'}</span>
          </div>
        </div>
      </header>

      <main className="main-container">
        <StatsBar stats={stats} />

        {error && <div className="alert-error">{error}</div>}
        {notice && <div className="alert-success">{notice}</div>}

        <div className="layout-grid">
          <TaskForm
            editingTask={editingTask}
            onSubmit={handleSaveTask}
            onCancelEdit={() => setEditingTask(null)}
            submitting={submitting}
          />

          <TaskList
            tasks={tasks}
            loading={loading}
            filters={filters}
            onFiltersChange={setFilters}
            onStatusChange={handleStatusChange}
            onEdit={setEditingTask}
            onDelete={handleDelete}
          />
        </div>
      </main>
    </div>
  );
}
