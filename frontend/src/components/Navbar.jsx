import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Shield, CheckSquare } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="glass-panel" style={{
      position: 'sticky',
      top: '1rem',
      zIndex: 100,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0.75rem 2rem',
      margin: '0 auto 2rem auto',
      maxWidth: '1200px',
      borderRadius: 'var(--radius-md)',
      width: '95%'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{
          background: 'linear-gradient(135deg, var(--accent-purple) 0%, var(--accent-blue) 100%)',
          width: '36px',
          height: '36px',
          borderRadius: 'var(--radius-sm)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 10px rgba(139, 92, 246, 0.3)'
        }}>
          <CheckSquare size={20} color="white" />
        </div>
        <span style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em', background: 'linear-gradient(to right, #ffffff, #a1a1aa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          FlowTask
        </span>
      </div>

      {user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-glass)',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-secondary)'
            }}>
              {user.role === 'admin' ? <Shield size={16} className="badge-admin" style={{ border: 'none', background: 'none', padding: 0 }} /> : <User size={16} />}
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{user.username}</span>
              <span style={{ fontSize: '0.7rem', display: 'inline-block' }}>
                <span className={user.role === 'admin' ? 'badge badge-admin' : 'badge badge-user'} style={{ padding: '0.05rem 0.4rem', fontSize: '0.65rem' }}>
                  {user.role}
                </span>
              </span>
            </div>
          </div>

          <button onClick={logout} className="btn btn-secondary" style={{
            padding: '0.5rem 1rem',
            fontSize: '0.85rem',
            borderRadius: 'var(--radius-sm)'
          }}>
            <LogOut size={15} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
