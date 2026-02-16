import React, { useState, useEffect } from 'react';
import { groups } from '../services/api';
import { Plus, X, Users } from 'lucide-react';

const emptyForm = { name: '', description: '', meeting_cadence: '', meeting_day: '', meeting_time: '', location: '' };

export default function Groups() {
  const [list, setList] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);

  const fetchGroups = () => {
    groups.list()
      .then(res => setList(res.data.groups))
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchGroups(); }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    groups.create(form).then(() => {
      setForm(emptyForm);
      setShowForm(false);
      fetchGroups();
    });
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this group?')) {
      groups.delete(id).then(fetchGroups);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontSize: 24, fontWeight: 700, color: '#1a1a2e', margin: 0 }}>Groups</h2>
        <button onClick={() => setShowForm(!showForm)} style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '8px 16px', backgroundColor: '#6c63ff', color: '#fff',
          border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 500,
        }}>
          {showForm ? <X size={16} /> : <Plus size={16} />}
          {showForm ? 'Cancel' : 'Add Group'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} style={{
          background: '#fff', borderRadius: 12, padding: 24, marginBottom: 24,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <input placeholder="Group Name *" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required
              style={{ padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }} />
            <select value={form.meeting_cadence} onChange={e => setForm({ ...form, meeting_cadence: e.target.value })}
              style={{ padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }}>
              <option value="">Meeting Cadence</option>
              <option value="weekly">Weekly</option>
              <option value="biweekly">Biweekly</option>
              <option value="monthly">Monthly</option>
            </select>
            <input placeholder="Meeting Day (e.g., Tuesday)" value={form.meeting_day} onChange={e => setForm({ ...form, meeting_day: e.target.value })}
              style={{ padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }} />
            <input placeholder="Meeting Time (e.g., 7:00 AM)" value={form.meeting_time} onChange={e => setForm({ ...form, meeting_time: e.target.value })}
              style={{ padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }} />
            <input placeholder="Location" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })}
              style={{ padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14, gridColumn: 'span 2' }} />
          </div>
          <textarea placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14, marginTop: 12, minHeight: 60, boxSizing: 'border-box' }} />
          <button type="submit" style={{
            marginTop: 12, padding: '10px 24px', backgroundColor: '#6c63ff', color: '#fff',
            border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 500,
          }}>Save Group</button>
        </form>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {loading ? (
          <p style={{ color: '#999' }}>Loading...</p>
        ) : list.length === 0 ? (
          <p style={{ color: '#999' }}>No groups yet. Add your first networking group!</p>
        ) : (
          list.map(g => (
            <div key={g.id} style={{
              background: '#fff', borderRadius: 12, padding: 20,
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <h3 style={{ fontSize: 18, fontWeight: 600, margin: 0, color: '#1a1a2e' }}>{g.name}</h3>
                <button onClick={() => handleDelete(g.id)} style={{
                  background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer', fontSize: 12,
                }}>Delete</button>
              </div>
              {g.description && <p style={{ fontSize: 13, color: '#666', margin: '8px 0' }}>{g.description}</p>}
              <div style={{ display: 'flex', gap: 16, marginTop: 12, fontSize: 13, color: '#888' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Users size={14} /> {g.member_count} members
                </span>
                {g.meeting_cadence && <span>{g.meeting_cadence}</span>}
                {g.meeting_day && <span>{g.meeting_day}s</span>}
                {g.meeting_time && <span>{g.meeting_time}</span>}
              </div>
              {g.location && <p style={{ fontSize: 12, color: '#999', marginTop: 8 }}>{g.location}</p>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
