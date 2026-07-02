import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { taskAPI, adminAPI } from '../services/api';
import Navbar from '../components/Navbar';
import Modal from '../components/Modal';
import { 
  Plus, Search, Edit2, Trash2, Calendar, AlertCircle, CheckCircle, 
  Clock, ShieldAlert, BarChart2, Users, Layers, RotateCcw, ChevronLeft, ChevronRight
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  
  // Tasks state
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, pages: 1 });
  const [loading, setLoading] = useState(true);
  
  // Filters state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [page, setPage] = useState(1);
  
  // Admin System stats state
  const [adminStats, setAdminStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState('');

  // Modal control
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // Notifications (Alert messages)
  const [alert, setAlert] = useState({ type: '', message: '' });

  // Clear alert helper
  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => {
      setAlert({ type: '', message: '' });
    }, 4000);
  };

  // Fetch tasks callback
  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const filters = {
        search,
        status: statusFilter,
        priority: priorityFilter,
        page,
        limit: 8
      };
      const response = await taskAPI.getAll(filters);
      if (response.success) {
        setTasks(response.data);
        setPagination(response.pagination || { total: response.data.length, page: 1, limit: 10, pages: 1 });
      }
    } catch (err) {
      showAlert('error', err.message || 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, priorityFilter, page]);

  // Fetch admin statistics
  const fetchAdminStats = useCallback(async () => {
    if (user?.role !== 'admin') return;
    setStatsLoading(true);
    setStatsError('');
    try {
      const response = await adminAPI.getStats();
      if (response.success) {
        setAdminStats(response.data);
      }
    } catch (err) {
      setStatsError(err.message || 'Failed to load system metrics');
    } finally {
      setStatsLoading(false);
    }
  }, [user]);

  // Initial and reactive effects
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAdminStats();
    }
  }, [user, fetchAdminStats]);

  // CRUD operators
  const handleCreateOrUpdateTask = async (taskPayload) => {
    try {
      if (selectedTask) {
        // Edit task
        const response = await taskAPI.update(selectedTask._id, taskPayload);
        if (response.success) {
          showAlert('success', 'Task updated successfully');
          fetchTasks();
          if (user?.role === 'admin') fetchAdminStats(); // Refresh admin stats
        }
      } else {
        // Create task
        const response = await taskAPI.create(taskPayload);
        if (response.success) {
          showAlert('success', 'Task created successfully');
          fetchTasks();
          if (user?.role === 'admin') fetchAdminStats(); // Refresh admin stats
        }
      }
    } catch (err) {
      showAlert('error', err.message || 'Action failed');
      throw err;
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      const response = await taskAPI.delete(taskId);
      if (response.success) {
        showAlert('success', 'Task deleted successfully');
        fetchTasks();
        if (user?.role === 'admin') fetchAdminStats(); // Refresh admin stats
      }
    } catch (err) {
      showAlert('error', err.message || 'Failed to delete task');
    }
  };

  const handleOpenCreateModal = () => {
    setSelectedTask(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('');
    setPriorityFilter('');
    setPage(1);
  };

  // Local status counters calculations
  const localStats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    inProgress: tasks.filter(t => t.status === 'in-progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
  };

  return (
    <div style={{ paddingBottom: '4rem' }}>
      <Navbar />

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1.5rem', width: '100%' }}>
        
        {/* Floating Toast Notification */}
        {alert.message && (
          <div style={{
            position: 'fixed',
            bottom: '2rem',
            right: '2rem',
            zIndex: 2000,
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            background: alert.type === 'success' ? 'var(--accent-emerald-glow)' : 'var(--accent-rose-glow)',
            color: alert.type === 'success' ? 'var(--accent-emerald)' : 'var(--accent-rose)',
            border: alert.type === 'success' ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(244, 63, 94, 0.3)',
            padding: '1rem 1.5rem',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-xl)',
            backdropFilter: 'blur(10px)',
            animation: 'slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
          }}>
            {alert.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
            <span style={{ fontWeight: 500 }}>{alert.message}</span>
          </div>
        )}

        {/* Dashboard Title Header */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: '2rem', 
          flexWrap: 'wrap', 
          gap: '1rem' 
        }}>
          <div>
            <h1 style={{ fontSize: '2.25rem', marginBottom: '0.25rem' }}>Workspace Dashboard</h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              Manage your milestones and track development velocities
            </p>
          </div>
          <button onClick={handleOpenCreateModal} className="btn btn-primary">
            <Plus size={18} />
            <span>New Task</span>
          </button>
        </div>

        {/* Dynamic Metric cards */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', 
          gap: '1.25rem', 
          marginBottom: '2rem' 
        }}>
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ background: 'var(--accent-purple-glow)', color: 'var(--accent-purple)', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
              <Layers size={22} />
            </div>
            <div>
              <p style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Tasks Loaded</p>
              <h3 style={{ fontSize: '1.75rem', fontWeight: 800 }}>{pagination.total}</h3>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ background: 'var(--accent-amber-glow)', color: 'var(--accent-amber)', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
              <Clock size={22} />
            </div>
            <div>
              <p style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Pending</p>
              <h3 style={{ fontSize: '1.75rem', fontWeight: 800 }}>{localStats.pending}</h3>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ background: 'var(--accent-blue-glow)', color: 'var(--accent-blue)', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
              <RotateCcw size={22} style={{ animation: 'spin 12s linear infinite' }} />
            </div>
            <div>
              <p style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>In Progress</p>
              <h3 style={{ fontSize: '1.75rem', fontWeight: 800 }}>{localStats.inProgress}</h3>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ background: 'var(--accent-emerald-glow)', color: 'var(--accent-emerald)', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
              <CheckCircle size={22} />
            </div>
            <div>
              <p style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Completed</p>
              <h3 style={{ fontSize: '1.75rem', fontWeight: 800 }}>{localStats.completed}</h3>
            </div>
          </div>
        </div>

        {/* Admin System analytics (RBAC Showcase) */}
        {user?.role === 'admin' && (
          <div className="glass-panel" style={{
            padding: '1.5rem',
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.05) 0%, rgba(59, 130, 246, 0.05) 100%)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            borderRadius: 'var(--radius-lg)',
            marginBottom: '2rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <ShieldAlert size={20} className="badge-admin" style={{ border: 'none', background: 'none', padding: 0 }} />
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>System Analytics (Admin Only)</h2>
              <span className="badge badge-admin" style={{ fontSize: '0.65rem' }}>RBAC Authorized</span>
            </div>

            {statsLoading ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Loading system aggregates...</p>
            ) : statsError ? (
              <p style={{ color: 'var(--accent-rose)', fontSize: '0.9rem' }}>{statsError}</p>
            ) : adminStats ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Users size={18} style={{ color: 'var(--accent-purple)' }} />
                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Total Registered Users</span>
                    <h4 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{adminStats.totalUsers}</h4>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <BarChart2 size={18} style={{ color: 'var(--accent-blue)' }} />
                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Total System Tasks</span>
                    <h4 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{adminStats.totalTasks}</h4>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.75rem' }}>
                    <span className="badge badge-pending">P: {adminStats.statusBreakdown?.pending}</span>
                    <span className="badge badge-in-progress">I: {adminStats.statusBreakdown?.['in-progress']}</span>
                    <span className="badge badge-completed">C: {adminStats.statusBreakdown?.completed}</span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* Filters Panel */}
        <div className="glass-panel" style={{
          padding: '1.25rem',
          marginBottom: '2rem',
          display: 'grid',
          gridTemplateColumns: '1fr auto auto auto',
          gap: '1rem',
          alignItems: 'center',
          flexWrap: 'wrap'
        }}>
          {/* Search bar */}
          <div style={{ position: 'relative', width: '100%' }}>
            <input
              type="text"
              className="form-control"
              placeholder="Search tasks title/description..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              style={{ paddingLeft: '2.5rem' }}
            />
            <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          </div>

          {/* Status filter */}
          <div>
            <select
              className="form-control"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              style={{ minWidth: '140px' }}
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {/* Priority filter */}
          <div>
            <select
              className="form-control"
              value={priorityFilter}
              onChange={(e) => { setPriorityFilter(e.target.value); setPage(1); }}
              style={{ minWidth: '140px' }}
            >
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          {/* Reset Filters button */}
          <button onClick={resetFilters} className="btn btn-secondary" style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)' }} title="Reset Filters">
            <RotateCcw size={16} />
          </button>
        </div>

        {/* Task Grid / Content loading states */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '5rem 0', color: 'var(--text-secondary)' }}>
            <div style={{
              width: '40px',
              height: '40px',
              border: '3px solid rgba(139, 92, 246, 0.1)',
              borderTopColor: 'var(--accent-purple)',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 1.5rem auto'
            }}></div>
            <p>Fetching tasks...</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="glass-panel" style={{ textAlign: 'center', padding: '5rem 2rem', borderStyle: 'dashed' }}>
            <Layers size={48} style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }} />
            <h3 style={{ marginBottom: '0.5rem' }}>No Tasks Found</h3>
            <p style={{ color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto 1.5rem auto' }}>
              Create a new task, or modify your search filters to view your dashboard.
            </p>
            <button onClick={handleOpenCreateModal} className="btn btn-primary">
              <Plus size={18} />
              <span>Add Your First Task</span>
            </button>
          </div>
        ) : (
          <div>
            {/* Task Card Grid */}
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
              gap: '1.5rem',
              marginBottom: '2.5rem'
            }}>
              {tasks.map((task) => (
                <div key={task._id} className="glass-panel animate-fade" style={{
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: '220px',
                  background: 'var(--bg-glass)',
                  border: '1px solid var(--border-glass)',
                  transition: 'var(--transition-normal)'
                }}>
                  <div>
                    {/* Status & Priority Badge headers */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <span className={`badge badge-${task.status}`}>
                        {task.status}
                      </span>
                      <span className={`badge badge-${task.priority}`}>
                        {task.priority}
                      </span>
                    </div>

                    {/* Title */}
                    <h4 style={{ fontSize: '1.15rem', marginBottom: '0.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {task.title}
                    </h4>

                    {/* Description */}
                    <p style={{ 
                      fontSize: '0.9rem', 
                      color: 'var(--text-secondary)', 
                      marginBottom: '1.25rem',
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {task.description || 'No description provided.'}
                    </p>
                  </div>

                  <div>
                    {/* Due Date & Owner parameters */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', borderTop: '1px solid var(--border-glass)', paddingTop: '1rem', marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        <Calendar size={14} />
                        <span>
                          {task.dueDate ? new Date(task.dueDate).toLocaleDateString(undefined, { dateStyle: 'medium' }) : 'No due date'}
                        </span>
                      </div>
                      
                      {user?.role === 'admin' && task.createdBy && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--accent-purple)' }}>
                          <span>Created by: <strong>{task.createdBy.username}</strong></span>
                        </div>
                      )}
                    </div>

                    {/* Actions panel */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                      <button 
                        onClick={() => handleOpenEditModal(task)} 
                        className="btn btn-secondary" 
                        style={{ padding: '0.4rem', borderRadius: 'var(--radius-sm)' }}
                        title="Edit Task"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button 
                        onClick={() => handleDeleteTask(task._id)} 
                        className="btn btn-secondary" 
                        style={{ 
                          padding: '0.4rem', 
                          borderRadius: 'var(--radius-sm)',
                          color: 'var(--accent-rose)',
                          borderColor: 'rgba(244, 63, 94, 0.1)'
                        }}
                        title="Delete Task"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            {pagination.pages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem' }}>
                <button 
                  onClick={() => setPage(p => Math.max(p - 1, 1))} 
                  className="btn btn-secondary" 
                  disabled={page === 1}
                  style={{ padding: '0.5rem' }}
                >
                  <ChevronLeft size={18} />
                </button>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Page <strong>{page}</strong> of <strong>{pagination.pages}</strong>
                </span>
                <button 
                  onClick={() => setPage(p => Math.min(p + 1, pagination.pages))} 
                  className="btn btn-secondary" 
                  disabled={page === pagination.pages}
                  style={{ padding: '0.5rem' }}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>
        )}

      </main>

      {/* Create/Edit Modal Component */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateOrUpdateTask}
        task={selectedTask}
      />
      
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
