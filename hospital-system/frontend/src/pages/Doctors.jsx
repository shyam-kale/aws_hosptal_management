import React, { useState } from 'react';

const initialDoctors = [
  { id: 1, name: 'Dr. Rajesh Mehta', specialty: 'Cardiology', phone: '9876543210', email: 'rmehta@hospital.com', status: 'On Duty', patients: 12, experience: '15 yrs' },
  { id: 2, name: 'Dr. Priya Singh', specialty: 'Neurology', phone: '9123456789', email: 'psingh@hospital.com', status: 'On Duty', patients: 8, experience: '10 yrs' },
  { id: 3, name: 'Dr. Amit Rao', specialty: 'Orthopedics', phone: '9988776655', email: 'arao@hospital.com', status: 'Off Duty', patients: 5, experience: '8 yrs' },
  { id: 4, name: 'Dr. Sunita Verma', specialty: 'Pediatrics', phone: '9871234560', email: 'sverma@hospital.com', status: 'On Duty', patients: 15, experience: '12 yrs' },
  { id: 5, name: 'Dr. Kiran Patel', specialty: 'Oncology', phone: '9765432100', email: 'kpatel@hospital.com', status: 'On Leave', patients: 0, experience: '20 yrs' },
  { id: 6, name: 'Dr. Anil Kumar', specialty: 'Dermatology', phone: '9654321098', email: 'akumar@hospital.com', status: 'On Duty', patients: 9, experience: '7 yrs' },
];

const specialties = ['All', 'Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Oncology', 'Dermatology'];
const statusColor = { 'On Duty': 'badge-green', 'Off Duty': 'badge-yellow', 'On Leave': 'badge-red' };

