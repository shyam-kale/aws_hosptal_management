import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { useNavigate } from 'react-router-dom';
import { getPatients } from '../services/patients';
import { getAppointments } from '../services/appointments';

const visitData = [
  { month: 'Jan', patients: 180 }, { month: 'Feb', patients: 210 },
  { month: 'Mar', patients: 195 }, { month: 'Apr', patients: 260 },
  { month: 'May', patients: 230 }, { month: 'Jun', patients: 290 },
  { month: 'Jul', patients: 310 }, { month: 'Aug', patients: 275 },
];

const deptData = [
  { dept: 'Cardiology', patients: 120 },
  { dept: 'Neurology', patients: 85 },
  { dept: 'Orthopedics', patients: 95 },
  { dept: 'Pediatrics', patients: 140 },
  { dept: 'Oncology', patients: 60 },
];

const bedData = [
  { name: 'Available', value: 42, color: '#00a86b' },
  { name: 'Occupied', value: 78, color: '#0066cc' },
  { name: 'Reserved', value: 12, color: '#dd6b20' },
];

const alerts = [
  { type: 'critical', msg: 'ICU Bed capacity at 90%', time: '5 min ago' },
  { type: 'warning', msg: 'Lab results pending for 3 patients', time: '20 min ago' },
  { type: 'info', msg: 'Dr. Mehta shift starts at 2:00 PM', time: '1 hr ago' },
  { type: 'info', msg: 'Monthly report due tomorrow', time: '2 hr ago' },
];

const alertColor = { critical: '#fed7d7', warning: '#fefcbf', info: '#ebf4ff' };
const alertText = { critical: '#9b2c2c', warning: '#744210', info: '#2b6cb0' };
const alertIcon = { critical: '🚨', warning: '⚠️', info: 'ℹ️' };

const quickActions = [
  { label: 'Add Patient', icon: '👤', path: '/patients', color: '#0066cc' },
  { label: 'New Appointment', icon: '📅', path: '/appointments', color: '#00a86b' },
  { label: 'View Reports', icon: '📊', path: '/patients', color: '#7c3aed' },
  { label: 'Manage Beds', icon: '🛏️', path: '/', color: '#dd6b20' },
];

