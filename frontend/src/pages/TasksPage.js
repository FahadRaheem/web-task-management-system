import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { API } from '../context/AuthContext';
import { format, isPast, isWithinInterval, addDays } from 'date-fns';
import './TasksPage.css';

const priorityOpts = ['all', 'high', 'medium', 'low'];
const statusOpts = ['all', 'todo', 'in-progress', 'completed'];
const priorityLabel = { high: 'High', medium: 'Medium', low: 'Low' };
const statusLabel = { todo: 'To Do', 'in-progress': 'In Progress', completed: 'Completed' };

const emptyForm = { title: '', description: '', priority: 'medium', status: 'todo', deadline: '', tags: '' };

function TaskModal({ task, onClose, onSaved }) {
  const [form, setForm] = useState(task ? {
    title: task.title, description: task.description || '',
    priority: task.priority, status: task.status,
    deadline: task.deadline ? format(new Date(task.deadline), "yyyy-MM-dd'T'HH:mm") : '',
    tags: (task.tags || []).join(', ')
  } : emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    if (!form.title.trim()) { setError('Title is required'); return; }
    setLoading(true); setError('');
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        priority: form.priority,
        status: form.status,
        deadline: form.deadline || null,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : []
      };
      if (task) {
        await axios.put(`${API}/tasks/${task._id}`, payload);
      } else {
        await axios.post(`${API}/tasks`, payload);
      }
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save task');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{task ? 'Edit Task' : 'New Task'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        {error && <div className="form-error">{error}</div>}
        <form onSubmit={submit} className="task-form">
          <div className="field">
            <label>Title *</label>
            <input name="title" value={form.title} onChange={handle} placeholder="Task title" required autoFocus />
          </div>
          <div className="field">
            <label>Description</label>
            <textarea name="description" value={form.description} onChange={handle} placeholder="Optional description" rows={3} />
          </div>
          <div className="form-row">
            <div className="field">
              <label>Priority</label>
              <select name="priority" value={form.priority} onChange={handle}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="field">
              <label>Status</label>
              <select name="status" value={form.status} onChange={handle}>
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label>Deadline</label>
            <input name="deadline" type="datetime-local" value={form.deadline} onChange={handle} />
          </div>
          <div className="field">
            <label>Tags <span style={{color:'var(--text-muted)',fontWeight:400}}>(comma-separated)</span></label>
            <input name="tags" value={form.tags} onChange={handle} placeholder="e.g. design, frontend, urgent" />
          </div>
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <span className="btn-spinner" /> : task ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const getDeadlineStatus = () => {
    if (!task.deadline) return null;
    const d = new Date(task.deadline);
    if (task.status === 'completed') return { label: format(d, 'MMM d'), cls: 'normal' };
    if (isPast(d)) return { label: 'Overdue', cls: 'overdue' };
    if (isWithinInterval(d, { start: new Date(), end: addDays(new Date(), 3) })) return { label: 'Due soon · ' + format(d, 'MMM d'), cls: 'soon' };
    return { label: format(d, 'MMM d, yyyy'), cls: 'normal' };
  };

  const ds = getDeadlineStatus();
  const isCompleted = task.status === 'completed';

  return (
    <div className={`task-card ${isCompleted ? 'completed' : ''}`}>
      <div className="task-card-top">
        <div className="task-card-left">
          <button
            className={`check-btn ${isCompleted ? 'checked' : ''}`}
            onClick={() => onStatusChange(task._id, isCompleted ? 'todo' : 'completed')}
            title={isCompleted ? 'Mark incomplete' : 'Mark complete'}
          >
            {isCompleted && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
          </button>
          <div className="task-card-info">
            <span className="task-card-title">{task.title}</span>
            {task.description && <span className="task-card-desc">{task.description.substring(0, 100)}{task.description.length > 100 ? '…' : ''}</span>}
          </div>
        </div>
        <div className="task-card-actions">
          <div className="menu-wrap" style={{ position: 'relative' }}>
            <button className="icon-btn" onClick={() => setMenuOpen(m => !m)} title="More options">
              <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/></svg>
            </button>
            {menuOpen && (
              <div className="dropdown-menu" onMouseLeave={() => setMenuOpen(false)}>
                <button onClick={() => { onEdit(task); setMenuOpen(false); }}>Edit</button>
                <button className="danger" onClick={() => { onDelete(task._id); setMenuOpen(false); }}>Delete</button>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="task-card-footer">
        <div className="badge-row">
          <span className={`badge badge-priority-${task.priority}`}>{priorityLabel[task.priority]}</span>
          <span className={`badge badge-status-${task.status}`}>{statusLabel[task.status]}</span>
          {ds && <span className={`badge badge-deadline-${ds.cls}`}>📅 {ds.label}</span>}
          {(task.tags || []).map(tag => (
            <span key={tag} className="badge badge-tag">{tag}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: 'all', priority: 'all', search: '' });
  const [modal, setModal] = useState(null); // null | 'create' | task object
  const [deleteId, setDeleteId] = useState(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.status !== 'all') params.status = filters.status;
      if (filters.priority !== 'all') params.priority = filters.priority;
      if (filters.search) params.search = filters.search;
      const res = await axios.get(`${API}/tasks`, { params });
      setTasks(res.data);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/tasks/${id}`);
      setTasks(t => t.filter(x => x._id !== id));
    } catch (err) { console.error(err); }
    setDeleteId(null);
  };

  const handleStatusChange = async (id, status) => {
    try {
      const res = await axios.put(`${API}/tasks/${id}`, { status });
      setTasks(t => t.map(x => x._id === id ? res.data : x));
    } catch (err) { console.error(err); }
  };

  const onSaved = () => { setModal(null); fetchTasks(); };

  return (
    <div className="tasks-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Tasks</h1>
          <p className="page-sub">{tasks.length} task{tasks.length !== 1 ? 's' : ''} found</p>
        </div>
        <button className="btn-primary" onClick={() => setModal('create')}>+ New Task</button>
      </div>

      {/* Filters */}
      <div className="filters">
        <div className="search-wrap">
          <svg className="search-icon" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            className="search-input"
            placeholder="Search tasks..."
            value={filters.search}
            onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
          />
        </div>
        <div className="filter-group">
          <label>Status</label>
          <select value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
            {statusOpts.map(s => <option key={s} value={s}>{s === 'all' ? 'All Statuses' : statusLabel[s] || s}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label>Priority</label>
          <select value={filters.priority} onChange={e => setFilters(f => ({ ...f, priority: e.target.value }))}>
            {priorityOpts.map(p => <option key={p} value={p}>{p === 'all' ? 'All Priorities' : priorityLabel[p] || p}</option>)}
          </select>
        </div>
        {(filters.status !== 'all' || filters.priority !== 'all' || filters.search) && (
          <button className="clear-btn" onClick={() => setFilters({ status: 'all', priority: 'all', search: '' })}>Clear filters</button>
        )}
      </div>

      {/* Task list */}
      {loading ? (
        <div className="page-loading"><div className="page-spinner" /></div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <p>{filters.search || filters.status !== 'all' || filters.priority !== 'all' ? 'No tasks match your filters.' : "You don't have any tasks yet."}</p>
          {!filters.search && filters.status === 'all' && filters.priority === 'all' && (
            <button className="btn-primary" style={{ marginTop: 14 }} onClick={() => setModal('create')}>Create your first task</button>
          )}
        </div>
      ) : (
        <div className="task-grid">
          {tasks.map(task => (
            <TaskCard
              key={task._id}
              task={task}
              onEdit={t => setModal(t)}
              onDelete={id => setDeleteId(id)}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {modal && (
        <TaskModal
          task={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={onSaved}
        />
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDeleteId(null)}>
          <div className="modal confirm-modal">
            <h2>Delete Task</h2>
            <p>Are you sure you want to delete this task? This action cannot be undone.</p>
            <div className="form-actions">
              <button className="btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn-danger" onClick={() => handleDelete(deleteId)}>Delete Task</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
