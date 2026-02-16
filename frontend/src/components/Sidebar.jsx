import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, FolderOpen, Calendar, ArrowRightLeft, LogOut } from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/contacts', icon: Users, label: 'Contacts' },
  { to: '/groups', icon: FolderOpen, label: 'Groups' },
  { to: '/meetings', icon: Calendar, label: 'Meetings' },
  { to: '/referrals', icon: ArrowRightLeft, label: 'Referrals' },
];

export default function Sidebar({ user, onLogout }) {
  return (
    <aside style={{
      width: 240,
      backgroundColor: '#1a1a2e',
      color: '#fff',
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      position: 'fixed',
      left: 0,
      top: 0,
    }}>
      <div style={{ padding: '24px 20px', borderBottom: '1px solid #2a2a4a' }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>CommonWealth</h1>
        <p style={{ fontSize: 12, color: '#8888aa', margin: '4px 0 0' }}>Grow Together</p>
      </div>

      <nav style={{ flex: 1, padding: '12px 0' }}>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 20px',
              color: isActive ? '#fff' : '#8888aa',
              backgroundColor: isActive ? '#2a2a4a' : 'transparent',
              textDecoration: 'none',
              fontSize: 14,
              borderLeft: isActive ? '3px solid #6c63ff' : '3px solid transparent',
              transition: 'all 0.2s',
            })}
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div style={{ padding: '16px 20px', borderTop: '1px solid #2a2a4a' }}>
        {user && (
          <div style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 13, margin: 0, fontWeight: 500 }}>{user.name}</p>
            <p style={{ fontSize: 11, color: '#8888aa', margin: '2px 0 0' }}>{user.email}</p>
          </div>
        )}
        <button
          onClick={onLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: 'none',
            border: 'none',
            color: '#8888aa',
            cursor: 'pointer',
            fontSize: 13,
            padding: 0,
          }}
        >
          <LogOut size={16} /> Sign out
        </button>
      </div>
    </aside>
  );
}
