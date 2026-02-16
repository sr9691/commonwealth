import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Contacts from './pages/Contacts';
import Groups from './pages/Groups';
import Meetings from './pages/Meetings';
import Referrals from './pages/Referrals';
import { auth } from './services/api';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    auth.me()
      .then(res => setUser(res.data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const handleLogin = () => {
    auth.login().then(res => {
      window.location.href = res.data.auth_url;
    });
  };

  const handleLogout = () => {
    auth.logout().then(() => setUser(null));
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', backgroundColor: '#f5f6fa' }}>
        <p style={{ color: '#666', fontSize: 16 }}>Loading...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh',
        backgroundColor: '#f5f6fa', flexDirection: 'column', gap: 24,
      }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: 36, fontWeight: 700, color: '#1a1a2e', margin: 0 }}>CommonWealth</h1>
          <p style={{ color: '#666', fontSize: 16, margin: '8px 0 0' }}>Grow your network, grow together</p>
        </div>
        <button onClick={handleLogin} style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '12px 32px', backgroundColor: '#fff', color: '#333',
          border: '1px solid #ddd', borderRadius: 8, cursor: 'pointer',
          fontSize: 16, fontWeight: 500, boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        }}>
          Sign in with Google
        </button>
      </div>
    );
  }

  return (
    <Router>
      <div style={{ display: 'flex', backgroundColor: '#f5f6fa', minHeight: '100vh' }}>
        <Sidebar user={user} onLogout={handleLogout} />
        <main style={{ flex: 1, marginLeft: 240, padding: 32 }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/contacts" element={<Contacts />} />
            <Route path="/groups" element={<Groups />} />
            <Route path="/meetings" element={<Meetings />} />
            <Route path="/referrals" element={<Referrals />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
