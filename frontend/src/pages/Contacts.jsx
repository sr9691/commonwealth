import React, { useState, useEffect } from 'react';
import { contacts, groups as groupsApi } from '../services/api';
import { Plus, Search, X } from 'lucide-react';

const emptyForm = {
  first_name: '', last_name: '', email: '', phone: '',
  company: '', role: '', industry: '', notes: '', group_ids: [],
};

export default function Contacts() {
  const [list, setList] = useState([]);
  const [groups, setGroups] = useState([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);

  const fetchContacts = () => {
    contacts.list({ search })
      .then(res => setList(res.data.contacts))
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchContacts(); }, [search]);
  useEffect(() => {
    groupsApi.list().then(res => setGroups(res.data.groups)).catch(() => {});
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    contacts.create(form).then(() => {
      setForm(emptyForm);
      setShowForm(false);
      fetchContacts();
    });
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this contact?')) {
      contacts.delete(id).then(fetchContacts);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontSize: 24, fontWeight: 700, color: '#1a1a2e', margin: 0 }}>Contacts</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '8px 16px', backgroundColor: '#6c63ff', color: '#fff',
            border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 500,
          }}
        >
          {showForm ? <X size={16} /> : <Plus size={16} />}
          {showForm ? 'Cancel' : 'Add Contact'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} style={{
          background: '#fff', borderRadius: 12, padding: 24, marginBottom: 24,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {['first_name', 'last_name', 'email', 'phone', 'company', 'role', 'industry'].map(field => (
              <input
                key={field}
                placeholder={field.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}
                value={form[field]}
                onChange={e => setForm({ ...form, [field]: e.target.value })}
                required={field === 'first_name'}
                style={{
                  padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8,
                  fontSize: 14, outline: 'none',
                }}
              />
            ))}
            <select
              multiple
              value={form.group_ids}
              onChange={e => setForm({ ...form, group_ids: Array.from(e.target.selectedOptions, o => parseInt(o.value)) })}
              style={{ padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }}
            >
              {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </div>
          <textarea
            placeholder="Notes"
            value={form.notes}
            onChange={e => setForm({ ...form, notes: e.target.value })}
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14, marginTop: 12, minHeight: 60, boxSizing: 'border-box' }}
          />
          <button type="submit" style={{
            marginTop: 12, padding: '10px 24px', backgroundColor: '#6c63ff', color: '#fff',
            border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 500,
          }}>
            Save Contact
          </button>
        </form>
      )}

      <div style={{ position: 'relative', marginBottom: 16 }}>
        <Search size={16} style={{ position: 'absolute', left: 12, top: 12, color: '#999' }} />
        <input
          placeholder="Search contacts..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: '100%', padding: '10px 12px 10px 36px', border: '1px solid #ddd',
            borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box',
          }}
        />
      </div>

      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #f0f0f0' }}>
              {['Name', 'Company', 'Role', 'Email', 'Groups', ''].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: 12, color: '#888', fontWeight: 600, textTransform: 'uppercase' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" style={{ padding: 24, textAlign: 'center', color: '#999' }}>Loading...</td></tr>
            ) : list.length === 0 ? (
              <tr><td colSpan="6" style={{ padding: 24, textAlign: 'center', color: '#999' }}>No contacts yet. Add your first one!</td></tr>
            ) : (
              list.map(c => (
                <tr key={c.id} style={{ borderBottom: '1px solid #f5f5f5' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 500 }}>{c.first_name} {c.last_name}</td>
                  <td style={{ padding: '12px 16px', color: '#555' }}>{c.company}</td>
                  <td style={{ padding: '12px 16px', color: '#555' }}>{c.role}</td>
                  <td style={{ padding: '12px 16px', color: '#555' }}>{c.email}</td>
                  <td style={{ padding: '12px 16px' }}>
                    {c.groups.map(g => (
                      <span key={g.id} style={{
                        padding: '2px 8px', borderRadius: 4, backgroundColor: '#6c63ff15',
                        color: '#6c63ff', fontSize: 11, fontWeight: 500, marginRight: 4,
                      }}>{g.name}</span>
                    ))}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <button onClick={() => handleDelete(c.id)} style={{
                      background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer', fontSize: 12,
                    }}>Delete</button>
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
