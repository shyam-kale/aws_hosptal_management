import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend } from 'recharts';

const monthlyData = [
  { month: 'Jan', admissions: 120, discharges: 110, revenue: 450000 },
  { month: 'Feb', admissions: 145, discharges: 138, revenue: 520000 },
  { month: 'Mar', admissions: 132, discharges: 125, revenue: 480000 },
  { month: 'Apr', admissions: 168, discharges: 155, revenue: 610000 },
  { month: 'May', admissions: 155, discharges: 148, revenue: 570000 },
  { month: 'Jun', admissions: 178, discharges: 170, revenue: 650000 },
];

const deptRevenue = [
  { dept: 'Cardiology', revenue: 280000, color: '#0066cc' },
  { dept: 'Neurology', revenue: 195000, color: '#00a86b' },
  { dept: 'Orthopedics', revenue: 220000, color: '#7c3aed' },
  { dept: 'Pediatrics', revenue: 160000, color: '#dd6b20' },
  { dept: 'Oncology', revenue: 310000, color: '#e53e3e' },
];

const ageGroups = [
  { name: '0-18', value: 15, color: '#0066cc' },
  { name: '19-35', value: 25, color: '#00a86b' },
  { name: '36-50', value: 30, color: '#7c3aed' },
  { name: '51-65', value: 20, color: '#dd6b20' },
  { name: '65+', value: 10, color: '#e53e3e' },
];

const summaryCards = [
  { label: 'Total Admissions (YTD)', value: '898', change: '+12%', icon: '🏥', color: '#0066cc', bg: '#ebf4ff' },
  { label: 'Total Revenue (YTD)', value: '₹28.3L', change: '+18%', icon: '💰', color: '#00a86b', bg: '#e6f9f2' },
  { label: 'Avg Stay Duration', value: '4.2 days', change: '-0.3', icon: '📅', color: '#7c3aed', bg: '#f3f0ff' },
  { label: 'Patient Satisfaction', value: '94%', change: '+2%', icon: '⭐', color: '#dd6b20', bg: '#fff3e6' },
];

export default function Reports() {
  const [period, setPeriod] = useState('Monthly');

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Reports & Analytics</h1>
          <p style={styles.subtitle}>Hospital performance overview</p>
        </div>
        <div style={styles.headerRight}>
          {['Monthly', 'Quarterly', 'Yearly'].map(p => (
            <button key={p} style={{ ...styles.periodBtn, ...(period === p ? styles.periodActive : {}) }} onClick={() => setPeriod(p)}>{p}</button>
          ))}
          <button style={styles.exportBtn}>⬇ Export PDF</button>
        </div>
      </div>

      {/* Summary */}
      <div style={styles.statsGrid}>
        {summaryCards.map(s => (
          <div key={s.label} style={styles.statCard}>
            <div style={{ ...styles.statIcon, background: s.bg, color: s.color }}>{s.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={styles.statValue}>{s.value}</div>
              <div style={styles.statLabel}>{s.label}</div>
            </div>
            <div style={{ ...styles.change, color: s.change.startsWith('+') ? '#00a86b' : '#e53e3e' }}>{s.change}</div>
          </div>
        ))}
      </div>

      {/* Admissions vs Discharges */}
      <div style={styles.chartsRow}>
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Admissions vs Discharges</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="admissions" fill="#0066cc" radius={[4, 4, 0, 0]} name="Admissions" />
              <Bar dataKey="discharges" fill="#00a86b" radius={[4, 4, 0, 0]} name="Discharges" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Monthly Revenue (₹)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} />
              <Tooltip formatter={v => `₹${v.toLocaleString()}`} />
              <Line type="monotone" dataKey="revenue" stroke="#7c3aed" strokeWidth={2} dot={{ r: 4 }} name="Revenue" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Dept Revenue + Age Distribution */}
      <div style={styles.chartsRow}>
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Revenue by Department</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={deptRevenue} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} />
              <YAxis dataKey="dept" type="category" tick={{ fontSize: 11 }} width={80} />
              <Tooltip formatter={v => `₹${v.toLocaleString()}`} />
              <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>
                {deptRevenue.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Patient Age Distribution</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <PieChart width={180} height={180}>
              <Pie data={ageGroups} cx={85} cy={85} outerRadius={75} dataKey="value">
                {ageGroups.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip formatter={v => `${v}%`} />
            </PieChart>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {ageGroups.map(g => (
                <div key={g.name} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: g.color }} />
                  <span style={{ fontSize: '13px' }}>Age {g.name}: <strong>{g.value}%</strong></span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Top Performing Departments Table */}
      <div style={styles.tableCard}>
        <h3 style={{ ...styles.chartTitle, marginBottom: '16px' }}>Department Performance Summary</h3>
        <table style={styles.table}>
          <thead>
            <tr style={styles.thead}>
              {['Department', 'Patients', 'Revenue', 'Avg Stay', 'Satisfaction', 'Status'].map(h => (
                <th key={h} style={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              { dept: 'Cardiology', patients: 120, revenue: '₹2.8L', stay: '5.2 days', satisfaction: '96%', status: 'Excellent' },
              { dept: 'Neurology', patients: 85, revenue: '₹1.95L', stay: '6.1 days', satisfaction: '92%', status: 'Good' },
              { dept: 'Orthopedics', patients: 95, revenue: '₹2.2L', stay: '4.8 days', satisfaction: '94%', status: 'Excellent' },
              { dept: 'Pediatrics', patients: 140, revenue: '₹1.6L', stay: '3.2 days', satisfaction: '98%', status: 'Excellent' },
              { dept: 'Oncology', patients: 60, revenue: '₹3.1L', stay: '8.5 days', satisfaction: '90%', status: 'Good' },
            ].map((r, i) => (
              <tr key={i} style={styles.tr}>
                <td style={styles.td}><strong>{r.dept}</strong></td>
                <td style={styles.td}>{r.patients}</td>
                <td style={styles.td}>{r.revenue}</td>
                <td style={styles.td}>{r.stay}</td>
                <td style={styles.td}>{r.satisfaction}</td>
                <td style={styles.td}><span className={`badge ${r.status === 'Excellent' ? 'badge-green' : 'badge-blue'}`}>{r.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' },
  title: { fontSize: '26px', fontWeight: '700', marginBottom: '4px' },
  subtitle: { color: '#718096', fontSize: '14px' },
  headerRight: { display: 'flex', gap: '8px', alignItems: 'center' },
  periodBtn: { padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '8px', background: '#fff', fontSize: '13px', cursor: 'pointer', color: '#718096' },
  periodActive: { background: '#0066cc', color: '#fff', border: '1px solid #0066cc' },
  exportBtn: { padding: '8px 16px', background: '#00a86b', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', cursor: 'pointer', fontWeight: '600' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '16px', marginBottom: '20px' },
  statCard: { background: '#fff', borderRadius: '12px', padding: '16px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  statIcon: { width: '44px', height: '44px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0 },
  statValue: { fontSize: '18px', fontWeight: '700' },
  statLabel: { fontSize: '12px', color: '#718096' },
  change: { fontSize: '13px', fontWeight: '600', marginLeft: 'auto' },
  chartsRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' },
  chartCard: { background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  chartTitle: { fontSize: '15px', fontWeight: '600' },
  tableCard: { background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#f7fafc' },
  th: { padding: '10px 16px', textAlign: 'left', fontSize: '11px', fontWeight: '600', color: '#718096', textTransform: 'uppercase', letterSpacing: '0.5px' },
  tr: { borderBottom: '1px solid #f0f4f8' },
  td: { padding: '12px 16px', fontSize: '14px' },
};
