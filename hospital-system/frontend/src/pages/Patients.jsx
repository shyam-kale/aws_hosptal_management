import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPatients, createPatient, deletePatient } from '../services/patients';

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ first_name: '', last_name: '', date_of_birth: '', gender: 'male', blood_group: '', contact_number: '', email: '' });
  const navigate = useNavigate();

  useEffect(() => { fetchPatients(); }, []);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const res = await getPatients();
      setPatients(res.data);
    } catch {
      setError('Failed to load patients. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const filtered = patients.filter(p =>
    `${p.first_name} ${p.last_name}`.toLowerCase().includes(search.toLowerCase()) ||
    (p.email || '').toLowerCase().includes(search.toLowerCase())
  );

  const getAge = (dob) => Math.floor((Date.now() - new Date(dob)) / (1000 * 60 * 60 * 24 * 365.25));

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await createPatient(form);
      setShowModal(false);
      setForm({ first_name: '', last_name: '', date_of_birth: '', gender: 'male', blood_group: '', contact_number: '', email: '' });
      fetchPatients();
    } catch {
      setError('Failed to add patient.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this patient?')) return;
    try {
      await deletePatient(id);
      fetchPatients();
    } catch {
      setError('Failed to delete patient.');
    }
  };

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Patients</h1>
          <p style={styles.subtitle}>{patients.length} total patients registered</p>
        </div>
        <button style={styles.addBtn} onClick={() => setShowModal(true)}>+ Add Patient</button>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.searchBar}>
        <input style={styles.searchInput} placeholder="🔍  Search by name or email..."
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div style={styles.tableCard}>
        {loading ? (
          <div style={styles.loading}>Loading patients...</div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                {['Patient', 'Age', 'Gender', 'Blood Group', 'Contact', 'Actions'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} style={styles.tr}>
                  <td style={styles.td}>
                    <div style={styles.patientCell}>
                      <div style={styles.avatar}>{p.first_name?.[0]}{p.last_name?.[0]}</div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{p.first_name} {p.last_name}</div>
                        <div style={{ fontSize: '12px', color: '#718096' }}>{p.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={styles.td}>{getAge(p.date_of_birth)}</td>
                  <td style={styles.td}><span className={`badge ${p.gender === 'male' ? 'badge-blue' : 'badge-green'}`}>{p.gender}</span></td>
                  <td style={styles.td}><span className="badge badge-red">{p.blood_group || '—'}</span></td>
                  <td style={styles.td}>{p.contact_number || '—'}</td>
                  <td style={styles.td}>
                    <button style={styles.viewBtn} onClick={() => navigate(`/patients/${p.id}`)}>View</button>
                    <button style={styles.delBtn} onClick={() => handleDelete(p.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!loading && filtered.length === 0 && <div style={styles.empty}>No patients found</div>}
      </div>

      {showModal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3>Add New Patient</h3>
              <button style={styles.closeBtn} onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAdd}>
              <div style={styles.formGrid}>
                {[
                  { label: 'First Name', key: 'first_name', type: 'text' },
                  { label: 'Last Name', key: 'last_name', type: 'text' },
                  { label: 'Date of Birth', key: 'date_of_birth', type: 'date' },
                  { label: 'Blood Group', key: 'blood_group', type: 'text' },
                  { label: 'Contact Number', key: 'contact_number', type: 'text' },
                  { label: 'Email', key: 'email', type: 'email' },
                ].map(f => (
                  <div key={f.key} style={styles.field}>
                    <label style={styles.label}>{f.label}</label>
                    <input style={styles.input} type={f.type} value={form[f.key]}
                      onChange={e => setForm({ ...form, [f.key]: e.target.value })} required />
                  </div>
                ))}
                <div style={styles.field}>
                  <label style={styles.label}>Gender</label>
                  <select style={styles.input} value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div style={styles.modalFooter}>
                <button type="button" style={styles.cancelBtn} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" style={styles.submitBtn}>Add Patient</button>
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
  addBtn: { background: '#0066cc', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', fontSize: '14px', fontWeight: '600' },
  error: { background: '#fed7d7', color: '#9b2c2c', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' },
  searchBar: { marginBottom: '16px' },
  searchInput: { width: '100%', maxWidth: '400px', padding: '10px 16px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', background: '#fff' },
  tableCard: { background: '#fff', borderRadius: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' },
  loading: { padding: '40px', textAlign: 'center', color: '#718096' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#f7fafc' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#718096', textTransform: 'uppercase', letterSpacing: '0.5px' },
  tr: { borderBottom: '1px solid #f0f4f8' },
  td: { padding: '14px 16px', fontSize: '14px' },
  patientCell: { display: 'flex', alignItems: 'center', gap: '12px' },
  avatar: { width: '36px', height: '36px', borderRadius: '50%', background: '#ebf4ff', color: '#0066cc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '13px', flexShrink: 0 },
  viewBtn: { background: '#ebf4ff', color: '#0066cc', border: 'none', padding: '6px 14px', borderRadius: '6px', fontSize: '13px', fontWeight: '500', marginRight: '8px' },
  delBtn: { background: '#fff5f5', color: '#e53e3e', border: 'none', padding: '6px 14px', borderRadius: '6px', fontSize: '13px', fontWeight: '500' },
  empty: { textAlign: 'center', padding: '40px', color: '#718096' },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 },
  modal: { background: '#fff', borderRadius: '16px', padding: '32px', width: '560px', maxHeight: '90vh', overflowY: 'auto' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  closeBtn: { background: 'none', border: 'none', fontSize: '18px', color: '#718096' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '500', color: '#4a5568' },
  input: { padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px' },
  modalFooter: { display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' },
  cancelBtn: { padding: '10px 20px', border: '1px solid #e2e8f0', borderRadius: '8px', background: '#fff', fontSize: '14px' },
  submitBtn: { padding: '10px 20px', background: '#0066cc', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600' },
};
