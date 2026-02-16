import React, { useState, useEffect } from 'react';
import { dashboard } from '../services/api';
import { Users, FolderOpen, Calendar, ArrowRightLeft, DollarSign, Clock } from 'lucide-react';

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div style={{
      background: '#fff',
      borderRadius: 12,
      padding: 20,
      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
      display: 'flex',
      alignItems: 'center',
      gap: 16,
    }}>
      <div style={{
        width: 48,
        height: 48,
        borderRadius: 10,
        backgroundColor: `${color}15`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <p style={{ fontSize: 13, color: '#666', margin: 0 }}>{label}</p>
        <p style={{ fontSize: 24, fontWeight: 700, margin: '2px 0 0', color: '#1a1a2e' }}>{value}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboard.get()
      .then(res => setData(res.data))
      .catch(() => {
        // Use mock data for prototype
        setData({
          stats: {
            total_contacts: 0,
            total_groups: 0,
            meetings_this_month: 0,
            total_referrals_given: 0,
            total_referrals_received: 0,
            active_referrals: 0,
            closed_referral_value: 0,
          },
          upcoming_meetings: [],
          recent_referrals: [],
        });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading dashboard...</p>;
  if (!data) return <p>Error loading dashboard</p>;

  const { stats } = data;

  return (
    <div>
      <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24, color: '#1a1a2e' }}>Dashboard</h2>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        gap: 16,
        marginBottom: 32,
      }}>
        <StatCard icon={Users} label="Contacts" value={stats.total_contacts} color="#6c63ff" />
        <StatCard icon={FolderOpen} label="Groups" value={stats.total_groups} color="#2ecc71" />
        <StatCard icon={Calendar} label="Meetings (30d)" value={stats.meetings_this_month} color="#3498db" />
        <StatCard icon={ArrowRightLeft} label="Active Referrals" value={stats.active_referrals} color="#e67e22" />
        <StatCard icon={ArrowRightLeft} label="Given" value={stats.total_referrals_given} color="#9b59b6" />
        <StatCard icon={ArrowRightLeft} label="Received" value={stats.total_referrals_received} color="#1abc9c" />
        <StatCard icon={DollarSign} label="Closed Value" value={`$${stats.closed_referral_value.toLocaleString()}`} color="#27ae60" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={18} /> Upcoming Meetings
          </h3>
          {data.upcoming_meetings.length === 0 ? (
            <p style={{ color: '#999', fontSize: 14 }}>No upcoming meetings</p>
          ) : (
            data.upcoming_meetings.map(m => (
              <div key={m.id} style={{ padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
                <p style={{ fontWeight: 500, margin: 0 }}>{m.contact_name}</p>
                <p style={{ fontSize: 12, color: '#666', margin: '2px 0 0' }}>
                  {new Date(m.date).toLocaleDateString()} — {m.meeting_type}
                </p>
              </div>
            ))
          )}
        </div>

        <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <ArrowRightLeft size={18} /> Recent Referrals
          </h3>
          {data.recent_referrals.length === 0 ? (
            <p style={{ color: '#999', fontSize: 14 }}>No referrals yet</p>
          ) : (
            data.recent_referrals.map(r => (
              <div key={r.id} style={{ padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
                <p style={{ fontWeight: 500, margin: 0 }}>{r.referee_name}</p>
                <p style={{ fontSize: 12, color: '#666', margin: '2px 0 0' }}>
                  {r.direction === 'given' ? 'Given by' : 'Received from'} {r.referrer_name} — <span style={{
                    padding: '2px 8px',
                    borderRadius: 4,
                    backgroundColor: '#6c63ff15',
                    color: '#6c63ff',
                    fontSize: 11,
                    fontWeight: 500,
                  }}>{r.status.replace('_', ' ')}</span>
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