export default function Doctors() {
  const [doctors, setDoctors] = useState(initialDoctors);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', specialty: 'Cardiology', phone: '', email: '', experience: '', status: 'On Duty' });

  const filtered = doctors.filter(d =>
    (filter === 'All' || d.specialty === filter) &&
    d.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = (e) => {
    e.preventDefault();
    setDoctors([...doctors, { ...form, id: Date.now(), patients: 0 }]);
    setShowModal(false);
    setForm({ name: '', specialty: 'Cardiology', phone: '', email: '', experience: '', status: 'On Duty' });
  };

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Doctors</h1>
          <p style={styles.subtitle}>{doctors.filter(d => d.status === 'On Duty').length} doctors on duty today</p>
        </div>
        <button style={styles.addBtn} onClick={() => setShowModal(true)}>+ Add Doctor</button>
      </div>

      {/* Stats */}
      <div style={styles.statsRow}>
        {[
          { label: 'Total Doctors', value: doctors.length, color: '#0066cc', bg: '#ebf4ff', icon: '👨‍⚕️' },
          { label: 'On Duty', value: doctors.filter(d => d.status === 'On Duty').length, color: '#00a86b', bg: '#e6f9f2', icon: '✅' },
          { label: 'Off Duty', value: doctors.filter(d => d.status === 'Off Duty').length, color: '#dd6b20', bg: '#fff3e6', icon: '🔴' },
          { label: 'On Leave', value: doctors.filter(d => d.status === 'On Leave').length, color: '#7c3aed', bg: '#f3f0ff', icon: '🏖️' },
        ].map(s => (
          <div key={s.label} style={styles.statCard}>
            <div style={{ ...styles.statIcon, background: s.bg, color: s.color }}>{s.icon}</div>
            <div><div style={styles.statValue}>{s.value}</div><div style={styles.statLabel}>{s.label}</div></div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={styles.filterRow}>
        <input style={styles.search} placeholder="🔍 Search doctors..." value={search} onChange={e => setSearch(e.target.value)} />
        <div style={styles.filters}>
          {specialties.map(s => (
            <button key={s} style={{ ...styles.filterBtn, ...(filter === s ? styles.filterActive : {}) }} onClick={() => setFilter(s)}>{s}</button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      <div style={styles.grid}>
        {filtered.map(d => (
          <div key={d.id} style={styles.card}>
            <div style={styles.cardTop}>
              <div style={styles.avatar}>{d.name.split(' ').slice(1).join(' ')[0]}</div>
              <div style={{ flex: 1 }}>
                <div style={styles.docName}>{d.name}</div>
                <div style={styles.docSpec}>{d.specialty}</div>
              </div>
              <span className={`badge ${statusColor[d.status]}`}>{d.status}</span>
            </div>
            <div style={styles.cardInfo}>
              <div style={styles.infoItem}>📞 {d.phone}</div>
              <div style={styles.infoItem}>✉️ {d.email}</div>
              <div style={styles.infoRow}>
                <span style={styles.infoChip}>👥 {d.patients} patients</span>
                <span style={styles.infoChip}>🏅 {d.experience}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}><h3>Add Doctor</h3><button style={styles.closeBtn} onClick={() => setShowModal(false)}>✕</button></div>
            <form onSubmit={handleAdd}>
              <div style={styles.formGrid}>
                {[{ label: 'Full Name', key: 'name' }, { label: 'Phone', key: 'phone' }, { label: 'Email', key: 'email' }, { label: 'Experience', key: 'experience' }].map(f => (
                  <div key={f.key} style={styles.field}>
                    <label style={styles.label}>{f.label}</label>
                    <input style={styles.input} value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} required />
                  </div>
                ))}
                <div style={styles.field}>
                  <label style={styles.label}>Specialty</label>
                  <select style={styles.input} value={form.specialty} onChange={e => setForm({ ...form, specialty: e.target.value })}>
                    {specialties.slice(1).map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Status</label>
                  <select style={styles.input} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                    {['On Duty', 'Off Duty', 'On Leave'].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div style={styles.modalFooter}>
                <button type="button" style={styles.cancelBtn} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" style={styles.submitBtn}>Add Doctor</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' },
  title: { fontSize: '26px', fontWeight: '700', marginBottom: '4px' },
  subtitle: { color: '#718096', fontSize: '14px' },
  addBtn: { background: '#0066cc', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '16px', marginBottom: '20px' },
  statCard: { background: '#fff', borderRadius: '12px', padding: '16px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  statIcon: { width: '44px', height: '44px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' },
  statValue: { fontSize: '20px', fontWeight: '700' },
  statLabel: { fontSize: '12px', color: '#718096' },
  filterRow: { display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center' },
  search: { padding: '9px 14px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', width: '220px' },
  filters: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
  filterBtn: { padding: '7px 14px', border: '1px solid #e2e8f0', borderRadius: '20px', background: '#fff', fontSize: '12px', cursor: 'pointer', color: '#718096' },
  filterActive: { background: '#0066cc', color: '#fff', border: '1px solid #0066cc' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '16px' },
  card: { background: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardTop: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' },
  avatar: { width: '44px', height: '44px', borderRadius: '50%', background: '#ebf4ff', color: '#0066cc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '16px' },
  docName: { fontWeight: '600', fontSize: '15px' },
  docSpec: { fontSize: '12px', color: '#718096' },
  cardInfo: { display: 'flex', flexDirection: 'column', gap: '6px' },
  infoItem: { fontSize: '13px', color: '#4a5568' },
  infoRow: { display: 'flex', gap: '8px', marginTop: '4px' },
  infoChip: { background: '#f7fafc', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', color: '#4a5568' },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 },
  modal: { background: '#fff', borderRadius: '16px', padding: '32px', width: '520px' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  closeBtn: { background: 'none', border: 'none', fontSize: '18px', color: '#718096', cursor: 'pointer' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '500', color: '#4a5568' },
  input: { padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px' },
  modalFooter: { display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' },
  cancelBtn: { padding: '10px 20px', border: '1px solid #e2e8f0', borderRadius: '8px', background: '#fff', fontSize: '14px', cursor: 'pointer' },
  submitBtn: { padding: '10px 20px', background: '#0066cc', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
};
