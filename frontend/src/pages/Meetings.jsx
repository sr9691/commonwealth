import React, { useState, useEffect } from 'react';
import { meetings, contacts } from '../services/api';
import { Plus, X } from 'lucide-react';

const emptyForm = { contact_id: '', meeting_type: 'one_on_one', date: '', duration_minutes: 30, location: '', notes: '', action_items: '', status: 'scheduled' };

export default function Meetings() {
  const [list, setList] = useState([]);
  const [contactList, setContactList] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchMeetings = () => {
    const params = filter !== 'all' ? { status: filter } : {};
    meetings.list(params)
      .then(res => setList(res.data.meetings))
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchMeetings(); }, [filter]);
  useEffect(() => {
    contacts.list({ per_page: 100 }).then(res => setContactList(res.data.contacts)).catch(() => {});
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    meetings.create({ ...form, contact_id: parseInt(form.contact_id) }).then(() => {
      setForm(emptyForm);
      setShowForm(false);
      fetchMeetings();
    });
  };

  const updateStatus = (id, status) => {
    meetings.update(id, { status }).then(fetchMeetings);
  };

  const statusColor = { scheduled: '#3498db', completed: '#2ecc71', cancelled: '#e74c3c' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontSize: 24, fontWeight: 700, color: '#1a1a2e', margin: 0 }}>Meetings</h2>
        <button onClick={() => setShowForm(!showForm)} style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '8px 16px', backgroundColor: '#6c63ff', color: '#fff',
          border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 500,
        }}>
          {showForm ? <X size={16} /> : <Plus size={16} />}
          {showForm ? 'Cancel' : 'Add Meeting'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} style={{
          background: '#fff', borderRadius: 12, padding: 24, marginBottom: 24,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <select value={form.contact_id} onChange={e => setForm({ ...form, contact_id: e.target.value })} required
              style={{ padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }}>
              <option value="">Select Contact *</option>
              {contactList.map(c => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
            </select>
            <select value={form.meeting_type} onChange={e => setForm({ ...form, meeting_type: e.target.value })}
              style={{ padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }}>
              <option value="one_on_one">1:1</option>
              <option value="group">Group</option>
              <option value="follow_up">Follow-up</option>
            </select>
            <input type="datetime-local" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required
              style={{ padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }} />
            <input type="number" placeholder="Duration (min)" value={form.duration_minutes} onChange={e => setForm({ ...form, duration_minutes: parseInt(e.target.value) })}
              style={{ padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }} />
            <input placeholder="Location" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })}
              style={{ padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14, gridColumn: 'span 2' }} />
          </div>
          <textarea placeholder="Notes" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14, marginTop: 12, minHeight: 60, boxSizing: 'border-box' }} />
          <textarea placeholder="Action Items" value={form.action_items} onChange={e => setForm({ ...form, action_items: e.target.value })}
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14, marginTop: 12, minHeight: 60, boxSizing: 'border-box' }} />
          <button type="submit" style={{
            marginTop: 12, padding: '10px 24px', backgroundColor: '#6c63ff', color: '#fff',
            border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 500,
          }}>Save Meeting</button>
        </form>
      )}

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['all', 'scheduled', 'completed', 'cancelled'].map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{
            padding: '6px 14px', borderRadius: 6, border: 'none', fontSize: 13, fontWeight: 500,
            backgroundColor: filter === s ? '#6c63ff' : '#f0f0f0',
            color: filter === s ? '#fff' : '#666', cursor: 'pointer',
          }}>{s.charAt(0).toUpperCase() + s.slice(1)}</button>
        ))}
      </div>

      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #f0f0f0' }}>
              {['Contact', 'Type', 'Date', 'Duration', 'Status', 'Actions'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: 12, color: '#888', fontWeight: 600, textTransform: 'uppercase' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" style={{ padding: 24, textAlign: 'center', color: '#999' }}>Loading...</td></tr>
            ) : list.length === 0 ? (
              <tr><td colSpan="6" style={{ padding: 24, textAlign: 'center', color: '#999' }}>No meetings found</td></tr>
            ) : (
              list.map(m => (
                <tr key={m.id} style={{ borderBottom: '1px solid #f5f5f5' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 500 }}>{m.contact_name}</td>
                  <td style={{ padding: '12px 16px', color: '#555' }}>{m.meeting_type.replace('_', ' ')}</td>
                  <td style={{ padding: '12px 16px', color: '#555' }}>{new Date(m.date).toLocaleString()}</td>
                  <td style={{ padding: '12px 16px', color: '#555' }}>{m.duration_minutes ? `${m.duration_minutes} min` : '—'}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      padding: '3px 10px', borderRadius: 4, fontSize: 12, fontWeight: 500,
                      backgroundColor: `${statusColor[m.status]}20`, color: statusColor[m.status],
                    }}>{m.status}</span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {m.status === 'scheduled' && (
                      <button onClick={() => updateStatus(m.id, 'completed')} style={{
                        background: 'none', border: 'none', color: '#2ecc71', cursor: 'pointer', fontSize: 12, marginRight: 8,
                      }}>Complete</button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