export default function Dashboard() {
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    getPatients().then(r => setPatients(r.data)).catch(() => {});
    getAppointments().then(r => setAppointments(r.data)).catch(() => {});
  }, []);

  const todayAppts = appointments.filter(a =>
    new Date(a.scheduled_at).toDateString() === new Date().toDateString()
  ).length;

  const stats = [
    { label: 'Total Patients', value: patients.length || 0, icon: '👥', color: '#0066cc', bg: '#ebf4ff' },
    { label: "Today's Appointments", value: todayAppts, icon: '📅', color: '#00a86b', bg: '#e6f9f2' },
    { label: 'Doctors On Duty', value: 14, icon: '👨‍⚕️', color: '#7c3aed', bg: '#f3f0ff' },
    { label: 'Scheduled', value: appointments.filter(a => a.status === 'scheduled').length, icon: '📋', color: '#dd6b20', bg: '#fff3e6' },
  ];

  return (
    <div>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Dashboard</h1>
          <p style={styles.subtitle}>Welcome back — here's what's happening today</p>
        </div>
        <div style={styles.date}>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
      </div>

      {/* Stats */}
      <div style={styles.statsGrid}>
        {stats.map(s => (
          <div key={s.label} style={styles.statCard}>
            <div style={{ ...styles.statIcon, background: s.bg, color: s.color }}>{s.icon}</div>
            <div>
              <div style={styles.statValue}>{s.value}</div>
              <div style={styles.statLabel}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Quick Actions</h3>
        <div style={styles.quickGrid}>
          {quickActions.map(q => (
            <button key={q.label} style={{ ...styles.quickBtn, borderColor: q.color }} onClick={() => navigate(q.path)}>
              <span style={{ fontSize: '24px' }}>{q.icon}</span>
              <span style={{ fontSize: '13px', fontWeight: '600', color: q.color }}>{q.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Charts Row */}
      <div style={styles.chartsRow}>
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Patient Visits (2025)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={visitData}>
              <defs>
                <linearGradient id="colorP" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0066cc" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#0066cc" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area type="monotone" dataKey="patients" stroke="#0066cc" fill="url(#colorP)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Patients by Department</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={deptData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="dept" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="patients" fill="#0066cc" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bed Status + Alerts Row */}
      <div style={styles.chartsRow}>
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Bed Occupancy</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <PieChart width={160} height={160}>
              <Pie data={bedData} cx={75} cy={75} innerRadius={45} outerRadius={70} dataKey="value">
                {bedData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {bedData.map(b => (
                <div key={b.name} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: b.color }} />
                  <span style={{ fontSize: '13px' }}>{b.name}: <strong>{b.value}</strong></span>
                </div>
              ))}
              <div style={{ fontSize: '12px', color: '#718096' }}>Total: 132 beds</div>
            </div>
          </div>
        </div>

        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Alerts & Notifications</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {alerts.map((a, i) => (
              <div key={i} style={{ ...styles.alertRow, background: alertColor[a.type] }}>
                <span>{alertIcon[a.type]}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '13px', fontWeight: '500', color: alertText[a.type] }}>{a.msg}</div>
                  <div style={{ fontSize: '11px', color: '#718096' }}>{a.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Patients + Upcoming Appointments */}
      <div style={styles.chartsRow}>
        <div style={styles.tableCard}>
          <div style={styles.tableHeader}>
            <h3 style={styles.chartTitle}>Recent Patients</h3>
            <button style={styles.viewAll} onClick={() => navigate('/patients')}>View All →</button>
          </div>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                {['Patient', 'Blood Group', 'Gender', 'Contact'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {patients.slice(0, 5).map((p, i) => (
                <tr key={i} style={{ ...styles.tr, cursor: 'pointer' }} onClick={() => navigate(`/patients/${p.id}`)}>
                  <td style={styles.td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={styles.miniAvatar}>{p.first_name?.[0]}{p.last_name?.[0]}</div>
                      <strong>{p.first_name} {p.last_name}</strong>
                    </div>
                  </td>
                  <td style={styles.td}><span className="badge badge-red">{p.blood_group || '—'}</span></td>
                  <td style={styles.td}><span className={`badge ${p.gender === 'male' ? 'badge-blue' : 'badge-green'}`}>{p.gender}</span></td>
                  <td style={styles.td}>{p.contact_number || '—'}</td>
                </tr>
              ))}
              {patients.length === 0 && (
                <tr><td colSpan={4} style={{ ...styles.td, textAlign: 'center', color: '#718096' }}>No patients yet — start the backend</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div style={styles.tableCard}>
          <div style={styles.tableHeader}>
            <h3 style={styles.chartTitle}>Upcoming Appointments</h3>
            <button style={styles.viewAll} onClick={() => navigate('/appointments')}>View All →</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {appointments.filter(a => a.status === 'scheduled').slice(0, 5).map((a, i) => (
              <div key={i} style={styles.apptRow}>
                <div style={styles.apptTime}>{new Date(a.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '13px', fontWeight: '600' }}>{a.reason || 'General Checkup'}</div>
                  <div style={{ fontSize: '11px', color: '#718096' }}>{new Date(a.scheduled_at).toLocaleDateString()}</div>
                </div>
                <span className="badge badge-blue">Scheduled</span>
              </div>
            ))}
            {appointments.filter(a => a.status === 'scheduled').length === 0 && (
              <div style={{ textAlign: 'center', padding: '24px', color: '#718096', fontSize: '14px' }}>No upcoming appointments</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' },
  title: { fontSize: '26px', fontWeight: '700', marginBottom: '4px' },
  subtitle: { color: '#718096', fontSize: '14px' },
  date: { color: '#718096', fontSize: '14px', background: '#fff', padding: '8px 16px', borderRadius: '8px', border: '1px solid #e2e8f0' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '20px' },
  statCard: { background: '#fff', borderRadius: '12px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  statIcon: { width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', flexShrink: 0 },
  statValue: { fontSize: '22px', fontWeight: '700' },
  statLabel: { fontSize: '13px', color: '#718096', marginTop: '2px' },
  section: { marginBottom: '20px' },
  sectionTitle: { fontSize: '15px', fontWeight: '600', marginBottom: '12px' },
  quickGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' },
  quickBtn: { background: '#fff', border: '2px solid', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', transition: 'transform 0.1s' },
  chartsRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' },
  chartCard: { background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  chartTitle: { fontSize: '15px', fontWeight: '600', marginBottom: '16px' },
  alertRow: { display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '10px 12px', borderRadius: '8px' },
  tableCard: { background: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  tableHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' },
  viewAll: { color: '#0066cc', fontSize: '13px', background: 'none', border: 'none', cursor: 'pointer' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#f7fafc' },
  th: { padding: '8px 12px', textAlign: 'left', fontSize: '11px', fontWeight: '600', color: '#718096', textTransform: 'uppercase', letterSpacing: '0.5px' },
  tr: { borderBottom: '1px solid #f0f4f8' },
  td: { padding: '10px 12px', fontSize: '13px' },
  miniAvatar: { width: '28px', height: '28px', borderRadius: '50%', background: '#ebf4ff', color: '#0066cc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '11px', flexShrink: 0 },
  apptRow: { display: 'flex', alignItems: 'center', gap: '12px', padding: '10px', background: '#f7fafc', borderRadius: '8px' },
  apptTime: { background: '#0066cc', color: '#fff', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: '600', whiteSpace: 'nowrap' },
};
