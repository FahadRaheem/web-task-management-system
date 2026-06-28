import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth, API } from '../context/AuthContext';
import { format, isPast, isWithinInterval, addDays } from 'date-fns';
import './DashboardPage.css';

const StatCard = ({ label, value, sub, color }) => (
  <div className="stat-card" style={{ '--card-accent': color }}>
    <div className="stat-value" style={{ color }}>{value}</div>
    <div className="stat-label">{label}</div>
    {sub && <div className="stat-sub">{sub}</div>}
  </div>
);

const priorityLabel = { high: 'High', medium: 'Medium', low: 'Low' };
const priorityColor = { high: 'var(--priority-high)', medium: 'var(--priority-medium)', low: 'var(--priority-low)' };
const statusLabel = { todo: 'To Do', 'in-progress': 'In Progress', completed: 'Completed' };

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/tasks/stats`),
      axios.get(`${API}/tasks?status=todo,in-progress`)
    ]).then(([s, t]) => {
      setStats(s.data);
      setTasks(t.data.slice(0, 5));
    }).finally(() => setLoading(false));
  }, []);

  const getDeadlineStatus = (deadline) => {
    if (!deadline) return null;
    const d = new Date(deadline);
    if (isPast(d)) return { label: 'Overdue', cls: 'overdue' };
    if (isWithinInterval(d, { start: new Date(), end: addDays(new Date(), 3) })) return { label: 'Due soon', cls: 'soon' };
    return { label: format(d, 'MMM d'), cls: 'normal' };
  };

  if (loading) return (
    <div className="page-loading">
      <div className="page-spinner" />
    </div>
  );

  return (
    <div className="dashboard">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋</p>
        </div>
        <Link to="/tasks" className="btn-primary">+ New Task</Link>
      </div>

      {stats && (
        <div className="stats-grid">
          <StatCard label="Total Tasks" value={stats.total} color="var(--accent)" />
          <StatCard label="Completed" value={stats.completed} sub={stats.total ? `${Math.round(stats.completed/stats.total*100)}%` : '0%'} color="var(--priority-low)" />
          <StatCard label="In Progress" value={stats.inProgress} color="var(--status-inprogress)" />
          <StatCard label="To Do" value={stats.todo} color="var(--text-secondary)" />
          <StatCard label="Overdue" value={stats.overdue} color="var(--priority-high)" />
          <StatCard label="Due in 3 days" value={stats.upcoming} color="var(--priority-medium)" />
        </div>
      )}

      {stats && stats.total > 0 && (
        <div className="progress-section">
          <div className="progress-header">
            <span>Overall Progress</span>
            <span>{stats.total ? Math.round(stats.completed/stats.total*100) : 0}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${stats.total ? Math.round(stats.completed/stats.total*100) : 0}%` }} />
          </div>
        </div>
      )}

      <div className="section">
        <div className="section-header">
          <h2 className="section-title">Recent Tasks</h2>
          <Link to="/tasks" className="section-link">View all →</Link>
        </div>
        {tasks.length === 0 ? (
          <div className="empty-state">
            <p>No tasks yet.</p>
            <Link to="/tasks" className="btn-primary" style={{ marginTop: 12 }}>Create your first task</Link>
          </div>
        ) : (
          <div className="task-list">
            {tasks.map(task => {
              const ds = getDeadlineStatus(task.deadline);
              return (
                <div key={task._id} className="task-row">
                  <div className="task-row-left">
                    <span className="priority-dot" style={{ background: priorityColor[task.priority] }} />
                    <div>
                      <div className="task-row-title">{task.title}</div>
                      {task.description && <div className="task-row-desc">{task.description.substring(0, 60)}{task.description.length > 60 ? '…' : ''}</div>}
                    </div>
                  </div>
                  <div className="task-row-right">
                    <span className={`badge badge-priority-${task.priority}`}>{priorityLabel[task.priority]}</span>
                    <span className={`badge badge-status-${task.status}`}>{statusLabel[task.status]}</span>
                    {ds && <span className={`badge badge-deadline-${ds.cls}`}>{ds.label}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
