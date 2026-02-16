import React, { useState, useEffect } from 'react';
import { referrals, contacts } from '../services/api';
import { Plus, X } from 'lucide-react';

const emptyForm = { referrer_id: '', referee_name: '', referee_email: '', referee_company: '', direction: 'received', notes: '', estimated_value: '' };
const STATUSES = ['intro_made', 'meeting_set', 'proposal', 'closed_won', 'closed_lost'];
const statusColors = {
  intro_made: '#3498db', meeting_set: '#e67e22', proposal: '#9b59b6',
  closed_won: '#2ecc71', closed_lost: '#e74c3c',
};

export default function Referrals() {
  const [list, setList] = useState([]);
  const [contactList, setContactList] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [dirFilter, setDirFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchReferrals = () => {
    const params = dirFilter !== 'all' ? { direction: dirFilter } : {};
    referrals.list(params)
      .then(res => setList(res.data.referrals))
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchReferrals(); }, [dirFilter]);
  useEffect(() => {
    contacts.list({ per_page: 100 }).then(res => setContactList(res.data.contacts)).catch(() => {});
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    referrals.create({
      ...form,
      referrer_id: parseInt(form.referrer_id),
      estimated_value: form.estimated_value ? parseFloat(form.estimated_value) : null,
    }).then(() => {
      setForm(emptyForm);
      setShowForm(false);
      fetchReferrals();
    });
  };

  const updateStatus = (id, status) => {
    referrals.update(id, { status }).then(fetchReferrals);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontSize: 24, fontWeight: 700, color: '#1a1a2e', margin: 0 }}>Referrals</h2>
        <button onClick={() => setShowForm(!showForm)} style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '8px 16px', backgroundColor: '#6c63ff', color: '#fff',
          border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 500,
        }}>
          {showForm ? <X size={16} /> : <Plus size={16} />}
          {showForm ? 'Cancel' : 'Add Referral'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} style={{
          background: '#fff', borderRadius: 12, padding: 24, marginBottom: 24,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <select value={form.referrer_id} onChange={e => setForm({ ...form, referrer_id: e.target.value })} required
              style={{ padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }}>
              <option value="">Referral Partner *</option>
              {contactList.map(c => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
            </select>
            <select value={form.direction} onChange={e => setForm({ ...form, direction: e.target.value })}
              style={{ padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }}>
              <option value="received">Received</option>
              <option value="given">Given</option>
            </select>
            <input placeholder="Referee Name *" value={form.referee_name} onChange={e => setForm({ ...form, referee_name: e.target.value })} required
              style={{ padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }} />
            <input placeholder="Referee Email" value={form.referee_email} onChange={e => setForm({ ...form, referee_email: e.target.value })}
              style={{ padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }} />
            <input placeholder="Referee Company" value={form.referee_company} onChange={e => setForm({ ...form, referee_company: e.target.value })}
              style={{ padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }} />
            <input type="number" placeholder="Estimated Value ($)" value={form.estimated_value} onChange={e => setForm({ ...form, estimated_value: e.target.value })}
              style={{ padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }} />
          </div>
          <textarea placeholder="Notes" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14, marginTop: 12, minHeight: 60, boxSizing: 'border-box' }} />
          <button type="submit" style={{
            marginTop: 12, padding: '10px 24px', backgroundColor: '#6c63ff', color: '#fff',
            border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 500,
          }}>Save Referral</button>
        </form>
      )}

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['all', 'given', 'received'].map(d => (
          <button key={d} onClick={() => setDirFilter(d)} style={{
            padding: '6px 14px', borderRadius: 6, border: 'none', fontSize: 13, fontWeight: 500,
            backgroundColor: dirFilter === d ? '#6c63ff' : '#f0f0f0',
            color: dirFilter === d ? '#fff' : '#666', cursor: 'pointer',
          }}>{d.charAt(0).toUpperCase() + d.slice(1)}</button>
        ))}
      </div>

      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #f0f0f0' }}>
              {['Referee', 'Company', 'Partner', 'Direction', 'Status', 'Value', 'Actions'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: 12, color: '#888', fontWeight: 600, textTransform: 'uppercase' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="7" style={{ padding: 24, textAlign: 'center', color: '#999' }}>Loading...</td></tr>
            ) : list.length === 0 ? (
              <tr><td colSpan="7" style={{ padding: 24, textAlign: 'center', color: '#999' }}>No referrals yet</td></tr>
            ) : (
              list.map(r => (
                <tr key={r.id} style={{ borderBottom: '1px solid #f5f5f5' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 500 }}>{r.referee_name}</td>
                  <td style={{ padding: '12px 16px', color: '#555' }}>{r.referee_company}</td>
                  <td style={{ padding: '12px 16px', color: '#555' }}>{r.referrer_name}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      padding: '3px 10px', borderRadius: 4, fontSize: 12, fontWeight: 500,
                      backgroundColor: r.direction === 'given' ? '#9b59b620' : '#2ecc7120',
                      color: r.direction === 'given' ? '#9b59b6' : '#2ecc71',
                    }}>{r.direction}</span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <select value={r.status} onChange={e => updateStatus(r.id, e.target.value)}
                      style={{
                        padding: '4px 8px', borderRadius: 4, border: 'none', fontSize: 12, fontWeight: 500,
                        backgroundColor: `${statusColors[r.status]}20`, color: statusColors[r.status], cursor: 'pointer',
                      }}>
                      {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                    </select>
                  </td>
                  <td style={{ padding: '12px 16px', color: '#555' }}>
                    {r.estimated_value ? `$${r.estimated_value.toLocaleString()}` : '—'}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <button onClick={() => { if (window.confirm('Delete?')) referrals.delete(r.id).then(fetchReferrals); }}
                      style={{ background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer', fontSize: 12 }}>Delete</button>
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
